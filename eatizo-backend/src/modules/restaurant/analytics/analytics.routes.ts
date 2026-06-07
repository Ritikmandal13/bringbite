import { Router } from 'express';
import analyticsController from './analytics.controller';

const router = Router();

router.get('/overview', analyticsController.getOverview);
router.get('/sales', analyticsController.getSalesAnalytics);
router.get('/popular-items', analyticsController.getPopularItems);
router.get('/customers', analyticsController.getCustomerAnalytics);

export default router;
