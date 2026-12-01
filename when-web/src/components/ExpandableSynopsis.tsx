'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  text: string;
  className?: string;
}

export default function ExpandableSynopsis({ text, className = '' }: Props) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 220 || text.split('\n').length > 3;

  return (
    <div className={className}>
      <p
        className={`text-[var(--ink-secondary)] text-sm sm:text-[15px] leading-relaxed whitespace-pre-line max-w-[68ch] text-pretty ${
          !expanded && isLong ? 'line-clamp-3' : ''
        }`}
      >
        {text}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-2 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
        >
          {expanded ? (
            <>
              Lebih sedikit <ChevronUp size={15} />
            </>
          ) : (
            <>
              Selengkapnya <ChevronDown size={15} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
