/**
 * What a pull request of the action remembers between runs. It is a block at the end of its
 * text, hidden in a comment: the version the project came from and the one it goes to, the places an agent
 * went through, how the site builds or the app starts, up to which version someone went through the breaking changes, the files
 * an agent added, where the exception for the bots was put, whether an agent stopped halfway, the lockfiles that could not be written, the values that gave way to the default branch, the findings that wait for the design system, with their text, and a hash of what the
 * action wrote, so a run that has nothing else to say leaves the text to the team.
 * A later release continues the pull request from there. Compressed, because the text of a pull
 * request has a limit and the list of a large project would take half of it.
 *
 *   node state.mjs read <body> [<comments>]   the state, as JSON ({} without one)
 *   node state.mjs choices <body>             the section "Keuzes" of the text, without its heading
 *   node state.mjs carry <state> <body>      the state, with the findings of an earlier pull request that still wait
 *   node state.mjs site <site.json>           how the project shows itself, as JSON (null when it does not say)
 *   node state.mjs new <upgrade.json> <state> "true" when there is work the state had not
 *   node state.mjs check <upgrade.json>       the fields the action reads and does not find, one per line
 */

import { readFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { asFinding } from './findings.mjs';

const MARK = 'nldd-upgrade-state';
const BLOCK = new RegExp(`<!-- ${MARK} ([A-Za-z0-9+/=]+) -->`, 'g');

export const stateBlock = (state) => `<!-- ${MARK} ${gzipSync(JSON.stringify(state)).toString('base64')} -->`;

const isText = (value) => typeof value === 'string';

const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** One that is out: a command takes this as an option. */
const RELEASE = /^\d+\.\d+\.\d+$/;

/** The files an agent added, by name: more than this and the text only counts them. */
export const MAX_ADDED = 200;

/** More than any state takes, and little enough to unpack what someone else put there. */
const MAX_STATE = 4 * 1024 * 1024;

/** GitHub gives a text someone edited in the browser with a carriage return on each line. */
const withoutReturns = (text) => text.replace(/\r\n?/g, '\n');

/**
 * Whether the team ticked every breaking change it was asked to go through. Those are the only boxes under
 * the heading the report ends with, which is in a comment where the report is long; a report without that heading, or cut before it, has none ticked.
 */
function isGoneThrough(body, more) {
	const boxes = (`${body}\n${more}`.split('\n## Achtergrond\n').slice(1).at(-1) ?? '').match(/^- \[[ xX]\] /gm) ?? [];
	return boxes.length > 0 && !boxes.includes('- [ ] ');
}

/** More pages than a comment under a pull request shows. */
const MAX_PAGES = 40;

/** What a command to start an app may take: it goes in the text of the pull request, which has a limit too. Half a command is none. */
const MAX_COMMAND = 20_000;

/**
 * How a project shows itself: the command that builds a site and the directory it writes, or the command that
 * starts the app and the pages to photograph. The agent or whoever can edit a pull request wrote it.
 * A command may have several lines, and runs only in a sandbox without a token.
 * @param {unknown} given
 * @returns {{ build: string, site: string } | { serve: string, pages: string[] } | null}
 */
export function asSite(given) {
	if (isText(given?.build) && given.build.trim() && isText(given.site) && given.site.trim()) return { build: given.build, site: given.site };
	if (!isText(given?.serve) || !given.serve.trim() || given.serve.length > MAX_COMMAND) return null;
	const pages = Array.isArray(given.pages) ? given.pages.filter((page) => isText(page) && /^\/[^\r\n]*$/.test(page)) : [];
	return { serve: given.serve, pages: pages.length > 0 ? pages.slice(0, MAX_PAGES) : ['/'] };
}

/**
 * The state in the text of a pull request. Who can edit that text can write this, so only what has
 * the form of a state gets in: a `from` that is a version, and findings by the fingerprint of their
 * title, which becomes the name of a file.
 * @param {string} written - the text of the pull request
 * @param {string} [more] - the comments the report goes on in, for the boxes there
 */
export function readState(written, more = '') {
	const body = withoutReturns(written);
	// The last one is the action's: the text before it is of others.
	const block = [...body.matchAll(BLOCK)].at(-1)?.[1];
	if (!block) return {};
	try {
		const { from, to, read, places, site, added, bots, lost, stale, unfinished, text, pending } = JSON.parse(gunzipSync(Buffer.from(block, 'base64'), { maxOutputLength: MAX_STATE }));
		const shows = asSite(site);
		return {
			...(VERSION.test(from) && { from }),
			...(RELEASE.test(to) && { to }),
			...(RELEASE.test(to) && isGoneThrough(body, withoutReturns(more)) ? { read: to } : RELEASE.test(read) && { read }),
			...(places && typeof places === 'object' && { places }),
			...(shows && { site: shows }),
			...(Array.isArray(added) && { added: added.filter((file) => typeof file === 'string').slice(0, MAX_ADDED) }),
			...(Array.isArray(lost) && { lost: lost.filter((one) => isText(one?.file) && Array.isArray(one.path) && one.path.every(isText)).map(({ file, path }) => ({ file, path })).slice(0, MAX_ADDED) }),
			...(Array.isArray(bots) && { bots: bots.filter(isText).slice(0, MAX_ADDED) }),
			...(Array.isArray(stale) && { stale: stale.filter(isText).slice(0, MAX_ADDED) }),
			...(unfinished === true && { unfinished }),
			...(/^[0-9a-f]{16}$/.test(text) && { text }),
			...(Array.isArray(pending) && { pending: pending.map(asFinding).filter(Boolean) }),
		};
	} catch {
		return {};
	}
}

/** The places of a run, counted per rule, file and element: a line moves, these do not. A lockfile that stayed behind is one too: with it no install of the project works. */
export function placesOf(result) {
	const counts = {};
	const add = (key) => (counts[key] = (counts[key] ?? 0) + 1);
	for (const { rule, places } of [...result.work, ...result.undecided]) for (const { file, tag } of places) add(`${rule}|${file}|${tag ?? ''}`);
	for (const file of result.unread) add(`file-not-read|${file}|`);
	// Not one that holds the version and whose install failed. One the command skipped does count: it fell behind after an earlier run.
	for (const { file, ok, notInstalled } of result.lockfiles ?? []) if (!ok && !notInstalled) add(`lockfile-behind|${file}|`);
	return counts;
}

/**
 * The places to remember after a run in which no agent got through them, because it did not finish, was not
 * called or is not on: only what was there before, so an agent that comes later is called for the rest.
 */
export const placesBefore = (counts, before = {}) => Object.fromEntries(Object.entries(countedAs(before, counts)).flatMap(([key, count]) => (before[key] > 0 ? [[key, Math.min(count, before[key])]] : [])));

/** The places counted per rule only: what a state holds of a list too long to remember. */
export function perRule(counts) {
	const rules = {};
	for (const [key, count] of Object.entries(counts)) {
		const rule = `${key.split('|')[0]}|*|`;
		rules[rule] = (rules[rule] ?? 0) + count;
	}
	return rules;
}

/** The places of a run as the state counts them. */
const countedAs = (before, counts) => (Object.keys(before).some((key) => key.endsWith('|*|')) ? perRule(counts) : counts);

/** Whether the list holds more of a place than the state did. */
export const hasNew = (counts, before = {}) => Object.entries(countedAs(before, counts)).some(([key, count]) => count > (before[key] ?? 0));

/** Whether a breaking change waits that no rule finds and no one went through: the command holds it against `read`. */
export const hasUnread = ({ breaking }) => breaking.touching.some(({ open }) => open);

const isPlaces = (value) => Array.isArray(value) && value.every(({ rule, places }) => isText(rule) && Array.isArray(places) && places.every(({ file }) => isText(file)));

/** What the action reads of the result of the command, next to `format`. Without one of these it would go on and be wrong. */
const FIELDS = {
	from: ({ from }) => from === undefined || from === null || isText(from),
	pinned: ({ pinned }) => Array.isArray(pinned),
	work: ({ work }) => isPlaces(work),
	undecided: ({ undecided }) => isPlaces(undecided),
	unread: ({ unread }) => Array.isArray(unread) && unread.every(isText),
	'breaking.touching[].open': ({ breaking }) => Array.isArray(breaking?.touching) && breaking.touching.every(({ open }) => typeof open === 'boolean'),
	'text.title': ({ text }) => isText(text?.title),
	'text.ready': ({ text }) => text?.ready === null || isText(text?.ready),
	'text.attention': ({ text }) => isText(text?.attention),
	'text.background': ({ text }) => isText(text?.background),
};
export const missingIn = (result) => Object.keys(FIELDS).filter((name) => !FIELDS[name](result));

/** What an earlier pull request still had to report, next to the findings of this one. It holds nothing back here. */
export function carry(state, earlier) {
	const own = state.pending ?? [];
	const carried = (earlier.pending ?? []).filter(({ fingerprint, namesApp }) => !namesApp && !own.some((finding) => finding.fingerprint === fingerprint));
	return { ...state, pending: [...own, ...carried.map((finding) => ({ ...finding, carried: true }))] };
}

export function choicesOf(body) {
	const section = new RegExp(`\n## Keuzes\n([^]*?)(?=\n## |\n<!-- ${MARK} |$)`).exec(withoutReturns(body));
	return section ? `${section[1].trim()}\n` : '';
}

if (import.meta.main) {
	const [command, first, second] = process.argv.slice(2);
	const text = (path) => readFileSync(path, 'utf8');
	if (command === 'read') console.log(JSON.stringify(readState(text(first), second && text(second))));
	else if (command === 'carry') console.log(JSON.stringify(carry(JSON.parse(text(first)), readState(text(second)))));
	else if (command === 'check') console.log(missingIn(JSON.parse(text(first))).join('\n'));
	else if (command === 'site') {
		let given = null;
		try {
			given = JSON.parse(text(first));
		} catch {
			// The agent wrote none, or no JSON.
		}
		console.log(JSON.stringify(asSite(given)));
	} else if (command === 'choices') process.stdout.write(choicesOf(text(first)));
	else if (command === 'new') {
		const result = JSON.parse(text(first));
		const state = JSON.parse(text(second));
		console.log(Boolean(state.unfinished) || hasNew(placesOf(result), state.places) || hasUnread(result));
	}
}
