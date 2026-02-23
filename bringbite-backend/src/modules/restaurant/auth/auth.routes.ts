import { Router } from 'express';
import authController from './auth.controller';

const router = Router();

// TODO: Add validation middleware
router.post('/register', authController.register);
router.post('/login', authController.login);

export default router;
