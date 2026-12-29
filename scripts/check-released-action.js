/**
 * Runs the upgrade action of the last release against the `nldd` of this checkout. Every team pins the
 * action, and it installs the newest command: a change here that the pinned action cannot read would
 * reach all of them at the next release.
 *
 * The test is the one that release has (upgrade/contract.test.mjs). A release without it has nothing to hold.
 *
 * Usage: node scripts/check-released-action.js [<tag>]
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const formatOf = (directory) => /^const UPGRADE_FORMAT = (\d+);$/m.exec(readFileSync(join(directory, 'lint', 'main.js'), 'utf8'))?.[1];

const latest = () => /refs\/tags\/(v\d+\.\d+\.\d+)$/m.exec(git('ls-remote', '--tags', '--refs', '--sort=-version:refname', 'origin', 'v*'))?.[1];
const tag = process.argv[2] ?? latest();
if (!tag) throw new Error('origin has no release.');
// A checkout in CI has no tags.
if (!git('tag', '--list', tag)) git('fetch', '--quiet', '--depth=1', 'origin', `refs/tags/${tag}:refs/tags/${tag}`);

const released = join(mkdtempSync(join(tmpdir(), 'nldd-released-')), 'action');
git('worktree', 'add', '--quiet', '--detach', released, tag);
try {
	if (!existsSync(join(released, 'upgrade', 'contract.test.mjs'))) {
		console.log(`${tag} has no contract test, so there is nothing to hold this version against.`);
	} else if (formatOf(released) !== formatOf(root)) {
		console.log(`::warning::${tag} reads format ${formatOf(released)} and this version writes ${formatOf(root)}: every pinned action stops at the next release until its team raises it. Say so under ### Breaking.`);
	} else {
		symlinkSync(join(root, 'node_modules'), join(released, 'node_modules'));
		const { status } = spawnSync(process.execPath, ['--test', 'upgrade/contract.test.mjs'], { cwd: released, env: { ...process.env, TEST_PACKAGE: root }, stdio: 'inherit' });
		if (status !== 0) console.error(`\nThe action of ${tag} cannot work with this \`nldd upgrade\`. Keep what it reads (see "Wat de action van de opdracht leest" in upgrade/README.md), or raise UPGRADE_FORMAT in lint/main.js, so it stops with a clear message.`);
		process.exitCode = status ?? 1;
	}
} finally {
	git('worktree', 'remove', '--force', released);
	rmSync(resolve(released, '..'), { recursive: true, force: true });
}
