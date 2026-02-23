import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

// Import all sub-module routes
import { authRoutes } from './auth';
import { dashboardRoutes } from './dashboard';
import { menuRoutes } from './menu';
import { ordersRoutes } from './orders';
import { earningsRoutes } from './earnings';
import { analyticsRoutes } from './analytics';
import { settingsRoutes } from './settings';

const router = Router();

// Public routes (no auth required)
router.use('/auth', authRoutes);

// Protected routes (auth + restaurant role required)
router.use(authenticate);
router.use(authorize('RESTAURANT'));

// All restaurant sub-modules
router.use('/dashboard', dashboardRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', ordersRoutes);
router.use('/earnings', earningsRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingsRoutes);

export default router;
