import { body } from 'express-validator';
import { isStrongPassword, strongPasswordMessage } from '../utils/password.js';

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isString()
    .custom((value) => isStrongPassword(value))
    .withMessage(strongPasswordMessage),
];
