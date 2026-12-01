import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatViews(views: string | null): string {
  if (!views) return '';
  return views;
}

export function encodeUrl(url: string): string {
  return encodeURIComponent(url);
}

export function decodeUrl(url: string): string {
  return decodeURIComponent(url);
}

/** Extract slug from watchhentai.net video URL.
 *  https://watchhentai.net/videos/hitori-tsuma-episode-1-id-01/ → hitori-tsuma-episode-1-id-01
 */
export function videoUrlToSlug(url: string): string {
  const m = url.match(/\/videos\/([^/]+)\/?$/);
  return m ? m[1] : encodeURIComponent(url);
}

/** Rebuild full video URL from slug. */
export function slugToVideoUrl(slug: string): string {
  if (slug.startsWith('http')) return decodeURIComponent(slug);
  return `https://watchhentai.net/videos/${slug}/`;
}

/** Extract slug from watchhentai.net series URL.
 *  https://watchhentai.net/series/otonari-no-nie-id-01/ → otonari-no-nie-id-01
 */
export function seriesUrlToSlug(url: string): string {
  const m = url.match(/\/series\/([^/]+)\/?$/);
  return m ? m[1] : encodeURIComponent(url);
}

/** Rebuild full series URL from slug. */
export function slugToSeriesUrl(slug: string): string {
  if (slug.startsWith('http')) return decodeURIComponent(slug);
  return `https://watchhentai.net/series/${slug}/`;
}
