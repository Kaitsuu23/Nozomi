import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface Props {
  title: string;
  seeAllHref?: string;
  count?: number;
  as?: 'h1' | 'h2';
}

export default function SectionHeader({ title, seeAllHref, count, as = 'h2' }: Props) {
  const Heading = as;
  return (
    <div className="flex items-baseline justify-between gap-4 pb-3 mb-5 border-b border-[var(--border-subtle)]">
      <div className="flex items-baseline gap-2.5 min-w-0">
        <Heading
          className={
            as === 'h1'
              ? 'text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] text-balance'
              : 'text-lg sm:text-xl font-bold tracking-tight text-[var(--ink-primary)] text-balance'
          }
        >
          {title}
        </Heading>
        {count != null && count > 0 && (
          <span className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
            {count}
          </span>
        )}
      </div>
      {seeAllHref && (
        <Link
          href={seeAllHref}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--accent-ink)] hover:underline shrink-0"
        >
          See all <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}
