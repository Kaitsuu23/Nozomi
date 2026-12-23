'use strict';

const cheerio = require('cheerio');
const config  = require('../config');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function absUrl(href) {
  if (!href) return null;
  href = href.trim();
  if (!href) return null;
  if (href.startsWith('http')) return href;
  return config.baseUrl + (href.startsWith('/') ? href : '/' + href);
}

function clean(str) {
  return str ? str.replace(/\s+/g, ' ').trim() : null;
}

// ─── Episode card  (article.item.se.episodes) ────────────────────────────────
// Used in: Recent Episodes section

function parseEpisodeCard($, el) {
  const $el      = $(el);
  const $link    = $el.find('a.ep-bd-link, .season_m a, .data a').first();
  const $img     = $el.find('img.ep-bd-base, .poster img').first();
  const $serie   = $el.find('span.serie');
  const $epNum   = $el.find('h3');
  const $vidText = $el.find('.videotext');

  const url       = absUrl($link.attr('href'));
  const rawThumb  = $img.attr('data-src') || $img.attr('src') || null;
  const thumbnail = rawThumb && !rawThumb.startsWith('data:') ? absUrl(rawThumb) : null;
  const series    = clean($serie.text());
  const episode   = clean($epNum.text());
  const title     = series && episode ? `${series} – ${episode}` : clean($link.attr('title'));

  // Multi-frame hover previews from .ep-bd-preview[data-backdrops]
  let previews = [];
  const rawBackdrops = $el.find('[data-backdrops]').first().attr('data-backdrops');
  if (rawBackdrops) {
    try {
      const arr = JSON.parse(rawBackdrops);
      if (Array.isArray(arr)) {
        previews = arr
          .map((u) => (typeof u === 'string' && !u.startsWith('data:') ? absUrl(u) : null))
          .filter(Boolean);
      }
    } catch (_) {}
  }

  // videotext: "2 days ago" (left) and "31K" views (right)
  const spans    = $vidText.find('div');
  const timeAgo  = clean(spans.first().text()) || null;
  const views    = spans.length > 1 ? (clean(spans.last().text()) || null) : null;

  return { title, series, episode, thumbnail, previews, url, timeAgo, views };
}

// ─── Series card  (article.item.tvshows) ─────────────────────────────────────
// Used in: Hentai Series, Uncensored, Harem sections

function parseSeriesCard($, el) {
  const $el     = $(el);
  const $img    = $el.find('img');
  const $a      = $el.find('div.data h3 a, div.data strong a').first();
  const $year   = $el.find('.buttonyear span');
  const $unc    = $el.find('.buttonuncensured');
  const $cen    = $el.find('.buttoncensured');

  const url       = absUrl($a.attr('href'));
  const title     = clean($a.attr('title') || $a.text());
  const thumbnail = absUrl($img.attr('data-src') || $img.attr('src'));
  const year      = clean($year.text()) || null;
  const censored  = $unc.length ? 'uncensored' : $cen.length ? 'censored' : null;

  return { title, thumbnail, url, year, censored };
}

// ─── HOME ─────────────────────────────────────────────────────────────────────

function parseHome(html) {
  const $ = cheerio.load(html);

  // ── Recent Episodes ──────────────────────────────────────────────────────
  const recentEpisodes = [];
  $('article.item.se.episodes').each((_, el) => {
    const c = parseEpisodeCard($, el);
    if (c.title) recentEpisodes.push(c);
  });

  // ── Hentai Series — items div comes directly after the header ─────────────
  const hentaiSeries = [];
  $('.home-module-subtitle').each((_, subtitleEl) => {
    if (clean($(subtitleEl).text()) !== 'Browse the best hentai series') return;
    const $header = $(subtitleEl).parent().parent();
    $header.next().find('article.item.tvshows').each((_, el) => {
      const c = parseSeriesCard($, el);
      if (c.title) hentaiSeries.push(c);
    });
  });

  // ── Uncensored — directly in #genre_uncensored owl carousel ──────────────
  const uncensored = [];
  $('#genre_uncensored article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) uncensored.push(c);
  });

  // ── Harem — directly in #genre_harem ─────────────────────────────────────
  const harem = [];
  $('#genre_harem article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) harem.push(c);
  });

  // ── School Girls — directly in #genre_school-girls ───────────────────────
  const schoolGirls = [];
  $('#genre_school-girls article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) schoolGirls.push(c);
  });

  return {
    sections: {
      recentEpisodes: {
        seeAllUrl: absUrl($('a[title="See all hentai episodes"]').first().attr('href')) || `${config.baseUrl}/videos/`,
        items: recentEpisodes,
      },
      hentaiSeries: {
        seeAllUrl: absUrl($('a[title="See all hentai series"]').first().attr('href')) || `${config.baseUrl}/series/`,
        items: hentaiSeries,
      },
      uncensored: {
        seeAllUrl: `${config.baseUrl}/genre/uncensored/`,
        items: uncensored,
      },
      harem: {
        seeAllUrl: `${config.baseUrl}/genre/harem/`,
        items: harem,
      },
      schoolGirls: {
        seeAllUrl: `${config.baseUrl}/genre/school-girls/`,
        items: schoolGirls,
      },
    },
  };
}

