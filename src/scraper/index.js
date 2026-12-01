'use strict';

const config = require('../config');
const { fetchHTML } = require('./httpClient');
const { parseHome, parseVideosPage, parseSeriesIndex, parseGenreList, parseGenrePage, parseSearch, parseSeriesDetail, parseVideoDetail, parsePlayerPage } = require('./parsers');

const BASE = config.baseUrl;

async function scrapeHome() {
  const html = await fetchHTML(`${BASE}/`);
  return parseHome(html);
}

async function scrapeSearch(query) {
  const encoded = encodeURIComponent(query.trim());
  const html    = await fetchHTML(`${BASE}/?s=${encoded}`);
  return parseSearch(html);
}

async function scrapeRatings(page) {
  const pageNum = parseInt(page, 10) || 1;
  const url = pageNum > 1
    ? `${BASE}/ratings/page/${pageNum}/`
    : `${BASE}/ratings/`;
  const html = await fetchHTML(url);
  return parseGenrePage(html);
}

async function scrapeAllVideos(page, sort) {
  const pageNum = parseInt(page, 10) || 1;
  const validSort = sort === 'popular' ? 'popular' : null;

  let url;
  if (pageNum > 1) {
    url = validSort
      ? `${BASE}/videos/page/${pageNum}/?sort=${validSort}`
      : `${BASE}/videos/page/${pageNum}/`;
  } else {
    url = validSort
      ? `${BASE}/videos/?sort=${validSort}`
      : `${BASE}/videos/`;
  }

  const html = await fetchHTML(url);
  return parseVideosPage(html);
}

async function scrapeTrending(page) {
  const pageNum = parseInt(page, 10) || 1;
  const url = pageNum > 1
    ? `${BASE}/trending/page/${pageNum}/`
    : `${BASE}/trending/`;
  const html = await fetchHTML(url);
  return parseGenrePage(html);
}

async function scrapeAllSeries(page) {
  const pageNum = parseInt(page, 10) || 1;
  if (pageNum === 1) {
    const html = await fetchHTML(`${BASE}/series/`);
    return parseSeriesIndex(html);
  }
  const html = await fetchHTML(`${BASE}/series/page/${pageNum}/`);
  return parseGenrePage(html);
}

async function scrapeGenreList() {
  // Any genre page has the full sidebar list; use a stable one
  const html = await fetchHTML(`${BASE}/genre/action/`);
  return parseGenreList(html);
}

async function scrapeGenre(slug, page) {
  const pageNum = parseInt(page, 10) || 1;
  const url = pageNum > 1
    ? `${BASE}/genre/${slug}/page/${pageNum}/`
    : `${BASE}/genre/${slug}/`;
  const html = await fetchHTML(url);
  return parseGenrePage(html);
}

async function scrapeLetter(letter, page) {
  const pageNum = parseInt(page, 10) || 1;
  const url = pageNum > 1
    ? `${BASE}/series/page/${pageNum}/?letter=${encodeURIComponent(letter)}`
    : `${BASE}/series/?letter=${encodeURIComponent(letter)}`;
  const html = await fetchHTML(url);
  return parseGenrePage(html);
}

async function scrapeSeriesDetail(seriesUrl) {
  const html = await fetchHTML(seriesUrl);
  return parseSeriesDetail(html);
}

async function scrapeVideoDetail(videoUrl) {
  const html = await fetchHTML(videoUrl);
  const data = parseVideoDetail(html);

  // Fetch player pages + series page (for synopsis) all in parallel
  const { primaryUrl, alternateUrl, seriesUrl } = data.player
    ? { ...data.player, seriesUrl: data.seriesUrl }
    : { primaryUrl: null, alternateUrl: null, seriesUrl: data.seriesUrl };

  const [primaryHtml, altHtml, seriesHtml] = await Promise.all([
    primaryUrl   ? fetchHTML(primaryUrl).catch(() => null)   : Promise.resolve(null),
    alternateUrl ? fetchHTML(alternateUrl).catch(() => null) : Promise.resolve(null),
    seriesUrl    ? fetchHTML(seriesUrl).catch(() => null)    : Promise.resolve(null),
  ]);

  // Decode stream sources
  const seen    = new Set();
  const sources = [];
  function addSources(pageHtml) {
    if (!pageHtml) return;
    parsePlayerPage(pageHtml).forEach(s => {
      if (!seen.has(s.src)) { seen.add(s.src); sources.push(s); }
    });
  }
  addSources(primaryHtml);
  addSources(altHtml);
  data.player.sources = sources;

  // Synopsis + rating + poster + episode navigation from series page
  if (seriesHtml) {
    const seriesData = parseSeriesDetail(seriesHtml);
    data.description = seriesData.description || data.ogDescription;
    data.rating      = seriesData.rating || null;
    data.poster      = seriesData.poster || null;

    const norm = (u) => (u || '').replace(/\/+$/, '');
    const currentNorm = norm(data.canonicalUrl || videoUrl);
    const epIdx = seriesData.episodes.findIndex((ep) => norm(ep.url) === currentNorm);
    data.seriesUrl = data.seriesUrl || null;
    data.prevEpisode = epIdx > 0
      ? { title: seriesData.episodes[epIdx - 1].title, url: seriesData.episodes[epIdx - 1].url }
      : null;
    data.nextEpisode = epIdx >= 0 && epIdx < seriesData.episodes.length - 1
      ? { title: seriesData.episodes[epIdx + 1].title, url: seriesData.episodes[epIdx + 1].url }
      : null;
  } else {
    data.description = data.ogDescription;
    data.rating      = null;
    data.poster      = null;
    data.seriesUrl   = data.seriesUrl || null;
    data.prevEpisode = null;
    data.nextEpisode = null;
  }

  // Clean up internal fields not meant for the response
  delete data.ogDescription;

  return data;
}

module.exports = { scrapeHome, scrapeSearch, scrapeRatings, scrapeAllVideos, scrapeTrending, scrapeAllSeries, scrapeGenreList, scrapeGenre, scrapeLetter, scrapeSeriesDetail, scrapeVideoDetail };
