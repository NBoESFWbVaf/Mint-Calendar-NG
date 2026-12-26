export interface RadarFrame {
  time: number; // Unix timestamp (seconds)
  path: string;
  isForecast: boolean;
}

export interface RadarMetadata {
  host: string;
  frames: RadarFrame[];
  fetchedAt: number;
}

export interface TileCoord {
  x: number;
  y: number;
  dx: number; // -1, 0, 1
  dy: number; // -1, 0, 1
}

export interface TileGridLayout {
  zoom: number;
  centerTileX: number;
  centerTileY: number;
  fracX: number; // 0..1 inside center tile
  fracY: number; // 0..1 inside center tile
  tiles: TileCoord[];
}

export const RADAR_TILE_SIZE = 256;
export const RADAR_MIN_ZOOM = 4;
export const RADAR_MAX_ZOOM = 7;
export const RADAR_DEFAULT_ZOOM = 7;

export function latLonToTileFloat(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const safeLat = Math.max(-85.0511, Math.min(85.0511, Number.isFinite(lat) ? lat : 52.52));
  const safeLon = Number.isFinite(lon) ? lon : 13.405;
  const n = Math.pow(2, zoom);
  const x = ((safeLon + 180) / 360) * n;
  const latRad = (safeLat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

export function buildTileGrid(lat: number, lon: number, zoom: number): TileGridLayout {
  const z = Math.max(RADAR_MIN_ZOOM, Math.min(RADAR_MAX_ZOOM, Math.round(zoom)));
  const n = Math.pow(2, z);
  const { x, y } = latLonToTileFloat(lat, lon, z);
  const centerTileX = Math.floor(x);
  const centerTileY = Math.floor(y);
  const fracX = x - centerTileX;
  const fracY = y - centerTileY;

  const tiles: TileCoord[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = ((centerTileX + dx) % n + n) % n;
      const ty = Math.max(0, Math.min(n - 1, centerTileY + dy));
      tiles.push({ x: tx, y: ty, dx, dy });
    }
  }

  return { zoom: z, centerTileX, centerTileY, fracX, fracY, tiles };
}

export function getBaseMapTileUrl(z: number, x: number, y: number, _isDark: boolean): string {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

export function getRadarTileUrl(host: string, framePath: string, z: number, x: number, y: number): string {
  // Color scheme 2 (Universal Blue/Green/Yellow/Red), smooth=1, snow=1
  return `${host}${framePath}/256/${z}/${x}/${y}/2/1_1.png`;
}

export function formatRadarFrameTime(unixSeconds: number, locale: string, isForecast: boolean): string {
  const dt = new Date(unixSeconds * 1000);
  const timeStr = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
  const isDe = locale === 'de-DE';
  if (isForecast) {
    return isDe ? `${timeStr} Uhr · Prognose` : `${timeStr} · Forecast`;
  }
  return isDe ? `${timeStr} Uhr` : timeStr;
}

export async function fetchRainViewerMetadata(): Promise<RadarMetadata> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json', {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const host: string = typeof data?.host === 'string' && data.host ? data.host : 'https://tilecache.rainviewer.com';
    const pastRaw: Array<{ time: number; path: string }> = Array.isArray(data?.radar?.past) ? data.radar.past : [];
    const nowcastRaw: Array<{ time: number; path: string }> = Array.isArray(data?.radar?.nowcast) ? data.radar.nowcast : [];

    // Keep the last 9 past frames (~90 min) + up to 3 nowcast frames (~30 min)
    const pastFrames: RadarFrame[] = pastRaw.slice(-9).map((f) => ({
      time: f.time,
      path: f.path,
      isForecast: false,
    }));
    const forecastFrames: RadarFrame[] = nowcastRaw.slice(0, 3).map((f) => ({
      time: f.time,
      path: f.path,
      isForecast: true,
    }));

    return {
      host,
      frames: [...pastFrames, ...forecastFrames],
      fetchedAt: Date.now(),
    };
  } finally {
    window.clearTimeout(timer);
  }
}
