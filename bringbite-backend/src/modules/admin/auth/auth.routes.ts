import { Router } from 'express';
import { adminAuthController } from './auth.controller';

const router = Router();

router.post('/login', adminAuthController.login);

export default router;
