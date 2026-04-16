import { query, body, param } from 'express-validator';
import { USER_ROLES, USER_STATUS } from '../models/User.js';
import { isStrongPassword, strongPasswordMessage } from '../utils/password.js';

export const listUsersValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim(),
  query('role').optional({ values: 'falsy' }).isIn(Object.values(USER_ROLES)),
  query('status').optional({ values: 'falsy' }).isIn(Object.values(USER_STATUS)),
];

export const userIdParam = [param('id').isMongoId()];

export const createUserValidation = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }),
  body('email').isEmail().normalizeEmail(),
  body('role').optional().isIn(Object.values(USER_ROLES)),
  body('status').optional().isIn(Object.values(USER_STATUS)),
  body('password')
    .optional()
    .isString()
    .custom((value) => isStrongPassword(value))
    .withMessage(strongPasswordMessage),
  body('autoGeneratePassword').optional().isBoolean(),
];

export const updateUserValidation = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 80 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(Object.values(USER_ROLES)),
  body('status').optional().isIn(Object.values(USER_STATUS)),
  body('password')
    .optional()
    .isString()
    .custom((value) => isStrongPassword(value))
    .withMessage(strongPasswordMessage),
  body('currentPassword').optional().isString(),
  body('newPassword')
    .optional()
    .isString()
    .custom((value) => isStrongPassword(value))
    .withMessage(strongPasswordMessage),
];

export const updateProfileValidation = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 80 }),
  body('currentPassword').optional().isString(),
  body('newPassword')
    .optional()
    .isString()
    .custom((value) => isStrongPassword(value))
    .withMessage(strongPasswordMessage),
];
