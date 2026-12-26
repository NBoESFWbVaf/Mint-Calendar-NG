export type PanelPosition = 'bottom' | 'top' | 'left' | 'right';
export type SupportedLocale = 'de-DE' | 'en-US';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type LayoutPreset = 'events-left' | 'calendar-left' | 'events-bottom' | 'events-top';
export type WeatherProvider = 'open-meteo' | 'brightsky';
export type WeatherPanelPosition = 'left' | 'right';
export type WeatherPopupMode = 'banner-top' | 'banner-bottom' | 'column-left' | 'column-right' | 'hidden';
export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type WindSpeedUnit = 'kmh' | 'ms' | 'mph';

export type WeatherIconKind =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherCurrent {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  pressureHpa: number | null;
  weatherCode: number;
  isDay: boolean;
  icon: WeatherIconKind;
  conditionDe: string;
  conditionEn: string;
}

export interface WeatherHourlyItem {
  isoTime: string; // YYYY-MM-DDTHH:00
  hourLabel: string;
  temperatureC: number;
  precipProb: number;
  weatherCode: number;
  isDay: boolean;
  icon: WeatherIconKind;
  conditionDe: string;
  conditionEn: string;
}

export interface WeatherDailyItem {
  dateKey: string; // YYYY-MM-DD
  tempMinC: number;
  tempMaxC: number;
  precipProb: number;
  weatherCode: number;
  icon: WeatherIconKind;
  conditionDe: string;
  conditionEn: string;
  sunrise: string | null; // HH:mm
  sunset: string | null;  // HH:mm
}

export interface WeatherAlertItem {
  headline: string;
  severity: string;
}

export interface WeatherSnapshot {
  provider: WeatherProvider;
  locationName: string;
  latitude: number;
  longitude: number;
  updatedAt: number;
  isFallback?: boolean;
  current: WeatherCurrent;
  hourly: WeatherHourlyItem[];
  daily: WeatherDailyItem[];
  alerts: WeatherAlertItem[];
}

export interface AppletSettings {
  // Direct settings-schema.json keys
  showEvents: boolean;
  showWeekNumbers: boolean;
  useCustomFormat: boolean;
  customFormat: string;
  customTooltipFormat: string;
  keyOpen: string;
  cinnamonKeyOpen: string;

  // org.cinnamon.desktop.interface keys referenced by applet.js
  use24h: boolean;
  showSeconds: boolean;

  // Desktop environment & calendar behavior
  weekStart: 0 | 1; // 1 = Monday, 0 = Sunday
  panelPosition: PanelPosition;
  locale: SupportedLocale;
  theme: ThemeMode;
  layoutPreset: LayoutPreset;
  eventsColumnWidth: number;
  calendarColumnWidth: number;
  keepOpen: boolean;

  // Integrated Weather (weather@mockturtl-inspired, Open-Meteo & DWD/Bright Sky)
  weatherEnabled: boolean;
  weatherProvider: WeatherProvider;
  weatherAutoLocation: boolean;
  weatherLocation: string;
  weatherShowInPanel: boolean;
  weatherPanelPosition: WeatherPanelPosition;
  weatherShowConditionInPanel: boolean;
  weatherPopupMode: WeatherPopupMode;
  weatherColumnWidth: number;
  weatherShowDailyInEvents: boolean;
  weatherTempUnit: TemperatureUnit;
  weatherWindUnit: WindSpeedUnit;
  weatherRefreshMinutes: number;

  // Custom applet identity & versioning for generating own Cinnamon applet
  customUuid: string;
  customName: string;
  customVersion: string;
  customDescription: string;
  customIcon: string;
  cinnamonCompatMode: boolean;
}

export interface ReleaseEntry {
  version: string;
  date: string;
  notes: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  allDay: boolean;
  color: string;
  calendarName: string;
}

export interface CalendarCategory {
  name: string;
  color: string;
}

export const CALENDAR_CATEGORIES: CalendarCategory[] = [
  { name: 'Persönlich', color: '#4E9A3F' },
  { name: 'Arbeit', color: '#2B78C5' },
  { name: 'Projekte', color: '#C87A19' },
  { name: 'Wichtig', color: '#C83E3B' },
  { name: 'Familie', color: '#7D54B2' },
];

export const DEFAULT_SETTINGS: AppletSettings = {
  showEvents: true,
  showWeekNumbers: true,
  useCustomFormat: true,
  customFormat: 'KW %V | %a, %d. %b %Y - %H:%M Uhr',
  customTooltipFormat: '%A, %e. %B %Y · %H:%M:%S',
  keyOpen: 'Alt+C',
  cinnamonKeyOpen: '<Super>c',
  use24h: true,
  showSeconds: false,
  weekStart: 1,
  panelPosition: 'bottom',
  locale: 'de-DE',
  theme: 'auto',
  layoutPreset: 'calendar-left',
  eventsColumnWidth: 500,
  calendarColumnWidth: 400,
  keepOpen: true,
  weatherEnabled: true,
  weatherProvider: 'brightsky',
  weatherAutoLocation: true,
  weatherLocation: 'Hennickendorf',
  weatherShowInPanel: true,
  weatherPanelPosition: 'left',
  weatherShowConditionInPanel: true,
  weatherPopupMode: 'column-right',
  weatherColumnWidth: 400,
  weatherShowDailyInEvents: true,
  weatherTempUnit: 'celsius',
  weatherWindUnit: 'kmh',
  weatherRefreshMinutes: 20,
  customUuid: 'calendar-custom@meinapplet.org',
  customName: 'Mein Kalender-Applet',
  customVersion: '1.6.9',
  customDescription: 'Eigenes Cinnamon-Kalender-Applet mit integriertem Wetter auf Basis von calendar@cinnamon.org',
  customIcon: 'gnome-calendar',
  cinnamonCompatMode: true,
};
