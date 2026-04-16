import { Router } from 'express';
import { login, logout, refresh } from '../controllers/auth.controller.js';
import { loginValidation } from '../validations/auth.validation.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post('/login', loginValidation, validateRequest, login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;
