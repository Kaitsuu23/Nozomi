'use strict';

const express = require('express');
const { scrapeLetter } = require('../scraper');

const router = express.Router();

const LETTERS = [
  { label: '#', slug: '0' },
  ...Array.from({ length: 26 }, (_, i) => {
    const l = String.fromCharCode(97 + i);
    return { label: l.toUpperCase(), slug: l };
  }),
];

/**
 * GET /api/series/letters
 * Returns the full list of available letters for browsing.
 */
router.get('/list', (_req, res) => {
  res.json({ success: true, data: LETTERS });
});

/**
 * GET /api/series/letter/:letter?page=N
 * Browse all series by starting letter. Use "0" for titles starting with a number.
 *
 * Example:
 *   GET /api/series/letter/a
 *   GET /api/series/letter/a?page=2
 *   GET /api/series/letter/0    (numbers: ?letter=09 on the site)
 */
router.get('/:letter', async (req, res, next) => {
  try {
    const { letter } = req.params;
    const page       = req.query.page || 1;

    if (!/^([a-z]|0)$/i.test(letter)) {
      const err = new Error('Invalid letter — use a single a–z letter or "0" for numeric titles');
      err.code   = 'INVALID_PARAM';
      err.status = 400;
      return next(err);
    }

    const slug = letter === '0' ? '09' : letter.toLowerCase();

    const data = await scrapeLetter(slug, page);

    if (!data || !data.items.length) {
      const err = new Error(`No series found for letter "${letter}"`);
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
