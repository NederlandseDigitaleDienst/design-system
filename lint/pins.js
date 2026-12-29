/**
 * Where a project names the version of the package, and how to raise it there.
 *
 * A pin is known by what it is, not by where it stands: the name of the package
 * as a key in JSON or in the catalog of a workspace, `@version` behind the name, the address of the tarball, and
 * an object that says it is about the package and has a `version`. A new place
 * is a function here.
 *
 * A version next to a hash changes with that hash or not at all.
 */

import { basename, extname } from 'node:path';
import { DEFAULT_EXTENSIONS, MARKDOWN_EXTENSIONS, SCRIPT_EXTENSIONS, STRING_EXTENSIONS, STYLESHEET_EXTENSIONS, UNREAD_EXTENSIONS } from './project.js';

export const PACKAGE = '@nldd/design-system';

const VERSION = /^\d+\.\d+\.\d+$/;

/** Negative when `a` is the older one. Only plain `x.y.z`: a prerelease is no upgrade target. */
export function compareVersions(a, b) {
	const [left, right] = [a, b].map((version) => version.split('.').map(Number));
	return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

/** `^0.13.2`, `~0.13.2` or `0.13.2`: a range this can raise and keep its meaning. */
const SIMPLE_RANGE = /^([\^~]?)(\d+\.\d+\.\d+)$/;

/** The versions a comparator allows, as the first one and the first one past them. */
function boundsOf(operator, parts) {
	const known = parts.findIndex((part) => !/^\d+$/.test(part ?? ''));
	const count = known < 0 ? 3 : known;
	const [major, minor, patch] = parts.map((part, index) => (index < count ? Number(part) : 0));
	const first = [major, minor, patch];
	const past = [[Infinity, 0, 0], [major + 1, 0, 0], [major, minor + 1, 0], [major, minor, patch + 1]][count];
	if (count === 0) return [[0, 0, 0], past];
	switch (operator) {
		case '^': return [first, major > 0 || count === 1 ? [major + 1, 0, 0] : minor > 0 || count === 2 ? [0, minor + 1, 0] : [0, 0, patch + 1]];
		case '~': return [first, count === 1 ? past : [major, minor + 1, 0]];
		case '>=': return [first, [Infinity, 0, 0]];
		case '>': return [past, [Infinity, 0, 0]];
		case '<': return [[0, 0, 0], first];
		case '<=': return [[0, 0, 0], past];
		default: return [first, past];
	}
}

const compareParts = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

const COMPARATOR = /^([\^~]|[<>]?=?)v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?$/;

/**
 * What a range in a manifest says about a version: whether it allows it, and the lowest version it allows.
 * What this cannot read, such as a git address or a tag other than `latest`, allows nothing as far as it knows.
 * @returns {{ allows: boolean, lowest?: string }}
 */
export function rangeAllows(range, version) {
	const text = range.trim();
	// What stands in the workspace is what the project gets, and `latest` is whatever is newest.
	if (/^(workspace|link|portal):/.test(text) || text === '' || text === 'latest') return { allows: true };
	const wanted = version.split('.').map(Number);
	const sets = text.split('||').map((set) =>
		set.trim().replace(/^(\S+)\s+-\s+(\S+)$/, '>=$1 <=$2').replace(/([<>=^~])\s+/g, '$1').split(/\s+/).map((one) => {
			const match = COMPARATOR.exec(one);
			return match && boundsOf(match[1], match.slice(2));
		}));
	if (sets.flat().some((bounds) => !bounds)) return { allows: false };
	const lowest = sets.map((set) => set.map(([first]) => first).sort(compareParts).at(-1)).sort(compareParts)[0];
	return { allows: sets.some((set) => set.every(([first, past]) => compareParts(first, wanted) <= 0 && compareParts(wanted, past) < 0)), ...(lowest.some((part) => part > 0) && { lowest: lowest.join('.') }) };
}

export const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

/**
 * The package's name as a key, with a range as its value: a dependency in a
 * manifest, and just as much an override, a resolution or a catalog. In a
 * manifest, a value that is no plain range is reported; elsewhere it is not a pin.
 */
function keyedPins(source, isManifest) {
	const edits = [];
	const left = [];
	for (const match of source.matchAll(new RegExp(`(${escapeRegExp(JSON.stringify(PACKAGE))}\\s*:\\s*")([^"\\n]*)"`, 'g'))) {
		const simple = SIMPLE_RANGE.exec(match[2]);
		if (simple) edits.push({ kind: isManifest ? 'manifest' : 'record', at: match.index + match[1].length, length: match[2].length, from: simple[2], write: (target) => simple[1] + target, ...(!isManifest && { near: hashesNear(source, match.index) }) });
		// `workspace:*`, a tag, a git address, `>=0.13`: the project chose something else than a version.
		// `catalog:` chose the version of the workspace, and that is raised where it stands.
		else if (isManifest && !match[2].startsWith('catalog:')) left.push({ line: lineOf(source, match.index), text: match[2], reason: 'range' });
	}
	return { edits, left };
}

/** Where a workspace keeps versions for its packages to share: the catalogs and overrides of pnpm, and the catalogs of yarn. */
const WORKSPACE_FILES = new Set(['pnpm-workspace.yaml', '.yarnrc.yml']);

/** The same key in YAML, where the name needs quotes and the range does not. It is what the packages install, as a manifest. */
function catalogPins(source) {
	const edits = [];
	const left = [];
	for (const match of source.matchAll(new RegExp(`^(\\s*(['"])${escapeRegExp(PACKAGE)}\\2[ \\t]*:[ \\t]*)(?:"([^"\\n]*)"|'([^'\\n]*)'|([^\\s#][^#\\n]*?))[ \\t\\r]*(?:#.*)?$`, 'gm'))) {
		const [, before, , double, single, plain] = match;
		const range = double ?? single ?? plain;
		const at = match.index + before.length + (plain === undefined ? 1 : 0);
		const simple = SIMPLE_RANGE.exec(range);
		if (simple) edits.push({ kind: 'manifest', at, length: range.length, from: simple[2], write: (target) => simple[1] + target });
		else if (!range.startsWith('catalog:')) left.push({ line: lineOf(source, at), text: range, reason: 'range' });
	}
	return { edits, left };
}

/** A hash as a registry and a lockfile write it: `sha512-…`, or hex digits from a SHA-1 up. Taken wide: one that is missed would stay behind with a version it does not belong to. */
const HASH = /^(sha\d+[-:]\S+|[0-9a-f]{40,128})$/i;

/** Every hash an object holds, also deeper: a record can list one per file. */
const hashesIn = (value) => (typeof value === 'string' ? (HASH.test(value) ? [value] : []) : value && typeof value === 'object' ? Object.values(value).flatMap(hashesIn) : []);

/**
 * A record of the package in a JSON file of the project's own: an object with a
 * `version` that says it is about the package, by its `name` or `package`, or by
 * the key it stands under. It may hold the hash of that version too.
 */
function recordPins(source) {
	let parsed;
	try {
		parsed = JSON.parse(source);
	} catch {
		return { edits: [], left: [] };
	}
	const records = [];
	(function walk(value, key) {
		if (value === null || typeof value !== 'object') return;
		const about = key === PACKAGE || value.name === PACKAGE || value.package === PACKAGE;
		if (about && !Array.isArray(value) && typeof value.version === 'string' && VERSION.test(value.version)) {
			records.push({ version: value.version, hashes: hashesIn(value) });
		}
		for (const [name, held] of Object.entries(value)) walk(held, name);
	})(parsed);
	const edits = [];
	const left = [];
	const once = (text) => source.indexOf(text) >= 0 && source.indexOf(text, source.indexOf(text) + 1) < 0;
	for (const { version, hashes } of records) {
		const places = [...source.matchAll(new RegExp(`("version"\\s*:\\s*")${escapeRegExp(version)}"`, 'g'))];
		// Two versions written the same way, or a hash that stands twice: which one is the record's is a guess.
		if (records.length !== 1 || places.length !== 1 || !hashes.every(once)) {
			left.push({ line: places[0] ? lineOf(source, places[0].index) : 1, text: `"version": "${version}"`, reason: 'ambiguous', kind: 'record', from: version });
			continue;
		}
		edits.push({ kind: 'record', at: places[0].index + places[0][1].length, length: version.length, from: version, write: (target) => target, hashes: hashes.map((hash) => ({ at: source.indexOf(hash), text: hash })) });
	}
	return { edits, left };
}

/** The tag a place stands in, as `[from, to]`, when it stands in the value of an attribute of one. */
function tagAround(source, at) {
	const open = source.lastIndexOf('<', at);
	const close = source.indexOf('>', at);
	return open >= 0 && close >= 0 && /^<[a-zA-Z][\w.:-]*\s[^>]*=/.test(source.slice(open, at)) && source.lastIndexOf('>', at) < open ? [open, close + 1] : undefined;
}

const CLOSES = { '{': '}', '(': ')' };

/** The nearest `{…}` or `(…)` a place stands in, as `[from, to]`. A list says nothing: each of its items is about something else. */
function bracketsAround(source, at) {
	const open = [0, 0];
	for (let from = at - 1; from >= 0; from--) {
		const kind = '{('.indexOf(source[from]);
		if (kind < 0) {
			const closed = '})'.indexOf(source[from]);
			if (closed >= 0) open[closed] += 1;
		} else if (open[kind] > 0) open[kind] -= 1;
		else {
			let depth = 0;
			for (let to = from; to < source.length; to++) {
				if (source[to] === source[from]) depth += 1;
				else if (source[to] === CLOSES[source[from]] && --depth === 0) return [from, to + 1];
			}
			return [from, source.length];
		}
	}
	return undefined;
}

/** The lines around a place up to an empty one: what stands together in a file without brackets, such as YAML. */
function paragraphAround(source, at) {
	const from = Math.max(0, ...[...source.slice(0, at).matchAll(/\n[ \t\r]*\n/g)].map((match) => match.index + match[0].length));
	const end = source.slice(at).search(/\n[ \t\r]*\n/);
	return [from, end < 0 ? source.length : at + end];
}

/**
 * A hash in a text: `sha384-…`, `sha256:…`, hex digits under a name that says so, or as many as a SHA-256 has.
 * What follows an `@` is the digest of an image or the commit of an action, and that is of something else.
 */
const HASH_IN_TEXT = /(?<![@\w-])sha\d+[-:=][\w+/=]+|(?<=\b(?:integrity|checksum|digest|hash|sha\d*(?:sum)?)["']?\s*[:=]\s*["'`]?)[0-9a-f]{32,128}(?!\w)|(?<![@\w])[0-9a-f]{64,128}(?!\w)/gi;

/** The key `integrity`, also where what it holds is a variable or a list. */
const INTEGRITY_KEY = /(?<![\w-])integrity["']?\s*[:=]\s*["'`{]*\s*/gi;

/** Where a hash stands in this part of a text. */
function hashPlaces(source, [from, to]) {
	const text = source.slice(from, to).replace(/@(?:sha\d+:)?[0-9a-f]{40,128}/g, (digest) => ' '.repeat(digest.length));
	const hashes = [...text.matchAll(HASH_IN_TEXT)].map(({ index }) => from + index);
	const keys = [...text.matchAll(INTEGRITY_KEY)].map((match) => from + match.index + match[0].length).filter((at) => !hashes.includes(at));
	return [...hashes, ...keys];
}

/**
 * Where a hash stands next to the version at `at`: in the same tag, or else in the same object or call. An import
 * map holds its hashes next to its addresses, under `integrity`, so the object around it counts for that key.
 */
function hashesNear(source, at) {
	const tag = tagAround(source, at);
	if (tag) return hashPlaces(source, tag);
	const inner = bracketsAround(source, at);
	if (!inner) return hashPlaces(source, paragraphAround(source, at));
	const near = hashPlaces(source, inner);
	const outer = bracketsAround(source, inner[0]);
	const beside = outer && source.slice(outer[0], inner[0]) + ' '.repeat(inner[1] - inner[0]) + source.slice(inner[1], outer[1]);
	return beside && /["']integrity["']\s*:\s*\{/.test(beside) ? [...near, outer[0]] : near;
}

/**
 * `@nldd/design-system@0.13.2`: a CDN address, an `npx` line in a workflow, an
 * import map. And the address of the tarball, which names the version without the `@`.
 */
function referencePins(source) {
	const name = PACKAGE.split('/')[1];
	const written = new RegExp(`${escapeRegExp(PACKAGE)}(?:@|/-/${escapeRegExp(name)}-)(\\d+\\.\\d+\\.\\d+)(?![\\w-]|\\.\\d)`, 'g');
	return [...source.matchAll(written)].map((match) => ({
		kind: 'reference',
		at: match.index + match[0].length - match[1].length,
		length: match[1].length,
		from: match[1],
		write: (target) => target,
		// The hash next to an address is of the one file it loads, and that is not ours to recompute. After a `#` it is in the address itself.
		near: /^[^\s"'`]*#[0-9a-f]{40}/i.test(source.slice(match.index)) ? [match.index] : hashesNear(source, match.index),
	}));
}

/**
 * The same with a version that is not complete, as a CDN takes one: `@0.30`, `@^0.30.1`. What such an address loads is up
 * to the CDN, so it is not raised.
 */
function shortReferences(source) {
	const written = new RegExp(`${escapeRegExp(PACKAGE)}@([\\^~]\\d+(?:\\.(?:\\d+|[xX*]))*|\\d+(?:\\.\\d+)?(?:\\.[xX*])?)(?![\\w-]|\\.\\d)`, 'g');
	return [...source.matchAll(written)].map((match) => ({ line: lineOf(source, match.index), text: match[1], reason: 'range', kind: 'reference' }));
}

function ownManifest(source) {
	try {
		return JSON.parse(source).name === PACKAGE;
	} catch {
		return false;
	}
}

/**
 * Every place in one file that names the version, and what there could not be raised.
 * @returns {{ edits: object[], left: { line: number, text: string, reason: 'range' | 'ambiguous' | 'file-hash' | 'other-hash' | 'record-stays' }[] }}
 */
export function pinsIn(filename, source) {
	if (!source.includes(PACKAGE)) return { edits: [], left: [] };
	const name = basename(filename);
	// The manifest of the package itself, a copy committed next to its files: its version is that of those files.
	if (name === 'package.json' && ownManifest(source)) return { edits: [], left: [] };
	const sets = extname(name) === '.json' ? [keyedPins(source, name === 'package.json'), recordPins(source)] : WORKSPACE_FILES.has(name) ? [catalogPins(source)] : [];
	return { edits: [...sets.flatMap(({ edits }) => edits), ...referencePins(source)], left: [...sets.flatMap(({ left }) => left), ...shortReferences(source)] };
}

/**
 * Raises every pin in a source to `target`. A pin that is already there, or past
 * it, stays. A version next to a hash changes with that hash or not at all: a
 * record is raised only when each hash in it is the one the registry gives for
 * the old version, and then it gets the one for the new.
 * @param {(version: string) => { integrity?: string, shasum?: string } | undefined} [dist] - what the registry says about a version
 * @returns {{ source: string, raised: { kind: string, from: string, line: number }[], left: { line: number, text: string, reason: string, kind?: string, from?: string }[], there: { kind: string, version: string }[] }}
 *   `there` is what stood at the target already, or past it
 */
export function raisePins(filename, source, target, dist = () => undefined) {
	const { edits, left: found } = pinsIn(filename, source);
	const left = found.flatMap((place) => {
		if (place.reason !== 'range') return place;
		const { allows, lowest } = rangeAllows(place.text, target);
		// An address that loads the new version already is nothing to report; a dependency that allows it says what the project chose.
		if (allows && place.kind === 'reference') return [];
		return allows ? place : { ...place, reason: 'old-range', ...(lowest && compareVersions(lowest, target) < 0 && { from: lowest }) };
	});
	const raised = [];
	const there = [];
	const changes = [];
	// A record that stays keeps its address too: a tarball URL of the new version next to the old
	// version and hash would make the file contradict itself. So the records go first.
	const ordered = [...edits.filter(({ kind }) => kind !== 'reference'), ...edits.filter(({ kind }) => kind === 'reference')];
	// The hashes that went along with a record: they are no longer of the old version.
	const swapped = new Set();
	const recordStays = () => left.some(({ reason }) => reason === 'ambiguous' || reason === 'other-hash');
	for (const edit of ordered) {
		if (compareVersions(edit.from, target) >= 0) {
			there.push({ kind: edit.kind, version: edit.from });
			continue;
		}
		const line = lineOf(source, edit.at);
		if (edit.kind === 'reference' && recordStays()) {
			left.push({ line, text: `${PACKAGE}@${edit.from}`, reason: 'record-stays', kind: edit.kind, from: edit.from });
			continue;
		}
		if (edit.near?.some((at) => !swapped.has(at))) {
			left.push({ line, text: `${PACKAGE}@${edit.from}`, reason: 'file-hash', kind: edit.kind, from: edit.from });
			continue;
		}
		const swaps = [];
		if (edit.hashes?.length) {
			const [old, next] = [dist(edit.from), dist(target)];
			for (const { at, text } of edit.hashes) {
				const field = ['integrity', 'shasum'].find((name) => old?.[name] === text);
				if (field && next?.[field]) swaps.push({ at, length: text.length, text: next[field] });
			}
			if (swaps.length !== edit.hashes.length) {
				left.push({ line, text: `"version": "${edit.from}"`, reason: 'other-hash', kind: edit.kind, from: edit.from });
				continue;
			}
		}
		for (const { at } of swaps) swapped.add(at);
		changes.push({ at: edit.at, length: edit.length, text: edit.write(target) }, ...swaps);
		raised.push({ kind: edit.kind, from: edit.from, line });
	}
	let result = source;
	for (const { at, length, text } of changes.sort((a, b) => b.at - a.at)) result = result.slice(0, at) + text + result.slice(at + length);
	return { source: result, raised, left, there };
}

/** Where a project can name the version, besides its manifests: also in a template or a stylesheet with the address of a CDN. */
export const PIN_EXTENSIONS = [...new Set([...DEFAULT_EXTENSIONS, ...UNREAD_EXTENSIONS, ...STYLESHEET_EXTENSIONS, ...MARKDOWN_EXTENSIONS, ...SCRIPT_EXTENSIONS, ...STRING_EXTENSIONS, '.json', '.yml', '.yaml', '.toml', '.sh', '.txt'])];

/** Written by a package manager or a release, not by hand: the first follows the manifest, the second is history. */
export const NOT_A_PIN = /^(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lock|changelog.*)$/i;
