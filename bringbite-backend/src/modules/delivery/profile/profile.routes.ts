import { Router } from 'express';
import { body } from 'express-validator';
import deliveryProfileController from './profile.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes protected
router.use(authenticate, authorize('DELIVERY'));

// GET  /api/delivery/profile              — get my profile
router.get('/', deliveryProfileController.getProfile);

// PATCH /api/delivery/profile             — update profile fields
router.patch(
  '/',
  [
    body('fullName').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Full name must be 3-100 chars'),
    body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone required'),
    body('vehicleType').optional().isIn(['BIKE', 'SCOOTER', 'CYCLE', 'CAR']).withMessage('Invalid vehicle type'),
    body('vehicleNumber').optional().trim().isLength({ min: 4, max: 20 }),
  ],
  deliveryProfileController.updateProfile
);

// PATCH /api/delivery/profile/availability — online/offline toggle
router.patch('/availability', deliveryProfileController.toggleAvailability);

// PATCH /api/delivery/profile/location    — update live location
router.patch(
  '/location',
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
    body('orderId').optional().isString(),
  ],
  deliveryProfileController.updateLocation
);

// GET  /api/delivery/profile/location/:orderId — location trail for an order
router.get('/location/:orderId', deliveryProfileController.getLocationHistory);

// GET  /api/delivery/profile/stats — performance stats dashboard
router.get('/stats', deliveryProfileController.getStats);

export { router as deliveryProfileRoutes };
