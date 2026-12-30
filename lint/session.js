/**
 * What `nldd lint` checks in a project, without the command line around it:
 * which files it reads, which of them need a parser, the tokens the project
 * declares itself, and the fixes. The CLI parses its arguments, calls this and
 * formats what comes back; scripts/lint-corpus.js calls it the same way, so the
 * corpus measures the linter consumers run.
 */

import { lstatSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, relative, resolve } from 'node:path';
import { applyFixes, attributesOf, linesNaming, renameReferences, translationKey } from './fix.js';
import { listenerFunctions } from './listeners.js';
import { namesPackagePath } from './package-paths.js';
import { NOT_A_PIN } from './pins.js';
import { BUILT_IN_RULES, GROUPS, OPT_IN_GROUPS } from './rule-data.js';
import { DEFAULT_EXTENSIONS, MARKDOWN_EXTENSIONS, STRING_EXTENSIONS, partialExcludes, inBuildDirectory, isBuiltScript, isMinified, isRelevant, openProject, projectTokens, REFERENCE_EXTENSIONS, SCRIPT_EXTENSIONS, STYLESHEET_EXTENSIONS, UNREAD_EXTENSIONS } from './project.js';

/** Every name `--select`, `--ignore` and .nldd-lint.json may use: rule ids, aliases and groups. */
export function knownKeys(data) {
	return new Set([...data.rules.flatMap((rule) => [rule.id, ...(rule.aliases ?? [])]), ...Object.keys(BUILT_IN_RULES), ...GROUPS]);
}

/** Whether an opt-in group runs: then every file is read, stylesheets and files without a component too. */
export function readsEverything(data, severities) {
	return data.rules.some((rule) => OPT_IN_GROUPS.includes(rule.group) && severities[rule.id] !== 'off');
}

/** Writing back what was read as UTF-8 would destroy any other encoding. */
export function isUtf8(filename) {
	const bytes = readFileSync(filename);
	return bytes.equals(Buffer.from(bytes.toString('utf8')));
}

/** Writing through a link would change a file somewhere else, maybe outside the project. */
const isSymlink = (filename) => lstatSync(filename, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;

const MAX_FIX_PASSES = 10;

/**
 * One fix can open the way for the next: a renamed tag has rules of its own.
 * `unstable` says the passes ran out with fixes still to apply.
 */
export async function fixUntilStable(linter, original, filename, options) {
	let source = original;
	let fixed = 0;
	const byRule = {};
	const renamedTags = new Map();
	const renamedAttributes = new Set();
	for (let pass = 0; pass < MAX_FIX_PASSES; pass++) {
		const { findings, undecided } = await linter.lintSource(source, filename, options);
		const change = applyFixes(source, findings);
		if (change.fixed === 0) return { source, fixed, byRule, renamedTags, renamedAttributes, findings, undecided, unstable: false };
		source = change.source;
		fixed += change.fixed;
		for (const [rule, count] of Object.entries(change.byRule)) byRule[rule] = (byRule[rule] ?? 0) + count;
		for (const [from, to] of change.renamedTags) renamedTags.set(from, to);
		for (const name of change.renamedAttributes) renamedAttributes.add(name);
	}
	const { findings, undecided } = await linter.lintSource(source, filename, options);
	return { source, fixed, byRule, renamedTags, renamedAttributes, findings, undecided, unstable: applyFixes(source, findings).fixed > 0 };
}

const isUnread = (filename) => UNREAD_EXTENSIONS.includes(extname(filename));
const hasOurMarkup = (source) => /<nldd-[a-z]/.test(source);

/** The old names are gone from the markup; what still uses them would break or stop matching. */
function fixReferences(renamedTags, renamedAttributes, paths, root, project) {
	const inMarkup = project.files(DEFAULT_EXTENSIONS, paths);
	const elsewhere = project.files(REFERENCE_EXTENSIONS, paths).filter((file) => REFERENCE_EXTENSIONS.includes(extname(file)) && !inMarkup.includes(file));
	let fixed = 0;
	const files = [];
	const remaining = [];
	const kindOf = (file) => (/\.(css|scss|less)$/.test(file) ? 'styles' : /\.[cm]?[jt]s$/.test(file) || !inMarkup.includes(file) ? 'script' : 'markup');
	for (const list of [inMarkup, elsewhere]) {
		for (const filename of list) {
			const source = project.read(filename);
			// The lint pass skips what a build wrote, so a rename leaves it alone too.
			if (isBuiltScript(filename, source, root)) continue;
			const change = inBuildDirectory(filename, root) ? { source, fixed: 0 } : renameReferences(source, renamedTags, kindOf(filename));
			if (change.fixed > 0 && !isSymlink(filename) && isUtf8(filename)) {
				project.write(filename, change.source);
				fixed += change.fixed;
				files.push(filename);
			}
			for (const line of linesNaming(change.source, renamedTags, renamedAttributes)) remaining.push(`${relative(root, filename)}:${line}`);
		}
	}
	return { fixed, files: files.length, inFiles: files, remaining, names: [...renamedAttributes, ...[...renamedTags.keys()].map(translationKey)] };
}

const PATH_RULE = 'package-path-not-found';

/** Larger than any file someone writes by hand. */
const MAX_TEXT_SIZE = 1024 * 1024;
const BINARY = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|eot|pdf|zip|gz|tgz|jar|wasm|mp[34]|webm|mov|od[tsp]|docx|xlsx|pptx|parquet|sqlite|db)$/i;
/** What a tool wrote, and what names a path that may be gone. */
const NOT_A_REFERENCE = /(\.(map|patch|diff)|ignore)$/i;

