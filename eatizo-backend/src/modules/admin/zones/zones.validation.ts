import { body, ValidationChain } from 'express-validator';

export const validateZone: ValidationChain[] = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Zone name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Zone name must be between 2-100 characters'),

  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2-100 characters'),

  body('country')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Country must be between 2-100 characters'),

  body('state')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2-100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),

  body('unit')
    .optional()
    .isIn(['kilometer', 'mile', 'meter'])
    .withMessage('Unit must be kilometer, mile, or meter'),

  body('deliveryCharge')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Delivery charge must be a positive number'),

  body('minOrderAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum order amount must be a positive number'),

  body('estimatedDeliveryTime')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Estimated delivery time must be a positive integer (minutes)'),

  body('priority')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Priority must be a non-negative integer'),

  body('centerLat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Center latitude must be between -90 and 90'),

  body('centerLng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Center longitude must be between -180 and 180'),

  body('radius')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Radius must be a positive number'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

export const validateZoneAssignment: ValidationChain[] = [
  body('restaurantId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Restaurant ID is required'),

  body('deliveryPartnerId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Delivery partner ID is required'),
];
