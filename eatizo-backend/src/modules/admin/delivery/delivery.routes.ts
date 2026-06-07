import { Router } from 'express';
import { adminDeliveryController } from './delivery.controller';
import cashSettlementController from './cash-settlement.controller';
import payoutRequestController from './payout-request.controller';
import walletController from './wallet.controller';
import commissionController from './commission.controller';
// import { authenticateAdmin } from '../../../middlewares/auth.middleware';

const router = Router();

// TODO: Add authenticateAdmin middleware to all routes
// router.use(authenticateAdmin);

// Get filter options
router.get('/filter-options', adminDeliveryController.getFilterOptions.bind(adminDeliveryController));

// Get pending requests
router.get('/pending', adminDeliveryController.getPendingRequests.bind(adminDeliveryController));

// Get approved partners
router.get('/approved', adminDeliveryController.getApprovedPartners.bind(adminDeliveryController));

// Get denied partners
router.get('/denied', adminDeliveryController.getDeniedPartners.bind(adminDeliveryController));

// Get partner details
router.get('/:id', adminDeliveryController.getPartnerDetails.bind(adminDeliveryController));

// Approve partner
router.post('/:id/approve', adminDeliveryController.approvePartner.bind(adminDeliveryController));

// Reject partner
router.post('/:id/reject', adminDeliveryController.rejectPartner.bind(adminDeliveryController));

// Suspend partner
router.post('/:id/suspend', adminDeliveryController.suspendPartner.bind(adminDeliveryController));

// Delete partner
router.delete('/:id', adminDeliveryController.deletePartner.bind(adminDeliveryController));

// Cash settlements
router.get('/cash-settlements', cashSettlementController.getAllSettlements);
router.post('/cash-settlements', cashSettlementController.createSettlement);

// Payout requests
router.get('/payout-requests', payoutRequestController.getPayoutRequests);
router.patch('/payout-requests/:id/status', payoutRequestController.updatePayoutStatus);

// Wallets
router.get('/wallets', walletController.getAllWallets);

// Commission Rules
router.get('/commissions', commissionController.getAllRules);
router.post('/commissions', commissionController.upsertRule);
router.patch('/commissions/:id/status', commissionController.toggleStatus);
router.delete('/commissions/:id', commissionController.deleteRule);

export default router;
