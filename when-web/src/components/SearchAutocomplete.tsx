'use client';

import {
  useState,
  useEffect,
  useRef,
  useId,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Loader2, ArrowRight } from 'lucide-react';
import { searchSeries } from '@/lib/api';
import { videoUrlToSlug, seriesUrlToSlug, cn } from '@/lib/utils';
import type { EpisodeItem, SeriesItem, SearchResult } from '@/types';

type SearchResultItem = (EpisodeItem | SeriesItem) & { type: 'episode' | 'series' };

interface Props {
  initialQuery?: string;
  placeholder?: string;
  variant?: 'navbar' | 'mobile-bar' | 'page';
  autoFocus?: boolean;
  onNavigate?: () => void;
  className?: string;
}

function getItemHref(item: SearchResultItem): string {
  return item.type === 'episode'
    ? `/video/${videoUrlToSlug(item.url)}`
    : `/series/${seriesUrlToSlug(item.url)}`;
}

function getItemMeta(item: SearchResultItem): string {
  if (item.type === 'episode') {
    const ep = item as EpisodeItem;
    return [ep.timeAgo, ep.views].filter(Boolean).join(' · ');
  }
  const sr = item as SeriesItem;
  return [sr.year, sr.censored === 'uncensored' ? 'UNC' : sr.censored === 'censored' ? 'CEN' : null]
    .filter(Boolean)
    .join(' · ');
}

export default function SearchAutocomplete({
  initialQuery = '',
  placeholder = 'Search series or episodes...',
  variant = 'navbar',
  autoFocus = false,
  onNavigate,
  className,
}: Props) {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [fetched, setFetched] = useState<{
    q: string;
    data: SearchResult | null;
    error: boolean;
  }>({ q: '', data: null, error: false });

  // Sync query when initialQuery prop changes (e.g. URL ?q= updates)
  const [prevInitial, setPrevInitial] = useState(initialQuery);
  if (prevInitial !== initialQuery) {
    setPrevInitial(initialQuery);
    setQuery(initialQuery);
  }

  const trimmed = query.trim();
  const canSuggest = trimmed.length >= 2;
  const isFetching = open && canSuggest && fetched.q !== trimmed;

  // Debounced live search
  useEffect(() => {
    if (!open || trimmed.length < 2) return;
    if (fetched.q === trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchSeries(trimmed, controller.signal)
        .then((res) => {
          setFetched({ q: trimmed, data: res, error: false });
          setActiveIndex(-1);
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setFetched({ q: trimmed, data: null, error: true });
        });
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, open, fetched.q]);

  // Close on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = (fetched.q === trimmed ? fetched.data?.results.slice(0, 7) : []) ?? [];

  function navigateTo(href: string) {
    setOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    router.push(href);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      navigateTo(getItemHref(suggestions[activeIndex]));
      return;
    }
    if (trimmed) {
      navigateTo(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && canSuggest) {
      setOpen(true);
      return;
    }
    if (!open) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (suggestions.length > 0) {
          setActiveIndex((prev) => (prev + 1) % suggestions.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (suggestions.length > 0) {
          setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
        }
        break;
      case 'Escape':
        setOpen(false);
        setActiveIndex(-1);
        break;
    }
  }

  const isPage = variant === 'page';
  const isMobileBar = variant === 'mobile-bar';

  return (
    <div ref={containerRef} className={cn('relative', isPage ? 'w-full' : '', className)}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className={cn(
          'flex items-center gap-2.5',
          isPage && 'gap-3',
          isMobileBar && 'gap-2'
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] focus-within:border-[var(--accent-ink)] focus-within:ring-2 focus-within:ring-[var(--accent-ink)]/30 transition-all duration-150',
            isPage
              ? 'flex-1 rounded-xl px-4 h-12'
              : isMobileBar
                ? 'flex-1 rounded-lg px-3 h-10'
                : 'rounded-lg px-3 h-9 w-32 lg:w-60'
          )}
        >
          {isFetching ? (
            <Loader2 size={isPage ? 18 : 15} className="text-[var(--accent-ink)] animate-spin shrink-0" />
          ) : (
            <Search size={isPage ? 18 : 15} className="text-[var(--ink-muted)] shrink-0" />
          )}
          <input
            autoFocus={autoFocus}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open && canSuggest}
            aria-controls={listboxId}
            aria-activedescendant={
              activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
            }
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            className={cn(
              'bg-transparent text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none focus-visible:outline-none w-full',
              isPage ? 'text-sm sm:text-base' : 'text-sm'
            )}
          />
        </div>

        {(isPage || isMobileBar) && (
          <button
            type="submit"
            className={cn(
              'bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] text-white font-semibold text-sm transition-colors shrink-0 cursor-pointer',
              isPage ? 'h-12 px-6 rounded-xl' : 'h-10 px-4 rounded-lg'
            )}
          >
            Search
          </button>
        )}
      </form>

      {/* Autocomplete dropdown */}
      {open && canSuggest && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className={cn(
            'absolute z-50 mt-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl overflow-hidden',
            isPage || isMobileBar ? 'inset-x-0' : 'right-0 w-80 sm:w-96'
          )}
        >
          {isFetching && suggestions.length === 0 ? (
            <div className="px-4 py-5 flex items-center gap-2.5 text-xs sm:text-sm text-[var(--ink-secondary)]">
              <Loader2 size={15} className="text-[var(--accent-ink)] animate-spin shrink-0" />
              <span>Searching for &quot;{trimmed}&quot;...</span>
            </div>
          ) : fetched.q === trimmed && fetched.error ? (
            <div className="px-4 py-4 text-xs sm:text-sm text-[var(--ink-muted)]">
              Could not load suggestions right now. Press Enter to search.
            </div>
          ) : fetched.q === trimmed && suggestions.length === 0 ? (
            <div className="px-4 py-5 text-xs sm:text-sm text-[var(--ink-muted)]">
              No quick matches for &quot;<span className="text-[var(--ink-primary)] font-medium">{trimmed}</span>&quot;.
            </div>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                {suggestions.map((item, idx) => {
                  const href = getItemHref(item);
                  const meta = getItemMeta(item);
                  const isEpisode = item.type === 'episode';
                  const isSelected = idx === activeIndex;

                  return (
                    <Link
                      key={`${item.type}-${item.url}`}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                      href={href}
                      prefetch={false}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className={cn(
                        'flex items-center gap-3 px-3.5 py-2.5 transition-colors',
                        isSelected ? 'bg-[var(--bg-hover)]' : 'hover:bg-[var(--bg-hover)]'
                      )}
                    >
                      <div
                        className={cn(
                          'relative rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shrink-0',
                          isEpisode ? 'w-14 aspect-video' : 'w-9 aspect-[2/3]'
                        )}
                      >
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : null}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-semibold text-[var(--ink-primary)] line-clamp-1">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--ink-muted)] tabular-nums">
                          <span
                            className={cn(
                              'px-1.5 py-0.5 rounded font-bold uppercase tracking-wide text-[10px]',
                              isEpisode
                                ? 'bg-[var(--accent-tint)] text-[var(--accent-ink)]'
                                : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border border-[var(--border-subtle)]'
                            )}
                          >
                            {isEpisode ? 'Episode' : 'Series'}
                          </span>
                          {meta && <span className="truncate">{meta}</span>}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <Link
                href={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--accent-ink)] transition-colors"
              >
                <span className="tabular-nums">
                  View all {fetched.data?.total ?? ''} results for &quot;{trimmed}&quot;
                </span>
                <ArrowRight size={14} />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
