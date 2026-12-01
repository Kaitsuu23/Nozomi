'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  itemWidth?: number;
}

export default function Carousel({ children, itemWidth = 180 }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateButtons();
    el.addEventListener('scroll', updateButtons, { passive: true });
    const ro = new ResizeObserver(updateButtons);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateButtons);
      ro.disconnect();
    };
  }, [updateButtons]);

  function scroll(dir: 'left' | 'right') {
    const el = trackRef.current;
    if (!el) return;
    const amount = itemWidth * 3;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  }

  return (
    <div className="relative group/carousel">
      {/* Left arrow */}
      <button
        type="button"
        onClick={() => scroll('left')}
        disabled={!canScrollLeft}
        aria-label="Scroll left"
        className="hidden sm:flex absolute left-0 top-0 bottom-6 z-10 w-12 items-center justify-start pl-1
          bg-gradient-to-r from-[var(--bg-canvas)] via-[var(--bg-canvas)]/70 to-transparent
          opacity-75 group-hover/carousel:opacity-100 focus-visible:opacity-100 transition-opacity duration-150
          disabled:pointer-events-none disabled:opacity-0 cursor-pointer"
      >
        <span className="w-9 h-9 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] transition-colors">
          <ChevronLeft size={17} />
        </span>
      </button>

      {/* Scrollable track */}
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto scroll-smooth pb-2
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {/* Right arrow */}
      <button
        type="button"
        onClick={() => scroll('right')}
        disabled={!canScrollRight}
        aria-label="Scroll right"
        className="hidden sm:flex absolute right-0 top-0 bottom-6 z-10 w-12 items-center justify-end pr-1
          bg-gradient-to-l from-[var(--bg-canvas)] via-[var(--bg-canvas)]/70 to-transparent
          opacity-75 group-hover/carousel:opacity-100 focus-visible:opacity-100 transition-opacity duration-150
          disabled:pointer-events-none disabled:opacity-0 cursor-pointer"
      >
        <span className="w-9 h-9 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] transition-colors">
          <ChevronRight size={17} />
        </span>
      </button>
    </div>
  );
}
