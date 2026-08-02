import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/errors.js';

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized', 401));
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token) as { sub: string; role: string };
    (req as any).user = payload;
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
};