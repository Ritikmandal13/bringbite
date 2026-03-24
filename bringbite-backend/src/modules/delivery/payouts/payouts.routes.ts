import { Router } from 'express';
import payoutsController from './payouts.controller';

const router = Router();

// All routes require authentication (handled by parent router)

// Get available balance
router.get('/balance', payoutsController.getAvailableBalance.bind(payoutsController));

// Request payout
router.post('/request', payoutsController.requestPayout.bind(payoutsController));

// Get payout history
router.get('/history', payoutsController.getPayoutHistory.bind(payoutsController));

// Get single payout details
router.get('/:id', payoutsController.getPayoutDetails.bind(payoutsController));

// Cancel payout request
router.delete('/:id', payoutsController.cancelPayout.bind(payoutsController));

export default router;
