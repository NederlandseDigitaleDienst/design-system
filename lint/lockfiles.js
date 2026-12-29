/**
 * The lockfile of a manifest, and what its package manager runs to rewrite it.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PACKAGE } from './pins.js';

const isBerry = (directory) => existsSync(join(directory, '.yarnrc.yml'));

/**
 * The lockfile a manifest's directory falls under, and what its package manager runs to
 * rewrite only that, or to install what it lists as well. Neither runs a script of a dependency.
 * `update` is for a range that allows the new version, where a lockfile keeps the one it has.
 */
const NPM = { lockfile: ['npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund']], full: ['npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund']], update: ['npm', ['update', PACKAGE]] };
// In CI pnpm refuses to change a lockfile unless it is told to.
const PNPM = { lockfile: ['pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile', '--ignore-scripts']], full: ['pnpm', ['install', '--no-frozen-lockfile', '--ignore-scripts']], update: ['pnpm', ['update', PACKAGE]] };
const YARN = { lockfile: ['yarn', ['install', '--ignore-scripts']], full: ['yarn', ['install', '--ignore-scripts']], update: ['yarn', ['upgrade', PACKAGE]] };
const BERRY = { lockfile: ['yarn', ['install', '--mode', 'update-lockfile']], full: ['yarn', ['install', '--mode', 'skip-build']], update: ['yarn', ['up', '--recursive', PACKAGE]] };
const BUN = { lockfile: ['bun', ['install', '--lockfile-only']], full: ['bun', ['install', '--ignore-scripts']], update: ['bun', ['update', PACKAGE]] };
const LOCKFILES = [
	// The same file under a name that is published along: npm reads and writes it before the other.
	['npm-shrinkwrap.json', () => NPM],
	['package-lock.json', () => NPM],
	['pnpm-lock.yaml', () => PNPM],
	['yarn.lock', (directory) => (isBerry(directory) ? BERRY : YARN)],
	['bun.lock', () => BUN],
	['bun.lockb', () => BUN],
];

/** An entry of the package in a lockfile, as npm, pnpm, yarn and bun write one. The range a manifest asks for stands there too, and is not this. */
const ENTRY = new RegExp(`${PACKAGE}(?:"\\s*:\\s*\\{\\s*"version"\\s*:\\s*"|[@/]|[^\\n]*:\\r?\\n\\s+version:? "?)(\\d+\\.\\d+\\.\\d+)(?![\\w.-])`, 'g');

/** The versions of the package a lockfile holds, or nothing for one that is no text or is not there. */
export function lockedVersions(path) {
	if (path.endsWith('.lockb') || !existsSync(path)) return undefined;
	return [...new Set([...readFileSync(path, 'utf8').matchAll(ENTRY)].map(([, version]) => version))];
}

/** Whether a conflict of a merge still stands in it: then no package manager can read it. */
export const isInConflict = (path) => !path.endsWith('.lockb') && /^(<{7}|>{7}) /m.test(readFileSync(path, 'utf8'));

/** The versions a lockfile gives for a range in a manifest. Yarn and pnpm write the range down with it; what npm and bun hold for one is in the rest. */
export function lockedFor(path, range) {
	if (!/(yarn\.lock|pnpm-lock\.yaml)$/.test(path) || !existsSync(path)) return [];
	const text = readFileSync(path, 'utf8');
	const escaped = range.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const written = path.endsWith('yarn.lock')
		? new RegExp(`^[^\\s#][^\\n]*${PACKAGE}@(?:npm:)?${escaped}["',:][^\\n]*\\r?\\n\\s+version:? "?(\\d+\\.\\d+\\.\\d+)`, 'gm')
		: new RegExp(`['"]?${PACKAGE}['"]?:\\r?\\n\\s+specifier: ['"]?${escaped}['"]?\\r?\\n\\s+version: ['"]?(\\d+\\.\\d+\\.\\d+)`, 'g');
	return [...text.matchAll(written)].map(([, version]) => version);
}

/** The ranges of the package a lockfile was written for. With another one in the manifest a frozen install of pnpm and yarn refuses it; npm and bun do not mind. */
export function askedIn(path) {
	if (!/(yarn\.lock|pnpm-lock\.yaml)$/.test(path)) return '';
	const written = path.endsWith('yarn.lock') ? `^[^\\s#].*${PACKAGE}@.*:$` : `${PACKAGE}['"]?:\\r?\\n\\s+specifier: .*`;
	return (readFileSync(path, 'utf8').match(new RegExp(written, 'gm')) ?? []).join('\n');
}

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
			if (existsSync(join(at, name)) && (!above || readFileSync(join(at, name)).includes(PACKAGE))) return { directory: at, lockfile: name, command: commands(at)[mode], update: commands(at).update };
		}
		if (at === root) above = true;
		if ((above && at === top) || dirname(at) === at) return undefined;
	}
}

/** The line that says why a package manager stopped. npm ends with where its log is, and starts with a code. */
export function causeIn(output) {
	const lines = output.split('\n').map((line) => line.replace(/^\s*npm (?:error|ERR!)\s?/, 'error ').trim()).filter((line) => line && line !== 'error' && !/complete log of this run|^error (?:code|errno|syscall|path) |_logs|npm-debug/i.test(line));
	// Yarn gives each line a code, and YN0000 to what is no error, such as the count of them at the end.
	const yarn = lines.map((line) => /^➤ YN(?!0000)\d+:[\s│]*(.+)/.exec(line)?.[1]).filter(Boolean).at(-1);
	const cause = yarn ?? lines.find((line) => /\berror\b|\berr_/i.test(line) && !/^(?:npm )?warn/i.test(line)) ?? lines.at(-1) ?? '';
	return cause.replace(/^error:?\s+/i, '').slice(0, 300);
}

/**
 * Runs a command and says how it went, in one line: a failed install is something to report, not to stop on.
 * In CI yarn refuses to change its lockfile, and that is what it is asked to do here.
 */
export function runQuietly(command, args, cwd) {
	try {
		return { ok: true, output: execFileSync(command, args, { cwd, env: { ...process.env, YARN_ENABLE_IMMUTABLE_INSTALLS: 'false' }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }) };
	} catch (error) {
		return { ok: false, error: causeIn(`${error.stderr ?? ''}\n${error.stdout ?? ''}`) || causeIn(error.message) };
	}
}
