import { Router } from 'express';
import { StockController } from '../controllers/stock.controller.js';

const router = Router();
const controller = new StockController();

router.post('/adjust', controller.adjust);

export default router;
