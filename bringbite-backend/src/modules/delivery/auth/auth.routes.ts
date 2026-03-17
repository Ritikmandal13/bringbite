import { Router } from 'express';
import deliveryAuthController from './auth.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';
import {
  registerValidation,
  loginValidation,
  updateBankValidation,
} from './auth.validation';

const router = Router();

// GET /api/delivery/auth/check-existence
router.get('/check-existence', deliveryAuthController.checkExistence);

// POST /api/delivery/auth/register
router.post('/register', registerValidation, deliveryAuthController.register);

// POST /api/delivery/auth/send-otp
router.post('/send-otp', deliveryAuthController.sendOtp);

// POST /api/delivery/auth/verify-otp
router.post('/verify-otp', deliveryAuthController.verifyOtp);

// POST /api/delivery/auth/login
router.post('/login', loginValidation, deliveryAuthController.login);

// GET /api/delivery/auth/me  (protected)
router.get('/me', authenticate, authorize('DELIVERY'), deliveryAuthController.getMe);

// PUT /api/delivery/auth/bank  (protected)
router.put(
  '/bank',
  authenticate,
  authorize('DELIVERY'),
  updateBankValidation,
  deliveryAuthController.updateBankDetails
);

export { router as deliveryAuthRoutes };
