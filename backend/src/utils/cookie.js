import { env } from '../config/env.js';

export function refreshCookieOptions() {
  const maxAge = env.refreshCookieDays * 24 * 60 * 60 * 1000;
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge,
    path: '/api/auth',
  };
}

export function setRefreshCookie(res, refreshToken) {
  res.cookie(env.refreshCookieName, refreshToken, refreshCookieOptions());
}

export function clearRefreshCookie(res) {
  res.clearCookie(env.refreshCookieName, refreshCookieOptions());
}
