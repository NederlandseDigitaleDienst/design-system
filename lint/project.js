/** Everything about the consumer's project: its files, config and baseline. */

import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { declarations, TOKEN_PREFIX } from './css.js';

export const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist', 'build', 'coverage', '.git', '.next', '.nuxt', '.venv', 'venv', '__pycache__']);
/** Markdown is linted on request: documentation is full of deliberately wrong examples. */
export const DEFAULT_EXTENSIONS = ['.html', '.htm', '.j2', '.jinja', '.jinja2', '.tmpl', '.gohtml', '.vue', '.astro', '.jsx', '.tsx', '.js'];

/**
 * Templates the linter has no parser for. A scan of a directory still opens them:
 * one with `nldd-*` markup gets `file-not-read`, so a project in such a language
 * does not read as checked and clean.
 */
export const UNREAD_EXTENSIONS = ['.svelte', '.php', '.twig', '.erb', '.ejs', '.hbs', '.handlebars', '.mustache', '.njk', '.liquid', '.cshtml', '.razor'];

/** Languages where markup stands in string literals: read there, and only where a literal holds a component. */
export const STRING_EXTENSIONS = ['.py'];

/** Markdown and MDX: read when named, and by an upgrade, which has to reach every place a component is written. */
export const MARKDOWN_EXTENSIONS = ['.md', '.mdx'];

/** An app's own stylesheets: read for the tokens they name, and in full when the group pure is on. */
export const STYLESHEET_EXTENSIONS = ['.css', '.scss', '.sass', '.less'];

/** Scripts a scan reads only for the events they listen to: a listener on a renamed event fails silently. */
export const SCRIPT_EXTENSIONS = ['.ts', '.mts', '.mjs', '.cjs'];

/** Where a tag name stands outside markup: a renamed tag reads these, also a `.js` the linter reads as markup. */
export const REFERENCE_EXTENSIONS = ['.js', '.mjs', '.cjs', '.ts', '.css', '.scss', '.less'];

function walkDirectory(directory, found, extensions) {
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		if (entry.isDirectory()) {
			if (!IGNORED_DIRECTORIES.has(entry.name)) walkDirectory(join(directory, entry.name), found, extensions);
		} else if (!extensions || extensions.includes(extname(entry.name))) {
			found.push(join(directory, entry.name));
		}
	}
	return found;
}

