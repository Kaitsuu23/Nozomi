import type {
  HomeData,
  PaginatedSeries,
  PaginatedVideos,
  SeriesDetail,
  VideoDetail,
  Genre,
  SearchResult,
} from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function apiFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: 0 }, signal });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  const json = await res.json();
  return json.data as T;
}

export async function getHome(): Promise<HomeData> {
  return apiFetch<HomeData>('/api/home');
}

export async function getVideos(page = 1, sort?: 'popular' | null): Promise<PaginatedVideos> {
  const params = new URLSearchParams({ page: String(page) });
  if (sort === 'popular') params.set('sort', 'popular');
  return apiFetch<PaginatedVideos>(`/api/videos?${params.toString()}`);
}

export async function getTrending(page = 1): Promise<PaginatedSeries> {
  return apiFetch<PaginatedSeries>(`/api/trending?page=${page}`);
}

export async function getRatings(page = 1): Promise<PaginatedSeries> {
  return apiFetch<PaginatedSeries>(`/api/ratings?page=${page}`);
}

export async function getAllSeries(page = 1): Promise<PaginatedSeries> {
  return apiFetch<PaginatedSeries>(`/api/series/all?page=${page}`);
}

export async function getSeriesDetail(url: string): Promise<SeriesDetail> {
  return apiFetch<SeriesDetail>(`/api/series?url=${encodeURIComponent(url)}`);
}

export async function getVideoDetail(url: string): Promise<VideoDetail> {
  return apiFetch<VideoDetail>(`/api/video?url=${encodeURIComponent(url)}`);
}

export async function getGenreList(): Promise<Genre[]> {
  return apiFetch<Genre[]>('/api/genre');
}

export async function getGenre(slug: string, page = 1): Promise<PaginatedSeries> {
  return apiFetch<PaginatedSeries>(`/api/genre/${slug}?page=${page}`);
}

export async function getLetterList(): Promise<{ label: string; slug: string }[]> {
  return apiFetch<{ label: string; slug: string }[]>('/api/series/letters/list');
}

export async function getLetterSeries(letter: string, page = 1): Promise<PaginatedSeries> {
  return apiFetch<PaginatedSeries>(`/api/series/letter/${letter}?page=${page}`);
}

export async function searchSeries(q: string, signal?: AbortSignal): Promise<SearchResult> {
  return apiFetch<SearchResult>(`/api/search?q=${encodeURIComponent(q)}`, signal);
}
