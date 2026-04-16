import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Always load backend/.env (works for server, seed script, any cwd)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  mongoUri: required('MONGO_URI'),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  jwtAccessSecret: required('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET'),
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN ?? '15m',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN ?? '7d',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME ?? 'refreshToken',
  refreshCookieDays: Number(process.env.REFRESH_COOKIE_DAYS ?? 7),
  /** Cross-site front/back (e.g. Vercel + Render): set COOKIE_SAME_SITE=none and COOKIE_SECURE=true */
  cookieSameSite: process.env.COOKIE_SAME_SITE ?? 'lax',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || (process.env.NODE_ENV ?? 'development') === 'production',
};

