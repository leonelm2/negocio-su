import { AppError } from '../utils/errors.js';
export const errorMiddleware = (err, _req, res, _next) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ message: err.message });
    }
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
};
