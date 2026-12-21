import { html, type TemplateResult } from 'lit';
import { wrapFileName } from '../assets/styles/text-wrap.js';

/** What stands after the last dot reads as an extension when it is one short
 *  word: "Besluit nr. 12 over de aanvraag" has none. */
const EXTENSION = /\.[^\s.]{1,10}$/;

/** Splits a name before its extension. A leading dot (".env") is no extension. */
export function splitName(name: string): [string, string] {
	const dot = name.search(EXTENSION);
	return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
}

/** Format icons by extension; a format without one gets the plain file. */
const FORMAT_ICONS: Record<string, string> = {
	pdf: 'file-pdf',
	png: 'file-png',
	jpg: 'file-jpg',
	jpeg: 'file-jpg',
	gif: 'file-gif',
	webp: 'file-webp',
	svg: 'file-svg',
	heic: 'file-heic',
	tif: 'file-tiff',
	tiff: 'file-tiff',
	csv: 'file-csv',
	md: 'file-markdown',
	markdown: 'file-markdown',
	txt: 'file-text',
	odt: 'file-odt',
	ods: 'file-ods',
	odp: 'file-odp',
	odg: 'file-odg',
	odf: 'file-odf',
};

/** The icon of the format a file name ends in, or the plain file. */
export function fileFormatIcon(name: string): string {
	return FORMAT_ICONS[splitName(name)[1].slice(1).toLowerCase()] ?? 'file';
}

/**
 * Places a file name may break that the browser does not offer: before a dot,
 * so an extension moves to the next line together with its dot, and after an
 * underscore or a slash. Never at the start (`.env`), and never between two of
 * them. A hyphen and a space are left to the browser, which breaks there
 * already.
 */
const BREAK = /(?<=[^._/])(?=\.)|(?<=[_/])(?=[^._/])/;

/** The pieces of a file name between the places it may break. */
export function fileNameParts(name: string): string[] {
	return name.split(BREAK);
}

/**
 * A file name with a `<wbr>` at each place it may break, for a template. The
 * text stays the same: a copy, a search in the page and a screen reader get the
 * name as it is. Use it with `wrapFileName` from text-wrap.ts, for a name that
 * may take more than one line.
 */
export function fileNameBreaks(name: string): TemplateResult {
	return html`${fileNameParts(name).map((part, i) => (i ? html`<wbr>${part}` : part))}`;
}

/** The same in an element of your own, such as a probe that measures the name. */
export function setFileNameBreaks(el: Element, name: string): void {
	el.replaceChildren(...fileNameParts(name).flatMap((part, i) => (i ? [document.createElement('wbr'), part] : [part])));
}

/** Tells whether text fits in `lines` lines of `width`, wrapped the way a name on
 *  more lines is: with `wrapFileName` and the places to break of
 *  `fileNameBreaks`, so the measure and the name break alike. Call `done` after. */
export function lineFitter(container: Element, width: number, lines: number): { fits: (text: string) => boolean; done: () => void } {
	const probe = document.createElement('span');
	probe.style.cssText = `position: absolute; visibility: hidden; display: block; width: ${width}px; white-space: normal; ${wrapFileName.cssText}`;
	container.append(probe);
	const lineHeight = parseFloat(getComputedStyle(probe).lineHeight);
	return {
		fits: (text) => {
			setFileNameBreaks(probe, text);
			return probe.getBoundingClientRect().height <= lines * lineHeight + 0.5;
		},
		done: () => probe.remove(),
	};
}
