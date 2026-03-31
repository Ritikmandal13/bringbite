import { Router } from 'express';
import { adminDeliveryController } from './delivery.controller';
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

export default router;
