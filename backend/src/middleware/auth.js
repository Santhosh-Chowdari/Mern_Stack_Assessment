import { verifyAccessToken } from '../services/token.service.js';
import { ApiError } from '../utils/apiError.js';
import { User } from '../models/User.js';

export async function verifyToken(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new ApiError(401, 'Unauthorized'));
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      next(new ApiError(401, 'Unauthorized'));
      return;
    }
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).select('_id email role status name');
    if (!user || user.status !== 'active') {
      next(new ApiError(401, 'Unauthorized'));
      return;
    }
    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };
    next();
  } catch {
    next(new ApiError(401, 'Unauthorized'));
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      next(new ApiError(401, 'Unauthorized'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'Forbidden'));
      return;
    }
    next();
  };
}
