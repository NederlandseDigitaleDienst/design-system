import { langOf } from './carried-context.js';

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

/** Whether a `datetime` value is a day alone, as `2026-12-10`, with no time
 *  to show: read by `Date`, it would be midnight in UTC. */
export function isDayAlone(value: string | null | undefined): boolean {
	return /^\d{4}-\d{2}-\d{2}$/.test(value ?? '');
}

/** A number written in the language of the element. */
export function numberFormat(el: Element, options: Intl.NumberFormatOptions): Intl.NumberFormat {
	return cached('number', langOf(el) ?? '', options, (locales) => new Intl.NumberFormat(locales, options));
}
