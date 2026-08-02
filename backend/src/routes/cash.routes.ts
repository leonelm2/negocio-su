import { Router } from 'express';
import { CashController } from '../controllers/cash.controller.js';

const router = Router();
const controller = new CashController();

router.get('/status', controller.getStatus);
router.post('/open', controller.open);
router.post('/close', controller.close);

export default router;
