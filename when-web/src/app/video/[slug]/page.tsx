import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getVideoDetail, getSeriesDetail } from '@/lib/api';
import VideoPlayer from '@/components/VideoPlayer';
import EpisodeCard from '@/components/EpisodeCard';
import AnimeCard from '@/components/AnimeCard';
import SectionHeader from '@/components/SectionHeader';
import ExpandableSynopsis from '@/components/ExpandableSynopsis';
import { Star, Eye, Clock, ChevronLeft, ChevronRight, ListVideo } from 'lucide-react';
import { slugToVideoUrl, slugToSeriesUrl, videoUrlToSlug, seriesUrlToSlug } from '@/lib/utils';
import type { EpisodeItem, SeriesItem } from '@/types';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const url = slugToVideoUrl(slug);
  const data = await getVideoDetail(url).catch(() => null);
  return {
    title: data?.title ?? 'Video',
    description: data?.description?.slice(0, 160) ?? undefined,
    openGraph: data
      ? {
          title: data.title,
          description: data.description?.slice(0, 160) ?? undefined,
          images: data.thumbnail ? [data.thumbnail] : [],
          type: 'video.other',
        }
      : {},
  };
}

function normalizeUrl(u: string): string {
  return u.replace(/\/+$/, '');
}

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  const url = slugToVideoUrl(slug);

  const data = await getVideoDetail(url).catch(() => null);
  if (!data) notFound();

  let seriesUrl = data.seriesUrl ?? null;
  let prevEpisode = data.prevEpisode ?? null;
  let nextEpisode = data.nextEpisode ?? null;
  let poster = data.poster ?? null;

  // Fallback when running against an un-restarted backend without poster/seriesUrl/prevEpisode/nextEpisode
  if (data.seriesUrl === undefined || data.poster === undefined) {
    const targetSeriesUrl =
      seriesUrl ??
      (() => {
        const inferred = slug.replace(/-episode-\d+.*$/i, '-id-01');
        return inferred !== slug ? slugToSeriesUrl(inferred) : null;
      })();

    if (targetSeriesUrl) {
      const seriesData = await getSeriesDetail(targetSeriesUrl).catch(() => null);
      if (seriesData) {
        seriesUrl = seriesUrl ?? seriesData.canonicalUrl ?? targetSeriesUrl;
        poster = poster ?? seriesData.poster ?? null;
        if (prevEpisode == null && nextEpisode == null) {
          const currentNorm = normalizeUrl(data.canonicalUrl || url);
          const epIdx = seriesData.episodes.findIndex((ep) => normalizeUrl(ep.url) === currentNorm);
          if (epIdx >= 0) {
            prevEpisode =
              epIdx > 0
                ? { title: seriesData.episodes[epIdx - 1].title, url: seriesData.episodes[epIdx - 1].url }
                : null;
            nextEpisode =
              epIdx < seriesData.episodes.length - 1
                ? { title: seriesData.episodes[epIdx + 1].title, url: seriesData.episodes[epIdx + 1].url }
                : null;
          }
        }
      }
    }
  }

  const seriesHref = seriesUrl ? `/series/${seriesUrlToSlug(seriesUrl)}` : null;
  const episodeRelated = data.related.filter((r) => r.type === 'episode') as unknown as EpisodeItem[];
  const seriesRelated = data.related.filter((r) => r.type === 'series') as unknown as SeriesItem[];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main theater + episode controls + metadata */}
        <div className="xl:col-span-2 space-y-5">
          <VideoPlayer sources={data.player.sources} poster={data.player.poster} title={data.title} />

          {/* Prev / All Episodes / Next bar */}
          <nav aria-label="Episode navigation" className="grid grid-cols-[1fr_auto_1fr] sm:grid-cols-3 gap-2 sm:gap-3">
            {prevEpisode ? (
              <Link
                href={`/video/${videoUrlToSlug(prevEpisode.url)}`}
                prefetch={false}
                title={prevEpisode.title}
                className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 h-11 px-3 sm:px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] text-xs sm:text-sm font-semibold text-[var(--ink-primary)] transition-colors"
              >
                <ChevronLeft size={16} className="shrink-0 text-[var(--ink-secondary)]" />
                <span>Prev</span>
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 h-11 px-3 sm:px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm font-semibold text-[var(--ink-muted)] opacity-45 cursor-not-allowed select-none"
              >
                <ChevronLeft size={16} className="shrink-0" />
                <span>Prev</span>
              </span>
            )}

            {seriesHref ? (
              <Link
                href={seriesHref}
                prefetch={false}
                className="flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3.5 sm:px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:bg-[var(--accent-tint)] hover:border-[var(--accent-ink)] text-xs sm:text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-ink)] whitespace-nowrap transition-colors"
              >
                <ListVideo size={15} className="shrink-0" />
                <span>All Episodes</span>
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3.5 sm:px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs sm:text-sm font-semibold text-[var(--ink-muted)] opacity-45 cursor-not-allowed select-none whitespace-nowrap"
              >
                <ListVideo size={15} className="shrink-0" />
                <span>All Episodes</span>
              </span>
            )}

            {nextEpisode ? (
              <Link
                href={`/video/${videoUrlToSlug(nextEpisode.url)}`}
                prefetch={false}
                title={nextEpisode.title}
                className="flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 h-11 px-3 sm:px-4 rounded-xl border border-[var(--accent-fill)] bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <span>Next</span>
                <ChevronRight size={16} className="shrink-0" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 h-11 px-3 sm:px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm font-semibold text-[var(--ink-muted)] opacity-45 cursor-not-allowed select-none"
              >
                <span>Next</span>
                <ChevronRight size={16} className="shrink-0" />
              </span>
            )}
          </nav>

          {/* Metadata panel with series poster & expandable synopsis */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {poster && (
                seriesHref ? (
                  <Link
                    href={seriesHref}
                    prefetch={false}
                    className="group shrink-0 w-28 sm:w-32 md:w-36 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--accent-ink)] bg-[var(--bg-elevated)] transition-colors"
                  >
                    <Image
                      src={poster}
                      alt={data.series ?? data.title}
                      width={144}
                      height={216}
                      className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                      unoptimized
                      priority
                    />
                  </Link>
                ) : (
                  <div className="shrink-0 w-28 sm:w-32 md:w-36 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                    <Image
                      src={poster}
                      alt={data.series ?? data.title}
                      width={144}
                      height={216}
                      className="object-cover w-full h-full"
                      unoptimized
                      priority
                    />
                  </div>
                )
              )}

              <div className="flex-1 min-w-0 space-y-3.5">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] leading-snug text-balance">
                  {data.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--ink-secondary)] tabular-nums">
                  {data.rating != null && (
                    <span className="inline-flex items-center gap-1.5 text-[var(--rating-ink)] font-bold">
                      <Star size={14} fill="currentColor" /> {data.rating.toFixed(1)}
                    </span>
                  )}
                  {data.views && (
                    <span className="inline-flex items-center gap-1.5">
                      <Eye size={14} className="text-[var(--ink-muted)]" /> {data.views} views
                    </span>
                  )}
                  {data.timeAgo && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} className="text-[var(--ink-muted)]" /> {data.timeAgo}
                    </span>
                  )}
                </div>

                {data.genres.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {data.genres.map((g) => (
                      <Link
                        key={g.name}
                        href={`/genre/${g.url.match(/\/genre\/([^/]+)\//)?.[1] ?? ''}`}
                        className="px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-ink)] hover:bg-[var(--accent-tint)] hover:text-[var(--accent-ink)] text-[var(--ink-secondary)] text-xs font-semibold transition-colors"
                      >
                        {g.name}
                      </Link>
                    ))}
                  </div>
                )}

                {data.description && (
                  <ExpandableSynopsis
                    text={data.description}
                    className="pt-3 border-t border-[var(--border-subtle)]"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          {episodeRelated.length > 0 && (
            <section>
              <SectionHeader title="More Episodes" count={episodeRelated.length} />
              <div className="space-y-2.5">
                {episodeRelated.slice(0, 8).map((item, i) => (
                  <EpisodeCard key={item.url} item={item} compact priority={i === 0} />
                ))}
              </div>
            </section>
          )}

          {seriesRelated.length > 0 && (
            <section>
              <SectionHeader title="Related Series" />
              <div className="grid grid-cols-2 gap-4">
                {seriesRelated.slice(0, 6).map((item) => (
                  <AnimeCard key={item.url} item={item} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
