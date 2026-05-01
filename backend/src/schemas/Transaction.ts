import Joi from 'joi';

export interface TransactionDto {
    renterId: string;
    userId: string;
    teamId: string;
    isRenting: boolean;
    tools: { id: number; count: number }[];
}

export interface WishTransactionDto {
    teamId: string;
    wishes: { id: string }[];
    isLoan: boolean;
    remark?: string;
}

export const transactionSchema = Joi.object({
    teamId: Joi.string().required(),
    renterId: Joi.string().required(),
    userId: Joi.string().required(),
    isRenting: Joi.boolean().required(),
    tools: Joi.array().items(
        Joi.object({
            id: Joi.number().required(),
            count: Joi.number().required(),
        })
    )
});

export const wishTransactionSchema = Joi.object({
    teamId: Joi.string().required(),
    wishes: Joi.array().items((Joi.object({ id: Joi.string().required() }))).required(),
    isLoan: Joi.boolean().required(),
    remark: Joi.string().optional(),
});
