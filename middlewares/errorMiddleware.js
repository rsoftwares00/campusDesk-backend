import { fail } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return fail(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(err, _req, res, _next) {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return fail(res, 'Uploaded file exceeds the 5 MB size limit.', 400);
  }
  if (err && err.message && err.message.includes('Only JPG')) {
    return fail(res, err.message, 400);
  }
  console.error('[Error]', err);
  const status = err.statusCode || 500;
  const message = status < 500 ? err.message : 'Internal server error.';
  return fail(res, message, status);
}
