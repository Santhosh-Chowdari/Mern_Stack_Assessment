import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from './token.service.js';
import bcrypt from 'bcrypt';

async function persistRefreshToken(userId, refreshToken) {
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await User.updateOne({ _id: userId }, { $set: { refreshTokenHash, lastLoginAt: new Date() } });
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+passwordHash +refreshTokenHash')
    .exec();

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.status !== 'active') throw new ApiError(403, 'Account is deactivated');

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Invalid email or password');

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role, email: user.email });
  const refreshToken = signRefreshToken({ sub: user._id.toString(), type: 'refresh' });

  await persistRefreshToken(user._id, refreshToken);

  const safeUser = user.toJSON();
  delete safeUser.passwordHash;
  delete safeUser.refreshTokenHash;

  return { user: safeUser, accessToken, refreshToken };
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) throw new ApiError(401, 'Unauthorized');

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Unauthorized');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash +passwordHash').exec();
  if (!user || user.status !== 'active' || !user.refreshTokenHash) {
    throw new ApiError(401, 'Unauthorized');
  }

  const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!matches) throw new ApiError(401, 'Unauthorized');

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role, email: user.email });
  const nextRefresh = signRefreshToken({ sub: user._id.toString(), type: 'refresh' });
  await persistRefreshToken(user._id, nextRefresh);

  return { accessToken, refreshToken: nextRefresh, userId: user._id.toString() };
}

export async function logoutSession(refreshToken) {
  if (!refreshToken) return;
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return;
  }
  if (!decoded?.sub) return;
  await User.updateOne({ _id: decoded.sub }, { $set: { refreshTokenHash: null } });
}
