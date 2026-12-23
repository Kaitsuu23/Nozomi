'use client';

import { useState, useCallback, useEffect, type CSSProperties } from 'react';
import {
  MediaPlayer,
  MediaProvider,
  Menu,
  Poster,
  isHLSProvider,
  type MediaProviderAdapter,
  type PlayerSrc,
} from '@vidstack/react';
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from '@vidstack/react/player/layouts/default';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/video.css';
import Hls from 'hls.js';
import { RotateCcw } from 'lucide-react';
import type { PlayerSource } from '@/types';

interface Props {
  sources: PlayerSource[];
  poster?: string | null;
  title?: string;
  seekStep?: number;
}

const PROXY_HOSTS = new Set(['hstorage.xyz', 'userfiles.net']);

function proxyUrl(src: string): string {
  // Upgrade HTTP to HTTPS first
  const normalized = src.replace(/^http:\/\//i, 'https://');
  try {
    const u = new URL(normalized);
    const hostname = u.hostname;
    const needsProxy = PROXY_HOSTS.has(hostname) ||
      [...PROXY_HOSTS].some(h => hostname.endsWith('.' + h));
    if (needsProxy) {
      return `/api/stream?src=${encodeURIComponent(normalized)}`;
    }
  } catch { /* not a URL */ }
  return normalized;
}

function toVidstackSrc(source: PlayerSource): PlayerSrc {
  const isHls =
    source.type === 'application/x-mpegURL' ||
    source.type === 'application/x-mpegurl' ||
    source.src.includes('.m3u8');
  return {
    src: proxyUrl(source.src),
    type: isHls ? 'application/x-mpegurl' : 'video/mp4',
  };
}

function qualityBadge(label: string): string | null {
  const normalized = label.trim().toLowerCase();
  if (normalized.includes('1080')) return 'FHD';
  if (normalized.includes('720')) return 'HD';
  if (normalized.includes('480') || normalized.includes('360')) return 'SD';
  return null;
}

/** Native Vidstack quality submenu injected into settingsMenuItemsEnd slot */
function QualityMenuItems({
  sources,
  activeIndex,
  failedIndices,
  onSelect,
}: {
  sources: PlayerSource[];
  activeIndex: number;
  failedIndices: Set<number>;
  onSelect: (idx: number) => void;
}) {
  if (sources.length <= 1) return null;

  const currentLabel = sources[activeIndex]?.label ?? 'Auto';
  const MenuIcons = defaultLayoutIcons.Menu;

  return (
    <Menu.Root className="vds-quality-menu vds-menu">
      <Menu.Button className="vds-menu-item">
        <MenuIcons.ArrowLeft className="vds-menu-close-icon vds-icon" />
        <MenuIcons.QualityUp className="vds-menu-item-icon vds-icon" />
        <span className="vds-menu-item-label">Quality</span>
        <span className="vds-menu-item-hint">{currentLabel}</span>
        <MenuIcons.ArrowRight className="vds-menu-open-icon vds-icon" />
      </Menu.Button>
      <Menu.Items className="vds-menu-items">
        <Menu.RadioGroup
          className="vds-quality-radio-group vds-radio-group"
          value={String(activeIndex)}
        >
          {sources.map((s, idx) => {
            const isFailed = failedIndices.has(idx);
            const badge = isFailed ? 'Unavailable' : qualityBadge(s.label);
            return (
              <Menu.Radio
                key={`${s.label}-${idx}`}
                className="vds-quality-radio vds-radio"
                value={String(idx)}
                onSelect={() => onSelect(idx)}
              >
                <MenuIcons.RadioCheck className="vds-icon" />
                <span
                  className="vds-radio-label"
                  style={
                    idx === activeIndex
                      ? { color: 'var(--accent-ink, #f25c54)', fontWeight: 600 }
                      : isFailed
                        ? { opacity: 0.45 }
                        : undefined
                  }
                >
                  {s.label}
                </span>
                {badge && (
                  <span
                    className="vds-radio-hint"
                    style={
                      isFailed
                        ? { color: 'var(--accent-ink, #f25c54)', opacity: 0.75 }
                        : undefined
                    }
                  >
                    {badge}
                  </span>
                )}
              </Menu.Radio>
            );
          })}
        </Menu.RadioGroup>
      </Menu.Items>
    </Menu.Root>
  );
}

export default function VideoPlayer({ sources, poster, title, seekStep = 5 }: Props) {
  const sourcesKey = sources.map((s) => s.src).join('|');
  const needsProbe = sources.length > 1;

  const [probeResult, setProbeResult] = useState<{
    key: string;
    index: number;
    failed: number[];
  } | null>(null);
  const [manualState, setManualState] = useState<{
    key: string;
    index: number;
    tried: number[];
    retryKey: number;
    error: string | null;
  } | null>(null);

  // Pre-check: find first valid source via HEAD — stop as soon as one succeeds
  useEffect(() => {
    if (!needsProbe) return;

    const controller = new AbortController();

    async function findValid() {
      const failed: number[] = [];
      for (let i = 0; i < sources.length; i++) {
        if (controller.signal.aborted) return;
        try {
          const r = await fetch(proxyUrl(sources[i].src), {
            method: 'HEAD',
            signal: controller.signal,
          });
          if (r.ok) {
            if (!controller.signal.aborted) {
              setProbeResult({ key: sourcesKey, index: i, failed });
            }
            return;
          }
          failed.push(i);
        } catch (err) {
          if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
            return;
          }
        }
      }
      if (!controller.signal.aborted) {
        setProbeResult({ key: sourcesKey, index: 0, failed });
      }
    }

    void findValid();
    return () => {
      controller.abort();
    };
  }, [needsProbe, sources, sourcesKey]);

  const onProviderChange = useCallback((provider: MediaProviderAdapter | null) => {
    if (isHLSProvider(provider)) {
      provider.library = Hls;
      provider.config = { enableWorker: false };
    }
  }, []);

  const activeProbe = probeResult?.key === sourcesKey ? probeResult : null;
  const ready = !needsProbe || activeProbe !== null;

  const activeManual = manualState?.key === sourcesKey ? manualState : null;
  const sourceIndex = activeManual?.index ?? activeProbe?.index ?? 0;
  const retryKey = activeManual?.retryKey ?? 0;
  const error = activeManual?.error ?? null;
  const triedIndices = new Set<number>([
    ...(activeProbe?.failed ?? []),
    ...(activeManual?.tried ?? []),
    sourceIndex,
  ]);

  if (!sources.length) {
    return (
      <div className="aspect-video rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center">
        <p className="text-[var(--text-muted)] text-sm">No playable stream source available.</p>
      </div>
    );
  }

  // Show skeleton while pre-checking which source is valid
  if (!ready) {
    return (
      <div className="aspect-video rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-[var(--accent-fill)]/25 border-t-[var(--accent-fill)] animate-spin" />
      </div>
    );
  }

  const activeSource = sources[sourceIndex] ?? sources[0];

  function clearError() {
    setManualState((prev) =>
      prev?.key === sourcesKey && prev.error ? { ...prev, error: null } : prev
    );
  }

  function handleSelectSource(idx: number) {
    setManualState((prev) => ({
      key: sourcesKey,
      index: idx,
      tried: [idx],
      retryKey: (prev?.key === sourcesKey ? prev.retryKey : 0) + 1,
      error: null,
    }));
  }

  function handleRetry() {
    setManualState((prev) => ({
      key: sourcesKey,
      index: sourceIndex,
      tried: prev?.key === sourcesKey ? prev.tried : [sourceIndex],
      retryKey: (prev?.key === sourcesKey ? prev.retryKey : 0) + 1,
      error: null,
    }));
  }

  function handleError() {
    const nextIdx = sources.findIndex((_, i) => i !== sourceIndex && !triedIndices.has(i));
    if (nextIdx !== -1) {
      setManualState((prev) => ({
        key: sourcesKey,
        index: nextIdx,
        tried: [...(prev?.key === sourcesKey ? prev.tried : []), sourceIndex, nextIdx],
        retryKey: (prev?.key === sourcesKey ? prev.retryKey : 0) + 1,
        error: null,
      }));
    } else {
      setManualState((prev) => ({
        key: sourcesKey,
        index: sourceIndex,
        tried: [...(prev?.key === sourcesKey ? prev.tried : []), sourceIndex],
        retryKey: prev?.key === sourcesKey ? prev.retryKey : 0,
        error: 'Stream failed to load',
      }));
    }
  }

  return (
    <div
      className="relative aspect-video rounded-xl overflow-hidden bg-black"
      style={
        {
          '--video-brand': 'var(--accent-fill, #c93029)',
          '--video-border-radius': '12px',
          '--video-border': '1px solid var(--border-subtle)',
          '--video-controls-color': '#f4f0e8',
          '--video-focus-ring-color': 'var(--accent-ink, #f25c54)',
        } as CSSProperties
      }
    >
      <MediaPlayer
        key={`${sourcesKey}-${sourceIndex}-${retryKey}`}
        title={title}
        src={toVidstackSrc(activeSource)}
        playsInline
        onProviderChange={onProviderChange}
        onCanPlay={clearError}
        onError={handleError}
        className="w-full h-full"
      >
        <MediaProvider>
          {poster && (
            <Poster className="vds-poster" src={poster} alt={title ?? 'Video'} />
          )}
        </MediaProvider>
        <DefaultVideoLayout
          icons={defaultLayoutIcons}
          seekStep={seekStep}
          slots={{
            settingsMenuItemsEnd: (
              <QualityMenuItems
                sources={sources}
                activeIndex={sourceIndex}
                failedIndices={new Set(activeProbe?.failed ?? [])}
                onSelect={handleSelectSource}
              />
            ),
          }}
        />
      </MediaPlayer>

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 gap-3 p-6 text-center">
          {title && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-1 max-w-md">{title}</p>
          )}
          <p className="text-[var(--accent-ink)] text-sm font-semibold">{error}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-fill)] hover:bg-[var(--accent-hover)] text-[var(--accent-on)] rounded-lg text-sm font-semibold transition-colors"
            >
              <RotateCcw size={14} /> Retry stream
            </button>
            {sources.length > 1 && (
              <button
                type="button"
                onClick={() => handleSelectSource((sourceIndex + 1) % sources.length)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-lg text-sm font-semibold transition-colors"
              >
                Try {sources[(sourceIndex + 1) % sources.length]?.label}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
