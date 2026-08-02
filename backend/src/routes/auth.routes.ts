import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateMiddleware } from '../middlewares/validate.middleware.js';
import { loginSchema } from '../dto/auth.dto.js';

const router = Router();
const controller = new AuthController();

router.post('/login', validateMiddleware(loginSchema), controller.login);
router.get('/me', authMiddleware, controller.me);

export default router;