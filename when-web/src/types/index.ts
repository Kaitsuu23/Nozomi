export interface EpisodeItem {
  title: string;
  series: string | null;
  episode: string | null;
  thumbnail: string | null;
  previews?: string[];
  url: string;
  timeAgo: string | null;
  views: string | null;
}

export interface SeriesItem {
  title: string;
  thumbnail: string | null;
  previews?: string[];
  url: string;
  year: string | null;
  censored: 'censored' | 'uncensored' | null;
}

export interface Genre {
  name: string;
  slug: string;
  url: string;
}

export interface Episode {
  title: string;
  url: string;
  thumbnail: string | null;
  date: string | null;
}

export interface SeriesDetail {
  title: string;
  poster: string | null;
  backdrop: string | null;
  description: string | null;
  genres: { name: string; url: string }[];
  year: string | null;
  censored: 'censored' | 'uncensored' | null;
  releaseDate: string | null;
  episodeCount: number | null;
  rating: number | null;
  canonicalUrl: string;
  episodes: Episode[];
  related: SeriesItem[];
}

export interface PlayerSource {
  src: string;
  type: string;
  label: string;
}

export interface VideoDetail {
  title: string;
  series: string | null;
  episode: string | null;
  thumbnail: string | null;
  poster?: string | null;
  description: string | null;
  genres: { name: string; url: string }[];
  rating: number | null;
  uploadDate: string | null;
  views: string | null;
  timeAgo: string | null;
  canonicalUrl: string;
  seriesUrl?: string | null;
  prevEpisode?: { title: string; url: string } | null;
  nextEpisode?: { title: string; url: string } | null;
  player: {
    postId: number;
    primaryUrl: string;
    alternateUrl: string;
    poster: string | null;
    sources: PlayerSource[];
  };
  related: (EpisodeItem & { type: string })[];
}

export interface HomeData {
  sections: {
    recentEpisodes: { seeAllUrl: string; items: EpisodeItem[] };
    hentaiSeries: { seeAllUrl: string; items: SeriesItem[] };
    uncensored: { seeAllUrl: string; items: SeriesItem[] };
    harem: { seeAllUrl: string; items: SeriesItem[] };
    schoolGirls: { seeAllUrl: string; items: SeriesItem[] };
  };
}

export interface PaginatedSeries {
  pageTitle: string | null;
  currentPage: number;
  totalPages: number | null;
  nextUrl: string | null;
  items: SeriesItem[];
}

export interface PaginatedVideos {
  total: number | null;
  currentPage: number;
  totalPages: number | null;
  nextUrl: string | null;
  items: EpisodeItem[];
}

export interface SearchResult {
  total: number | null;
  results: ((EpisodeItem | SeriesItem) & { type: 'episode' | 'series' })[];
}
