import { Router } from 'express';
import ordersController from '../controllers/orders.controller';

const router = Router();

router.get('/', ordersController.getAll);
router.post('/', ordersController.create);
router.get('/stats', ordersController.getStats);
router.get('/:id', ordersController.getById);
router.patch('/:id/status', ordersController.updateStatus);

export default router;
