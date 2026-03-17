import { Router } from 'express';
import deliveryOrdersController from './orders.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes are protected — DELIVERY role only
router.use(authenticate, authorize('DELIVERY'));

// GET  /api/delivery/orders/available   — unassigned READY orders
router.get('/available', deliveryOrdersController.getAvailableOrders);

// GET  /api/delivery/orders/active      — my current active delivery
router.get('/active', deliveryOrdersController.getActiveOrder);

// GET  /api/delivery/orders/history     — past deliveries (paginated)
router.get('/history', deliveryOrdersController.getOrderHistory);

// POST /api/delivery/orders/:orderId/accept    — accept an available order
router.post('/:orderId/accept', deliveryOrdersController.acceptOrder);

// POST /api/delivery/orders/:orderId/pickup    — confirm restaurant pickup
router.post('/:orderId/pickup', deliveryOrdersController.confirmPickup);

// POST /api/delivery/orders/:orderId/deliver   — confirm delivery to customer
router.post('/:orderId/deliver', deliveryOrdersController.confirmDelivery);

export { router as deliveryOrdersRoutes };
