import { body } from 'express-validator';

export const registerValidation = [
  body('email')
    .notEmpty()
    .withMessage('Email is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  body('businessName')
    .notEmpty()
    .withMessage('Business name is required'),
  
  body('ownerName')
    .notEmpty()
    .withMessage('Owner name is required'),
  
  body('phone')
    .notEmpty()
    .withMessage('Phone is required'),
  
  body('type')
    .notEmpty()
    .withMessage('Type is required'),
  
  body('address')
    .notEmpty()
    .withMessage('Address is required'),
  
  body('city')
    .notEmpty()
    .withMessage('City is required'),
  
  body('state')
    .notEmpty()
    .withMessage('State is required'),
  
  body('pincode')
    .notEmpty()
    .withMessage('Pincode is required'),
];

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail()
    .toLowerCase(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];
