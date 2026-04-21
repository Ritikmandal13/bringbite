import { body, param, query } from 'express-validator';
import { OrderStatus, PaymentStatus } from '@prisma/client';

// Use the Prisma enum values
const OrderStatusEnum = OrderStatus;
const PaymentStatusEnum = PaymentStatus;

export const validateCreateOrder = [
    body('customerName')
        .trim()
        .notEmpty().withMessage('Customer name is required')
        .isString().withMessage('Customer name must be a string')
        .isLength({ min: 2, max: 100 }).withMessage('Customer name must be between 2 and 100 characters'),

    body('customerPhone')
        .trim()
        .notEmpty().withMessage('Customer phone is required')
        .isString().withMessage('Customer phone must be a string')
        .matches(/^[0-9]{10}$/).withMessage('Customer phone must be exactly 10 digits'),

    body('customerAddress')
        .trim()
        .notEmpty().withMessage('Customer address is required')
        .isString().withMessage('Customer address must be a string')
        .isLength({ min: 5, max: 500 }).withMessage('Customer address must be between 5 and 500 characters'),

    body('paymentMethod')
        .trim()
        .notEmpty().withMessage('Payment method is required')
        .isString().withMessage('Payment method must be a string'),

    body('items')
        .isArray({ min: 1 }).withMessage('Items must be a non-empty array'),

    body('items.*.menuItemId')
        .trim()
        .notEmpty().withMessage('Item must have a valid menuItemId')
        .isUUID().withMessage('menuItemId must be a valid UUID'),

    body('items.*.qty')
        .notEmpty().withMessage('Item quantity is required')
        .isInt({ min: 1, max: 100 }).withMessage('Quantity must be an integer between 1 and 100')
];

export const validateUpdateStatus = [
    param('id')
        .trim()
        .notEmpty().withMessage('Order ID is required'),

    body('status')
        .trim()
        .notEmpty().withMessage('Status is required')
        .toUpperCase()
        .isIn(Object.values(OrderStatusEnum)).withMessage(`Status must be one of: ${Object.values(OrderStatusEnum).join(', ')}`)
];

export const validateGetAllOrders = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be an integer between 1 and 100'),

    query('status')
        .optional()
        .custom((value) => {
            if (value === 'all' || Object.values(OrderStatusEnum).includes(value.toUpperCase())) {
                return true;
            }
            throw new Error(`Status must be "all" or one of: ${Object.values(OrderStatusEnum).join(', ')}`);
        })
];
