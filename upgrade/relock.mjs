/**
 * Writes the lockfiles again after a conflict in them was settled with those of the default branch: they
 * do not know what the branch added. The upgrade itself rewrites one only where it raises a version.
 *
 *   node relock.mjs <project>    the files of the conflict on stdin, one per line. Prints, as JSON, the
 *                                lockfiles that could not be written
 */

import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { lockfileCommand, runQuietly } from '../lint/lockfiles.js';

export function relock(project, files, run = runQuietly) {
	const locks = new Map();
	for (const file of files) {
		const lock = lockfileCommand(join(project, dirname(file)), project);
		if (lock) locks.set(join(lock.directory, lock.lockfile), lock);
	}
	return [...locks].filter(([, { directory, command: [command, args] }]) => !run(command, args, directory).ok).map(([path]) => relative(project, path));
}

if (import.meta.main) console.log(JSON.stringify(relock(process.argv[2], readFileSync(0, 'utf8').split('\n').filter(Boolean))));
