/**
 * The paths into the package that a project names, held against the files this version has. No list
 * of what moved is kept: the installed package says itself what is there.
 *
 * Read as text, in any kind of file: a Dockerfile, a template and a script name the same path. What
 * is put together from parts (a directory in a variable, a file name elsewhere) is not followed.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE } from './pins.js';

const PACKAGE_ROOT = new URL('../', import.meta.url);

/** Whether a source is worth reading for them. */
export const namesPackagePath = (source) => source.includes('@nldd') && source.includes('design-system');

/**
 * Whether the package has an import, such as `button` or `styles/themes/lintblauw.css`.
 * @param {object} exports - from its package.json
 * @param {URL} [root] - where the files are. A checkout without a build has none, and then a pattern in the exports is enough
 */
export function hasExport(exports, path, root = PACKAGE_ROOT) {
	if (`./${path}` in exports) return true;
	return Object.entries(exports).some(([key, value]) => {
		const [before, after] = `${key}`.split('*');
		if (after === undefined || !`./${path}`.startsWith(before) || !path.endsWith(after)) return false;
		const target = typeof value === 'string' ? value : value?.default;
		if (typeof target !== 'string') return true;
		const directory = fileURLToPath(new URL(target.split('*')[0], root));
		const file = new URL(target.replace('*', `./${path}`.slice(before.length, after ? -after.length : undefined)), root);
		return !statSync(directory, { throwIfNoEntry: false })?.isDirectory() || existsSync(file);
	});
}

/** Whether the package has a file or directory, or one that starts with this name: `dist/css/theme` can be the start of one. */
function hasFile(path, root) {
	const isBuilt = existsSync(new URL('dist/components/index.js', root));
	if (!isBuilt || existsSync(new URL(path, root))) return true;
	const { dir, base, ext } = posix.parse(path);
	if (ext || path.endsWith('/')) return false;
	const directory = new URL(`${dir}/`, root);
	return existsSync(directory) && readdirSync(directory).some((entry) => entry.startsWith(base));
}

