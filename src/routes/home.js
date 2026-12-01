'use strict';

const express = require('express');
const { scrapeHome } = require('../scraper');

const router = express.Router();

/**
 * GET /api/home
 * Returns a list of videos from the most-popular listing page.
 */
router.get('/', async (req, res, next) => {
  try {
    const data = await scrapeHome();

    const hasData =
      data.sections.recentEpisodes.items.length > 0 ||
      data.sections.hentaiSeries.items.length > 0;
    if (!hasData) {
      const err = new Error('No data found on home page');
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
