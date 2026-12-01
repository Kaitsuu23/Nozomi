'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { searchSeries } from '@/lib/api';
import type { SearchResult, EpisodeItem, SeriesItem } from '@/types';
import AnimeCard from '@/components/AnimeCard';
import EpisodeCard from '@/components/EpisodeCard';
import SectionHeader from '@/components/SectionHeader';
import SearchAutocomplete from '@/components/SearchAutocomplete';
import { SkeletonGrid } from '@/components/SkeletonCard';
import { Search, SearchX } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';

  const [state, setState] = useState<{
    key: string;
    data: SearchResult | null;
    error: string | null;
  }>({ key: '', data: null, error: null });

  useEffect(() => {
    if (!q) return;
    let cancelled = false;
    searchSeries(q)
      .then((res) => {
        if (!cancelled) setState({ key: q, data: res, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            key: q,
            data: null,
            error: 'Search failed. Please verify the API connection and try again.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  const loading = Boolean(q) && state.key !== q;
  const { data, error } = state;

  const episodes = (data?.results.filter((r) => r.type === 'episode') as (EpisodeItem & { type: string })[]) ?? [];
  const series = (data?.results.filter((r) => r.type === 'series') as (SeriesItem & { type: string })[]) ?? [];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] mb-4">
          Search Catalog
        </h1>

        <SearchAutocomplete
          variant="page"
          initialQuery={q}
          placeholder="Search series titles or episodes..."
          autoFocus
        />
      </div>

      {!q && (
        <div className="text-center py-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <Search size={36} className="text-[var(--ink-muted)] mx-auto mb-3" />
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Enter a series or episode title above to search the catalog.
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="text-center py-16 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <p className="text-sm text-[var(--ink-secondary)]">{error}</p>
        </div>
      )}

      {loading && <SkeletonGrid count={8} type="episode" />}

      {q && !loading && !error && data && data.results.length === 0 && (
        <div className="text-center py-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <SearchX size={36} className="text-[var(--ink-muted)] mx-auto mb-3" />
          <p className="text-base font-semibold text-[var(--ink-primary)] mb-1">
            No results for &quot;{q}&quot;
          </p>
          <p className="text-sm text-[var(--ink-secondary)]">
            Try a shorter keyword or browse by genre or A–Z index.
          </p>
        </div>
      )}

      {q && !loading && !error && data && data.results.length > 0 && (
        <div className="space-y-10">
          {data.total != null && (
            <p className="text-sm text-[var(--ink-secondary)] tabular-nums">
              Found <span className="font-bold text-[var(--ink-primary)]">{data.total}</span> results for &quot;
              <span className="font-semibold text-[var(--ink-primary)]">{q}</span>&quot;
            </p>
          )}

          {episodes.length > 0 && (
            <section>
              <SectionHeader title="Episodes" count={episodes.length} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {episodes.map((item) => (
                  <EpisodeCard key={item.url} item={item} />
                ))}
              </div>
            </section>
          )}

          {series.length > 0 && (
            <section>
              <SectionHeader title="Series" count={series.length} />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {series.map((item) => (
                  <AnimeCard key={item.url} item={item as SeriesItem} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
