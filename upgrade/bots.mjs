/**
 * Dependabot and Renovate leave @nldd/design-system to the pull request of this action. They keep
 * every other dependency up to date; for this one they would raise the version without the fixes,
 * and a release that breaks something would break the build. So the configuration the project
 * already has gets an exception for this one package, in the pull request the team reviews.
 *
 *   node bots.mjs <project> <yaml module> [<given>]   prints what changed, a line per file, as JSON. `given` is
 *                a JSON list of the files an earlier run put the exception in: where it is gone, the team took it out
 *
 * The configuration is read as data and written back with its comments: YAML through the `yaml`
 * library, which the action installs next to it, and JSON with the indentation it had. A JSON5
 * file of Renovate is not written: the report names it, with the rule to add.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

export const PACKAGE = '@nldd/design-system';

const DEPENDABOT = ['.github/dependabot.yml', '.github/dependabot.yaml'];
const RENOVATE = ['renovate.json', '.github/renovate.json', '.gitlab/renovate.json', '.renovaterc', '.renovaterc.json'];
const RENOVATE_JSON5 = ['renovate.json5', '.github/renovate.json5', '.gitlab/renovate.json5', '.renovaterc.json5'];

/** A name in a list of Dependabot or Renovate that covers the package: itself, or a pattern such as @nldd/*. */
const covers = (name) => typeof name === 'string' && (name === PACKAGE || (name.endsWith('*') && PACKAGE.startsWith(name.slice(0, -1))));

/** Whether an entry under `ignore` leaves the whole package out: with one of these keys it holds for some versions only. */
const ignoresAll = (entry) => covers(entry.get('dependency-name')) && !entry.has('update-types') && !entry.has('versions');

/** The same for a rule of Renovate, which holds only where everything it matches on applies. */
const turnsOff = (rule) => rule.enabled === false && (rule.matchPackageNames ?? []).some(covers) && Object.keys(rule).every((key) => !/^(match|exclude)/.test(key) || key === 'matchPackageNames');

/** Dependabot: an `ignore` for the package in each update of npm, the ecosystem of npm, yarn and pnpm, and in those of bun. */
export function dependabotWithout(source, YAML) {
	const document = YAML.parseDocument(source);
	const updates = document.get('updates');
	if (!YAML.isSeq(updates)) return source;
	let changed = false;
	for (const update of updates.items) {
		if (!YAML.isMap(update) || !['npm', 'bun'].includes(update.get('package-ecosystem'))) continue;
		const ignore = update.get('ignore');
		if (YAML.isSeq(ignore) && ignore.items.some((entry) => YAML.isMap(entry) && ignoresAll(entry))) continue;
		const entry = document.createNode({ 'dependency-name': PACKAGE });
		entry.commentBefore = ' Comes as a pull request from the design system, with the fixes: https://design.digitaledienst.overheid.nl/handleidingen/upgraden/';
		if (YAML.isSeq(ignore)) ignore.items.push(entry);
		else update.set('ignore', document.createNode([entry]));
		changed = true;
	}
	return changed ? document.toString({ lineWidth: 0, flowCollectionPadding: false }) : source;
}

/** Renovate: a rule that turns the package off, at the end of `packageRules`, where it wins. */
export function renovateWithout(config) {
	const rules = Array.isArray(config.packageRules) ? config.packageRules : [];
	if (rules.some(turnsOff)) return undefined;
	return { ...config, packageRules: [...rules, { description: 'Comes as a pull request from the design system, with the fixes: https://design.digitaledienst.overheid.nl/handleidingen/upgraden/', matchPackageNames: [PACKAGE], enabled: false }] };
}

const indentOf = (source) => /^\{\s*\n([ \t]+)"/.exec(source)?.[1] ?? '\t';

/**
 * @param {string} project - the clone
 * @param {object} YAML - the `yaml` library
 * @param {string[]} [given] - the files that had the exception before: one that is gone there stays out
 * @returns {{ file: string, bot: string, written: boolean, removed?: boolean }[]}
 */
export function leaveToAction(project, YAML, given = []) {
	const done = [];
	const write = (file, bot, source) => {
		const removed = given.includes(file);
		if (!removed) writeFileSync(join(project, file), source);
		done.push({ file, bot, written: true, ...(removed && { removed }) });
	};
	for (const file of DEPENDABOT.filter((name) => existsSync(join(project, name)))) {
		const source = readFileSync(join(project, file), 'utf8');
		const next = dependabotWithout(source, YAML);
		if (next !== source) {
			write(file, 'Dependabot', next);
		}
	}
	for (const file of RENOVATE.filter((name) => existsSync(join(project, name)))) {
		const source = readFileSync(join(project, file), 'utf8');
		let config;
		try {
			config = JSON.parse(source);
		} catch {
			done.push({ file, bot: 'Renovate', written: false });
			continue;
		}
		const next = renovateWithout(config);
		if (next) {
			write(file, 'Renovate', `${JSON.stringify(next, null, indentOf(source))}\n`);
		}
	}
	for (const file of RENOVATE_JSON5.filter((name) => existsSync(join(project, name)))) {
		const source = readFileSync(join(project, file), 'utf8');
		if (!source.includes(PACKAGE) || !/enabled["']?\s*:\s*false/.test(source)) done.push({ file, bot: 'Renovate', written: false });
	}
	// A package.json can hold the configuration of Renovate under `renovate`.
	const manifest = join(project, 'package.json');
	if (existsSync(manifest)) {
		const source = readFileSync(manifest, 'utf8');
		const parsed = JSON.parse(source);
		const next = parsed.renovate && renovateWithout(parsed.renovate);
		if (next) {
			write('package.json', 'Renovate', `${JSON.stringify({ ...parsed, renovate: next }, null, indentOf(source))}\n`);
		}
	}
	return done;
}

if (import.meta.main) {
	const [project, yamlModule, given] = process.argv.slice(2);
	const YAML = createRequire(join(yamlModule, 'package.json'))(yamlModule);
	console.log(JSON.stringify(leaveToAction(project, YAML, given && JSON.parse(given))));
}
