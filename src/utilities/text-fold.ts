const MARKS = /\p{M}+/gu;

/** Text as someone types it in a hurry: lower case and without accents, so
 *  "Curaçao" and "curacao" are the same. */
export function foldText(text: string): string {
	return text.normalize('NFD').replace(MARKS, '').toLowerCase();
}

/**
 * Where `query` stands in `text`, as [start, end] in `text` itself. Folding can
 * change the length of a text, so an index in the folded text says nothing
 * about the original.
 */
export function findFolded(text: string, query: string): Array<[number, number]> {
	const needle = foldText(query);
	if (!needle) return [];
	let folded = '';
	// For every character of the folded text, where it starts in `text`.
	const starts: number[] = [];
	let index = 0;
	for (const character of text) {
		const part = foldText(character);
		folded += part;
		for (let i = 0; i < part.length; i++) starts.push(index);
		index += character.length;
	}
	starts.push(text.length);

	const found: Array<[number, number]> = [];
	let at = folded.indexOf(needle);
	while (at !== -1) {
		const start = starts[at];
		let end = starts[at + needle.length];
		// Half of a character that folds to two counts as the whole character.
		if (end === starts[at + needle.length - 1]) end += String.fromCodePoint(text.codePointAt(end)!).length;
		found.push([start, end]);
		at = folded.indexOf(needle, at + needle.length);
	}
	return found;
}
