'use strict';

const express = require('express');
const { scrapeRatings } = require('../scraper');

const router = express.Router();

/**
 * GET /api/ratings?page=N
 * Returns top-rated series sorted by rating, with pagination.
 *
 * Example:
 *   GET /api/ratings
 *   GET /api/ratings?page=2
 */
router.get('/', async (req, res, next) => {
  try {
    const page = req.query.page || 1;
    const data = await scrapeRatings(page);

    if (!data || !data.items.length) {
      const err = new Error('No ratings data found');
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
