import { CalendarEvent, SupportedLocale } from '../types/calendar';
import { pad2, toDateKey } from '../utils/strftime';

export interface EventStatusMeta {
  state: 'past' | 'present' | 'future';
  timeDisplay: string;
  countdownText: string;
  isImminent: boolean;
  isMultiDay: boolean;
}

function shiftDays(base: Date, delta: number): string {
	return toDateKey(new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta, 12, 0, 0));
}
export function createInitialEvents(now: Date = new Date()): CalendarEvent[] {
	const todayKey = toDateKey(now);
	const currentHour = now.getHours();
	const currentMin = now.getMinutes();
	const pastStartHour = Math.max(7, currentHour - 2);
	const pastEndHour = Math.max(8, currentHour - 1);
	const nextStartMinTotal = currentHour * 60 + currentMin + 25;
	const nextStartH = Math.min(22, Math.floor(nextStartMinTotal / 60));
	const nextStartM = nextStartMinTotal % 60;
	const nextEndH = Math.min(23, nextStartH + 1);
	const laterStartH = Math.min(22, nextEndH + 1);
	const laterEndH = Math.min(23, laterStartH + 1);
	return [
		{
			id: "evt-today-past",
			summary: "Morgen-Standup & Systemprüfung",
			description: "Kurzer Abgleich der laufenden Aufgaben und Paket-Updates.",
			startDate: todayKey,
			endDate: todayKey,
			startTime: `${pad2(pastStartHour)}:00`,
			endTime: `${pad2(pastEndHour)}:30`,
			allDay: false,
			color: "#2B78C5",
			calendarName: "Arbeit"
		},
		{
			id: "evt-today-allday",
			summary: "Cinnamon Applet Release-Vorbereitung",
			description: "Prüfung von settings-schema.json, Übersetzungen und Verpackung.",
			startDate: todayKey,
			endDate: todayKey,
			startTime: "00:00",
			endTime: "23:59",
			allDay: true,
			color: "#4E9A3F",
			calendarName: "Projekte"
		},
		{
			id: "evt-today-next",
			summary: "Architektur-Review: EventView & Kalender-Grid",
			description: "Durchsicht der mehrtägigen Ereignisse und ISO-Kalenderwochen.",
			startDate: todayKey,
			endDate: todayKey,
			startTime: `${pad2(nextStartH)}:${pad2(nextStartM)}`,
			endTime: `${pad2(nextEndH)}:${pad2(nextStartM)}`,
			allDay: false,
			color: "#C87A19",
			calendarName: "Projekte"
		},
		{
			id: "evt-today-later",
			summary: "Sport & Ausgleich",
			description: "Abendrunde im Park.",
			startDate: todayKey,
			endDate: todayKey,
			startTime: `${pad2(laterStartH)}:00`,
			endTime: `${pad2(laterEndH)}:00`,
			allDay: false,
			color: "#7D54B2",
			calendarName: "Persönlich"
		},
		{
			id: "evt-multiday",
			summary: "Linux Mint Community-Sprint",
			description: "Mehrtägige Arbeitsphase für Desktop-Applets und Themes.",
			startDate: shiftDays(now, 1),
			endDate: shiftDays(now, 3),
			startTime: "09:00",
			endTime: "17:00",
			allDay: true,
			color: "#4E9A3F",
			calendarName: "Projekte"
		},
		{
			id: "evt-tomorrow-call",
			summary: "Abstimmung mit Design-Team",
			description: "Typografie- und Kontrastkontrolle für Mint-Y Hell & Dunkel.",
			startDate: shiftDays(now, 1),
			endDate: shiftDays(now, 1),
			startTime: "10:30",
			endTime: "11:30",
			allDay: false,
			color: "#2B78C5",
			calendarName: "Arbeit"
		},
		{
			id: "evt-deadline",
			summary: "Abgabetermin Dokumentation",
			description: "Abschließende Kontrolle der README- und Installationshinweise.",
			startDate: shiftDays(now, 5),
			endDate: shiftDays(now, 5),
			startTime: "15:00",
			endTime: "16:00",
			allDay: false,
			color: "#C83E3B",
			calendarName: "Wichtig"
		},
		{
			id: "evt-prev-day",
			summary: "Backup-Routine & Kernel-Check",
			description: "Timeshift-Snapshot erstellt und überprüft.",
			startDate: shiftDays(now, -2),
			endDate: shiftDays(now, -2),
			startTime: "18:00",
			endTime: "18:45",
			allDay: false,
			color: "#4E9A3F",
			calendarName: "Persönlich"
		}
	];
}
function getEventDateBounds(evt: CalendarEvent) {
	const [sy, sm, sd] = evt.startDate.split("-").map(Number);
	const [ey, em, ed] = evt.endDate.split("-").map(Number);
	if (evt.allDay) return {
		start: new Date(sy, sm - 1, sd, 0, 0, 0, 0),
		end: new Date(ey, em - 1, ed, 23, 59, 59, 999)
	};
	const [sh, smin] = evt.startTime.split(":").map(Number);
	const [eh, emin] = evt.endTime.split(":").map(Number);
	return {
		start: new Date(sy, sm - 1, sd, sh || 0, smin || 0, 0, 0),
		end: new Date(ey, em - 1, ed, eh || 0, emin || 0, 0, 0)
	};
}
/**
* Port of EventDataList.get_event_list() from Cinnamon's eventView.js:
* - Filters events overlapping the selected date (including multi-day spans).
* - Sorts chronologically by start time.
* - For today, keeps all-day events right above the current or first pending event.
*/
export function getEventsForDate(events: CalendarEvent[], selectedDate: Date, now: Date = /* @__PURE__ */ new Date()): CalendarEvent[] {
	const dayKey = toDateKey(selectedDate);
	const matching = events.filter((e) => e.startDate <= dayKey && e.endDate >= dayKey);
	matching.sort((a, b) => {
		const boundsA = getEventDateBounds(a);
		const boundsB = getEventDateBounds(b);
		return boundsA.start.getTime() - boundsB.start.getTime();
	});
	if (dayKey !== toDateKey(now)) return matching;
	const allDays = matching.filter((e) => e.allDay);
	const timed = matching.filter((e) => !e.allDay);
	const pastTimed: CalendarEvent[] = [];
	const activeOrUpcomingTimed: CalendarEvent[] = [];
	for (const evt of timed) {
		const { end } = getEventDateBounds(evt);
		if (end.getTime() < now.getTime()) pastTimed.push(evt);
		else activeOrUpcomingTimed.push(evt);
	}
	return [
		...pastTimed,
		...allDays,
		...activeOrUpcomingTimed
	];
}
export function getColorsForDate(events: CalendarEvent[], date: Date): string[] {
	const dayKey = toDateKey(date);
	return events.filter((e) => e.startDate <= dayKey && e.endDate >= dayKey).map((e) => e.color);
}
export const getEventColorsForDate = getColorsForDate;
function formatTimeValue(timeStr: string, use24h: boolean): string {
	const [hRaw, mRaw] = timeStr.split(":").map(Number);
	const h = hRaw || 0;
	const m = mRaw || 0;
	if (use24h) return `${pad2(h)}:${pad2(m)}`;
	const h12 = h % 12 || 12;
	const suffix = h >= 12 ? "PM" : "AM";
	return `${h12}:${pad2(m)} ${suffix}`;
}
export function getEventStatusMeta(evt: CalendarEvent, selectedDate: Date, now: Date, use24h: boolean, locale: SupportedLocale): EventStatusMeta {
	const { start, end } = getEventDateBounds(evt);
	const isMultiDay = evt.startDate !== evt.endDate;
	const todayKey = toDateKey(now);
	const selectedKey = toDateKey(selectedDate);
	const startsToday = evt.startDate === todayKey;
	const isDe = locale === "de-DE";
	let timeDisplay = "";
	if (evt.allDay) {
		if (isMultiDay) {
			const startD = /* @__PURE__ */ new Date(evt.startDate + "T12:00:00");
			const endD = /* @__PURE__ */ new Date(evt.endDate + "T12:00:00");
			const fmt = new Intl.DateTimeFormat(locale, {
				day: "numeric",
				month: "short"
			});
			timeDisplay = isDe ? `Ganztägig · ${fmt.format(startD)} – ${fmt.format(endD)}` : `All day · ${fmt.format(startD)} – ${fmt.format(endD)}`;
		} else timeDisplay = isDe ? "Ganztägig" : "All day";
	} else if (isMultiDay) {
		if (evt.startDate === selectedKey) timeDisplay = `${formatTimeValue(evt.startTime, use24h)} →`;
		else if (evt.endDate === selectedKey) timeDisplay = `→ ${formatTimeValue(evt.endTime, use24h)}`;
		else timeDisplay = isDe ? "Ganztägig (Fortlaufend)" : "All day (Continuing)";
	} else timeDisplay = `${formatTimeValue(evt.startTime, use24h)} – ${formatTimeValue(evt.endTime, use24h)}`;
	const msUntilStart = start.getTime() - now.getTime();
	const msUntilFinish = end.getTime() - now.getTime();
	const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
	const [sy, sm, sd] = evt.startDate.split("-").map(Number);
	const [ey, em, ed] = evt.endDate.split("-").map(Number);
	const startMidnight = new Date(sy, sm - 1, sd).getTime();
	const endMidnight = new Date(ey, em - 1, ed).getTime();
	const msPerDay = 864e5;
	const daysUntilStart = Math.round((startMidnight - todayMidnight) / msPerDay);
	const daysUntilEnd = Math.round((endMidnight - todayMidnight) / msPerDay);
	if (msUntilFinish < 0) return {
		state: "past",
		countdownText: "",
		timeDisplay,
		isImminent: false,
		isMultiDay
	};
	if (msUntilStart > 0) {
		let countdownText = "";
		let isImminent = false;
		if ((startsToday || daysUntilStart <= 0) && !evt.allDay) {
			const totalMinutes = Math.ceil(msUntilStart / 6e4);
			if (totalMinutes <= 1) {
				countdownText = isDe ? "In < 1 Min." : "In < 1 min";
				isImminent = true;
			} else if (totalMinutes < 60) {
				countdownText = isDe ? `In ${totalMinutes} Min.` : `In ${totalMinutes} min`;
				isImminent = totalMinutes <= 15;
			} else {
				const hrs = Math.floor(totalMinutes / 60);
				const mins = totalMinutes % 60;
				if (mins === 0) countdownText = isDe ? `In ${hrs} Std.` : `In ${hrs} hr`;
				else countdownText = isDe ? `In ${hrs} Std. ${mins} Min.` : `In ${hrs}h ${mins}m`;
			}
		} else if (daysUntilStart === 1) countdownText = isDe ? "Morgen" : "Tomorrow";
		else if (daysUntilStart >= 2) countdownText = isDe ? `In ${daysUntilStart} Tagen` : `In ${daysUntilStart} days`;
		return {
			state: "future",
			countdownText,
			timeDisplay,
			isImminent,
			isMultiDay
		};
	}
	let presentCountdown = "";
	if (isMultiDay) {
		if (daysUntilEnd <= 0) presentCountdown = isDe ? "Endet heute" : "Ends today";
		else if (daysUntilEnd === 1) presentCountdown = isDe ? "Noch 1 Tag" : "1 day left";
		else presentCountdown = isDe ? `Noch ${daysUntilEnd} Tage` : `${daysUntilEnd} days left`;
	} else if (evt.allDay) presentCountdown = isDe ? "Heute" : "Today";
	else presentCountdown = isDe ? "Läuft gerade" : "In progress";
	return {
		state: "present",
		countdownText: presentCountdown,
		timeDisplay,
		isImminent: false,
		isMultiDay
	};
}
