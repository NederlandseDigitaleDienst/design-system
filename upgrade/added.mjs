/**
 * The files the agent added, as JSON: the names on stdin, each ending in a NUL, without what stands in
 * the directory the site is built to.
 *
 *   git ls-files -z … | node added.mjs [<site>]
 */

import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

export function addedFiles(names, site = '') {
	const built = site ? posix.normalize(`${site}/`) : '';
	const isBuilt = (file) => built !== '' && built !== './' && file.startsWith(built);
	return names.split('\0').filter((file) => file && !isBuilt(file));
}

if (import.meta.main) console.log(JSON.stringify(addedFiles(readFileSync(0, 'utf8'), process.argv[2])));