/** The text of a file, or nothing where it is too large, no file, or not ours to read: `.env`, a key. */
function readIfText(filename) {
	try {
		const stat = statSync(filename);
		// A device has no size and may never end, and a link in the project can point at one.
		return stat.isFile() && stat.size < MAX_TEXT_SIZE ? readFileSync(filename, 'utf8') : '';
	} catch {
		return '';
	}
}

/**
 * Every other file that names the package, of any kind: a Dockerfile or a template reads our files by
 * path too. Without what a build or a package manager wrote. Read here and not by the project, which
 * keeps every source it reads.
 */
function filesNamingPackage(project, paths, root, isRead, keep) {
	return project.files(null, paths).flatMap((filename) => {
		if (isRead(filename) || BINARY.test(filename) || NOT_A_REFERENCE.test(filename) || NOT_A_PIN.test(basename(filename)) || inBuildDirectory(filename, root)) return [];
		const source = readIfText(filename);
		return keep(filename) || (namesPackagePath(source) && !isMinified(filename, source)) ? [{ filename, source }] : [];
	});
}

/**
 * @param {object} data - the rule data, from loadData()
 * @param {object} options
 * @param {string} options.root - the project, for config-relative paths and the baseline
 * @param {string[]} [options.paths] - what to check; none is the whole project
 * @param {{ wrappers?: object, exclude?: string[] }} [options.config] - from .nldd-lint.json
 * @param {object} options.severities - from resolveSeverities()
 * @param {{ filename: string, source: string }} [options.input] - one snippet instead of files
 * @param {boolean} [options.fix] - write the fixes that are certain
 * @param {object} [options.project] - from openProject(), when the caller reads the project too
 * @param {(filename: string) => boolean} [options.keep] - read this file even without a component
 * @param {boolean} [options.markdown] - a scan also reads Markdown and MDX, for the markup they render
 * @param {Function} [options.types] - from createTypes(): what the project's types say an expression in JSX renders
 * @param {(rule: object) => boolean} [options.undecided] - the rules whose undecided places each result lists
 * @returns {Promise<{ results: object[] (with `only` where a file was read for some rules), files: number, unread: number, fixed: number, fixedFiles: number, fixedByRule: Record<string, number>,
 *   notUtf8: string[], symlinks: string[], unstable: string[], partialExcludes: { entry: string, file: string }[], references?: { fixed: number, files: number, inFiles: string[], remaining: string[] } }>}
 */
