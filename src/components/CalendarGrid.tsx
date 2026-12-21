import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { AppletSettings, CalendarEvent } from '../types/calendar';
import { getColorsForDate } from '../data/defaultEvents';
import { getISOWeekNumber, isSameDay } from '../utils/strftime';

export interface CalendarGridProps {
  selectedDate: Date;
  today: Date;
  events: CalendarEvent[];
  settings: AppletSettings;
  onSelectDate: (date: Date) => void;
  onResetToday: () => void;
}

function browseDate(base: Date, yearDelta: number, monthDelta: number): Date {
	let year = base.getFullYear() + yearDelta;
	let month = base.getMonth() + monthDelta;
	if (month > 11) {
		year += 1;
		month = 0;
	} else if (month < 0) {
		year -= 1;
		month = 11;
	}
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const day = Math.min(base.getDate(), daysInMonth);
	return new Date(year, month, day, 12, 0, 0);
}
export const CalendarGrid: React.FC<CalendarGridProps> = ({ selectedDate, today, events, settings, onSelectDate, onResetToday }) => {
	const isTodaySelected = isSameDay(selectedDate, today);
	const { locale, weekStart, showWeekNumbers, showEvents } = settings;
	const isDe = locale === "de-DE";
	const todayWeekday = import_react.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long" }).format(today), [locale, today]);
	const todayShortDate = import_react.useMemo(() => new Intl.DateTimeFormat(locale, {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(today), [locale, today]);
	const monthLabel = import_react.useMemo(() => new Intl.DateTimeFormat(locale, { month: "long" }).format(selectedDate), [locale, selectedDate]);
	const weekdayHeaders = import_react.useMemo(() => {
		const headers = [];
		for (let i = 0; i < 7; i++) {
			const d = new Date(2023, 0, 1 + (weekStart + i) % 7, 12, 0, 0);
			headers.push(new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d).replace(/\.$/, ""));
		}
		return headers;
	}, [locale, weekStart]);
	const weeks = import_react.useMemo(() => {
		const firstOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1, 12, 0, 0);
		const daysToWeekStart = (7 + firstOfMonth.getDay() - weekStart) % 7;
		const gridStart = new Date(firstOfMonth);
		gridStart.setDate(firstOfMonth.getDate() - daysToWeekStart);
		const rows = [];
		const cursor = new Date(gridStart);
		for (let row = 0; row < 6; row++) {
			const days = [];
			let thursdayDate = new Date(cursor);
			for (let col = 0; col < 7; col++) {
				const cellDate = new Date(cursor);
				days.push(cellDate);
				if (cellDate.getDay() === 4) thursdayDate = cellDate;
				cursor.setDate(cursor.getDate() + 1);
			}
			rows.push({
				weekNumber: getISOWeekNumber(thursdayDate),
				days
			});
		}
		return rows;
	}, [selectedDate, weekStart]);
	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		if (Math.abs(e.deltaY) < 6) return;
		e.preventDefault();
		if (e.deltaY < 0) onSelectDate(browseDate(selectedDate, 0, -1));
		else onSelectDate(browseDate(selectedDate, 0, 1));
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col select-none",
		onWheel: handleWheel,
		"aria-label": isDe ? "Kalenderansicht" : "Calendar view",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				disabled: isTodaySelected,
				onClick: onResetToday,
				title: isTodaySelected ? isDe ? "Heute ist bereits ausgewählt" : "Today is already selected" : isDe ? "Zurück zu heute springen" : "Jump back to today",
				className: `group w-full text-left px-3 py-2.5 rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${isTodaySelected ? "cursor-default" : "cursor-pointer hover:bg-neutral-100 dark:hover:bg-white/6"}`,
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-xs font-medium text-neutral-500 dark:text-neutral-400",
						children: todayWeekday
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "font-display text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums",
						children: todayShortDate
					})] }), !isTodaySelected && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs font-medium text-[#3F8432] dark:text-[#78C966] group-hover:underline whitespace-nowrap shrink-0",
						children: isDe ? "Zu heute wechseln" : "Switch to today"
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 flex items-center justify-between px-1",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-0.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => onSelectDate(browseDate(selectedDate, -1, 0)),
							"aria-label": isDe ? "Vorheriges Jahr" : "Previous year",
							title: isDe ? "Vorheriges Jahr" : "Previous year",
							className: "h-9 w-9 inline-flex items-center justify-center rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronsLeft, { className: "w-4 h-4" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => onSelectDate(browseDate(selectedDate, 0, -1)),
							"aria-label": isDe ? "Vorheriger Monat" : "Previous month",
							title: isDe ? "Vorheriger Monat" : "Previous month",
							className: "h-9 w-9 inline-flex items-center justify-center rounded-md text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
								children: monthLabel
							}),
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-display text-sm font-medium text-neutral-500 dark:text-neutral-400 tabular-nums",
								children: selectedDate.getFullYear()
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-0.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => onSelectDate(browseDate(selectedDate, 0, 1)),
							"aria-label": isDe ? "Nächster Monat" : "Next month",
							title: isDe ? "Nächster Monat" : "Next month",
							className: "h-9 w-9 inline-flex items-center justify-center rounded-md text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-4 h-4" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => onSelectDate(browseDate(selectedDate, 1, 0)),
							"aria-label": isDe ? "Nächstes Jahr" : "Next year",
							title: isDe ? "Nächstes Jahr" : "Next year",
							className: "h-9 w-9 inline-flex items-center justify-center rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronsRight, { className: "w-4 h-4" })
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `grid gap-1 mb-1 ${showWeekNumbers ? "grid-cols-[2.25rem_repeat(7,minmax(0,1fr))]" : "grid-cols-7"}`,
					children: [showWeekNumbers && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-8 flex items-center justify-center text-[11px] font-medium text-neutral-400 dark:text-neutral-500",
						children: isDe ? "KW" : "Wk"
					}), weekdayHeaders.map((dayName, idx) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-8 flex items-center justify-center text-xs font-medium text-neutral-500 dark:text-neutral-400",
						children: dayName
					}, `${dayName}-${idx}`))]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-col gap-1",
					children: weeks.map((week, rowIdx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `grid gap-1 items-center ${showWeekNumbers ? "grid-cols-[2.25rem_repeat(7,minmax(0,1fr))]" : "grid-cols-7"}`,
						children: [showWeekNumbers && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-10 flex items-center justify-center text-[11px] font-mono tabular-nums text-neutral-400 dark:text-neutral-500 border-r border-neutral-200/80 dark:border-neutral-800 pr-1",
							title: isDe ? `Kalenderwoche ${week.weekNumber}` : `Week ${week.weekNumber}`,
							children: week.weekNumber
						}), week.days.map((dayDate) => {
							const isToday = isSameDay(dayDate, today);
							const isSelected = isSameDay(dayDate, selectedDate);
							const isOtherMonth = dayDate.getMonth() !== selectedDate.getMonth();
							const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
							const dotColors = showEvents ? getColorsForDate(events, dayDate) : [];
							let cellStyle = "text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/8";
							if (isSelected) cellStyle = "bg-[#4E9A3F] text-white font-semibold hover:bg-[#438736] dark:bg-[#58A848] dark:text-[#0F140E]";
							else if (isToday) cellStyle = "bg-[#4E9A3F]/14 text-[#2F6A23] dark:bg-[#6FBF5E]/20 dark:text-[#8EE07D] font-semibold hover:bg-[#4E9A3F]/22";
							else if (isOtherMonth) cellStyle = "text-neutral-400 dark:text-neutral-600 hover:bg-neutral-100/70 dark:hover:bg-white/5";
							else if (isWeekend) cellStyle = "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/8";
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => onSelectDate(dayDate),
								"aria-pressed": isSelected,
								"aria-label": new Intl.DateTimeFormat(locale, {
									weekday: "long",
									day: "numeric",
									month: "long",
									year: "numeric"
								}).format(dayDate),
								className: `relative h-10 w-full flex flex-col items-center justify-center rounded-md text-[13px] tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${cellStyle}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "leading-none",
									children: dayDate.getDate()
								}), dotColors.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mt-1 flex items-center justify-center gap-0.5 max-w-[28px] overflow-hidden",
									"aria-hidden": "true",
									children: dotColors.slice(0, 4).map((color: string, idx: number) => /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "w-1.5 h-1.5 rounded-full shrink-0",
										style: { backgroundColor: isSelected ? "rgba(255,255,255,0.9)" : color }
									}, `${color}-${idx}`))
								})]
							}, dayDate.toISOString());
						})]
					}, `week-${rowIdx}-${week.weekNumber}`))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 pt-2.5 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Mausrad wechselt Monat" : "Scroll wheel changes month" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "tabular-nums",
					children: isDe ? `KW ${getISOWeekNumber(selectedDate)}` : `Week ${getISOWeekNumber(selectedDate)}`
				})]
			})
		]
	});
};
