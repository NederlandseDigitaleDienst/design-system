/**
 * Writes the lockfiles again after a conflict in them was settled with those of the default branch: they
 * do not know what the branch added. The upgrade itself rewrites one only where it raises a version.
 *
 *   node relock.mjs <project>    the files of the conflict on stdin, one per line. Prints, as JSON, the
 *                                lockfiles that could not be written, each with the error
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
	return [...locks].flatMap(([path, { directory, command: [command, args] }]) => {
		const { ok, error = '' } = run(command, args, directory);
		return ok ? [] : [{ file: relative(project, path), error }];
	});
}

if (import.meta.main) console.log(JSON.stringify(relock(process.argv[2], readFileSync(0, 'utf8').split('\n').filter(Boolean))));
