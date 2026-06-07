import { Router } from 'express';
import navigationController from './navigation.controller';
import { authenticateDelivery } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateDelivery);

// Get route to restaurant (for pickup)
router.get('/orders/:orderId/route-to-restaurant', navigationController.getRouteToRestaurant.bind(navigationController));

// Get route to customer (for delivery)
router.get('/orders/:orderId/route-to-customer', navigationController.getRouteToCustomer.bind(navigationController));

// Get complete route (restaurant → customer)
router.get('/orders/:orderId/complete-route', navigationController.getCompleteRoute.bind(navigationController));

// Get ETA for current order
router.get('/orders/:orderId/eta', navigationController.getETA.bind(navigationController));

// Get nearby orders (distance-based)
router.get('/orders/nearby', navigationController.getNearbyOrders.bind(navigationController));

export default router;
