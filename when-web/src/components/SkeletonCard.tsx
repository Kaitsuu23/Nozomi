export function SkeletonAnimeCard() {
  return (
    <div className="block animate-pulse">
      <div className="aspect-[2/3] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-2 h-3.5 bg-[var(--bg-hover)] rounded-md w-3/4" />
    </div>
  );
}

export function SkeletonEpisodeCard() {
  return (
    <div className="block animate-pulse">
      <div className="aspect-video rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-2 h-3.5 bg-[var(--bg-hover)] rounded-md w-4/5" />
    </div>
  );
}

export function SkeletonGrid({ count = 12, type = 'anime' }: { count?: number; type?: 'anime' | 'episode' }) {
  return (
    <div
      className={
        type === 'anime'
          ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
      }
    >
      {Array.from({ length: count }).map((_, i) =>
        type === 'anime' ? <SkeletonAnimeCard key={i} /> : <SkeletonEpisodeCard key={i} />
      )}
    </div>
  );
}
