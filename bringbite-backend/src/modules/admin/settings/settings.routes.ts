import { Router } from 'express';
import settingsController from './settings.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes are protected and admin only
router.use(authenticate, authorize('ADMIN'));

// GET  /api/admin/settings
router.get('/', settingsController.getAllSettings);

// POST /api/admin/settings
router.post('/', settingsController.updateSettings);

// GET  /api/admin/settings/:key
router.get('/:key', settingsController.getSettingByKey);

export { router as adminSettingsRoutes };
