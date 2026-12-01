'use strict';

const express = require('express');
const { scrapeAllVideos } = require('../scraper');

const router = express.Router();

/**
 * GET /api/videos?page=N&sort=popular
 * Returns recently added episodes with total count and pagination.
 * sort: "popular" | omit for newest (default)
 *
 * Example:
 *   GET /api/videos
 *   GET /api/videos?sort=popular
 *   GET /api/videos?page=2&sort=popular
 */
router.get('/', async (req, res, next) => {
  try {
    const page = req.query.page || 1;
    const sort = req.query.sort || null;
    const data = await scrapeAllVideos(page, sort);

    if (!data || !data.items.length) {
      const err = new Error('No videos found');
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