// ─── VIDEOS PAGE ──────────────────────────────────────────────────────────────

/**
 * Parse /videos/ index page — "Recently added" section with total count + pagination.
 * Page 2+ uses /videos/page/N/ which has the same episode list structure.
 */
function parseVideosPage(html) {
  const $ = cheerio.load(html);

  // Total count — <span> right after h2.module-title "Recently added" / "Most popular"
  let total = null;
  $('h2.module-title').each((_, el) => {
    const txt = clean($(el).text());
    if (txt !== 'Recently added' && txt !== 'Most popular') return;
    const countText = clean($(el).next('span').text());
    if (countText) {
      const m = countText.replace(/,/g, '').match(/(\d+)/);
      if (m) total = parseInt(m[1], 10);
    }
  });

  // Episodes — only from "Recently added" / "Most popular" section
  const items = [];
  $('h2.module-title').each((_, el) => {
    const txt = clean($(el).text());
    if (txt !== 'Recently added' && txt !== 'Most popular') return;
    $(el).parent().nextAll('div').first().find('article.item.se.episodes').each((__, card) => {
      const c = parseEpisodeCard($, card);
      if (c.title && c.url) items.push(c);
    });
  });

  const statusText  = clean($('.pagination__status').text());
  const statusMatch = statusText && statusText.match(/Page\s+(\d+)\s+of\s+(\d+)/i);
  const currentPage = statusMatch ? parseInt(statusMatch[1], 10) : 1;
  const totalPages  = statusMatch ? parseInt(statusMatch[2], 10) : null;

  const nextPage = currentPage + 1;
  let nextUrl = null;
  if (totalPages && nextPage <= totalPages) {
    $('.pagination a').each((_, el) => {
      const txt  = clean($(el).text());
      const href = $(el).attr('href') || '';
      if (txt === String(nextPage) && href) {
        nextUrl = absUrl(href);
        return false;
      }
    });
  }

  return { total, currentPage, totalPages, nextUrl, items };
}

// ─── SERIES INDEX ─────────────────────────────────────────────────────────────

function parseSeriesIndex(html) {
  const $ = cheerio.load(html);

  // Recently added — lives in div.animation-2.items.full after the <header>
  const recentlyAdded = [];
  $('h2.module-title').each((_, el) => {
    if (clean($(el).text()) !== 'Recently added') return;
    $(el).parent().next().find('article.item.tvshows').each((__, card) => {
      const c = parseSeriesCard($, card);
      if (c.title) recentlyAdded.push(c);
    });
  });

  // Pagination — same format as other listing pages
  const statusText  = clean($('.pagination__status').text());
  const statusMatch = statusText && statusText.match(/Page\s+(\d+)\s+of\s+(\d+)/i);
  const currentPage = statusMatch ? parseInt(statusMatch[1], 10) : 1;
  const totalPages  = statusMatch ? parseInt(statusMatch[2], 10) : null;

  const nextPage = currentPage + 1;
  let nextUrl = null;
  if (totalPages && nextPage <= totalPages) {
    $('.pagination a').each((_, el) => {
      const txt  = clean($(el).text());
      const href = $(el).attr('href') || '';
      if (txt === String(nextPage) && href) {
        nextUrl = absUrl(href);
        return false;
      }
    });
  }

  return { currentPage, totalPages, nextUrl, items: recentlyAdded };
}

// ─── GENRE LIST ───────────────────────────────────────────────────────────────

