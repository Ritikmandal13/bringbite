import { body } from 'express-validator';

export const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .trim()
    .toLowerCase(),

  body('password')
    .optional({ checkFalsy: true })
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),

  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2-100 characters'),

  body('phone')
    .matches(/^\d{10}$/)
    .withMessage('Valid 10-digit phone number is required'),

  body('vehicleType')
    .optional()
    .isIn(['BIKE', 'SCOOTER', 'CYCLE', 'CAR'])
    .withMessage('Vehicle type must be BIKE, SCOOTER, CYCLE or CAR'),

  body('vehicleNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('Vehicle number must be between 2-20 characters'),

  body('aadharNumber')
    .optional()
    .matches(/^\d{12}$/)
    .withMessage('Aadhar number must be 12 digits'),

  body('panNumber')
    .optional()
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .withMessage('Invalid PAN number format'),
];

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .trim()
    .toLowerCase(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const updateBankValidation = [
  body('bankName')
    .trim()
    .notEmpty()
    .withMessage('Bank name is required'),

  body('accountNumber')
    .trim()
    .notEmpty()
    .withMessage('Account number is required')
    .matches(/^\d{9,18}$/)
    .withMessage('Account number must be 9-18 digits'),

  body('ifscCode')
    .trim()
    .notEmpty()
    .withMessage('IFSC code is required')
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),

  body('accountHolderName')
    .trim()
    .notEmpty()
    .withMessage('Account holder name is required'),
];
