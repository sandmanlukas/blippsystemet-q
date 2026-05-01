import Joi from 'joi';
import { TeamType } from '@blipp/db';

export interface TeamDto {
    name: string;
    type: TeamType;
    allowedQuantity: number;
    allowedRenters: number;
    size: number;
}

export interface TeamCommentDto {
    id: string;
    comment: string;
}

export interface TeamUpdateDto extends TeamDto {
    id: string;
}

export const teamDeleteSchema = Joi.object({
    ids: Joi.array().items(Joi.string()).required(),
});

// TODO: switch to zod
export const teamSchema = Joi.object({
    name: Joi.string().required(),
    type: Joi.string().valid(...Object.values(TeamType)).required(),
    allowedQuantity: Joi.number()
        .min(1).required(),
    allowedRenters: Joi.number().min(2).required(),
    size: Joi.number().min(1).required(),
});

export const teamCommentSchema = Joi.object({
    id: Joi.string().required(),
    comment: Joi.string().required()
});

export const teamUpdateSchema = Joi.object({
    id: Joi.string().required(),
    name: Joi.string().required(),
    type: Joi.string().valid(...Object.values(TeamType)).required(),
    allowedQuantity: Joi.number()
        .min(1).required(),
    allowedRenters: Joi.number().min(2).required(),
    size: Joi.number().min(1).required(),
});

export const teamGetByIdSchema = Joi.object({
    id: Joi.string().required(),
});
