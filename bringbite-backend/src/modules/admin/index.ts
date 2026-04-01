import { Router } from 'express';
import deliveryRoutes from './delivery/delivery.routes';
import restaurantRoutes from './restaurant/restaurant.routes';

const router = Router();

// Admin routes
router.use('/delivery', deliveryRoutes);
router.use('/restaurants', restaurantRoutes);

export default router;
