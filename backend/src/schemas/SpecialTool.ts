import Joi from 'joi';

export interface SpecialToolDto {
    name: string;
    commonTool: boolean;
}

export interface SpecialToolUpdateDto extends SpecialToolDto {
    id: number;
}

export const specialToolDeleteSchema = Joi.object({
    ids: Joi.array().items(Joi.number()).required(),
});

export const specialToolSchema = Joi.object({
    name: Joi.string().required(),
    commonTool: Joi.boolean().default(false),
});
