import { langOf } from './context-carry.js';

/** The language when the page names none, one that is no language tag, or one
 *  the browser cannot format, such as `fy` or `pap-AW`. */
const FALLBACK = 'nl-NL';

const formats = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

/** One formatter per language and options: a conversation formats the time of
 *  every message. A `lang` that is no language tag, such as `nl_NL` from a
 *  server locale, or an empty one, falls back to Dutch instead of throwing.
 *  So does one the browser does not know: it would take its own language. */
function cached<T extends Intl.DateTimeFormat | Intl.NumberFormat>(kind: string, lang: string, options: object, make: (locales: string[]) => T): T {
	const key = `${kind}|${lang}|${JSON.stringify(options)}`;
	let format = formats.get(key) as T | undefined;
	if (!format) {
		try {
			format = make(lang ? [lang, FALLBACK] : [FALLBACK]);
		} catch {
			format = make([FALLBACK]);
		}
		formats.set(key, format);
	}
	return format;
}

/** A date or time written in the language of the element. */
export function dateTimeFormat(el: Element, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
	return cached('date', langOf(el) ?? '', options, (locales) => new Intl.DateTimeFormat(locales, options));
}

/** A `datetime` value as text, without the spaces around it. A framework can
 *  set the property to a `Date`, which becomes its moment in ISO. With `day`,
 *  one at midnight where you are is that day, as `new Date(2026, 11, 10)` sets
 *  one: for what shows a day, where a moment at 00:00 is rare. */
export function dateTimeValue(value: unknown, day = false): string {
	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) return '';
		if (!day || value.getHours() || value.getMinutes() || value.getSeconds() || value.getMilliseconds()) return value.toISOString();
		const pad = (number: number) => String(number).padStart(2, '0');
		return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
	}
	return String(value ?? '').trim();
}

/** Whether a `datetime` value has a time of day to show. A day alone, as
 *  `2026-12-10`, has none: read by `Date`, it would be midnight in UTC. */
export function hasTime(value: unknown): boolean {
	return /\d:\d{2}/.test(dateTimeValue(value));
}

/** A `datetime` value as a date, without the spaces around it. A whole day,
 *  as `2026-12-10`, is that day where you are. `null` for anything else: a
 *  month or a year alone says no day, and a day that does not exist none. */
export function parseDateTime(value: unknown): Date | null {
	const text = dateTimeValue(value);
	const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
	if (day) {
		const [year, month, date] = day.slice(1).map(Number);
		const local = new Date(year, month - 1, date);
		return local.getMonth() === month - 1 && local.getDate() === date ? local : null;
	}
	if (!hasTime(text)) return null;
	const date = new Date(text);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** What a time of day shows: hours and minutes, as `14:32`. */
export const TIME_OF_DAY = { hour: '2-digit', minute: '2-digit' } as const;

/** The time of day of a `datetime` value, in the language of the element, or
 *  '' for a value without one. */
export function timeText(el: Element, value: unknown): string {
	const date = hasTime(value) ? parseDateTime(value) : null;
	return date ? dateTimeFormat(el, TIME_OF_DAY).format(date) : '';
}

/** A number written in the language of the element. */
export function numberFormat(el: Element, options: Intl.NumberFormatOptions): Intl.NumberFormat {
	return cached('number', langOf(el) ?? '', options, (locales) => new Intl.NumberFormat(locales, options));
}
