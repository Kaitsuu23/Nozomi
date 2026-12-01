'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, Film } from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import SearchAutocomplete from './SearchAutocomplete';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/videos', label: 'Videos' },
  { href: '/trending', label: 'Trending' },
  { href: '/series/all', label: 'Series' },
  { href: '/series/letter/a', label: 'A–Z' },
  { href: '/genre', label: 'Genres' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href.startsWith('/series/letter')) return pathname.startsWith('/series/letter');
  return pathname === href || pathname.startsWith(href + '/');
}

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-header)] backdrop-blur-md border-b border-[var(--border-subtle)]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-3 lg:gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group lg:justify-self-start"
          onClick={() => setMenuOpen(false)}
        >
          <span className="w-8 h-8 rounded-lg bg-[var(--accent-fill)] text-white flex items-center justify-center transition-transform duration-150 group-hover:scale-105">
            <Film size={17} strokeWidth={2.25} />
          </span>
          <span className="font-extrabold text-[var(--ink-primary)] text-lg tracking-tight">
            Nozomi
          </span>
        </Link>

        {/* Desktop navigation — centered */}
        <nav aria-label="Main navigation" className="hidden md:flex lg:justify-self-center items-center gap-0.5 lg:gap-1 h-16">
          {NAV_LINKS.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'relative h-full flex items-center px-2 lg:px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
                  active
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                )}
              >
                {l.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-2 lg:left-3 right-2 lg:right-3 h-0.5 rounded-t-full bg-[var(--accent-ink)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right utilities: autocomplete search, theme, mobile controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 lg:justify-self-end shrink-0">
          <div className="hidden md:block">
            <SearchAutocomplete variant="navbar" />
          </div>

          <ThemeToggle />

          {/* Mobile search toggle */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setMenuOpen(false);
            }}
            aria-label="Toggle search bar"
            aria-expanded={searchOpen}
            className="md:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors"
          >
            <Search size={17} />
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((v) => !v);
              setSearchOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="md:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors"
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Mobile search bar with autocomplete */}
      {searchOpen && (
        <div className="md:hidden px-4 py-3 bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)]">
          <SearchAutocomplete
            variant="mobile-bar"
            autoFocus
            onNavigate={() => setSearchOpen(false)}
          />
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden px-4 py-3 bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)] flex flex-col gap-1"
        >
          {NAV_LINKS.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors',
                  active
                    ? 'bg-[var(--accent-tint)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]'
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
