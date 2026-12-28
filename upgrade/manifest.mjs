/**
 * Settles a merge of the default branch that stopped in manifests and lockfiles only, and leaves the
 * result in the index and in the project.
 *
 *   node manifest.mjs settle <project>    the files of the conflict on stdin, one per line. Prints, as JSON, the
 *       values of a package.json that gave way to those of the default branch, the files that went, and whether a lockfile stays
 *
 *   node manifest.mjs standing <project> <default branch>    such values on stdin. Prints those that still are as
 *       the default branch has them: one the team put back is settled
 *
 * A package.json is merged by key: what one side changed goes in, and only where both changed the same
 * value does that of the default branch win. A lockfile is that of the default branch: relock.mjs writes
 * it again. What one side removed is gone.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isList = (value) => Array.isArray(value) && value.every((item) => typeof item !== 'object');

/** The keys of both, in the order of `theirs`, each other one behind the key it follows in `ours`. */
function keysOf(ours, theirs) {
	const keys = Object.keys(theirs);
	let last = -1;
	for (const key of Object.keys(ours)) {
		const at = keys.indexOf(key);
		if (at < 0) keys.splice(++last, 0, key);
		else last = at;
	}
	return keys;
}

/**
 * Both sides of a value since `base`. `undefined` is a key that is not there.
 * @param {string[][]} [lost] - gets the path of each value of `ours` that gave way
 */
export function mergeValues(base, ours, theirs, lost = [], path = []) {
	if (isDeepStrictEqual(ours, theirs) || isDeepStrictEqual(ours, base)) return theirs;
	if (isDeepStrictEqual(theirs, base)) return ours;
	if (isObject(ours) && isObject(theirs)) {
		const from = isObject(base) ? base : {};
		const own = (object, key) => (Object.hasOwn(object, key) ? object[key] : undefined);
		const merged = keysOf(ours, theirs).map((key) => [key, mergeValues(own(from, key), own(ours, key), own(theirs, key), lost, [...path, key])]);
		return Object.fromEntries(merged.filter(([, value]) => value !== undefined));
	}
	if (isList(ours) && isList(theirs)) {
		const from = isList(base) ? base : [];
		return [...theirs.filter((item) => ours.includes(item) || !from.includes(item)), ...ours.filter((item) => !theirs.includes(item) && !from.includes(item))];
	}
	lost.push(path);
	return theirs;
}

const parse = (text) => {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
};

/** The text of a merged package.json, written as that of the default branch is. One that is no JSON is taken from there. */
export function mergeManifests(base, ours, theirs, lost = []) {
	const [own, main] = [parse(ours), parse(theirs)];
	if (!isObject(own) || !isObject(main)) {
		lost.push([]);
		return theirs;
	}
	const merged = mergeValues(parse(base) ?? {}, own, main, lost);
	const indent = /^\{\s*?\r?\n([ \t]+)"/.exec(theirs)?.[1] ?? '  ';
	const text = `${JSON.stringify(merged, null, indent)}${/\n$/.test(theirs) ? '\n' : ''}`;
	return theirs.includes('\r\n') ? text.replaceAll('\n', '\r\n') : text;
}

/** @returns {{ lost: { file: string, path: string[] }[], removed: string[], relocked: boolean }} what gave way, without the version of the package itself: that is raised again */
export function settle(project, files) {
	const git = (args, input) => execFileSync('git', args, { cwd: project, encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 });
	const gaveWay = [];
	const removed = [];
	let relocked = false;
	for (const file of files) {
		// The versions of a file in a conflict: 1 is where both came from, 2 the branch, 3 the default branch.
		const stages = new Map(git(['ls-files', '--unmerged', '-z', '--', `:(literal)${file}`]).split('\0').filter(Boolean).map((line) => {
			const [mode, hash, stage] = line.split('\t')[0].split(' ');
			return [stage, { mode, hash }];
		}));
		const [base, ours, theirs] = ['1', '2', '3'].map((stage) => stages.get(stage));
		if (!ours || !theirs) {
			git(['rm', '--quiet', '--force', '--ignore-unmatch', '--', `:(literal)${file}`]);
			removed.push(file);
			continue;
		}
		let { mode, hash } = theirs;
		if (basename(file) !== 'package.json') relocked = true;
		if (basename(file) === 'package.json' && mode.startsWith('100') && ours.mode.startsWith('100')) {
			const lost = [];
			const text = (one) => (one ? git(['cat-file', 'blob', one.hash]) : '{}');
			hash = git(['hash-object', '-w', '--stdin'], mergeManifests(text(base), text(ours), text(theirs), lost)).trim();
			gaveWay.push(...lost.filter((path) => path.at(-1) !== '@nldd/design-system').map((path) => ({ file, path })));
		}
		// Through the index, and not to the path: git follows no link there.
		git(['update-index', '--add', '--cacheinfo', `${mode},${hash},${file}`]);
		git(['checkout-index', '--force', '--', file]);
	}
	return { lost: gaveWay, removed, relocked };
}

/** The values that gave way and still are as the default branch has them. */
export function standing(project, base, lost) {
	const valueAt = (ref, { file, path }) => {
		try {
			const text = execFileSync('git', ['cat-file', 'blob', `${ref}:${file}`], { cwd: project, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
			return { value: path.reduce((value, key) => (isObject(value) && Object.hasOwn(value, key) ? value[key] : undefined), path.length > 0 ? JSON.parse(text) : text) };
		} catch {
			return {};
		}
	};
	return lost.filter((one) => isDeepStrictEqual(valueAt('HEAD', one), valueAt(base, one)));
}

if (import.meta.main) {
	const [command, project, base] = process.argv.slice(2);
	const given = readFileSync(0, 'utf8');
	if (command === 'settle') console.log(JSON.stringify(settle(project, given.split('\n').filter(Boolean))));
	else console.log(JSON.stringify(standing(project, base, JSON.parse(given))));
}
