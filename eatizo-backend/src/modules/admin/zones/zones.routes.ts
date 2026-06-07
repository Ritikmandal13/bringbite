import { Router } from 'express';
import { adminZonesController } from './zones.controller';
import { validateZone, validateZoneAssignment } from './zones.validation';

const router = Router();

// Zone CRUD
router.get('/', adminZonesController.getAll);
router.post('/', validateZone, adminZonesController.create);
router.get('/cities', adminZonesController.getCities);
router.get('/:id', adminZonesController.getById);
router.put('/:id', validateZone, adminZonesController.update);
router.delete('/:id', adminZonesController.delete);

// Zone - Restaurant Management
router.get('/:id/restaurants', adminZonesController.getRestaurants);
router.post('/:id/restaurants', validateZoneAssignment, adminZonesController.assignRestaurant);
router.delete('/:id/restaurants/:restaurantId', adminZonesController.removeRestaurant);

// Zone - Delivery Partner Management
router.get('/:id/delivery-partners', adminZonesController.getDeliveryPartners);
router.post('/:id/delivery-partners', validateZoneAssignment, adminZonesController.assignDeliveryPartner);
router.delete('/:id/delivery-partners/:deliveryPartnerId', adminZonesController.removeDeliveryPartner);

export default router;
