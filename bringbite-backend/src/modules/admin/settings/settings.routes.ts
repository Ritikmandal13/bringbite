import { Router } from 'express';
import settingsController from './settings.controller';
import verificationApisController from './verificationApis.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes are protected and admin only
router.use(authenticate, authorize('ADMIN'));

// ── General Settings ──────────────────────────────────────────────────────────

// GET  /api/admin/settings
router.get('/', settingsController.getAllSettings);

// POST /api/admin/settings
router.post('/', settingsController.updateSettings);

// ── Verification API Credentials ──────────────────────────────────────────────

// GET    /api/admin/settings/verification-apis
router.get('/verification-apis', verificationApisController.getAll);

// POST   /api/admin/settings/verification-apis
router.post('/verification-apis', verificationApisController.save);

// DELETE /api/admin/settings/verification-apis/:provider
router.delete('/verification-apis/:provider', verificationApisController.remove);

// ── Single Setting ────────────────────────────────────────────────────────────

// GET  /api/admin/settings/:key  (must be last — catches everything)
router.get('/:key', settingsController.getSettingByKey);

export { router as adminSettingsRoutes };
