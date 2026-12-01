'use strict';

/**
 * Map internal error codes to HTTP status codes.
 */
const CODE_STATUS = {
  RATE_LIMITED:    429,
  UPSTREAM_ERROR:  502,
  FETCH_FAILED:    502,
  NOT_FOUND:       404,
  INVALID_PARAM:   400,
};

/**
 * Central Express error handler.
 * Usage: app.use(errorHandler) — must be registered after all routes.
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const code   = err.code   || 'INTERNAL_ERROR';
  const status = err.status || CODE_STATUS[code] || 500;
  const message = err.message || 'An unexpected error occurred';

  // Log the full stack in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${new Date().toISOString()}] ${code}: ${message}`);
    if (err.stack) console.error(err.stack);
  }

  res.status(status).json({
    success: false,
    error: { code, message },
  });
}

/**
 * 404 catch-all — must be registered before errorHandler, after all routes.
 */
function notFound(req, res, next) {
  const err = new Error(`Route ${req.method} ${req.path} not found`);
  err.code   = 'NOT_FOUND';
  err.status = 404;
  next(err);
}

module.exports = { errorHandler, notFound };
