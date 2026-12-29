/**
 * The entries under `### Breaking` in the changelog, for those that read them.
 *
 * `nldd upgrade` ships with those of every release, so it can say which breaking
 * changes lie between the version a project has and the one it goes to, without
 * the changelog or a network.
 *
 * And the upcoming release is held to a promise. What a rule finds is on the
 * worklist of an upgrade, with the place; what no rule finds is only a line of
 * the changelog under "Brekende wijzigingen", and someone has to find
 * each place by hand. So every breaking change says which it is. It names in
 * backticks a rule, or a token, event or translation key that is gone, which the
 * linter reports by itself. Otherwise it says `No rule:` and the reason, such as
 * a change in spacing no source shows.
 */

import { namesReported, saysNoRule } from '../../lint/breaking.js';

/** The version the entries stand under that no release has yet. */
const UPCOMING = 'upcoming';

/** Every breaking entry as Markdown, without its dash, per version. */
function entriesPerVersion(changelog) {
	const versions = {};
	let version = UPCOMING;
	let inBreaking = false;
	let entries;
	for (const line of changelog.split('\n')) {
		const release = /^## \[?(\d+\.\d+\.\d+)\]?/.exec(line);
		if (release || /^#{2,3} /.test(line)) {
			if (release) version = release[1];
			inBreaking = /^### Breaking\b/.test(line);
			entries = undefined;
		} else if (inBreaking && line.startsWith('- ')) {
			entries = versions[version] ??= [];
			entries.push(line.slice(2).trimEnd());
		} else if (entries && line.trim()) entries[entries.length - 1] += `\n${line.trimEnd()}`;
	}
	return versions;
}

/**
 * @param {string} changelog - CHANGELOG.md
 * @returns {Record<string, string[]>} per released version, its breaking entries as Markdown
 */
export function breakingChanges(changelog) {
	const { [UPCOMING]: _, ...released } = entriesPerVersion(changelog);
	return released;
}

/**
 * @param {string} changelog - CHANGELOG.md
 * @param {string} version
 * @returns {string[]} the breaking entries of everything newer, the upcoming release included. Only those of
 *   the upcoming release for a version the changelog does not have
 */
export function breakingSince(changelog, version) {
	const [newer, older] = `\n${changelog}`.split(`\n## [${version}]`);
	return older === undefined ? (entriesPerVersion(changelog)[UPCOMING] ?? []) : Object.values(entriesPerVersion(newer)).flat();
}

/** The first sentence of an entry, to name it in a message: its bold lead, or its first words. */
const leadOf = (entry) => (/^\*\*(.+?)\*\*/.exec(entry)?.[1] ?? entry.slice(0, 78)).replace(/[.:]$/, '');

/**
 * @param {string} changelog - CHANGELOG.md
 * @param {Iterable<string>} known - every name a rule reports on its own: rule ids, removed tokens, events and keys
 * @returns {string[]} the leads of the breaking changes of the upcoming release that name no rule and give no reason
 */
export function uncoveredBreaking(changelog, known) {
	const names = new Set(known);
	return (entriesPerVersion(changelog)[UPCOMING] ?? []).filter((entry) => !saysNoRule(entry) && !namesReported(entry, names)).map(leadOf);
}
