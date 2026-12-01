import type { Metadata } from 'next';
import { AlertCircle } from 'lucide-react';
import { getHome } from '@/lib/api';
import EpisodeCard from '@/components/EpisodeCard';
import AnimeCard from '@/components/AnimeCard';
import SectionHeader from '@/components/SectionHeader';
import Carousel from '@/components/Carousel';
import QuickNavStrip from '@/components/QuickNavStrip';

export const metadata: Metadata = {
  title: 'Nozomi — Free Hentai Stream',
  description: 'Watch the latest hentai episodes and series online for free.',
};

export default async function HomePage() {
  const data = await getHome().catch(() => null);

  if (!data) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-md mx-auto text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 space-y-3">
          <AlertCircle size={32} className="text-[var(--accent-ink)] mx-auto" />
          <h1 className="text-lg font-bold text-[var(--ink-primary)]">Failed to load home page</h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Make sure the API server is running, then reload this page.
          </p>
        </div>
      </div>
    );
  }

  const { recentEpisodes, hentaiSeries, uncensored, harem, schoolGirls } = data.sections;

  return (
    <div>
      <QuickNavStrip />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Recent Episodes */}
        {recentEpisodes.items.length > 0 && (
          <section>
            <SectionHeader
              as="h1"
              title="Recent Episodes"
              seeAllHref="/videos"
              count={recentEpisodes.items.length}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentEpisodes.items.map((item, i) => (
                <EpisodeCard key={item.url} item={item} priority={i < 8} />
              ))}
            </div>
          </section>
        )}

        {/* Hentai Series */}
        {hentaiSeries.items.length > 0 && (
          <section>
            <SectionHeader
              title="Hentai Series"
              seeAllHref="/series/all"
              count={hentaiSeries.items.length}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
              {hentaiSeries.items.map((item, i) => (
                <AnimeCard key={item.url} item={item} priority={i < 6} />
              ))}
            </div>
          </section>
        )}

        {/* Uncensored — carousel */}
        {uncensored.items.length > 0 && (
          <section>
            <SectionHeader title="Uncensored" seeAllHref="/genre/uncensored" />
            <Carousel itemWidth={192}>
              {uncensored.items.map((item, i) => (
                <div key={item.url} className="shrink-0 w-40 sm:w-44 md:w-48">
                  <AnimeCard item={item} priority={i < 3} />
                </div>
              ))}
            </Carousel>
          </section>
        )}

        {/* Harem — carousel */}
        {harem.items.length > 0 && (
          <section>
            <SectionHeader title="Harem" seeAllHref="/genre/harem" />
            <Carousel itemWidth={192}>
              {harem.items.map((item, i) => (
                <div key={item.url} className="shrink-0 w-40 sm:w-44 md:w-48">
                  <AnimeCard item={item} priority={i < 3} />
                </div>
              ))}
            </Carousel>
          </section>
        )}

        {/* School Girls — carousel */}
        {schoolGirls?.items.length > 0 && (
          <section>
            <SectionHeader title="School Girls" seeAllHref="/genre/school-girls" />
            <Carousel itemWidth={192}>
              {schoolGirls.items.map((item, i) => (
                <div key={item.url} className="shrink-0 w-40 sm:w-44 md:w-48">
                  <AnimeCard item={item} priority={i < 3} />
                </div>
              ))}
            </Carousel>
          </section>
        )}
      </div>
    </div>
  );
}
