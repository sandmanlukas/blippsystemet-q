import { utils } from '../utils';
import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../utils';
import { ERRORS } from './errors.helper';

export const checkValidRequest = (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const token = utils.getTokenFromHeader(request.headers.authorization);

  if (!token) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }

  const decoded = utils.verifyToken(token);

  if (!decoded) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }
};

export const checkValidWebSocketRequest = (
  token: string,
  reply: FastifyReply,
) => {
  if (!token) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send({ message: ERRORS.unauthorizedAccess.message });
  }

  const decoded = utils.verifyToken(token);

  if (!decoded || !decoded.id) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send({ message: ERRORS.unauthorizedAccess.message });
  }
}

export const checkValidUser = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const token = utils.getTokenFromHeader(request.headers.authorization);
  if (!token) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }

  const decoded = utils.verifyToken(token);
  if (!decoded || !decoded.id) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }

  try {
    const userData = await prisma.auth.findUnique({
      where: { id: decoded.id },
    });
    if (!userData) {
      return reply
        .code(ERRORS.unauthorizedAccess.statusCode)
        .send({ message: ERRORS.unauthorizedAccess.message });
    }

    request['authUser'] = userData;
  } catch {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }
};

export const checkValidAuthUser = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const token = utils.getTokenFromHeader(request.headers.authorization);
  if (!token) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }

  const decoded = utils.verifyToken(token);
  if (!decoded || !decoded.id) {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }

  try {
    const userData = await prisma.auth.findUnique({
      where: {
        id: decoded.id,
        role: 'ADMIN',
      },
    });
    if (!userData) {
      return reply
        .code(ERRORS.unauthorizedAccess.statusCode)
        .send({ message: ERRORS.unauthorizedAccess.message });
    }
    request['authUser'] = userData;
  } catch {
    return reply
      .code(ERRORS.unauthorizedAccess.statusCode)
      .send({ message: ERRORS.unauthorizedAccess.message });
  }
};