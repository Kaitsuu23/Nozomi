'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, Clock, Play } from 'lucide-react';
import type { EpisodeItem } from '@/types';
import { videoUrlToSlug } from '@/lib/utils';

interface Props {
  item: EpisodeItem;
  compact?: boolean;
  priority?: boolean;
}

export default function EpisodeCard({ item, compact = false, priority = false }: Props) {
  const href = `/video/${videoUrlToSlug(item.url)}`;
  const frames = item.previews && item.previews.length > 1 ? item.previews : null;

  const [hovered, setHovered] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const preloadedRef = useRef(false);

  useEffect(() => {
    if (!hovered || !frames) return;
    const id = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, 700);
    return () => clearInterval(id);
  }, [hovered, frames]);

  function handleMouseEnter() {
    if (!frames) return;
    if (!preloadedRef.current) {
      preloadedRef.current = true;
      frames.forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
    }
    setHovered(true);
    setFrameIndex(1 % frames.length);
  }

  function handleMouseLeave() {
    if (!frames) return;
    setHovered(false);
    setFrameIndex(0);
  }

  const activeThumb = hovered && frames ? frames[frameIndex] : item.thumbnail;

  if (compact) {
    return (
      <Link
        href={href}
        prefetch={false}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="group flex items-center gap-3.5 p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors duration-150"
      >
        <div className="relative w-32 sm:w-36 aspect-video rounded-lg overflow-hidden bg-[var(--bg-elevated)] shrink-0">
          {activeThumb ? (
            <Image
              src={activeThumb}
              alt={item.title}
              fill
              sizes="144px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              unoptimized
              priority={priority}
              loading={priority ? 'eager' : 'lazy'}
            />
          ) : (
            <div className="w-full h-full bg-[var(--bg-elevated)]" />
          )}
          <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-[var(--accent-fill)] text-white flex items-center justify-center opacity-90 group-hover:scale-110 transition-transform duration-150">
            <Play size={11} fill="currentColor" className="ml-0.5" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-ink)] transition-colors line-clamp-2 leading-snug">
            {item.title}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[var(--ink-muted)] tabular-nums">
            {item.timeAgo && (
              <span className="inline-flex items-center gap-1">
                <Clock size={11} />
                {item.timeAgo}
              </span>
            )}
            {item.views && item.views !== item.timeAgo && (
              <span className="inline-flex items-center gap-1">
                <Eye size={11} />
                {item.views}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="group block"
      prefetch={false}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative aspect-video rounded-xl overflow-hidden border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] bg-[var(--bg-card)] transition-colors duration-150">
        {activeThumb ? (
          <Image
            src={activeThumb}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            unoptimized
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
          />
        ) : (
          <div className="w-full h-full bg-[var(--bg-elevated)] flex items-center justify-center p-3">
            <span className="text-[var(--ink-muted)] text-xs text-center font-medium line-clamp-2">
              {item.title}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 opacity-75 group-hover:opacity-90 transition-opacity duration-200" />

        {/* Preview frame progress indicator on hover */}
        {hovered && frames && (
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 flex gap-1 p-1.5 z-10"
          >
            {frames.map((_, idx) => (
              <span
                key={idx}
                className={`h-0.5 flex-1 rounded-full transition-colors duration-150 ${
                  idx === frameIndex ? 'bg-[var(--accent-ink)]' : 'bg-white/35'
                }`}
              />
            ))}
          </div>
        )}

        {/* Time badge */}
        {item.timeAgo && (
          <span className="absolute top-2.5 left-2 inline-flex items-center gap-1 text-[11px] font-medium tabular-nums bg-black/75 text-[#F4F0E8] px-2 py-0.5 rounded-md">
            <Clock size={10} />
            {item.timeAgo}
          </span>
        )}

        {/* Views badge */}
        {item.views && item.views !== item.timeAgo && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums bg-black/80 text-[#F4F0E8] px-2 py-0.5 rounded-md">
            <Eye size={11} />
            {item.views}
          </span>
        )}

        {/* Play medallion */}
        <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[var(--accent-fill)] text-white flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
          <Play size={13} fill="currentColor" className="ml-0.5" />
        </span>
      </div>

      <p className="mt-2 text-[13px] sm:text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-ink)] transition-colors line-clamp-2 leading-snug">
        {item.title}
      </p>
    </Link>
  );
}
