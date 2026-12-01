'use strict';

const axios = require('axios');
const https = require('https');
const config = require('../config');

// Reusable axios instance with consistent headers
const client = axios.create({
  timeout: config.requestTimeout,
  // Accept self-signed certs (the site has a chain issue on some environments)
  httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
  },
  maxRedirects: 5,
});

/**
 * Fetch a URL with automatic retry on transient network errors.
 *
 * @param {string} url      - Full URL to fetch
 * @param {object} [opts]   - Extra axios request options
 * @returns {Promise<string>} Raw HTML string
 */
async function fetchHTML(url, opts = {}) {
  let lastError;

  for (let attempt = 1; attempt <= config.maxRetries + 1; attempt++) {
    try {
      const response = await client.get(url, {
        ...opts,
        headers: {
          Referer: config.baseUrl + '/',
          ...opts.headers,
        },
      });

      if (response.status === 429) {
        const err = new Error('Too many requests to target site');
        err.code = 'RATE_LIMITED';
        err.status = 429;
        throw err;
      }

      if (response.status >= 400) {
        const err = new Error(`Target site returned HTTP ${response.status}`);
        err.code = 'UPSTREAM_ERROR';
        err.status = 502;
        throw err;
      }

      return response.data;
    } catch (err) {
      lastError = err;

      // Do not retry on explicit HTTP errors from the target
      if (err.code === 'RATE_LIMITED' || err.code === 'UPSTREAM_ERROR') {
        throw err;
      }

      // Retry only on network-level failures
      const isNetwork =
        err.code === 'ECONNRESET' ||
        err.code === 'ECONNABORTED' ||
        err.code === 'ETIMEDOUT' ||
        err.message?.includes('timeout');

      if (!isNetwork || attempt > config.maxRetries) {
        break;
      }

      // Brief backoff before next attempt
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }

  const wrapped = new Error(
    `Failed to fetch ${url}: ${lastError?.message ?? 'unknown error'}`
  );
  wrapped.code = 'FETCH_FAILED';
  wrapped.status = 502;
  throw wrapped;
}

/**
 * POST to the xajax AJAX endpoint and return the raw XML response body.
 *
 * @param {string} fn       - xajax function name (e.g. 'related_videos')
 * @param {string[]} args   - argument list; prefix strings with 'S', numbers with 'N'
 * @param {string} referer  - Referer header (the video page URL)
 * @returns {Promise<string>} Raw XML string
 */
async function fetchXajax(fn, args, referer) {
  const params = new URLSearchParams();
  params.append('xjxfun', fn);
  params.append('xjxr', (Math.random()).toFixed(4));
  args.forEach((val, i) => params.append(`xjxargs[${i}]`, val));

  const response = await client.post(
    `${config.baseUrl}/stp/ajax.php`,
    params.toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Referer: referer,
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'text/xml, */*',
      },
    }
  );

  return typeof response.data === 'string' ? response.data : String(response.data);
}

module.exports = { fetchHTML, fetchXajax };
