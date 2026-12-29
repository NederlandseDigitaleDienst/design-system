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
	if (!isBuilt) return true;
	if (existsSync(new URL(path, root))) return true;
	const { dir, base, ext } = posix.parse(path);
	if (ext || path.endsWith('/')) return false;
	const directory = new URL(`${dir}/`, root);
	return existsSync(directory) && readdirSync(directory).some((entry) => entry.startsWith(base));
}

/** The package by its name, a version after it as on a CDN, and the path. */
const REFERENCE = new RegExp(`${PACKAGE}(?:@([^/\\s"'\`]+))?/([\\w./-]*)`, 'g');
/** The same path as arguments: `join('node_modules', '@nldd', 'design-system', 'dist', 'css')`. */
const AS_ARGUMENTS = /@nldd(?:\/|(['"`])\s*,\s*\1)design-system(['"`])\s*,\s*\2dist(?:\2\s*,\s*\2|[\w./-])*/g;
const COMMENT = /^\s*(\/\/|\*|\/\*|<!--|#\s)/;

/** The references in a line: a file, from node_modules or a CDN, or an import. */
function referencesIn(line, current) {
	const found = [];
	for (const match of line.matchAll(REFERENCE)) {
		const [whole, version, rest] = match;
		const before = line.slice(0, match.index);
		const isFile = version !== undefined || /node_modules\/$/.test(before);
		if (!isFile && !/(["'`]|url\()~?$/.test(before)) continue;
		// The package of another version, or of `latest`, has files of its own.
		if (version !== undefined && version !== current) continue;
		// Up to the last directory where the name goes on in a variable or a pattern: `dist/css/${name}.css`.
		const next = line[match.index + whole.length] ?? '';
		const path = /[\s"'`)\]};:,|&>?#\\]|^$/.test(next) ? rest.replace(/\.+$/, '') : rest.slice(0, rest.lastIndexOf('/') + 1);
		found.push({ path, isFile, index: match.index, length: whole.length });
	}
	for (const { 0: whole, index } of line.matchAll(AS_ARGUMENTS)) {
		const joined = whole.replace(/['"`]\s*,\s*['"`]/g, '/');
		found.push({ path: joined.slice(PACKAGE.length + 1), isFile: true, index, length: whole.length });
	}
	return found;
}

let manifest;

/**
 * The paths in a source that this version of the package does not have. Not in Markdown: that tells
 * about a path, also about one that is gone.
 * @param {{ version: string, exports: object }} [pkg]
 * @param {URL} [root] - the package
 * @returns {{ path: string, version: string, offset: number, endOffset: number }[]}
 */
export function missingPaths(source, filename, pkg = (manifest ??= JSON.parse(readFileSync(new URL('package.json', PACKAGE_ROOT), 'utf8'))), root = PACKAGE_ROOT) {
	if (/\.md$/i.test(filename) || !namesPackagePath(source)) return [];
	const { version, exports } = pkg;
	const isThere = ({ path, isFile }) => {
		// What a project reads from the files of the package is in dist. Another path there is one a test made up.
		if (path === '' || path.includes('..') || (isFile && !path.startsWith('dist/'))) return true;
		if (existsSync(new URL(path, root)) || hasExport(exports, path, root)) return true;
		if (path.endsWith('/') && Object.keys(exports).some((key) => key.startsWith(`./${path}`))) return true;
		return isFile && hasFile(path, root);
	};
	let start = 0;
	return source.split('\n').flatMap((line) => {
		const offset = start;
		start += line.length + 1;
		if (COMMENT.test(line)) return [];
		return referencesIn(line, version)
			.filter((reference) => !isThere(reference))
			.map(({ path, isFile, index, length }) => ({ path: isFile ? path : `${PACKAGE}/${path}`, version, offset: offset + index, endOffset: offset + index + length }));
	});
}
