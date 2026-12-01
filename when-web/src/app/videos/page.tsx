'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getVideos } from '@/lib/api';
import type { PaginatedVideos } from '@/types';
import EpisodeCard from '@/components/EpisodeCard';
import Pagination from '@/components/Pagination';
import { SkeletonGrid } from '@/components/SkeletonCard';
import { PlaySquare, Flame, Clock, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

type SortMode = 'newest' | 'popular';

function VideosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const sortParam: SortMode = searchParams.get('sort') === 'popular' ? 'popular' : 'newest';
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [reloadNonce, setReloadNonce] = useState(0);
  const requestKey = `${sortParam}:${pageParam}:${reloadNonce}`;

  const [state, setState] = useState<{
    key: string;
    data: PaginatedVideos | null;
    error: string | null;
  }>({ key: '', data: null, error: null });

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getVideos(pageParam, sortParam === 'popular' ? 'popular' : null)
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, data: res, error: null });
      })
      .catch(() => {
        if (!cancelled) setState({ key: requestKey, data: null, error: 'Failed to load episodes' });
      });
    return () => {
      cancelled = true;
    };
  }, [pageParam, sortParam, requestKey]);

  const loading = state.key !== requestKey;
  const { data, error } = state;

  function navigate(nextSort: SortMode, nextPage: number) {
    const params = new URLSearchParams();
    if (nextSort === 'popular') params.set('sort', 'popular');
    if (nextPage > 1) params.set('page', String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/videos?${qs}` : '/videos');
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] text-[var(--accent-ink)] flex items-center justify-center">
            <PlaySquare size={19} />
          </span>
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
              {sortParam === 'popular' ? 'Popular Episodes' : 'Recent Episodes'}
            </h1>
            {!loading && data?.total != null && (
              <span className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                {data.total.toLocaleString()} episodes
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Sort tabs */}
          <div
            role="tablist"
            aria-label="Sort episodes"
            className="inline-flex items-center p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sortParam === 'newest'}
              onClick={() => navigate('newest', 1)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
                sortParam === 'newest'
                  ? 'bg-[var(--accent-fill)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              )}
            >
              <Clock size={13} />
              Newest
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sortParam === 'popular'}
              onClick={() => navigate('popular', 1)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
                sortParam === 'popular'
                  ? 'bg-[var(--accent-fill)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              )}
            >
              <Flame size={13} />
              Popular
            </button>
          </div>

          {!loading && data?.totalPages && (
            <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--ink-secondary)] tabular-nums">
              Page {data.currentPage} of {data.totalPages}
            </span>
          )}
        </div>
      </div>

      {!loading && error && (
        <div className="max-w-md mx-auto text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 my-12 space-y-4">
          <p className="text-sm text-[var(--ink-secondary)]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] text-white rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw size={14} /> Retry
          </button>
        </div>
      )}

      {loading && <SkeletonGrid count={16} type="episode" />}

      {!loading && !error && data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.items.filter((item) => item.url).map((item, i) => (
              <EpisodeCard key={item.url ?? i} item={item} priority={i < 8} />
            ))}
          </div>
          {data.totalPages && (
            <Pagination
              currentPage={data.currentPage}
              totalPages={data.totalPages}
              onPageChange={(p) => {
                navigate(sortParam, p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function VideosPage() {
  return (
    <Suspense>
      <VideosContent />
    </Suspense>
  );
}
