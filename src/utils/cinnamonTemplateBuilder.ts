import { AppletSettings } from '../types/calendar';

function renderThemePaletteBlock(prefix: string, isDark: boolean): string {
	const bg = isDark ? "#2F2F2F" : "#F7F7F7";
	const border = isDark ? "#464646" : "#DCDCDC";
	const divider = isDark ? "rgba(255, 255, 255, 0.11)" : "rgba(0, 0, 0, 0.10)";
	const textPrimary = isDark ? "#F0F0F0" : "#1E1E1E";
	const textSecondary = isDark ? "rgba(240, 240, 240, 0.68)" : "rgba(30, 30, 30, 0.64)";
	const textMuted = isDark ? "rgba(240, 240, 240, 0.46)" : "rgba(30, 30, 30, 0.46)";
	const textOtherMonth = isDark ? "rgba(240, 240, 240, 0.28)" : "rgba(30, 30, 30, 0.28)";
	const hoverBg = isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.06)";
	const accent = isDark ? "#58A848" : "#4E9A3F";
	const accentHover = isDark ? "#66B855" : "#438736";
	const accentTextOnSolid = isDark ? "#0F140E" : "#FFFFFF";
	const accentSoftBg = isDark ? "rgba(111, 191, 94, 0.20)" : "rgba(78, 154, 63, 0.14)";
	const accentSoftText = isDark ? "#8EE07D" : "#2F6A23";
	const selectedBg = accent;
	const selectedText = accentTextOnSolid;
	const imminentColor = isDark ? "#FBBF24" : "#B45309";
	return `/* === ${isDark ? "Dark Mode" : "Light Mode"} (${prefix}) === */
.custom-cal-popup.${prefix} {
    background-color: ${bg};
    border: 1px solid ${border};
    box-shadow: 0 12px 32px rgba(0, 0, 0, ${isDark ? "0.42" : "0.14"});
}

.${prefix} .custom-cal-pane-divider,
.${prefix} .custom-cal-pane-divider-horizontal {
    background-color: ${divider};
}

.${prefix} .custom-cal-events-header {
    border-bottom: 1px solid ${divider};
}

.${prefix} .custom-cal-events-date-label {
    color: ${textPrimary};
}

.${prefix} .custom-cal-events-date-label:hover {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-events-count-label {
    color: ${textSecondary};
}

.${prefix} .custom-cal-event-separator {
    background-color: ${divider};
}

.${prefix} .custom-cal-event-row:hover {
    background-color: ${hoverBg};
}

.${prefix} .custom-cal-event-row-past .custom-cal-event-summary,
.${prefix} .custom-cal-event-row-past .custom-cal-event-time {
    color: ${textMuted};
}

.${prefix} .custom-cal-event-time {
    color: ${textSecondary};
}

.${prefix} .custom-cal-event-time-present {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-event-countdown {
    color: ${textSecondary};
}

.${prefix} .custom-cal-event-countdown-current,
.${prefix} .custom-cal-event-countdown:current {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-event-countdown-imminent,
.${prefix} .custom-cal-event-countdown:imminent {
    color: ${imminentColor};
}

.${prefix} .custom-cal-event-calendar-name {
    color: ${textMuted};
}

.${prefix} .custom-cal-event-summary {
    color: ${textPrimary};
}

.${prefix} .custom-cal-add-event-btn {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-add-event-btn:hover {
    background-color: ${accentSoftBg};
}

.${prefix} .custom-cal-no-events-button {
    color: ${textPrimary};
    border: 1px solid ${divider};
    background-color: ${isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)"};
}

.${prefix} .custom-cal-no-events-button:hover {
    background-color: ${hoverBg};
}

.${prefix} .custom-cal-no-events-title {
    color: ${textPrimary};
}

.${prefix} .custom-cal-no-events-sub {
    color: ${textSecondary};
}

.${prefix} .custom-cal-home-button-enabled:hover {
    background-color: ${hoverBg};
}

.${prefix} .custom-cal-today-weekday {
    color: ${textSecondary};
}

.${prefix} .custom-cal-today-date {
    color: ${textPrimary};
}

.${prefix} .custom-cal-jump-today {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-nav-btn {
    color: ${textSecondary};
}

.${prefix} .custom-cal-nav-btn:hover {
    background-color: ${hoverBg};
    color: ${textPrimary};
}

.${prefix} .custom-cal-month-label {
    color: ${textPrimary};
}

.${prefix} .custom-cal-year-label {
    color: ${textSecondary};
}

.${prefix} .custom-cal-weekday-heading {
    color: ${textSecondary};
}

.${prefix} .custom-cal-kw-heading-cell,
.${prefix} .custom-cal-week-number-cell {
    border-right: 1px solid ${divider};
}

.${prefix} .custom-cal-kw-heading,
.${prefix} .custom-cal-week-number {
    color: ${textMuted};
}

.${prefix} .custom-cal-day-btn {
    color: ${textPrimary};
}

.${prefix} .custom-cal-day-btn:hover {
    background-color: ${hoverBg};
}

.${prefix} .custom-cal-day-weekend {
    color: ${textSecondary};
}

.${prefix} .custom-cal-day-other-month {
    color: ${textOtherMonth};
}

.${prefix} .custom-cal-day-today {
    background-color: ${accentSoftBg};
    color: ${accentSoftText};
    font-weight: bold;
}

.${prefix} .custom-cal-day-today:hover {
    background-color: ${accentSoftBg};
}

.${prefix} .custom-cal-day-selected {
    background-color: ${selectedBg};
    color: ${selectedText};
    font-weight: bold;
}

.${prefix} .custom-cal-day-selected:hover {
    background-color: ${selectedBg};
}

.${prefix} .custom-cal-day-today-selected {
    background-color: ${accent};
    color: ${accentTextOnSolid};
    font-weight: bold;
}

.${prefix} .custom-cal-day-today-selected:hover {
    background-color: ${accentHover};
}

.${prefix} .custom-cal-footer {
    border-top: 1px solid ${divider};
}

.${prefix} .custom-cal-footer-text {
    color: ${textMuted};
}

/* --- Wetter (Variante A Banner, Variante B 3. Spalte, Variante C Terminliste) --- */
.${prefix} .custom-cal-weather-temp-main,
.${prefix} .custom-cal-weather-temp-hero,
.${prefix} .custom-cal-weather-hero-icon,
.${prefix} .custom-cal-weather-strip-temp,
.${prefix} .custom-cal-weather-day-name,
.${prefix} .custom-cal-weather-day-temps,
.${prefix} .custom-cal-weather-moon-name,
.${prefix} .custom-cal-events-day-weather-temps {
    color: ${textPrimary};
}

.${prefix} .custom-cal-weather-condition,
.${prefix} .custom-cal-weather-meta,
.${prefix} .custom-cal-weather-meta-mono,
.${prefix} .custom-cal-weather-moon-pct,
.${prefix} .custom-cal-weather-strip-label,
.${prefix} .custom-cal-weather-section-title,
.${prefix} .custom-cal-weather-day-cond,
.${prefix} .custom-cal-weather-th,
.${prefix} .custom-cal-events-day-weather,
.${prefix} .custom-cal-events-day-weather-cond {
    color: ${textSecondary};
}

.${prefix} .custom-cal-weather-day-precip,
.${prefix} .custom-cal-weather-strip-precip,
.${prefix} .custom-cal-events-day-weather-precip {
    color: ${isDark ? "#60A5FA" : "#2563EB"};
}

.${prefix} .custom-cal-weather-strip-precip-zero {
    color: ${textMuted};
}

.${prefix} .custom-cal-collapsed-rail-inner {
    background-color: ${isDark ? "rgba(255, 255, 255, 0.025)" : "rgba(0, 0, 0, 0.025)"};
}

.${prefix} .custom-cal-collapsed-rail-inner:hover {
    background-color: ${hoverBg};
}

.${prefix} .custom-cal-collapsed-rail-label {
    color: ${textSecondary};
}

.${prefix} .custom-cal-collapsed-rail-inner:hover .custom-cal-collapsed-rail-label {
    color: ${textPrimary};
}

.${prefix} .custom-cal-collapsed-rail-chevron {
    color: ${accentSoftText};
}

.${prefix} .custom-cal-radar-viewport {
    background-color: ${isDark ? "#171A1F" : "#E5E7EB"};
    border: 1px solid ${divider};
}

.${prefix} .custom-cal-radar-collapse-btn {
    color: ${textSecondary};
    background-color: ${isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.04)"};
    border: 1px solid ${divider};
}

.${prefix} .custom-cal-radar-collapse-btn:hover {
    background-color: ${hoverBg};
    color: ${textPrimary};
}

.${prefix} .custom-cal-radar-play-btn {
    background-color: ${accent};
    color: ${accentTextOnSolid};
}

.${prefix} .custom-cal-radar-play-btn:hover {
    background-color: ${accentHover};
}

.${prefix} .custom-cal-weather-tab,
.${prefix} .custom-cal-weather-refresh-btn {
    color: ${textSecondary};
}

.${prefix} .custom-cal-weather-pager-btn {
    color: ${textPrimary};
    background-color: ${isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.04)"};
    border: 1px solid ${divider};
}

.${prefix} .custom-cal-weather-strip-item {
    background-color: ${isDark ? "rgba(255, 255, 255, 0.035)" : "rgba(0, 0, 0, 0.025)"};
    border: 1px solid ${divider};
}

.${prefix} .custom-cal-weather-tab:hover,
.${prefix} .custom-cal-weather-pager-btn:hover,
.${prefix} .custom-cal-weather-refresh-btn:hover,
.${prefix} .custom-cal-weather-strip-item:hover,
.${prefix} .custom-cal-weather-day-row:hover {
    background-color: ${hoverBg};
    color: ${textPrimary};
}

.${prefix} .custom-cal-weather-pager-disabled,
.${prefix} .custom-cal-weather-pager-disabled:hover {
    color: ${textOtherMonth};
    background-color: transparent;
    border: 1px solid transparent;
}

.${prefix} .custom-cal-weather-tab-active {
    background-color: ${hoverBg};
    color: ${textPrimary};
    font-weight: bold;
}

.${prefix} .custom-cal-weather-strip-selected,
.${prefix} .custom-cal-weather-day-row-selected {
    background-color: ${accentSoftBg};
}

.${prefix} .custom-cal-weather-col-header {
    border-bottom: 1px solid ${divider};
}

.${prefix} .custom-cal-weather-col-section {
    border-top: 1px solid ${divider};
}

.${prefix} .custom-cal-weather-row-sep,
.${prefix} .custom-cal-events-day-weather-sep {
    background-color: ${divider};
}

.${prefix} .custom-cal-weather-alert-bar {
    background-color: ${isDark ? "rgba(245, 158, 11, 0.16)" : "rgba(217, 119, 6, 0.12)"};
    border: 1px solid ${isDark ? "rgba(251, 191, 36, 0.35)" : "rgba(180, 83, 9, 0.28)"};
    color: ${imminentColor};
}

.${prefix} .custom-cal-weather-alert-text {
    color: ${imminentColor};
}
`;
}
/**
* Generates a complete dual-theme (Light + Dark) Cinnamon stylesheet.css
* matching the Web Preview 1:1 while preserving the user's native Cinnamon corner radius.
*/
export function buildCinnamonStylesheet(settings: AppletSettings): string {
	const defaultEventsWidth = Math.max(240, Math.min(650, Math.round(settings.eventsColumnWidth || 500)));
	const defaultCalWidth = Math.max(280, Math.min(560, Math.round(settings.calendarColumnWidth || 400)));
	const defaultWeatherWidth = Math.max(240, Math.min(460, Math.round(settings.weatherColumnWidth || 400)));
	return `/* ${settings.customName || "Mein Kalender-Applet"} (${settings.customUuid}) — v${settings.customVersion}
 * Dual-Theme Stylesheet (System / Hell / Dunkel, übernimmt Eckenradius & Farben des aktiven Themes)
 */

.custom-cal-panel-weather {
    spacing: 5px;
}

.custom-cal-panel-sep {
    padding: 0 5px;
    opacity: 0.55;
}

.custom-cal-popup {
    padding: 0;
}

.custom-cal-root-box {
    spacing: 0;
    padding: 0;
}

.custom-cal-main-box {
    spacing: 0;
    padding: 0;
}

.custom-cal-pane-divider {
    width: 1px;
}

.custom-cal-pane-divider-horizontal {
    height: 1px;
}

/* --- Linke Spalte: Terminliste (EventList) --- */
.custom-cal-events-pane {
    width: ${defaultEventsWidth}px;
    padding: 16px 20px;
}

.custom-cal-events-header {
    padding-bottom: 12px;
    margin-bottom: 8px;
    spacing: 6px;
}

.custom-cal-events-header-row {
    spacing: 10px;
}

.custom-cal-events-day-weather-sep {
    height: 1px;
    margin: 2px 0;
}

.custom-cal-events-day-weather {
    spacing: 8px;
    padding-top: 0;
    margin-top: 0;
}

.custom-cal-events-day-weather-cond {
    font-size: 13px;
    font-weight: 500;
}

.custom-cal-events-day-weather-precip {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 12px;
    padding-left: 6px;
}

.custom-cal-events-day-weather-temps {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 13px;
    font-weight: 600;
}

.custom-cal-events-date-label {
    font-size: 20px;
    font-weight: bold;
}

.custom-cal-events-count-label {
    font-size: 12px;
    padding-bottom: 2px;
}

.custom-cal-add-event-btn {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
}

.custom-cal-add-event-inner {
    spacing: 4px;
}

.custom-cal-events-scrollbox {
    max-height: 340px;
}

.custom-cal-stacked .custom-cal-events-scrollbox {
    max-height: 220px;
}

.custom-cal-stacked .custom-cal-no-events-box {
    padding: 12px 8px;
}

.custom-cal-events-container {
    spacing: 2px;
}

.custom-cal-event-separator {
    height: 1px;
    margin: 4px 0;
}

.custom-cal-event-row {
    padding: 8px 8px;
    border-radius: 2px;
}

.custom-cal-event-top-row {
    spacing: 8px;
}

.custom-cal-event-meta-left {
    spacing: 6px;
}

.custom-cal-event-color-marker {
    width: 8px;
    height: 8px;
    border-radius: 1px;
}

.custom-cal-event-time {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 11px;
}

.custom-cal-event-time-present {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 11px;
    font-weight: bold;
}

.custom-cal-event-calendar-name {
    font-size: 11px;
}

.custom-cal-event-countdown {
    font-size: 11px;
    font-weight: 500;
}

.custom-cal-event-summary {
    font-size: 14px;
    font-weight: 500;
    padding-left: 14px;
    padding-top: 3px;
}

.custom-cal-no-events-box {
    padding: 20px 8px;
    spacing: 4px;
}

.custom-cal-no-events-button {
    margin-top: 10px;
    padding: 7px 14px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
}

.custom-cal-no-events-btn-inner {
    spacing: 6px;
}

.custom-cal-no-events-title {
    font-size: 14px;
    font-weight: bold;
    text-align: center;
}

.custom-cal-no-events-sub {
    font-size: 12px;
    text-align: center;
    padding-top: 2px;
    max-width: 280px;
}

/* --- Rechte Spalte: Monatskalender (CalendarGrid) --- */
.custom-cal-grid-pane {
    width: ${defaultCalWidth}px;
    padding: 12px 20px 16px 20px;
}

.custom-cal-home-button,
.custom-cal-home-button-enabled {
    padding: 4px 8px;
    border-radius: 2px;
    margin-bottom: 8px;
}

.custom-cal-today-weekday {
    font-size: 12px;
    font-weight: 500;
}

.custom-cal-today-date {
    font-size: 20px;
    font-weight: bold;
    padding-top: 1px;
}

.custom-cal-jump-today {
    font-size: 12px;
    font-weight: 500;
}

/* Navigation Header: « ‹  Dezember 2026  › » */
.custom-cal-nav-bar {
    padding: 2px 2px 10px 2px;
    spacing: 4px;
}

.custom-cal-nav-btn {
    width: 30px;
    height: 30px;
    border-radius: 2px;
    font-size: 15px;
    font-weight: bold;
}

.custom-cal-month-label {
    font-size: 14px;
    font-weight: bold;
}

.custom-cal-year-label {
    font-size: 14px;
    font-weight: 500;
    padding-left: 5px;
}

/* Kalendertabelle */
.custom-cal-table {
    spacing-rows: 3px;
    spacing-columns: 3px;
}

.custom-cal-weekday-heading-cell {
    width: 38px;
    height: 26px;
}

.custom-cal-weekday-heading {
    font-size: 12px;
    font-weight: 600;
    text-align: center;
}

.custom-cal-kw-heading-cell {
    width: 32px;
    height: 26px;
    padding-right: 6px;
}

.custom-cal-kw-heading {
    font-size: 11px;
    font-weight: 600;
    text-align: center;
}

.custom-cal-week-number-cell {
    width: 32px;
    height: 38px;
    padding-right: 6px;
}

.custom-cal-week-number {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 11px;
    padding-bottom: 4px;
    text-align: center;
}

/* Tageszellen */
.custom-cal-day-cell {
    width: 38px;
    height: 38px;
}

.custom-cal-day-btn {
    width: 38px;
    height: 38px;
    border-radius: 2px;
    font-size: 13px;
    font-weight: 500;
    padding-bottom: 4px;
    text-align: center;
}

/* Sichtbare Terminpunkte unter der Tageszahl */
.custom-cal-dot-row {
    spacing: 2px;
    padding-bottom: 4px;
}

.custom-cal-event-dot {
    width: 5px;
    height: 5px;
    border-radius: 3px;
}

/* Dezente Fußzeile */
.custom-cal-footer {
    padding-top: 10px;
    margin-top: 10px;
}

.custom-cal-footer-text {
    font-size: 11px;
}

/* --- Integriertes Wetter (Banner & 3. Spalte, vergrößerte Typografie, 24h & Tabelle) --- */
.custom-cal-weather-banner {
    padding: 14px 20px;
    spacing: 10px;
}

.custom-cal-weather-column {
    width: ${defaultWeatherWidth}px;
    padding: 16px 20px;
    spacing: 10px;
}

.custom-cal-weather-banner-row {
    spacing: 16px;
}

.custom-cal-weather-current-box {
    spacing: 12px;
}

.custom-cal-weather-headline-row {
    spacing: 10px;
}

.custom-cal-weather-temp-main {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 24px;
    font-weight: bold;
}

.custom-cal-weather-temp-hero {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 30px;
    font-weight: bold;
}

.custom-cal-weather-condition {
    font-size: 14px;
    font-weight: 600;
    padding-bottom: 2px;
}

.custom-cal-weather-meta {
    font-size: 13px;
}

.custom-cal-weather-meta-mono {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 13px;
}

.custom-cal-weather-moon-value {
    spacing: 6px;
}

.custom-cal-weather-moon-name {
    font-size: 13px;
    font-weight: 500;
}

.custom-cal-weather-moon-pct {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 12px;
}

.custom-cal-weather-ctrl-row {
    spacing: 6px;
}

.custom-cal-weather-tab {
    padding: 4px 10px;
    border-radius: 3px;
    font-size: 12px;
    font-weight: 500;
}

.custom-cal-weather-refresh-btn {
    padding: 5px 6px;
    border-radius: 3px;
}

.custom-cal-weather-hourly-wrap {
    spacing: 6px;
}

.custom-cal-weather-hourly-nav {
    spacing: 4px;
}

.custom-cal-weather-pager-btn {
    width: 26px;
    height: 24px;
    padding: 0;
    border-radius: 3px;
    font-size: 18px;
    font-weight: bold;
    text-align: center;
}

.custom-cal-weather-strip {
    spacing: 6px;
}

.custom-cal-weather-strip-item {
    padding: 8px 4px;
    border-radius: 5px;
}

.custom-cal-weather-strip-inner {
    spacing: 4px;
}

.custom-cal-weather-strip-label {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 12px;
    font-weight: 600;
}

.custom-cal-weather-strip-temp {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 14px;
    font-weight: bold;
}

.custom-cal-weather-strip-precip,
.custom-cal-weather-strip-precip-zero {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 11px;
}

/* --- 4. Spalte: Wetterradar & eingeklappte Leisten --- */
.custom-cal-outer-box {
    spacing: 0;
    padding: 0;
}

.custom-cal-collapsed-rail {
    width: 36px;
    padding: 0;
}

.custom-cal-collapsed-rail-horizontal {
    height: 36px;
    padding: 0;
}

.custom-cal-collapsed-rail-inner {
    padding: 10px 4px;
}

.custom-cal-collapsed-rail-stack {
    spacing: 8px;
}

.custom-cal-collapsed-rail-chevron {
    font-size: 16px;
    font-weight: bold;
    text-align: center;
}

.custom-cal-collapsed-rail-label {
    font-size: 10px;
    font-weight: bold;
    text-align: center;
}

.custom-cal-radar-pane {
    padding: 16px 20px;
    spacing: 10px;
}

.custom-cal-radar-collapse-btn {
    padding: 3px 8px;
    border-radius: 3px;
    font-size: 12px;
    font-weight: 500;
}

.custom-cal-radar-info-bar {
    spacing: 8px;
    padding: 2px 0;
}

.custom-cal-radar-viewport {
    border-radius: 4px;
}

.custom-cal-radar-marker {
    background-color: #4E9A3F;
    border: 2px solid #FFFFFF;
    border-radius: 99px;
}

.custom-cal-radar-controls {
    spacing: 8px;
    padding-top: 4px;
}

.custom-cal-radar-play-btn {
    width: 30px;
    height: 26px;
    border-radius: 4px;
    font-size: 13px;
    font-weight: bold;
    text-align: center;
}

.custom-cal-radar-legend {
    spacing: 8px;
    padding-top: 2px;
}

.custom-cal-radar-swatches {
    spacing: 3px;
}

.custom-cal-radar-swatch {
    border-radius: 1px;
}

.custom-cal-weather-col-header {
    padding-bottom: 10px;
    spacing: 8px;
}

.custom-cal-weather-col-hero {
    spacing: 12px;
    padding: 4px 0;
}

.custom-cal-weather-col-section {
    padding-top: 10px;
    spacing: 6px;
}

.custom-cal-weather-section-title {
    font-size: 12px;
    font-weight: bold;
    padding-bottom: 2px;
}

.custom-cal-weather-table {
    spacing: 0;
}

.custom-cal-weather-table-header {
    padding: 2px 2px 6px 2px;
    spacing: 6px;
}

.custom-cal-weather-row-sep {
    height: 1px;
}

.custom-cal-weather-th {
    font-size: 12px;
    font-weight: 600;
}

.custom-cal-weather-col-day-wide {
    width: 132px;
    text-align: left;
}

.custom-cal-weather-col-icon {
    width: 52px;
    text-align: center;
}

.custom-cal-weather-col-precip {
    width: 48px;
    text-align: right;
}

.custom-cal-weather-col-temps {
    width: 74px;
    text-align: right;
}

.custom-cal-weather-cond-cell {
    spacing: 8px;
}

.custom-cal-weather-day-row {
    padding: 6px 2px;
    spacing: 6px;
    border-radius: 2px;
}

.custom-cal-weather-day-name {
    font-size: 13px;
    font-weight: 600;
    text-align: left;
}

.custom-cal-weather-day-cond {
    font-size: 13px;
    text-align: left;
}

.custom-cal-weather-day-precip {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 12px;
    text-align: right;
}

.custom-cal-weather-day-temps {
    font-family: "JetBrains Mono", "Liberation Mono", "Noto Sans Mono", "Ubuntu Mono", monospace;
    font-size: 13px;
    font-weight: bold;
    text-align: right;
}

.custom-cal-weather-alert-bar {
    padding: 6px 10px;
    border-radius: 3px;
    spacing: 8px;
}

.custom-cal-weather-alert-text {
    font-size: 13px;
    font-weight: 600;
}

${renderThemePaletteBlock("custom-cal-light", false)}
${renderThemePaletteBlock("custom-cal-dark", true)}

/* === System Mode (custom-cal-system): behält nativen Hintergrund, Rahmen & Eckenradius des Cinnamon-Themes === */
.custom-cal-popup.custom-cal-system {
    padding: 0;
}
`;
}
/**
* Generates applet.js with 1:1 preview parity, real GTK3 + Cinnamon system colors
* (GTK4/portal only as compatibility fallback), and zero-lag popup opening:
* - Parses active GTK3 theme (org.cinnamon.desktop.interface -> gtk-theme, gtk-3.0/gtk.css + settings.ini) ONCE & caches it
* - Reads Cinnamon theme popup surface & .calendar-today as secondary/surface source
* - Consults GTK4 portal (org.x.apps.portal / org.gnome.desktop.interface color-scheme) ONLY as last-resort fallback
* - Caches applied CSS classes & palette so opening the popup performs zero redundant restyles or DBus refetches
* - NO "Date and Time Settings" link or bottom separator
* - Full Cinnamon 5.x-6.6+ compatibility guards (loginManager, GTypeName, Me fallback)
*/
export function buildCustomAppletJs(settings: AppletSettings): string {
	const safeUuid = settings.customUuid.trim() || "calendar-custom@meinapplet.org";
	const safeName = settings.customName.trim() || "Mein Kalender-Applet";
	const safeVersion = (settings.customVersion || "1.6.9").trim().replace(/^v/i, "");
	const gtypeSuffix = safeUuid.replace(/[^a-zA-Z0-9]/g, "_");
	const jumpTodayText = settings.locale === "en-US" ? "Switch to today" : "Zu heute wechseln";
	const safeWeatherEnabled = settings.weatherEnabled !== false;
	const safeWeatherProvider = settings.weatherProvider || "brightsky";
	const safeWeatherAutoLoc = settings.weatherAutoLocation !== false;
	const safeWeatherLocationJson = JSON.stringify((settings.weatherLocation || "Hennickendorf").trim() || "Hennickendorf");
	const safeWeatherShowInPanel = settings.weatherShowInPanel !== false;
	const safeWeatherPanelPos = settings.weatherPanelPosition || "left";
	const safeWeatherShowCondPanel = settings.weatherShowConditionInPanel !== false;
	const safeWeatherPopupMode = settings.weatherPopupMode || "column-right";
	const safeWeatherColWidth = Math.max(240, Math.min(460, Math.round(settings.weatherColumnWidth || 400)));
	const safeWeatherShowDailyInEvents = settings.weatherShowDailyInEvents !== false;
	const safeWeatherTempUnit = settings.weatherTempUnit || "celsius";
	const safeWeatherWindUnit = settings.weatherWindUnit || "kmh";
	const safeWeatherRefresh = Math.max(10, Math.min(120, Math.round(settings.weatherRefreshMinutes || 20)));
	return `// ${safeName} (${safeUuid}) — Version ${safeVersion}
// 1:1 angepasstes Cinnamon-Kalender-Applet mit GTK3-Systemfarben, integriertem Wetter & verzögerungsfreiem Öffnen

const Applet = imports.ui.applet;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const GObject = imports.gi.GObject;
const Lang = imports.lang;
const Clutter = imports.gi.Clutter;
const Pango = imports.gi.Pango;
const St = imports.gi.St;
const Util = imports.misc.util;
const PopupMenu = imports.ui.popupMenu;
const Settings = imports.ui.settings;
const CinnamonDesktop = imports.gi.CinnamonDesktop;
const Main = imports.ui.main;
const Mainloop = imports.mainloop;

let LoginManager = null;
try {
    LoginManager = imports.misc.loginManager;
} catch (e) {
    LoginManager = null;
}

const Me = (imports.ui.extension && typeof imports.ui.extension.getCurrentExtension === 'function')
    ? imports.ui.extension.getCurrentExtension()
    : null;
const Calendar = Me ? Me.imports.calendar : imports.ui.appletManager.applets["${safeUuid}"].calendar;
const EventView = Me ? Me.imports.eventView : imports.ui.appletManager.applets["${safeUuid}"].eventView;
const Weather = Me ? Me.imports.weather : imports.ui.appletManager.applets["${safeUuid}"].weather;

const DAY_FORMAT = CinnamonDesktop.WallClock.lctime_format("cinnamon", "%A");
const DATE_FORMAT_SHORT = CinnamonDesktop.WallClock.lctime_format("cinnamon", _("%B %-e, %Y"));
const DATE_FORMAT_FULL = CinnamonDesktop.WallClock.lctime_format("cinnamon", _("%A, %B %-e, %Y"));

// Official Linux Mint Mint-Y / Mint-L accent colors as fallback if a GTK3/Cinnamon theme has no explicit color
const MINT_ACCENTS = {
    aqua:   [31, 158, 222],
    blue:   [12, 117, 222],
    brown:  [170, 135, 106],
    grey:   [112, 115, 122],
    gray:   [112, 115, 122],
    orange: [255, 113, 57],
    pink:   [229, 73, 128],
    purple: [140, 93, 217],
    red:    [232, 33, 39],
    sand:   [197, 160, 124],
    teal:   [25, 156, 168],
    yaru:   [233, 84, 32],
    green:  [53, 168, 84]
};

function _tryLoadSchema(schemaId) {
    try {
        let source = Gio.SettingsSchemaSource.get_default();
        if (source && source.lookup(schemaId, true)) {
            return new Gio.Settings({ schema_id: schemaId });
        }
    } catch (e) {}
    return null;
}

function _decodeBytes(bytes) {
    try {
        if (typeof TextDecoder !== "undefined") {
            return new TextDecoder("utf-8").decode(bytes);
        }
    } catch (e) {}
    try {
        return imports.byteArray.toString(bytes);
    } catch (e) {}
    return String(bytes);
}

function _readTextFile(path) {
    try {
        if (!path || !GLib.file_test(path, GLib.FileTest.IS_REGULAR)) {
            return null;
        }
        let [ok, bytes] = GLib.file_get_contents(path);
        if (ok && bytes) {
            return _decodeBytes(bytes);
        }
    } catch (e) {}
    return null;
}

function _rgbCss(r, g, b) {
    return "rgb(" + Math.round(r) + ", " + Math.round(g) + ", " + Math.round(b) + ")";
}

function _rgbaCss(r, g, b, a) {
    return "rgba(" + Math.round(r) + ", " + Math.round(g) + ", " + Math.round(b) + ", " + a + ")";
}

function _luminance(r, g, b) {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function _parseCssColor(raw, defs, depth) {
    if (!raw || (depth || 0) > 6) return null;
    let val = raw.trim();

    // Resolve @variable references
    if (val.charAt(0) === "@") {
        let ref = val.slice(1).trim();
        if (defs && defs[ref]) {
            return _parseCssColor(defs[ref], defs, (depth || 0) + 1);
        }
        return null;
    }

    // Unwrap GTK3 color helpers like shade(@foo, 0.9) or alpha(@foo, 0.8)
    let fnMatch = /^(?:shade|alpha|lighter|darker)\\(\\s*([^,)]+)/i.exec(val);
    if (fnMatch) {
        return _parseCssColor(fnMatch[1], defs, (depth || 0) + 1);
    }

    // Hex #rrggbb or #rgb
    let hex6 = /^#([0-9a-fA-F]{6})/.exec(val);
    if (hex6) {
        let h = hex6[1];
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    let hex3 = /^#([0-9a-fA-F]{3})(?:\\b|$)/.exec(val);
    if (hex3) {
        let h = hex3[1];
        return [
            parseInt(h[0] + h[0], 16),
            parseInt(h[1] + h[1], 16),
            parseInt(h[2] + h[2], 16)
        ];
    }

    // rgb(r, g, b) or rgba(r, g, b, a)
    let rgbMatch = /^rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)/i.exec(val);
    if (rgbMatch) {
        return [
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[1])))),
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[2])))),
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[3]))))
        ];
    }

    return null;
}

function _extractGtk3Defines(cssText, defs) {
    if (!cssText) return;
    let regex = /@define-color\\s+([a-zA-Z0-9_-]+)\\s+([^;]+);/g;
    let m;
    while ((m = regex.exec(cssText)) !== null) {
        defs[m[1]] = m[2].trim();
    }
}

function _readGtk3PreferDarkSetting() {
    let settingsPath = GLib.build_filenamev([GLib.get_user_config_dir(), "gtk-3.0", "settings.ini"]);
    let content = _readTextFile(settingsPath);
    if (!content) return null;
    let match = /^\\s*gtk-application-prefer-dark-theme\\s*=\\s*(1|true|yes|0|false|no)\\s*$/im.exec(content);
    if (!match) return null;
    let v = match[1].toLowerCase();
    return (v === "1" || v === "true" || v === "yes");
}

function _loadGtk3ThemeColors(themeName) {
    let result = {
        themeName: themeName || "",
        preferDark: _readGtk3PreferDarkSetting(),
        bgRgb: null,
        fgRgb: null,
        borderRgb: null,
        accentRgb: null,
        accentFgRgb: null
    };

    let defs = {};
    let home = GLib.get_home_dir();
    let userData = GLib.get_user_data_dir();
    let searchDirs = [];

    if (themeName) {
        searchDirs.push(GLib.build_filenamev([home, ".themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev([userData, "themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev(["/usr/share/themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev(["/usr/local/share/themes", themeName, "gtk-3.0"]));
    }

    for (let dir of searchDirs) {
        let mainCssPath = GLib.build_filenamev([dir, "gtk.css"]);
        let css = _readTextFile(mainCssPath);
        if (!css) continue;

        // Follow local relative @import statements (1 level deep, skip resource:// URIs)
        let importRegex = /@import\\s+(?:url\\()?["']([^"')]+)["']\\)?\\s*;/g;
        let imp;
        while ((imp = importRegex.exec(css)) !== null) {
            let target = imp[1];
            if (target.indexOf("://") !== -1) continue;
            let importedPath = GLib.build_filenamev([dir, target]);
            let importedCss = _readTextFile(importedPath);
            if (importedCss) {
                _extractGtk3Defines(importedCss, defs);
            }
        }

        _extractGtk3Defines(css, defs);

        // If user set gtk-application-prefer-dark-theme=1 on a dual theme, merge gtk-dark.css
        if (result.preferDark === true) {
            let darkCss = _readTextFile(GLib.build_filenamev([dir, "gtk-dark.css"]));
            if (darkCss) {
                _extractGtk3Defines(darkCss, defs);
            }
        }
        break;
    }

    // Apply user's custom ~/.config/gtk-3.0/gtk.css overrides on top
    let userOverrideCss = _readTextFile(GLib.build_filenamev([GLib.get_user_config_dir(), "gtk-3.0", "gtk.css"]));
    if (userOverrideCss) {
        _extractGtk3Defines(userOverrideCss, defs);
    }

    const pickColor = (keys) => {
        for (let k of keys) {
            if (defs[k]) {
                let rgb = _parseCssColor(defs[k], defs, 0);
                if (rgb) return rgb;
            }
        }
        return null;
    };

    result.bgRgb = pickColor(["theme_bg_color", "bg_color", "theme_base_color", "window_bg_color"]);
    result.fgRgb = pickColor(["theme_fg_color", "fg_color", "theme_text_color", "window_fg_color"]);
    result.borderRgb = pickColor(["borders", "unfocused_borders", "border_color"]);
    result.accentRgb = pickColor([
        "theme_selected_bg_color",
        "selected_bg_color",
        "theme_accent_color",
        "accent_bg_color",
        "accent_color"
    ]);
    result.accentFgRgb = pickColor([
        "theme_selected_fg_color",
        "selected_fg_color",
        "accent_fg_color"
    ]);

    return result;
}

const LatchedWidthBin = GObject.registerClass(
{ GTypeName: 'LatchedWidthBin_${gtypeSuffix}' },
class LatchedWidthBin extends St.Bin {
    _init(params) {
        super._init(params);
        this._latchedWidth = 0;
    }

    resetLatch() {
        this._latchedWidth = 0;
        this.updateLatch();
    }

    updateLatch() {
        let label = this.get_child();
        if (!label)
            return;

        let [, natWidth] = label.get_preferred_width(-1);
        if (natWidth <= 0)
            return;

        let avgChar = natWidth / Math.max(1, label.get_text().length);

        if (natWidth > this._latchedWidth ||
            natWidth < this._latchedWidth - 2 * avgChar) {
            this._latchedWidth = natWidth;
            this.queue_relayout();
        }
    }

    vfunc_get_preferred_width(forHeight) {
        let [min, nat] = super.vfunc_get_preferred_width(forHeight);
        return [Math.max(min, this._latchedWidth), Math.max(nat, this._latchedWidth)];
    }
});

class CinnamonCalendarApplet extends Applet.Applet {
    constructor(orientation, panel_height, instance_id) {
        super(orientation, panel_height, instance_id);

        this.setAllowedLayout(Applet.AllowedLayout.BOTH);

        try {
            this.menuManager = new PopupMenu.PopupMenuManager(this);
            this.orientation = orientation;
            this._themeSignalHandles = [];
            this._themeIdleId = 0;

            // Theme & palette caches (prevents redundant St restyling & lag on every popup open)
            this._gtk3Cache = null;
            this._appliedMenuClass = null;
            this._appliedOuterClass = null;
            this._appliedRootClass = null;
            this._appliedMainClass = null;
            this._appliedPaletteKey = null;
            this._appliedSurfaceStyle = null;
            this._initialStageProbeDone = false;

            // Kombiniertes Panel-Layout: Wetter (links/rechts vom Datum) + Uhr/Datum
            this._weatherPanelBox = new St.BoxLayout({
                style_class: 'custom-cal-panel-weather',
                vertical: false,
                visible: false
            });
            this._weatherPanelIcon = new St.Icon({
                icon_name: 'weather-few-clouds-symbolic',
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 18,
                y_align: Clutter.ActorAlign.CENTER
            });
            this._weatherPanelLabel = new St.Label({
                reactive: true,
                track_hover: true,
                style_class: 'applet-label',
                y_align: Clutter.ActorAlign.CENTER,
                text: ''
            });
            this._weatherPanelLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
            this._weatherPanelBox.add_actor(this._weatherPanelIcon);
            this._weatherPanelBox.add_actor(this._weatherPanelLabel);

            this._weatherPanelSep = new St.Label({
                style_class: 'applet-label custom-cal-panel-sep',
                text: '|',
                y_align: Clutter.ActorAlign.CENTER,
                visible: false
            });

            this._clockLabel = new St.Label({
                reactive: true,
                track_hover: true,
                style_class: 'applet-label'
            });
            this._clockLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;

            this._labelBin = new LatchedWidthBin();
            this._labelBin.set_child(this._clockLabel);

            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.set_label_actor(this._clockLabel);

            this._initContextMenu();

            this.settings = new Settings.AppletSettings(this, "${safeUuid}", this.instance_id);
            // Primary: GTK3 (org.cinnamon.desktop.interface -> gtk-theme) & Cinnamon Desktop Theme
            this.desktop_settings = new Gio.Settings({ schema_id: "org.cinnamon.desktop.interface" });
            this._cinnamon_theme_settings = _tryLoadSchema("org.cinnamon.theme");
            // Compatibility fallback ONLY (GTK4 / XDG portal)
            this._portal_settings = _tryLoadSchema("org.x.apps.portal");
            this._gnome_interface_settings = _tryLoadSchema("org.gnome.desktop.interface");

            this.clock = new CinnamonDesktop.WallClock();
            this.clock_notify_id = 0;
            this.theme_set_id = 0;
            this.panel_edit_mode_id = 0;

            // EventsManager
            this.events_manager = new EventView.EventsManager(this.settings, this.desktop_settings);
            this.events_manager.connect("events-manager-ready", this._events_manager_ready.bind(this));
            this.events_manager.connect("has-calendars-changed", this._has_calendars_changed.bind(this));

            // WeatherManager & WeatherView (Variante A Banner / Variante B 3. Spalte / Variante C Terminliste)
            this._weatherManager = new Weather.WeatherManager({
                enabled: ${safeWeatherEnabled ? "true" : "false"},
                provider: "${safeWeatherProvider}",
                autoLocation: ${safeWeatherAutoLoc ? "true" : "false"},
                location: ${safeWeatherLocationJson},
                tempUnit: "${safeWeatherTempUnit}",
                windUnit: "${safeWeatherWindUnit}",
                refreshMinutes: ${safeWeatherRefresh}
            });
            this._weatherView = new Weather.WeatherView(this._weatherManager);
            this._weatherManager.connect("weather-updated", Lang.bind(this, this._onWeatherUpdated));
            this._weatherManager.connect("loading-changed", Lang.bind(this, (mgr, loading) => {
                if (this._weatherView) {
                    this._weatherView.render(mgr.getSnapshot(), loading);
                }
            }));
            this._weatherView.connect("select-date", Lang.bind(this, (view, dateKey) => {
                let parts = String(dateKey || "").split("-");
                if (parts.length === 3 && this._calendar) {
                    let y = parseInt(parts[0], 10);
                    let m = parseInt(parts[1], 10);
                    let d = parseInt(parts[2], 10);
                    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
                        this._calendar.setDate(new Date(y, m - 1, d), false);
                    }
                }
            }));

            this._outerBox = new St.BoxLayout({
                style_class: 'custom-cal-outer-box',
                vertical: false
            });
            this.menu.addActor(this._outerBox);

            this._rootBox = new St.BoxLayout({
                style_class: 'custom-cal-root-box',
                vertical: true
            });
            this._outerBox.add_actor(this._rootBox);

            this._radarDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider',
                y_expand: true,
                visible: false
            });
            this._radarExpanded = false;
            this._radarView = new Weather.WeatherRadarView();
            this._radarView.connect("toggle-requested", Lang.bind(this, (view, wantExpanded) => {
                this._setRadarExpanded(wantExpanded);
            }));
            this._outerBox.add_actor(this._radarDivider);
            this._outerBox.add_actor(this._radarView.actor);

            this._weatherDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider-horizontal',
                x_expand: true,
                visible: false
            });

            this._mainBox = new St.BoxLayout({
                style_class: 'custom-cal-main-box',
                vertical: false
            });
            this._rootBox.add_actor(this._weatherView.actor);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._mainBox);

            // Hidden 0x0 Cinnamon theme probe as fallback if GTK3 CSS doesn't declare an accent color
            this._accentProbe = new St.Button({
                style_class: 'calendar-day-base calendar-day calendar-today',
                reactive: false,
                width: 0,
                height: 0,
                opacity: 0
            });
            this._mainBox.add_actor(this._accentProbe);

            // Linke Spalte: EventList + eingeklappte Terminleisten-Schaltfläche (wenn Wetterradar offen)
            this.event_list = this.events_manager.get_event_list();
            this.event_list.connect("launched-calendar", Lang.bind(this, () => {
                if (this.menu && this.menu.isOpen) {
                    this.menu.close(true);
                }
            }));
            this.event_list.connect("start-pass-events", Lang.bind(this.menu, () => {
                this.menu.passEvents = true;
            }));
            this.event_list.connect("stop-pass-events", Lang.bind(this.menu, () => {
                this.menu.passEvents = false;
            }));
            this._mainBox.add_actor(this.event_list.actor);

            this._eventsCollapsedRail = this._buildEventsCollapsedRail();
            this._mainBox.add_actor(this._eventsCollapsedRail);

            // Echte 1px Trennlinie zwischen linker Terminliste und rechtem Monatskalender
            this._paneDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider',
                y_expand: true,
                visible: false
            });
            this._mainBox.add_actor(this._paneDivider);

            // Rechte Spalte: Heute-Header + Monatskalender
            this._calBox = new St.BoxLayout({
                style_class: 'custom-cal-grid-pane',
                vertical: true
            });

            this.go_home_button = new St.BoxLayout({
                style_class: "custom-cal-home-button",
                x_expand: true,
                reactive: true,
                vertical: false
            });
            this.go_home_button.connect("enter-event", Lang.bind(this, (actor) => {
                if (this.go_home_button.reactive) {
                    actor.add_style_pseudo_class("hover");
                }
            }));
            this.go_home_button.connect("leave-event", Lang.bind(this, (actor) => {
                actor.remove_style_pseudo_class("hover");
            }));
            this.go_home_button.connect("button-press-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() == Clutter.BUTTON_PRIMARY) {
                    return Clutter.EVENT_STOP;
                }
            }));
            this.go_home_button.connect("button-release-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() == Clutter.BUTTON_PRIMARY && this.go_home_button.reactive) {
                    actor.remove_style_pseudo_class("hover");
                    this._resetCalendar();
                    return Clutter.EVENT_STOP;
                }
            }));

            let todayTextCol = new St.BoxLayout({
                vertical: true,
                x_expand: true
            });

            this._day = new St.Label({
                style_class: "custom-cal-today-weekday"
            });
            todayTextCol.add_actor(this._day);

            this._date = new St.Label({
                style_class: "custom-cal-today-date"
            });
            todayTextCol.add_actor(this._date);

            this._jumpTodayLabel = new St.Label({
                style_class: "custom-cal-jump-today",
                text: "${jumpTodayText}",
                y_align: Clutter.ActorAlign.CENTER,
                visible: false
            });

            this.go_home_button.add_actor(todayTextCol);
            this.go_home_button.add_actor(this._jumpTodayLabel);
            this._calBox.add_actor(this.go_home_button);

            this._calendar = new Calendar.Calendar(this.settings, this.events_manager);
            this._calendar.connect("selected-date-changed", Lang.bind(this, this._updateClockAndDate));
            this._calBox.add_actor(this._calendar.actor);
            this._mainBox.add_actor(this._calBox);

            this._panelAdded = false;
            this._isStackedLayout = false;

            this._safeBindSetting("theme-mode", "theme_mode", this._onThemeConfigChanged, "auto");
            this._safeBindSetting("keep-open", "keep_open", this._applyKeepOpenMode, ${settings.keepOpen !== false ? "true" : "false"});
            this._safeBindSetting("layout-preset", "layout_preset", this._applyLayoutPreset, "${settings.layoutPreset || "calendar-left"}");
            this._safeBindSetting("events-column-width", "events_column_width", this._applyColumnWidths, ${Math.max(240, Math.min(650, Math.round(settings.eventsColumnWidth || 500)))});
            this._safeBindSetting("calendar-column-width", "calendar_column_width", this._applyColumnWidths, ${Math.max(280, Math.min(560, Math.round(settings.calendarColumnWidth || 400)))});
            this._safeBindSetting("weather-enabled", "weather_enabled", this._onWeatherConfigChanged, ${safeWeatherEnabled ? "true" : "false"});
            this._safeBindSetting("weather-provider", "weather_provider", this._onWeatherConfigChanged, "${safeWeatherProvider}");
            this._safeBindSetting("weather-auto-location", "weather_auto_location", this._onWeatherConfigChanged, ${safeWeatherAutoLoc ? "true" : "false"});
            this._safeBindSetting("weather-location", "weather_location", this._onWeatherConfigChanged, ${safeWeatherLocationJson});
            this._safeBindSetting("weather-show-in-panel", "weather_show_in_panel", this._onWeatherDisplayChanged, ${safeWeatherShowInPanel ? "true" : "false"});
            this._safeBindSetting("weather-panel-position", "weather_panel_position", this._onWeatherDisplayChanged, "${safeWeatherPanelPos}");
            this._safeBindSetting("weather-show-condition-in-panel", "weather_show_condition_in_panel", this._onWeatherDisplayChanged, ${safeWeatherShowCondPanel ? "true" : "false"});
            this._safeBindSetting("weather-popup-mode", "weather_popup_mode", this._onWeatherDisplayChanged, "${safeWeatherPopupMode}");
            this._safeBindSetting("weather-column-width", "weather_column_width", this._applyColumnWidths, ${safeWeatherColWidth});
            this._safeBindSetting("weather-show-daily-in-events", "weather_show_daily_in_events", this._onWeatherDisplayChanged, ${safeWeatherShowDailyInEvents ? "true" : "false"});
            this._safeBindSetting("weather-temp-unit", "weather_temp_unit", this._onWeatherConfigChanged, "${safeWeatherTempUnit}");
            this._safeBindSetting("weather-wind-unit", "weather_wind_unit", this._onWeatherConfigChanged, "${safeWeatherWindUnit}");
            this._safeBindSetting("weather-refresh-interval", "weather_refresh_interval", this._onWeatherConfigChanged, ${safeWeatherRefresh});
            this.settings.bind("show-events", "show_events", this._onSettingsChanged);
            this.settings.bind("use-custom-format", "use_custom_format", this._onSettingsChanged);
            this.settings.bind("custom-format", "custom_format", this._onSettingsChanged);
            this.settings.bind("custom-tooltip-format", "custom_tooltip_format", this._onSettingsChanged);
            this.settings.bind("keyOpen", "keyOpen", this._setKeybinding);
            this._setKeybinding();

            this._applyPanelWeatherLayout();
            this._applyWeatherPopupLayout();
            this._applyLayoutPreset();

            this.desktop_settings.connect("changed::clock-use-24h", Lang.bind(this, function () {
                this._onSettingsChanged();
            }));
            this.desktop_settings.connect("changed::clock-show-seconds", Lang.bind(this, function () {
                this._onSettingsChanged();
            }));

            this._connectThemeWatchers();
            this._applyThemeMode();

            this._loginManager = LoginManager ? LoginManager.getLoginManager() : null;
            if (this._loginManager) {
                this._loginManager.connect('prepare-for-sleep', (aboutToSuspend) => {
                    if (!aboutToSuspend)
                        this._updateClockAndDate();
                });
            }

            this._is_entered = false;
            this.actor.connect('enter-event', Lang.bind(this, function () {
                this._is_entered = true;
                this._updateFormatString();
            }));
            this.actor.connect('leave-event', Lang.bind(this, function () {
                this._is_entered = false;
                this._updateFormatString();
            }));
        }
        catch (e) {
            global.logError(e);
        }
    }

    _safeBindSetting(key, prop, callback, fallbackValue) {
        this[prop] = fallbackValue;
        try {
            this.settings.bind(key, prop, callback);
        } catch (e) {
            global.logWarning("${safeUuid}: optional setting '" + key + "' fallback used: " + e);
        }
    }

    _connectThemeWatchers() {
        const bindWatcher = (gsettings, signal) => {
            if (!gsettings) return;
            try {
                let id = gsettings.connect(signal, () => this._onThemeConfigChanged());
                this._themeSignalHandles.push([gsettings, id]);
            } catch (e) {}
        };

        // Primary: GTK3 theme & Cinnamon desktop theme
        bindWatcher(this.desktop_settings, "changed::gtk-theme");
        bindWatcher(this._cinnamon_theme_settings, "changed::name");
        // Compatibility fallback only (GTK4)
        bindWatcher(this._portal_settings, "changed::color-scheme");
        bindWatcher(this._gnome_interface_settings, "changed::color-scheme");
    }

    _onThemeConfigChanged() {
        this._gtk3Cache = null;
        this._initialStageProbeDone = false;
        this._applyThemeMode();
    }

    _getGtk3ThemeName() {
        try {
            return this.desktop_settings.get_string("gtk-theme") || "";
        } catch (e) {
            return "";
        }
    }

    _getCinnamonThemeName() {
        try {
            if (this._cinnamon_theme_settings &&
                this._cinnamon_theme_settings.settings_schema &&
                this._cinnamon_theme_settings.settings_schema.has_key("name")) {
                return this._cinnamon_theme_settings.get_string("name") || "";
            }
        } catch (e) {}
        return "";
    }

    _getGtk3Colors() {
        let gtk3Name = this._getGtk3ThemeName();
        if (!this._gtk3Cache || this._gtk3Cache.themeName !== gtk3Name) {
            this._gtk3Cache = _loadGtk3ThemeColors(gtk3Name);
        }
        return this._gtk3Cache;
    }

    _detectSystemDarkTheme() {
        // 1. Real Cinnamon popup surface luminance (guarantees text always contrasts with the actual popup background)
        let surfaceCandidates = [];
        try {
            if (this.menu && this.menu._boxPointer && this.menu._boxPointer.bin) {
                surfaceCandidates.push(this.menu._boxPointer.bin);
            }
            if (this.menu && this.menu.box) {
                surfaceCandidates.push(this.menu.box);
            }
            if (this.menu && this.menu.actor) {
                surfaceCandidates.push(this.menu.actor);
            }
        } catch (e) {}

        for (let actor of surfaceCandidates) {
            try {
                if (actor && actor.get_stage()) {
                    let bg = actor.get_theme_node().get_background_color();
                    if (bg && bg.alpha > 80) {
                        return _luminance(bg.red, bg.green, bg.blue) < 0.45;
                    }
                }
            } catch (e) {}
        }

        // 2. Primary: GTK3 theme (gtk-3.0/gtk.css background luminance, gtk-theme name, gtk-3.0/settings.ini)
        let gtk3 = this._getGtk3Colors();
        if (gtk3.bgRgb) {
            return _luminance(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) < 0.45;
        }
        if (/dark/i.test(gtk3.themeName)) {
            return true;
        }
        if (gtk3.preferDark === true) {
            return true;
        }

        // 3. Cinnamon Desktop theme name (org.cinnamon.theme)
        let cinnamonName = this._getCinnamonThemeName();
        if (cinnamonName) {
            if (/dark/i.test(cinnamonName)) return true;
            if (/light/i.test(cinnamonName)) return false;
        }

        // 4. Last-resort compatibility fallback ONLY (GTK4 / XDG portal color-scheme)
        try {
            if (this._portal_settings &&
                this._portal_settings.settings_schema &&
                this._portal_settings.settings_schema.has_key("color-scheme")) {
                let scheme = this._portal_settings.get_string("color-scheme");
                if (scheme === "prefer-dark") return true;
                if (scheme === "prefer-light") return false;
            }
        } catch (e) {}

        try {
            if (this._gnome_interface_settings &&
                this._gnome_interface_settings.settings_schema &&
                this._gnome_interface_settings.settings_schema.has_key("color-scheme")) {
                let scheme = this._gnome_interface_settings.get_string("color-scheme");
                if (scheme === "prefer-dark") return true;
                if (scheme === "prefer-light") return false;
            }
        } catch (e) {}

        return false;
    }

    _detectSystemAccentRgb() {
        // 1. Primary: Active GTK3 theme (gtk-3.0/gtk.css -> theme_selected_bg_color / selected_bg_color)
        let gtk3 = this._getGtk3Colors();
        if (gtk3.accentRgb) {
            return { rgb: gtk3.accentRgb, fgRgb: gtk3.accentFgRgb };
        }

        // 2. Secondary: Cinnamon theme's native .calendar-today background color
        try {
            if (this._accentProbe && this._accentProbe.get_stage()) {
                let node = this._accentProbe.get_theme_node();
                let bg = node.get_background_color();
                if (bg && bg.alpha > 120) {
                    return { rgb: [bg.red, bg.green, bg.blue], fgRgb: null };
                }
            }
        } catch (e) {}

        // 3. Fallback: Mint-Y / Mint-L accent suffix from GTK3 theme name first, then Cinnamon theme name
        let names = (this._getGtk3ThemeName() + " " + this._getCinnamonThemeName()).toLowerCase();
        for (let key in MINT_ACCENTS) {
            if (names.indexOf(key) !== -1) {
                return { rgb: MINT_ACCENTS[key], fgRgb: null };
            }
        }

        return { rgb: MINT_ACCENTS.green, fgRgb: null };
    }

    _detectSystemButtonRadius() {
        try {
            if (this._accentProbe && this._accentProbe.get_stage()) {
                let r = this._accentProbe.get_theme_node().get_border_radius(0);
                if (typeof r === "number" && !isNaN(r) && r >= 0) {
                    return Math.min(4, Math.round(r)) + "px";
                }
            }
        } catch (e) {}
        return "2px";
    }

    _buildThemePalette(isDark) {
        let detected = this._detectSystemAccentRgb();
        let [r, g, b] = detected.rgb;
        let accentLum = _luminance(r, g, b);
        let accentText = detected.fgRgb
            ? _rgbCss(detected.fgRgb[0], detected.fgRgb[1], detected.fgRgb[2])
            : (accentLum > 0.56 ? "#111315" : "#FFFFFF");

        let textR = isDark ? Math.min(255, Math.round(r + (255 - r) * 0.32)) : Math.max(0, Math.round(r * 0.78));
        let textG = isDark ? Math.min(255, Math.round(g + (255 - g) * 0.32)) : Math.max(0, Math.round(g * 0.78));
        let textB = isDark ? Math.min(255, Math.round(b + (255 - b) * 0.32)) : Math.max(0, Math.round(b * 0.78));

        return {
            isDark: isDark,
            accentSolid: _rgbCss(r, g, b),
            accentSoftBg: _rgbaCss(r, g, b, isDark ? 0.22 : 0.15),
            accentTextOnSolid: accentText,
            accentReadableText: _rgbCss(textR, textG, textB),
            buttonRadius: this._detectSystemButtonRadius()
        };
    }

    _scheduleInitialStageProbe() {
        if (this._initialStageProbeDone || this._themeIdleId > 0) {
            return;
        }
        this._themeIdleId = Mainloop.idle_add(() => {
            this._themeIdleId = 0;
            this._initialStageProbeDone = true;
            this._applyThemeMode();
            return GLib.SOURCE_REMOVE;
        });
    }

    _applyThemeMode() {
        let mode = this.theme_mode || "auto";
        let isDark = mode === "dark" ? true : mode === "light" ? false : this._detectSystemDarkTheme();
        let paletteClass = isDark ? "custom-cal-dark" : "custom-cal-light";

        let menuClass = mode === "auto"
            ? "custom-cal-popup custom-cal-system"
            : ("custom-cal-popup " + paletteClass);
        let outerClass = "custom-cal-outer-box " + paletteClass;
        let rootClass = "custom-cal-root-box " + paletteClass;
        let mainClass = "custom-cal-main-box " + paletteClass + (this._isStackedLayout ? " custom-cal-stacked" : "");

        // Only mutate St style classes when they actually changed (avoids full CSS restyle lag on open)
        if (this._appliedMenuClass !== menuClass) {
            this._appliedMenuClass = menuClass;
            this.menu.setCustomStyleClass(menuClass);
        }
        if (this._outerBox && this._appliedOuterClass !== outerClass) {
            this._appliedOuterClass = outerClass;
            this._outerBox.set_style_class_name(outerClass);
        }
        if (this._rootBox && this._appliedRootClass !== rootClass) {
            this._appliedRootClass = rootClass;
            this._rootBox.set_style_class_name(rootClass);
        }
        if (this._mainBox && this._appliedMainClass !== mainClass) {
            this._appliedMainClass = mainClass;
            this._mainBox.set_style_class_name(mainClass);
        }

        let palette = this._buildThemePalette(isDark);
        let gtk3 = this._getGtk3Colors();

        // Use exact GTK3 theme surface color when matching dark/light polarity (never rounded 12px!)
        let surfaceInlineStyle = "";
        if (mode !== "auto" && gtk3.bgRgb) {
            let gtk3IsDark = _luminance(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) < 0.45;
            if (gtk3IsDark === isDark) {
                surfaceInlineStyle = "background-color: " + _rgbCss(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) + ";";
                if (gtk3.borderRgb) {
                    surfaceInlineStyle += " border: 1px solid " + _rgbCss(gtk3.borderRgb[0], gtk3.borderRgb[1], gtk3.borderRgb[2]) + ";";
                }
            }
        }
        if (this.menu && this.menu.actor && this._appliedSurfaceStyle !== surfaceInlineStyle) {
            this._appliedSurfaceStyle = surfaceInlineStyle;
            this.menu.actor.set_style(surfaceInlineStyle);
        }

        let paletteKey = [
            palette.isDark ? "1" : "0",
            palette.accentSolid,
            palette.accentSoftBg,
            palette.accentTextOnSolid,
            palette.accentReadableText,
            palette.buttonRadius
        ].join("|");

        if (this._appliedPaletteKey !== paletteKey) {
            this._appliedPaletteKey = paletteKey;
            if (this._jumpTodayLabel) {
                this._jumpTodayLabel.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._eventsRailChevron) {
                this._eventsRailChevron.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._eventsRailIcon) {
                this._eventsRailIcon.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._calendar && typeof this._calendar.setThemePalette === "function") {
                this._calendar.setThemePalette(palette);
            }
            if (this.event_list && typeof this.event_list.setThemePalette === "function") {
                this.event_list.setThemePalette(palette);
            }
            if (this._weatherView && typeof this._weatherView.setThemePalette === "function") {
                this._weatherView.setThemePalette(palette);
            }
            if (this._radarView && typeof this._radarView.setThemePalette === "function") {
                this._radarView.setThemePalette(palette);
            }
        }
    }

    _buildEventsCollapsedRail() {
        let rail = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail",
            vertical: true,
            y_expand: true,
            visible: false
        });
        let inner = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail-inner",
            vertical: true,
            x_expand: true,
            y_expand: true,
            reactive: true,
            track_hover: true
        });
        inner.connect("button-press-event", (actor, event) => {
            if (event.get_button() === Clutter.BUTTON_PRIMARY) return Clutter.EVENT_STOP;
            return Clutter.EVENT_PROPAGATE;
        });
        inner.connect("button-release-event", Lang.bind(this, (actor, event) => {
            if (event.get_button() === Clutter.BUTTON_PRIMARY) {
                this._setRadarExpanded(false);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        }));
        this._eventsRailStack = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail-stack",
            vertical: true
        });
        this._eventsRailChevron = new St.Label({
            style_class: "custom-cal-collapsed-rail-chevron",
            text: "›"
        });
        this._eventsRailStack.add(this._eventsRailChevron, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        this._eventsRailIcon = new St.Icon({
            icon_name: "x-office-calendar-symbolic",
            icon_type: St.IconType.SYMBOLIC,
            icon_size: 16
        });
        this._eventsRailStack.add(this._eventsRailIcon, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        this._eventsRailLabel = new St.Label({
            style_class: "custom-cal-collapsed-rail-label",
            text: ${settings.locale === "en-US" ? '"E\\nV\\nE\\nN\\nT\\nS"' : '"T\\nE\\nR\\nM\\nI\\nN\\nE"'}
        });
        this._eventsRailStack.add(this._eventsRailLabel, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        inner.add(this._eventsRailStack, {
            expand: true,
            x_fill: false,
            y_fill: false,
            x_align: St.Align.MIDDLE,
            y_align: St.Align.MIDDLE
        });
        rail.add(inner, { expand: true, x_fill: true, y_fill: true });
        return rail;
    }

    _setRadarExpanded(expanded) {
        let next = !!expanded && (this.weather_enabled !== false);
        if (this._radarExpanded === next) return;
        this._radarExpanded = next;
        if (this._radarView) {
            this._radarView.setExpanded(next);
        }
        this._syncEventsPaneVisibility();
    }

    _applyLayoutPreset() {
        if (!this._mainBox || !this.event_list || !this._calBox || !this._paneDivider) return;
        let preset = this.layout_preset || "${settings.layoutPreset || "calendar-left"}";
        let isVertical = (preset === "events-bottom" || preset === "events-top");

        this._isStackedLayout = isVertical;
        this._mainBox.vertical = isVertical;

        if (isVertical) {
            this._paneDivider.set_style_class_name("custom-cal-pane-divider-horizontal");
            this._paneDivider.x_expand = true;
            this._paneDivider.y_expand = false;
        } else {
            this._paneDivider.set_style_class_name("custom-cal-pane-divider");
            this._paneDivider.x_expand = false;
            this._paneDivider.y_expand = true;
        }

        let actors = [this.event_list.actor, this._eventsCollapsedRail, this._paneDivider, this._calBox];
        for (let actor of actors) {
            if (actor && actor.get_parent() === this._mainBox) {
                this._mainBox.remove_actor(actor);
            }
        }

        if (this._eventsCollapsedRail) {
            this._eventsCollapsedRail.set_style_class_name(
                isVertical ? "custom-cal-collapsed-rail-horizontal" : "custom-cal-collapsed-rail"
            );
            this._eventsCollapsedRail.y_expand = !isVertical;
            this._eventsCollapsedRail.x_expand = isVertical;
            if (this._eventsRailStack) {
                this._eventsRailStack.vertical = !isVertical;
            }
            if (this._eventsRailLabel) {
                this._eventsRailLabel.set_text(
                    isVertical
                        ? ${settings.locale === "en-US" ? '"Events"' : '"Terminliste"'}
                        : ${settings.locale === "en-US" ? '"E\\nV\\nE\\nN\\nT\\nS"' : '"T\\nE\\nR\\nM\\nI\\nN\\nE"'}
                );
            }
        }

        if (preset === "calendar-left" || preset === "events-bottom") {
            this._mainBox.add_actor(this._calBox);
            this._mainBox.add_actor(this._paneDivider);
            this._mainBox.add_actor(this.event_list.actor);
            if (this._eventsCollapsedRail) this._mainBox.add_actor(this._eventsCollapsedRail);
        } else {
            this._mainBox.add_actor(this.event_list.actor);
            if (this._eventsCollapsedRail) this._mainBox.add_actor(this._eventsCollapsedRail);
            this._mainBox.add_actor(this._paneDivider);
            this._mainBox.add_actor(this._calBox);
        }

        this._applyThemeMode();
        this._syncEventsPaneVisibility();
    }

    _onWeatherConfigChanged() {
        if (!this._weatherManager) return;
        this._weatherManager.configure({
            enabled: this.weather_enabled !== false,
            provider: this.weather_provider || "brightsky",
            autoLocation: !!this.weather_auto_location,
            location: this.weather_location || "Hennickendorf",
            tempUnit: this.weather_temp_unit || "celsius",
            windUnit: this.weather_wind_unit || "kmh",
            refreshMinutes: parseInt(this.weather_refresh_interval, 10) || 20
        });
        this._onWeatherDisplayChanged();
    }

    _onWeatherDisplayChanged() {
        this._applyPanelWeatherLayout();
        this._updatePanelWeather();
        this._applyWeatherPopupLayout();
        this._syncEventsPaneVisibility();
        this._syncSelectedDayWeather();
        this._updateClockAndDate();
    }

    _onWeatherUpdated(mgr, snapshot) {
        if (this._weatherView) {
            this._weatherView.render(snapshot, mgr.isLoading());
        }
        if (this._radarView && snapshot) {
            this._radarView.setLocation(snapshot.latitude, snapshot.longitude, snapshot.locationName);
        }
        this._updatePanelWeather();
        this._syncSelectedDayWeather();
        this._updateClockAndDate();
    }

    _applyPanelWeatherLayout() {
        if (!this.actor || !this._weatherPanelBox || !this._weatherPanelSep || !this._labelBin) return;
        let isVertical = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);
        let pos = (this.weather_panel_position === "right") ? "right" : "left";

        this._weatherPanelBox.vertical = isVertical;
        let children = [this._weatherPanelBox, this._weatherPanelSep, this._labelBin];
        for (let child of children) {
            if (child.get_parent() === this.actor) {
                this.actor.remove_actor(child);
            }
        }

        if (pos === "right") {
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
        } else {
            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
        }
    }

    _updatePanelWeather() {
        if (!this._weatherPanelBox || !this._weatherPanelSep || !this._weatherManager) return;
        let show = (this.weather_enabled !== false) && (this.weather_show_in_panel !== false);
        let snapshot = this._weatherManager.getSnapshot();
        if (!show || !snapshot || !snapshot.current) {
            this._weatherPanelBox.visible = false;
            this._weatherPanelSep.visible = false;
            return;
        }
        let isVertical = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);
        this._weatherManager.applyIcon(
            this._weatherPanelIcon,
            snapshot.current.iconKey,
            snapshot.current.iconName || "weather-few-clouds-symbolic"
        );
        this._weatherPanelLabel.set_text(
            this._weatherManager.formatPanelText(!!this.weather_show_condition_in_panel, isVertical)
        );
        this._weatherPanelBox.visible = true;
        this._weatherPanelSep.visible = !isVertical;
    }

    _applyWeatherPopupLayout() {
        if (!this._rootBox || !this._weatherView || !this._weatherDivider || !this._mainBox) return;
        let enabled = (this.weather_enabled !== false);
        let mode = this.weather_popup_mode || "${safeWeatherPopupMode}";
        let showPane = enabled && mode !== "hidden";

        if (this._radarView && this._radarDivider) {
            if (!enabled) {
                this._radarExpanded = false;
                this._radarView.setExpanded(false);
            }
            this._radarView.actor.visible = enabled;
            this._radarDivider.visible = enabled;
        }

        let actors = [this._weatherView.actor, this._weatherDivider, this._mainBox];
        for (let a of actors) {
            if (a && a.get_parent() === this._rootBox) {
                this._rootBox.remove_actor(a);
            }
        }

        if (!showPane) {
            this._rootBox.vertical = true;
            this._weatherView.actor.visible = false;
            this._weatherDivider.visible = false;
            this._rootBox.add_actor(this._mainBox);
            return;
        }

        let isColumn = (mode === "column-left" || mode === "column-right");
        this._rootBox.vertical = !isColumn;
        this._weatherView.setMode(isColumn ? "column" : "banner");
        this._weatherView.actor.visible = true;
        this._weatherDivider.visible = true;

        if (isColumn) {
            this._weatherDivider.set_style_class_name("custom-cal-pane-divider");
            this._weatherDivider.x_expand = false;
            this._weatherDivider.y_expand = true;
        } else {
            this._weatherDivider.set_style_class_name("custom-cal-pane-divider-horizontal");
            this._weatherDivider.x_expand = true;
            this._weatherDivider.y_expand = false;
        }

        if (mode === "banner-bottom" || mode === "column-right") {
            this._rootBox.add_actor(this._mainBox);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._weatherView.actor);
        } else {
            this._rootBox.add_actor(this._weatherView.actor);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._mainBox);
        }

        this._weatherView.render(this._weatherManager.getSnapshot(), this._weatherManager.isLoading());
    }

    _syncSelectedDayWeather() {
        if (!this._calendar) return;
        let selDate = this._calendar.getSelectedDate();
        if (!selDate) return;
        let dateKey = selDate.getFullYear() + "-" +
            String(selDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(selDate.getDate()).padStart(2, "0");

        if (this._weatherView && typeof this._weatherView.setSelectedDateKey === "function") {
            this._weatherView.setSelectedDateKey(dateKey);
        }

        if (this.event_list && typeof this.event_list.set_day_weather === "function") {
            if (this.weather_enabled !== false && this.weather_show_daily_in_events !== false && this._weatherManager) {
                let dayW = this._weatherManager.getDailyForDate(selDate);
                this.event_list.set_day_weather(dayW, this._weatherManager);
            } else {
                this.event_list.set_day_weather(null, this._weatherManager);
            }
        }
    }

    _applyColumnWidths() {
        let evWidth = parseInt(this.events_column_width, 10);
        if (!Number.isFinite(evWidth)) evWidth = ${Math.max(240, Math.min(650, Math.round(settings.eventsColumnWidth || 500)))};
        evWidth = Math.max(240, Math.min(650, evWidth));

        let calWidth = parseInt(this.calendar_column_width, 10);
        if (!Number.isFinite(calWidth)) calWidth = ${Math.max(280, Math.min(560, Math.round(settings.calendarColumnWidth || 400)))};
        calWidth = Math.max(280, Math.min(560, calWidth));

        let weatherColWidth = parseInt(this.weather_column_width, 10);
        if (!Number.isFinite(weatherColWidth)) weatherColWidth = ${safeWeatherColWidth};
        weatherColWidth = Math.max(240, Math.min(460, weatherColWidth));

        if (this._isStackedLayout) {
            let stackedWidth = Math.max(evWidth, calWidth);
            if (this.event_list && this.event_list.actor) {
                this.event_list.actor.set_width(stackedWidth);
            }
            if (this._eventsCollapsedRail) {
                this._eventsCollapsedRail.set_width(stackedWidth);
            }
            if (this._calBox) {
                this._calBox.set_width(stackedWidth);
            }
            if (this._calendar && typeof this._calendar.setColumnWidth === "function") {
                this._calendar.setColumnWidth(stackedWidth);
            }
        } else {
            if (this.event_list && this.event_list.actor) {
                this.event_list.actor.set_width(evWidth);
            }
            if (this._eventsCollapsedRail) {
                this._eventsCollapsedRail.set_width(36);
            }
            if (this._calBox) {
                this._calBox.set_width(calWidth);
            }
            if (this._calendar && typeof this._calendar.setColumnWidth === "function") {
                this._calendar.setColumnWidth(calWidth);
            }
        }

        if (this._radarView) {
            let radarExpandedW = Math.max(360, Math.min(540, this.events_manager.is_active() ? evWidth : 460));
            this._radarView.setExpandedWidth(radarExpandedW);
        }

        if (this._weatherView && this._weatherView.actor && this._weatherView.actor.visible) {
            let mode = this.weather_popup_mode || "${safeWeatherPopupMode}";
            if (mode === "column-left" || mode === "column-right") {
                this._weatherView.actor.set_width(weatherColWidth);
            } else {
                let eventsVisible = this.event_list && this.event_list.actor && this.event_list.actor.visible;
                let eventsRailVisible = this._eventsCollapsedRail && this._eventsCollapsedRail.visible;
                let totalMainWidth = eventsVisible
                    ? (this._isStackedLayout ? Math.max(evWidth, calWidth) : (evWidth + calWidth + 1))
                    : (eventsRailVisible && !this._isStackedLayout ? (calWidth + 36 + 1) : calWidth);
                this._weatherView.actor.set_width(totalMainWidth);
            }
        }
    }

    _attachStickyChrome() {
        if (this._chromeAdded || !this.menu || !this.menu.actor) return;
        try {
            if (typeof Main.layoutManager.addChrome === "function") {
                let parent = this.menu.actor.get_parent();
                if (parent) {
                    parent.remove_actor(this.menu.actor);
                }
                // visibleInFullscreen: true avoids Cinnamon layout.js findMonitorForActor() crashes on wakeup/startup
                Main.layoutManager.addChrome(this.menu.actor, {
                    affectsInputRegion: true,
                    affectsStruts: false,
                    visibleInFullscreen: true
                });
                this._chromeAdded = true;
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            }
        } catch (e) {
            global.logError("${safeUuid}: attach sticky chrome error: " + e);
            try {
                if (!this.menu.actor.get_parent()) {
                    Main.uiGroup.add_actor(this.menu.actor);
                }
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            } catch (e2) {}
        }
    }

    _detachStickyChrome(reattachToUiGroup) {
        if (!this._chromeAdded || !this.menu || !this.menu.actor) return;
        try {
            if (typeof Main.layoutManager.removeChrome === "function") {
                Main.layoutManager.removeChrome(this.menu.actor);
            }
        } catch (e) {
            global.logError("${safeUuid}: detach sticky chrome error: " + e);
        }
        this._chromeAdded = false;
        if (reattachToUiGroup) {
            try {
                if (!this.menu.actor.get_parent()) {
                    Main.uiGroup.add_actor(this.menu.actor);
                }
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            } catch (e) {}
        }
    }

    _applyKeepOpenMode() {
        if (!this.menu || !this._panelAdded) return;
        let stayOpen = (this.keep_open !== false);

        // Never mutate menuManager or LayoutManager chrome while the popup is open/animating
        if (this.menu.isOpen) {
            try {
                this.menu.close(false);
            } catch (e) {}
        }

        if (stayOpen) {
            if (this._menuInManager) {
                try {
                    this.menuManager.removeMenu(this.menu);
                } catch (e) {}
                this._menuInManager = false;
            }
            this._attachStickyChrome();
        } else {
            this._detachStickyChrome(true);
            if (!this._menuInManager) {
                try {
                    this.menuManager.addMenu(this.menu);
                } catch (e) {}
                this._menuInManager = true;
            }
        }

        if (!this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
    }

    _setKeybinding() {
        Main.keybindingManager.addXletHotKey(this, "calendar-open", this.keyOpen, Lang.bind(this, this._openMenu));
    }

    _clockNotify() {
        this._updateClockAndDate();
    }

    on_applet_clicked() {
        this._openMenu();
    }

    _openMenu() {
        this.menu.toggle();
    }

    _syncEventsPaneVisibility() {
        let active = this.events_manager.is_active();
        let collapsedByRadar = active && this._radarExpanded;
        this.event_list.actor.visible = active && !collapsedByRadar;
        if (this._eventsCollapsedRail) {
            this._eventsCollapsedRail.visible = collapsedByRadar;
        }
        if (this._paneDivider) {
            this._paneDivider.visible = active;
        }
        this._applyColumnWidths();
    }

    _onSettingsChanged() {
        this._updateFormatString();
        this._updateClockAndDate();
        this._labelBin.resetLatch();
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
        this.events_manager.select_date(this._calendar.getSelectedDate(), true);
    }

    on_custom_format_button_pressed() {
        Util.spawnCommandLine("xdg-open https://cinnamon-spices.linuxmint.com/strftime.php");
    }

    _updateFormatString() {
        let in_vertical_panel = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);

        if (this.use_custom_format) {
            let custom_format = this.custom_format;
            if (this._is_entered) {
                custom_format += this.custom_tooltip_format;
            }
            if (!this.clock.set_format_string(custom_format)) {
                global.logError("${safeUuid}: bad time format string - check your string.");
                this.clock.set_format_string("~CLOCK FORMAT ERROR~ %l:%M %p");
            }
        } else if (in_vertical_panel) {
            let use_24h = this.desktop_settings.get_boolean("clock-use-24h");
            let show_seconds = this.desktop_settings.get_boolean("clock-show-seconds");

            if (use_24h) {
                this.clock.set_format_string(show_seconds ? "%H%n%M%n%S" : "%H%n%M");
            } else {
                this.clock.set_format_string(show_seconds ? "%l%n%M%n%S" : "%l%n%M");
            }
        } else {
            this.clock.set_format_string(null);
        }
    }

    _onThemeSet() {
        this._labelBin.resetLatch();
        this._onThemeConfigChanged();
    }

    _onPanelEditModeChanged() {
        this._labelBin.resetLatch();
    }

    on_panel_height_changed() {
        this._labelBin.resetLatch();
    }

    _events_manager_ready() {
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
        this.events_manager.select_date(this._calendar.getSelectedDate(), true);
    }

    _has_calendars_changed() {
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
    }

    _updateClockAndDate() {
        let label_string = this.clock.get_clock();

        if (!this.use_custom_format) {
            label_string = label_string.capitalize();
        } else if (this._is_entered) {
            label_string = this.clock.get_clock_for_format(this.custom_format);
        }

        if (label_string) {
            this._clockLabel.set_text(label_string);
            this._labelBin.updateLatch();
        }

        if (this._calendar && this.go_home_button && this._jumpTodayLabel) {
            let todaySelected = this._calendar.todaySelected();
            this.go_home_button.reactive = !todaySelected;
            this._jumpTodayLabel.visible = !todaySelected;
            if (todaySelected) {
                this.go_home_button.set_style_class_name("custom-cal-home-button");
            } else {
                this.go_home_button.set_style_class_name("custom-cal-home-button-enabled");
            }
        }

        let dateFormattedTooltip = this.clock.get_clock_for_format(DATE_FORMAT_FULL).capitalize();
        if (this.use_custom_format) {
            dateFormattedTooltip = this.clock.get_clock_for_format(this.custom_tooltip_format);
            if (dateFormattedTooltip === null) {
                global.logError("${safeUuid}: bad tooltip time format string - check your string.");
                dateFormattedTooltip = this.clock.get_clock_for_format("~CLOCK FORMAT ERROR~ %l:%M %p");
            }
        }

        let dateFormattedShort = this.clock.get_clock_for_format(DATE_FORMAT_SHORT).capitalize();
        let dayFormatted = this.clock.get_clock_for_format(DAY_FORMAT).capitalize();

        this._day.set_text(dayFormatted);
        this._date.set_text(dateFormattedShort);

        let fullTooltip = dateFormattedTooltip;
        if (this.weather_enabled !== false && this._weatherManager) {
            let wLine = this._weatherManager.formatTooltipLine();
            if (wLine) {
                fullTooltip = fullTooltip + "\\n" + wLine;
            }
        }
        this.set_applet_tooltip(fullTooltip);

        this._syncSelectedDayWeather();
        this.events_manager.select_date(this._calendar.getSelectedDate(), false);
    }

    on_applet_added_to_panel() {
        this._panelAdded = true;
        this._applyKeepOpenMode();

        if (this.menu && !this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
        this._applyThemeMode();
        this._onSettingsChanged();
        this._onWeatherConfigChanged();
        if (this._weatherManager) {
            this._weatherManager.start();
        }

        if (this.clock_notify_id == 0) {
            this.clock_notify_id = this.clock.connect("notify::clock", () => this._clockNotify());
        }
        if (this.theme_set_id == 0) {
            this.theme_set_id = Main.themeManager.connect("theme-set", () => this._onThemeSet());
        }
        if (this.panel_edit_mode_id == 0) {
            this.panel_edit_mode_id = global.settings.connect("changed::panel-edit-mode", () => this._onPanelEditModeChanged());
        }

        this.events_manager.start_events();
        this._resetCalendar();

        if (this.menu && !this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
    }

    on_applet_removed_from_panel() {
        this._panelAdded = false;
        Main.keybindingManager.removeXletHotKey(this, "calendar-open");
        if (this._weatherManager && typeof this._weatherManager.destroy === "function") {
            this._weatherManager.destroy();
        }
        if (this._radarView && typeof this._radarView.destroy === "function") {
            this._radarView.destroy();
        }
        if (this._menuVisibleGuardId > 0 && this.menu && this.menu.actor) {
            try {
                this.menu.actor.disconnect(this._menuVisibleGuardId);
            } catch (e) {}
            this._menuVisibleGuardId = 0;
        }
        if (this.menu && this.menu.isOpen) {
            try {
                this.menu.close(false);
            } catch (e) {}
        }
        if (this._menuInManager && this.menuManager && this.menu) {
            try {
                this.menuManager.removeMenu(this.menu);
            } catch (e) {}
            this._menuInManager = false;
        }
        this._detachStickyChrome(false);
        if (this.clock_notify_id > 0) {
            this.clock.disconnect(this.clock_notify_id);
            this.clock_notify_id = 0;
        }
        if (this.theme_set_id > 0) {
            Main.themeManager.disconnect(this.theme_set_id);
            this.theme_set_id = 0;
        }
        if (this.panel_edit_mode_id > 0) {
            global.settings.disconnect(this.panel_edit_mode_id);
            this.panel_edit_mode_id = 0;
        }
        if (this._themeIdleId > 0) {
            Mainloop.source_remove(this._themeIdleId);
            this._themeIdleId = 0;
        }
        if (this._calendar && typeof this._calendar.destroy === "function") {
            this._calendar.destroy();
        }
        for (let [obj, id] of this._themeSignalHandles) {
            try {
                obj.disconnect(id);
            } catch (e) {}
        }
        this._themeSignalHandles = [];
    }

    _initContextMenu() {
        this._menuInManager = false;
        this._chromeAdded = false;
        this._menuVisibleGuardId = 0;
        this.menu = new Applet.AppletPopupMenu(this, this.orientation);
        if (this.menu.actor) {
            this.menu.actor.hide();
            // Prevents Cinnamon LayoutManager._updateVisibility() from showing the closed popup on startup/login/wakeup
            this._menuVisibleGuardId = this.menu.actor.connect('notify::visible', () => {
                if (this.menu && !this.menu.isOpen && this.menu.actor && this.menu.actor.visible) {
                    this.menu.actor.hide();
                }
            });
        }

        this.menu.connect('open-state-changed', Lang.bind(this, function (menu, isOpen) {
            if (isOpen) {
                try {
                    this.menu.actor.raise_top();
                } catch (e) {}
                // Only probe mapped Cinnamon actors ONCE after startup/theme-change (zero open lag!)
                if (!this._initialStageProbeDone) {
                    this._scheduleInitialStageProbe();
                }
                // Only reset & redraw when not already on today (instant open when today is active)
                if (this._calendar) {
                    if (!this._calendar.todaySelected()) {
                        this._resetCalendar();
                    } else {
                        this._syncSelectedDayWeather();
                        this.events_manager.select_date(this._calendar.getSelectedDate(), false);
                    }
                }
            } else {
                if (this._radarView && typeof this._radarView.pause === "function") {
                    this._radarView.pause();
                }
            }
        }));
    }

    _resetCalendar() {
        if (this._calendar) {
            this._calendar.setDate(new Date(), false);
        }
    }

    on_orientation_changed(orientation) {
        this.orientation = orientation;
        this.menu.setOrientation(orientation);
        this._applyPanelWeatherLayout();
        this._updatePanelWeather();
        this._onSettingsChanged();
    }
}

function main(metadata, orientation, panel_height, instance_id) {
    return new CinnamonCalendarApplet(orientation, panel_height, instance_id);
}
`;
}
/**
* Generates calendar.js with 1:1 visual parity with CalendarGrid.tsx, reliable 5x5 event dots,
* GTK3/Cinnamon system accent support, and ZERO-ALLOCATION pooled 42-day grid slots (no open lag or actor leaks).
*/
export function buildCustomCalendarJs(settings: AppletSettings): string {
	const isDe = settings.locale !== "en-US";
	const kwLabel = isDe ? "KW" : "Wk";
	const scrollHint = isDe ? "Mausrad wechselt Monat" : "Scroll wheel changes month";
	return `// -*- mode: js; js-indent-level: 4; indent-tabs-mode: nil -*-
// 1:1 Kalender-Grid mit gepoolten 42 Tageszellen (kein Lag, kein Actor-Leak), Terminpunkten & GTK3-Systemakzent

const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Lang = imports.lang;
const St = imports.gi.St;
const Signals = imports.signals;
const Cinnamon = imports.gi.Cinnamon;
const Mainloop = imports.mainloop;

const MSECS_IN_DAY = 24 * 60 * 60 * 1000;
const FIRST_WEEKDAY_KEY = 'first-day-of-week';
const DESKTOP_SCHEMA = 'org.cinnamon.desktop.interface';
const MAX_DOTS = 4;

function _sameDay(dateA, dateB) {
    return (dateA.getDate() == dateB.getDate() &&
            dateA.getMonth() == dateB.getMonth() &&
            dateA.getFullYear() == dateB.getFullYear());
}

function _today(date) {
    let today = new Date();
    return _sameDay(date, today);
}

function _isWorkDay(date) {
    return date.getDay() != 0 && date.getDay() != 6;
}

function _getCalendarDayAbbreviation(dayNumber) {
    let abbreviations = [
        new Date(2014, 2, 2).toLocaleFormat('%a'),
        new Date(2014, 2, 3).toLocaleFormat('%a'),
        new Date(2014, 2, 4).toLocaleFormat('%a'),
        new Date(2014, 2, 5).toLocaleFormat('%a'),
        new Date(2014, 2, 6).toLocaleFormat('%a'),
        new Date(2014, 2, 7).toLocaleFormat('%a'),
        new Date(2014, 2, 8).toLocaleFormat('%a')
    ];
    return abbreviations[dayNumber].replace(/\\.$/, '');
}

var Calendar = class Calendar {
    constructor(settings, events_manager) {
        this.events_manager = events_manager;
        this._weekStart = Cinnamon.util_get_week_start();
        this.settings = settings;
        this._palette = null;

        this._update_id = 0;
        this._set_date_idle_id = 0;
        this._daySlots = [];
        this._weekLabels = [];
        this._weekCells = [];
        this._weekdayLabels = [];
        this._calColumnWidth = ${Math.max(280, Math.min(560, Math.round(settings.calendarColumnWidth || 400)))};

        this.settings.bindWithObject(this, "show-week-numbers", "show_week_numbers", this._onSettingsChange);
        this.desktop_settings = new Gio.Settings({ schema_id: DESKTOP_SCHEMA });
        this._firstWeekdaySignalId = this.desktop_settings.connect("changed::" + FIRST_WEEKDAY_KEY, Lang.bind(this, this._onSettingsChange));

        this.events_enabled = this.events_manager.is_active();
        this.events_manager.connect("events-updated", this._events_updated.bind(this));
        this.events_manager.connect("events-manager-ready", this._update_events_enabled.bind(this));
        this.events_manager.connect("has-calendars-changed", this._update_events_enabled.bind(this));

        this._selectedDate = new Date();

        this.actor = new St.BoxLayout({
            vertical: true,
            reactive: true
        });
        this.actor.connect('scroll-event', Lang.bind(this, this._onScroll));

        this._buildStructure();
    }

    destroy() {
        this._cancel_update();
        if (this._set_date_idle_id > 0) {
            Mainloop.source_remove(this._set_date_idle_id);
            this._set_date_idle_id = 0;
        }
        if (this._firstWeekdaySignalId > 0) {
            this.desktop_settings.disconnect(this._firstWeekdaySignalId);
            this._firstWeekdaySignalId = 0;
        }
    }

    setColumnWidth(width) {
        let w = parseInt(width, 10);
        if (!Number.isFinite(w)) return;
        this._calColumnWidth = Math.max(280, Math.min(560, w));
        this._applyCellDimensions();
    }

    _applyCellDimensions() {
        let paddingX = 40;
        let kwWidth = this.show_week_numbers ? 38 : 0;
        let gaps = (this.show_week_numbers ? 7 : 6) * 3;
        let avail = this._calColumnWidth - paddingX - kwWidth - gaps;
        let cellW = Math.max(30, Math.floor(avail / 7));
        let cellH = Math.max(34, Math.min(48, Math.round(cellW * 0.98)));

        for (let lbl of this._weekdayLabels) {
            lbl.set_width(cellW);
        }
        for (let wkCell of this._weekCells) {
            if (wkCell) wkCell.set_height(cellH);
        }
        for (let slot of this._daySlots) {
            slot.cell.set_size(cellW, cellH);
            slot.button.set_size(cellW, cellH);
        }
    }

    setThemePalette(palette) {
        this._palette = palette;
        this._queue_update();
    }

    refreshEventsState() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _events_updated() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _cancel_update() {
        if (this._update_id > 0) {
            Mainloop.source_remove(this._update_id);
            this._update_id = 0;
        }
    }

    _queue_update() {
        this._cancel_update();
        this._update_id = Mainloop.idle_add(Lang.bind(this, this._idle_do_update));
    }

    _idle_do_update() {
        this._update_id = 0;
        this._update();
        return GLib.SOURCE_REMOVE;
    }

    _queue_set_date_idle(date) {
        this.setDate(date, false);
        this._set_date_idle_id = 0;
        return GLib.SOURCE_REMOVE;
    }

    queue_set_date(date) {
        if (this._set_date_idle_id > 0) {
            Mainloop.source_remove(this._set_date_idle_id);
            this._set_date_idle_id = 0;
        }
        this._set_date_idle_id = Mainloop.timeout_add(16, this._queue_set_date_idle.bind(this, date));
    }

    _update_events_enabled() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _onSettingsChange(object, key) {
        if (key == FIRST_WEEKDAY_KEY) {
            this._weekStart = Cinnamon.util_get_week_start();
        }
        this._buildGridTable();
        this._update();
    }

    setDate(date, forceReload) {
        if (!_sameDay(date, this._selectedDate)) {
            this._selectedDate = date;
            this.emit('selected-date-changed', this._selectedDate);
            this._update();
        } else if (forceReload) {
            this._update();
        }
    }

    getSelectedDate() {
        return this._selectedDate;
    }

    todaySelected() {
        return _today(this._selectedDate);
    }

    _buildStructure() {
        let navBar = new St.BoxLayout({
            style_class: 'custom-cal-nav-bar',
            vertical: false,
            x_expand: true
        });

        let prevYearBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '«' });
        prevYearBtn.connect('clicked', Lang.bind(this, this._onPrevYearButtonClicked));

        let prevMonthBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '‹' });
        prevMonthBtn.connect('clicked', Lang.bind(this, this._onPrevMonthButtonClicked));

        let centerTitle = new St.BoxLayout({
            vertical: false,
            x_expand: true,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER
        });
        this._monthLabel = new St.Label({ style_class: 'custom-cal-month-label' });
        this._yearLabel = new St.Label({ style_class: 'custom-cal-year-label' });
        centerTitle.add_actor(this._monthLabel);
        centerTitle.add_actor(this._yearLabel);

        let nextMonthBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '›' });
        nextMonthBtn.connect('clicked', Lang.bind(this, this._onNextMonthButtonClicked));

        let nextYearBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '»' });
        nextYearBtn.connect('clicked', Lang.bind(this, this._onNextYearButtonClicked));

        navBar.add_actor(prevYearBtn);
        navBar.add_actor(prevMonthBtn);
        navBar.add_actor(centerTitle);
        navBar.add_actor(nextMonthBtn);
        navBar.add_actor(nextYearBtn);
        this.actor.add_actor(navBar);

        this._table = new St.Table({
            homogeneous: false,
            style_class: 'custom-cal-table',
            reactive: true
        });
        this.actor.add_actor(this._table);

        let footer = new St.BoxLayout({
            style_class: 'custom-cal-footer',
            vertical: false,
            x_expand: true
        });
        let hintLabel = new St.Label({
            style_class: 'custom-cal-footer-text',
            text: '${scrollHint}',
            x_expand: true
        });
        this._footerWeekLabel = new St.Label({
            style_class: 'custom-cal-footer-text',
            text: ''
        });
        footer.add_actor(hintLabel);
        footer.add_actor(this._footerWeekLabel);
        this.actor.add_actor(footer);

        this._buildGridTable();
        this._update();
    }

    // Allocates header + 6x7 pooled day cells ONCE (rebuilt only if show_week_numbers or weekStart changes)
    _buildGridTable() {
        let offsetCols = this.show_week_numbers ? 1 : 0;
        this._table.destroy_all_children();
        this._daySlots = [];
        this._weekLabels = [];
        this._weekCells = [];
        this._weekdayLabels = [];

        if (this.show_week_numbers) {
            let kwHeader = new St.Label({
                style_class: 'custom-cal-kw-heading',
                text: '${kwLabel}'
            });
            let kwHeaderCell = new St.Bin({
                style_class: 'custom-cal-kw-heading-cell',
                x_align: St.Align.MIDDLE,
                y_align: St.Align.MIDDLE,
                child: kwHeader
            });
            this._table.add(kwHeaderCell, { row: 0, col: 0, x_fill: true, y_fill: true });
        }

        let iter = new Date(this._selectedDate);
        iter.setSeconds(0);
        iter.setHours(12);
        for (let i = 0; i < 7; i++) {
            let customDayAbbrev = _getCalendarDayAbbreviation(iter.getDay());
            let label = new St.Label({
                style_class: 'custom-cal-weekday-heading',
                text: customDayAbbrev
            });
            let weekdayCell = new St.Bin({
                style_class: 'custom-cal-weekday-heading-cell',
                x_align: St.Align.MIDDLE,
                y_align: St.Align.MIDDLE,
                child: label
            });
            this._table.add(weekdayCell, {
                row: 0,
                col: offsetCols + (7 + iter.getDay() - this._weekStart) % 7,
                x_fill: true,
                y_fill: true
            });
            this._weekdayLabels.push(weekdayCell);
            iter.setTime(iter.getTime() + MSECS_IN_DAY);
        }

        for (let r = 0; r < 6; r++) {
            if (this.show_week_numbers) {
                let wkLabel = new St.Label({
                    text: '',
                    style_class: 'custom-cal-week-number'
                });
                let wkCell = new St.Bin({
                    style_class: 'custom-cal-week-number-cell',
                    x_align: St.Align.MIDDLE,
                    y_align: St.Align.MIDDLE,
                    child: wkLabel
                });
                this._table.add(wkCell, { row: r + 1, col: 0, x_fill: true, y_fill: true });
                this._weekLabels.push(wkLabel);
                this._weekCells.push(wkCell);
            } else {
                this._weekLabels.push(null);
                this._weekCells.push(null);
            }

            for (let c = 0; c < 7; c++) {
                let cell = new Cinnamon.Stack({ style_class: 'custom-cal-day-cell' });
                let button = new St.Button({
                    label: '',
                    style_class: 'custom-cal-day-btn'
                });

                let dotRow = new St.BoxLayout({
                    style_class: 'custom-cal-dot-row',
                    vertical: false,
                    reactive: false,
                    visible: false,
                    x_align: Clutter.ActorAlign.CENTER,
                    y_align: Clutter.ActorAlign.END
                });

                let dots = [];
                for (let d = 0; d < MAX_DOTS; d++) {
                    let dot = new St.Bin({
                        style_class: 'custom-cal-event-dot',
                        reactive: false,
                        visible: false,
                        width: 5,
                        height: 5
                    });
                    dotRow.add_actor(dot);
                    dots.push(dot);
                }

                cell.add_actor(button);
                cell.add_actor(dotRow);

                let slot = {
                    cell: cell,
                    button: button,
                    dotRow: dotRow,
                    dots: dots,
                    dateTime: 0,
                    labelText: '',
                    btnStyle: 'custom-cal-day-btn',
                    inlineStyle: '',
                    dotsKey: ''
                };

                button.connect('clicked', Lang.bind(this, function () {
                    if (slot.dateTime) {
                        this.setDate(new Date(slot.dateTime), false);
                    }
                }));

                this._table.add(cell, { row: r + 1, col: offsetCols + c });
                this._daySlots.push(slot);
            }
        }

        this._applyCellDimensions();
    }

    _onScroll(actor, event) {
        switch (event.get_scroll_direction()) {
        case Clutter.ScrollDirection.UP:
        case Clutter.ScrollDirection.LEFT:
            this._onPrevMonthButtonClicked();
            break;
        case Clutter.ScrollDirection.DOWN:
        case Clutter.ScrollDirection.RIGHT:
            this._onNextMonthButtonClicked();
            break;
        }
    }

    _applyDateBrowseAction(yearChange, monthChange) {
        let oldDate = this._selectedDate;
        let newMonth = oldDate.getMonth() + monthChange;

        if (newMonth > 11) {
            yearChange += 1;
            newMonth = 0;
        } else if (newMonth < 0) {
            yearChange -= 1;
            newMonth = 11;
        }
        let newYear = oldDate.getFullYear() + yearChange;
        let daysInMonth = 32 - new Date(newYear, newMonth, 32).getDate();
        let newDayOfMonth = Math.min(oldDate.getDate(), daysInMonth);

        let newDate = new Date(newYear, newMonth, newDayOfMonth, 12, 0, 0);
        this.queue_set_date(newDate);
    }

    _onPrevYearButtonClicked() { this._applyDateBrowseAction(-1, 0); }
    _onNextYearButtonClicked() { this._applyDateBrowseAction(+1, 0); }
    _onPrevMonthButtonClicked() { this._applyDateBrowseAction(0, -1); }
    _onNextMonthButtonClicked() { this._applyDateBrowseAction(0, +1); }

    _update() {
        let monthText = this._selectedDate.toLocaleFormat('%OB').capitalize();
        let yearText = this._selectedDate.toLocaleFormat('%Y');
        let weekFooter = '${kwLabel} ' + this._selectedDate.toLocaleFormat('%V');

        if (this._monthLabel.text !== monthText) this._monthLabel.text = monthText;
        if (this._yearLabel.text !== yearText) this._yearLabel.text = yearText;
        if (this._footerWeekLabel.text !== weekFooter) this._footerWeekLabel.text = weekFooter;

        let beginDate = new Date(this._selectedDate.getFullYear(), this._selectedDate.getMonth(), 1, 12, 0, 0);
        let daysToWeekStart = (7 + beginDate.getDay() - this._weekStart) % 7;
        beginDate.setTime(beginDate.getTime() - daysToWeekStart * MSECS_IN_DAY);

        let iter = new Date(beginDate);
        let todayDate = new Date();
        let showDots = this.events_manager.is_active();
        let pal = this._palette;
        let fallbackDot = pal ? pal.accentSolid : '#4E9A3F';

        for (let idx = 0; idx < 42; idx++) {
            let slot = this._daySlots[idx];
            let isToday = _sameDay(iter, todayDate);
            let isSelected = _sameDay(this._selectedDate, iter);
            let isOtherMonth = iter.getMonth() != this._selectedDate.getMonth();
            let isWeekend = !_isWorkDay(iter);

            slot.dateTime = iter.getTime();

            let labelText = iter.getDate().toString();
            if (slot.labelText !== labelText) {
                slot.labelText = labelText;
                slot.button.set_label(labelText);
            }

            let btnStyle = 'custom-cal-day-btn';
            let radiusCss = (pal && pal.buttonRadius) ? ('border-radius: ' + pal.buttonRadius + '; ') : '';
            let inlineStyle = radiusCss;
            if (isSelected) {
                btnStyle += isToday ? ' custom-cal-day-today-selected' : ' custom-cal-day-selected';
                if (pal) {
                    inlineStyle = radiusCss + 'background-color: ' + pal.accentSolid + '; color: ' + pal.accentTextOnSolid + ';';
                }
            } else if (isToday) {
                btnStyle += ' custom-cal-day-today';
                if (pal) {
                    inlineStyle = radiusCss + 'background-color: ' + pal.accentSoftBg + '; color: ' + pal.accentReadableText + ';';
                }
            } else if (isOtherMonth) {
                btnStyle += ' custom-cal-day-other-month';
            } else if (isWeekend) {
                btnStyle += ' custom-cal-day-weekend';
            }

            if (slot.btnStyle !== btnStyle) {
                slot.btnStyle = btnStyle;
                slot.button.set_style_class_name(btnStyle);
            }
            if (slot.inlineStyle !== inlineStyle) {
                slot.inlineStyle = inlineStyle;
                slot.button.set_style(inlineStyle);
            }

            // Pooled 5x5 event dots (dirty-checked, zero actor creation)
            let color_set = showDots ? this.events_manager.get_colors_for_date(iter) : null;
            let count = (color_set && color_set.length > 0) ? Math.min(color_set.length, MAX_DOTS) : 0;
            let dotColors = [];
            for (let d = 0; d < count; d++) {
                dotColors.push(
                    isSelected
                        ? (pal ? pal.accentTextOnSolid : 'rgba(255, 255, 255, 0.92)')
                        : (color_set[d] || fallbackDot)
                );
            }
            let dotsKey = dotColors.join('|');
            if (slot.dotsKey !== dotsKey) {
                slot.dotsKey = dotsKey;
                slot.dotRow.visible = count > 0;
                for (let d = 0; d < MAX_DOTS; d++) {
                    let dot = slot.dots[d];
                    if (d < count) {
                        dot.set_style('background-color: ' + dotColors[d] + '; width: 5px; height: 5px; border-radius: 3px;');
                        dot.visible = true;
                    } else {
                        dot.visible = false;
                    }
                }
            }

            if (this.show_week_numbers && iter.getDay() == 4) {
                let rowIdx = Math.floor(idx / 7);
                let wkLabel = this._weekLabels[rowIdx];
                if (wkLabel) {
                    let wkText = iter.toLocaleFormat('%V');
                    if (wkLabel.text !== wkText) {
                        wkLabel.text = wkText;
                    }
                }
            }

            iter.setTime(iter.getTime() + MSECS_IN_DAY);
        }
    }
};

Signals.addSignalMethods(Calendar.prototype);
`;
}
/**
* Customizes upstream eventView.js for 1:1 visual parity with EventListPanel.tsx
* plus full Cinnamon 5.x–6.8+ / Linux Mint 21–27 compatibility (EDS & Clockenstein)
* and exact 42-day month fetching.
*/
export function patchEventViewJs(eventViewRaw: string, settings: AppletSettings): string {
	const safeUuid = settings.customUuid.trim() || "calendar-custom@meinapplet.org";
	const isDe = settings.locale !== "en-US";
	let code = eventViewRaw.replaceAll("calendar@cinnamon.org", safeUuid);
	code = code.replace("const ARROW_SEPARATOR = \"  ►  \"", "const ARROW_SEPARATOR = \" – \"");
	code = code.replace(`        this._backend_settings = new Gio.Settings({ schema_id: "org.cinnamon" });
        this._backend = this._backend_settings.get_string("calendar-backend");`, `        this._backend_settings = null;
        try {
            this._backend_settings = new Gio.Settings({ schema_id: "org.cinnamon" });
        } catch (e) {
            this._backend_settings = null;
        }
        this._backend = _detectCalendarBackend(this._backend_settings);
        this._watch_backend_setting();`);
	code = code.replace(`    start_events() {
        if (this._calendar_server == null) {`, `    _watch_backend_setting() {
        if (!this._backend_settings || !this._backend_settings.settings_schema) {
            return;
        }
        let schema = this._backend_settings.settings_schema;
        let keys = ["calendar-backend", "calendar-event-backend"];
        for (let key of keys) {
            try {
                if (schema.has_key(key)) {
                    this._backend_settings.connect("changed::" + key, () => {
                        let nextBackend = _detectCalendarBackend(this._backend_settings);
                        if (nextBackend !== this._backend) {
                            this._backend = nextBackend;
                            if (this._event_list && typeof this._event_list.set_backend === "function") {
                                this._event_list.set_backend(this._backend);
                            }
                        }
                    });
                }
            } catch (e) {}
        }
    }

    // 2. Guard Cinnamon.CalendarServerProxy
    start_events() {
        if (typeof Cinnamon.CalendarServerProxy === "undefined") {
            return;
        }
        if (this._calendar_server == null) {`);
	code = code.replace(`        // back up to the start of the week preceding day 1
        let start = day_one.add_days( -(week_day - week_start) );
        // The calendar has 42 boxes
        let end = start.add_days(42).add_seconds(-1);`, `        // Exact match with the 6-row (42-day) grid start
        let days_to_start = (7 + (week_day % 7) - week_start) % 7;
        let start = day_one.add_days(-days_to_start);
        // The calendar has 42 boxes
        let end = start.add_days(42).add_seconds(-1);`);
	code = code.replace(`    launch_calendar(gdate) {
        if (this.backend === "clockenstein") {
            Util.trySpawn(["clockenstein-calendar", \`--date=\${gdate.format("%F")}\`], false);
            this.emit("launched-calendar");
            return;
        }

        // --date will be broken anywhere but Mint 20.3 and upstream releases > 41.2
        // (unless some fixes are backported). Maintainer can patch this to comment
        // out either line here.

        // Util.trySpawn(["gnome-calendar"], false);
        Util.trySpawn(["gnome-calendar", "--date", gdate.format("%x")], false);

        this.emit("launched-calendar");
    }

    _find_calendar_application() {
        const program = this.backend === "clockenstein" ? "clockenstein-calendar" : "gnome-calendar";
        this._calendar_found = false;
        this.selected_date_label.reactive = false;
        this.no_events_button.reactive = false;
        Cinnamon.find_program_in_path(program, (path) => {
            this._calendar_found = path !== null;
            this.selected_date_label.reactive = this._calendar_found;
            this.no_events_button.reactive = this._calendar_found;
        });
    }`, `    launch_calendar(gdate) {
        let app = this._resolved_calendar_app || (this.backend === "clockenstein" ? "clockenstein-calendar" : "gnome-calendar");
        if (app === "clockenstein-calendar") {
            Util.trySpawn(["clockenstein-calendar", "--date=" + gdate.format("%F")], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "gnome-calendar") {
            Util.trySpawn(["gnome-calendar", "--date", gdate.format("%x")], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "evolution") {
            Util.trySpawn(["evolution", "-c", "calendar"], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "thunderbird") {
            Util.trySpawn(["thunderbird", "-calendar"], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "__default_app__" && this._default_calendar_app_info) {
            try {
                this._default_calendar_app_info.launch([], null);
                this.emit("launched-calendar");
                return;
            } catch (e) {}
        }

        Util.trySpawn(["gnome-calendar", "--date", gdate.format("%x")], false);
        this.emit("launched-calendar");
    }

    _apply_calendar_found(foundApp) {
        this._resolved_calendar_app = foundApp;
        this._calendar_found = foundApp !== null;
        this.selected_date_label.reactive = this._calendar_found;
        if (this.add_event_button) {
            this.add_event_button.visible = this._calendar_found;
            this.add_event_button.reactive = this._calendar_found;
        }
        if (this.no_events_button) {
            this.no_events_button.visible = this._calendar_found;
            this.no_events_button.reactive = this._calendar_found;
        }
        this._rows.forEach((row) => {
            if (typeof row.setClickable === "function") {
                row.setClickable(this._calendar_found);
            }
        });
    }

    _find_calendar_application() {
        const candidates = this.backend === "clockenstein"
            ? ["clockenstein-calendar", "gnome-calendar", "evolution", "thunderbird"]
            : ["gnome-calendar", "clockenstein-calendar", "evolution", "thunderbird"];
        this._resolved_calendar_app = null;
        this._default_calendar_app_info = null;
        this._calendar_found = false;
        this.selected_date_label.reactive = false;
        if (this.add_event_button) {
            this.add_event_button.visible = false;
            this.add_event_button.reactive = false;
        }
        if (this.no_events_button) {
            this.no_events_button.visible = false;
            this.no_events_button.reactive = false;
        }

        const tryNext = (idx) => {
            if (idx >= candidates.length) {
                try {
                    let appInfo = Gio.AppInfo.get_default_for_type("text/calendar", false);
                    if (appInfo) {
                        this._default_calendar_app_info = appInfo;
                        this._apply_calendar_found("__default_app__");
                        return;
                    }
                } catch (e) {}
                this._apply_calendar_found(null);
                return;
            }
            let prog = candidates[idx];
            if (typeof Cinnamon.find_program_in_path === "function") {
                Cinnamon.find_program_in_path(prog, (path) => {
                    if (path !== null) {
                        this._apply_calendar_found(prog);
                    } else {
                        tryNext(idx + 1);
                    }
                });
            } else {
                if (GLib.find_program_in_path(prog) !== null) {
                    this._apply_calendar_found(prog);
                } else {
                    tryNext(idx + 1);
                }
            }
        };

        tryNext(0);
    }`);
	code = code.replace(`        this.actor = new St.BoxLayout(
            {
                style_class: "calendar-events-main-box",
                vertical: true,
                visible: false
            }
        );

        this.selected_date_label = new St.Label(
            {
                style_class: "calendar-events-date-label",
                reactive: false
            }
        );

        this.selected_date_label.connect("button-press-event", Lang.bind(this, (actor, event) => {
            if (event.get_button() == Clutter.BUTTON_PRIMARY) {
                this.launch_calendar(this.selected_date);
                return Clutter.EVENT_STOP;
            }
        }));

        this.actor.add_actor(this.selected_date_label);`, `        this.actor = new St.BoxLayout(
            {
                style_class: "custom-cal-events-pane",
                vertical: true,
                visible: false
            }
        );

        this._header_wrap = new St.BoxLayout(
            {
                style_class: "custom-cal-events-header",
                vertical: true,
                x_expand: true
            }
        );

        this._header_box = new St.BoxLayout(
            {
                style_class: "custom-cal-events-header-row",
                vertical: false,
                x_expand: true
            }
        );

        this.selected_date_label = new St.Label(
            {
                style_class: "custom-cal-events-date-label",
                reactive: false,
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.END
            }
        );
        this.selected_date_label.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;

        this.selected_date_label.connect("button-press-event", Lang.bind(this, (actor, event) => {
            if (event.get_button() == Clutter.BUTTON_PRIMARY) {
                this.launch_calendar(this.selected_date);
                return Clutter.EVENT_STOP;
            }
        }));

        this.event_count_label = new St.Label(
            {
                style_class: "custom-cal-events-count-label",
                text: "${isDe ? "Keine Einträge" : "No entries"}",
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.END
            }
        );

        this.add_event_button = new St.Button(
            {
                style_class: "custom-cal-add-event-btn",
                reactive: false,
                can_focus: true,
                visible: false
            }
        );
        let add_event_inner = new St.BoxLayout(
            {
                style_class: "custom-cal-add-event-inner",
                vertical: false
            }
        );
        let add_event_icon = new St.Icon(
            {
                icon_name: "list-add-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 13,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        let add_event_label = new St.Label(
            {
                text: "${isDe ? "Termin" : "Add event"}",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        add_event_inner.add_actor(add_event_icon);
        add_event_inner.add_actor(add_event_label);
        this.add_event_button.set_child(add_event_inner);
        this.add_event_button.connect("clicked", Lang.bind(this, () => {
            this.launch_calendar(this.selected_date);
        }));

        this._header_box.add(this.selected_date_label, { expand: true, x_fill: true });
        this._header_box.add(this.event_count_label, { expand: false, x_fill: false });
        this._header_box.add(this.add_event_button, { expand: false, x_fill: false, y_fill: false, y_align: St.Align.END });
        this._header_wrap.add_actor(this._header_box);

        // Variante C: Kontextbezogene Tages-Wetterprognose für das gewählte Datum
        this._day_weather_sep = new St.Bin(
            {
                style_class: "custom-cal-events-day-weather-sep",
                x_expand: true,
                visible: false
            }
        );
        this._header_wrap.add_actor(this._day_weather_sep);

        this._day_weather_row = new St.BoxLayout(
            {
                style_class: "custom-cal-events-day-weather",
                vertical: false,
                x_expand: true,
                visible: false
            }
        );
        this._day_weather_icon = new St.Icon(
            {
                icon_name: "weather-few-clouds-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 18,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_cond = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-cond",
                text: "",
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_cond.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        this._day_weather_precip = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-precip",
                text: "",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_temps = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-temps",
                text: "",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_row.add_actor(this._day_weather_icon);
        this._day_weather_row.add(this._day_weather_cond, { expand: true, x_fill: true });
        this._day_weather_row.add_actor(this._day_weather_temps);
        this._day_weather_row.add_actor(this._day_weather_precip);
        this._header_wrap.add_actor(this._day_weather_row);

        this.actor.add_actor(this._header_wrap);`);
	code = code.replace(`        this.no_events_box = new St.BoxLayout(
            {
                style_class: "calendar-events-no-events-box",
                vertical: true,
                visible: false,
                x_align: Clutter.ActorAlign.CENTER,
                y_align: Clutter.ActorAlign.CENTER,
                y_expand: true
            }
        );

        this.no_events_button = new St.Button(
            {
                style_class: "calendar-events-no-events-button",
                reactive: false
            }
        );`, `        this.no_events_box = new St.BoxLayout(
            {
                style_class: "custom-cal-no-events-box",
                vertical: true,
                visible: false,
                x_align: Clutter.ActorAlign.CENTER,
                y_align: Clutter.ActorAlign.CENTER,
                y_expand: true
            }
        );

        this.no_events_button = new St.Button(
            {
                style_class: "custom-cal-no-events-button",
                reactive: false
            }
        );`);
	code = code.replace(`        let button_inner_box = new St.BoxLayout(
            {
                vertical: true
            }
        );

        let no_events_icon = new St.Icon(
            {
                style_class: "calendar-events-no-events-icon",
                icon_name: 'xsi-x-office-calendar',
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 48
            }
        );

        let no_events_label = new St.Label(
            {
                style_class: "calendar-events-no-events-label",
                text: _("No Events"),
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        button_inner_box.add_actor(no_events_icon);
        button_inner_box.add_actor(no_events_label);
        this.no_events_button.add_actor(button_inner_box);
        this.no_events_box.add_actor(this.no_events_button);`, `        let no_events_label = new St.Label(
            {
                style_class: "custom-cal-no-events-title",
                text: "${isDe ? "Keine Termine" : "No events"}",
                x_align: Clutter.ActorAlign.CENTER
            }
        );
        let no_events_sub = new St.Label(
            {
                style_class: "custom-cal-no-events-sub",
                text: "${isDe ? "Für diesen Tag sind noch keine Ereignisse eingetragen." : "There are no scheduled events for this day yet."}",
                x_align: Clutter.ActorAlign.CENTER
            }
        );
        let sub_text = no_events_sub.get_clutter_text();
        sub_text.line_wrap = true;
        sub_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
        sub_text.ellipsize = Pango.EllipsizeMode.NONE;
        sub_text.line_alignment = Pango.Alignment.CENTER;

        let button_inner_box = new St.BoxLayout(
            {
                style_class: "custom-cal-no-events-btn-inner",
                vertical: false
            }
        );
        let cta_icon = new St.Icon(
            {
                icon_name: "list-add-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 13,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        let cta_label = new St.Label(
            {
                text: "${isDe ? "Ersten Termin erstellen" : "Create first event"}",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        button_inner_box.add_actor(cta_icon);
        button_inner_box.add_actor(cta_label);
        this.no_events_button.add_actor(button_inner_box);

        this.no_events_box.add_actor(no_events_label);
        this.no_events_box.add_actor(no_events_sub);
        this.no_events_box.add(this.no_events_button, { x_fill: false, x_align: St.Align.MIDDLE });`);
	code = code.replace(`        this.events_box = new St.BoxLayout(
            {
                style_class: 'calendar-events-event-container',
                vertical: true,
                accessible_role: Atk.Role.LIST
            }
        );
        this.events_scroll_box = new St.ScrollView(
            {
                style_class: 'calendar-events-scrollbox vfade',`, `        this.events_box = new St.BoxLayout(
            {
                style_class: 'custom-cal-events-container',
                vertical: true,
                accessible_role: Atk.Role.LIST
            }
        );
        this.events_scroll_box = new St.ScrollView(
            {
                style_class: 'custom-cal-events-scrollbox vfade',
                visible: false,`);
	code = code.replace(`        if (event_data_list !== null && event_data_list.timestamp === this._current_event_data_list_timestamp) {`, `        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }

        if (event_data_list !== null && event_data_list.timestamp === this._current_event_data_list_timestamp) {`);
	code = code.replace(`        if (event_data_list === null) {
            // Show the 'no events' label, but wait a little bit to give the calendar server
            // to deliver some events if there are any.
            if (delay_no_events_box) {
                this._no_events_timeout_id = Mainloop.timeout_add(600, Lang.bind(this, function() {
                    this._no_events_timeout_id = 0;
                    this.no_events_box.show();
                    return GLib.SOURCE_REMOVE;
                }));
            } else {
                this.no_events_box.show();
            }

            this._current_event_data_list_timestamp = 0;
            return;
        }

        this.no_events_box.hide();
        this._current_event_data_list_timestamp = event_data_list.timestamp;

        let events = event_data_list.get_event_list();`, `        if (event_data_list === null) {
            this.event_count_label.set_text("${isDe ? "Keine Einträge" : "No entries"}");
            this.events_scroll_box.hide();
            if (delay_no_events_box) {
                this._no_events_timeout_id = Mainloop.timeout_add(600, Lang.bind(this, function() {
                    this._no_events_timeout_id = 0;
                    this.no_events_box.show();
                    return GLib.SOURCE_REMOVE;
                }));
            } else {
                this.no_events_box.show();
            }

            this._current_event_data_list_timestamp = 0;
            return;
        }

        this._current_event_data_list_timestamp = event_data_list.timestamp;
        let events = event_data_list.get_event_list();
        if (events.length === 0) {
            this.event_count_label.set_text("${isDe ? "Keine Einträge" : "No entries"}");
            this.events_scroll_box.hide();
            this.no_events_box.show();
            return;
        }

        this.no_events_box.hide();
        this.events_scroll_box.show();
        if (events.length === 1) {
            this.event_count_label.set_text("${isDe ? "1 Termin" : "1 event"}");
        } else {
            this.event_count_label.set_text(events.length + " ${isDe ? "Termine" : "events"}");
        }`);
	code = code.replace(`            if (first_row_done) {
                this.events_box.add_actor(new Separator.Separator());
            }`, `            if (first_row_done) {
                this.events_box.add_actor(new St.Bin({ style_class: "custom-cal-event-separator" }));
            }`);
	code = code.replace(`            row.connect("view-event", Lang.bind(this, (row, uuid) => {
                if (this.backend === "clockenstein") {
                    this.launch_calendar(this.selected_date);
                } else {
                    this.emit("launched-calendar");
                    Util.trySpawn(["gnome-calendar", "--uuid", uuid], false);
                }
            }));`, `            row.connect("view-event", Lang.bind(this, (row, uuid) => {
                let app = this._resolved_calendar_app || (this.backend === "clockenstein" ? "clockenstein-calendar" : "gnome-calendar");
                if (app === "clockenstein-calendar") {
                    this.launch_calendar(this.selected_date);
                } else {
                    this.emit("launched-calendar");
                    Util.trySpawn(["gnome-calendar", "--uuid", uuid], false);
                }
            }));`);
	code = code.replace(`function locale_cap(str) {`, `function _getClockensteinDbPath() {
    return GLib.build_filenamev([GLib.get_user_data_dir(), "clockenstein", "calendars.db"]);
}

function _clockensteinDbExists() {
    try {
        return Gio.File.new_for_path(_getClockensteinDbPath()).query_exists(null);
    } catch (e) {
        return false;
    }
}

function _detectCalendarBackend(backendSettings) {
    try {
        if (backendSettings && backendSettings.settings_schema) {
            let schema = backendSettings.settings_schema;
            if (schema.has_key("calendar-backend")) {
                let val = (backendSettings.get_string("calendar-backend") || "").trim().toLowerCase();
                if (val === "clockenstein" || val === "eds") {
                    return val;
                }
            }
            if (schema.has_key("calendar-event-backend")) {
                let val = (backendSettings.get_string("calendar-event-backend") || "").trim().toLowerCase();
                if (val === "clockenstein" || val === "eds") {
                    return val;
                }
            }
        }
    } catch (e) {}

    // Fallback auto-detection for Linux Mint 27+ environments without explicit GSettings key
    try {
        if (_clockensteinDbExists()) {
            return "clockenstein";
        }
        if (GLib.find_program_in_path("clockenstein-calendar") !== null &&
            GLib.find_program_in_path("gnome-calendar") === null) {
            return "clockenstein";
        }
    } catch (e) {}

    return "eds";
}

function _normalizeHexColor(raw) {
    if (!raw) return "";
    let s = String(raw).trim().toLowerCase();
    // 12-digit EDS hex #rrrrggggbbbb -> #rrggbb
    let m12 = /^#([0-9a-f]{2})[0-9a-f]{2}([0-9a-f]{2})[0-9a-f]{2}([0-9a-f]{2})[0-9a-f]{2}$/.exec(s);
    if (m12) return "#" + m12[1] + m12[2] + m12[3];
    // 8-digit hex #rrggbbaa -> #rrggbb
    let m8 = /^#([0-9a-f]{6})[0-9a-f]{2}$/.exec(s);
    if (m8) return "#" + m8[1];
    // 6-digit hex
    let m6 = /^#([0-9a-f]{6})$/.exec(s);
    if (m6) return "#" + m6[1];
    // 3-digit hex
    let m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(s);
    if (m3) return "#" + m3[1] + m3[1] + m3[2] + m3[2] + m3[3] + m3[3];
    // rgb(r,g,b)
    let mRgb = /^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)/.exec(s);
    if (mRgb) {
        const hex2 = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, "0");
        return "#" + hex2(mRgb[1]) + hex2(mRgb[2]) + hex2(mRgb[3]);
    }
    return s;
}

function _hexToRgb(hex) {
    let m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(hex || "");
    if (!m) return null;
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

// Read-only SQLite schema-introspecting reader for Linux Mint 27 Clockenstein calendars.db
const _CLOCKENSTEIN_PY_SCRIPT = [
    'import json, sqlite3, sys',
    'from urllib.parse import quote',
    'try:',
    '    db_path = sys.argv[1]',
    '    uri = "file:" + quote(db_path, safe="/:") + "?mode=ro"',
    '    conn = sqlite3.connect(uri, uri=True, timeout=1.0)',
    '    conn.row_factory = sqlite3.Row',
    '    cur = conn.cursor()',
    '    q = chr(34)',
    '    tables = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type=? AND name NOT LIKE ?", ("table", "sqlite_%"))]',
    '    cals = []',
    '    event_to_cal = {}',
    '    cal_by_id = {}',
    '    cal_id_cols = ("id", "uid", "calendar_id", "source_id")',
    '    cal_name_cols = ("name", "display_name", "title", "label", "summary")',
    '    cal_color_cols = ("color", "colour", "hex_color", "bg_color")',
    '    cal_enabled_cols = ("enabled", "visible", "active", "selected")',
    '    for tbl in tables:',
    '        tl = tbl.lower()',
    '        if "event" in tl or "alarm" in tl or "remind" in tl or "attendee" in tl or "recur" in tl:',
    '            continue',
    '        stbl = tbl.replace(q, q + q)',
    '        cols = [r[1] for r in cur.execute("PRAGMA table_info(" + q + stbl + q + ")")]',
    '        col_map = {c.lower(): c for c in cols}',
    '        name_col = next((col_map[c] for c in cal_name_cols if c in col_map), None)',
    '        color_col = next((col_map[c] for c in cal_color_cols if c in col_map), None)',
    '        id_col = next((col_map[c] for c in cal_id_cols if c in col_map), None)',
    '        if not name_col or (not color_col and not id_col):',
    '            continue',
    '        if "calendar" not in tl and not color_col:',
    '            continue',
    '        en_col = next((col_map[c] for c in cal_enabled_cols if c in col_map), None)',
    '        sel = [q + name_col + q + " AS _n"]',
    '        if id_col:',
    '            sel.append(q + id_col + q + " AS _id")',
    '        if color_col:',
    '            sel.append(q + color_col + q + " AS _c")',
    '        if en_col:',
    '            sel.append(q + en_col + q + " AS _e")',
    '        for row in cur.execute("SELECT " + ", ".join(sel) + " FROM " + q + stbl + q):',
    '            name = row["_n"]',
    '            if not name:',
    '                continue',
    '            cid = str(row["_id"]) if id_col and row["_id"] is not None else ""',
    '            color = str(row["_c"]) if color_col and row["_c"] is not None else ""',
    '            en = True',
    '            if en_col and row["_e"] is not None:',
    '                en = bool(row["_e"])',
    '            sname = str(name)',
    '            cals.append({"id": cid, "name": sname, "color": color, "enabled": en})',
    '            if cid:',
    '                cal_by_id[cid] = sname',
    '    ev_cal_cols = ("calendar_id", "calendar_uid", "cal_id", "source_id")',
    '    ev_id_cols = ("uid", "ical_uid", "event_id", "id")',
    '    if cal_by_id:',
    '        for tbl in tables:',
    '            tl = tbl.lower()',
    '            if "calendar" in tl and "event" not in tl:',
    '                continue',
    '            stbl = tbl.replace(q, q + q)',
    '            cols = [r[1] for r in cur.execute("PRAGMA table_info(" + q + stbl + q + ")")]',
    '            col_map = {c.lower(): c for c in cols}',
    '            ecal_col = next((col_map[c] for c in ev_cal_cols if c in col_map), None)',
    '            if not ecal_col:',
    '                continue',
    '            found_ev = [col_map[c] for c in ev_id_cols if c in col_map]',
    '            if not found_ev:',
    '                continue',
    '            sel = [q + ecal_col + q + " AS _cid"] + [q + c + q + " AS _k" + str(i) for i, c in enumerate(found_ev)]',
    '            for row in cur.execute("SELECT " + ", ".join(sel) + " FROM " + q + stbl + q + " LIMIT 5000"):',
    '                cid = str(row["_cid"]) if row["_cid"] is not None else ""',
    '                cname = cal_by_id.get(cid)',
    '                if not cname:',
    '                    continue',
    '                for i in range(len(found_ev)):',
    '                    val = row["_k" + str(i)]',
    '                    if val is not None and str(val):',
    '                        sv = str(val)',
    '                        event_to_cal[sv] = cname',
    '                        if cid:',
    '                            event_to_cal[cid + ":" + sv] = cname',
    '    conn.close()',
    '    print(json.dumps({"calendars": cals, "eventToCal": event_to_cal}, ensure_ascii=False))',
    'except Exception:',
    '    print("{}")'
].join("\\n");

let _cachedClockensteinCatalog = null;
let _clockensteinDbSig = "";
let _clockensteinLastCheckUs = 0;
let _clockensteinLoading = false;
let _clockensteinCallbacks = [];

function _getClockensteinDbSignature(dbPath) {
    let parts = [];
    let paths = [dbPath, dbPath + "-wal"];
    for (let p of paths) {
        try {
            let f = Gio.File.new_for_path(p);
            if (f.query_exists(null)) {
                let info = f.query_info("time::modified,time::modified-usec,standard::size", Gio.FileQueryInfoFlags.NONE, null);
                parts.push(
                    info.get_attribute_uint64("time::modified") + "." +
                    info.get_attribute_uint32("time::modified-usec") + ":" +
                    info.get_size()
                );
            } else {
                parts.push("0");
            }
        } catch (e) {
            parts.push("0");
        }
    }
    return parts.join("|");
}

function _buildClockensteinCatalogFromJson(data) {
    let catalog = { byEventId: {}, byUid: {}, byColor: {}, entries: [] };
    if (!data || typeof data !== "object") {
        return catalog;
    }
    if (data.eventToCal && typeof data.eventToCal === "object") {
        for (let k in data.eventToCal) {
            if (data.eventToCal[k]) {
                catalog.byEventId[k] = String(data.eventToCal[k]);
            }
        }
    }
    if (Array.isArray(data.calendars)) {
        for (let cal of data.calendars) {
            if (!cal || !cal.name) continue;
            let name = String(cal.name);
            let uid = cal.id ? String(cal.id) : "";
            let enabled = cal.enabled !== false;
            if (uid) {
                catalog.byUid[uid] = name;
            }
            let norm = _normalizeHexColor(cal.color);
            if (norm) {
                if (enabled || !catalog.byColor[norm]) {
                    catalog.byColor[norm] = name;
                }
                catalog.entries.push({
                    uid: uid,
                    name: name,
                    color: norm,
                    rgb: _hexToRgb(norm),
                    enabled: enabled
                });
            }
        }
    }
    return catalog;
}

function _refreshClockensteinCatalogAsync(onUpdated) {
    let nowUs = GLib.get_monotonic_time();
    if (_cachedClockensteinCatalog !== null && (nowUs - _clockensteinLastCheckUs) < 2000000) {
        return;
    }
    _clockensteinLastCheckUs = nowUs;

    let dbPath = _getClockensteinDbPath();
    if (!Gio.File.new_for_path(dbPath).query_exists(null)) {
        return;
    }

    let sig = _getClockensteinDbSignature(dbPath);
    if (_cachedClockensteinCatalog !== null && sig === _clockensteinDbSig) {
        return;
    }

    if (typeof onUpdated === "function") {
        _clockensteinCallbacks.push(onUpdated);
    }

    if (_clockensteinLoading) {
        return;
    }

    if (GLib.find_program_in_path("python3") === null) {
        return;
    }

    _clockensteinLoading = true;
    let targetSig = sig;
    try {
        let proc = Gio.Subprocess.new(
            ["python3", "-c", _CLOCKENSTEIN_PY_SCRIPT, dbPath],
            Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE
        );
        proc.communicate_utf8_async(null, null, (subproc, res) => {
            _clockensteinLoading = false;
            let updated = false;
            try {
                let [ok, stdout] = subproc.communicate_utf8_finish(res);
                if (ok && stdout && stdout.trim()) {
                    let parsed = JSON.parse(stdout.trim());
                    _cachedClockensteinCatalog = _buildClockensteinCatalogFromJson(parsed);
                    _clockensteinDbSig = targetSig;
                    updated = true;
                }
            } catch (e) {}

            let cbs = _clockensteinCallbacks.slice();
            _clockensteinCallbacks = [];
            if (updated) {
                for (let cb of cbs) {
                    try { cb(); } catch (eCb) {}
                }
            }
        });
    } catch (e) {
        _clockensteinLoading = false;
        _clockensteinCallbacks = [];
    }
}

let _cachedEdsCatalog = null;

function _getEdsCalendarCatalog() {
    if (_cachedEdsCatalog !== null) {
        return _cachedEdsCatalog;
    }

    let catalog = { byEventId: {}, byUid: {}, byColor: {}, entries: [] };
    let scanDirs = [
        "/usr/share/evolution-data-server/ro-sources",
        "/etc/xdg/evolution/sources",
        GLib.build_filenamev([GLib.get_user_config_dir(), "evolution", "sources"]),
        GLib.build_filenamev([GLib.get_user_cache_dir(), "evolution", "sources"])
    ];

    const readSourceFile = (fullPath, fname) => {
        let uid = fname.slice(0, -7);
        try {
            let kf = new GLib.KeyFile();
            kf.load_from_file(fullPath, GLib.KeyFileFlags.NONE);
            if (!kf.has_group("Data Source")) return;

            let displayName = "";
            try {
                displayName = kf.get_locale_string("Data Source", "DisplayName", null) || "";
            } catch (e1) {
                try {
                    displayName = kf.get_string("Data Source", "DisplayName") || "";
                } catch (e2) {}
            }
            if (!displayName) return;

            let enabled = true;
            try {
                if (kf.has_key("Data Source", "Enabled")) {
                    enabled = kf.get_boolean("Data Source", "Enabled");
                }
            } catch (e3) {}

            catalog.byUid[uid] = displayName;

            if (kf.has_group("Calendar") && kf.has_key("Calendar", "Color")) {
                let rawColor = kf.get_string("Calendar", "Color");
                let norm = _normalizeHexColor(rawColor);
                if (norm) {
                    if (enabled || !catalog.byColor[norm]) {
                        catalog.byColor[norm] = displayName;
                    }
                    catalog.entries.push({
                        uid: uid,
                        name: displayName,
                        color: norm,
                        rgb: _hexToRgb(norm),
                        enabled: enabled
                    });
                }
            }
        } catch (eFile) {}
    };

    const scanDir = (dirPath, depth) => {
        try {
            let dirFile = Gio.File.new_for_path(dirPath);
            if (!dirFile.query_exists(null)) return;
            let enumerator = dirFile.enumerate_children("standard::name,standard::type", Gio.FileQueryInfoFlags.NONE, null);
            let info;
            while ((info = enumerator.next_file(null)) !== null) {
                let fname = info.get_name();
                if (!fname) continue;
                let fullPath = GLib.build_filenamev([dirPath, fname]);
                if (info.get_file_type() === Gio.FileType.DIRECTORY && depth < 1) {
                    scanDir(fullPath, depth + 1);
                } else if (fname.endsWith(".source")) {
                    readSourceFile(fullPath, fname);
                }
            }
            enumerator.close(null);
        } catch (eDir) {}
    };

    for (let dirPath of scanDirs) {
        scanDir(dirPath, 0);
    }

    _cachedEdsCatalog = catalog;
    return catalog;
}

function _lookupCalendarNameInCatalog(cat, event) {
    if (!cat) return "";
    if (event.id) {
        let idStr = String(event.id);
        if (cat.byEventId && cat.byEventId[idStr]) {
            return cat.byEventId[idStr];
        }
        let colonIdx = idStr.indexOf(":");
        if (colonIdx > 0 && cat.byEventId) {
            let afterColon = idStr.slice(colonIdx + 1);
            if (cat.byEventId[afterColon]) {
                return cat.byEventId[afterColon];
            }
        }
        for (let uid in cat.byUid) {
            if (!uid) continue;
            if (idStr === uid || idStr.startsWith(uid + ":") || idStr.startsWith(uid + "/")) {
                return cat.byUid[uid];
            }
        }
    }
    let norm = _normalizeHexColor(event.color);
    if (norm && cat.byColor[norm]) {
        return cat.byColor[norm];
    }
    let rgb = _hexToRgb(norm);
    if (rgb) {
        let bestName = "";
        let bestDist = 28;
        for (let entry of cat.entries) {
            if (!entry.rgb) continue;
            let dist = Math.abs(rgb[0] - entry.rgb[0]) + Math.abs(rgb[1] - entry.rgb[1]) + Math.abs(rgb[2] - entry.rgb[2]);
            if (dist < bestDist && (entry.enabled || !bestName)) {
                bestDist = dist;
                bestName = entry.name;
            }
        }
        if (bestName) return bestName;
    }
    return "";
}

function _resolveCalendarName(event, backend) {
    let preferClockenstein = backend === "clockenstein" ||
        (_cachedClockensteinCatalog !== null && _cachedClockensteinCatalog.entries.length > 0);
    let catalogs = preferClockenstein
        ? [_cachedClockensteinCatalog, _getEdsCalendarCatalog()]
        : [_getEdsCalendarCatalog(), _cachedClockensteinCatalog];

    for (let cat of catalogs) {
        let found = _lookupCalendarNameInCatalog(cat, event);
        if (found) return found;
    }
    return "";
}

function _formatShortMonthDay(gdate) {
    let str = gdate.format("${isDe ? "%-e. %b" : "%b %-e"}");
    return str ? str.trim() : gdate.format("%x");
}

function locale_cap(str) {`);
	code = code.replace(`        this._rows = [];
        this._current_event_data_list_timestamp = 0;
        this._calendar_found = false;`, `        this._rows = [];
        this._current_event_data_list_timestamp = 0;
        this._calendar_found = false;
        this._resolved_calendar_app = null;
        this._palette = null;
        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }`);
	code = code.replace(`    set_date(gdate) {
        this.selected_date_label.set_text(locale_cap(gdate.format(DATE_FORMAT_FULL)));
        this.selected_date = gdate;
    }`, `    set_backend(backend) {
        this.backend = backend;
        this._find_calendar_application();
        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _clockensteinLastCheckUs = 0;
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }
        this.refresh_calendar_names();
    }

    refresh_calendar_names() {
        this._rows.forEach((row) => {
            if (typeof row.refreshCalendarName === "function") {
                row.refreshCalendarName(this.backend);
            }
        });
    }

    setThemePalette(palette) {
        this._palette = palette;
        if (this.add_event_button) {
            if (palette && palette.accentReadableText) {
                this.add_event_button.set_style("color: " + palette.accentReadableText + ";");
            } else {
                this.add_event_button.set_style("");
            }
        }
        this._rows.forEach((row) => {
            if (typeof row.setThemePalette === "function") {
                row.setThemePalette(palette);
            }
        });
    }

    set_day_weather(dayWeather, weatherManager) {
        if (!this._day_weather_row) return;
        if (!dayWeather || !weatherManager) {
            if (this._day_weather_sep) this._day_weather_sep.hide();
            this._day_weather_row.hide();
            return;
        }
        if (typeof weatherManager.applyIcon === "function") {
            weatherManager.applyIcon(
                this._day_weather_icon,
                dayWeather.iconKey,
                dayWeather.iconName || "weather-few-clouds-symbolic"
            );
        } else {
            this._day_weather_icon.set_icon_name(dayWeather.iconName || "weather-few-clouds-symbolic");
        }
        this._day_weather_cond.set_text(dayWeather.label || "");
        this._day_weather_temps.set_text(
            weatherManager.formatTemp(dayWeather.tempMaxC) + " / " + weatherManager.formatTemp(dayWeather.tempMinC)
        );
        this._day_weather_precip.set_text(
            dayWeather.precipProb > 0 ? ("☂ " + dayWeather.precipProb + "%") : ""
        );
        if (this._day_weather_sep) this._day_weather_sep.show();
        this._day_weather_row.show();
    }

    set_date(gdate) {
        let today = date_only(GLib.DateTime.new_now_local());
        let target = date_only(gdate);
        let diffDays = Math.round(target.difference(today) / GLib.TIME_SPAN_DAY);
        let heading;
        if (diffDays === 0) {
            heading = "${isDe ? "Heute" : "Today"}";
        } else if (diffDays === 1) {
            heading = "${isDe ? "Morgen" : "Tomorrow"}";
        } else if (diffDays === 2) {
            heading = "${isDe ? "Übermorgen" : "Day after tomorrow"}";
        } else if (diffDays === -1) {
            heading = "${isDe ? "Gestern" : "Yesterday"}";
        } else if (diffDays === -2) {
            heading = "${isDe ? "Vorgestern" : "Day before yesterday"}";
        } else {
            heading = locale_cap(gdate.format(DATE_FORMAT_FULL));
        }
        this.selected_date_label.set_text(heading);
        this.selected_date = gdate;
    }`);
	code = code.replace(`                {
                    use_24h: this.desktop_settings.get_boolean("clock-use-24h"),
                    clickable: this._calendar_found
                }`, `                {
                    use_24h: this.desktop_settings.get_boolean("clock-use-24h"),
                    clickable: this._calendar_found,
                    palette: this._palette,
                    backend: this.backend
                }`);
	const eventRowIdx = code.indexOf("class EventRow {");
	if (eventRowIdx !== -1) code = code.slice(0, eventRowIdx) + `class EventRow {
    constructor(event, date, params) {
        this.event = event;
        this.is_current_or_next = false;
        this.selected_date = date;
        this.use_24h = params.use_24h;
        this._palette = params.palette || null;
        this._backend = params.backend || "eds";
        this._clickable = !!params.clickable;
        this._calendarName = "";
        this.calendar_name_label = null;

        this.actor = new St.BoxLayout(
            {
                style_class: "custom-cal-event-row",
                vertical: true,
                reactive: true
            }
        );

        this.actor.connect("enter-event", Lang.bind(this, () => {
            this.actor.add_style_pseudo_class("hover");
        }));

        this.actor.connect("leave-event", Lang.bind(this, () => {
            this.actor.remove_style_pseudo_class("hover");
        }));

        this.actor.connect("button-press-event", Lang.bind(this, (actor, ev) => {
            if (this._clickable && ev.get_button() == Clutter.BUTTON_PRIMARY) {
                this.emit("view-event", this.event.id);
                return Clutter.EVENT_STOP;
            }
        }));

        let top_row = new St.BoxLayout(
            {
                style_class: "custom-cal-event-top-row",
                vertical: false,
                x_expand: true
            }
        );

        this._left_meta = new St.BoxLayout(
            {
                style_class: "custom-cal-event-meta-left",
                vertical: false,
                x_expand: true
            }
        );

        let markerColor = _normalizeHexColor(event.color) || event.color || "#6AA0BD";
        let color_marker = new St.Bin(
            {
                style_class: "custom-cal-event-color-marker",
                width: 8,
                height: 8,
                style: "background-color: " + markerColor + "; width: 8px; height: 8px; border-radius: 1px;"
            }
        );
        this._left_meta.add(color_marker, { y_fill: false, y_align: St.Align.MIDDLE });

        this.event_time = new St.Label(
            {
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.CENTER,
                text: "",
                style_class: "custom-cal-event-time"
            }
        );
        this._left_meta.add_actor(this.event_time);

        this.refreshCalendarName(this._backend);

        top_row.add(this._left_meta, { expand: true, x_fill: true });

        this.countdown_label = new St.Label(
            {
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.CENTER,
                style_class: "custom-cal-event-countdown"
            }
        );
        top_row.add(this.countdown_label, { expand: false, x_fill: false });
        this.actor.add_actor(top_row);

        let event_summary = new St.Label(
            {
                text: this.event.summary,
                y_expand: true,
                style_class: "custom-cal-event-summary"
            }
        );
        event_summary.get_clutter_text().line_wrap = true;
        event_summary.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
        this.actor.add_actor(event_summary);

        this.update_variations();
    }

    setClickable(clickable) {
        this._clickable = !!clickable;
    }

    refreshCalendarName(backend) {
        if (backend) {
            this._backend = backend;
        }
        let nextName = _resolveCalendarName(this.event, this._backend);
        if (nextName === this._calendarName && (nextName === "" || this.calendar_name_label !== null)) {
            return;
        }
        this._calendarName = nextName;
        if (nextName) {
            if (!this.calendar_name_label) {
                this.calendar_name_label = new St.Label(
                    {
                        x_align: Clutter.ActorAlign.START,
                        y_align: Clutter.ActorAlign.CENTER,
                        text: "· " + nextName,
                        style_class: "custom-cal-event-calendar-name"
                    }
                );
                this.calendar_name_label.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
                this._left_meta.add(this.calendar_name_label, { expand: true, x_fill: true });
            } else {
                this.calendar_name_label.set_text("· " + nextName);
                this.calendar_name_label.show();
            }
        } else if (this.calendar_name_label) {
            this.calendar_name_label.hide();
        }
    }

    setThemePalette(palette) {
        this._palette = palette;
        this.update_variations();
    }

    update_variations() {
        let now = GLib.DateTime.new_now_local();
        let time_until_start = this.event.start.difference(now);
        let time_until_finish = this.event.end.difference(now);

        let today = date_only(now);
        let days_until_start = Math.round(this.event.start_date.difference(today) / GLib.TIME_SPAN_DAY);
        let days_until_end = Math.round(this.event.end_date.difference(today) / GLib.TIME_SPAN_DAY);

        this.actor.remove_style_class_name("custom-cal-event-row-past");
        let accentStyle = this._palette ? ("color: " + this._palette.accentReadableText + ";") : "";

        if (time_until_finish < 0) {
            this.actor.add_style_class_name("custom-cal-event-row-past");
            this.event_time.set_style_class_name("custom-cal-event-time");
            this.event_time.set_style("");
            this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            this.countdown_label.set_style("");
            this.countdown_label.set_text("");
        } else if (time_until_start > 0) {
            this.event_time.set_style_class_name("custom-cal-event-time");
            this.event_time.set_style("");
            this.countdown_label.set_style("");

            if (days_until_start <= 0 && !this.event.all_day) {
                let totalMinutes = Math.max(1, Math.ceil(time_until_start / GLib.TIME_SPAN_MINUTE));
                let isImminent = totalMinutes <= 15;
                let text;
                if (totalMinutes <= 1) {
                    text = "${isDe ? "In < 1 Min." : "In < 1 min"}";
                } else if (totalMinutes < 60) {
                    text = "${isDe ? "In " : "In "}" + totalMinutes + "${isDe ? " Min." : " min"}";
                } else {
                    let hrs = Math.floor(totalMinutes / 60);
                    let mins = totalMinutes % 60;
                    if (mins === 0) {
                        text = "${isDe ? "In " : "In "}" + hrs + "${isDe ? " Std." : " hr"}";
                    } else {
                        text = "${isDe ? "In " : "In "}" + hrs + "${isDe ? " Std. " : "h "}" + mins + "${isDe ? " Min." : "m"}";
                    }
                }
                this.countdown_label.set_text(text);
                this.countdown_label.set_style_class_name(
                    isImminent
                        ? "custom-cal-event-countdown custom-cal-event-countdown-imminent"
                        : "custom-cal-event-countdown"
                );
                this.is_current_or_next = true;
            } else if (days_until_start === 1) {
                this.countdown_label.set_text("${isDe ? "Morgen" : "Tomorrow"}");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            } else if (days_until_start >= 2) {
                this.countdown_label.set_text("${isDe ? "In " : "In "}" + days_until_start + "${isDe ? " Tagen" : " days"}");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            } else {
                this.countdown_label.set_text("");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            }
        } else {
            this.event_time.set_style_class_name("custom-cal-event-time-present");
            this.event_time.set_style(accentStyle);

            if (this.event.multi_day) {
                if (days_until_end <= 0) {
                    this.countdown_label.set_text("${isDe ? "Endet heute" : "Ends today"}");
                } else if (days_until_end === 1) {
                    this.countdown_label.set_text("${isDe ? "Noch 1 Tag" : "1 day left"}");
                } else {
                    this.countdown_label.set_text("${isDe ? "Noch " : ""}" + days_until_end + "${isDe ? " Tage" : " days left"}");
                }
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            } else if (this.event.all_day) {
                this.countdown_label.set_text("${isDe ? "Heute" : "Today"}");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            } else {
                this.countdown_label.set_text("${isDe ? "Läuft gerade" : "In progress"}");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            }

            this.is_current_or_next = !this.event.all_day;
        }

        // Exact 1:1 preview time formatting (mirrors src/data/defaultEvents.ts)
        let time_format = this.use_24h ? "%H:%M" : "%-l:%M %p";
        let final_str = "";

        if (this.event.all_day) {
            if (this.event.multi_day) {
                final_str = "${isDe ? "Ganztägig" : "All day"} · " +
                    _formatShortMonthDay(this.event.start_date) +
                    " – " +
                    _formatShortMonthDay(this.event.end_date);
            } else {
                final_str = "${isDe ? "Ganztägig" : "All day"}";
            }
        } else if (this.event.multi_day) {
            if (this.event.starts_on_day(this.selected_date)) {
                final_str = this.event.start.format(time_format) + " →";
            } else if (this.event.ends_on_day(this.selected_date)) {
                final_str = "→ " + this.event.end.format(time_format);
            } else {
                final_str = "${isDe ? "Ganztägig (Fortlaufend)" : "All day (Continuing)"}";
            }
        } else {
            final_str = this.event.start.format(time_format) + " – " + this.event.end.format(time_format);
        }

        this.event_time.set_text(final_str);
    }
}
Signals.addSignalMethods(EventRow.prototype);
`;
	return code;
}
