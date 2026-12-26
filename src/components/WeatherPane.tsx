import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { ChevronLeft, ChevronRight, Droplets, RefreshCw, Sunrise, Sunset, TriangleAlert, Wind } from 'lucide-react';
import { AppletSettings, WeatherSnapshot } from '../types/calendar';
import { formatShortTemperature, formatTemperature, formatWindDirection, formatWindSpeed } from '../utils/weatherService';
import { toDateKey } from '../utils/strftime';
import { getMoonPhaseForLocation } from '../utils/moonPhase';
import { MoonPhaseIcon } from './MoonPhaseIcon';
import { WeatherIcon } from './WeatherIcon';

export interface WeatherPaneProps {
  weather: WeatherSnapshot;
  settings: AppletSettings;
  selectedDate: Date;
  isLoading: boolean;
  mode: 'banner' | 'column';
  onRefresh: () => void;
  onSelectDateKey: (dateKey: string) => void;
}

export const WeatherPane: React.FC<WeatherPaneProps> = ({ weather, settings, selectedDate, isLoading, mode, onRefresh, onSelectDateKey }) => {
	const [bannerTab, setBannerTab] = import_react.useState<"daily" | "hourly">("daily");
	const hourlyScrollRef = import_react.useRef<HTMLDivElement | null>(null);
	const isDe = settings.locale === "de-DE";
	const selectedKey = toDateKey(selectedDate);
	const { current } = weather;
	const conditionText = isDe ? current.conditionDe : current.conditionEn;
	const todayDaily = weather.daily[0] || null;
	const hourlyList = weather.hourly.slice(0, 24);
	const dailyPreview = weather.daily.slice(0, 5);
	const moonPhase = import_react.useMemo(
		() => getMoonPhaseForLocation(selectedDate, weather.latitude, weather.longitude),
		[selectedDate, weather.latitude, weather.longitude]
	);
	const moonLabel = isDe ? moonPhase.labelDe : moonPhase.labelEn;
	const moonSub = isDe ? moonPhase.subtitleDe : moonPhase.subtitleEn;
	const moonHemisphere = isDe
		? (moonPhase.hemisphere === "south" ? "Südhalbkugel" : "Nordhalbkugel")
		: (moonPhase.hemisphere === "south" ? "Southern Hemisphere" : "Northern Hemisphere");
	const moonTooltip = `${moonLabel}${moonSub ? ` (${moonSub})` : ""} · ${moonPhase.illumination}% · ${moonHemisphere} — ${isDe ? moonPhase.descriptionDe : moonPhase.descriptionEn}`;
	const formatDayLabel = (dateKey: string, idx: number) => {
		if (idx === 0) return isDe ? "Heute" : "Today";
		if (idx === 1) return isDe ? "Morgen" : "Tomorrow";
		if (idx === 2) return isDe ? "Übermorgen" : "Day after tomorrow";
		const [y, m, d] = dateKey.split("-").map((n: string) => parseInt(n, 10));
		const dt = new Date(y, (m || 1) - 1, d || 1);
		const full = new Intl.DateTimeFormat(settings.locale, { weekday: "long" }).format(dt);
		return full.charAt(0).toUpperCase() + full.slice(1);
	};
	const scrollHourly = (delta: number) => {
		if (hourlyScrollRef.current) hourlyScrollRef.current.scrollBy({
			left: delta,
			behavior: "smooth"
		});
	};
	if (mode === "banner") return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "px-5 py-4 bg-neutral-50/75 dark:bg-[#1C1F24]/85 space-y-3.5",
		children: [
			weather.alerts.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-2.5 border-b border-amber-500/25 flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "font-medium truncate",
					children: weather.alerts[0].headline
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3.5 min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "shrink-0",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
							kind: current.icon,
							className: "w-11 h-11"
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-baseline gap-2.5 flex-wrap",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-display text-[26px] font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 leading-none",
									children: formatTemperature(current.temperatureC, settings.weatherTempUnit)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[15px] font-semibold text-neutral-800 dark:text-neutral-100 truncate",
									children: conditionText
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-sm text-neutral-500 dark:text-neutral-400 truncate",
									children: ["· ", weather.locationName]
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-1 flex items-center gap-2.5 text-[13px] text-neutral-600 dark:text-neutral-400 tabular-nums flex-wrap",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									isDe ? "Gefühlt" : "Feels",
									" ",
									formatTemperature(current.feelsLikeC, settings.weatherTempUnit)
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Wind, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}),
										formatWindSpeed(current.windSpeedKmh, settings.weatherWindUnit),
										" ",
										formatWindDirection(current.windDirectionDeg, isDe)
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Droplets, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}),
										current.humidity,
										"%"
									]
								}),
								current.pressureHpa !== null && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-xs",
									children: [isDe ? "Luftdruck" : "Pressure", " ", current.pressureHpa, " hPa"]
								})] }),
								todayDaily?.sunrise && todayDaily?.sunset && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Sunrise, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}),
										todayDaily.sunrise,
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-0.5",
											children: "/"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Sunset, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}),
										todayDaily.sunset
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									title: moonTooltip,
									className: "inline-flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(MoonPhaseIcon, {
											kind: moonPhase.visualKind,
											className: "w-4 h-4 shrink-0"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: moonLabel }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-xs text-neutral-500 dark:text-neutral-400",
											children: ["(", moonPhase.illumination, "%)"]
										})
									]
								})
							]
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2 shrink-0 self-start sm:self-center",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "inline-flex items-center gap-0.5 p-0.5 bg-neutral-200/75 dark:bg-white/8 rounded-md",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setBannerTab("daily"),
							className: `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${bannerTab === "daily" ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
							children: isDe ? "5-Tage-Tabelle" : "5-Day Table"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setBannerTab("hourly"),
							className: `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${bannerTab === "hourly" ? "bg-white dark:bg-[#2A2E35] text-neutral-900 dark:text-neutral-100 shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"}`,
							children: isDe ? `Stündlich (${hourlyList.length} Std.)` : `Hourly (${hourlyList.length}h)`
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onRefresh,
						disabled: isLoading,
						title: isDe ? "Wetter aktualisieren" : "Refresh weather",
						"aria-label": isDe ? "Wetter aktualisieren" : "Refresh weather",
						className: "p-1.5 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-white/8 transition-colors cursor-pointer disabled:opacity-50",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-4 h-4 ${isLoading ? "animate-spin" : ""}` })
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pt-3 border-t border-neutral-200/80 dark:border-neutral-800/90",
				children: bannerTab === "daily" ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full border-collapse text-[13px] tabular-nums",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: "border-b border-neutral-200/80 dark:border-neutral-800 text-xs font-semibold text-neutral-500 dark:text-neutral-400 text-left",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-1.5 pr-3 font-medium",
									children: isDe ? "Tag" : "Day"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-1.5 px-2 font-medium",
									children: isDe ? "Wetter" : "Condition"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-1.5 px-2 font-medium text-right w-20",
									children: isDe ? "Regen" : "Rain"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-1.5 pl-3 font-medium text-right w-28",
									children: isDe ? "Max / Min" : "High / Low"
								})
							]
						}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-neutral-200/60 dark:divide-neutral-800/70",
							children: dailyPreview.map((day, idx) => {
								const isSelected = day.dateKey === selectedKey;
								const cond = isDe ? day.conditionDe : day.conditionEn;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
									onClick: () => onSelectDateKey(day.dateKey),
									className: `transition-colors cursor-pointer ${isSelected ? "bg-[#4E9A3F]/14 dark:bg-[#6FBF5E]/18 text-[#2F6A23] dark:text-[#8EE07D]" : "hover:bg-neutral-200/50 dark:hover:bg-white/5 text-neutral-800 dark:text-neutral-200"}`,
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("td", {
											className: "py-2 pr-3 font-medium whitespace-nowrap",
											children: formatDayLabel(day.dateKey, idx)
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("td", {
											className: "py-2 px-2",
											children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "inline-flex items-center gap-2 min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
													kind: day.icon,
													className: "w-5 h-5 shrink-0"
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "truncate text-neutral-600 dark:text-neutral-300",
													children: cond
												})]
											})
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("td", {
											className: "py-2 px-2 text-right font-mono text-xs text-sky-600 dark:text-sky-400 whitespace-nowrap",
											children: day.precipProb > 0 ? `${day.precipProb}%` : "–"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
											className: "py-2 pl-3 text-right font-mono whitespace-nowrap",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "font-semibold text-neutral-900 dark:text-neutral-100",
												children: formatShortTemperature(day.tempMaxC, settings.weatherTempUnit)
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-neutral-400 dark:text-neutral-500",
												children: [" / ", formatShortTemperature(day.tempMinC, settings.weatherTempUnit)]
											})]
										})
									]
								}, day.dateKey);
							})
						})]
					})
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => scrollHourly(-260),
							"aria-label": isDe ? "Frühere Stunden" : "Earlier hours",
							className: "p-1.5 rounded-md text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-white/8 transition-colors cursor-pointer shrink-0",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							ref: hourlyScrollRef,
							className: "flex-1 flex items-stretch gap-1.5 overflow-x-auto pb-1 scroll-smooth",
							children: hourlyList.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								title: `${item.hourLabel} · ${isDe ? item.conditionDe : item.conditionEn}${item.precipProb > 0 ? ` · ${item.precipProb}%` : ""}`,
								className: "flex flex-col items-center justify-between gap-1 px-2.5 py-2 rounded-md min-w-[66px] shrink-0 bg-white/60 dark:bg-white/[0.03] border border-neutral-200/60 dark:border-neutral-800/70",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-xs font-mono tabular-nums text-neutral-600 dark:text-neutral-400 leading-tight",
										children: item.hourLabel
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
										kind: item.icon,
										className: "w-6 h-6 my-0.5"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-sm font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 leading-tight",
										children: formatShortTemperature(item.temperatureC, settings.weatherTempUnit)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `text-[11px] font-mono tabular-nums h-3.5 leading-tight ${item.precipProb > 0 ? "text-sky-600 dark:text-sky-400 font-medium" : "text-neutral-400 dark:text-neutral-500"}`,
										children: `${item.precipProb}%`
									})
								]
							}, item.isoTime))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => scrollHourly(260),
							"aria-label": isDe ? "Spätere Stunden" : "Later hours",
							className: "p-1.5 rounded-md text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-white/8 transition-colors cursor-pointer shrink-0",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-4 h-4" })
						})
					]
				})
			})
		]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col h-full p-5 min-w-0",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-baseline justify-between gap-2 pb-3 border-b border-neutral-200 dark:border-neutral-800",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "font-display text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight truncate",
						children: weather.locationName
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-0.5 text-sm text-neutral-600 dark:text-neutral-400 truncate",
						children: conditionText
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: onRefresh,
					disabled: isLoading,
					title: isDe ? "Wetter aktualisieren" : "Refresh weather",
					"aria-label": isDe ? "Wetter aktualisieren" : "Refresh weather",
					className: "p-1.5 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer shrink-0 disabled:opacity-50",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-4 h-4 ${isLoading ? "animate-spin" : ""}` })
				})]
			}),
			weather.alerts.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 pb-2.5 border-b border-amber-500/25 flex items-start gap-2 text-[13px] text-amber-800 dark:text-amber-300",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "font-medium leading-snug",
					children: weather.alerts[0].headline
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3.5 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
						kind: current.icon,
						className: "w-11 h-11 shrink-0"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "font-display text-[32px] font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 leading-none",
						children: formatTemperature(current.temperatureC, settings.weatherTempUnit)
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-right text-[13px] text-neutral-600 dark:text-neutral-400 tabular-nums",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						isDe ? "Gefühlt" : "Feels",
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-semibold text-neutral-800 dark:text-neutral-200",
							children: formatTemperature(current.feelsLikeC, settings.weatherTempUnit)
						})
					] })
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 space-y-1.5 text-[13px] tabular-nums",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Wind" : "Wind" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono text-neutral-800 dark:text-neutral-200 whitespace-nowrap",
							children: [
								formatWindSpeed(current.windSpeedKmh, settings.weatherWindUnit),
								" ",
								formatWindDirection(current.windDirectionDeg, isDe)
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Luftfeuchtigkeit" : "Humidity" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono text-neutral-800 dark:text-neutral-200",
							children: [current.humidity, "%"]
						})]
					}),
					current.pressureHpa !== null && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Luftdruck" : "Pressure" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono text-neutral-800 dark:text-neutral-200",
							children: [current.pressureHpa, " hPa"]
						})]
					}),
					todayDaily?.sunrise && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Sonnenaufgang" : "Sunrise" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-mono text-neutral-800 dark:text-neutral-200",
							children: todayDaily.sunrise
						})]
					}),
					todayDaily?.sunset && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Sonnenuntergang" : "Sunset" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-mono text-neutral-800 dark:text-neutral-200",
							children: todayDaily.sunset
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						title: moonTooltip,
						className: "flex items-center justify-between gap-2 text-neutral-500 dark:text-neutral-400",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "shrink-0",
							children: isDe ? "Mondphase" : "Moon phase"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "inline-flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200 whitespace-nowrap min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(MoonPhaseIcon, {
								kind: moonPhase.visualKind,
								className: "w-4 h-4 shrink-0"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "truncate font-medium",
								children: moonLabel
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-mono text-xs text-neutral-500 dark:text-neutral-400 shrink-0",
								children: ["(", moonPhase.illumination, "%)"]
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/80",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2 mb-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs font-semibold text-neutral-600 dark:text-neutral-400",
						children: isDe ? `Nächste ${hourlyList.length} Stunden` : `Next ${hourlyList.length} hours`
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "inline-flex items-center gap-0.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => scrollHourly(-180),
							"aria-label": isDe ? "Frühere Stunden" : "Earlier hours",
							className: "p-1 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-3.5 h-3.5" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => scrollHourly(180),
							"aria-label": isDe ? "Spätere Stunden" : "Later hours",
							className: "p-1 rounded text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-3.5 h-3.5" })
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					ref: hourlyScrollRef,
					className: "flex items-stretch gap-1.5 overflow-x-auto pb-1 scroll-smooth",
					children: hourlyList.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						title: `${item.hourLabel} · ${isDe ? item.conditionDe : item.conditionEn}${item.precipProb > 0 ? ` · ${item.precipProb}%` : ""}`,
						className: "flex flex-col items-center gap-0.5 px-2.5 py-2 rounded-md min-w-[54px] shrink-0 bg-neutral-50 dark:bg-white/[0.03] border border-neutral-200/60 dark:border-neutral-800/70",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400",
								children: [item.hourLabel.slice(0, 2), "h"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
								kind: item.icon,
								className: "w-5 h-5 my-0.5"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[13px] font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100",
								children: formatShortTemperature(item.temperatureC, settings.weatherTempUnit)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: `text-[11px] font-mono tabular-nums h-3.5 leading-tight ${item.precipProb > 0 ? "text-sky-600 dark:text-sky-400 font-medium" : "text-neutral-400 dark:text-neutral-500"}`,
								children: `${item.precipProb}%`
							})
						]
					}, item.isoTime))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex-1 flex flex-col",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2",
					children: isDe ? "5-Tage-Vorhersage" : "5-Day Forecast"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
					className: "w-full border-collapse text-[13px] tabular-nums",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
						className: "border-b border-neutral-200/80 dark:border-neutral-800 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 text-left",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-1 pr-2 font-medium",
								children: isDe ? "Tag" : "Day"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-1 px-1.5 font-medium text-center w-9",
								children: isDe ? "Wetter" : "Sky"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-1 px-1.5 font-medium text-right w-12",
								children: isDe ? "Regen" : "Rain"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-1 pl-2 font-medium text-right",
								children: isDe ? "Max / Min" : "Hi / Lo"
							})
						]
					}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
						className: "divide-y divide-neutral-100 dark:divide-neutral-800/80",
						children: dailyPreview.map((day, idx) => {
							const isSelected = day.dateKey === selectedKey;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
								onClick: () => onSelectDateKey(day.dateKey),
								title: `${isDe ? day.conditionDe : day.conditionEn} · ${day.precipProb}%`,
								className: `transition-colors cursor-pointer ${isSelected ? "bg-[#4E9A3F]/14 dark:bg-[#6FBF5E]/18 text-[#2F6A23] dark:text-[#8EE07D]" : "hover:bg-neutral-100/80 dark:hover:bg-white/5 text-neutral-800 dark:text-neutral-200"}`,
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2 pr-2 font-medium whitespace-nowrap",
										children: formatDayLabel(day.dateKey, idx)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2 px-1.5 text-center",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
											kind: day.icon,
											className: "w-5 h-5 inline-block align-middle"
										})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2 px-1.5 text-right font-mono text-xs text-sky-600 dark:text-sky-400 whitespace-nowrap",
										children: day.precipProb > 0 ? `${day.precipProb}%` : "–"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "py-2 pl-2 text-right font-mono whitespace-nowrap",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-semibold text-neutral-900 dark:text-neutral-100",
											children: formatShortTemperature(day.tempMaxC, settings.weatherTempUnit)
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-neutral-400 dark:text-neutral-500",
											children: [" / ", formatShortTemperature(day.tempMinC, settings.weatherTempUnit)]
										})]
									})
								]
							}, day.dateKey);
						})
					})]
				})]
			})
		]
	});
};
