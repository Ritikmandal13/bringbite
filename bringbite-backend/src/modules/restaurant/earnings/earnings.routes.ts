import { Router } from 'express';
import earningsController from './earnings.controller';
import { authenticate } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/summary', earningsController.getSummary);
router.get('/payouts', earningsController.getPayoutHistory);
router.get('/chart', earningsController.getChartData);

export default router;
