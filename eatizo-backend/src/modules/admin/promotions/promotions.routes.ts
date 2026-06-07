import { Router } from 'express';
import { adminPromotionsController } from './promotions.controller';

const router = Router();

// Coupon CRUD
router.get('/coupons', adminPromotionsController.getAllCoupons);
router.post('/coupons', adminPromotionsController.createCoupon);
router.get('/coupons/:id', adminPromotionsController.getCouponById);
router.put('/coupons/:id', adminPromotionsController.updateCoupon);
router.delete('/coupons/:id', adminPromotionsController.deleteCoupon);
router.patch('/coupons/:id/toggle', adminPromotionsController.toggleCouponStatus);

// Campaign CRUD
router.get('/campaigns', adminPromotionsController.getAllCampaigns);
router.post('/campaigns', adminPromotionsController.createCampaign);
router.get('/campaigns/:id', adminPromotionsController.getCampaignById);
router.put('/campaigns/:id', adminPromotionsController.updateCampaign);
router.delete('/campaigns/:id', adminPromotionsController.deleteCampaign);
router.patch('/campaigns/:id/toggle', adminPromotionsController.toggleCampaignStatus);

export default router;
