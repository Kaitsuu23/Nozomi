import type { Metadata } from 'next';
import Link from 'next/link';
import { getGenreList } from '@/lib/api';
import { Tag, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Browse by Genre',
  description: 'Browse all hentai genres.',
};

export default async function GenrePage() {
  const genres = await getGenreList().catch(() => []);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-7 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] text-[var(--accent-ink)] flex items-center justify-center">
            <Tag size={19} />
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            Browse by Genre
          </h1>
        </div>
        {genres.length > 0 && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--ink-secondary)] tabular-nums">
            {genres.length} genres
          </span>
        )}
      </div>

      {genres.length === 0 ? (
        <div className="max-w-md mx-auto text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 my-12">
          <p className="text-sm text-[var(--ink-secondary)]">
            No genres are currently available. Make sure the API server is running.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {genres.map((genre) => (
            <Link
              key={genre.slug}
              href={`/genre/${genre.slug}`}
              className="group flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-ink)] hover:bg-[var(--accent-tint)] text-[var(--ink-primary)] hover:text-[var(--accent-ink)] text-sm font-semibold transition-colors duration-150"
            >
              <span className="truncate">{genre.name}</span>
              <ChevronRight size={15} className="text-[var(--ink-muted)] group-hover:text-[var(--accent-ink)] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
