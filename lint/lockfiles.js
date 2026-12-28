/**
 * The lockfile of a manifest, and what its package manager runs to rewrite it.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PACKAGE } from './pins.js';

const isBerry = (directory) => existsSync(join(directory, '.yarnrc.yml'));

/**
 * The lockfile a manifest's directory falls under, and what its package manager
 * runs to rewrite only that, or to install what it lists as well. Neither runs a
 * script of a dependency.
 */
const NPM = { lockfile: ['npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund']], full: ['npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund']] };
const LOCKFILES = [
	// The same file under a name that is published along: npm reads and writes it before the other.
	['npm-shrinkwrap.json', () => NPM],
	['package-lock.json', () => NPM],
	['pnpm-lock.yaml', () => ({ lockfile: ['pnpm', ['install', '--lockfile-only', '--ignore-scripts']], full: ['pnpm', ['install', '--ignore-scripts']] })],
	['yarn.lock', (directory) => (isBerry(directory) ? { lockfile: ['yarn', ['install', '--mode', 'update-lockfile']], full: ['yarn', ['install', '--mode', 'skip-build']] } : { lockfile: ['yarn', ['install', '--ignore-scripts']], full: ['yarn', ['install', '--ignore-scripts']] })],
	['bun.lock', () => ({ lockfile: ['bun', ['install', '--lockfile-only']], full: ['bun', ['install', '--ignore-scripts']] })],
	['bun.lockb', () => ({ lockfile: ['bun', ['install', '--lockfile-only']], full: ['bun', ['install', '--ignore-scripts']] })],
];

/** What an upgrade may do with the package manager: nothing, rewrite the lockfile, or install what it lists too. */
export const INSTALL_MODES = ['none', 'lockfile', 'full'];

/** The directory of the repository a project stands in, or nothing. */
function repositoryOf(directory) {
	for (let at = directory; ; at = dirname(at)) {
		if (existsSync(join(at, '.git'))) return at;
		if (dirname(at) === at) return undefined;
	}
}

/**
 * The lockfile stands in the project, or above it where the project is one package of a workspace: up to the
 * root of the repository, and there only one that holds the package.
 * @param {'lockfile' | 'full'} [mode]
 */
export function lockfileCommand(directory, root, mode = 'lockfile') {
	const top = repositoryOf(root) ?? root;
	let above = false;
	for (let at = directory; ; at = dirname(at)) {
		for (const [name, commands] of LOCKFILES) {
			if (existsSync(join(at, name)) && (!above || readFileSync(join(at, name)).includes(PACKAGE))) return { directory: at, lockfile: name, command: commands(at)[mode] };
		}
		if (at === root) above = true;
		if ((above && at === top) || dirname(at) === at) return undefined;
	}
}

/** The line that says why a package manager stopped. npm ends with where its log is, and starts with a code. */
export function causeIn(output) {
	const lines = output.split('\n').map((line) => line.replace(/^\s*npm (?:error|ERR!)\s?/, 'error ').trim()).filter((line) => line && line !== 'error' && !/complete log of this run|^error (?:code|errno|syscall|path) |_logs|npm-debug/i.test(line));
	const cause = lines.find((line) => /\berror\b|\berr_/i.test(line)) ?? lines.at(-1) ?? '';
	return cause.replace(/^error:?\s+/i, '').slice(0, 300);
}

/** Runs a command and says how it went, in one line: a failed install is something to report, not to stop on. */
export function runQuietly(command, args, cwd) {
	try {
		return { ok: true, output: execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }) };
	} catch (error) {
		return { ok: false, error: causeIn(`${error.stderr ?? ''}\n${error.stdout ?? ''}`) || causeIn(error.message) };
	}
}
