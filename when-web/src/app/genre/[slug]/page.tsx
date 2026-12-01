'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { getGenre } from '@/lib/api';
import type { PaginatedSeries } from '@/types';
import AnimeCard from '@/components/AnimeCard';
import Pagination from '@/components/Pagination';
import { SkeletonGrid } from '@/components/SkeletonCard';
import Link from 'next/link';
import { ChevronRight, RotateCcw } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

export default function GenreDetailPage({ params }: Props) {
  const { slug } = use(params);
  const [page, setPage] = useState(1);
  const [reloadNonce, setReloadNonce] = useState(0);
  const requestKey = `${slug}:${page}:${reloadNonce}`;
  const [state, setState] = useState<{
    key: string;
    data: PaginatedSeries | null;
    error: string | null;
  }>({ key: '', data: null, error: null });

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getGenre(slug, page)
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, data: res, error: null });
      })
      .catch(() => {
        if (!cancelled) setState({ key: requestKey, data: null, error: 'Failed to load genre' });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, page, requestKey]);

  const loading = state.key !== requestKey;
  const { data, error } = state;
  const title = data?.pageTitle ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mb-5">
        <Link href="/genre" className="hover:text-[var(--accent-ink)] transition-colors font-medium">
          Genres
        </Link>
        <ChevronRight size={13} />
        <span className="text-[var(--ink-primary)] font-semibold">{title}</span>
      </nav>

      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-7 border-b border-[var(--border-subtle)]">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] text-balance">
          {title}
        </h1>
        {!loading && data?.totalPages && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--ink-secondary)] tabular-nums">
            Page {data.currentPage} of {data.totalPages}
          </span>
        )}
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

      {loading && <SkeletonGrid count={24} type="anime" />}

      {!loading && !error && data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.items.map((item) => (
              <AnimeCard key={item.url} item={item} />
            ))}
          </div>
          {data.totalPages && (
            <Pagination
              currentPage={data.currentPage}
              totalPages={data.totalPages}
              onPageChange={(p) => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
