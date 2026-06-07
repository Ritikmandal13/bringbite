import { Router } from 'express';
import settingsController from './settings.controller';
import { authenticate } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Combined settings (used by frontend SettingsPage)
router.get('/', settingsController.getAllSettings);
router.put('/', settingsController.updateAllSettings);

// Profile
router.get('/profile', settingsController.getProfile);
router.put('/profile', settingsController.updateProfile);

// Bank Details
router.get('/bank', settingsController.getBankDetails);
router.put('/bank', settingsController.updateBankDetails);

// Toggle Status
router.patch('/toggle-status', settingsController.toggleStatus);

// General Settings
router.get('/general', settingsController.getGeneralSettings);
router.put('/general', settingsController.updateGeneralSettings);

// Operations Settings
router.get('/operations', settingsController.getOperationsSettings);
router.put('/operations', settingsController.updateOperationsSettings);

// Business Settings
router.get('/business', settingsController.getBusinessSettings);
router.put('/business', settingsController.updateBusinessSettings);

export default router;
