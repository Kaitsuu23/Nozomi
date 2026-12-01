'use strict';

const express = require('express');
const { scrapeSeriesDetail } = require('../scraper');
const { validateTargetUrl }  = require('../middleware/validateUrl');

const router = express.Router();

/**
 * GET /api/series?url=<full_series_url>
 * Returns detailed information about a series: metadata, episode list, related series.
 *
 * Example:
 *   GET /api/series?url=https://watchhentai.net/series/otonari-no-nie-id-01/
 */
router.get('/', async (req, res, next) => {
  try {
    const targetUrl = validateTargetUrl(req.query.url);
    const data      = await scrapeSeriesDetail(targetUrl);

    if (!data || !data.title) {
      const err = new Error('Series data not found at the provided URL');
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
