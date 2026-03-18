import { Router } from 'express';
import { restaurantsRoutes } from './restaurants';
import { categoriesRoutes } from './categories';
import ordersRoutes from './orders/orders.routes';
import authRoutes from './auth/auth.routes';
import addressRoutes from './auth/address.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/addresses', addressRoutes);
router.use('/restaurants', restaurantsRoutes);
router.use('/categories', categoriesRoutes);
router.use('/orders', ordersRoutes);

export default router;
