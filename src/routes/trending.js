'use strict';

const express = require('express');
const { scrapeTrending } = require('../scraper');

const router = express.Router();

/**
 * GET /api/trending?page=N
 * Returns paginated trending series list.
 *
 * Example:
 *   GET /api/trending
 *   GET /api/trending?page=2
 */
router.get('/', async (req, res, next) => {
  try {
    const page = req.query.page || 1;
    const data = await scrapeTrending(page);

    if (!data || !data.items.length) {
      const err = new Error('No trending series found');
      err.code   = 'NOT_FOUND';
      err.status = 404;
      return next(err);
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
