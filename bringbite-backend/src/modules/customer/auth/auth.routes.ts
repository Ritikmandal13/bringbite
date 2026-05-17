import { Router } from 'express';
import authController from './auth.controller';
import { authenticate } from '../../../middlewares/auth.middleware';

const router = Router();

router.post('/register', (req, res, next) => authController.register(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));
router.post('/send-otp', (req, res, next) => authController.sendOtp(req, res, next));
router.post('/verify-otp', (req, res, next) => authController.verifyOtp(req, res, next));
router.get('/profile', (req, res, next) => authController.getProfile(req, res, next));
router.post('/setup-profile', authenticate, (req, res, next) => authController.setupProfile(req, res, next));

export default router;
