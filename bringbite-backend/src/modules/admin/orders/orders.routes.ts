import { Router } from 'express';
import { getAllOrders, getOrderDetails, updateOrderStatus } from './orders.controller';

const router = Router();

// Order list with filters
router.get('/', getAllOrders);

// Order details by ID
router.get('/:id', getOrderDetails);

// Update order status (Admin function)
router.patch('/:id/status', updateOrderStatus);

export default router;
