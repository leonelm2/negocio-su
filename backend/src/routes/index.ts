import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productsRoutes from './products.routes.js';
import suppliersRoutes from './suppliers.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import auditRoutes from './audit.routes.js';
import salesRoutes from './sales.routes.js';
import purchasesRoutes from './purchases.routes.js';
import stockRoutes from './stock.routes.js';
import cashRoutes from './cash.routes.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/products', authMiddleware, productsRoutes);
router.use('/suppliers', authMiddleware, suppliersRoutes);
router.use('/dashboard', authMiddleware, dashboardRoutes);
router.use('/audit', authMiddleware, auditRoutes);
router.use('/sales', authMiddleware, salesRoutes);
router.use('/purchases', authMiddleware, purchasesRoutes);
router.use('/stock', authMiddleware, stockRoutes);
router.use('/cash', authMiddleware, cashRoutes);

export default router;