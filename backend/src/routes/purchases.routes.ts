import { Router } from 'express';
import { PurchasesController } from '../controllers/purchases.controller.js';

const router = Router();
const controller = new PurchasesController();

router.get('/', controller.list);
router.post('/', controller.create);

export default router;
