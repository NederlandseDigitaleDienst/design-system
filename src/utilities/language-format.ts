import { langOf } from './carried-context.js';

/** The language when the page names none, or names one that is no language tag. */
const FALLBACK = 'nl-NL';

const formats = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

/** One formatter per language and options: a conversation formats the time of
 *  every message. A `lang` that is no language tag, such as `nl_NL` from a
 *  server locale, or an empty one, falls back to Dutch instead of throwing. */
function cached<T extends Intl.DateTimeFormat | Intl.NumberFormat>(kind: string, lang: string, options: object, make: (lang: string) => T): T {
	const key = `${kind}|${lang}|${JSON.stringify(options)}`;
	let format = formats.get(key) as T | undefined;
	if (!format) {
		try {
			format = make(lang || FALLBACK);
		} catch {
			format = make(FALLBACK);
		}
		formats.set(key, format);
	}
	return format;
}

/** A date or time written in the language of the element. */
export function dateTimeFormat(el: Element, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
	return cached('date', langOf(el) ?? '', options, (lang) => new Intl.DateTimeFormat(lang, options));
}

/** A number written in the language of the element. */
export function numberFormat(el: Element, options: Intl.NumberFormatOptions): Intl.NumberFormat {
	return cached('number', langOf(el) ?? '', options, (lang) => new Intl.NumberFormat(lang, options));
}
