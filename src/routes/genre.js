'use strict';

const express = require('express');
const { scrapeGenreList, scrapeGenre } = require('../scraper');

const router = express.Router();

/**
 * GET /api/genre
 * Returns the full list of available genres (name, slug, url).
 */
router.get('/', async (req, res, next) => {
  try {
    const genres = await scrapeGenreList();

    if (!genres.length) {
      const err = new Error('Could not retrieve genre list');
      err.code   = 'NOT_FOUND';
      err.status = 404;
      return next(err);
    }

    res.json({ success: true, data: genres });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/genre/:slug?page=N
 * Returns series list for a genre with pagination.
 *
 * Example:
 *   GET /api/genre/action
 *   GET /api/genre/action?page=2
 */
router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const page     = req.query.page || 1;

    if (!/^[a-z0-9-]+$/i.test(slug)) {
      const err = new Error('Invalid genre slug');
      err.code   = 'INVALID_PARAM';
      err.status = 400;
      return next(err);
    }

    const data = await scrapeGenre(slug, page);

    if (!data || !data.items.length) {
      const err = new Error(`No series found for genre "${slug}"`);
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
