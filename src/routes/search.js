'use strict';

const express = require('express');
const { scrapeSearch } = require('../scraper');

const router = express.Router();

/**
 * GET /api/search?q=keyword
 * Search for videos by keyword.
 */
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();

    if (!q) {
      const err = new Error('Query parameter "q" is required and cannot be empty');
      err.code   = 'INVALID_PARAM';
      err.status = 400;
      return next(err);
    }

    if (q.length < 2) {
      const err = new Error('Query parameter "q" must be at least 2 characters');
      err.code   = 'INVALID_PARAM';
      err.status = 400;
      return next(err);
    }

    const data = await scrapeSearch(q);

    res.json({ success: true, query: q, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
