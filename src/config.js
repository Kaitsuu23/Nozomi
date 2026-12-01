'use strict';

require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  baseUrl: (process.env.BASE_URL || 'https://watchhentai.net').replace(/\/$/, ''),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 15000,
  maxRetries: parseInt(process.env.MAX_RETRIES, 10) || 2,
};
