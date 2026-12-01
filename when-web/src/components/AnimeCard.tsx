import Image from 'next/image';
import Link from 'next/link';
import { Star } from 'lucide-react';
import type { SeriesItem } from '@/types';
import { seriesUrlToSlug } from '@/lib/utils';

interface Props {
  item: SeriesItem & { rating?: number | null };
  priority?: boolean;
}

export default function AnimeCard({ item, priority = false }: Props) {
  const href = `/series/${seriesUrlToSlug(item.url)}`;

  return (
    <Link href={href} className="group block" prefetch={false}>
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] bg-[var(--bg-card)] transition-colors duration-150">
        {item.thumbnail ? (
          <Image
            src={item.thumbnail}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 18vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            unoptimized
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
          />
        ) : (
          <div className="w-full h-full bg-[var(--bg-elevated)] flex items-center justify-center p-3">
            <span className="text-[var(--ink-muted)] text-xs text-center font-medium line-clamp-3">
              {item.title}
            </span>
          </div>
        )}

        {/* Censored badge */}
        {item.censored && (
          <span
            className="absolute top-2 left-2 text-[11px] font-bold tracking-wide px-1.5 py-0.5 rounded-md border"
            style={
              item.censored === 'uncensored'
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
            {item.censored === 'uncensored' ? 'UNC' : 'CEN'}
          </span>
        )}

        {/* Rating badge */}
        {item.rating != null && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[11px] font-bold tabular-nums bg-black/80 text-[#F5B041] px-1.5 py-0.5 rounded-md">
            <Star size={10} className="fill-[#F5B041]" />
            {item.rating.toFixed(1)}
          </span>
        )}

        {/* Year badge */}
        {item.year && (
          <span className="absolute bottom-2 right-2 text-[11px] font-semibold tabular-nums bg-black/80 text-[#F4F0E8] px-1.5 py-0.5 rounded-md">
            {item.year}
          </span>
        )}
      </div>

      <p className="mt-2 text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-ink)] transition-colors line-clamp-1 leading-snug">
        {item.title}
      </p>
    </Link>
  );
}
