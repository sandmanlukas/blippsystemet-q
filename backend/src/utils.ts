import bcrypt from 'bcryptjs';
import JWT from 'jsonwebtoken';
import crypto from 'crypto';
import csv from 'csv-parser';
import path from 'path';
import fs from 'fs';
import { PrismaClient, TeamType, UserRole } from '@blipp/db';
import Joi from 'joi';
import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from './helpers/errors.helper';
import { MultipartFile } from '@fastify/multipart';

export const prisma = new PrismaClient();

export const defaultImagePath = path.join('uploads/tools', 'missing_tool.jpg');

export const utils = {
  isJSON: (data: string) => {
    try {
      JSON.parse(data);
    } catch {
      return false;
    }
    return true;
  },

  getTime: (): number => {
    return new Date().getTime();
  },

  genSalt: (saltRounds: number, value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      bcrypt.genSalt(saltRounds, (err: Error | null, salt: string) => {
        if (err) return reject(err);
        bcrypt.hash(value, salt, (err: Error | null, hash: string) => {
          if (err) return reject(err);
          resolve(hash);
        });
      });
    });
  },

  compareHash: (hash: string, value: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      bcrypt.compare(value, hash, (err: Error | null, result: boolean) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  healthCheck: async (): Promise<void> => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (e: unknown) {
      if (e instanceof Error) {
        throw new Error(`Health check failed: ${e.message}`, { cause: e });
      }
      throw new Error(`Health check failed: Unknown error`, { cause: e });
    }
  },

  getTokenFromHeader: (
    authorizationHeader: string | undefined,
  ): string | null => {
    if (!authorizationHeader) return null;
    const token = authorizationHeader.replace('Bearer ', '');
    return token || null;
  },

  verifyToken: (token: string): { id?: string; [k: string]: unknown } | null => {
    try {
      const pureToken = token.startsWith("Bearer ") ? token.slice(7) : token;
      const decoded = JWT.verify(pureToken, process.env.APP_JWT_SECRET as string);
      if (typeof decoded === 'string') return null;
      return decoded as { id?: string; [k: string]: unknown };
    } catch {
      return null;
    }
  },

  validateSchema: (schema: Joi.ObjectSchema) => {
    return (data: unknown) => {
      const { error } = schema.validate(data);
      if (error) {
        throw new Error(error.details[0].message);
      }
    };
  },

  preValidation: (schema: Joi.ObjectSchema | Joi.ArraySchema) => {
    return (
      request: FastifyRequest,
      reply: FastifyReply,
      done: (err?: Error) => void,
    ) => {
      const { error } = schema.validate(request.body);
      if (error) {
        return done(error);
      }
      done();
    };
  },

  createSHA256Hash: (data: string) => {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
  },

  checkNumeric(value: string, min: number, columnName: string) {
    const numericValue = Number(value.trim().replace('−', '-'));
    if (Number.isNaN(numericValue)) {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är inte ett tal.`, 400);
    } else if (numericValue < min) {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är mindre än minsta tillåtna värde ${min}.`, 400);
    } else {
      return numericValue;
    }
  },

  checkBoolean(value: string, columnName: string) {
    if (value.trim().toLowerCase() !== 'true' && value.trim().toLowerCase() !== 'false') {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är inte ett giltigt värde för kolumnen ${columnName}. Giltiga värden är true eller false.`, 400);
    } else {
      return value.trim().toLowerCase() === 'true';
    }
  },

  checkTeamType(value: string, columnName: string) {
    if (TeamType[value.trim()] === undefined) {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är inte ett giltigt värde för kolumnen type. Giltiga värden är ${Object.values(TeamType).join(', ')}.`, 400);
    } else {
      return TeamType[value.trim()];
    }
  },

  checkUserRole(value: string, columnName: string) {
    if (UserRole[value.trim()] === undefined) {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är inte ett giltigt värde för kolumnen. Giltiga värden är ${Object.values(UserRole).join(', ')}.`, 400);
    } else {
      return UserRole[value.trim()];
    }
  },

  checkSpecialTool(value: string, toolHash: Record<string, number>, columnName: string) {
    if (value && toolHash[value.trim()] === undefined) {
      throw new AppError(`Värdet ${value} hos kolumnen ${columnName} är inte ett giltigt värde för kolumnen. Giltiga värden är ${Object.keys(toolHash).join(', ')}.`, 400);
    } else {
      return toolHash[value.trim()];
    }
  },

  removeBom(value: string) {
    return value.replace(/^\uFEFF/, '').replace(/"/g, '');
  },

  async parseCSVFile(request: FastifyRequest) {
    const parts = request.parts();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const newItems: any[] = [];
        let tempFilePath: string | undefined;
        let uploadedFile: MultipartFile | undefined;

        for await (const part of parts) {
            if (part.type === 'file') {
                uploadedFile = part;
                const file = uploadedFile.file;

                const uploadFolder = path.join(__dirname, '../../uploads/tools');
                if (!fs.existsSync(uploadFolder)) {
                    fs.mkdirSync(uploadFolder, { recursive: true });
                }

                tempFilePath = path.join(uploadFolder, part.filename);
                const writeStream = fs.createWriteStream(tempFilePath);
                file.pipe(writeStream);

                await new Promise<void>((resolve, reject) => {
                    writeStream.on('finish', () => resolve());
                    writeStream.on('error', (err) => reject(err));
                });

                const fileContent = fs.readFileSync(tempFilePath, 'utf8');
                const firstLine = fileContent.split(/\r?\n/)[0];
                let detectedSeparator = ',';
                // If the first line contains a semicolon, use it as the separator.
                if (firstLine.includes(';')) {
                  detectedSeparator = ';';
                }
                console.log(`Detected CSV separator: "${detectedSeparator}"`);

                const parsedCsv = fs.createReadStream(tempFilePath)
                    .pipe(csv({
                        separator: detectedSeparator,
                        mapHeaders: ({ header }) => utils.removeBom(header.trim()),
                    }))
                    .on('data', (data) => newItems.push(data))
                    .on('end', () => {
                        console.log('CSV file successfully parsed');
                    });
                await new Promise((resolve) => parsedCsv.on('end', resolve));

                fs.unlinkSync(tempFilePath);
            }
        }

        return { newItems, tempFilePath };
  },
};
