import { Router } from 'express';
import menuController from '../controllers/menu.controller';
import categoryController from '../controllers/category.controller';
import { upload } from '../../../../config/multer';

const router = Router();

// menu items
router.get('/items', menuController.getAll);
router.post('/items', menuController.create);
router.put('/items/:id', menuController.update);
router.delete('/items/:id', menuController.delete);
router.patch('/items/:id/toggle', menuController.toggleAvailability);

// image upload
router.post('/upload-image', upload.single('image'), menuController.uploadImage);

// categories
router.get('/categories', categoryController.getAll);
router.post('/categories', categoryController.create);
router.put('/categories/:id', categoryController.update);
router.delete('/categories/:id', categoryController.delete);

export default router;
