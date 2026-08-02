import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/errors.js';

export const validateMiddleware = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError(result.error.errors[0]?.message ?? 'Invalid payload', 400));
  }
  req.body = result.data;
  next();
};