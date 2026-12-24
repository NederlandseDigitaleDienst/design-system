/**
 * What a pull request of the action remembers between runs. It is a block at the end of its
 * text, hidden in a comment: the version the project came from, the places that were on the
 * list, how the site builds, and the findings that wait for the design system, with their text.
 * A later release continues the pull request from there. Compressed, because the text of a pull
 * request has a limit and the list of a large project would take half of it.
 *
 *   node state.mjs read <body>                the state, as JSON ({} without one)
 *   node state.mjs choices <body>             the section "Keuzes" of the text, without its heading
 *   node state.mjs new <upgrade.json> <state> "true" when the list has a place the state had not
 */

import { readFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const MARK = 'nldd-upgrade-state';
const BLOCK = new RegExp(`<!-- ${MARK} ([A-Za-z0-9+/=]+) -->`);

export const stateBlock = (state) => `<!-- ${MARK} ${gzipSync(JSON.stringify(state)).toString('base64')} -->`;

const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** The state in the text of a pull request; nothing where someone rewrote it, and no `from` that is not a version. */
export function readState(body) {
	const block = BLOCK.exec(body)?.[1];
	if (!block) return {};
	try {
		const { from, ...state } = JSON.parse(gunzipSync(Buffer.from(block, 'base64')));
		return VERSION.test(from) ? { from, ...state } : state;
	} catch {
		return {};
	}
}

/** The places of a run, counted per rule, file and element: a line moves, these do not. */
export function placesOf(result) {
	const counts = {};
	const add = (key) => (counts[key] = (counts[key] ?? 0) + 1);
	for (const { rule, places } of [...result.work, ...result.undecided]) for (const { file, tag } of places) add(`${rule}|${file}|${tag ?? ''}`);
	for (const file of result.unread) add(`file-not-read|${file}|`);
	return counts;
}

/** Whether the list holds more of a place than the state did. */
export const hasNew = (counts, before = {}) => Object.entries(counts).some(([key, count]) => count > (before[key] ?? 0));

export function choicesOf(body) {
	const section = /\n## Keuzes\n([^]*?)(?=\n## |\n<!-- |$)/.exec(body);
	return section ? `${section[1].trim()}\n` : '';
}

if (import.meta.main) {
	const [command, first, second] = process.argv.slice(2);
	const text = (path) => readFileSync(path, 'utf8');
	if (command === 'read') console.log(JSON.stringify(readState(text(first))));
	else if (command === 'choices') process.stdout.write(choicesOf(text(first)));
	else if (command === 'new') console.log(hasNew(placesOf(JSON.parse(text(first))), JSON.parse(text(second)).places));
}
