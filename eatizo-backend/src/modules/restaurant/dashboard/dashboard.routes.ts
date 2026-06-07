import { Router } from 'express';
import dashboardController from './dashboard.controller';

const router = Router();

router.get('/stats', dashboardController.getStats);
router.get('/recent-orders', dashboardController.getRecentOrders);
router.get('/best-sellers', dashboardController.getBestSellers);

export default router;
