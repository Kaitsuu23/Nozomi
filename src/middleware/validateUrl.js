'use strict';

const config = require('../config');

/**
 * Validate that a user-supplied URL:
 *  1. Is a valid URL string.
 *  2. Uses HTTPS.
 *  3. Points to the configured BASE_URL host (prevents SSRF).
 *
 * Returns the validated URL string, or throws with code INVALID_PARAM.
 */
function validateTargetUrl(raw) {
  if (!raw || typeof raw !== 'string') {
    const err = new Error('Missing required parameter: url');
    err.code   = 'INVALID_PARAM';
    err.status = 400;
    throw err;
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch (_) {
    const err = new Error('Parameter "url" is not a valid URL');
    err.code   = 'INVALID_PARAM';
    err.status = 400;
    throw err;
  }

  if (parsed.protocol !== 'https:') {
    const err = new Error('Parameter "url" must use HTTPS');
    err.code   = 'INVALID_PARAM';
    err.status = 400;
    throw err;
  }

  const allowedHost = new URL(config.baseUrl).hostname;
  if (parsed.hostname !== allowedHost) {
    const err = new Error(
      `Parameter "url" must point to ${allowedHost}`
    );
    err.code   = 'INVALID_PARAM';
    err.status = 400;
    throw err;
  }

  return parsed.href;
}

module.exports = { validateTargetUrl };
