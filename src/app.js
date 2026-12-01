'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const config  = require('./config');

const homeRouter      = require('./routes/home');
const searchRouter    = require('./routes/search');
const trendingRouter  = require('./routes/trending');
const ratingsRouter   = require('./routes/ratings');
const videosRouter    = require('./routes/videos');
const genreRouter     = require('./routes/genre');
const letterRouter    = require('./routes/letter');
const allSeriesRouter = require('./routes/allseries');
const seriesRouter    = require('./routes/series');
const videoRouter     = require('./routes/video');

const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// Pretty-print JSON responses
app.set('json spaces', 2);

app.use(cors({
  origin: config.corsOrigin === '*' ? '*' : config.corsOrigin.split(',').map(s => s.trim()),
  methods: ['GET'],
}));

app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'When API — Axios + Cheerio scraper',
    endpoints: {
      home:      'GET /api/home',
      search:    'GET /api/search?q=<keyword>',
      genre:     'GET /api/genre | GET /api/genre/:slug?page=N',
      videos:    'GET /api/videos?page=N&sort=popular',
      ratings:   'GET /api/ratings?page=N',
      allSeries: 'GET /api/series/all?page=N',
      letter:    'GET /api/series/letters/list | GET /api/series/letter/:letter?page=N',
      series:    'GET /api/series?url=<series_url>',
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

app.listen(config.port, () => {
  console.log(`When API running on http://localhost:${config.port}`);
  console.log(`Target: ${config.baseUrl}`);
});

module.exports = app;
