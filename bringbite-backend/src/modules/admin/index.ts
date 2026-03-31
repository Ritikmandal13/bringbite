import { Router } from 'express';
import deliveryRoutes from './delivery/delivery.routes';

const router = Router();

// Admin routes
router.use('/delivery', deliveryRoutes);

export default router;
