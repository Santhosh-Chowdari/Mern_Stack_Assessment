import { Router } from 'express';
import { verifyToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { updateProfileValidation } from '../validations/user.validation.js';
import * as profileController from '../controllers/profile.controller.js';

const router = Router();

router.get('/', verifyToken, profileController.getProfile);
router.put('/', verifyToken, updateProfileValidation, validateRequest, profileController.updateProfile);

export default router;
