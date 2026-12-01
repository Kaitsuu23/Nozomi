import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSeriesDetail } from '@/lib/api';
import AnimeCard from '@/components/AnimeCard';
import EpisodeCard from '@/components/EpisodeCard';
import SectionHeader from '@/components/SectionHeader';
import { Star, Calendar, Film } from 'lucide-react';
import { slugToSeriesUrl } from '@/lib/utils';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const url = slugToSeriesUrl(slug);
  const data = await getSeriesDetail(url).catch(() => null);
  return {
    title: data?.title ?? 'Series',
    description: data?.description?.slice(0, 160) ?? undefined,
    openGraph: data
      ? {
          title: data.title,
          description: data.description?.slice(0, 160) ?? undefined,
          images: data.poster ? [data.poster] : [],
        }
      : {},
  };
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  const url = slugToSeriesUrl(slug);

  const data = await getSeriesDetail(url).catch(() => null);
  if (!data) notFound();

  return (
    <div>
      {/* Backdrop */}
      {data.backdrop && (
        <div className="relative h-52 sm:h-64 md:h-80 overflow-hidden bg-[var(--bg-elevated)]">
          <Image
            src={data.backdrop}
            alt={data.title}
            fill
            className="object-cover opacity-55 scale-105 blur-[2px]"
            unoptimized
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)]/70 to-transparent" />
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div
          className={`flex flex-col sm:flex-row gap-6 relative z-10 mb-10 ${
            data.backdrop ? '-mt-28 sm:-mt-32' : ''
          }`}
        >
          {data.poster && (
            <div className="shrink-0 w-36 sm:w-44 md:w-48 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-card)]">
              <Image
                src={data.poster}
                alt={data.title}
                width={192}
                height={288}
                className="object-cover w-full h-full"
                unoptimized
                priority
              />
            </div>
          )}

          <div className="flex flex-col justify-end pb-1 min-w-0 flex-1">
            {data.censored && (
              <span
                className="inline-block w-fit text-[11px] font-bold tracking-wide px-2.5 py-0.5 rounded-md border mb-3"
                style={
                  data.censored === 'uncensored'
                    ? {
                        backgroundColor: 'var(--unc-bg)',
                        color: 'var(--unc-ink)',
                        borderColor: 'var(--unc-border)',
                      }
                    : {
                        backgroundColor: 'var(--cen-bg)',
                        color: 'var(--cen-ink)',
                        borderColor: 'var(--cen-border)',
                      }
                }
              >
                {data.censored === 'uncensored' ? 'UNCENSORED' : 'CENSORED'}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--ink-primary)] mb-3 leading-tight text-balance">
              {data.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--ink-secondary)] mb-4 tabular-nums">
              {data.rating != null && (
                <span className="inline-flex items-center gap-1.5 text-[var(--rating-ink)] font-bold">
                  <Star size={15} fill="currentColor" />
                  <span>
                    {data.rating.toFixed(1)}
                    <span className="text-[var(--ink-muted)] font-normal">/10</span>
                  </span>
                </span>
              )}
              {data.year && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-[var(--ink-muted)]" /> {data.year}
                </span>
              )}
              {data.episodeCount != null && (
                <span className="inline-flex items-center gap-1.5">
                  <Film size={14} className="text-[var(--ink-muted)]" /> {data.episodeCount} episode
                  {data.episodeCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {data.genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {data.genres.map((g) => (
                  <Link
                    key={g.name}
                    href={`/genre/${g.url.match(/\/genre\/([^/]+)\//)?.[1] ?? ''}`}
                    className="px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-ink)] hover:bg-[var(--accent-tint)] hover:text-[var(--accent-ink)] text-[var(--ink-secondary)] text-xs font-semibold transition-colors"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {data.description && (
              <section>
                <SectionHeader title="Synopsis" />
                <p className="text-[var(--ink-secondary)] text-[15px] leading-relaxed whitespace-pre-line max-w-[68ch] text-pretty">
                  {data.description}
                </p>
              </section>
            )}

            {data.episodes.length > 0 && (
              <section>
                <SectionHeader title="Episodes" count={data.episodes.length} />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {data.episodes.map((ep) => (
                    <EpisodeCard
                      key={ep.url}
                      item={{
                        title: ep.title,
                        series: data.title,
                        episode: null,
                        thumbnail: ep.thumbnail,
                        url: ep.url,
                        timeAgo: ep.date,
                        views: null,
                      }}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          {data.related.length > 0 && (
            <aside>
              <SectionHeader title="Related Series" />
              <div className="grid grid-cols-2 gap-4">
                {data.related.slice(0, 8).map((item) => (
                  <AnimeCard key={item.url} item={item} />
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
