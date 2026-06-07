import { Router } from 'express';
import { deliveryAuthRoutes } from './auth';
import { deliveryOrdersRoutes } from './orders';
import { deliveryEarningsRoutes } from './earnings';
import { deliveryProfileRoutes } from './profile';
import { navigationRoutes } from './navigation';
import { payoutsRoutes } from './payouts';
import { verificationRoutes } from './verification';

const router = Router();

// Public — no auth needed
router.use('/auth', deliveryAuthRoutes);

// Protected — auth applied inside each sub-router
router.use('/orders', deliveryOrdersRoutes);
router.use('/earnings', deliveryEarningsRoutes);
router.use('/profile', deliveryProfileRoutes);
router.use('/navigation', navigationRoutes);
router.use('/payouts', payoutsRoutes);
router.use('/verify', verificationRoutes);

export default router;
