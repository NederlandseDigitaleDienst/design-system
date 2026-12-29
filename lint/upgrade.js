/**
 * `nldd upgrade`: brings a project to the version of this package.
 *
 * It does what is certain and writes down the rest. Certain: the version,
 * wherever the project names it, the lockfile, and every fix of `nldd lint
 * --fix`. The rest is a worklist: what the linter still finds, each with its
 * place, and the breaking changes on the way that name something this project
 * uses. A person or an agent takes it from there; nothing here guesses.
 *
 * The target is not an option. A linter knows the API of its own version, so
 * `npx @nldd/design-system@<version> upgrade` upgrades to that version.
 */

import { existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { breakingFor, reportedNames, tagsIn, withRead } from './breaking.js';
import { code } from './code.js';
import { IMPORT_EXTENSIONS, missingImports } from './imports.js';
import { askedIn, isInConflict, lockedFor, lockedVersions, lockfileCommand, runQuietly } from './lockfiles.js';
import { NOT_A_PIN, PACKAGE, PIN_EXTENSIONS, compareVersions, escapeRegExp, raisePins } from './pins.js';
import { countPlaces, placesPerRule } from './places.js';
import { BUILT_IN_RULES } from './rule-data.js';
import { DEFAULT_EXTENSIONS, MARKDOWN_EXTENSIONS, SCRIPT_EXTENSIONS, STRING_EXTENSIONS, STYLESHEET_EXTENSIONS, UNREAD_EXTENSIONS, applyBaseline, inBuildDirectory, isBuiltScript, openProject, readBaseline, relativePath } from './project.js';
import { isUtf8, lintProject } from './session.js';
import { createTypes } from './types.js';
import { WORKAROUND_EXTENSIONS, issueOnGitHub, judgeWorkarounds, workaroundsIn } from './workarounds.js';

/** What a scan reads: where a project can name a component. */
const COMPONENT_EXTENSIONS = [...new Set([...DEFAULT_EXTENSIONS, ...STYLESHEET_EXTENSIONS, ...UNREAD_EXTENSIONS, ...SCRIPT_EXTENSIONS, ...STRING_EXTENSIONS, ...MARKDOWN_EXTENSIONS])];

/** Every component a project names, leaving out what a build wrote. */
function componentsOf(project, root) {
	const used = new Set();
	for (const filename of project.files(COMPONENT_EXTENSIONS)) {
		const source = project.read(filename);
		if (!isBuiltScript(filename, source, root)) for (const tag of tagsIn(source)) used.add(tag);
	}
	return used;
}

/**
 * Which rules the upgrade brings to a project that comes from `from`: what no
 * longer exists or has no effect, and every rule that came after that version.
 * A finding of another rule the project had already, with the linter it has now.
 */
function upgradeRules(data, from) {
	const byId = new Map(data.rules.map((rule) => [rule.id, rule]));
	const isNew = (rule) => rule.group === 'api' || (rule.after !== undefined && compareVersions(from, rule.after) <= 0);
	return { isNew, of: (id) => isNew(byId.get(id) ?? BUILT_IN_RULES[id] ?? { group: 'api' }) };
}

/**
 * The lines an earlier run said still name an old tag, without those that no longer do. An
 * old tag is one this version does not have, so a line someone has since changed drops out.
 */
function stillNaming(data, root, { stillNamed: places = [], oldNames = [] }) {
	return places.filter((place) => {
		const [, file, line] = /^(.*):(\d+)$/.exec(place) ?? [];
		let text;
		try {
			text = readFileSync(join(root, file), 'utf8').split('\n')[Number(line) - 1] ?? '';
		} catch {
			return false;
		}
		return oldNames.some((name) => new RegExp(`(?<![\\w-])${escapeRegExp(name)}(?![\\w-])`).test(text)) || (text.match(/nldd-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).some((tag) => !(tag in data.tags));
	});
}

/** How many places a run left per rule: what a later reading of the project is held against. */
const placesLeft = ({ work, unread, undecided }) => ({ work: work.map(({ rule, places }) => ({ rule, places: places.length })), unread: unread.length, undecided: countPlaces(undecided) });

/** Whether a project has TypeScript of its own, in a file or in a component of Vue, Svelte or Astro. */
const isTyped = (project) => project.files(['.ts', '.tsx', '.mts', '.cts']).length > 0 || project.files(['.vue', '.svelte', '.astro']).some((file) => /<script[^>]*\blang=["']tsx?["']|^---\n/.test(project.read(file)));

const byFile = (entries) => {
	const files = new Map();
	for (const { file, rules, references } of entries) {
		const known = files.get(file) ?? { file, rules: [] };
		files.set(file, { file, rules: [...new Set([...known.rules, ...rules])], ...((known.references || references) && { references: true }) });
	}
	return [...files.values()];
};

/**
 * What an upgrade did in all, for a pull request that is continued: this run finds the version raised and
 * the fixes applied. `done` is the same upgrade of the project as it was before the pull request; this run
 * adds what it did in what came after.
 */
function allDone({ pinned, lockfiles, fixed }, done, { root, target }) {
	const most = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((rule) => [rule, Math.max(a[rule] ?? 0, b[rule] ?? 0)]));
	const byRule = most(done.fixed.byRule, fixed.byRule);
	const inFiles = byFile([...done.fixed.inFiles, ...fixed.inFiles]);
	const has = (list, { file }) => list.some((entry) => entry.file === file);
	// The lockfile was written by an earlier run, or by the team: it says itself which version it has.
	const isRaised = ({ file, ok }) => {
		const versions = lockedVersions(join(root, file));
		return versions === undefined || versions.length === 0 ? ok : versions.includes(target);
	};
	return {
		pinned: [...done.pinned, ...pinned.filter((pin) => !has(done.pinned, pin))],
		lockfiles: [...lockfiles, ...done.lockfiles.filter((lock) => !has(lockfiles, lock)).map((lock) => ({ ...lock, ok: isRaised(lock) }))],
		fixed: {
			total: Object.values(byRule).reduce((sum, count) => sum + count, 0),
			files: inFiles.filter(({ rules }) => rules.length > 0).length,
			byRule,
			inFiles,
			references: Math.max(done.fixed.references, fixed.references),
			stillNamed: [...new Set([...stillNaming(done.data, root, done.fixed), ...fixed.stillNamed])],
			oldNames: [...new Set([...(done.fixed.oldNames ?? []), ...(fixed.oldNames ?? [])])],
		},
	};
}

/**
 * Tells the work of an upgrade from what the project had already. An error is
 * work, also one the project made so itself: it fails its CI. So is what this
 * upgrade brings; any other warning stood there before.
 */
function sortFindings(data, from) {
	const severities = new Map(data.rules.map(({ id, severity }) => [id, severity]));
	const brings = upgradeRules(data, from);
	const work = placesPerRule();
	const standing = placesPerRule();
	return {
		add(finding, file) {
			const { rule, severity, message, line, renderedBy } = finding;
			const isWork = severity === 'error' || (severities.get(rule) ?? BUILT_IN_RULES[rule]?.severity) === 'error' || brings.of(rule);
			// A built-in rule words its message per place, so it stands with the place.
			const own = !severities.has(rule);
			(isWork ? work : standing).add({ rule, severity, message: own ? undefined : message }, { file, line, tag: finding.tag || undefined, ...(own && { message }), ...(renderedBy && { renderedBy: renderedBy.split(' < ')[0] }) });
		},
		lists: () => ({ work: work.list(), standing: standing.list() }),
	};
}

/**
 * Adds what a running page shows to the result of an upgrade: the places the
 * source could not decide, per rule and per component of the app that rendered them.
 * @param {object} result - from upgradeProject()
 * @param {object} session - from lintRendered()
 */
export function withRendered(data, result, session, root) {
	const sorted = sortFindings(data, result.from ?? result.to);
	for (const { filename, findings } of session.results) for (const finding of findings) sorted.add(finding, relativePath(root, filename));
	return { ...result, rendered: { pages: session.pages, failed: session.failed, landed: session.landed, bare: session.bare, left: session.left, ...sorted.lists() } };
}

const parsed = (outcome) => {
	try {
		return outcome.ok ? JSON.parse(outcome.output) : undefined;
	} catch {
		return undefined;
	}
};

/** What the registry says about a version, asked once and only where a record holds a hash. */
function createDist(run, root) {
	const asked = new Map();
	return (version) => {
		if (!asked.has(version)) asked.set(version, parsed(run('npm', ['view', `${PACKAGE}@${version}`, 'dist', '--json'], root)));
		return asked.get(version);
	};
}

/**
 * Raises the version wherever the project names it, and says what stays. With `write` off it only reads:
 * what it would raise then stays too.
 */
function raiseVersion(project, { root, target, run, write = true }) {
	const pinned = [];
	const notRaised = [];
	const there = [];
	// Where a package manager has something to install: a manifest, or the catalog of a workspace. True where this run raised it.
	const directories = new Map();
	// The ranges that stay, with where they stand: the new version is allowed there, and a lockfile may hold an older one for it.
	const ranges = [];
	const dist = createDist(run, root);
	for (const filename of project.files(PIN_EXTENSIONS)) {
		// A link is left alone, as --fix does: what it points at is raised where it stands, or is not of this project.
		if (NOT_A_PIN.test(basename(filename)) || lstatSync(filename).isSymbolicLink()) continue;
		const source = project.read(filename);
		const change = raisePins(filename, source, target, dist);
		const file = relativePath(root, filename);
		for (const pin of change.there) there.push(pin);
		const installs = (isRaised) => directories.set(dirname(filename), isRaised || Boolean(directories.get(dirname(filename))));
		if (change.there.some(({ kind, version }) => kind === 'manifest' && version === target) || change.left.some(({ reason, text }) => reason === 'range' && !text.startsWith('workspace:'))) installs(false);
		// What a build wrote gets the version from that build, also where it is committed.
		const isBuilt = basename(filename) !== 'package.json' && (inBuildDirectory(filename, root) || isBuiltScript(filename, source, root));
		const reason = change.source === source ? undefined : isBuilt ? 'built' : !isUtf8(filename) ? 'not-utf8' : write ? undefined : 'later';
		for (const place of change.left) {
			notRaised.push({ file, ...place });
			if (place.reason === 'range') ranges.push({ directory: dirname(filename), range: place.text });
		}
		if (reason) {
			for (const { kind, from, line } of change.raised) notRaised.push({ file, line, text: from, reason, kind, from });
			continue;
		}
		if (change.source !== source) project.write(filename, change.source);
		for (const pin of change.raised) pinned.push({ file, ...pin });
		if (change.raised.some(({ kind }) => kind === 'manifest')) installs(true);
	}
	return { pinned, notRaised, there, directories, ranges };
}

/** The lockfile of each directory once, with the versions of the package it holds. */
function lockfilesOf({ directories, ranges }, { root, install, target }) {
	const locks = new Map();
	for (const [directory, isRaised] of directories) {
		const lock = lockfileCommand(directory, root, install === 'full' ? 'full' : 'lockfile');
		if (!lock) continue;
		const path = join(lock.directory, lock.lockfile);
		const versions = lockedVersions(path);
		// The lockfile of a workspace this project is one package of: not of this project to write, and stale all the same.
		const above = relativePath(root, lock.directory).startsWith('..');
		const written = ([command, args]) => [...(above ? ['cd', relativePath(root, lock.directory), '&&'] : []), command, ...args].join(' ');
		locks.set(path, {
			...lock,
			path,
			file: relativePath(root, path),
			above,
			written,
			versions,
			ranges: [...(locks.get(path)?.ranges ?? []), ...ranges.filter((one) => one.directory === directory).map(({ range }) => range)],
			isRaised: isRaised || Boolean(locks.get(path)?.isRaised),
			isDone: Boolean(versions?.length) && versions.every((version) => version === target),
		});
	}
	return [...locks.values()];
}

/**
 * The older versions a lockfile keeps for the project, which a range that allows both leaves so: without the new one
 * next to them, or for a range that stands in a manifest. Any other is one that a dependency brings.
 */
function behindIn(path, ranges, target) {
	const isOlder = (version) => compareVersions(version, target) < 0;
	const versions = lockedVersions(path) ?? [];
	if (!versions.includes(target)) return versions.filter(isOlder);
	return [...new Set(ranges.flatMap((range) => lockedFor(path, range)).filter(isOlder))];
}

/**
 * Rewrites every lockfile that does not hold the new version yet, also where an earlier run or the team
 * raised the manifest, or says which command does. With `full` each one is installed, because the types
 * of the project are read from what that puts there.
 */
function rewriteLockfiles(locks, { install, run, target }) {
	return locks.flatMap(({ path, directory, file, command: [command, args], update, above, written, versions, ranges, isRaised, isDone }) => {
		const entry = { file, command: written([command, args]) };
		if (above || install === 'none') return isDone || (!isRaised && versions?.length === 0) ? [] : [{ ...entry, ok: false, skipped: true }];
		if (isDone && install !== 'full') return [];
		const before = readFileSync(path);
		const asked = askedIn(path);
		const { ok, error } = run(command, args, directory);
		// Installed for the types only: what else the package manager rewrites is not of this upgrade. A range that an
		// earlier run or the team raised in the manifest is.
		if (isDone && !isRaised && (!ok || askedIn(path) === asked)) writeFileSync(path, before);
		// A lockfile that was right already says nothing about an install that failed.
		if (!ok) return [{ ...entry, ok, error, skipped: false, ...(isDone && { notInstalled: true }) }];
		const now = behindIn(path, ranges, target);
		if (now.length > 0) return [{ file, command: written(update), ok: false, skipped: false, locked: now }];
		return isRaised || !before.equals(readFileSync(path)) ? [{ ...entry, ok, error, skipped: false }] : [];
	});
}

/** How the lockfiles of an earlier run stand now: someone can have written one since, or raised a manifest and not its lockfile. */
function lockfilesNow(earlier, locks, { root, target }) {
	const rangesOf = (file) => locks.find((lock) => lock.file === file)?.ranges ?? [];
	const known = earlier.filter(({ file }) => existsSync(join(root, file))).map((entry) => {
		const path = join(root, entry.file);
		if (isInConflict(path)) return { ...entry, ok: false, skipped: false, error: 'er staat een conflict van een merge in' };
		const versions = lockedVersions(path);
		if (entry.ok) return behindIn(path, rangesOf(entry.file), target).length > 0 ? { ...entry, ok: false, skipped: true } : entry;
		if (entry.notInstalled || !versions?.length || !versions.every((version) => version === target)) return entry;
		const { error: _error, locked: _locked, ...rest } = entry;
		return { ...rest, ok: true, skipped: false };
	});
	const others = locks.filter(({ file, path, ranges }) => (isInConflict(path) || behindIn(path, ranges, target).length > 0) && !known.some((entry) => entry.file === file));
	return [...known, ...others.map(({ file, command, written }) => ({ file, command: written(command), ok: false, skipped: true }))];
}

/** What the project installs says where it stands: a manifest, or a record of the version. A mention in a document says nothing about the app. */
const installed = (pins) => {
	const real = pins.filter(({ kind }) => kind === 'manifest' || kind === 'record');
	return real.length > 0 ? real : pins;
};

/** Where the project came from: the oldest version it installs. A range has a lowest one, and a lockfile that is behind says what `latest` was. */
function versionBefore({ pinned, notRaised }, locks, target) {
	const held = notRaised.flatMap(({ from, kind = 'manifest' }) => (from ? [{ kind, from }] : []));
	const named = installed([...pinned, ...held]).map(({ from }) => from).sort(compareVersions)[0];
	return named ?? locks.flatMap(({ versions = [] }) => versions).filter((version) => compareVersions(version, target) < 0).sort(compareVersions)[0];
}

/** What the project had when nothing had to be raised: this version, a newer one, or none that was found. */
function standingBefore({ there }, locks, target) {
	const versions = installed(there).map(({ version }) => version);
	if (versions.includes(target) || locks.some(({ isDone }) => isDone)) return 'current';
	return versions.length > 0 ? 'newer' : 'unknown';
}

/**
 * Workarounds that wait for an issue of the design system, and whether this release solved it. In
 * every file, not only those with a component: a workaround often reaches into one from a script.
 */
async function workaroundsOf(project, { root, target, run, askIssue }) {
	const waiting = project.files(WORKAROUND_EXTENSIONS).flatMap((filename) => workaroundsIn(project.read(filename)).map((place) => ({ file: relativePath(root, filename), ...place })));
	if (waiting.length === 0) return [];
	const released = parsed(run('npm', ['view', PACKAGE, 'time', '--json'], root))?.[target];
	return judgeWorkarounds(waiting, askIssue, released);
}

/**
 * @param {object} data - lint data
 * @param {object} options
 * @param {string} options.root - the project
 * @param {string} options.target - the version to upgrade to: that of this package
 * @param {Record<string, string[]>} options.breaking - the breaking changes per version
 * @param {object} options.config - the project's lint config
 * @param {object} options.severities - from resolveSeverities()
 * @param {(id: string) => string} [options.canonical] - a rule id under its current name, for the baseline
 * @param {'none' | 'lockfile' | 'full'} [options.install] - rewrite the lockfiles, or with `full` install what they list too, so the project's types can be read
 * @param {(command: string, args: string[], cwd: string) => { ok: boolean, output?: string, error?: string }} [options.run]
 * @param {object} [options.since] - the result of an earlier run on this project. The project is
 *   then only read: the version, the lockfile and the fixes are that run's, what is left is of now
 * @param {(number: number) => Promise<object | undefined>} [options.askIssue] - what GitHub says about an issue of the design system
 * @param {string} [options.from] - the version the project came from, where its pins say less: in a
 *   pull request that is continued they hold the version of the run before
 * @param {string} [options.before] - a directory with the project as it was before the upgrade, where an
 *   earlier run already changed this one: it still names the tags a fix renamed
 * @param {object} [options.done] - the result of this upgrade on that project, so the report says what the
 *   pull request did and not only this run
 * @param {string} [options.read] - the version up to which someone went through the breaking changes by hand
 * @returns {Promise<object>} what was done and what is left, as the report and the worklist read it
 */
export async function upgradeProject(data, { root, target, breaking, config, severities, canonical, install = 'lockfile', run = runQuietly, since, from: cameFrom, before, done, read, askIssue = issueOnGitHub }) {
	if (since && since.to !== target) throw new Error(`The earlier run went to ${since.to}, and this command is ${target}. Run the same version.`);
	const project = openProject(root, config.exclude);

	// Before anything is fixed: the changelog names a component as it was called then.
	const used = since ? undefined : new Set([...componentsOf(project, root), ...(before ? componentsOf(openProject(before, config.exclude), before) : [])]);

	// 1. The version and the lockfiles. A second reading takes what the first run did there, and looks what still stays.
	const { directories, ranges, there, ...version } = raiseVersion(project, { root, target, run, write: !since });
	if (since) version.pinned = since.pinned;
	const locks = lockfilesOf({ directories, ranges }, { root, install, target });
	const from = since ? since.from : (cameFrom ?? versionBefore(version, locks, target));
	const was = since ? since.was : standingBefore({ there }, locks, target);
	const lockfiles = since ? lockfilesNow(since.lockfiles, locks, { root, target }) : rewriteLockfiles(locks, { install, run, target });

	// 2. Every fix that is certain. Where the syntax leaves an expression open, the project's types
	// may settle it. What stays open is listed for the rules that can fail a build: there the upgrade
	// can break without a finding.
	const types = createTypes();
	const brings = upgradeRules(data, from ?? target);
	const canBreak = (rule) => rule.severity === 'error' && brings.isNew(rule);
	const session = await lintProject(data, { root, project, config, severities, fix: !since, markdown: true, undecided: canBreak, types });

	// 3. What is left, without what the project accepted in its baseline.
	const baseline = readBaseline(root, canonical);
	const sorted = sortFindings(data, from ?? target);
	const undecided = placesPerRule();
	const unread = [];
	const rules = new Map(data.rules.map((rule) => [rule.id, rule]));
	for (const { filename, findings, undecided: open = [] } of session.results) {
		const file = relativePath(root, filename);
		for (const { rule, line, tag } of open) undecided.add({ ...rules.get(rule), rule }, { file, line, tag });
		for (const finding of applyBaseline(filename, findings, baseline, root)) {
			if (finding.severity === 'hint') continue;
			if (['file-not-read', 'syntax-error'].includes(finding.rule)) unread.push(file);
			else sorted.add(finding, file);
		}
	}

	// What the app imports and this version does not have: that breaks its build, whatever the markup says.
	for (const filename of project.files(IMPORT_EXTENSIONS)) {
		if (inBuildDirectory(filename, root) || isBuiltScript(filename, project.read(filename), root)) continue;
		for (const { path, line } of missingImports(project.read(filename))) {
			sorted.add({ rule: 'import-not-found', severity: 'error', message: `${code(`${PACKAGE}/${path}`)} is not in ${target}: an import of it fails the build.`, line }, relativePath(root, filename));
		}
	}

	const fixed = since
		? { ...since.fixed, stillNamed: stillNaming(data, root, since.fixed) }
		: { total: session.fixed, files: session.fixedFiles, byRule: session.fixedByRule, inFiles: byFile([...session.fixedIn.map(({ filename, rules: applied }) => ({ file: relativePath(root, filename), rules: applied })), ...(session.references?.inFiles ?? []).map((filename) => ({ file: relativePath(root, filename), rules: [], references: true }))]), references: session.references?.fixed ?? 0, stillNamed: session.references?.remaining ?? [], oldNames: session.references?.names ?? [] };
	const all = done && !since ? allDone({ pinned: version.pinned, lockfiles, fixed }, { ...done, data }, { root, target }) : { lockfiles, fixed };
	// Someone took the package out after the first run, or broke the manifest that names it.
	const names = (pins) => pins.some(({ kind }) => kind === 'manifest');
	const isGone = Boolean(since) && names(since.pinned) && !names(there) && !version.notRaised.some(({ kind = 'manifest' }) => kind === 'manifest');
	const earlier = since ? (since.earlier ?? placesLeft(since)) : done && placesLeft(done);
	return {
		package: PACKAGE,
		from,
		to: target,
		was,
		...(isGone && { isGone }),
		...version,
		...all,
		...(earlier && { earlier }),
		files: session.files,
		...sorted.lists(),
		undecided: undecided.list(),
		unread,
		// 4. What to read: the breaking changes on the way, and the workarounds this release may end.
		breaking: since ? withRead(since.breaking, read) : from ? breakingFor(breaking, { from, target, used, names: reportedNames(data), typed: isTyped(project), read }) : { total: 0, touching: [] },
		workarounds: await workaroundsOf(project, { root, target, run, askIssue }),
		types: { projects: types.projects(), without: types.without() },
	};
}
