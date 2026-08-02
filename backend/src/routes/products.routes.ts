import { Router } from 'express';
import { ProductsController } from '../controllers/products.controller.js';

const router = Router();
const controller = new ProductsController();

router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id', controller.getById);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;