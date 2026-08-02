import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';

const router = Router();
const controller = new DashboardController();

router.get('/summary', controller.summary);

export default router;