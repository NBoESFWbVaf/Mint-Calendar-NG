import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { BatteryMedium, Volume2, Wifi } from 'lucide-react';
import { AppletSettings, WeatherSnapshot } from '../types/calendar';
import { formatStrftime } from '../utils/strftime';
import { formatShortTemperature, formatTemperature, formatWindSpeed } from '../utils/weatherService';
import { WeatherIcon } from './WeatherIcon';

export interface CinnamonPanelBarProps {
  now: Date;
  settings: AppletSettings;
  weather: WeatherSnapshot;
  isPopupOpen: boolean;
  onTogglePopup: () => void;
}

/**
* Mirrors CinnamonCalendarApplet._updateFormatString() & _updateClockAndDate() from applet.js:
* - Supports horizontal and vertical panel clock formats (%H\n%M\n%S)
* - Supports combined Weather + Date button (weather left or right of date, default left)
* - Supports custom strftime format + custom hover tooltip format
* - Displays ~CLOCK FORMAT ERROR~ feedback on invalid format specifiers
*/
export const CinnamonPanelBar: React.FC<CinnamonPanelBarProps> = ({ now, settings, weather, isPopupOpen, onTogglePopup }) => {
	const [hovered, setHovered] = import_react.useState(false);
	const isVertical = settings.panelPosition === "left" || settings.panelPosition === "right";
	const isDe = settings.locale === "de-DE";
	const clockOutput = import_react.useMemo(() => {
		if (settings.useCustomFormat) return formatStrftime(now, settings.customFormat, settings.locale);
		if (isVertical) {
			if (settings.use24h) return formatStrftime(now, settings.showSeconds ? "%H%n%M%n%S" : "%H%n%M", settings.locale);
			return formatStrftime(now, settings.showSeconds ? "%l%n%M%n%S" : "%l%n%M", settings.locale);
		}
		return formatStrftime(now, settings.use24h ? settings.showSeconds ? "%a %e. %b, %H:%M:%S" : "%a %e. %b, %H:%M" : settings.showSeconds ? "%a %b %e, %l:%M:%S %p" : "%a %b %e, %l:%M %p", settings.locale);
	}, [
		now,
		settings,
		isVertical
	]);
	const tooltipOutput = import_react.useMemo(() => {
		if (settings.useCustomFormat) return formatStrftime(now, settings.customTooltipFormat, settings.locale);
		return formatStrftime(now, "%A, %e. %B %Y", settings.locale);
	}, [now, settings]);
	const showPanelWeather = Boolean(settings.weatherEnabled && settings.weatherShowInPanel && weather);
	const weatherTooltipLine = import_react.useMemo(() => {
		if (!showPanelWeather || !weather) return null;
		const cond = isDe ? weather.current.conditionDe : weather.current.conditionEn;
		const temp = formatTemperature(weather.current.temperatureC, settings.weatherTempUnit);
		const wind = formatWindSpeed(weather.current.windSpeedKmh, settings.weatherWindUnit);
		return `${weather.locationName}: ${cond}, ${temp} · ${wind} · ${weather.current.humidity}%`;
	}, [
		showPanelWeather,
		weather,
		isDe,
		settings.weatherTempUnit,
		settings.weatherWindUnit
	]);
	const panelBorder = settings.panelPosition === "top" ? "border-b" : settings.panelPosition === "bottom" ? "border-t" : settings.panelPosition === "left" ? "border-r" : "border-l";
	const weatherSegment = showPanelWeather && weather ? /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		className: `inline-flex items-center ${isVertical ? "flex-col gap-0.5 text-xs" : "gap-1.5 text-[13px]"}`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
				kind: weather.current.icon,
				className: isVertical ? "w-4 h-4 shrink-0" : "w-[18px] h-[18px] shrink-0"
			}),
			!isVertical && settings.weatherShowConditionInPanel && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-neutral-200",
				children: isDe ? weather.current.conditionDe : weather.current.conditionEn
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "tabular-nums font-medium",
				children: isVertical ? formatShortTemperature(weather.current.temperatureC, settings.weatherTempUnit) : formatTemperature(weather.current.temperatureC, settings.weatherTempUnit)
			})
		]
	}) : null;
	const weatherOnLeft = settings.weatherPanelPosition !== "right";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `relative bg-[#1E2126] text-neutral-100 border-neutral-800 ${panelBorder} flex ${isVertical ? "flex-col items-center justify-between w-16 py-3 px-1.5 min-h-[480px]" : "flex-row items-center justify-between h-11 px-3.5 w-full"}`,
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `flex items-center gap-2 text-xs font-medium text-neutral-300 ${isVertical ? "flex-col" : ""}`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "inline-flex items-center justify-center w-6 h-6 rounded bg-[#5FA652] text-[#0E140D] font-display font-bold text-xs select-none",
				children: "LM"
			}), !isVertical && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-xs text-neutral-400 truncate max-w-[180px]",
				children: settings.customName || "Cinnamon Calendar"
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `flex items-center ${isVertical ? "flex-col gap-3" : "flex-row gap-3"}`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: `flex items-center text-neutral-400 ${isVertical ? "flex-col gap-2.5" : "flex-row gap-2.5"}`,
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Wifi, { className: "w-3.5 h-3.5" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Volume2, { className: "w-3.5 h-3.5" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(BatteryMedium, { className: "w-4 h-4" })
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "relative",
				children: [hovered && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					role: "tooltip",
					className: `pointer-events-none absolute z-30 px-2.5 py-1.5 rounded-md bg-[#121417] text-neutral-100 border border-neutral-700 text-xs whitespace-nowrap shadow-md tabular-nums ${settings.panelPosition === "top" ? "top-full mt-2 right-0" : settings.panelPosition === "bottom" ? "bottom-full mb-2 right-0" : settings.panelPosition === "left" ? "left-full ml-2 bottom-0" : "right-full mr-2 bottom-0"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: tooltipOutput.isError ? "text-red-400 font-mono" : "",
						children: tooltipOutput.text
					}), weatherTooltipLine && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-0.5 text-[11px] text-neutral-400",
						children: weatherTooltipLine
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: onTogglePopup,
					onMouseEnter: () => setHovered(true),
					onMouseLeave: () => setHovered(false),
					"aria-expanded": isPopupOpen,
					"aria-label": isDe ? "Cinnamon Kalender- und Wetter-Applet umschalten" : "Toggle Cinnamon Calendar & Weather Applet",
					className: `px-2.5 py-1 rounded text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FBF5E] inline-flex items-center ${isVertical ? "flex-col gap-1 text-center leading-tight whitespace-pre-line" : "flex-row gap-2 whitespace-nowrap"} ${isPopupOpen ? "bg-[#5FA652]/25 text-white ring-1 ring-[#6FBF5E]/50" : "hover:bg-white/10 text-neutral-100"} ${clockOutput.isError ? "text-red-400 font-mono" : ""}`,
					children: [
						showPanelWeather && weatherOnLeft && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [weatherSegment, !isVertical && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-neutral-500 select-none",
							"aria-hidden": "true",
							children: "|"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: clockOutput.text }),
						showPanelWeather && !weatherOnLeft && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [!isVertical && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-neutral-500 select-none",
							"aria-hidden": "true",
							children: "|"
						}), weatherSegment] })
					]
				})]
			})]
		})]
	});
};
