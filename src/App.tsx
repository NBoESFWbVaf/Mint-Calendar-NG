import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { CalendarDays, Check, ChevronRight, Download, Moon, Sun } from 'lucide-react';
import { AppletSettings, CalendarEvent, DEFAULT_SETTINGS, PanelPosition, ReleaseEntry, WeatherSnapshot } from './types/calendar';
import { createInitialEvents } from './data/defaultEvents';
import { CalendarGrid } from './components/CalendarGrid';
import { EventListPanel } from './components/EventListPanel';
import { CinnamonPanelBar } from './components/CinnamonPanelBar';
import { SettingsView } from './components/SettingsView';
import { SourceExportView } from './components/SourceExportView';
import { WeatherPane } from './components/WeatherPane';
import { WeatherRadarPane } from './components/WeatherRadarPane';
import { toDateKey } from './utils/strftime';
import { buildFallbackWeather, fetchLiveWeather, loadCachedWeather } from './utils/weatherService';
import { buildCustomAppletFiles, createZipBlob, getExportZipFilename, triggerFileDownload } from './utils/zipExport';

var SETTINGS_STORAGE_KEY = "cinnamon_calendar_applet_settings_v169";
var EVENTS_STORAGE_KEY = "cinnamon_calendar_applet_events_v1";
var RELEASES_STORAGE_KEY = "cinnamon_calendar_applet_releases_v169";
var DEFAULT_RELEASES = [
	{
		version: "1.6.9",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Luftdruck mit Bezeichnung („Luftdruck“) direkt unterhalb von Luftfeuchtigkeit platziert, Regenwahrscheinlichkeit auf allen 24h-Stundenkacheln im Cinnamon-Applet sichtbar korrigiert (inkl. 0 %-Anzeige ohne Ellipsen-Abschneiden) sowie neue ausklappbare 4. Spalte mit Live-Wetterradar (RainViewer + OpenStreetMap-Karte ohne API-Key, Zoom Z4–Z7 & Animation), die standardmäßig eingeklappt ist und beim Ausklappen automatisch die Terminliste einklappen lässt."
	},
	{
		version: "1.6.8",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Ortsabhängige Mondphasen-Anzeige (alle 8 Phasen: Neumond, Zunehmende Sichel, Zunehmender Halbmond/Erstes Viertel, Zunehmender Mond, Vollmond, Abnehmender Mond, Abnehmender Halbmond/Letztes Viertel, Abnehmende Sichel) direkt unterhalb von Sonnenuntergang ergänzt – inkl. astronomischer Berechnung nach Jean Meeus, automatischer Nord-/Südhalbkugel-Ausrichtung und 8 eigenen Mondphasen-SVG-Icons für Vorschau und Cinnamon."
	},
	{
		version: "1.6.7",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Linux Mint 27 / Cinnamon 6.8 Start-Hotfix: Ungültigen Clutter.ActorAlign-Wert auf St.Button/St.Bin (Fehler „3 is not a valid value for enumeration StAlign“) durch sauberes St.Align im Eltern-Container ersetzt und defensive Prüfungen für this._calendar ergänzt."
	},
	{
		version: "1.6.6",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Schaltflächen zum Anlegen neuer Termine in der Cinnamon-Terminliste ergänzt: „+ Termin“ direkt im Kopf der Terminliste (in System-Akzentfarbe) sowie „+ Ersten Termin erstellen“ im leeren Zustand — öffnet die erkannte Kalender-App (Clockenstein, GNOME Kalender, Evolution, Thunderbird oder Standard-Kalender) direkt am gewählten Datum."
	},
	{
		version: "1.6.5",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Standard-Einstellungen auf die gewünschte Zielkonfiguration aktualisiert (Kalender links 400 px · Termine 500 px · Wetter-Spalte rechts 400 px · Datumsformat „KW %V | %a, %d. %b %Y - %H:%M Uhr“ · DWD/Bright Sky · automatischer Standort mit Fallback Hennickendorf) und 24h-Stundenkacheln in Cinnamon auf vollbreite St.Bin-Karten mit 8 px Innenabstand (Padding) umgestellt."
	},
	{
		version: "1.6.4",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Beschriftungen in Vorschau & Cinnamon vereinheitlicht („Luftfeuchtigkeit“, „Sonnenaufgang“, „Sonnenuntergang“ als eigene Zeilen) sowie weitere Layout-Fehler in Cinnamon behoben: exakte Spaltenausrichtung in der 5-Tage-Tabelle (Wetter zentriert, Regen & Max/Min rechtsbündig über echte St.Align-Zellen), echte 1px-Trennlinien zwischen Tabellenkopf, Tagen und im Terminlisten-Kopf (Variante C), bündige Tabellenränder ohne 8px-Einrückung und größere Blätter-Pfeile (‹/›)."
	},
	{
		version: "1.6.3",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Layout-Parität zur Vorschau in Cinnamon behoben: 5-Tage-Tabellenzeilen als vollbreite reaktive BoxLayout-Zeilen statt zentrierter St.Button (exakte Spaltenausrichtung), Spalte „Wetter“ verbreitert (kein „Wet…“-Abschneiden mehr), explizites Rechtsbündig-Styling für Regen & Max/Min, deutlich größere und gerahmte Blätter-Pfeile (‹/›) sowie Karten-Hintergrund für die 24h-Stundenkacheln und exakte Reihenfolge/Einheit („7 °C / 4 °C · ☂ 65%“) inkl. Trennlinie im Terminlisten-Kopf."
	},
	{
		version: "1.6.2",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Wetteranzeige umfassend überarbeitet: deutlich größere, besser lesbare Schriften in allen Wetteransichten, eigenes mehrfarbiges SVG-Iconset (10 gebündelte icons/weather-*.svg-Dateien für Taskleiste, Popup & Terminliste), volle 24-Stunden-Vorschau (per Pfeilen/Mausrad navigierbar statt nur 5 Std.) sowie tabellarische 5-Tage-Vorhersage mit Heute, Morgen, Übermorgen und ausgeschriebenen Wochentagen (Dienstag, Mittwoch usw.)."
	},
	{
		version: "1.6.1",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Cinnamon-Einstellungen in eigene Reiter (Allgemein, Datum & Kürzel, Wetter) aufgeteilt und Scroll-Fehler unter Linux Mint 22.3 behoben (scrollFix.py entsperrt vertikales Scrollen im Einstellungsfenster dauerhaft und passt die Fensterhöhe sauber an)."
	},
	{
		version: "1.6.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Integriertes Wetter-Modul (inspiriert von weather@mockturtl) ohne API-Key-Pflicht (Open-Meteo mit DWD-ICON-Modell & Deutscher Wetterdienst via Bright Sky inkl. Wetterwarnungen): kombinierte Taskleisten-Anzeige (Wetter links oder rechts vom Datum wählbar, Standard links), Popup-Wetter flexibel als Kompakt-Leiste (oben/unten) oder eigene 3. Spalte (links/rechts) mit Stunden- und 5-Tage-Vorhersage sowie tagesaktuelle Wettervorschau direkt im Kopf der Terminliste für das gewählte Datum."
	},
	{
		version: "1.5.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Vollständige Unterstützung für Linux Mint 27 / Cinnamon 6.8 (Clockenstein): automatische Erkennung und Live-Umschaltung des Kalender-Backends (calendar-backend / calendar-event-backend), asynchrones Nur-Lese-Auslesen von Kalendernamen und Terminzuordnungen aus ~/.local/share/clockenstein/calendars.db (ohne UI-Verzögerung) sowie intelligenter Start von clockenstein-calendar oder gnome-calendar bei voller Abwärtskompatibilität zu EDS (Linux Mint 21–23)."
	},
	{
		version: "1.4.4",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Terminlisten-Kopf zeigt nun relative Tagesnamen (Heute, Morgen, Übermorgen, Gestern, Vorgestern) und kombiniert Datum (20px wie im Kalender) mit der Terminanzahl in einer Zeile; Kalender-Schaltfläche in „Zu heute wechseln“ umbenannt; jedes gewählte Datum folgt jetzt der System-Akzentfarbe."
	},
	{
		version: "1.4.3",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Stabilitäts-Hotfix für Cinnamon-Applet-System & Einstellungen: Fehlerhafte dynamische LayoutManager-Umschaltung beim Öffnen/Schließen (addChrome/untrackChrome in open-state-changed) entfernt, saubere addChrome/removeChrome-Paarung mit visibleInFullscreen:true nach Panel-Mount sowie notify::visible-Schutz ergänzt, sodass das Popup nach Neustart/Login strikt geschlossen bleibt und Einstellungen sowie alle Panel-Applets wieder absolut zuverlässig laufen."
	},
	{
		version: "1.4.2",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Startverhalten behoben: Nach Systemneustart, erneutem Einloggen oder Cinnamon-Reload bleibt das Kalender-Popup geschlossen (wird direkt beim Initialisieren ausgeblendet; Input-Tracking greift erst beim tatsächlichen Öffnen)."
	},
	{
		version: "1.4.1",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Wochentags-Überschriften (Mo–So) exakt horizontal über den Tageszahlen und vertikal auf Höhe von „KW“ zentriert (St.Bin-Zellen auch bei dynamischer Spaltenbreite)."
	},
	{
		version: "1.4.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Wählbare Spaltenposition & 4 visuelle Layout-Vorlagen (Beispielmasken) in den Einstellungen sowie im Cinnamon-Applet (layout-preset): Klassisch (Termine links), Gespiegelt (Kalender links), Kompakt vertikal (Kalender oben · Termine unten) und Termine zuerst (Termine oben · Kalender unten) inkl. Live-Umschaltung."
	},
	{
		version: "1.3.1",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Schließen-Verhalten verfeinert: Beim Klick auf einen Termin in der Terminliste (wenn die Kalender-App geöffnet wird) schließt sich das Applet automatisch; im Übrigen bleibt es offen bis zum erneuten Klick auf die Schaltfläche in der Taskleiste."
	},
	{
		version: "1.3.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Terminlisten-Schriftgrößen exakt an die Vorschau angeglichen (14px Datumsüberschrift & Titel, 11px Monospace-Zeit/Kalendername/Countdown), Terminliste standardmäßig um 50px verbreitert (374px), Spaltenbreiten für Terminliste und Monatskalender in den Einstellungen frei einstellbar und Popup bleibt offen bis zum erneuten Klick auf die Schaltfläche in der Taskleiste (keep-open)."
	},
	{
		version: "1.2.4",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "1:1 Terminliste & Theme-Ecken: Keine erzwungenen 12px-Rundungen mehr (übernimmt Eckenradius des aktiven Themes), EventRow komplett neu aufgebaut mit 8×8 px Kalenderfarbe, Monospace-Zeitformat wie in der Vorschau („Ganztägig · 23. Dez. – 2. Jan.“), Kalendername aus EDS-Quellen („· Feiertage“) und Countdown bis zum Termin („In 20 Tagen“, „Morgen“, „In 25 Min.“, „Läuft gerade“)."
	},
	{
		version: "1.2.3",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Layout- & Farb-Feinschliff: neutraler GTK3-Systemhintergrund statt blaustichigem #22252A, sauberer 2-Zeilen-Umbruch ohne „…“ bei leeren Terminen, exakt vertikal zentrierte KW-Zahlen, echte 1px vertikale Spalten-Trennlinie, angeglichene Header-Höhe und kein leerer Rand mehr am unteren Ende."
	},
	{
		version: "1.2.2",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "GTK3-Systemfarben priorisiert (liest aktives GTK3-Theme aus gtk-3.0/gtk.css & gtk-theme; GTK4-Portal nur noch als Kompatibilitäts-Fallback) und Öffnen-Lag behoben (42 gepoolte Tageszellen ohne Actor-Leak, gecachtes Theme-Rendering, kein erzwungener DBus-Refetch beim Öffnen)."
	},
	{
		version: "1.2.1",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Echte Cinnamon-Systemfarben: Im Modus „System (Automatisch)“ behält das Popup Hintergrund und Rahmen deines aktiven Cinnamon-Themes und liest die echte System-Akzentfarbe live aus .calendar-today (inkl. Mint-Y/Mint-L-Fallback)."
	},
	{
		version: "1.2.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Dynamischer Hell-/Dunkel-Modus (Auto / Hell / Dunkel) im exportierten Cinnamon-Applet (Dual-Theme stylesheet.css + theme-mode in settings-schema.json + Live-Systemerkennung) sowie in der Web-Vorschau."
	},
	{
		version: "1.1.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "1:1 Vorschau-Design (eigenes stylesheet.css für Hell/Dunkel), sichtbare 5×5 px Terminpunkte im Monatskalender + 42-Tage-Abruf korrigiert, Link „Datum- und Zeiteinstellungen“ entfernt."
	},
	{
		version: "1.0.1",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Kompatibilitätsschutz ergänzt: optionaler Import für imports.misc.loginManager, sicherer calendar-backend-Check, eindeutiger GTypeName für LatchedWidthBin und Versionierung in metadata.json."
	},
	{
		version: "1.0.0",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		notes: "Erstveröffentlichung auf Basis von calendar@cinnamon.org (Linux Mint)."
	}
];
function loadReleases() {
	try {
		const raw = localStorage.getItem(RELEASES_STORAGE_KEY);
		if (!raw) return DEFAULT_RELEASES;
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RELEASES;
	} catch {
		return DEFAULT_RELEASES;
	}
}
function loadSettings() {
	try {
		const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
		if (raw) return {
			...DEFAULT_SETTINGS,
			...JSON.parse(raw)
		};
		const prevRaw = localStorage.getItem("cinnamon_calendar_applet_settings_v168") || localStorage.getItem("cinnamon_calendar_applet_settings_v167") || localStorage.getItem("cinnamon_calendar_applet_settings_v166") || localStorage.getItem("cinnamon_calendar_applet_settings_v165") || localStorage.getItem("cinnamon_calendar_applet_settings_v164");
		if (prevRaw) {
			const prev = JSON.parse(prevRaw);
			return {
				...DEFAULT_SETTINGS,
				...prev,
				customVersion: DEFAULT_SETTINGS.customVersion
			};
		}
		return DEFAULT_SETTINGS;
	} catch {
		return DEFAULT_SETTINGS;
	}
}
function loadEvents() {
	try {
		const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
		if (!raw) return createInitialEvents();
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialEvents();
	} catch {
		return createInitialEvents();
	}
}
export default function App() {
	const [settings, setSettings] = import_react.useState<AppletSettings>(loadSettings);
	const [events, setEvents] = import_react.useState<CalendarEvent[]>(loadEvents);
	const [releases, setReleases] = import_react.useState<ReleaseEntry[]>(loadReleases);
	const [now, setNow] = import_react.useState(() => /* @__PURE__ */ new Date());
	const [selectedDate, setSelectedDate] = import_react.useState(() => /* @__PURE__ */ new Date());
	const [isPopupOpen, setIsPopupOpen] = import_react.useState(true);
	const [activeView, setActiveView] = import_react.useState("applet");
	const [weather, setWeather] = import_react.useState<WeatherSnapshot>(() => {
		const cached = loadCachedWeather();
		if (cached) return cached;
		return buildFallbackWeather(settings.weatherLocation, settings.weatherProvider);
	});
	const [weatherLoading, setWeatherLoading] = import_react.useState(false);
	const [weatherRefreshNonce, setWeatherRefreshNonce] = import_react.useState(0);
	const [isRadarExpanded, setIsRadarExpanded] = import_react.useState(false);
	const [systemPrefersDark, setSystemPrefersDark] = import_react.useState(() => typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)").matches : false);
	const isDe = settings.locale === "de-DE";
	const resolvedTheme = settings.theme === "auto" ? systemPrefersDark ? "dark" : "light" : settings.theme;
	import_react.useEffect(() => {
		if (!settings.weatherEnabled) return;
		let cancelled = false;
		const runFetch = async () => {
			setWeatherLoading(true);
			try {
				const fresh = await fetchLiveWeather({
					provider: settings.weatherProvider,
					location: settings.weatherLocation,
					autoLocation: settings.weatherAutoLocation,
					locale: settings.locale
				});
				if (!cancelled) setWeather(fresh);
			} catch {} finally {
				if (!cancelled) setWeatherLoading(false);
			}
		};
		const debounceTimer = window.setTimeout(() => {
			runFetch();
		}, 350);
		const refreshMs = Math.max(10, settings.weatherRefreshMinutes || 20) * 60 * 1e3;
		const intervalId = window.setInterval(() => {
			runFetch();
		}, refreshMs);
		return () => {
			cancelled = true;
			window.clearTimeout(debounceTimer);
			window.clearInterval(intervalId);
		};
	}, [
		settings.weatherEnabled,
		settings.weatherProvider,
		settings.weatherLocation,
		settings.weatherAutoLocation,
		settings.locale,
		settings.weatherRefreshMinutes,
		weatherRefreshNonce
	]);
	const handleRefreshWeather = () => {
		setWeatherRefreshNonce((n) => n + 1);
	};
	const selectedDayWeather = import_react.useMemo(() => {
		if (!settings.weatherEnabled || !weather) return null;
		const key = toDateKey(selectedDate);
		return weather.daily.find((d) => d.dateKey === key) || null;
	}, [
		settings.weatherEnabled,
		weather,
		selectedDate
	]);
	const handleSelectDateKey = (dateKey: string) => {
		const [y, m, d] = dateKey.split("-").map((n: string) => parseInt(n, 10));
		if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) setSelectedDate(new Date(y, m - 1, d));
	};
	import_react.useEffect(() => {
		if (typeof window === "undefined" || !window.matchMedia) return;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = (ev: MediaQueryListEvent) => setSystemPrefersDark(ev.matches);
		setSystemPrefersDark(mq.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);
	import_react.useEffect(() => {
		const id = window.setInterval(() => {
			setNow(/* @__PURE__ */ new Date());
		}, 1e3);
		return () => window.clearInterval(id);
	}, []);
	import_react.useEffect(() => {
		const isDark = resolvedTheme === "dark";
		document.documentElement.classList.toggle("dark", isDark);
		document.documentElement.style.colorScheme = resolvedTheme;
	}, [resolvedTheme]);
	import_react.useEffect(() => {
		try {
			localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
		} catch {}
	}, [settings]);
	import_react.useEffect(() => {
		try {
			localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
		} catch {}
	}, [events]);
	import_react.useEffect(() => {
		try {
			localStorage.setItem(RELEASES_STORAGE_KEY, JSON.stringify(releases));
		} catch {}
	}, [releases]);
	import_react.useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			const target = e.target as HTMLElement | null;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
			const key = e.key.toLowerCase();
			if (settings.keyOpen === "Alt+C" && e.altKey && !e.ctrlKey && key === "c" || settings.keyOpen === "Alt+K" && e.altKey && !e.ctrlKey && key === "k" || settings.keyOpen === "Ctrl+Shift+C" && e.ctrlKey && e.shiftKey && key === "c") {
				e.preventDefault();
				setActiveView("applet");
				setIsPopupOpen((open) => {
					const next = !open;
					if (next) setSelectedDate(/* @__PURE__ */ new Date());
					return next;
				});
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [settings.keyOpen]);
	const updateSettings = (patch: Partial<AppletSettings>) => {
		setSettings((prev) => ({
			...prev,
			...patch
		}));
	};
	const resetSettings = () => {
		setSettings(DEFAULT_SETTINGS);
	};
	const handleTogglePopup = () => {
		setIsPopupOpen((prev) => {
			const next = !prev;
			if (next) setSelectedDate(/* @__PURE__ */ new Date());
			return next;
		});
	};
	const handleSaveEvent = (evt: CalendarEvent) => {
		setEvents((prev) => {
			if (prev.some((item) => item.id === evt.id)) return prev.map((item) => item.id === evt.id ? evt : item);
			return [...prev, evt];
		});
	};
	const handleDeleteEvent = (id: string) => {
		setEvents((prev) => prev.filter((item) => item.id !== id));
	};
	const handleAddRelease = (entry: ReleaseEntry) => {
		setReleases((prev) => [entry, ...prev]);
	};
	const handleDeleteRelease = (index: number) => {
		setReleases((prev) => prev.filter((_, idx) => idx !== index));
	};
	const handleQuickExportZip = () => {
		const files = buildCustomAppletFiles(settings, releases);
		triggerFileDownload(createZipBlob(settings.customUuid.trim() || "calendar-custom@meinapplet.org", files.map((f) => ({
			name: f.name,
			content: f.content
		}))), getExportZipFilename(settings));
	};
	const popupPlacementClass = import_react.useMemo(() => {
		switch (settings.panelPosition) {
			case "top": return "items-start justify-end pt-4 pr-4";
			case "left": return "items-end justify-start pb-4 pl-4";
			case "right": return "items-end justify-end pb-4 pr-4";
			default: return "items-end justify-end pb-4 pr-4";
		}
	}, [settings.panelPosition]);
	const stageFlexDirection = import_react.useMemo(() => {
		switch (settings.panelPosition) {
			case "top": return "flex-col";
			case "left": return "flex-row";
			case "right": return "flex-row-reverse";
			default: return "flex-col-reverse";
		}
	}, [settings.panelPosition]);
	const navItems = [
		{
			id: "applet",
			label: isDe ? "Kalender-Applet" : "Calendar Applet"
		},
		{
			id: "settings",
			label: isDe ? "Einstellungen" : "Settings"
		},
		{
			id: "export",
			label: isDe ? "Quellcode & Export" : "Source & Export"
		}
	];
	const panelPositions: { id: PanelPosition; label: string }[] = [
		{
			id: "bottom",
			label: isDe ? "Unten" : "Bottom"
		},
		{
			id: "top",
			label: isDe ? "Oben" : "Top"
		},
		{
			id: "left",
			label: isDe ? "Links" : "Left"
		},
		{
			id: "right",
			label: isDe ? "Rechts" : "Right"
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen flex flex-col bg-[#F4F5F6] text-[#1A1D21] dark:bg-[#16181B] dark:text-[#ECEEF1] transition-colors duration-150",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("header", {
			className: "sticky top-0 z-20 bg-white/95 dark:bg-[#1B1E22]/95 backdrop-blur-xs border-b border-neutral-200 dark:border-neutral-800",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setActiveView("applet"),
						className: "font-display text-base font-bold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] rounded",
						children: "Cinnamon Calendar"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
						"aria-label": isDe ? "Hauptnavigation" : "Primary navigation",
						className: "flex items-center gap-6 overflow-x-auto",
						children: navItems.map((item) => {
							const active = activeView === item.id;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => setActiveView(item.id),
								className: `relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none ${active ? "text-neutral-900 dark:text-neutral-100" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"}`,
								children: [item.label, active && /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "absolute left-0 right-0 bottom-0 h-0.5 bg-[#4E9A3F] dark:bg-[#6FBF5E]" })]
							}, item.id);
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex items-center shrink-0",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: handleQuickExportZip,
							className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#4E9A3F] hover:bg-[#438736] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-3.5 h-3.5" }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "hidden sm:inline",
									children: isDe ? "Applet herunterladen" : "Download Applet"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "sm:hidden",
									children: "ZIP"
								})
							]
						})
					})
				]
			})
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
			className: "flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8",
			children: [
				activeView === "applet" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 text-balance",
							children: settings.customName || "Cinnamon Calendar"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400",
							children: [
								isDe ? "Basiert auf " : "Built from ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-neutral-700 dark:text-neutral-300",
									children: "calendar@cinnamon.org"
								}),
								" · ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono tabular-nums text-neutral-700 dark:text-neutral-300",
									children: ["v", settings.customVersion || "1.0.1"]
								}),
								" · ",
								isDe ? `Tastenkürzel ${settings.keyOpen}` : `Shortcut ${settings.keyOpen}`,
								" · ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "tabular-nums",
									children: [
										events.length,
										" ",
										isDe ? "Termine gespeichert" : "saved events"
									]
								})
							]
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "inline-flex items-center gap-0.5 p-1 bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-lg",
									role: "group",
									"aria-label": isDe ? "Leisten-Position" : "Panel orientation",
									children: panelPositions.map((pos) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => updateSettings({ panelPosition: pos.id }),
										className: `px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.panelPosition === pos.id ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"}`,
										children: pos.label
									}, pos.id))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => updateSettings({ showEvents: !settings.showEvents }),
									className: `px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${settings.showEvents ? "bg-white dark:bg-[#1E2126] border-[#4E9A3F]/60 text-[#36752A] dark:text-[#82D470]" : "bg-white dark:bg-[#1E2126] border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400"}`,
									children: [
										isDe ? "Termine" : "Events",
										": ",
										settings.showEvents ? isDe ? "An" : "On" : isDe ? "Aus" : "Off"
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => updateSettings({ showWeekNumbers: !settings.showWeekNumbers }),
									className: `px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${settings.showWeekNumbers ? "bg-white dark:bg-[#1E2126] border-[#4E9A3F]/60 text-[#36752A] dark:text-[#82D470]" : "bg-white dark:bg-[#1E2126] border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400"}`,
									children: [
										isDe ? "KW" : "Wk",
										": ",
										settings.showWeekNumbers ? isDe ? "An" : "On" : isDe ? "Aus" : "Off"
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => updateSettings({ theme: resolvedTheme === "dark" ? "light" : "dark" }),
									title: settings.theme === "auto" ? isDe ? `System-Modus aktiv (${resolvedTheme === "dark" ? "Dunkel" : "Hell"}) — klicken zum Umschalten` : `System mode (${resolvedTheme}) — click to toggle` : isDe ? "Hell/Dunkel umschalten" : "Toggle light/dark theme",
									"aria-label": isDe ? "Hell/Dunkel umschalten" : "Toggle light/dark theme",
									className: "inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap",
									children: [resolvedTheme === "dark" ? /* @__PURE__ */ import_jsx_runtime.jsx(Sun, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Moon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: settings.theme === "auto" ? "Auto" : resolvedTheme === "dark" ? isDe ? "Dunkel" : "Dark" : isDe ? "Hell" : "Light" })]
								})
							]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex ${stageFlexDirection} bg-[#E7ECE8] dark:bg-[#1B201E] min-h-[560px]`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CinnamonPanelBar, {
							now,
							settings,
							weather,
							isPopupOpen,
							onTogglePopup: handleTogglePopup
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							onClick: (e: React.MouseEvent<HTMLDivElement>) => {
								if (!settings.keepOpen && isPopupOpen && e.target === e.currentTarget) setIsPopupOpen(false);
							},
							className: `relative flex-1 flex p-4 sm:p-6 overflow-x-auto ${popupPlacementClass}`,
							style: { backgroundImage: resolvedTheme === "dark" ? "radial-gradient(circle at 18% 22%, rgba(95, 166, 82, 0.10), transparent 48%), radial-gradient(circle at 82% 78%, rgba(56, 88, 72, 0.14), transparent 52%)" : "radial-gradient(circle at 18% 22%, rgba(78, 154, 63, 0.09), transparent 48%), radial-gradient(circle at 82% 78%, rgba(90, 128, 108, 0.08), transparent 52%)" },
							children: isPopupOpen ? (() => {
								const preset = settings.layoutPreset || "calendar-left";
								const isStacked = preset === "events-bottom" || preset === "events-top";
								const showRadarColumn = settings.weatherEnabled;
								const radarExpanded = showRadarColumn && isRadarExpanded;
								const radarRailWidth = 38;
								const eventsCollapsedByRadar = settings.showEvents && radarExpanded;
								const effectiveEventsWidth = !settings.showEvents ? 0 : eventsCollapsedByRadar ? radarRailWidth : settings.eventsColumnWidth;
								const stackedWidth = Math.max(settings.eventsColumnWidth, settings.calendarColumnWidth);
								const baseMainWidth = !settings.showEvents ? settings.calendarColumnWidth : isStacked ? stackedWidth : effectiveEventsWidth + settings.calendarColumnWidth + 1;
								const wMode = settings.weatherEnabled ? settings.weatherPopupMode : "hidden";
								const isWeatherBanner = wMode === "banner-top" || wMode === "banner-bottom";
								const isWeatherColumn = wMode === "column-left" || wMode === "column-right";
								const wColWidth = Math.max(240, Math.min(460, settings.weatherColumnWidth || 400));
								const radarExpandedWidth = Math.max(360, Math.min(540, settings.showEvents ? settings.eventsColumnWidth : 460));
								const effectiveRadarWidth = !showRadarColumn ? 0 : radarExpanded ? radarExpandedWidth : radarRailWidth;
								const coreWidth = isWeatherColumn ? baseMainWidth + wColWidth + 1 : baseMainWidth;
								const popupMaxWidth = showRadarColumn ? coreWidth + effectiveRadarWidth + 1 : coreWidth;
								const eventsFirst = preset === "events-left" || preset === "events-top";
								const eventsPane = settings.showEvents ? (eventsCollapsedByRadar ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: isStacked ? `w-full ${eventsFirst ? "border-b border-neutral-200 dark:border-neutral-800" : "border-t border-neutral-200 dark:border-neutral-800"}` : `w-full md:w-[38px] md:shrink-0 ${eventsFirst ? "border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800" : "border-t md:border-t-0 md:border-l border-neutral-200 dark:border-neutral-800"}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setIsRadarExpanded(false),
										title: isDe ? "Terminliste ausklappen (Wetterradar wird eingeklappt)" : "Expand Event List (collapses Weather Radar)",
										"aria-label": isDe ? "Terminliste ausklappen" : "Expand Event List",
										"aria-expanded": false,
										className: "w-full h-full min-h-[40px] md:min-h-0 flex md:flex-col items-center justify-center gap-2 px-3 py-2 md:px-0 md:py-4 bg-neutral-50/90 dark:bg-[#1C1F24] hover:bg-neutral-100 dark:hover:bg-white/[0.06] text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer select-none",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-4 h-4 shrink-0 text-[#4E9A3F] dark:text-[#6FBF5E] hidden md:block" }),
											/* @__PURE__ */ import_jsx_runtime.jsx(CalendarDays, { className: "w-4 h-4 shrink-0 text-[#4E9A3F] dark:text-[#6FBF5E]" }),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: `text-xs font-semibold tracking-wider uppercase whitespace-nowrap ${isStacked ? "" : "md:[writing-mode:vertical-rl] md:rotate-180"}`,
												children: isDe ? "Terminliste" : "Events"
											})
										]
									})
								}, "events-collapsed") : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: isStacked ? `w-full p-5 min-w-0 ${eventsFirst ? "border-b border-neutral-200 dark:border-neutral-800" : "border-t border-neutral-200 dark:border-neutral-800"}` : `w-full md:w-[var(--events-col-w)] md:shrink-0 p-5 min-w-0 ${eventsFirst ? "border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800" : "border-t md:border-t-0 md:border-l border-neutral-200 dark:border-neutral-800"}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(EventListPanel, {
										selectedDate,
										now,
										events,
										settings,
										selectedDayWeather,
										compact: isStacked,
										onSaveEvent: handleSaveEvent,
										onDeleteEvent: handleDeleteEvent
									})
								}, "events")) : null;
								const calendarPane = /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: isStacked ? "w-full p-5 min-w-0" : "w-full md:w-[var(--cal-col-w)] md:flex-1 p-5 min-w-0",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(CalendarGrid, {
										selectedDate,
										today: now,
										events,
										settings,
										onSelectDate: setSelectedDate,
										onResetToday: () => setSelectedDate(/* @__PURE__ */ new Date())
									})
								}, "calendar");
								const mainSection = /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: `flex-1 min-w-0 ${isStacked ? "flex flex-col" : "flex flex-col md:flex-row"}`,
									children: eventsFirst ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [eventsPane, calendarPane] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [calendarPane, eventsPane] })
								});
								const weatherBannerNode = isWeatherBanner ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: wMode === "banner-top" ? "border-b border-neutral-200 dark:border-neutral-800" : "border-t border-neutral-200 dark:border-neutral-800",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(WeatherPane, {
										weather,
										settings,
										selectedDate,
										isLoading: weatherLoading,
										mode: "banner",
										onRefresh: handleRefreshWeather,
										onSelectDateKey: handleSelectDateKey
									})
								}) : null;
								const weatherColumnNode = isWeatherColumn ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: `w-full lg:w-[var(--weather-col-w)] lg:shrink-0 min-w-0 ${wMode === "column-left" ? "border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800" : "border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-neutral-800"}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(WeatherPane, {
										weather,
										settings,
										selectedDate,
										isLoading: weatherLoading,
										mode: "column",
										onRefresh: handleRefreshWeather,
										onSelectDateKey: handleSelectDateKey
									})
								}) : null;
								const coreSection = isWeatherColumn ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex-1 min-w-0 flex flex-col lg:flex-row",
									children: wMode === "column-left" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [weatherColumnNode, mainSection] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [mainSection, weatherColumnNode] })
								}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex-1 min-w-0 flex flex-col",
									children: [
										wMode === "banner-top" && weatherBannerNode,
										mainSection,
										wMode === "banner-bottom" && weatherBannerNode
									]
								});
								const radarColumnNode = showRadarColumn ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: `w-full ${radarExpanded ? "lg:w-[var(--radar-col-w)]" : "lg:w-[38px]"} lg:shrink-0 min-w-0 border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-neutral-800`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(WeatherRadarPane, {
										weather,
										settings,
										isDark: resolvedTheme === "dark",
										expanded: radarExpanded,
										onToggleExpanded: () => setIsRadarExpanded((v) => !v)
									})
								}) : null;
								return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									role: "dialog",
									"aria-label": isDe ? "Kalender-Applet Menü" : "Calendar Applet Menu",
									style: {
										"--events-col-w": `${settings.eventsColumnWidth}px`,
										"--cal-col-w": `${settings.calendarColumnWidth}px`,
										"--weather-col-w": `${wColWidth}px`,
										"--radar-col-w": `${radarExpandedWidth}px`,
										maxWidth: `${popupMaxWidth}px`
									} as React.CSSProperties,
									className: "w-full bg-white dark:bg-[#22252A] border border-neutral-200/90 dark:border-neutral-700/80 rounded-sm shadow-[0_14px_38px_rgba(0,0,0,0.12)] dark:shadow-[0_18px_46px_rgba(0,0,0,0.45)] overflow-hidden",
									children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-col lg:flex-row",
										children: [coreSection, radarColumnNode]
									})
								});
							})() : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "m-auto text-center px-6 py-8",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm font-medium text-neutral-700 dark:text-neutral-300",
										children: isDe ? "Das Kalender-Popup ist eingeklappt." : "The calendar popup is minimized."
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-1 text-xs text-neutral-500 dark:text-neutral-400",
										children: isDe ? `Klicke auf die Uhr in der Leiste oder drücke ${settings.keyOpen}, um es zu öffnen.` : `Click the clock in the panel or press ${settings.keyOpen} to open it.`
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: handleTogglePopup,
										className: "mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-[#4E9A3F] hover:bg-[#438736] text-white transition-colors cursor-pointer",
										children: isDe ? "Kalender öffnen" : "Open Calendar"
									})
								]
							})
						})]
					})]
				}),
				activeView === "settings" && /* @__PURE__ */ import_jsx_runtime.jsx(SettingsView, {
					settings,
					now,
					weather,
					weatherLoading,
					onRefreshWeather: handleRefreshWeather,
					onUpdateSettings: updateSettings,
					onResetSettings: resetSettings
				}),
				activeView === "export" && /* @__PURE__ */ import_jsx_runtime.jsx(SourceExportView, {
					settings,
					releases,
					onUpdateSettings: updateSettings,
					onAddRelease: handleAddRelease,
					onDeleteRelease: handleDeleteRelease
				})
			]
		})]
	});
}
