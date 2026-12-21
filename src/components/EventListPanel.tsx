import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { CalendarPlus, Droplets, Pencil, Trash2, X } from 'lucide-react';
import { AppletSettings, CALENDAR_CATEGORIES, CalendarEvent, WeatherDailyItem } from '../types/calendar';
import { getEventsForDate, getEventStatusMeta } from '../data/defaultEvents';
import { toDateKey } from '../utils/strftime';
import { formatTemperature } from '../utils/weatherService';
import { WeatherIcon } from './WeatherIcon';

export interface EventListPanelProps {
  selectedDate: Date;
  now: Date;
  events: CalendarEvent[];
  settings: AppletSettings;
  selectedDayWeather?: WeatherDailyItem | null;
  compact?: boolean;
  onSaveEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

interface EventDraft {
  id: string;
  summary: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string;
  calendarName: string;
}

export const EventListPanel: React.FC<EventListPanelProps> = ({ selectedDate, now, events, settings, selectedDayWeather = null, compact = false, onSaveEvent, onDeleteEvent }) => {
	const { locale, use24h } = settings;
	const isDe = locale === "de-DE";
	const [editingDraft, setEditingDraft] = import_react.useState<EventDraft | null>(null);
	const selectedDateHeading = import_react.useMemo(() => {
		const selUtc = Date.UTC(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
		const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
		const diffDays = Math.round((selUtc - nowUtc) / 864e5);
		if (diffDays === 0) return isDe ? "Heute" : "Today";
		if (diffDays === 1) return isDe ? "Morgen" : "Tomorrow";
		if (diffDays === 2) return isDe ? "Übermorgen" : "Day after tomorrow";
		if (diffDays === -1) return isDe ? "Gestern" : "Yesterday";
		if (diffDays === -2) return isDe ? "Vorgestern" : "Day before yesterday";
		return new Intl.DateTimeFormat(locale, {
			weekday: "long",
			day: "numeric",
			month: "long",
			year: "numeric"
		}).format(selectedDate);
	}, [
		locale,
		selectedDate,
		now,
		isDe
	]);
	const dayEvents = import_react.useMemo(() => getEventsForDate(events, selectedDate, now), [
		events,
		selectedDate,
		now
	]);
	const openNewEventForm = () => {
		const dateKey = toDateKey(selectedDate);
		setEditingDraft({
			id: `evt-${Date.now()}`,
			summary: "",
			description: "",
			startDate: dateKey,
			endDate: dateKey,
			startTime: "10:00",
			endTime: "11:00",
			allDay: false,
			color: CALENDAR_CATEGORIES[0].color,
			calendarName: CALENDAR_CATEGORIES[0].name
		});
	};
	const openEditEventForm = (evt: CalendarEvent) => {
		setEditingDraft({
			id: evt.id,
			summary: evt.summary,
			description: evt.description || "",
			startDate: evt.startDate,
			endDate: evt.endDate,
			startTime: evt.startTime,
			endTime: evt.endTime,
			allDay: evt.allDay,
			color: evt.color,
			calendarName: evt.calendarName
		});
	};
	const handleSubmitDraft = (e: React.FormEvent) => {
		e.preventDefault();
		if (!editingDraft || !editingDraft.summary.trim()) return;
		const normalizedEnd = editingDraft.endDate < editingDraft.startDate ? editingDraft.startDate : editingDraft.endDate;
		onSaveEvent({
			id: editingDraft.id,
			summary: editingDraft.summary.trim(),
			description: editingDraft.description.trim() || void 0,
			startDate: editingDraft.startDate,
			endDate: normalizedEnd,
			startTime: editingDraft.startTime || "09:00",
			endTime: editingDraft.endTime || "10:00",
			allDay: editingDraft.allDay,
			color: editingDraft.color,
			calendarName: editingDraft.calendarName
		});
		setEditingDraft(null);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `flex flex-col h-full ${compact ? "min-h-0" : "min-h-[340px]"}`,
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "pb-3 border-b border-neutral-200 dark:border-neutral-800",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-baseline justify-between gap-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-baseline justify-between gap-2.5 min-w-0 flex-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "font-display text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight truncate",
						children: selectedDateHeading
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs text-neutral-500 dark:text-neutral-400 tabular-nums whitespace-nowrap shrink-0",
						children: dayEvents.length === 0 ? isDe ? "Keine Einträge" : "No entries" : dayEvents.length === 1 ? isDe ? "1 Termin" : "1 event" : isDe ? `${dayEvents.length} Termine` : `${dayEvents.length} events`
					})]
				}), !editingDraft && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: openNewEventForm,
					className: "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-[#36752A] dark:text-[#82D470] hover:bg-[#4E9A3F]/10 dark:hover:bg-[#6FBF5E]/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CalendarPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Termin" : "Add event" })]
				})]
			}), settings.weatherEnabled && settings.weatherShowDailyInEvents && selectedDayWeather && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-2.5 pt-2.5 border-t border-neutral-100 dark:border-neutral-800/70 flex items-center justify-between gap-2 text-[13px] text-neutral-700 dark:text-neutral-200 tabular-nums",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(WeatherIcon, {
						kind: selectedDayWeather.icon,
						className: "w-[18px] h-[18px] shrink-0"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "font-medium truncate",
						children: isDe ? selectedDayWeather.conditionDe : selectedDayWeather.conditionEn
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2.5 font-mono text-[13px] whitespace-nowrap shrink-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "text-neutral-900 dark:text-neutral-100 font-semibold",
						children: [formatTemperature(selectedDayWeather.tempMaxC, settings.weatherTempUnit), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-neutral-400 dark:text-neutral-500 font-normal",
							children: [" / ", formatTemperature(selectedDayWeather.tempMinC, settings.weatherTempUnit)]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Droplets, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}),
							selectedDayWeather.precipProb,
							"%"
						]
					})]
				})]
			})]
		}), editingDraft ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: handleSubmitDraft,
			className: "mt-3 flex flex-col gap-3 flex-1",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs font-semibold text-neutral-700 dark:text-neutral-200",
						children: events.some((ev) => ev.id === editingDraft.id) ? isDe ? "Termin bearbeiten" : "Edit event" : isDe ? "Neuer Termin" : "New event"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setEditingDraft(null),
						"aria-label": isDe ? "Abbrechen" : "Cancel",
						className: "p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
					className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
					children: isDe ? "Titel" : "Title"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "text",
					required: true,
					autoFocus: true,
					value: editingDraft.summary,
					onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
						...editingDraft,
						summary: e.target.value
					}),
					placeholder: isDe ? "z. B. Team-Besprechung" : "e.g. Team Sync",
					className: "w-full px-3 py-2 text-sm rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
				})] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
						children: isDe ? "Startdatum" : "Start date"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "date",
						value: editingDraft.startDate,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
							...editingDraft,
							startDate: e.target.value,
							endDate: editingDraft.endDate < e.target.value ? e.target.value : editingDraft.endDate
						}),
						className: "w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
						children: isDe ? "Enddatum" : "End date"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "date",
						min: editingDraft.startDate,
						value: editingDraft.endDate,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
							...editingDraft,
							endDate: e.target.value
						}),
						className: "w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
					})] })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer select-none",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "checkbox",
						checked: editingDraft.allDay,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
							...editingDraft,
							allDay: e.target.checked
						}),
						className: "rounded border-neutral-300 dark:border-neutral-600 accent-[#4E9A3F]"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Ganztägiger Termin" : "All-day event" })]
				}),
				!editingDraft.allDay && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
						children: isDe ? "Beginn" : "Start"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "time",
						value: editingDraft.startTime,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
							...editingDraft,
							startTime: e.target.value
						}),
						className: "w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
						children: isDe ? "Ende" : "End"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "time",
						value: editingDraft.endTime,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
							...editingDraft,
							endTime: e.target.value
						}),
						className: "w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
					})] })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5",
					children: isDe ? "Kalender / Farbe" : "Calendar / Color"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap items-center gap-1.5",
					children: CALENDAR_CATEGORIES.map((cat) => {
						const active = editingDraft.color === cat.color;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setEditingDraft({
								...editingDraft,
								color: cat.color,
								calendarName: cat.name
							}),
							className: `inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${active ? "border-neutral-900 dark:border-neutral-100 bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-neutral-100 font-medium" : "border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "w-2 h-2 rounded-xs shrink-0",
								style: { backgroundColor: cat.color }
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: cat.name })]
						}, cat.name);
					})
				})] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
					className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
					children: isDe ? "Notiz (optional)" : "Note (optional)"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "text",
					value: editingDraft.description,
					onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditingDraft({
						...editingDraft,
						description: e.target.value
					}),
					placeholder: isDe ? "Kurze Beschreibung" : "Short description",
					className: "w-full px-3 py-1.5 text-xs rounded-md bg-neutral-50 dark:bg-[#1A1D21] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
				})] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-auto pt-2 flex items-center justify-end gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setEditingDraft(null),
						className: "px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer",
						children: isDe ? "Abbrechen" : "Cancel"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "submit",
						className: "px-4 py-1.5 text-xs font-medium rounded-md bg-[#4E9A3F] hover:bg-[#438736] text-white transition-colors cursor-pointer",
						children: isDe ? "Speichern" : "Save"
					})]
				})
			]
		}) : dayEvents.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `flex-1 flex flex-col items-center justify-center text-center px-4 ${compact ? "py-5" : "py-10"}`,
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-medium text-neutral-700 dark:text-neutral-300",
					children: isDe ? "Keine Termine" : "No events"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-neutral-500 dark:text-neutral-400 max-w-[240px]",
					children: isDe ? "Für diesen Tag sind noch keine Ereignisse eingetragen." : "There are no scheduled events for this day yet."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: openNewEventForm,
					className: "mt-4 px-3.5 py-2 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer",
					children: isDe ? "Ersten Termin erstellen" : "Create first event"
				})
			]
		}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: `mt-2 flex-1 overflow-y-auto ${compact ? "max-h-[220px]" : "max-h-[340px]"} divide-y divide-neutral-100 dark:divide-neutral-800/80 pr-1`,
			children: dayEvents.map((evt: CalendarEvent) => {
				const meta = getEventStatusMeta(evt, selectedDate, now, use24h, locale);
				const isPast = meta.state === "past";
				const isPresent = meta.state === "present";
				return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `group py-2.5 px-2 -mx-2 rounded-md hover:bg-neutral-50 dark:hover:bg-white/4 transition-colors ${isPast ? "opacity-60" : ""}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "w-2 h-2 rounded-xs shrink-0",
									style: { backgroundColor: evt.color },
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: `text-xs font-mono tabular-nums truncate ${isPresent ? "font-semibold text-[#36752A] dark:text-[#82D470]" : "text-neutral-500 dark:text-neutral-400"}`,
									children: meta.timeDisplay
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[11px] text-neutral-400 dark:text-neutral-500 truncate",
									children: ["· ", evt.calendarName]
								})
							]
						}), meta.countdownText && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0 ${isPresent ? "text-[#36752A] dark:text-[#82D470]" : meta.isImminent ? "text-amber-700 dark:text-amber-400" : "text-neutral-500 dark:text-neutral-400"}`,
							children: meta.countdownText
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-1 pl-4 flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-snug break-words",
								children: evt.summary
							}), evt.description && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2",
								children: evt.description
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => openEditEventForm(evt),
								"aria-label": isDe ? "Termin bearbeiten" : "Edit event",
								className: "p-1.5 rounded text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-white/10 cursor-pointer",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Pencil, { className: "w-3.5 h-3.5" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => onDeleteEvent(evt.id),
								"aria-label": isDe ? "Termin löschen" : "Delete event",
								className: "p-1.5 rounded text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 cursor-pointer",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5" })
							})]
						})]
					})]
				}, evt.id);
			})
		})]
	});
};
