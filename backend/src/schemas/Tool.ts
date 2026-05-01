import Joi from 'joi';

export interface ToolDto {
  name: string;
  commonTool: boolean;
  countTowardsAllowedQuantity: boolean;
  description: string;
  quantity: number;
  image: File | undefined;
}

export interface ToolUpdateDto extends ToolDto {
  id: number;
}

export const toolDeleteSchema = Joi.object({
  ids: Joi.array().items(Joi.number()).required(),
});

// TODO: switch to zod
export const toolSchema = Joi.object({
  name: Joi.string().required(),
  specialToolId: Joi.string().optional(),
  commonTool: Joi.boolean().default(false),
  countTowardsAllowedQuantity: Joi.boolean().default(true),
  description: Joi.string().max(250),
  quantity: Joi.number()
    .min(-1).invalid(0).required(),
});

export const massAddSchema = Joi.object({
  csvFile: Joi.any().custom((value, helpers) => {
    // Check file properties from `request.file()`
    const { mimetype } = value;

    if (!mimetype) {
      return helpers.error('any.required', { message: 'File file is required' });
    }

    // Allowed file types
    const allowedMimeTypes = ['text/csv'];
    if (!allowedMimeTypes.includes(mimetype)) {
      return helpers.error('any.invalid', { message: 'Invalid file type. Only CSV is allowed.' });
    }

    // Checking size:
    // With @fastify/multipart, `value` (the returned file) is a stream.
    // If you need to check file size, consider using `limit` options in @fastify/multipart or
    // buffering the file first. If you have `value.file` as a buffer or known size from the request,
    // you can check it here.
    //
    // For example, if `value` has a `fields` or `value.file` with size property,
    if (value.fileSize > 10 * 1024 * 1024) {
      return helpers.error('any.invalid', { message: 'File size exceeds 10MB' });
    }
  }).required(),
});

export const imageSchema = Joi.object({
  image: Joi.any().custom((value, helpers) => {

    // Check file properties from `request.file()`
    const { mimetype } = value;

    if (!mimetype) {
      return helpers.error('any.required', { message: 'Image file is required' });
    }

    // Allowed file types
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(mimetype)) {
      return helpers.error('any.invalid', { message: 'Invalid file type. Only JPEG, PNG, WebP and GIF are allowed.' });
    }

    // Checking size:
    // With @fastify/multipart, `value` (the returned file) is a stream.
    // If you need to check file size, consider using `limit` options in @fastify/multipart or
    // buffering the file first. If you have `value.file` as a buffer or known size from the request,
    // you can check it here.
    //
    // For example, if `value` has a `fields` or `value.file` with size property,
    if (value.fileSize > 10 * 1024 * 1024) {
      return helpers.error('any.invalid', { message: 'File size exceeds 10MB' });
    }
  }).optional(),
})
