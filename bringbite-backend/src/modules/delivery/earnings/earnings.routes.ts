import { Router } from 'express';
import deliveryEarningsController from './earnings.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, authorize('DELIVERY'));

// GET /api/delivery/earnings/summary  — today/week/month totals
router.get('/summary', deliveryEarningsController.getSummary);

// GET /api/delivery/earnings/history  — earning records (paginated)
router.get('/history', deliveryEarningsController.getHistory);

// POST /api/delivery/earnings/payout-request — rider requests payout
router.post('/payout-request', deliveryEarningsController.requestPayout);

export { router as deliveryEarningsRoutes };
