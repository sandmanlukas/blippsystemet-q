import { WishType } from '@blipp/db';
import Joi from 'joi';

export interface WishDto {
  name: string;
  teamId: string;
  amount: number;
  unit: string;
  type: WishType;
  image: File | undefined;
}

export interface WishUpdateDto extends WishDto {
  id: string;
}

export const wishDeleteSchema = Joi.object({
  ids: Joi.array().items(Joi.string()).required(),
});

export const wishSchema = Joi.object({
  wishes: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      type: Joi.string().valid(...Object.values(WishType)).required(),
      amount: Joi.number().required(),
      unit: Joi.string().required(),
      teamId: Joi.string().required(),
    })
  ).required()
});

export const editWishSchema = Joi.object({
  name: Joi.string(),
  amount: Joi.number(),
  unit: Joi.string(),
  type: Joi.string().valid(...Object.values(WishType)),
  teamId: Joi.string(),
});
