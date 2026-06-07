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

// Public routes (no auth required) - MUST be first
router.use('/auth', authRoutes);

// Protected routes - each mounted individually with auth middleware
router.use('/dashboard', authenticate, authorize('RESTAURANT'), dashboardRoutes);
router.use('/menu', authenticate, authorize('RESTAURANT'), menuRoutes);
router.use('/orders', authenticate, authorize('RESTAURANT'), ordersRoutes);
router.use('/earnings', authenticate, authorize('RESTAURANT'), earningsRoutes);
router.use('/analytics', authenticate, authorize('RESTAURANT'), analyticsRoutes);
router.use('/settings', authenticate, authorize('RESTAURANT'), settingsRoutes);

export default router;
