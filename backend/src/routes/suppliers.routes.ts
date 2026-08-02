import { Router } from 'express';
import { SuppliersController } from '../controllers/suppliers.controller.js';

const router = Router();
const controller = new SuppliersController();

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;