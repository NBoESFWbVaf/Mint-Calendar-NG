import { AppletSettings, ReleaseEntry } from '../types/calendar';
import { buildCinnamonStylesheet, buildCustomAppletJs, buildCustomCalendarJs, patchEventViewJs } from './cinnamonTemplateBuilder';
import { buildCustomWeatherJs } from './cinnamonWeatherBuilder';
import { MOON_PHASE_ASSETS } from './moonPhase';
import { WEATHER_ICON_ASSETS } from './weatherIcons';

export interface RawUpstreamFiles {
  appletJsRaw: string;
  calendarJsRaw: string;
  eventViewJsRaw: string;
  metadataJsonRaw: string;
  settingsSchemaRaw: string;
}

export interface GeneratedAppletFile {
  name: string;
  content: string;
  originalContent: string;
  customized: boolean;
  language: 'json' | 'javascript' | 'markdown' | 'css' | 'python' | 'svg';
  description: string;
}

function buildScrollFixPy(): string {
	return `#!/usr/bin/python3
"""
Unlocks vertical scrolling in Cinnamon's xlet-settings.py dialog (Linux Mint 22.3+).
Fixes the upstream xlet-settings.py issue where Gtk.ScrolledWindow remains at
PolicyType.NEVER and prevents scrolling when switching tabs or resizing the window.
"""

import gi
gi.require_version("Gtk", "3.0")
from gi.repository import Gtk, Gdk, GLib

try:
    from xapp.SettingsWidgets import SettingsWidget
except ImportError:
    from SettingsWidgets import SettingsWidget


class ScrollEnabler(SettingsWidget):
    def __init__(self, info, key, settings):
        super().__init__()
        self._applied = False
        self.set_no_show_all(True)
        self.hide()
        GLib.idle_add(self._apply_scroll_fix)

    def _apply_scroll_fix(self):
        if self._applied:
            return False
        try:
            # Hide the dummy ListBoxRow / ListBox / VBox wrapper created by SettingsSection.add_row()
            row = self.get_parent()
            if row is not None:
                list_box = row.get_parent()
                if list_box is not None:
                    vbox = list_box.get_parent()
                    if vbox is not None and isinstance(vbox, Gtk.Box):
                        vbox.set_no_show_all(True)
                        vbox.hide()
                    list_box.set_no_show_all(True)
                    list_box.hide()
                row.set_no_show_all(True)
                row.hide()

            scw = None
            page_stack = None
            win = None
            node = self.get_parent()
            while node is not None:
                if isinstance(node, Gtk.Stack):
                    try:
                        node.set_vhomogeneous(False)
                    except Exception:
                        pass
                    if page_stack is None:
                        page_stack = node
                elif isinstance(node, Gtk.ScrolledWindow) and scw is None:
                    scw = node
                elif isinstance(node, Gtk.Window) and win is None:
                    win = node
                node = node.get_parent()

            if scw is not None:
                scw.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
                if hasattr(scw, "set_propagate_natural_height"):
                    scw.set_propagate_natural_height(False)
                if page_stack is not None:
                    def _on_tab_changed(_stack, _pspec):
                        try:
                            vadj = scw.get_vadjustment()
                            if vadj is not None:
                                vadj.set_value(vadj.get_lower())
                        except Exception:
                            pass
                    page_stack.connect("notify::visible-child", _on_tab_changed)

            if win is not None:
                try:
                    win.set_resizable(True)
                    max_h = 680
                    gdk_win = win.get_window()
                    if gdk_win is not None:
                        display = Gdk.Display.get_default()
                        if display is not None:
                            monitor = display.get_monitor_at_window(gdk_win)
                            if monitor is not None:
                                work_h = monitor.get_workarea().height
                                if work_h > 300:
                                    max_h = min(680, work_h - 100)
                    alloc = win.get_allocation()
                    if alloc.height > max_h or alloc.height < 420:
                        win.resize(max(780, min(900, alloc.width or 800)), max(560, max_h))
                except Exception:
                    pass

            self._applied = True
        except Exception:
            pass
        return False
`;
}
export function bumpSemver(version: string, part: 'major' | 'minor' | 'patch'): string {
	const parts = version.trim().replace(/^v/i, "").split(".").map((n) => parseInt(n, 10));
	let major = Number.isFinite(parts[0]) ? parts[0] : 1;
	let minor = Number.isFinite(parts[1]) ? parts[1] : 0;
	let patch = Number.isFinite(parts[2]) ? parts[2] : 0;
	if (part === "major") {
		major += 1;
		minor = 0;
		patch = 0;
	} else if (part === "minor") {
		minor += 1;
		patch = 0;
	} else patch += 1;
	return `${major}.${minor}.${patch}`;
}
export function getExportZipFilename(settings: AppletSettings): string {
	return `${settings.customUuid.trim() || "calendar-custom@meinapplet.org"}-v${(settings.customVersion || "1.6.9").trim().replace(/^v/i, "")}.zip`;
}
export function buildCustomAppletFilesFromRaw(settings: AppletSettings, raw: RawUpstreamFiles, releases: ReleaseEntry[] = []): GeneratedAppletFile[] {
	const safeUuid = settings.customUuid.trim() || "calendar-custom@meinapplet.org";
	const safeName = settings.customName.trim() || "Mein Kalender-Applet";
	const safeVersion = (settings.customVersion || "1.6.9").trim().replace(/^v/i, "");
	const safeDesc = settings.customDescription.trim() || "Eigenes Cinnamon-Kalender-Applet auf Basis von calendar@cinnamon.org";
	const safeIcon = settings.customIcon.trim() || "gnome-calendar";
	const safeEventsWidth = Math.max(240, Math.min(650, Math.round(settings.eventsColumnWidth || 500)));
	const safeCalendarWidth = Math.max(280, Math.min(560, Math.round(settings.calendarColumnWidth || 400)));
	const safeKeepOpen = settings.keepOpen !== false;
	const safeLayoutPreset = settings.layoutPreset || "calendar-left";
	const safeWeatherEnabled = settings.weatherEnabled !== false;
	const safeWeatherProvider = settings.weatherProvider || "brightsky";
	const safeWeatherAutoLoc = settings.weatherAutoLocation !== false;
	const safeWeatherLocation = (settings.weatherLocation || "Hennickendorf").trim() || "Hennickendorf";
	const safeWeatherShowInPanel = settings.weatherShowInPanel !== false;
	const safeWeatherPanelPos = settings.weatherPanelPosition || "left";
	const safeWeatherShowCondPanel = settings.weatherShowConditionInPanel !== false;
	const safeWeatherPopupMode = settings.weatherPopupMode || "column-right";
	const safeWeatherColWidth = Math.max(240, Math.min(460, Math.round(settings.weatherColumnWidth || 400)));
	const safeWeatherShowDailyInEvents = settings.weatherShowDailyInEvents !== false;
	const safeWeatherTempUnit = settings.weatherTempUnit || "celsius";
	const safeWeatherWindUnit = settings.weatherWindUnit || "kmh";
	const safeWeatherRefresh = Math.max(10, Math.min(120, Math.round(settings.weatherRefreshMinutes || 20)));
	const customMetadata = JSON.stringify({
		uuid: safeUuid,
		name: safeName,
		version: safeVersion,
		description: safeDesc,
		icon: safeIcon,
		"max-instances": -1
	}, null, 2) + "\n";
	let customSchema = raw.settingsSchemaRaw;
	try {
		const parsed = JSON.parse(raw.settingsSchemaRaw);
		const isEn = settings.locale === "en-US";
		if (parsed["show-events"]) {
			parsed["show-events"].default = settings.showEvents;
			parsed["show-events"].description = isEn ? "Show calendar events" : "Kalendertermine anzeigen";
		}
		if (parsed["show-week-numbers"]) {
			parsed["show-week-numbers"].default = settings.showWeekNumbers;
			parsed["show-week-numbers"].description = isEn ? "Show week numbers in calendar" : "Kalenderwochen im Kalender anzeigen";
		}
		if (parsed["use-custom-format"]) {
			parsed["use-custom-format"].default = settings.useCustomFormat;
			parsed["use-custom-format"].description = isEn ? "Use a custom date format" : "Benutzerdefiniertes Datumsformat verwenden";
		}
		if (parsed["custom-format"]) {
			parsed["custom-format"].default = settings.customFormat;
			parsed["custom-format"].description = isEn ? "Date format" : "Datumsformat in der Leiste";
		}
		if (parsed["custom-tooltip-format"]) {
			parsed["custom-tooltip-format"].default = settings.customTooltipFormat;
			parsed["custom-tooltip-format"].description = isEn ? "Date format for tooltip" : "Datumsformat für Tooltip";
		}
		if (parsed["format-button"]) parsed["format-button"].description = isEn ? "Show information on date format syntax" : "Hilfe zur Datumsformat-Syntax anzeigen";
		if (parsed["keyOpen"]) {
			parsed["keyOpen"].default = settings.cinnamonKeyOpen || "<Super>c";
			parsed["keyOpen"].description = isEn ? "Show calendar" : "Kalender öffnen / schließen";
		}
		const ordered = {
			layout: {
				type: "layout",
				pages: [
					"page-general",
					"page-datetime",
					"page-weather"
				],
				"page-general": {
					type: "page",
					title: isEn ? "General" : "Allgemein",
					sections: ["section-display", "section-layout"]
				},
				"page-datetime": {
					type: "page",
					title: isEn ? "Date & Shortcuts" : "Datum & Kürzel",
					sections: ["section-format", "section-shortcuts"]
				},
				"page-weather": {
					type: "page",
					title: isEn ? "Weather" : "Wetter",
					sections: [
						"section-weather-source",
						"section-weather-display",
						"section-weather-units"
					]
				},
				"section-display": {
					type: "section",
					title: isEn ? "Display & Behavior" : "Anzeige & Verhalten",
					keys: [
						"theme-mode",
						"keep-open",
						"show-events",
						"show-week-numbers",
						"scroll-enabler"
					]
				},
				"section-layout": {
					type: "section",
					title: isEn ? "Column Position & Widths" : "Spaltenposition & Breiten",
					keys: [
						"layout-preset",
						"events-column-width",
						"calendar-column-width"
					]
				},
				"section-format": {
					type: "section",
					title: isEn ? "Custom Date Format" : "Benutzerdefiniertes Datumsformat",
					keys: [
						"use-custom-format",
						"custom-format",
						"custom-tooltip-format",
						"format-button"
					]
				},
				"section-shortcuts": {
					type: "section",
					title: isEn ? "Keyboard Shortcuts" : "Tastenkürzel",
					keys: ["keyOpen"]
				},
				"section-weather-source": {
					type: "section",
					title: isEn ? "Weather Provider & Location" : "Wetterquelle & Standort",
					keys: [
						"weather-enabled",
						"weather-provider",
						"weather-auto-location",
						"weather-location",
						"weather-refresh-interval"
					]
				},
				"section-weather-display": {
					type: "section",
					title: isEn ? "Panel & Popup Display" : "Taskleiste & Popup-Ansicht",
					dependency: "weather-enabled",
					keys: [
						"weather-show-in-panel",
						"weather-panel-position",
						"weather-show-condition-in-panel",
						"weather-popup-mode",
						"weather-column-width",
						"weather-show-daily-in-events"
					]
				},
				"section-weather-units": {
					type: "section",
					title: isEn ? "Units" : "Einheiten",
					dependency: "weather-enabled",
					keys: ["weather-temp-unit", "weather-wind-unit"]
				}
			},
			"scroll-enabler": {
				type: "custom",
				file: "scrollFix.py",
				widget: "ScrollEnabler"
			},
			"theme-mode": {
				type: "combobox",
				default: "auto",
				description: isEn ? "Color theme" : "Farbschema (Hell / Dunkel)",
				options: isEn ? {
					"System (Auto)": "auto",
					Light: "light",
					Dark: "dark"
				} : {
					"System (Automatisch)": "auto",
					Hell: "light",
					Dunkel: "dark"
				},
				tooltip: isEn ? "Choose automatic system theme detection or force Light / Dark mode." : "Folgt automatisch dem Linux-Mint-Systemdesign oder erzwingt Hell bzw. Dunkel."
			},
			"keep-open": {
				type: "switch",
				default: safeKeepOpen,
				description: isEn ? "Keep calendar open until panel button is clicked again" : "Kalender offen halten bis erneut auf die Leiste geklickt wird",
				tooltip: isEn ? "Keeps the calendar popup visible while you work in other windows until you click the panel clock again." : "Lässt das Kalender-Popup dauerhaft geöffnet (ohne andere Fenster zu blockieren), bis erneut auf die Schaltfläche in der Taskleiste geklickt wird."
			},
			"show-events": parsed["show-events"],
			"show-week-numbers": parsed["show-week-numbers"],
			"layout-preset": {
				type: "combobox",
				default: safeLayoutPreset,
				description: isEn ? "Column position & layout" : "Spaltenposition & Layout-Vorlage",
				options: isEn ? {
					"Classic (Events left · Calendar right)": "events-left",
					"Mirrored (Calendar left · Events right)": "calendar-left",
					"Stacked vertical (Calendar top · Events bottom)": "events-bottom",
					"Events first (Events top · Calendar bottom)": "events-top"
				} : {
					"Klassisch (Termine links · Kalender rechts)": "events-left",
					"Gespiegelt (Kalender links · Termine rechts)": "calendar-left",
					"Kompakt vertikal (Kalender oben · Termine unten)": "events-bottom",
					"Termine zuerst (Termine oben · Kalender unten)": "events-top"
				},
				tooltip: isEn ? "Choose how the event list and month calendar are arranged inside the popup." : "Legt fest, ob Monatskalender und Terminliste nebeneinander (links/rechts) oder untereinander angeordnet werden."
			},
			"events-column-width": {
				type: "spinbutton",
				default: safeEventsWidth,
				min: 240,
				max: 650,
				step: 5,
				units: "px",
				description: isEn ? "Events column width" : "Breite der Terminliste",
				tooltip: isEn ? "Width of the events list column in pixels." : "Breite der Spalte mit der Terminliste in Pixeln."
			},
			"calendar-column-width": {
				type: "spinbutton",
				default: safeCalendarWidth,
				min: 280,
				max: 560,
				step: 5,
				units: "px",
				description: isEn ? "Calendar column width" : "Breite des Monatskalenders",
				tooltip: isEn ? "Width of the month calendar column in pixels." : "Breite der Spalte mit dem Monatskalender in Pixeln."
			},
			"use-custom-format": parsed["use-custom-format"],
			"custom-format": parsed["custom-format"],
			"custom-tooltip-format": parsed["custom-tooltip-format"],
			"format-button": parsed["format-button"],
			keyOpen: parsed["keyOpen"],
			"weather-enabled": {
				type: "switch",
				default: safeWeatherEnabled,
				description: isEn ? "Enable integrated weather" : "Integriertes Wetter aktivieren",
				tooltip: isEn ? "Shows current weather in the panel and forecasts inside the calendar popup (no API key required)." : "Zeigt aktuelles Wetter in der Taskleiste sowie Vorhersagen direkt im Kalender-Popup an (kein API-Key erforderlich)."
			},
			"weather-provider": {
				type: "combobox",
				default: safeWeatherProvider,
				dependency: "weather-enabled",
				description: isEn ? "Weather data provider" : "Wetter-Datenanbieter",
				options: isEn ? {
					"Open-Meteo (DWD ICON, worldwide, no API key)": "open-meteo",
					"Deutscher Wetterdienst (DWD via Bright Sky + alerts)": "brightsky"
				} : {
					"Open-Meteo (DWD ICON, weltweit, ohne API-Key)": "open-meteo",
					"Deutscher Wetterdienst (DWD über Bright Sky + Warnungen)": "brightsky"
				},
				tooltip: isEn ? "Both providers are free and require no registration or API key." : "Beide Anbieter sind kostenlos, datensparsam und funktionieren ohne Registrierung oder API-Key."
			},
			"weather-auto-location": {
				type: "switch",
				default: safeWeatherAutoLoc,
				dependency: "weather-enabled",
				description: isEn ? "Detect location automatically (via IP)" : "Standort automatisch ermitteln (per IP)",
				tooltip: isEn ? "Optional IP geolocation via get.geojs.io. Keep off to use the manual city/coordinates below." : "Optionale IP-Standorterkennung über get.geojs.io. Ausgeschaltet wird der manuelle Ort unten verwendet."
			},
			"weather-location": {
				type: "entry",
				default: safeWeatherLocation,
				dependency: "weather-enabled",
				description: isEn ? "Location (city name or lat,lon)" : "Standort (Stadtname oder Breiten-,Längengrad)",
				tooltip: isEn ? "Enter a city name (e.g. Berlin, Munich) or coordinates (e.g. 52.52, 13.40)." : "Stadtname (z. B. Berlin, München, Hamburg) oder Koordinaten (z. B. 52.52, 13.40)."
			},
			"weather-refresh-interval": {
				type: "spinbutton",
				default: safeWeatherRefresh,
				min: 10,
				max: 120,
				step: 5,
				units: "min",
				dependency: "weather-enabled",
				description: isEn ? "Weather refresh interval" : "Aktualisierungsintervall (Wetter)"
			},
			"weather-show-in-panel": {
				type: "switch",
				default: safeWeatherShowInPanel,
				description: isEn ? "Show weather in panel next to date" : "Wetter in der Taskleiste neben dem Datum anzeigen"
			},
			"weather-panel-position": {
				type: "combobox",
				default: safeWeatherPanelPos,
				dependency: "weather-show-in-panel",
				description: isEn ? "Panel position relative to date" : "Position in der Taskleiste",
				options: isEn ? {
					"Left of date (default)": "left",
					"Right of date": "right"
				} : {
					"Links vom Datum (Standard)": "left",
					"Rechts vom Datum": "right"
				}
			},
			"weather-show-condition-in-panel": {
				type: "switch",
				default: safeWeatherShowCondPanel,
				dependency: "weather-show-in-panel",
				description: isEn ? "Show condition text in panel (e.g. Fog -2 °C)" : "Wetterzustand in der Taskleiste anzeigen (z. B. Nebel -2 °C)"
			},
			"weather-popup-mode": {
				type: "combobox",
				default: safeWeatherPopupMode,
				description: isEn ? "Weather view in popup" : "Wetter-Ansicht im Popup",
				options: isEn ? {
					"Banner top (Variant A · full width)": "banner-top",
					"Banner bottom (Variant A · full width)": "banner-bottom",
					"3rd column left (Variant B)": "column-left",
					"3rd column right (Variant B)": "column-right",
					"Daily forecast in event list only (Variant C)": "hidden"
				} : {
					"Banner oben (Variante A · volle Breite)": "banner-top",
					"Banner unten (Variante A · volle Breite)": "banner-bottom",
					"3. Spalte links (Variante B)": "column-left",
					"3. Spalte rechts (Variante B)": "column-right",
					"Nur Tageswetter in Terminliste (Variante C)": "hidden"
				},
				tooltip: isEn ? "Combine Banner (Variant A) or 3rd Column (Variant B) with the contextual daily forecast in the Event List (Variant C)." : "Kombiniert Banner (Variante A) oder 3. Spalte (Variante B) mit der Tagesprognose direkt im Terminlisten-Kopf (Variante C)."
			},
			"weather-column-width": {
				type: "spinbutton",
				default: safeWeatherColWidth,
				min: 240,
				max: 460,
				step: 5,
				units: "px",
				description: isEn ? "Weather column width (Variant B)" : "Breite der Wetter-Spalte (Variante B)"
			},
			"weather-show-daily-in-events": {
				type: "switch",
				default: safeWeatherShowDailyInEvents,
				description: isEn ? "Show selected day forecast in event list header (Variant C)" : "Tageswetter für gewähltes Datum im Terminlisten-Kopf anzeigen (Variante C)",
				tooltip: isEn ? "Shows icon, condition, min/max temperature and rain chance for any selected date within the 14-day forecast." : "Zeigt Symbol, Zustand, Höchst-/Tiefsttemperatur und Regenwahrscheinlichkeit für das angeklickte Datum (bis 14 Tage im Voraus)."
			},
			"weather-temp-unit": {
				type: "combobox",
				default: safeWeatherTempUnit,
				description: isEn ? "Temperature unit" : "Temperatureinheit",
				options: {
					"Celsius (°C)": "celsius",
					"Fahrenheit (°F)": "fahrenheit"
				}
			},
			"weather-wind-unit": {
				type: "combobox",
				default: safeWeatherWindUnit,
				description: isEn ? "Wind speed unit" : "Windgeschwindigkeit",
				options: {
					"km/h": "kmh",
					"m/s": "ms",
					mph: "mph"
				}
			}
		};
		customSchema = JSON.stringify(ordered, null, 4) + "\n";
	} catch {
		customSchema = raw.settingsSchemaRaw;
	}
	const stylesheetCss = buildCinnamonStylesheet(settings);
	const customAppletJs = buildCustomAppletJs(settings);
	const customCalendarJs = buildCustomCalendarJs(settings);
	const customEventViewJs = patchEventViewJs(raw.eventViewJsRaw, settings);
	const customWeatherJs = buildCustomWeatherJs(settings);
	const scrollFixPy = buildScrollFixPy();
	const changelogLines = [
		`# Changelog — ${safeName}`,
		"",
		`Aktuelle Version: **v${safeVersion}** (\`${safeUuid}\`)`,
		""
	];
	if (releases.length > 0) for (const rel of releases) changelogLines.push(`## v${rel.version} (${rel.date})`, "", `- ${rel.notes}`, "");
	else changelogLines.push(`## v${safeVersion}`, "", "- Integriertes Wetter (DWD/Bright Sky & Open-Meteo), eigenes mehrfarbiges SVG-Iconset, 24h-Stundenvorschau, tabellarische 5-Tage-Vorhersage, „+ Termin“-Button in der Terminliste sowie volle Linux Mint 21–27 (EDS & Clockenstein) Kompatibilität.", "");
	const changelogMd = changelogLines.join("\n");
	const installMd = `# ${safeName} v${safeVersion} (${safeUuid})

Dieses eigene Cinnamon-Applet wurde aus den Quelldateien von \`calendar@cinnamon.org\` (Linux Mint) erstellt und 1:1 an das Design der Vorschau angepasst.

## Installation / Update unter Linux Mint / Cinnamon

1. Kopiere den Ordner \`${safeUuid}\` (oder entpacke das heruntergeladene ZIP-Archiv) in dein lokales Applets-Verzeichnis:

\`\`\`bash
mkdir -p ~/.local/share/cinnamon/applets
unzip -o ${getExportZipFilename(settings)} -d ~/.local/share/cinnamon/applets/
\`\`\`

2. Öffne die **Cinnamon-Systemeinstellungen → Applets** und aktiviere **${safeName}** (\`${safeUuid}\`, Version \`${safeVersion}\`).
3. Bei einem Update Cinnamon mit \`Alt + F2\` → \`r\` → \`Enter\` neu laden, damit das neue \`stylesheet.css\`, \`weather.js\`, \`icons/weather-*.svg\`, \`scrollFix.py\` und \`settings-schema.json\` geladen werden.

## Enthaltenes Design & Features (v${safeVersion})

- **Eigenes Wetter-Iconset & größere Typografie:** 10 eigene mehrfarbige SVG-Wettersymbole (\`icons/weather-*.svg\`) für Taskleiste, Popup und Terminlisten-Kopf sowie gut lesbare Schriftgrößen im gesamten Wetterbereich.
- **24-Stunden-Vorschau & tabellarische 5-Tage-Vorhersage:** Volle 24-Stunden-Vorhersage per Pfeiltasten (\`‹\`/\`›\`) oder Mausrad durchblätterbar; 5-Tage-Vorhersage als Tabelle mit **Heute**, **Morgen**, **Übermorgen** und vollen Wochentagsnamen (*Dienstag*, *Mittwoch*, …).
- **Terminliste mit „+ Termin“-Schaltfläche:** Relative Datumsangaben (*Heute*, *Morgen*, *Übermorgen*, *Gestern*, *Vorgestern*), Terminanzahl, Tageswetter (*Variante C*) und direkter Start der installierten Kalender-App (Clockenstein, GNOME Kalender, Evolution, Thunderbird).
- **Übersichtliche Reiter & Scroll-Fix für Linux Mint 22.3:** Die Applet-Einstellungen sind in 3 Reiter aufgeteilt (**Allgemein**, **Datum & Kürzel**, **Wetter**) und \`scrollFix.py\` stellt sicher, dass alle Reiter in Cinnamon zuverlässig vertikal scrollbar bleiben.
- **Linux Mint 27 / Clockenstein & EDS kompatibel:** Unterstützt sowohl das neue Clockenstein-Backend unter Linux Mint 27 (inkl. Kalendernamen direkt aus \`~/.local/share/clockenstein/calendars.db\`) als auch klassisches Evolution Data Server (EDS) unter Linux Mint 21–23.
`;
	return [
		{
			name: "metadata.json",
			content: customMetadata,
			originalContent: raw.metadataJsonRaw,
			customized: true,
			language: "json",
			description: "Applet-Metadaten inkl. UUID, Version, Name, Beschreibung und Symbol"
		},
		{
			name: "stylesheet.css",
			content: stylesheetCss,
			originalContent: stylesheetCss,
			customized: true,
			language: "css",
			description: "Dual-Theme 1:1 Stylesheet (Hell & Dunkel) inkl. Terminpunkte & Wetter-Styles"
		},
		{
			name: "settings-schema.json",
			content: customSchema,
			originalContent: raw.settingsSchemaRaw,
			customized: true,
			language: "json",
			description: "Mehrseitiges Konfigurationsschema mit Reitern (Allgemein · Datum & Kürzel · Wetter)"
		},
		{
			name: "scrollFix.py",
			content: scrollFixPy,
			originalContent: scrollFixPy,
			customized: true,
			language: "python",
			description: "Aktiviert vertikales Scrollen im Cinnamon-Einstellungsfenster (Linux Mint 22.3+)"
		},
		{
			name: "applet.js",
			content: customAppletJs,
			originalContent: raw.appletJsRaw,
			customized: true,
			language: "javascript",
			description: "1:1 Popup-Layout mit kombinierter Wetter-Taskleiste, Banner/3. Spalte & Kompatibilitätsschutz"
		},
		{
			name: "calendar.js",
			content: customCalendarJs,
			originalContent: raw.calendarJsRaw,
			customized: true,
			language: "javascript",
			description: "1:1 Monatskalender mit zuverlässigen 5×5 px Terminpunkten, KW-Spalte & Fußzeile"
		},
		{
			name: "eventView.js",
			content: customEventViewJs,
			originalContent: raw.eventViewJsRaw,
			customized: true,
			language: "javascript",
			description: "1:1 Terminliste mit „+ Termin“-Button, Tageswetter (Variante C), Farbmarkern & Clockenstein/EDS"
		},
		{
			name: "weather.js",
			content: customWeatherJs,
			originalContent: customWeatherJs,
			customized: true,
			language: "javascript",
			description: "Asynchrones Wetter- & Radar-Modul (Soup 3/2.4 + curl, eigenes Iconset, ortsabhängige Mondphasen, 24h-Vorschau, 5-Tage-Tabelle, RainViewer-Wetterradar)"
		},
		...WEATHER_ICON_ASSETS.map((asset) => ({
			name: asset.filename,
			content: asset.svg,
			originalContent: asset.svg,
			customized: true,
			language: "svg" as const,
			description: `Eigenes Wetter-SVG-Icon: ${asset.labelDe}`
		})),
		...MOON_PHASE_ASSETS.map((asset) => ({
			name: asset.filename,
			content: asset.svg,
			originalContent: asset.svg,
			customized: true,
			language: "svg" as const,
			description: `Mondphasen-SVG-Icon: ${asset.labelDe}`
		})),
		{
			name: "CHANGELOG.md",
			content: changelogMd,
			originalContent: changelogMd,
			customized: true,
			language: "markdown" as const,
			description: "Versionshistorie deiner Applet-Releases"
		},
		{
			name: "INSTALL.md",
			content: installMd,
			originalContent: installMd,
			customized: true,
			language: "markdown" as const,
			description: "Installations- und Update-Anleitung für Linux Mint / Cinnamon"
		}
	];
}
