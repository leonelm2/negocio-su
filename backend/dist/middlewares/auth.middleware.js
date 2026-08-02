import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/errors.js';
export const authMiddleware = (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return next(new AppError('Unauthorized', 401));
    }
    try {
        const token = authHeader.split(' ')[1];
        const payload = verifyToken(token);
        req.user = payload;
        next();
    }
    catch {
        next(new AppError('Invalid or expired token', 401));
    }
};