function parseGenreList(html) {
  const $ = cheerio.load(html);

  const genres = [];
  const seen   = new Set();

  // Sidebar widget contains the full alphabetical genre list
  $('.sidebar a[href*="/genre/"]').each((_, el) => {
    const name = clean($(el).text());
    const href = $(el).attr('href') || '';
    const m    = href.match(/\/genre\/([a-z0-9-]+)\//i);
    if (name && m && !seen.has(m[1])) {
      seen.add(m[1]);
      genres.push({ name, slug: m[1], url: absUrl(href) });
    }
  });

  return genres;
}

// ─── GENRE PAGE ───────────────────────────────────────────────────────────────

/**
 * Parse /genre/:slug/ and /genre/:slug/page/N/
 * Returns series cards with pagination metadata.
 */
function parseGenrePage(html) {
  const $ = cheerio.load(html);

  const items = [];
  $('article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) items.push(c);
  });

  const pageTitle = clean($('h1').first().text());

  // Pagination: "Page 1 of 15"
  const statusText  = clean($('.pagination__status').text());
  const statusMatch = statusText && statusText.match(/Page\s+(\d+)\s+of\s+(\d+)/i);
  const currentPage = statusMatch ? parseInt(statusMatch[1], 10) : 1;
  const totalPages  = statusMatch ? parseInt(statusMatch[2], 10) : null;

  // Next page — find the pagination link for page currentPage+1
  const nextPage = currentPage + 1;
  let nextUrl = null;
  if (totalPages && nextPage <= totalPages) {
    $('.pagination a').each((_, el) => {
      const txt  = clean($(el).text());
      const href = $(el).attr('href') || '';
      if (txt === String(nextPage) && href) {
        nextUrl = absUrl(href);
        return false;
      }
    });
  }

  return { pageTitle, currentPage, totalPages, nextUrl, items };
}

// ─── SEARCH ───────────────────────────────────────────────────────────────────

function parseSearch(html) {
  const $ = cheerio.load(html);

  const results = [];

  // Search results can be episodes or series
  $('article.item.se.episodes').each((_, el) => {
    const c = parseEpisodeCard($, el);
    if (c.title) results.push({ ...c, type: 'episode' });
  });

  $('article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) results.push({ ...c, type: 'series' });
  });

  const totalText = clean($('.total_results, .results-title, h1').first().text());
  const totalM    = totalText && totalText.match(/(\d+)/);
  const total     = totalM ? parseInt(totalM[1], 10) : null;

  return { total, results };
}

// ─── SERIES DETAIL ────────────────────────────────────────────────────────────

function parseSeriesDetail(html) {
  const $ = cheerio.load(html);

  // Title — from h1, not og:title (which has " - Watch Hentai" suffix)
  const title = clean($('h1').first().text());

  // Poster — .poster img always has a real src (not lazy-loaded)
  const poster = absUrl($('.poster img').attr('src') || null);

  // Backdrop from og:image
  const backdrop = absUrl($("meta[property='og:image']").attr('content') || null);

  // Description — join all <p> inside .wp-content
  const descParts = [];
  $('.wp-content p').each((_, el) => {
    const t = clean($(el).text());
    if (t) descParts.push(t);
  });
  const description = descParts.length ? descParts.join('\n\n') : null;

  // Genres
  const genres = [];
  $('.sgeneros a').each((_, el) => {
    const name = clean($(el).text());
    const href = $(el).attr('href') || '';
    if (name) genres.push({ name, url: absUrl(href) });
  });

  // Year — .buttonyear inside .sheader only (not all on page)
  const year = clean($('.sheader .buttonyear span').text()) || null;

  // Censorship
  const censored = $('.sheader .buttonuncensured').length
    ? 'uncensored'
    : $('.sheader .buttoncensured').length ? 'censored' : null;

  // Release date & episode count from .data .extra
  const releaseDate = clean($('.data .date').first().text()) || null;
  const episodesText = clean($('.data .episodes a').text()) || null;
  const episodesMatch = episodesText && episodesText.match(/(\d+)/);
  const episodeCount = episodesMatch ? parseInt(episodesMatch[1], 10) : null;

  // Episode list from #seasons ul.episodios
  const episodes = [];
  $('.episodios li').each((_, el) => {
    const $a   = $(el).find('a.tv-ep-card-link');
    const $img = $(el).find('img');
    const url  = absUrl($a.attr('href'));
    if (!url) return;

    // Strip " Watch Hentai" suffix from title attr
    const rawTitle = $a.attr('title') || '';
    const epTitle  = clean(rawTitle.replace(/\s*Watch Hentai\s*$/i, ''));

    const thumbnail = absUrl($img.attr('data-src') || $img.attr('src') || null);
    // Skip base64 placeholders
    const cleanThumb = thumbnail && !thumbnail.startsWith('data:') ? thumbnail : null;

    const spans = $(el).find('span');
    const epName = clean(spans.eq(0).text()) || epTitle;
    const epDate = clean(spans.eq(1).text()) || null;

    episodes.push({ title: epName, url, thumbnail: cleanThumb, date: epDate });
  });

  // Related series from article.item.tvshows
  const related = [];
  $('article.item.tvshows').each((_, el) => {
    const c = parseSeriesCard($, el);
    if (c.title) related.push(c);
  });

  // Rating — from itemprop attributes (only present on series page)
  const ratingValue = parseFloat($('[itemprop="ratingValue"]').attr('content') || $('[itemprop="ratingValue"]').text()) || null;
  const ratingCount = parseInt($('[itemprop="ratingCount"]').attr('content') || $('[itemprop="ratingCount"]').text(), 10) || null;
  const rating = ratingValue ?? null;

  const canonicalUrl = absUrl($('link[rel="canonical"]').attr('href'));

  return {
    title,
    poster,
    backdrop,
    description,
    censored,
    releaseDate,
    episodeCount,
    rating,
    genres,
    canonicalUrl,
    episodes,
    related,
  };
}

