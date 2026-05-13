// ─── Bank Account Verification Controller ──────────────────────────────────────
// Handles POST /api/delivery/verify/bank-account
// Called by the Eatizo delivery app when a partner fills bank details.
// ────────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { AppError } from '../../../middlewares/error.middleware';
import { verifyBankAccount } from '../../../services/idfy.service';

export class BankVerificationController {

  // ─── VERIFY BANK ACCOUNT ─────────────────────────────────────────────────────
  // POST /api/delivery/verify/bank-account
  // Body: { accountNumber, ifscCode }
  // Returns: { verified, accountName, bankName, message }
  async verifyBank(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const { accountNumber, ifscCode } = req.body;

      console.log(`[BankVerify] Partner ${partnerId} verifying account ****${accountNumber.slice(-4)}, IFSC: ${ifscCode}`);

      // Call IDFY service
      const result = await verifyBankAccount(accountNumber, ifscCode);

      res.status(200).json({
        status: 'success',
        data: {
          verified: result.verified,
          accountName: result.accountName || null,
          bankName: result.bankName || null,
          message: result.message,
          ...(process.env.NODE_ENV === 'development' && result.rawResponse
            ? { _debug: result.rawResponse }
            : {}),
        },
      });
    } catch (error: any) {
      console.error('[BankVerify] Error:', error.message);
      
      // Handle specific error cases
      if (error.message?.includes('credentials not found') || error.message?.includes('Missing credential') || error.message?.includes('No verification provider')) {
        next(new AppError('Bank verification service is not configured. Please contact support.', 503));
        return;
      }
      
      if (error.message?.includes('authentication failed')) {
        next(new AppError('Bank verification service authentication error. Please contact support.', 503));
        return;
      }

      next(error);
    }
  }
}

export default new BankVerificationController();
