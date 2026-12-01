'use strict';

const express = require('express');
const { scrapeVideoDetail } = require('../scraper');
const { validateTargetUrl }  = require('../middleware/validateUrl');

const router = express.Router();

/**
 * GET /api/video?url=<full_video_url>
 * Returns detailed information about a single video.
 *
 * Example:
 *   GET /api/video?url=https://watchhentai.net/video/some-title-XXXXXXX.html
 */
router.get('/', async (req, res, next) => {
  try {
    const targetUrl = validateTargetUrl(req.query.url);
    const data      = await scrapeVideoDetail(targetUrl);

    if (!data || !data.title) {
      const err = new Error('Video data not found at the provided URL');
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
