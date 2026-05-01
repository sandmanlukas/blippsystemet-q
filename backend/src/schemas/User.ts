import Joi from 'joi';
import { AuthRole, UserRole } from '@blipp/db';

export interface UserLogin {
  username: string;
  password: string;
}

export interface UserSignup {
  username: string;
  password: string;
  role: AuthRole;
}

export interface UserCreate {
  name: string;
  role: UserRole;
}

export interface UserEdit extends UserCreate {
  id: string;
}

export interface AuthUserEdit extends UserSignup {
  id: string;
}

export const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

export const signupSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid(...Object.values(AuthRole)).required(),
});

export const userDeleteSchema = Joi.object({
  ids: Joi.array().items(Joi.string()).required(),
});

export const userCreateSchema = Joi.object({
  name: Joi.string().required(),
  role: Joi.string().valid(...Object.values(UserRole)).required(),
});

export const userEditSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string().required(),
  role: Joi.string().valid(...Object.values(UserRole)).required(),
});

export const authUserEditSchema = Joi.object({
  id: Joi.string().required(),
  username: Joi.string(),
  role: Joi.string().valid(...Object.values(AuthRole)),
  password: Joi.string(),
});

export const userGetByIdSchema = Joi.object({
  id: Joi.string().required(),
});

export const userGetByRoleSchema = Joi.object({
  role: Joi.string().valid('GARDVAR', 'KLADCHEF').required(),
});
