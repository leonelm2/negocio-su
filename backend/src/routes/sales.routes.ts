import { Router } from 'express';
import { SalesController } from '../controllers/sales.controller.js';

const router = Router();
const controller = new SalesController();

router.get('/', controller.list);
router.post('/', controller.create);

export default router;
