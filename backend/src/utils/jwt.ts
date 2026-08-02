import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (payload: object) => jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as any });
export const verifyToken = (token: string) => jwt.verify(token, env.jwtSecret);