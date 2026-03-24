import { Router } from 'express';
import {
  listTiffinProviders,
  getTiffinProvider,
  subscribeTiffin,
  getMySubscriptions,
  pauseSubscription,
  resumeSubscription,
  cancelSubscription,
} from './tiffin.controller';
import { authenticate } from '../../../middlewares/auth.middleware';

const router = Router();

router.get('/', listTiffinProviders);
router.get('/my-subscriptions', authenticate, getMySubscriptions);
router.get('/:id', getTiffinProvider);
router.post('/subscribe', authenticate, subscribeTiffin);
router.patch('/subscriptions/:id/pause', authenticate, pauseSubscription);
router.patch('/subscriptions/:id/resume', authenticate, resumeSubscription);
router.delete('/subscriptions/:id', authenticate, cancelSubscription);

export default router;
