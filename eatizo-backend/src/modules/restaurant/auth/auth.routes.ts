import { Router } from 'express';
import authController from './auth.controller';
import { registerValidation, loginValidation } from './auth.validation';
import { validate } from '../../../middlewares/validate.middleware';
import { authenticate } from '../../../middlewares/auth.middleware';
import { upload } from '../../../middlewares/upload.middleware';

const router = Router();

// Public routes
router.post('/register', upload.fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'panImage', maxCount: 1 },
  { name: 'fssaiImage', maxCount: 1 },
]), registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);

export default router;