// ─── VIDEO DETAIL ─────────────────────────────────────────────────────────────

function parseVideoDetail(html) {
  const $ = cheerio.load(html);

  // Title — use h1 directly; og:title has " - Watch Hentai..." suffix
  const h1Text = clean($('h1').first().text());
  const title  = h1Text || clean($('meta[property="og:title"]').attr('content'));

  // Thumbnail — og:image is the most reliable source
  const thumbnail = absUrl(
    $('meta[property="og:image"]').attr('content') ||
    $('video').attr('poster') ||
    $('img.ep-bd-base').attr('data-src') ||
    $('img.ep-bd-base').attr('src')
  );

  // Description — og:description / meta description are clean
  const ogDescription = clean(
    $('meta[property="og:description"]').attr('content') ||
    $('meta[name="description"]').attr('content')
  );

  // Series page URL — link with "/series/" slug present in the page
  // e.g. "All Episodes" link pointing to /series/otonari-no-nie-id-01/
  let seriesUrl = null;
  $('a[href*="/series/"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    // Skip the generic /series/ listing page
    if (href.match(/\/series\/[^/]+\//)) {
      seriesUrl = absUrl(href);
      return false; // break
    }
  });

  // Series & episode — parse from h1 "Series – Episode N"
  const h1Parts   = h1Text ? h1Text.split(/\s*[–—-]\s*/) : [];
  const seriesTitle = h1Parts.length >= 2
    ? h1Parts.slice(0, h1Parts.length - 1).join(' – ')
    : clean($('h2').first().text()) || null;
  const episodeNum = h1Parts.length >= 2
    ? h1Parts[h1Parts.length - 1]
    : null;

  // Player — extract iframe data-* attrs from #search_iframe
  const $iframe      = $('#search_iframe');
  const primaryUrl   = absUrl($iframe.attr('data-primary-player-url'));
  const alternateUrl = absUrl($iframe.attr('data-alternate-player-url'));

  // Post ID — from body class "postid-XXXXX" or qualifiedViewPostId in script
  let postId = null;
  const bodyClass = $('body').attr('class') || '';
  const bodyMatch = bodyClass.match(/postid-(\d+)/);
  if (bodyMatch) {
    postId = parseInt(bodyMatch[1], 10);
  } else {
    $('script').each((_, el) => {
      const txt = $(el).children().first().data() || $(el).html() || '';
      const m = txt.match(/qualifiedViewPostId\s*=\s*(\d+)/);
      if (m) { postId = parseInt(m[1], 10); return false; }
    });
  }

  const player = {
    postId,
    primaryUrl,
    alternateUrl,
    poster: thumbnail,
    // sources populated by scraper after fetching player pages
    sources: [],
  };

  // Genres — only from .sgeneros, not navbar/sidebar links
  const genres = [];
  $('.sgeneros a').each((_, el) => {
    const name = clean($(el).text());
    const href = $(el).attr('href') || '';
    if (name) genres.push({ name, url: absUrl(href) });
  });

  const views = clean($('.videotext div:last-child, .views').text().replace(/[^\d.KM]/g, '')) || null;
  const timeAgo = clean($('.videotext div:first-child').text()) || null;

  // Discovery episodes — from #dt-episodes-discovery carousel
  const related = [];
  const canonicalUrl = absUrl($('link[rel="canonical"]').attr('href'));

  $('#dt-episodes-discovery article.item.se.episodes').each((_, el) => {
    const c = parseEpisodeCard($, el);
    if (c.title && c.url && c.url !== canonicalUrl) {
      related.push({ ...c, type: 'episode' });
    }
  });

  // Fallback to all episode cards if discovery section is empty
  if (!related.length) {
    $('article.item.se.episodes').each((_, el) => {
      const c = parseEpisodeCard($, el);
      if (c.title && c.url && c.url !== canonicalUrl) {
        related.push({ ...c, type: 'episode' });
      }
    });
  }

  // Shuffle to match the site's randomized carousel behavior
  for (let i = related.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [related[i], related[j]] = [related[j], related[i]];
  }

  return {
    title,
    series: seriesTitle,
    episode: episodeNum,
    thumbnail,
    description: null,       // populated by scraper from series page
    seriesUrl,               // used by scraper to fetch synopsis, then removed
    ogDescription,           // fallback if series page unavailable
    genres,
    canonicalUrl,
    player,
    related,
  };
}

