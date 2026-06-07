import { Router } from 'express';
import ordersController from './orders.controller';

const router = Router();

router.post('/', ordersController.create.bind(ordersController));
router.get('/', ordersController.getMyOrders.bind(ordersController));
router.get('/:id', ordersController.getById.bind(ordersController));
router.patch('/:id/cancel', ordersController.cancelOrder.bind(ordersController));

export default router;
