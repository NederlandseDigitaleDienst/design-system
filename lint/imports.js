/**
 * The paths a project imports from the package, held against what this version has. A path that is gone
 * breaks the build of the app, and no rule about markup sees it: a component that went leaves its import
 * behind, and a stylesheet can move.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PACKAGE } from './pins.js';
import { DEFAULT_EXTENSIONS, SCRIPT_EXTENSIONS, STYLESHEET_EXTENSIONS, UNREAD_EXTENSIONS } from './project.js';

export const IMPORT_EXTENSIONS = [...new Set([...DEFAULT_EXTENSIONS, ...SCRIPT_EXTENSIONS, ...STYLESHEET_EXTENSIONS, ...UNREAD_EXTENSIONS])];

const PACKAGE_ROOT = new URL('../', import.meta.url);

/**
 * Whether the package has a path, such as `button` or `styles/themes/lintblauw.css`.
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

/** A path of the package as a string, or in `url(…)` without quotes. One that ends in a slash is the start of a path, and not one. */
const IMPORT = new RegExp(`(?:["'\`]|url\\()~?${PACKAGE}/([\\w./-]*[\\w-])(?=["'\`)?])`, 'g');

/** @returns {{ path: string, line: number }[]} the imports in a source that this version does not have */
export function missingImports(source, exports = JSON.parse(readFileSync(new URL('package.json', PACKAGE_ROOT), 'utf8')).exports, root) {
	if (!source.includes(`${PACKAGE}/`)) return [];
	return source.split('\n').flatMap((text, index) =>
		(/^\s*(\/\/|\*|\/\*|<!--)/.test(text) ? [] : [...text.matchAll(IMPORT)])
			.filter(([, path]) => !hasExport(exports, path, root))
			.map(([, path]) => ({ path, line: index + 1 })));
}
