'use strict';

const express = require('express');
const { scrapeAllSeries } = require('../scraper');

const router = express.Router();

/**
 * GET /api/series/all?page=N
 * Page 1: returns "Recently added" section from the series index.
 * Page 2+: returns paginated full series list.
 */
router.get('/', async (req, res, next) => {
  try {
    const page = req.query.page || 1;
    const data = await scrapeAllSeries(page);

    if (!data || !data.items.length) {
      const err = new Error('No series data found');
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
