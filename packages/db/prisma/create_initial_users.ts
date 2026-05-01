import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from "../generated/client";
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(__dirname, '../../../backend/.env') });

const utils = {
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
}

export const prisma = new PrismaClient();
async function main() {

    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        throw new Error('Missing ADMIN_PASSWORD environment variable.');
    }

    const byggcPassword = process.env.BYGGC_PASSWORD;
    if (!byggcPassword) {
        throw new Error('Missing BYGGC_PASSWORD environment variable.');
    }

    const users = await prisma.auth.findMany({
        where: {
            username: {
                in: ['admin', 'byggc'],
            },
        },
    });

    if (users.length === 0) {
        const adminHashPass = await utils.genSalt(10, adminPassword);
        await prisma.auth.create({
            data: {
                username: 'admin',
                password: String(adminHashPass),
                role: 'ADMIN',
            },
        });

        const byggcHashPass = await utils.genSalt(10, byggcPassword);
        await prisma.auth.create({
            data: {
                username: 'byggc',
                password: String(byggcHashPass),
                role: 'CCC',
            },
        });
        console.log('Seeded successfully')
    } else {
        console.log('Seed already exists');
    }
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });