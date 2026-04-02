import { Router } from 'express';
import { commissionController } from './commission.controller';

const router = Router();

// Get all restaurants with commission settings
router.get('/restaurants', commissionController.getRestaurantsWithCommission);

// Get commission settings for a specific restaurant
router.get('/restaurants/:id', commissionController.getCommissionByRestaurant);

// Set commission for a restaurant
router.post('/restaurants/:id', commissionController.setCommission);

// Get commission transactions
router.get('/transactions', commissionController.getTransactions);

// Create commission transaction
router.post('/transactions', commissionController.createTransaction);

// Settle transaction
router.patch('/transactions/:id/settle', commissionController.settleTransaction);

export default router;
