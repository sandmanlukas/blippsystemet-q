
import { FastifyReply } from 'fastify';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const ERRORS = {
  internalServerError: new AppError('Något gick fel', 500),
  unauthorizedAccess: new AppError('Obehörig åtkomst', 401),
  userNotExists: new AppError('Användaren finns ej', 404),
  teamNotExists: new AppError('Laget finns ej', 404),
  renterNotExists: new AppError('Uthyrningskort finns ej', 404),
  userCredError: new AppError('Fel användarnamn eller lösenord', 401),
  userExists: new AppError('En användare med det användarnamnet finns redan', 409),
  toolExists: new AppError('Ett verktyg med det namnet finns redan', 409),
  teamExists: new AppError('Ett lag med det namnet finns redan', 409),
  validationError: new AppError('Valideringsfel i databasen.', 500),
};

export function handleServerError(reply: FastifyReply, error: unknown) {
  console.log(error);

  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }

  return reply
    .status(ERRORS.internalServerError.statusCode)
    .send({ message: ERRORS.internalServerError.message });
}