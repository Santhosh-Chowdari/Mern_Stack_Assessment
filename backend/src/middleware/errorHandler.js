import { ApiError } from '../utils/apiError.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;

  const payload = {
    message: statusCode === 500 ? 'Internal Server Error' : err.message,
  };
  if (isApiError && err.details) payload.details = err.details;
  if (env.nodeEnv !== 'production' && statusCode === 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