// ─── PLAYER PAGE ─────────────────────────────────────────────────────────────

/**
 * Decode the obfuscated media URL used by watchhentai.net's player pages.
 * Ported directly from the site's whDecodeMediaUrl() browser function.
 */
function whDecodeMediaUrl(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const x    = Buffer.from(s, 'base64').toString('binary');
  const k    = 13;
  let r      = '';
  for (let i = 0; i < x.length; i++) {
    r += String.fromCharCode(x.charCodeAt(i) ^ ((k + i % 17) & 255));
  }
  return Buffer.from(r.split('').reverse().join(''), 'base64').toString('binary');
}

/**
 * Parse a /player/ or /player-alt/ page and return decoded stream sources.
 * Returns an array of { src, type, label } objects.
 */
function parsePlayerPage(html) {
  const $ = cheerio.load(html);
  const sources = [];
  const seen    = new Set();

  // 1. Fastest path: schema.org VideoObject LD+JSON has contentUrl in plain text
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html());
      const url  = data.contentUrl || data.embedUrl || null;
      if (url && !seen.has(url)) {
        seen.add(url);
        const type = url.includes('.m3u8') ? 'application/x-mpegURL' : 'video/mp4';
        sources.push({ src: url, type, label: 'Auto' });
      }
    } catch (_) {}
  });

  // 2. Decode whJwSources (JW Player)
  $('script').each((_, el) => {
    const txt = $(el).html() || '';
    const m = txt.match(/var\s+whJwSources\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) return;
    try {
      const arr = JSON.parse(m[1]);
      arr.forEach(item => {
        if (!item.file) return;
        const decoded = whDecodeMediaUrl(item.file);
        if (!seen.has(decoded)) {
          seen.add(decoded);
          const type = decoded.includes('.m3u8') ? 'application/x-mpegURL' : 'video/mp4';
          sources.push({ src: decoded, type, label: item.label || 'Auto' });
        }
      });
    } catch (_) {}
  });

  // 3. Decode whVjsSources (VideoJS / alternate player)
  $('script').each((_, el) => {
    const txt = $(el).html() || '';
    const m = txt.match(/var\s+whVjsSources\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) return;
    try {
      const arr = JSON.parse(m[1]);
      arr.forEach(item => {
        if (!item.file) return;
        const decoded = whDecodeMediaUrl(item.file);
        if (!seen.has(decoded)) {
          seen.add(decoded);
          const type = decoded.includes('.m3u8') ? 'application/x-mpegURL' : 'video/mp4';
          sources.push({ src: decoded, type, label: item.label || 'Auto' });
        }
      });
    } catch (_) {}
  });

  // If there are quality-labelled sources (1080p, 720p, etc),
  // drop the generic "Auto" entry — it's usually the same file or broken
  const hasQuality = sources.some(s => s.label !== 'Auto');
  return hasQuality ? sources.filter(s => s.label !== 'Auto') : sources;
}

module.exports = {
  parseHome,
  parseVideosPage,
  parseSeriesIndex,
  parseGenreList,
  parseGenrePage,
  parseSearch,
  parseSeriesDetail,
  parseVideoDetail,
  parsePlayerPage,
};