/** `git ls-files` honors .gitignore without this tool parsing it. */
function trackedFiles(root, extensions) {
	try {
		// The configuration of a repository can name a command there, which git would run.
		const output = execFileSync('git', ['-c', 'core.fsmonitor=false', 'ls-files', '-coz', '--exclude-standard'], {
			cwd: root,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
			maxBuffer: 256 * 1024 * 1024,
		});
		return output
			.split('\0')
			// Also where the project forgot to ignore it: what a package manager put there is not the project's.
			.filter((file) => file && !/(^|\/)node_modules\//.test(file) && (!extensions || extensions.includes(extname(file))))
			.map((file) => join(root, file));
	} catch {
		return undefined;
	}
}

/** A path from the root with `/`, as in the config, the baseline and CI annotations, on every platform. */
export const relativePath = (root, file) => relative(root, file).split(sep).join('/');

const normalizeEntry = (entry) => entry.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');

/**
 * An entry is a file or directory name, or a path of them, anywhere in the path: `legacy`
 * and `src/legacy/` exclude `src/legacy/a.html`, and neither excludes `src/legacy-new.html`.
 */
function matchesExclude(path, patterns) {
	return patterns.map(normalizeEntry).some((entry) => entry !== '' && `/${path}/`.includes(`/${entry}/`));
}

/** Without `extensions`, every file. */
function listFiles(paths, root, extensions) {
	const files =
		paths.length === 0
			? (trackedFiles(root, extensions) ?? walkDirectory(root, [], extensions))
			: paths.flatMap((path) => {
					const full = resolve(root, path);
					if (!existsSync(full)) throw new Error(`No such file or directory: ${path}`);
					return statSync(full).isDirectory() ? walkDirectory(full, [], extensions) : [full];
				});
	return [...new Set(files)].filter((file) => existsSync(file));
}

export function findFiles(paths, root, exclude = [], extensions = DEFAULT_EXTENSIONS) {
	return listFiles(paths, root, extensions).filter((file) => !matchesExclude(relativePath(root, file), exclude));
}

/**
 * The files of a project, listed once and read once. An upgrade goes through
 * them for the pins, the linter and the workarounds. What changes a file writes
 * through here, so the next one to read it gets what stands on disk.
 */
export function openProject(root, exclude = []) {
	const sources = new Map();
	let all;
	return {
		/** @param {string[] | null} extensions - null is every file @param {string[]} [paths] - only these; none is the whole project */
		files(extensions, paths = []) {
			if (paths.length > 0) return findFiles(paths, root, exclude, extensions);
			all ??= findFiles([], root, exclude, null);
			return extensions ? all.filter((file) => extensions.includes(extname(file))) : all;
		},
		read(filename) {
			if (!sources.has(filename)) sources.set(filename, readFileSync(filename, 'utf8'));
			return sources.get(filename);
		},
		write(filename, source) {
			writeFileSync(filename, source);
			sources.set(filename, source);
		},
	};
}

/**
 * Entries that leave out nothing, while up to 0.27 they matched part of a name in one of
 * these files: `gen` left out `generated/a.html`. Each with the first such file.
 */
export function partialExcludes(paths, root, exclude = [], extensions = DEFAULT_EXTENSIONS) {
	if (exclude.length === 0) return [];
	const files = listFiles(paths, root, extensions).map((file) => relativePath(root, file));
	return exclude.flatMap((entry) => {
		if (normalizeEntry(entry) === '' || files.some((file) => matchesExclude(file, [entry]))) return [];
		const file = files.find((one) => one.includes(normalizeEntry(entry)));
		return file ? [{ entry, file }] : [];
	});
}

/** The average line length above which a script counts as minified. */
const MINIFIED_LINE_LENGTH = 500;

/** A script a build made small. The way it is written says so, wherever it stands. */
export const isMinified = (filename, source) => /\.[cm]?js$/.test(filename) && (/\.min\.[cm]?js$/.test(filename) || source.length / source.split('\n').length > MINIFIED_LINE_LENGTH);

/** In a directory a build writes to, such as `dist`: output, not the app's own source. */
export const inBuildDirectory = (filename, root) => relative(root, filename).split(sep).some((part) => IGNORED_DIRECTORIES.has(part));

/**
 * A script a build wrote: it stands in a directory builds write to, or it is
 * minified. Output, not the app's own source, so a scan skips it and a rename
 * leaves it alone. Its chunks hold markup in strings and the styles of the
 * components. The pages and stylesheets next to it are what a build has to
 * show. Whether a script is the design system's own code is another question,
 * answered from what it reads: `isComponentCode` in linter.js.
 */
export function isBuiltScript(filename, source, root) {
	return /\.[cm]?js$/.test(filename) && (inBuildDirectory(filename, root) || isMinified(filename, source));
}

const isStylesheet = (filename) => STYLESHEET_EXTENSIONS.includes(extname(filename));
/** Reads a token, sets a variable of a component, or sets a color the design system reads from its context. */
const namesTokens = (source) => /var\(\s*--(primitives|semantics|components|context)-|--_[a-z]|--(context|semantics-links)-[\w-]+\s*:/.test(source);

/**
 * Whether a file is worth a parser when the group pure is off: most files in
 * an app use no component at all. A stylesheet counts for the tokens it names
 * and the variables it sets, and only then. `keep` says a file has to be read
 * anyway, as one the baseline names.
 */
export function isRelevant({ filename, source }, { wrappers, keep = () => false, events } = {}) {
	if (keep(filename)) return true;
	if (events?.test(source)) return true;
	if (isStylesheet(filename)) return namesTokens(source);
	return /nldd-|Nldd/.test(source) || namesTokens(source) || Boolean(wrappers);
}

/** What the project declares itself, in any file read, is its own token and not a typo. */
export function projectTokens(inputs) {
	const names = inputs.flatMap(({ source }) => (/--(primitives|semantics|components|context)-/.test(source) ? declarations(source).map(({ name }) => name) : []));
	return [...new Set(names.filter((name) => TOKEN_PREFIX.test(name)))];
}

const CONFIG_FILE = '.nldd-lint.json';

export function readConfig(root, knownRules) {
	const path = join(root, CONFIG_FILE);
	if (!existsSync(path)) return {};
	let config;
	try {
		config = JSON.parse(readFileSync(path, 'utf8'));
	} catch (error) {
		throw new Error(`${CONFIG_FILE}: ${error.message}`);
	}
	const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
	if (!isMap(config)) throw new Error(`${CONFIG_FILE}: expected an object.`);
	if (config.rules !== undefined && !isMap(config.rules)) throw new Error(`${CONFIG_FILE}: "rules" takes an object.`);
	if (config.wrappers !== undefined && (!isMap(config.wrappers) || !Object.values(config.wrappers).every((tag) => typeof tag === 'string'))) {
		throw new Error(`${CONFIG_FILE}: "wrappers" maps a component to a tag name.`);
	}
	if (config.exclude !== undefined && (!Array.isArray(config.exclude) || !config.exclude.every((entry) => typeof entry === 'string'))) {
		throw new Error(`${CONFIG_FILE}: "exclude" takes a list of paths.`);
	}
	for (const [rule, level] of Object.entries(config.rules ?? {})) {
		if (!knownRules.has(rule)) throw new Error(`${CONFIG_FILE}: unknown rule "${rule}".`);
		if (!['off', 'hint', 'warn', 'error'].includes(level)) {
			throw new Error(`${CONFIG_FILE}: "${rule}" takes off, hint, warn or error, not ${JSON.stringify(level)}.`);
		}
	}
	return config;
}

export const BASELINE_FILE = '.nldd-lint-baseline.json';

/**
 * Counts per file, rule and tag rather than positions, so moving code around
 * does not turn accepted findings into new ones. The findings in a file beyond
 * the accepted count are the new ones.
 */
function mergeRenamed(entries, canonical) {
	const merged = {};
	for (const [key, count] of Object.entries(entries)) {
		const [rule, ...tag] = key.split('|');
		const renamed = [canonical(rule), ...tag].join('|');
		merged[renamed] = (merged[renamed] ?? 0) + count;
	}
	return merged;
}

export function readBaseline(root, canonical = (id) => id) {
	const path = join(root, BASELINE_FILE);
	if (!existsSync(path)) return {};
	let baseline;
	try {
		baseline = JSON.parse(readFileSync(path, 'utf8'));
	} catch (error) {
		throw new Error(`${BASELINE_FILE}: ${error.message}`);
	}
	// A baseline written on Windows by an older version has backslashes in its keys.
	return Object.fromEntries(
		Object.entries(baseline).map(([file, entries]) => [
			file.replace(/\\/g, '/'),
			mergeRenamed(entries, canonical),
		]),
	);
}

const baselineKey = ({ rule, tag }) => `${rule}|${tag}`;

export function applyBaseline(filename, findings, baseline, root) {
	const accepted = { ...baseline[relativePath(root, filename)] };
	return findings.filter((finding) => {
		const key = baselineKey(finding);
		// A hint is never in a baseline, so it must not use up a warning of the same rule.
		if (finding.severity === 'hint' || !accepted[key]) return true;
		accepted[key]--;
		return false;
	});
}

const countFindings = (findings) => {
	const counts = {};
	for (const finding of findings.filter(({ severity }) => severity !== 'hint')) {
		counts[baselineKey(finding)] = (counts[baselineKey(finding)] ?? 0) + 1;
	}
	return counts;
};

/** Which rules ran on a result: some files are read for one rule only, and what another found there before is not gone. */
const ranOn = ({ only }, ran) => (only ? (rule) => only.includes(rule) && ran(rule) : ran);

/** How many accepted findings of the rules that ran are gone from the files that were read. */
export function looseInBaseline(results, baseline, root, ran) {
	let loose = 0;
	for (const result of results) {
		const { filename, findings } = result;
		const ranHere = ranOn(result, ran);
		const found = countFindings(findings);
		for (const [entry, count] of Object.entries(baseline[relativePath(root, filename)] ?? {})) {
			if (ranHere(entry.split('|')[0])) loose += Math.max(0, count - (found[entry] ?? 0));
		}
	}
	return loose;
}

/** Not through a link: what it points at can be outside the project. */
function saveBaseline(root, baseline) {
	const file = join(root, BASELINE_FILE);
	if (lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`${BASELINE_FILE} is a symbolic link, and the linter does not write through one.`);
	writeFileSync(file, `${JSON.stringify(baseline, null, '\t')}\n`);
}

/**
 * Lowers what the baseline accepts to what is still there, and never raises or adds
 * anything: a ratchet. A file that is gone takes its entry along.
 */
export function tightenBaseline(results, root, canonical, ran) {
	if (!existsSync(join(root, BASELINE_FILE))) return undefined;
	const baseline = readBaseline(root, canonical);
	const read = new Map(results.map(({ filename, findings }) => [relativePath(root, filename), countFindings(findings)]));
	const ranIn = new Map(results.map((result) => [relativePath(root, result.filename), ranOn(result, ran)]));
	// Only the rules that ran can be compared; what the others accepted moves along as it is.
	const ranOnly = (entries) => Object.fromEntries(Object.entries(entries).filter(([entry]) => ran(entry.split('|')[0])));
	const sameCounts = (a, b) => {
		const left = ranOnly(a);
		const right = ranOnly(b);
		return Object.keys({ ...left, ...right }).every((key) => left[key] === right[key]);
	};
	let dropped = 0;
	for (const [file, entries] of Object.entries(baseline)) {
		if (!existsSync(join(root, file))) {
			// A file that moved takes its entry along, when exactly one file was read under
			// a new name with exactly what was accepted. With nothing of its own that ran,
			// there is nothing to compare, so the entry waits for a run that can. Two
			// candidates are a guess, and a guess drops it: its findings then show.
			if (Object.keys(ranOnly(entries)).length === 0) continue;
			const moved = [...read].filter(([name, found]) => !baseline[name] && sameCounts(entries, found));
			if (moved.length === 1) baseline[moved[0][0]] = entries;
			else dropped += Object.values(entries).reduce((sum, count) => sum + count, 0);
			delete baseline[file];
			continue;
		}
		const found = read.get(file);
		if (!found) continue;
		for (const [entry, count] of Object.entries(entries)) {
			if (!ranIn.get(file)(entry.split('|')[0])) continue;
			const kept = Math.min(count, found[entry] ?? 0);
			dropped += count - kept;
			if (kept === 0) delete entries[entry];
			else entries[entry] = kept;
		}
		if (Object.keys(entries).length === 0) delete baseline[file];
	}
	saveBaseline(root, baseline);
	return dropped;
}

/** `ran` says which rules this run checked: what another rule accepted stays accepted. */
export function writeBaseline(results, root, canonical, ran = () => true) {
	const baseline = readBaseline(root, canonical);
	for (const result of results) {
		const { filename, findings } = result;
		const ranHere = ranOn(result, ran);
		const key = relativePath(root, filename);
		const kept = Object.entries(baseline[key] ?? {}).filter(([entry]) => !ranHere(entry.split('|')[0]));
		delete baseline[key];
		if (kept.length === 0 && findings.every(({ severity }) => severity === 'hint')) continue;
		baseline[key] = Object.fromEntries(kept);
		// A hint fails nothing, so there is nothing to accept.
		for (const finding of findings.filter(({ severity }) => severity !== 'hint')) {
			const entry = baselineKey(finding);
			baseline[key][entry] = (baseline[key][entry] ?? 0) + 1;
		}
	}
	const sorted = Object.fromEntries(Object.entries(baseline).sort(([a], [b]) => a.localeCompare(b)));
	saveBaseline(root, sorted);
}
