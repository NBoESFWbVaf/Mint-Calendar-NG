import { SupportedLocale } from '../types/calendar';

export const STRFTIME_TOKENS = [
	{
		token: "%H",
		labelDe: "Stunde (00–23)",
		labelEn: "Hour (00–23)",
		exampleKey: "%H"
	},
	{
		token: "%M",
		labelDe: "Minute (00–59)",
		labelEn: "Minute (00–59)",
		exampleKey: "%M"
	},
	{
		token: "%S",
		labelDe: "Sekunde (00–59)",
		labelEn: "Second (00–59)",
		exampleKey: "%S"
	},
	{
		token: "%I",
		labelDe: "Stunde 12h (01–12)",
		labelEn: "Hour 12h (01–12)",
		exampleKey: "%I"
	},
	{
		token: "%p",
		labelDe: "AM / PM",
		labelEn: "AM / PM",
		exampleKey: "%p"
	},
	{
		token: "%A",
		labelDe: "Wochentag (lang)",
		labelEn: "Weekday (full)",
		exampleKey: "%A"
	},
	{
		token: "%a",
		labelDe: "Wochentag (kurz)",
		labelEn: "Weekday (abbr)",
		exampleKey: "%a"
	},
	{
		token: "%e",
		labelDe: "Tag im Monat (1–31)",
		labelEn: "Day of month (1–31)",
		exampleKey: "%e"
	},
	{
		token: "%d",
		labelDe: "Tag zweistellig (01–31)",
		labelEn: "Day padded (01–31)",
		exampleKey: "%d"
	},
	{
		token: "%B",
		labelDe: "Monatsname (lang)",
		labelEn: "Month name (full)",
		exampleKey: "%B"
	},
	{
		token: "%b",
		labelDe: "Monatsname (kurz)",
		labelEn: "Month name (abbr)",
		exampleKey: "%b"
	},
	{
		token: "%m",
		labelDe: "Monatszahl (01–12)",
		labelEn: "Month number (01–12)",
		exampleKey: "%m"
	},
	{
		token: "%Y",
		labelDe: "Jahr (4-stellig)",
		labelEn: "Year (4 digits)",
		exampleKey: "%Y"
	},
	{
		token: "%y",
		labelDe: "Jahr (2-stellig)",
		labelEn: "Year (2 digits)",
		exampleKey: "%y"
	},
	{
		token: "%V",
		labelDe: "Kalenderwoche (ISO)",
		labelEn: "ISO week number",
		exampleKey: "%V"
	},
	{
		token: "%n",
		labelDe: "Zeilenumbruch",
		labelEn: "Newline",
		exampleKey: "%n"
	}
];
export function pad2(n: number): string {
	return n < 10 ? `0${n}` : `${n}`;
}
export function getISOWeekNumber(date: Date): number {
	const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
	const dayNum = temp.getUTCDay() || 7;
	temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
	const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
	return Math.ceil(((temp.getTime() - yearStart.getTime()) / 864e5 + 1) / 7);
}
function getDayOfYear(date: Date): number {
	const start = new Date(date.getFullYear(), 0, 0);
	const diff = date.getTime() - start.getTime();
	return Math.floor(diff / 864e5);
}
var VALID_SPECIFIERS = /* @__PURE__ */ new Set([
	"a",
	"A",
	"b",
	"B",
	"c",
	"C",
	"d",
	"D",
	"e",
	"F",
	"H",
	"I",
	"j",
	"k",
	"l",
	"m",
	"M",
	"n",
	"p",
	"P",
	"r",
	"R",
	"s",
	"S",
	"t",
	"T",
	"u",
	"V",
	"w",
	"W",
	"x",
	"X",
	"y",
	"Y",
	"z",
	"Z",
	"%"
]);
/**
* Formats a Date using Cinnamon / GLib strftime specifiers.
* Mirrors CinnamonDesktop.WallClock behavior including ~CLOCK FORMAT ERROR~ validation.
*/
export function formatStrftime(date: Date, format: string, locale: SupportedLocale = "de-DE"): { text: string; isError: boolean } {
	if (!format) return {
		text: "",
		isError: false
	};
	let out = "";
	let i = 0;
	while (i < format.length) {
		const ch = format[i];
		if (ch !== "%") {
			out += ch;
			i++;
			continue;
		}
		if (i + 1 >= format.length) return {
			text: `~CLOCK FORMAT ERROR~ ${formatFallbackTime(date)}`,
			isError: true
		};
		let next = format[i + 1];
		let advance = 2;
		if ((next === "O" || next === "E" || next === "-" || next === "_" || next === "0") && i + 2 < format.length) {
			next = format[i + 2];
			advance = 3;
		}
		if (!VALID_SPECIFIERS.has(next)) return {
			text: `~CLOCK FORMAT ERROR~ ${formatFallbackTime(date)}`,
			isError: true
		};
		out += resolveToken(date, next, locale);
		i += advance;
	}
	return {
		text: out,
		isError: false
	};
}
function formatFallbackTime(date: Date): string {
	return `${date.getHours() % 12 || 12}:${pad2(date.getMinutes())} ${date.getHours() >= 12 ? "PM" : "AM"}`;
}
function resolveToken(date: Date, spec: string, locale: SupportedLocale): string {
	const hours24 = date.getHours();
	const hours12 = hours24 % 12 || 12;
	const minutes = date.getMinutes();
	const seconds = date.getSeconds();
	const day = date.getDate();
	const month = date.getMonth() + 1;
	const year = date.getFullYear();
	switch (spec) {
		case "%": return "%";
		case "n": return "\n";
		case "t": return "	";
		case "a": return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
		case "A": return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date);
		case "b": return new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
		case "B": return new Intl.DateTimeFormat(locale, { month: "long" }).format(date);
		case "c": return new Intl.DateTimeFormat(locale, {
			dateStyle: "medium",
			timeStyle: "medium"
		}).format(date);
		case "C": return String(Math.floor(year / 100));
		case "d": return pad2(day);
		case "D": return `${pad2(month)}/${pad2(day)}/${String(year).slice(-2)}`;
		case "e": return String(day);
		case "F": return `${year}-${pad2(month)}-${pad2(day)}`;
		case "H": return pad2(hours24);
		case "I": return pad2(hours12);
		case "j": return String(getDayOfYear(date)).padStart(3, "0");
		case "k": return String(hours24);
		case "l": return String(hours12);
		case "m": return pad2(month);
		case "M": return pad2(minutes);
		case "p": return hours24 >= 12 ? "PM" : "AM";
		case "P": return hours24 >= 12 ? "pm" : "am";
		case "r": return `${pad2(hours12)}:${pad2(minutes)}:${pad2(seconds)} ${hours24 >= 12 ? "PM" : "AM"}`;
		case "R": return `${pad2(hours24)}:${pad2(minutes)}`;
		case "s": return String(Math.floor(date.getTime() / 1e3));
		case "S": return pad2(seconds);
		case "T": return `${pad2(hours24)}:${pad2(minutes)}:${pad2(seconds)}`;
		case "u": return String(date.getDay() === 0 ? 7 : date.getDay());
		case "V": return pad2(getISOWeekNumber(date));
		case "w": return String(date.getDay());
		case "W": return pad2(getISOWeekNumber(date));
		case "x": return new Intl.DateTimeFormat(locale, { dateStyle: "short" }).format(date);
		case "X": return new Intl.DateTimeFormat(locale, { timeStyle: "medium" }).format(date);
		case "y": return String(year).slice(-2);
		case "Y": return String(year);
		case "z": {
			const offset = -date.getTimezoneOffset();
			return `${offset >= 0 ? "+" : "-"}${pad2(Math.floor(Math.abs(offset) / 60))}${pad2(Math.abs(offset) % 60)}`;
		}
		case "Z": return new Intl.DateTimeFormat(locale, { timeZoneName: "short" }).formatToParts(date).find((p) => p.type === "timeZoneName")?.value ?? "";
		default: return `%${spec}`;
	}
}
export function toDateKey(date: Date): string {
	return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
export function isSameDay(a: Date, b: Date): boolean {
	return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
