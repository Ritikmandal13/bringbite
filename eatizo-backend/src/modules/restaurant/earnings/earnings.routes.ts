import { Router } from 'express';
import { authenticate } from '../../../middlewares/auth.middleware';
import { getSummary, getPayoutHistory, getChartData } from './earnings.controller';

const router = Router();

router.get('/summary', authenticate, getSummary);
router.get('/payouts', authenticate, getPayoutHistory);
router.get('/chart', authenticate, getChartData);

export default router;
