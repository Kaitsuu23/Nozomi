'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CHIPS = [
  { href: '/', label: 'All Releases' },
  { href: '/videos', label: 'Videos' },
  { href: '/ratings', label: 'Ratings' },
  { href: '/trending', label: 'Trending' },
  { href: '/genre/uncensored', label: 'Uncensored' },
  { href: '/genre/harem', label: 'Harem' },
  { href: '/genre/school-girls', label: 'School Girls' },
  { href: '/series/all', label: 'All Series' },
  { href: '/series/letter/a', label: 'A–Z Index' },
  { href: '/genre', label: 'All Genres' },
];

export default function QuickNavStrip() {
  const pathname = usePathname();

  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CHIPS.map((item) => {
          const active =
            item.href === '/'
              ? pathname === '/'
              : item.href.startsWith('/series/letter')
                ? pathname.startsWith('/series/letter')
                : pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={
                active
                  ? 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--accent-fill)] text-white shrink-0 transition-colors'
                  : 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] shrink-0 transition-colors'
              }
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
