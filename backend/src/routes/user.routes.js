import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  listUsersValidation,
  userIdParam,
  createUserValidation,
  updateUserValidation,
} from '../validations/user.validation.js';
import { USER_ROLES } from '../models/User.js';
import * as userController from '../controllers/user.controller.js';

const router = Router();

router.get(
  '/',
  verifyToken,
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MANAGER),
  listUsersValidation,
  validateRequest,
  userController.listUsers,
);
router.get('/stats', verifyToken, authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MANAGER), userController.getUserStats);

router.post(
  '/',
  verifyToken,
  authorizeRoles(USER_ROLES.ADMIN),
  createUserValidation,
  validateRequest,
  userController.createUser,
);

router.get('/:id', verifyToken, userIdParam, validateRequest, userController.getUser);

router.put('/:id', verifyToken, userIdParam, updateUserValidation, validateRequest, userController.updateUser);

router.delete(
  '/:id',
  verifyToken,
  authorizeRoles(USER_ROLES.ADMIN),
  userIdParam,
  validateRequest,
  userController.deleteUser,
);

export default router;
