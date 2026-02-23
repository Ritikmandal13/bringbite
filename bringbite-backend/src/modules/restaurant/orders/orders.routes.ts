import { Router } from 'express';
import ordersController from './orders.controller';

const router = Router();

router.get('/', ordersController.getAll);
router.get('/stats', ordersController.getStats);
router.get('/:id', ordersController.getById);
router.patch('/:id/accept', ordersController.acceptOrder);
router.patch('/:id/status', ordersController.updateStatus);

export default router;
