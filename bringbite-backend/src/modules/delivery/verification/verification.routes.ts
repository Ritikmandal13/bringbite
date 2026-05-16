// ─── Bank Verification Routes ──────────────────────────────────────────────────
// POST /api/delivery/verify/bank-account — verify bank account via IDFY
// ────────────────────────────────────────────────────────────────────────────────

import { Router } from 'express';
import { body } from 'express-validator';
import bankVerificationController from './verification.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All verification routes require authentication
router.use(authenticate, authorize('DELIVERY'));

// POST /api/delivery/verify/bank-account
router.post(
  '/bank-account',
  [
    body('accountNumber')
      .trim()
      .notEmpty().withMessage('Account number is required')
      .matches(/^\d+$/).withMessage('Account number must contain only digits')
      .isLength({ min: 9, max: 18 }).withMessage('Account number must be 9-18 digits'),
    body('ifscCode')
      .trim()
      .notEmpty().withMessage('IFSC code is required')
      .matches(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/).withMessage('Invalid IFSC code format (e.g., SBIN0001234)'),
  ],
  bankVerificationController.verifyBank
);

export { router as verificationRoutes };