export async function lintProject(data, { root, paths = [], config = {}, severities, input, fix = false, keep = () => false, markdown = false, undecided, types, project = openProject(root, config.exclude) }) {
	const everything = readsEverything(data, severities);
	const scanned = [...DEFAULT_EXTENSIONS, ...STYLESHEET_EXTENSIONS, ...UNREAD_EXTENSIONS, ...SCRIPT_EXTENSIONS, ...STRING_EXTENSIONS, ...(markdown ? MARKDOWN_EXTENSIONS : [])];
	const inStrings = (filename) => STRING_EXTENSIONS.includes(extname(filename));
	// Markdown a scan found is read for what it renders. One that is named is read in full, examples too.
	const scannedMarkdown = (filename) => MARKDOWN_EXTENSIONS.includes(extname(filename)) && !named.has(resolve(filename));
	// A script named on the command line is read, also in `dist`: only a scan skips it. A minified one never is: a hook on a commit names every file in it.
	const named = new Set(paths.map((path) => resolve(root, path)).filter((path) => statSync(path, { throwIfNoEntry: false })?.isFile()));
	const inputs = input
		? [{ filename: resolve(root, input.filename), source: input.source }]
		: project.files(scanned, paths)
				.map((filename) => ({ filename, source: project.read(filename) }))
				.filter(({ filename, source }) => !(named.has(resolve(filename)) ? isMinified(filename, source) : isBuiltScript(filename, source, root)))
				// A template the linter cannot read matters only with our markup; the rest is let go.
				.filter(({ filename, source }) => !(isUnread(filename) || inStrings(filename)) || hasOurMarkup(source));

	// Most files in an app use no component at all, and those need no parser either.
	// A stylesheet is still read for the tokens it declares.
	const isStylesheet = (filename) => STYLESHEET_EXTENSIONS.includes(extname(filename));
	// A script found by the scan is read only for a listener on a renamed event; one named on the command line is read in full.
	const removedEvents = Object.keys(data.removedEvents ?? {});
	const events = removedEvents.length > 0 ? new RegExp(removedEvents.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')) : undefined;
	const eventsOnly = (filename) => SCRIPT_EXTENSIONS.includes(extname(filename)) && !named.has(resolve(filename));
	const relevant = (everything ? inputs : inputs.filter((one) => isRelevant(one, { wrappers: config.wrappers, keep, events })))
		.filter((one) => !eventsOnly(one.filename) || events?.test(one.source));
	// A file without a parser was opened and not checked, so it does not count as one.
	const checked = inputs.filter(({ filename }) => !isUnread(filename));
	const countsWhenRelevant = (filename) => isStylesheet(filename) || eventsOnly(filename);
	const files = everything
		? checked.filter(({ filename }) => !eventsOnly(filename)).length + relevant.filter(({ filename }) => eventsOnly(filename)).length
		: checked.filter(({ filename }) => !countsWhenRelevant(filename)).length + relevant.filter(({ filename }) => countsWhenRelevant(filename)).length;

	const results = [];
	const notUtf8 = [];
	const symlinks = [];
	const unstable = [];
	const renamedTags = new Map();
	const renamedInMarkup = new Set();
	let fixed = 0;
	let fixedFiles = 0;
	const fixedByRule = {};
	const fixedIn = [];
	let linter;
	const getLinter = async () => {
		const { createLinter } = await import('./linter.js');
		return (linter ??= createLinter(data, { wrappers: config.wrappers, severities, projectTokens: projectTokens(inputs), undecided, types, listeners: listenerFunctions(inputs) }));
	};
	if (relevant.length > 0) {
		await getLinter();
		for (const { filename, source } of relevant) {
			const options = eventsOnly(filename) ? { only: 'events' } : scannedMarkdown(filename) ? { rendered: true } : undefined;
			const linked = fix && isSymlink(filename);
			const canWrite = fix && !linked && isUtf8(filename);
			if (linked) symlinks.push(filename);
			else if (fix && !canWrite) notUtf8.push(filename);
			if (!canWrite) {
				results.push({ filename, source, ...(await linter.lintSource(source, filename, options)) });
				continue;
			}
			const change = await fixUntilStable(linter, source, filename, options);
			if (change.unstable) unstable.push(filename);
			if (change.fixed > 0) {
				project.write(filename, change.source);
				fixed += change.fixed;
				fixedFiles += 1;
				for (const [rule, count] of Object.entries(change.byRule)) fixedByRule[rule] = (fixedByRule[rule] ?? 0) + count;
				fixedIn.push({ filename, rules: Object.keys(change.byRule) });
				for (const [from, to] of change.renamedTags) renamedTags.set(from, to);
				for (const name of change.renamedAttributes) renamedInMarkup.add(name);
			}
			results.push({ filename, source: change.source, findings: change.findings, undecided: change.undecided });
		}
	}
	const renamedAttributes = attributesOf(data.rules, renamedTags, renamedInMarkup);
	const references = renamedTags.size > 0 || renamedAttributes.length > 0 ? fixReferences(renamedTags, renamedAttributes, paths, root, project) : undefined;

	// Paths last, from what stands there after every rename: that also corrects an import.
	let namingFiles = 0;
	if (severities[PATH_RULE] !== 'off') {
		const pathsIn = async (source, filename) => (await (await getLinter()).lintSource(source, filename, { only: 'paths' })).findings;
		const corrected = new Set(references?.inFiles);
		for (const result of results.filter(({ filename }) => corrected.has(filename))) {
			result.source = project.read(result.filename);
			result.findings = [...result.findings.filter(({ rule }) => rule !== PATH_RULE), ...(await pathsIn(result.source, result.filename))].sort((a, b) => a.line - b.line || a.column - b.column);
		}
		const isRead = new Set(results.map(({ filename }) => filename));
		const others = input ? inputs.filter(({ filename }) => !isRead.has(filename)) : filesNamingPackage(project, paths, root, (filename) => isRead.has(filename), keep);
		const counted = new Set(checked.filter(({ filename }) => !countsWhenRelevant(filename)).map(({ filename }) => filename));
		for (const { filename, source } of others) {
			const findings = namesPackagePath(source) ? await pathsIn(source, filename) : [];
			if (findings.length > 0 || keep(filename)) results.push({ filename, source, findings, only: [PATH_RULE] });
			if (findings.length > 0 && !counted.has(filename)) namingFiles += 1;
		}
	}
	// Not in `files`: what has our markup and was not read, so the summary can say so.
	// Counted on the markup, so a suppressed `file-not-read` does not make it read.
	const unread = inputs.filter(({ filename, source }) => isUnread(filename) && hasOurMarkup(source)).length;
	const partial = input ? [] : partialExcludes(paths, root, config.exclude, scanned);
	return { results, files: files + namingFiles, unread, fixed, fixedFiles, fixedByRule, fixedIn, notUtf8, symlinks, unstable, partialExcludes: partial, references };
}
