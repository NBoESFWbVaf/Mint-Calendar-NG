import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { RefreshCw, RotateCcw, TriangleAlert, Wind } from 'lucide-react';
import { AppletSettings, DEFAULT_SETTINGS, LayoutPreset, PanelPosition, SupportedLocale, TemperatureUnit, ThemeMode, WeatherPanelPosition, WeatherPopupMode, WeatherProvider, WeatherSnapshot, WindSpeedUnit } from '../types/calendar';
import { formatStrftime, STRFTIME_TOKENS } from '../utils/strftime';
import { formatTemperature } from '../utils/weatherService';
import { WeatherIcon } from './WeatherIcon';

export interface SettingsViewProps {
  settings: AppletSettings;
  now: Date;
  weather: WeatherSnapshot;
  weatherLoading: boolean;
  onRefreshWeather: () => void;
  onUpdateSettings: (patch: Partial<AppletSettings>) => void;
  onResetSettings: () => void;
}

interface SwitchRowProps {
  label: string;
  description: string;
  schemaKey: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

var SwitchRow: React.FC<SwitchRowProps> = ({ label, description, schemaKey, checked, onChange }) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
	className: "flex items-start justify-between gap-4 py-3.5",
	children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-baseline gap-2 flex-wrap",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-sm font-medium text-neutral-900 dark:text-neutral-100",
				children: label
			}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
				children: schemaKey
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed",
			children: description
		})]
	}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		"aria-label": label,
		onClick: () => onChange(!checked),
		className: `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${checked ? "bg-[#4E9A3F]" : "bg-neutral-300 dark:bg-neutral-700"}`,
		children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150 ${checked ? "translate-x-6" : "translate-x-1"}` })
	})]
});
export const SettingsView: React.FC<SettingsViewProps> = ({ settings, now, weather, weatherLoading, onRefreshWeather, onUpdateSettings, onResetSettings }) => {
	const [activeSettingsTab, setActiveSettingsTab] = import_react.useState("general");
	const [activeFormatTarget, setActiveFormatTarget] = import_react.useState("clock");
	const isDe = settings.locale === "de-DE";
	const clockPreview = formatStrftime(now, settings.customFormat, settings.locale);
	const tooltipPreview = formatStrftime(now, settings.customTooltipFormat, settings.locale);
	const insertToken = (token: string) => {
		if (activeFormatTarget === "clock") onUpdateSettings({
			useCustomFormat: true,
			customFormat: `${settings.customFormat}${token}`
		});
		else onUpdateSettings({
			useCustomFormat: true,
			customTooltipFormat: `${settings.customTooltipFormat}${token}`
		});
	};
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
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100",
					children: isDe ? "Applet-Einstellungen" : "Applet Settings"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-neutral-500 dark:text-neutral-400",
					children: isDe ? "Alle Optionen entsprechen direkt der settings-schema.json aus calendar@cinnamon.org und werden sofort live übernommen." : "Every option maps directly to settings-schema.json from calendar@cinnamon.org and updates the live applet immediately."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: onResetSettings,
					className: "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Standardwerte wiederherstellen" : "Reset defaults" })]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				role: "tablist",
				"aria-label": isDe ? "Einstellungsbereiche" : "Settings sections",
				className: "flex items-center gap-1 border-b border-neutral-200 dark:border-neutral-800",
				children: [
					{
						id: "general",
						label: isDe ? "Allgemein" : "General"
					},
					{
						id: "datetime",
						label: isDe ? "Datum & Kürzel" : "Date & Shortcuts"
					},
					{
						id: "weather",
						label: isDe ? "Wetter" : "Weather"
					}
				].map((tab) => {
					const active = activeSettingsTab === tab.id;
					return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						role: "tab",
						"aria-selected": active,
						onClick: () => setActiveSettingsTab(tab.id),
						className: `relative px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap -mb-px border-b-2 ${active ? "border-[#4E9A3F] text-neutral-900 dark:text-neutral-100" : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"}`,
						children: tab.label
					}, tab.id);
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [
					activeSettingsTab === "general" && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "lg:col-span-12 bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-xl p-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "font-display text-base font-semibold text-neutral-900 dark:text-neutral-100",
								children: isDe ? "Anzeige & Verhalten" : "Display & Behavior"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-3 divide-y divide-neutral-100 dark:divide-neutral-800",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
										label: isDe ? "Kalendertermine anzeigen" : "Show calendar events",
										description: isDe ? "Blendet die EventList-Seitenleiste und Ereignispunkte im Kalender ein." : "Displays the EventList sidebar and colored day dots in the calendar.",
										schemaKey: "show-events",
										checked: settings.showEvents,
										onChange: (v: boolean) => onUpdateSettings({ showEvents: v })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
										label: isDe ? "Kalenderwochen anzeigen" : "Show week numbers",
										description: isDe ? "Zeigt die ISO-8601-Wochennummer (%V) in einer Spalte links neben den Tagen." : "Shows ISO-8601 week numbers (%V) on the left edge of the grid.",
										schemaKey: "show-week-numbers",
										checked: settings.showWeekNumbers,
										onChange: (v: boolean) => onUpdateSettings({ showWeekNumbers: v })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
										label: isDe ? "24-Stunden-Format" : "Use 24-hour clock",
										description: isDe ? "Steuert die Uhrzeit in der Leiste und Terminliste (org.cinnamon.desktop.interface)." : "Controls time display in both the panel clock and event list.",
										schemaKey: "clock-use-24h",
										checked: settings.use24h,
										onChange: (v: boolean) => onUpdateSettings({ use24h: v })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
										label: isDe ? "Sekunden in der Leiste anzeigen" : "Show seconds in panel",
										description: isDe ? "Aktualisiert die Panel-Uhr im Sekundentakt (auch in vertikalen Leisten)." : "Updates the panel clock every second, including vertical panels.",
										schemaKey: "clock-show-seconds",
										checked: settings.showSeconds,
										onChange: (v: boolean) => onUpdateSettings({ showSeconds: v })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
										label: isDe ? "Kalender offen halten bis zum erneuten Klick" : "Keep calendar open until panel click",
										description: isDe ? "Das Popup bleibt beim Klick außerhalb sichtbar (ohne andere Fenster zu blockieren), bis erneut auf die Uhr in der Taskleiste geklickt wird." : "Keeps the calendar popup open while you work in other windows until you click the panel button again.",
										schemaKey: "keep-open",
										checked: settings.keepOpen,
										onChange: (v: boolean) => onUpdateSettings({ keepOpen: v })
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-3.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
										className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
										children: isDe ? "Spaltenposition & Layout-Vorlagen" : "Column Position & Layout Masks"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
										children: "layout-preset"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: ([
										{
											id: "events-left",
											title: isDe ? "Klassisch" : "Classic",
											subtitle: isDe ? "Termine links · Kalender rechts" : "Events left · Calendar right"
										},
										{
											id: "calendar-left",
											title: isDe ? "Gespiegelt" : "Mirrored",
											subtitle: isDe ? "Kalender links · Termine rechts" : "Calendar left · Events right"
										},
										{
											id: "events-bottom",
											title: isDe ? "Kompakt vertikal" : "Stacked vertical",
											subtitle: isDe ? "Kalender oben · Termine unten" : "Calendar top · Events bottom"
										},
										{
											id: "events-top",
											title: isDe ? "Termine zuerst" : "Events first",
											subtitle: isDe ? "Termine oben · Kalender unten" : "Events top · Calendar bottom"
										}
									] as { id: LayoutPreset; title: string; subtitle: string }[]).map((preset) => {
										const active = settings.layoutPreset === preset.id;
										const isStacked = preset.id === "events-bottom" || preset.id === "events-top";
										const eventsWireframe = /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex-1 flex flex-col justify-center gap-1 p-1.5 min-w-0",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-1",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "w-1.5 h-1.5 rounded-[1px] bg-[#4E9A3F] shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-1 flex-1 rounded-full bg-neutral-400/70 dark:bg-neutral-500/70" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-1",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "w-1.5 h-1.5 rounded-[1px] bg-[#2B78C5] shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-1 w-4/5 rounded-full bg-neutral-300 dark:bg-neutral-600" })]
												}),
												!isStacked && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-1",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "w-1.5 h-1.5 rounded-[1px] bg-[#C87A19] shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-1 w-2/3 rounded-full bg-neutral-300 dark:bg-neutral-600" })]
												})
											]
										});
										const calendarWireframe = /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex-1 flex flex-col justify-center gap-1 p-1.5 min-w-0",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "h-1 w-1/2 mx-auto rounded-full bg-neutral-400/80 dark:bg-neutral-500/80" }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "grid grid-cols-5 gap-0.5 pt-0.5",
												children: Array.from({ length: isStacked ? 10 : 15 }).map((_, idx) => /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `h-1.5 rounded-[1px] ${idx === 3 ? "bg-[#4E9A3F]" : "bg-neutral-300/90 dark:bg-neutral-600/80"}` }, idx))
											})]
										});
										return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											"aria-pressed": active,
											onClick: () => onUpdateSettings({ layoutPreset: preset.id }),
											className: `group flex flex-col gap-2 p-3 rounded-lg border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${active ? "border-[#4E9A3F] bg-[#4E9A3F]/6 dark:bg-[#6FBF5E]/10" : "border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#16181B]/70 hover:border-neutral-300 dark:hover:border-neutral-700"}`,
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: `w-full rounded border bg-white dark:bg-[#22252A] overflow-hidden ${active ? "border-[#4E9A3F]/50" : "border-neutral-200 dark:border-neutral-700/80"}`,
												children: isStacked ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "flex flex-col divide-y divide-neutral-200 dark:divide-neutral-700/80 w-24 mx-auto my-1.5 rounded-[2px] border border-neutral-200/80 dark:border-neutral-700/70",
													children: preset.id === "events-bottom" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [calendarWireframe, eventsWireframe] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [eventsWireframe, calendarWireframe] })
												}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "flex flex-row divide-x divide-neutral-200 dark:divide-neutral-700/80 h-14",
													children: preset.id === "calendar-left" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [calendarWireframe, eventsWireframe] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [eventsWireframe, calendarWireframe] })
												})
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: `text-xs font-semibold ${active ? "text-[#2F6A23] dark:text-[#8EE07D]" : "text-neutral-900 dark:text-neutral-100"}`,
													children: preset.title
												}), active && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-[10px] font-medium text-[#36752A] dark:text-[#82D470]",
													children: isDe ? "Aktiv" : "Active"
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400",
												children: preset.subtitle
											})] })]
										}, preset.id);
									})
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-4",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
										className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
										children: isDe ? "Spaltenbreiten" : "Column Widths"
									}),
									(settings.layoutPreset === "events-bottom" || settings.layoutPreset === "events-top") && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[11px] text-neutral-500 dark:text-neutral-400 -mt-2",
										children: isDe ? "Bei vertikaler Anordnung teilen sich beide Bereiche automatisch die größere eingestellte Breite." : "In stacked vertical layouts, both sections automatically share the larger configured width."
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-3.5",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline justify-between gap-2 mb-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-baseline gap-2 flex-wrap",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													htmlFor: "events-col-width",
													className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
													children: isDe ? "Breite der Terminliste (links)" : "Events column width (left)"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
													children: "events-column-width"
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
													id: "events-col-width",
													type: "number",
													min: 240,
													max: 650,
													step: 5,
													value: settings.eventsColumnWidth,
													onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
														const val = parseInt(e.target.value, 10);
														if (Number.isFinite(val)) onUpdateSettings({ eventsColumnWidth: Math.max(240, Math.min(650, val)) });
													},
													className: "w-16 px-2 py-1 text-xs font-mono tabular-nums text-right rounded-md bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
													children: "px"
												})]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "range",
											min: 240,
											max: 650,
											step: 5,
											value: settings.eventsColumnWidth,
											onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ eventsColumnWidth: parseInt(e.target.value, 10) }),
											"aria-label": isDe ? "Breite der Terminliste" : "Events column width",
											className: "w-full accent-[#4E9A3F] cursor-pointer"
										})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline justify-between gap-2 mb-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-baseline gap-2 flex-wrap",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													htmlFor: "calendar-col-width",
													className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
													children: isDe ? "Breite des Monatskalenders (rechts)" : "Calendar column width (right)"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
													children: "calendar-column-width"
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
													id: "calendar-col-width",
													type: "number",
													min: 280,
													max: 560,
													step: 5,
													value: settings.calendarColumnWidth,
													onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
														const val = parseInt(e.target.value, 10);
														if (Number.isFinite(val)) onUpdateSettings({ calendarColumnWidth: Math.max(280, Math.min(560, val)) });
													},
													className: "w-16 px-2 py-1 text-xs font-mono tabular-nums text-right rounded-md bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
													children: "px"
												})]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "range",
											min: 280,
											max: 560,
											step: 5,
											value: settings.calendarColumnWidth,
											onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ calendarColumnWidth: parseInt(e.target.value, 10) }),
											"aria-label": isDe ? "Breite des Monatskalenders" : "Calendar column width",
											className: "w-full accent-[#4E9A3F] cursor-pointer"
										})] })]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
									className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
									children: isDe ? "Desktop & Lokalisierung" : "Desktop & Locale"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
											children: isDe ? "Leisten-Position" : "Panel orientation"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-4 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: panelPositions.map((pos) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ panelPosition: pos.id }),
												className: `px-2 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.panelPosition === pos.id ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: pos.label
											}, pos.id))
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
											children: isDe ? "Wochenbeginn" : "First day of week"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: ([{
												value: 1,
												label: isDe ? "Montag" : "Monday"
											}, {
												value: 0,
												label: isDe ? "Sonntag" : "Sunday"
											}] as { value: 0 | 1; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ weekStart: opt.value }),
												className: `px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.weekStart === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: opt.label
											}, opt.value))
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
											children: isDe ? "Sprache" : "Language"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: ([{
												value: "de-DE",
												label: "Deutsch"
											}, {
												value: "en-US",
												label: "English"
											}] as { value: SupportedLocale; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ locale: opt.value }),
												className: `px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.locale === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: opt.label
											}, opt.value))
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
											children: isDe ? "Farbschema (theme-mode)" : "Color Theme (theme-mode)"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-3 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: ([
												{
													value: "auto",
													label: "Auto"
												},
												{
													value: "light",
													label: isDe ? "Hell" : "Light"
												},
												{
													value: "dark",
													label: isDe ? "Dunkel" : "Dark"
												}
											] as { value: ThemeMode; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ theme: opt.value }),
												className: `px-2 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.theme === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: opt.label
											}, opt.value))
										})] })
									]
								})]
							})
						]
					}),
					activeSettingsTab === "datetime" && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "lg:col-span-12 bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 space-y-6",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "pb-6 border-b border-neutral-200 dark:border-neutral-800 space-y-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "font-display text-base font-semibold text-neutral-900 dark:text-neutral-100",
									children: isDe ? "Tastenkürzel" : "Keyboard shortcuts"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
									children: "keyOpen"
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
									children: isDe ? "Web-Applet Tastenkürzel" : "Web applet shortcut"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex items-center gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
									children: [
										"Alt+C",
										"Alt+K",
										"Ctrl+Shift+C"
									].map((key) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => onUpdateSettings({ keyOpen: key }),
										className: `flex-1 px-2 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.keyOpen === key ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
										children: key
									}, key))
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
									children: isDe ? "Cinnamon Export-Kürzel" : "Cinnamon export keybinding"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: settings.cinnamonKeyOpen,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ cinnamonKeyOpen: e.target.value }),
									placeholder: "<Super>c",
									className: "w-full px-3 py-1.5 text-xs font-mono rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								})] })]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "font-display text-base font-semibold text-neutral-900 dark:text-neutral-100",
								children: isDe ? "Benutzerdefiniertes Datumsformat" : "Custom Date Format"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-2 border-b border-neutral-100 dark:border-neutral-800",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
									label: isDe ? "Eigenes Datumsformat verwenden" : "Use a custom date format",
									description: isDe ? "Überschreibt das Standard-Uhrformat mit eigenen strftime-Platzhaltern." : "Overrides the default clock format using custom strftime specifiers.",
									schemaKey: "use-custom-format",
									checked: settings.useCustomFormat,
									onChange: (v: boolean) => onUpdateSettings({ useCustomFormat: v })
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: `mt-4 space-y-4 ${settings.useCustomFormat ? "" : "opacity-65"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-baseline justify-between gap-2 mb-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
											children: isDe ? "Datumsformat in der Leiste" : "Panel date format"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
											children: "custom-format"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "text",
										value: settings.customFormat,
										onFocus: () => setActiveFormatTarget("clock"),
										onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({
											useCustomFormat: true,
											customFormat: e.target.value
										}),
										placeholder: DEFAULT_SETTINGS.customFormat,
										className: "w-full px-3 py-2 text-sm font-mono rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "mt-1.5 flex items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-neutral-500 dark:text-neutral-400",
											children: isDe ? "Vorschau:" : "Preview:"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: `font-mono tabular-nums truncate ${clockPreview.isError ? "text-red-600 dark:text-red-400 inline-flex items-center gap-1" : "text-neutral-800 dark:text-neutral-200"}`,
											children: [clockPreview.isError && /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0" }), clockPreview.text || "—"]
										})]
									})
								] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-baseline justify-between gap-2 mb-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
											children: isDe ? "Datumsformat für Tooltip" : "Tooltip date format"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
											children: "custom-tooltip-format"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "text",
										value: settings.customTooltipFormat,
										onFocus: () => setActiveFormatTarget("tooltip"),
										onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({
											useCustomFormat: true,
											customTooltipFormat: e.target.value
										}),
										placeholder: DEFAULT_SETTINGS.customTooltipFormat,
										className: "w-full px-3 py-2 text-sm font-mono rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "mt-1.5 flex items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-neutral-500 dark:text-neutral-400",
											children: isDe ? "Tooltip-Vorschau:" : "Tooltip preview:"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: `font-mono tabular-nums truncate ${tooltipPreview.isError ? "text-red-600 dark:text-red-400 inline-flex items-center gap-1" : "text-neutral-800 dark:text-neutral-200"}`,
											children: [tooltipPreview.isError && /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0" }), tooltipPreview.text || "—"]
										})]
									})
								] })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2 mb-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
										className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
										children: isDe ? "strftime-Platzhalter einfügen" : "Insert strftime tokens"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "inline-flex items-center gap-1 p-0.5 bg-neutral-100 dark:bg-[#16181B] rounded-md text-xs",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => setActiveFormatTarget("clock"),
											className: `px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${activeFormatTarget === "clock" ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-500 dark:text-neutral-400"}`,
											children: isDe ? "Leiste" : "Panel"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => setActiveFormatTarget("tooltip"),
											className: `px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${activeFormatTarget === "tooltip" ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-500 dark:text-neutral-400"}`,
											children: "Tooltip"
										})]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "grid grid-cols-2 sm:grid-cols-3 gap-1.5",
									children: STRFTIME_TOKENS.map((item) => {
										const liveSample = formatStrftime(now, item.exampleKey, settings.locale).text;
										return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => insertToken(item.token),
											title: isDe ? item.labelDe : item.labelEn,
											className: "flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-neutral-200/80 dark:border-neutral-800 hover:border-[#4E9A3F]/60 hover:bg-neutral-50 dark:hover:bg-white/4 text-left transition-colors cursor-pointer",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "font-mono text-xs font-semibold text-[#36752A] dark:text-[#82D470]",
													children: item.token
												}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "text-[11px] text-neutral-500 dark:text-neutral-400 truncate",
													children: isDe ? item.labelDe : item.labelEn
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500 tabular-nums shrink-0",
												children: item.token === "%n" ? "↵" : liveSample
											})]
										}, item.token);
									})
								})]
							})
						] })]
					}),
					activeSettingsTab === "weather" && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "lg:col-span-12 bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-xl p-6",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "font-display text-base font-semibold text-neutral-900 dark:text-neutral-100",
								children: isDe ? "Integriertes Wetter (weather@mockturtl)" : "Integrated Weather (weather@mockturtl)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs text-neutral-500 dark:text-neutral-400",
								children: isDe ? `Aktuell geladen: ${weather.locationName} · ${weather.current.conditionDe} · ${formatTemperature(weather.current.temperatureC, settings.weatherTempUnit)} (ohne API-Key)` : `Loaded: ${weather.locationName} · ${weather.current.conditionEn} · ${formatTemperature(weather.current.temperatureC, settings.weatherTempUnit)} (no API key required)`
							})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: onRefreshWeather,
								disabled: weatherLoading || !settings.weatherEnabled,
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 self-start sm:self-auto",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-3.5 h-3.5 ${weatherLoading ? "animate-spin" : ""}` }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Wetter jetzt laden" : "Refresh weather" })]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "lg:col-span-6 space-y-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "divide-y divide-neutral-100 dark:divide-neutral-800",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
											label: isDe ? "Wetterfunktion aktivieren" : "Enable weather",
											description: isDe ? "Bindet Live-Wetterdaten in Taskleiste, Popup und Terminliste ein." : "Enables live weather in the panel, popup, and event list.",
											schemaKey: "weather-enabled",
											checked: settings.weatherEnabled,
											onChange: (v: boolean) => onUpdateSettings({ weatherEnabled: v })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
											label: isDe ? "Wetter in der Taskleiste anzeigen" : "Show weather in panel",
											description: isDe ? "Kombiniert Symbol und Temperatur direkt neben Datum & Uhrzeit." : "Combines weather icon and temperature directly beside date and time.",
											schemaKey: "weather-show-in-panel",
											checked: settings.weatherShowInPanel,
											onChange: (v: boolean) => onUpdateSettings({ weatherShowInPanel: v })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
											label: isDe ? "Wetterzustand in der Taskleiste (z. B. „Nebel“)" : "Show condition text in panel",
											description: isDe ? "Zeigt zusätzlich zur Temperatur das Wort für den aktuellen Zustand an." : "Displays the short condition word alongside icon and temperature.",
											schemaKey: "weather-show-condition-in-panel",
											checked: settings.weatherShowConditionInPanel,
											onChange: (v: boolean) => onUpdateSettings({ weatherShowConditionInPanel: v })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
											label: isDe ? "Tageswetter in Terminliste anzeigen (Variante C)" : "Show selected day forecast in events",
											description: isDe ? "Zeigt beim Klick auf einen Tag (bis 14 Tage im Voraus) dessen Wetter direkt im Kopf der Terminliste." : "Shows the forecast for the selected day (up to 14 days ahead) right in the event list header.",
											schemaKey: "weather-show-daily-in-events",
											checked: settings.weatherShowDailyInEvents,
											onChange: (v: boolean) => onUpdateSettings({ weatherShowDailyInEvents: v })
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: `pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-4 ${settings.weatherEnabled ? "" : "opacity-50 pointer-events-none"}`,
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline justify-between gap-2 mb-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
												children: isDe ? "Position in der Taskleiste" : "Panel weather position"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
												children: "weather-panel-position"
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: ([{
												value: "left",
												label: isDe ? "Links vom Datum (Standard)" : "Left of date (default)"
											}, {
												value: "right",
												label: isDe ? "Rechts vom Datum" : "Right of date"
											}] as { value: WeatherPanelPosition; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ weatherPanelPosition: opt.value }),
												className: `px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.weatherPanelPosition === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: opt.label
											}, opt.value))
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline justify-between gap-2 mb-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
												children: isDe ? "Wetteranbieter (kostenlos, ohne API-Key)" : "Weather provider (free, no API key)"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
												children: "weather-provider"
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
											children: ([{
												value: "open-meteo",
												label: isDe ? "Open-Meteo (DWD ICON · weltweit)" : "Open-Meteo (DWD ICON · global)"
											}, {
												value: "brightsky",
												label: isDe ? "DWD / Bright Sky (+ Warnungen)" : "DWD / Bright Sky (+ Alerts)"
											}] as { value: WeatherProvider; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => onUpdateSettings({ weatherProvider: opt.value }),
												className: `px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.weatherProvider === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
												children: opt.label
											}, opt.value))
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "space-y-2.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(SwitchRow, {
												label: isDe ? "Standort automatisch ermitteln" : "Detect location automatically",
												description: isDe ? "Ermittelt den ungefähren Ort über die IP-Adresse (sonst wird dein fester Ort genutzt)." : "Detects approximate city via IP geolocation (otherwise uses your manual location).",
												schemaKey: "weather-auto-location",
												checked: settings.weatherAutoLocation,
												onChange: (v: boolean) => onUpdateSettings({ weatherAutoLocation: v })
											}), !settings.weatherAutoLocation && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-baseline justify-between gap-2 mb-1",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													htmlFor: "weather-location-input",
													className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
													children: isDe ? "Ort oder Koordinaten (Lat, Lon)" : "City or coordinates (Lat, Lon)"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
													children: "weather-location"
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												id: "weather-location-input",
												type: "text",
												value: settings.weatherLocation,
												onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ weatherLocation: e.target.value }),
												placeholder: "Berlin oder 52.52, 13.405",
												className: "w-full px-3 py-2 text-sm rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
											})] })]
										})
									]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: `lg:col-span-6 space-y-5 ${settings.weatherEnabled ? "" : "opacity-50 pointer-events-none"}`,
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-baseline justify-between gap-2 mb-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
											children: isDe ? "Wetter-Darstellung im Popup (Variante A / B / C)" : "Popup weather layout (Variant A / B / C)"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
											children: "weather-popup-mode"
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: ([
											{
												id: "banner-top",
												title: isDe ? "Kompakt-Leiste oben (A)" : "Compact banner top (A)",
												sub: isDe ? "Aktuell + Stündlich/5 Tage über Kalender" : "Current + Hourly/5-Day above calendar"
											},
											{
												id: "banner-bottom",
												title: isDe ? "Kompakt-Leiste unten (A)" : "Compact banner bottom (A)",
												sub: isDe ? "Aktuell + Stündlich/5 Tage unter Kalender" : "Current + Hourly/5-Day below calendar"
											},
											{
												id: "column-left",
												title: isDe ? "Eigene Spalte links (B)" : "Dedicated column left (B)",
												sub: isDe ? "3. Spalte links mit Details, Stunden & 5 Tagen" : "3rd column on left with full breakdown"
											},
											{
												id: "column-right",
												title: isDe ? "Eigene Spalte rechts (B)" : "Dedicated column right (B)",
												sub: isDe ? "3. Spalte rechts mit Details, Stunden & 5 Tagen" : "3rd column on right with full breakdown"
											},
											{
												id: "hidden",
												title: isDe ? "Nur Tageswetter in Terminliste (C)" : "Daily forecast in events only (C)",
												sub: isDe ? "Kein extra Wetterblock im Popup" : "No extra weather block in popup"
											}
										] as { id: WeatherPopupMode; title: string; sub: string }[]).map((opt) => {
											const active = settings.weatherPopupMode === opt.id;
											return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
												type: "button",
												"aria-pressed": active,
												onClick: () => onUpdateSettings({ weatherPopupMode: opt.id }),
												className: `p-3 rounded-lg border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${active ? "border-[#4E9A3F] bg-[#4E9A3F]/6 dark:bg-[#6FBF5E]/10" : "border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#16181B]/70 hover:border-neutral-300 dark:hover:border-neutral-700"}`,
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center justify-between gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: `text-xs font-semibold ${active ? "text-[#2F6A23] dark:text-[#8EE07D]" : "text-neutral-900 dark:text-neutral-100"}`,
														children: opt.title
													}), active && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "text-[10px] font-medium text-[#36752A] dark:text-[#82D470]",
														children: isDe ? "Aktiv" : "Active"
													})]
												}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400",
													children: opt.sub
												})]
											}, opt.id);
										})
									})] }),
									(settings.weatherPopupMode === "column-left" || settings.weatherPopupMode === "column-right") && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-baseline justify-between gap-2 mb-1.5",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline gap-2 flex-wrap",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
												htmlFor: "weather-col-width",
												className: "text-xs font-medium text-neutral-700 dark:text-neutral-300",
												children: isDe ? "Breite der Wetter-Spalte" : "Weather column width"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[11px] font-mono text-neutral-400 dark:text-neutral-500",
												children: "weather-column-width"
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
												id: "weather-col-width",
												type: "number",
												min: 240,
												max: 460,
												step: 5,
												value: settings.weatherColumnWidth,
												onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
													const val = parseInt(e.target.value, 10);
													if (Number.isFinite(val)) onUpdateSettings({ weatherColumnWidth: Math.max(240, Math.min(460, val)) });
												},
												className: "w-16 px-2 py-1 text-xs font-mono tabular-nums text-right rounded-md bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-xs font-mono text-neutral-400 dark:text-neutral-500",
												children: "px"
											})]
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "range",
										min: 240,
										max: 460,
										step: 5,
										value: settings.weatherColumnWidth,
										onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ weatherColumnWidth: parseInt(e.target.value, 10) }),
										"aria-label": isDe ? "Breite der Wetter-Spalte" : "Weather column width",
										className: "w-full accent-[#4E9A3F] cursor-pointer"
									})] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
												children: isDe ? "Temperatur" : "Temperature"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
												children: ([{
													value: "celsius",
													label: "°C"
												}, {
													value: "fahrenheit",
													label: "°F"
												}] as { value: TemperatureUnit; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													onClick: () => onUpdateSettings({ weatherTempUnit: opt.value }),
													className: `px-2 py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${settings.weatherTempUnit === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
													children: opt.label
												}, opt.value))
											})] }),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
												children: isDe ? "Wind" : "Wind speed"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "grid grid-cols-3 gap-1 p-1 bg-neutral-100 dark:bg-[#16181B] rounded-lg",
												children: ([
													{
														value: "kmh",
														label: "km/h"
													},
													{
														value: "ms",
														label: "m/s"
													},
													{
														value: "mph",
														label: "mph"
													}
												] as { value: WindSpeedUnit; label: string }[]).map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													onClick: () => onUpdateSettings({ weatherWindUnit: opt.value }),
													className: `px-1.5 py-1.5 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${settings.weatherWindUnit === opt.value ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
													children: opt.label
												}, opt.value))
											})] }),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
												htmlFor: "weather-refresh-min",
												className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
												children: isDe ? "Intervall (Min.)" : "Refresh (min)"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												id: "weather-refresh-min",
												type: "number",
												min: 10,
												max: 120,
												step: 5,
												value: settings.weatherRefreshMinutes,
												onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
													const val = parseInt(e.target.value, 10);
													if (Number.isFinite(val)) onUpdateSettings({ weatherRefreshMinutes: Math.max(10, Math.min(120, val)) });
												},
												className: "w-full px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
											})] })
										]
									})
								]
							})]
						})]
					})
				]
			})
		]
	});
};
