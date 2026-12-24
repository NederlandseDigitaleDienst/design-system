/**
 * Puts the workflows and the actions of a project back as they were committed, and raises the version
 * of the design system in them again. A workflow gets the secrets of the repository, and one that runs
 * on a push does so before anyone read it. So what code of the project or an agent changed there is
 * not delivered: such a change is the team's.
 *
 *   node workflows.mjs <project> <version>     prints the files whose change was undone, one per line
 *
 * It runs outside the sandbox, after everything that is confined, so it follows no link.
 */

import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { NOT_A_PIN, PIN_EXTENSIONS, raisePins } from '../lint/pins.js';

const DIRECTORIES = ['.github/workflows', '.github/actions'];

/** What stands at a path, without following a link: the text of a file, or a word for anything else. */
function contentsOf(root, path, found = new Map()) {
	const at = lstatSync(join(root, path), { throwIfNoEntry: false });
	if (at?.isDirectory()) for (const name of readdirSync(join(root, path))) contentsOf(root, `${path}/${name}`, found);
	else if (at) found.set(path, at.isFile() ? readFileSync(join(root, path), 'latin1') : 'a link, or no file');
	return found;
}

const everything = (root) => new Map(DIRECTORIES.flatMap((path) => [...contentsOf(root, path)]));

export function restoreWorkflows(root, version) {
	const git = (...args) => execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', ...args], { cwd: root, encoding: 'utf8' });
	const undone = [];
	// A link in place of .github would send all of this to what it points at.
	const github = lstatSync(join(root, '.github'), { throwIfNoEntry: false });
	if (github && !github.isDirectory()) {
		rmSync(join(root, '.github'));
		if (git('ls-tree', 'HEAD', '--', '.github/')) git('checkout', '--quiet', 'HEAD', '--', '.github');
		undone.push('.github');
	}
	const found = everything(root);
	for (const path of DIRECTORIES) {
		rmSync(join(root, path), { recursive: true, force: true });
		if (git('ls-tree', 'HEAD', '--', path)) git('checkout', '--quiet', 'HEAD', '--', path);
	}
	const committed = everything(root);
	for (const [path, source] of committed) {
		if (NOT_A_PIN.test(basename(path)) || !PIN_EXTENSIONS.includes(extname(path)) || !lstatSync(join(root, path)).isFile()) continue;
		const text = Buffer.from(source, 'latin1').toString('utf8');
		// What the upgrade left alone, such as a file the project excludes, stays as it is.
		const raised = found.get(path) === source ? text : raisePins(path, text, version).source;
		if (raised !== text) writeFileSync(join(root, path), raised);
	}
	const left = everything(root);
	for (const path of new Set([...found.keys(), ...left.keys()])) {
		// The sandbox of the agent puts an empty file where it protects one that is not there.
		if (found.get(path) !== left.get(path) && !(found.get(path) === '' && !left.has(path))) undone.push(path);
	}
	return undone;
}

if (import.meta.main) for (const path of restoreWorkflows(...process.argv.slice(2))) console.log(JSON.stringify(path));
