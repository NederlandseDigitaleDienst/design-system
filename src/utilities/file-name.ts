/** Splits a name at its last dot. A leading dot (".env") is no extension. */
export function splitName(name: string): [string, string] {
	const dot = name.lastIndexOf('.');
	return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
}

/** Characters of the name kept in view before the extension in the first
 *  render, before anything is measured. */
const NAME_END_LENGTH = 8;

/** The split of the first render, done by CSS: a start that is cut short when it
 *  does not fit, and an end, the last characters and the extension, that stays. */
export function splitForTruncation(name: string): [string, string] {
	const [base, extension] = splitName(name);
	let cut = Math.max(0, base.length - NAME_END_LENGTH);
	// A space goes with the start, so it does not show beside the ellipsis.
	while (cut < base.length && base[cut] === ' ') cut += 1;
	return [base.slice(0, cut), base.slice(cut) + extension];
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
