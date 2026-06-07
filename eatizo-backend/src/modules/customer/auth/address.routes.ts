import { Router } from 'express';
import addressController from './address.controller';

const router = Router();

router.get('/', (req, res, next) => addressController.getAll(req, res, next));
router.post('/', (req, res, next) => addressController.create(req, res, next));
router.delete('/:id', (req, res, next) => addressController.delete(req, res, next));

export default router;