/** The package by its name, a version after it as on a CDN, and the path. */
const REFERENCE = new RegExp(`${PACKAGE}(?:@([^/\\s"'\`]+))?/([\\w./-]*)`, 'g');
/** The same path as arguments, on one line or more: `join('node_modules', '@nldd', 'design-system', 'dist', 'css')`. */
const AS_ARGUMENTS = /@nldd(?:\/|['"`]\s*,\s*['"`])design-system(?:\/|['"`]\s*,\s*['"`])dist(?:['"`]\s*,\s*['"`]|[\w./-])*/g;
/** What stands before the path in an import of a script. Node and a bundler only give it what is in the exports. */
const IMPORT = /(?:(?<![@\w])(?:from|import)\s*|\b(?:import|require|require\.resolve|import\.meta\.resolve)\(\s*)["'`]$/;

/** How much of a line counts in front of a path: enough for a long list of names in an import. */
const MAX_BEFORE = 2000;

/** The references in a source: a file, from node_modules or a CDN, or an import. */
function referencesIn(source, current) {
	const found = [];
	for (const match of source.matchAll(REFERENCE)) {
		const [whole, version, rest] = match;
		// The line up to here, and of a long line the end: a file on one line can name the package many times.
		const near = source.slice(Math.max(0, match.index - MAX_BEFORE), match.index);
		const before = near.slice(near.lastIndexOf('\n') + 1);
		const isFile = version !== undefined || /node_modules\/$/.test(before);
		if (!isFile && !/(["'`]|url\()~?$/.test(before)) continue;
		// The package of another version, or of `latest`, has files of its own.
		if (version !== undefined && version !== current) continue;
		// Up to the last directory where the name goes on in a variable or a pattern: `dist/css/${name}.css`.
		const next = source[match.index + whole.length] ?? '';
		let path = /[\s"'`)\]};:,|&<>?#\\]|^$/.test(next) ? rest.replace(/\.+$/, '') : rest.slice(0, rest.lastIndexOf('/') + 1);
		// A CDN makes `/+esm` and `.min.css` itself.
		if (version !== undefined) path = (next === '+' ? path.replace(/\/$/, '') : path).replace(/(?<!nldd)\.min(?=\.\w+$)/, '');
		// A type goes away in a build, so that does not stop on it. A key is a name the project gives, as in an import map.
		const isImport = IMPORT.test(before) && !/\bimport\s+type\b/.test(before);
		const isKey = /^["']\s*:/.test(source.slice(match.index + whole.length, match.index + whole.length + 10));
		found.push({ path, isFile, isImport, isKey, index: match.index, length: whole.length });
	}
	for (const { 0: whole, index } of source.matchAll(AS_ARGUMENTS)) {
		if (!whole.includes(',')) continue;
		const joined = whole.replace(/['"`]\s*,\s*['"`]/g, '/');
		found.push({ path: joined.slice(PACKAGE.length + 1), isFile: true, index, length: whole.length });
	}
	return found;
}

const blank = (text) => text.replace(/[^\n]/g, ' ');

/** What starts a comment that can take more lines, and what ends it. */
const OPENER = /(?<=^|[\s{(,;>])\/\*|<!--|\{#/g;
const CLOSER = { '/*': '*/', '<!--': '-->', '{#': '#}' };

/** The source without the comments that can take more lines. Looks once for an end that is not there, so many starts take no longer. */
function withoutBlocks(source) {
	const isOpen = new Set();
	let text = '';
	let from = 0;
	for (const { 0: opener, index } of source.matchAll(OPENER)) {
		if (index < from || isOpen.has(opener)) continue;
		const end = source.indexOf(CLOSER[opener], index + opener.length);
		if (end === -1) {
			isOpen.add(opener);
			continue;
		}
		text += source.slice(from, index);
		from = end + CLOSER[opener].length;
		text += blank(source.slice(index, from));
	}
	return text + source.slice(from);
}

/** The source without its comments, every character in its own place. Where it is not certain a comment, it stays. */
const withoutComments = (source) => withoutBlocks(source)
	.replace(/^[ \t]*(?:\/\/|\*|#(?!\w+\s*[=({])).*|(?<=[\s;>])\/\/.*|(?<=\s)#\s.*/gm, blank);

/** A text about a path, also about one that is gone. */
const PROSE = /\.(md|markdown|adoc|rst|txt)$/i;

let manifest;

/**
 * The paths in a source that this version of the package does not have. `path` is as the project
 * wrote it, without what stands before the package.
 * @param {{ version: string, exports: object }} [pkg]
 * @param {URL} [root] - the package
 * @returns {{ path: string, version: string, isImport: boolean, offset: number, endOffset: number }[]}
 */
export function missingPaths(source, filename, pkg = (manifest ??= JSON.parse(readFileSync(new URL('package.json', PACKAGE_ROOT), 'utf8'))), root = PACKAGE_ROOT) {
	// A report of this rule names every path it found.
	if (PROSE.test(filename) || !namesPackagePath(source) || /"rule":\s*"package-path-not-found"/.test(source)) return [];
	const { version, exports } = pkg;
	const isThere = ({ path, isFile, isImport }) => {
		// What a project reads from the files of the package is in dist. Another path there is one a test made up.
		if (path === '' || path.includes('..') || (isFile && !path.startsWith('dist/'))) return true;
		if (isFile) return hasFile(path, root);
		// `@import` in a stylesheet and a path in a string can also be read as a file.
		if (hasExport(exports, path, root) || (!isImport && existsSync(new URL(path, root)))) return true;
		return path.endsWith('/') && Object.keys(exports).some((key) => key.startsWith(`./${path}`));
	};
	let text = withoutComments(source);
	// In MDX only an import is code; the rest is prose.
	if (/\.mdx$/i.test(filename)) text = text.replace(/^(?!\s*(?:import|export)\b).*/gm, blank);
	const references = referencesIn(text, version);
	const ownNames = new Set(references.filter(({ isKey }) => isKey).map(({ path }) => path));
	// A key of an import map that ends in a slash stands for every import that starts with it.
	const isOwn = ({ path, isFile }) => ownNames.has(path) || (!isFile && [...ownNames].some((name) => (name === '' || name.endsWith('/')) && path.startsWith(name)));
	return references
		.filter((reference) => !isOwn(reference) && !isThere(reference))
		.map(({ path, isFile, isImport = false, index, length }) => ({ path: isFile ? path : `${PACKAGE}/${path}`, version, isImport, offset: index, endOffset: index + length }));
}
