import { AppError } from '../utils/errors.js';
export const validateMiddleware = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        return next(new AppError(result.error.errors[0]?.message ?? 'Invalid payload', 400));
    }
    req.body = result.data;
    next();
};
