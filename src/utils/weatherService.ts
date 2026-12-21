import { SupportedLocale, TemperatureUnit, WeatherDailyItem, WeatherHourlyItem, WeatherIconKind, WeatherProvider, WeatherSnapshot, WindSpeedUnit } from '../types/calendar';
import { toDateKey } from './strftime';

var WEATHER_CACHE_KEY = "cinnamon_calendar_weather_cache_v1";
export function mapWmoCode(code: number, isDay = true): { icon: WeatherIconKind; de: string; en: string } {
	switch (code) {
		case 0: return {
			icon: isDay ? "clear-day" : "clear-night",
			de: isDay ? "Klar" : "Klare Nacht",
			en: "Clear"
		};
		case 1: return {
			icon: isDay ? "partly-cloudy-day" : "partly-cloudy-night",
			de: "Überwiegend klar",
			en: "Mainly clear"
		};
		case 2: return {
			icon: isDay ? "partly-cloudy-day" : "partly-cloudy-night",
			de: "Teils bewölkt",
			en: "Partly cloudy"
		};
		case 3: return {
			icon: "cloudy",
			de: "Bedeckt",
			en: "Overcast"
		};
		case 45:
		case 48: return {
			icon: "fog",
			de: "Nebel",
			en: "Fog"
		};
		case 51:
		case 53:
		case 55:
		case 56:
		case 57: return {
			icon: "drizzle",
			de: "Nieselregen",
			en: "Drizzle"
		};
		case 61:
		case 63:
		case 65:
		case 66:
		case 67: return {
			icon: "rain",
			de: "Regen",
			en: "Rain"
		};
		case 71:
		case 73:
		case 75:
		case 77:
		case 85:
		case 86: return {
			icon: "snow",
			de: "Schnee",
			en: "Snow"
		};
		case 80:
		case 81:
		case 82: return {
			icon: "rain",
			de: "Regenschauer",
			en: "Rain showers"
		};
		case 95:
		case 96:
		case 99: return {
			icon: "storm",
			de: "Gewitter",
			en: "Thunderstorm"
		};
		default: return {
			icon: "cloudy",
			de: "Bewölkt",
			en: "Cloudy"
		};
	}
}
function mapBrightSkyIcon(rawIcon: string | null | undefined, isDay = true): { icon: WeatherIconKind; de: string; en: string } {
	switch ((rawIcon || "").toLowerCase()) {
		case "clear-day": return {
			icon: "clear-day",
			de: "Klar",
			en: "Clear"
		};
		case "clear-night": return {
			icon: "clear-night",
			de: "Klare Nacht",
			en: "Clear"
		};
		case "partly-cloudy-day": return {
			icon: "partly-cloudy-day",
			de: "Teils bewölkt",
			en: "Partly cloudy"
		};
		case "partly-cloudy-night": return {
			icon: "partly-cloudy-night",
			de: "Teils bewölkt",
			en: "Partly cloudy"
		};
		case "cloudy": return {
			icon: "cloudy",
			de: "Bedeckt",
			en: "Overcast"
		};
		case "fog": return {
			icon: "fog",
			de: "Nebel",
			en: "Fog"
		};
		case "wind": return {
			icon: "cloudy",
			de: "Windig",
			en: "Windy"
		};
		case "rain": return {
			icon: "rain",
			de: "Regen",
			en: "Rain"
		};
		case "sleet":
		case "snow":
		case "hail": return {
			icon: "snow",
			de: "Schnee",
			en: "Snow"
		};
		case "thunderstorm": return {
			icon: "storm",
			de: "Gewitter",
			en: "Thunderstorm"
		};
		default: return mapWmoCode(2, isDay);
	}
}
export function formatTemperature(tempC: number, unit: TemperatureUnit): string {
	const val = unit === "fahrenheit" ? tempC * 9 / 5 + 32 : tempC;
	return `${Math.round(val)} °${unit === "fahrenheit" ? "F" : "C"}`;
}
export function formatShortTemperature(tempC: number, unit: TemperatureUnit): string {
	const val = unit === "fahrenheit" ? tempC * 9 / 5 + 32 : tempC;
	return `${Math.round(val)}°`;
}
export function formatWindSpeed(kmh: number, unit: WindSpeedUnit): string {
	if (unit === "ms") return `${(kmh / 3.6).toFixed(1)} m/s`;
	if (unit === "mph") return `${Math.round(kmh * .621371)} mph`;
	return `${Math.round(kmh)} km/h`;
}
export function formatWindDirection(deg: number, isDe: boolean): string {
	const dirsDe = [
		"N",
		"NO",
		"O",
		"SO",
		"S",
		"SW",
		"W",
		"NW"
	];
	const dirsEn = [
		"N",
		"NE",
		"E",
		"SE",
		"S",
		"SW",
		"W",
		"NW"
	];
	const idx = Math.round((deg % 360 + 360) % 360 / 45) % 8;
	return isDe ? dirsDe[idx] : dirsEn[idx];
}
function parseCoords(query: string) {
	const match = /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(query);
	if (!match) return null;
	const lat = parseFloat(match[1]);
	const lon = parseFloat(match[2]);
	if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
	return {
		lat,
		lon
	};
}
async function fetchJsonWithTimeout(url: string, timeoutMs = 8e3) {
	const controller = new AbortController();
	const timer = window.setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, { signal: controller.signal });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return await res.json();
	} finally {
		window.clearTimeout(timer);
	}
}
async function resolveLocation(locationQuery: string, autoLocation: boolean, locale: SupportedLocale): Promise<{ lat: number; lon: number; name: string }> {
	if (autoLocation) try {
		const geo = await fetchJsonWithTimeout("https://get.geojs.io/v1/ip/geo.json", 5e3);
		const lat = parseFloat(geo.latitude || "");
		const lon = parseFloat(geo.longitude || "");
		if (Number.isFinite(lat) && Number.isFinite(lon)) return {
			lat,
			lon,
			name: geo.city || geo.region || `${lat.toFixed(2)}, ${lon.toFixed(2)}`
		};
	} catch {}
	const trimmed = (locationQuery || "Berlin").trim() || "Berlin";
	const direct = parseCoords(trimmed);
	if (direct) return {
		lat: direct.lat,
		lon: direct.lon,
		name: `${direct.lat.toFixed(2)}°, ${direct.lon.toFixed(2)}°`
	};
	const lang = locale === "de-DE" ? "de" : "en";
	const first = (await fetchJsonWithTimeout(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=${lang}&format=json`, 7e3)).results?.[0];
	if (first) return {
		lat: first.latitude,
		lon: first.longitude,
		name: first.name
	};
	return {
		lat: 52.52,
		lon: 13.405,
		name: trimmed
	};
}
function extractTimeHHmm(iso: string | null | undefined): string | null {
	if (!iso) return null;
	const idx = iso.indexOf("T");
	if (idx === -1) return null;
	return iso.slice(idx + 1, idx + 6);
}
async function fetchOpenMeteo(coords: { lat: number; lon: number; name: string }, providerOverride: WeatherProvider = "open-meteo"): Promise<WeatherSnapshot> {
	const data = await fetchJsonWithTimeout(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat.toFixed(4)}&longitude=${coords.lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&forecast_days=14&timezone=auto`, 9e3);
	const cur = data.current;
	const curIsDay = cur.is_day !== 0;
	const curMeta = mapWmoCode(cur.weather_code, curIsDay);
	const nowIsoPrefix = (cur.time || (/* @__PURE__ */ new Date()).toISOString()).slice(0, 13);
	const hourly: WeatherHourlyItem[] = [];
	const hTimes: string[] = data.hourly?.time || [];
	let startIdx = hTimes.findIndex((t: string) => t.slice(0, 13) >= nowIsoPrefix);
	if (startIdx < 0) startIdx = 0;
	for (let i = startIdx; i < Math.min(hTimes.length, startIdx + 24); i++) {
		const iso = hTimes[i];
		const isDay = data.hourly.is_day ? data.hourly.is_day[i] !== 0 : true;
		const meta = mapWmoCode(data.hourly.weather_code[i] ?? 0, isDay);
		hourly.push({
			isoTime: iso,
			hourLabel: iso.slice(11, 16),
			temperatureC: data.hourly.temperature_2m[i] ?? cur.temperature_2m,
			precipProb: Math.round(data.hourly.precipitation_probability?.[i] ?? 0),
			weatherCode: data.hourly.weather_code[i] ?? 0,
			isDay,
			icon: meta.icon,
			conditionDe: meta.de,
			conditionEn: meta.en
		});
	}
	const daily = [];
	const dTimes = data.daily?.time || [];
	for (let i = 0; i < dTimes.length; i++) {
		const meta = mapWmoCode(data.daily.weather_code[i] ?? 0, true);
		daily.push({
			dateKey: dTimes[i],
			tempMinC: data.daily.temperature_2m_min[i] ?? cur.temperature_2m - 2,
			tempMaxC: data.daily.temperature_2m_max[i] ?? cur.temperature_2m + 2,
			precipProb: Math.round(data.daily.precipitation_probability_max?.[i] ?? 0),
			weatherCode: data.daily.weather_code[i] ?? 0,
			icon: meta.icon,
			conditionDe: meta.de,
			conditionEn: meta.en,
			sunrise: extractTimeHHmm(data.daily.sunrise?.[i]),
			sunset: extractTimeHHmm(data.daily.sunset?.[i])
		});
	}
	return {
		provider: providerOverride,
		locationName: coords.name,
		latitude: coords.lat,
		longitude: coords.lon,
		updatedAt: Date.now(),
		current: {
			temperatureC: cur.temperature_2m,
			feelsLikeC: cur.apparent_temperature,
			humidity: Math.round(cur.relative_humidity_2m),
			windSpeedKmh: cur.wind_speed_10m,
			windDirectionDeg: cur.wind_direction_10m,
			pressureHpa: cur.surface_pressure != null ? Math.round(cur.surface_pressure) : null,
			weatherCode: cur.weather_code,
			isDay: curIsDay,
			icon: curMeta.icon,
			conditionDe: curMeta.de,
			conditionEn: curMeta.en
		},
		hourly,
		daily,
		alerts: []
	};
}
async function fetchBrightSky(coords: { lat: number; lon: number; name: string }): Promise<WeatherSnapshot> {
	const basePromise = fetchOpenMeteo(coords, "brightsky");
	const bsCurrentUrl = `https://api.brightsky.dev/current_weather?lat=${coords.lat.toFixed(4)}&lon=${coords.lon.toFixed(4)}&units=dwd`;
	const bsAlertsUrl = `https://api.brightsky.dev/alerts?lat=${coords.lat.toFixed(4)}&lon=${coords.lon.toFixed(4)}`;
	const [base, curRes, alertsRes] = await Promise.allSettled([
		basePromise,
		fetchJsonWithTimeout(bsCurrentUrl, 6e3),
		fetchJsonWithTimeout(bsAlertsUrl, 6e3)
	]);
	if (base.status !== "fulfilled") throw new Error("Weather fetch failed");
	const snapshot = base.value;
	if (curRes.status === "fulfilled") {
		const w = curRes.value?.weather;
		if (w && typeof w.temperature === "number") {
			const meta = mapBrightSkyIcon(w.icon, snapshot.current.isDay);
			snapshot.current = {
				...snapshot.current,
				temperatureC: w.temperature,
				humidity: typeof w.relative_humidity === "number" ? Math.round(w.relative_humidity) : snapshot.current.humidity,
				windSpeedKmh: typeof w.wind_speed_10 === "number" ? w.wind_speed_10 : snapshot.current.windSpeedKmh,
				windDirectionDeg: typeof w.wind_direction_10 === "number" ? w.wind_direction_10 : snapshot.current.windDirectionDeg,
				pressureHpa: typeof w.pressure_msl === "number" ? Math.round(w.pressure_msl) : snapshot.current.pressureHpa,
				icon: meta.icon,
				conditionDe: meta.de,
				conditionEn: meta.en
			};
		}
	}
	if (alertsRes.status === "fulfilled") {
		const rawAlerts = alertsRes.value;
		if (Array.isArray(rawAlerts?.alerts)) {
			const seen = /* @__PURE__ */ new Set();
			const alerts = [];
			for (const a of rawAlerts.alerts) {
				const headline = (a.headline_de || a.headline_en || "").trim();
				if (!headline || seen.has(headline)) continue;
				seen.add(headline);
				alerts.push({
					headline,
					severity: (a.severity || "moderate").toLowerCase()
				});
				if (alerts.length >= 2) break;
			}
			snapshot.alerts = alerts;
		}
	}
	return snapshot;
}
export function buildFallbackWeather(locationName: string, provider: WeatherProvider): WeatherSnapshot {
	const now = /* @__PURE__ */ new Date();
	const baseTemp = 6;
	const hourly = [];
	const sampleCodes = [
		45,
		2,
		2,
		1,
		1,
		2,
		3,
		61,
		3,
		2,
		2,
		1,
		0,
		1,
		2,
		3,
		51,
		61,
		3,
		2,
		1,
		0,
		1,
		2
	];
	for (let i = 0; i < 24; i++) {
		const d = new Date(now.getTime() + i * 36e5);
		const hr = d.getHours();
		const isDay = hr >= 7 && hr <= 18;
		const code = sampleCodes[i % sampleCodes.length];
		const meta = mapWmoCode(code, isDay);
		const delta = Math.round(Math.sin((hr - 6) * (Math.PI / 12)) * 4);
		hourly.push({
			isoTime: `${toDateKey(d)}T${String(hr).padStart(2, "0")}:00`,
			hourLabel: `${String(hr).padStart(2, "0")}:00`,
			temperatureC: baseTemp + delta,
			precipProb: code === 61 ? 60 : code === 51 ? 40 : code === 3 ? 25 : 10,
			weatherCode: code,
			isDay,
			icon: meta.icon,
			conditionDe: meta.de,
			conditionEn: meta.en
		});
	}
	const daily = [];
	const dailyCodes = [
		2,
		1,
		61,
		3,
		1,
		2,
		80,
		1,
		2,
		3,
		1,
		2,
		61,
		1
	];
	for (let i = 0; i < 14; i++) {
		const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
		const code = dailyCodes[i % dailyCodes.length];
		const meta = mapWmoCode(code, true);
		daily.push({
			dateKey: toDateKey(d),
			tempMinC: 1 + i % 4,
			tempMaxC: 8 + i * 2 % 5,
			precipProb: code >= 61 ? 65 : code === 3 ? 25 : 10,
			weatherCode: code,
			icon: meta.icon,
			conditionDe: meta.de,
			conditionEn: meta.en,
			sunrise: "07:48",
			sunset: "16:12"
		});
	}
	const curMeta = mapWmoCode(2, true);
	return {
		provider,
		locationName: locationName.trim() || "Berlin",
		latitude: 52.52,
		longitude: 13.405,
		updatedAt: Date.now(),
		isFallback: true,
		current: {
			temperatureC: 6,
			feelsLikeC: 4,
			humidity: 76,
			windSpeedKmh: 14,
			windDirectionDeg: 245,
			pressureHpa: 1018,
			weatherCode: 2,
			isDay: true,
			icon: curMeta.icon,
			conditionDe: curMeta.de,
			conditionEn: curMeta.en
		},
		hourly,
		daily,
		alerts: []
	};
}
export function loadCachedWeather(): WeatherSnapshot | null {
	try {
		const raw = localStorage.getItem(WEATHER_CACHE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && parsed.current && Array.isArray(parsed.daily)) return parsed;
		return null;
	} catch {
		return null;
	}
}
function saveCachedWeather(snapshot: WeatherSnapshot): void {
	try {
		localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot));
	} catch {}
}
export async function fetchLiveWeather(params: { provider: WeatherProvider; location: string; autoLocation: boolean; locale: SupportedLocale }): Promise<WeatherSnapshot> {
	const coords = await resolveLocation(params.location, params.autoLocation, params.locale);
	const snapshot = params.provider === "brightsky" ? await fetchBrightSky(coords) : await fetchOpenMeteo(coords, "open-meteo");
	saveCachedWeather(snapshot);
	return snapshot;
}
