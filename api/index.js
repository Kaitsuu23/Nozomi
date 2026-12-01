'use strict';

// Entry point for Vercel Serverless Functions.
// Vercel calls this file as a handler — no app.listen() needed.

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const config  = require('../src/config');

const homeRouter      = require('../src/routes/home');
const searchRouter    = require('../src/routes/search');
const trendingRouter  = require('../src/routes/trending');
const ratingsRouter   = require('../src/routes/ratings');
const videosRouter    = require('../src/routes/videos');
const genreRouter     = require('../src/routes/genre');
const letterRouter    = require('../src/routes/letter');
const allSeriesRouter = require('../src/routes/allseries');
const seriesRouter    = require('../src/routes/series');
const videoRouter     = require('../src/routes/video');

const { errorHandler, notFound } = require('../src/middleware/errorHandler');

const app = express();

app.set('json spaces', 2);

app.use(cors({
  origin: config.corsOrigin === '*' ? '*' : config.corsOrigin.split(',').map(s => s.trim()),
  methods: ['GET'],
}));

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Nozomi API',
    endpoints: {
      home:      'GET /api/home',
      search:    'GET /api/search?q=<keyword>',
      genre:     'GET /api/genre | GET /api/genre/:slug?page=N',
      videos:    'GET /api/videos?page=N&sort=popular',
      ratings:   'GET /api/ratings?page=N',
      trending:  'GET /api/trending?page=N',
      allSeries: 'GET /api/series/all?page=N',
      letter:    'GET /api/series/letters/list | GET /api/series/letter/:letter?page=N',
      series:    'GET /api/series?url=<series_url>',
      video:     'GET /api/video?url=<video_url>',
    },
  });
});

app.use('/api/home',           homeRouter);
app.use('/api/search',         searchRouter);
app.use('/api/trending',       trendingRouter);
app.use('/api/ratings',        ratingsRouter);
app.use('/api/videos',         videosRouter);
app.use('/api/genre',          genreRouter);
app.use('/api/series/all',     allSeriesRouter);
app.use('/api/series/letters', letterRouter);
app.use('/api/series/letter',  letterRouter);
app.use('/api/series',         seriesRouter);
app.use('/api/video',          videoRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
