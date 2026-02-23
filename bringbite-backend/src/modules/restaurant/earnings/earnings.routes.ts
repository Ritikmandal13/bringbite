import { Router } from 'express';
import earningsController from './earnings.controller';

const router = Router();

router.get('/summary', earningsController.getSummary);
router.get('/payouts', earningsController.getPayoutHistory);
router.get('/chart', earningsController.getChartData);

export default router;
