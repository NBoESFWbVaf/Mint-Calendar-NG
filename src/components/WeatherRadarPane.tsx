import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, Radar, RefreshCw } from 'lucide-react';
import { AppletSettings, WeatherSnapshot } from '../types/calendar';
import {
  buildTileGrid,
  fetchRainViewerMetadata,
  formatRadarFrameTime,
  getBaseMapTileUrl,
  getRadarTileUrl,
  RADAR_DEFAULT_ZOOM,
  RADAR_MAX_ZOOM,
  RADAR_MIN_ZOOM,
  RADAR_TILE_SIZE,
  RadarMetadata,
} from '../utils/weatherRadar';

export interface WeatherRadarPaneProps {
  weather: WeatherSnapshot;
  settings: AppletSettings;
  isDark: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export const WeatherRadarPane: React.FC<WeatherRadarPaneProps> = ({
  weather,
  settings,
  isDark,
  expanded,
  onToggleExpanded,
}) => {
  const isDe = settings.locale === 'de-DE';
  const [metadata, setMetadata] = useState<RadarMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(RADAR_DEFAULT_ZOOM);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 420, h: 360 });

  useEffect(() => {
    if (!expanded) {
      setIsPlaying(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const meta = await fetchRainViewerMetadata();
        if (cancelled) return;
        setMetadata(meta);
        // Default to the latest observed radar frame (last non-forecast frame)
        let latestObservedIdx = meta.frames.length - 1;
        for (let i = meta.frames.length - 1; i >= 0; i--) {
          if (!meta.frames[i].isForecast) {
            latestObservedIdx = i;
            break;
          }
        }
        setFrameIndex(Math.max(0, latestObservedIdx));
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [expanded, refreshNonce]);

  useEffect(() => {
    if (!expanded || !isPlaying || !metadata || metadata.frames.length <= 1) return;
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % metadata.frames.length);
    }, 750);
    return () => window.clearInterval(id);
  }, [expanded, isPlaying, metadata]);

  useEffect(() => {
    if (!expanded || !viewportRef.current) return;
    const el = viewportRef.current;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setViewportSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [expanded]);

  const tileGrid = useMemo(
    () => buildTileGrid(weather.latitude, weather.longitude, zoom),
    [weather.latitude, weather.longitude, zoom]
  );

  const frames = metadata?.frames || [];
  const activeFrame = frames[frameIndex] || null;

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={onToggleExpanded}
        title={isDe ? 'Wetterradar ausklappen (Terminliste wird eingeklappt)' : 'Expand Weather Radar (collapses Event List)'}
        aria-label={isDe ? 'Wetterradar ausklappen' : 'Expand Weather Radar'}
        aria-expanded={false}
        className="w-full h-full min-h-[42px] lg:min-h-0 flex lg:flex-col items-center justify-center gap-2 px-3 py-2.5 lg:px-0 lg:py-4 bg-neutral-50/90 dark:bg-[#1C1F24] hover:bg-neutral-100 dark:hover:bg-white/[0.06] text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer select-none"
      >
        <ChevronLeft className="w-4 h-4 shrink-0 text-[#4E9A3F] dark:text-[#6FBF5E] hidden lg:block" />
        <Radar className="w-4 h-4 shrink-0 text-[#4E9A3F] dark:text-[#6FBF5E]" />
        <span className="text-xs font-semibold tracking-wider uppercase lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap">
          {isDe ? 'Wetterradar' : 'Weather Radar'}
        </span>
      </button>
    );
  }

  // Offset the 3x3 tile canvas (768x768) so (fracX, fracY) of the center tile sits at the exact center of the viewport
  const gridLeft = Math.round(viewportSize.w / 2 - (1 + tileGrid.fracX) * RADAR_TILE_SIZE);
  const gridTop = Math.round(viewportSize.h / 2 - (1 + tileGrid.fracY) * RADAR_TILE_SIZE);

  return (
    <div className="flex flex-col h-full p-5 min-w-0 bg-white dark:bg-[#22252A]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-[#4E9A3F] dark:text-[#6FBF5E] shrink-0" />
            <h3 className="font-display text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight truncate">
              {isDe ? 'Wetterradar' : 'Weather Radar'}
            </h3>
          </div>
          <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400 truncate">
            {weather.locationName} · {weather.latitude.toFixed(2)}°, {weather.longitude.toFixed(2)}°
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(RADAR_MIN_ZOOM, z - 1))}
            disabled={zoom <= RADAR_MIN_ZOOM}
            title={isDe ? 'Herauszoomen' : 'Zoom out'}
            aria-label={isDe ? 'Herauszoomen' : 'Zoom out'}
            className="p-1.5 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer disabled:opacity-35"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(RADAR_MAX_ZOOM, z + 1))}
            disabled={zoom >= RADAR_MAX_ZOOM}
            title={isDe ? 'Hineinzoomen' : 'Zoom in'}
            aria-label={isDe ? 'Hineinzoomen' : 'Zoom in'}
            className="p-1.5 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer disabled:opacity-35"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRefreshNonce((n) => n + 1)}
            disabled={isLoading}
            title={isDe ? 'Radar aktualisieren' : 'Refresh radar'}
            aria-label={isDe ? 'Radar aktualisieren' : 'Refresh radar'}
            className="p-1.5 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onToggleExpanded}
            title={isDe ? 'Wetterradar einklappen (Terminliste wieder anzeigen)' : 'Collapse Weather Radar (show Event List)'}
            aria-label={isDe ? 'Wetterradar einklappen' : 'Collapse Weather Radar'}
            className="inline-flex items-center gap-0.5 px-2 py-1 rounded text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-white/8 hover:bg-neutral-200/80 dark:hover:bg-white/14 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">{isDe ? 'Einklappen' : 'Collapse'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Radar Map Viewport */}
      <div
        ref={viewportRef}
        className="relative mt-3.5 flex-1 min-h-[310px] rounded-md overflow-hidden border border-neutral-200 dark:border-neutral-700/80 bg-neutral-100 dark:bg-[#171A1F] select-none"
      >
        {/* 3x3 Base Map Tiles (OpenStreetMap — no API key) */}
        <div
          className={`absolute pointer-events-none ${isDark ? 'invert-[0.9] hue-rotate-180 brightness-90 contrast-95 saturate-75' : ''}`}
          style={{
            left: `${gridLeft}px`,
            top: `${gridTop}px`,
            width: `${RADAR_TILE_SIZE * 3}px`,
            height: `${RADAR_TILE_SIZE * 3}px`,
          }}
        >
          {tileGrid.tiles.map((t) => (
            <img
              key={`base-${tileGrid.zoom}-${t.x}-${t.y}`}
              src={getBaseMapTileUrl(tileGrid.zoom, t.x, t.y, isDark)}
              alt=""
              draggable={false}
              className="absolute block"
              style={{
                left: `${(t.dx + 1) * RADAR_TILE_SIZE}px`,
                top: `${(t.dy + 1) * RADAR_TILE_SIZE}px`,
                width: `${RADAR_TILE_SIZE}px`,
                height: `${RADAR_TILE_SIZE}px`,
              }}
            />
          ))}
        </div>

        {/* 3x3 Live RainViewer Radar Overlay Tiles */}
        {metadata && activeFrame && (
          <div
            className="absolute pointer-events-none opacity-75"
            style={{
              left: `${gridLeft}px`,
              top: `${gridTop}px`,
              width: `${RADAR_TILE_SIZE * 3}px`,
              height: `${RADAR_TILE_SIZE * 3}px`,
            }}
          >
            {tileGrid.tiles.map((t) => (
              <img
                key={`radar-${activeFrame.time}-${tileGrid.zoom}-${t.x}-${t.y}`}
                src={getRadarTileUrl(metadata.host, activeFrame.path, tileGrid.zoom, t.x, t.y)}
                alt=""
                draggable={false}
                className="absolute block"
                style={{
                  left: `${(t.dx + 1) * RADAR_TILE_SIZE}px`,
                  top: `${(t.dy + 1) * RADAR_TILE_SIZE}px`,
                  width: `${RADAR_TILE_SIZE}px`,
                  height: `${RADAR_TILE_SIZE}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* Exact Location Crosshair Marker */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
        >
          <span className="w-5 h-5 rounded-full bg-[#4E9A3F]/25 border border-[#4E9A3F] dark:border-[#6FBF5E] flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-[#4E9A3F] dark:bg-[#6FBF5E] ring-2 ring-white dark:ring-[#171A1F]" />
          </span>
        </div>

        {/* Timestamp & Zoom Overlay */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <div className="px-2.5 py-1 rounded bg-white/90 dark:bg-[#1A1D22]/90 border border-neutral-200/90 dark:border-neutral-700/80 text-xs font-mono tabular-nums text-neutral-800 dark:text-neutral-100 shadow-xs">
            {activeFrame
              ? formatRadarFrameTime(activeFrame.time, settings.locale, activeFrame.isForecast)
              : isLoading
                ? (isDe ? 'Lade Radar…' : 'Loading radar…')
                : (isDe ? 'Keine Radardaten' : 'No radar data')}
          </div>
          <div className="px-2 py-1 rounded bg-white/90 dark:bg-[#1A1D22]/90 border border-neutral-200/90 dark:border-neutral-700/80 text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-300 shadow-xs">
            Z{zoom}
          </div>
        </div>

        {hasError && !metadata && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-[#1A1D22]/85 p-4 text-center">
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              {isDe ? 'Wetterradar konnte nicht geladen werden.' : 'Could not load weather radar.'}
            </p>
            <button
              type="button"
              onClick={() => setRefreshNonce((n) => n + 1)}
              className="mt-2.5 px-3 py-1.5 text-xs font-medium rounded bg-[#4E9A3F] hover:bg-[#438736] text-white cursor-pointer"
            >
              {isDe ? 'Erneut versuchen' : 'Retry'}
            </button>
          </div>
        )}
      </div>

      {/* Playback & Frame Scrubber */}
      <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-neutral-800/80 space-y-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            disabled={frames.length <= 1}
            title={isPlaying ? (isDe ? 'Pause' : 'Pause') : (isDe ? 'Radar-Animation abspielen' : 'Play radar loop')}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#4E9A3F] hover:bg-[#438736] text-white transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setFrameIndex((i) => Math.max(0, i - 1));
            }}
            disabled={frameIndex <= 0}
            aria-label={isDe ? 'Vorheriger Zeitpunkt' : 'Previous frame'}
            className="p-1.5 rounded border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 disabled:opacity-35 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(0, frames.length - 1)}
            value={Math.min(frameIndex, Math.max(0, frames.length - 1))}
            onChange={(e) => {
              setIsPlaying(false);
              setFrameIndex(parseInt(e.target.value, 10) || 0);
            }}
            disabled={frames.length <= 1}
            aria-label={isDe ? 'Radar-Zeitpunkt wählen' : 'Select radar timestamp'}
            className="flex-1 accent-[#4E9A3F] cursor-pointer h-1.5"
          />

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setFrameIndex((i) => Math.min(Math.max(0, frames.length - 1), i + 1));
            }}
            disabled={frameIndex >= frames.length - 1}
            aria-label={isDe ? 'Nächster Zeitpunkt' : 'Next frame'}
            className="p-1.5 rounded border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 disabled:opacity-35 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Precipitation Intensity Legend */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-1.5">
            <span>{isDe ? 'Leicht' : 'Light'}</span>
            <span
              aria-hidden="true"
              className="inline-block w-24 h-2 rounded-xs"
              style={{
                background: 'linear-gradient(90deg, #88D8FF 0%, #2B83F6 28%, #34D399 50%, #FACC15 72%, #EF4444 90%, #C084FC 100%)',
              }}
            />
            <span>{isDe ? 'Stark' : 'Heavy'}</span>
          </div>
          <span className="font-mono text-[10px] opacity-75">RainViewer · © OSM</span>
        </div>
      </div>
    </div>
  );
};
