import { asyncHandler } from '../utils/asyncHandler.js';
import { loginUser, logoutSession, refreshSession } from '../services/auth.service.js';
import { clearRefreshCookie, setRefreshCookie } from '../utils/cookie.js';
import { env } from '../config/env.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await loginUser({ email, password });
  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[env.refreshCookieName];
  const { accessToken, refreshToken } = await refreshSession(token);
  setRefreshCookie(res, refreshToken);
  res.json({ accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[env.refreshCookieName];
  await logoutSession(token);
  clearRefreshCookie(res);
  res.status(204).send();
});
