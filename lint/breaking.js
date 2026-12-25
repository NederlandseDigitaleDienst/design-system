/**
 * What a breaking change asks of an upgrade: whether a rule finds its places, or someone has to look.
 *
 * What a rule finds is on the worklist, with the place. What no rule finds is only a line of the
 * changelog, and a report that has nothing else to say may not call the project ready.
 */

import { compareVersions } from './pins.js';
import { BUILT_IN_RULES } from './rule-data.js';

/** Everything the linter reports by itself: a rule, under any name it had, and a token, event or translation key that is gone. */
export const reportedNames = ({ rules, removedTokens = {}, removedEvents = {}, removedKeys = {} }) =>
	new Set([...rules.flatMap(({ id, aliases = [] }) => [id, ...aliases]), ...Object.keys(BUILT_IN_RULES), ...Object.keys(removedTokens), ...Object.keys(removedEvents), ...Object.keys(removedKeys)]);

/** An entry says of itself that no rule finds it, or finds all of it. */
export const saysNoRule = (entry) => /\bNo rule: \S/.test(entry);

/** Whether an entry of the changelog names something the linter reports. */
export const namesReported = (entry, names) => [...entry.matchAll(/`([^`]+)`/g)].some(([, quoted]) => names.has(quoted));

const TAG = /nldd-[a-z0-9]+(?:-[a-z0-9]+)*/g;

/** The components a text names. */
export const tagsIn = (text) => text.match(TAG) ?? [];

/**
 * The breaking changes after `from`, up to `target`, that name a component the project uses: what to
 * read, also where no rule can find the place. `uses` are those components; `open` says that someone
 * still has to look, because no rule finds the place and no one went through that version yet.
 * @param {Record<string, string[]>} breaking - entries per version, from breaking.generated.json
 * @param {object} options
 * @param {string} options.from
 * @param {string} options.target
 * @param {Set<string>} options.used - the components of the project as it was before the upgrade: a fix
 *   renames a tag, and the changelog names the old one
 * @param {Set<string>} [options.names] - from reportedNames()
 * @param {boolean} [options.typed] - whether the project has TypeScript: an entry about types asks nothing of one without
 * @param {string} [options.read] - the version up to which someone went through them
 */
export function breakingFor(breaking, { from, target, used, names = new Set(), typed = true, read }) {
	const versions = Object.keys(breaking).filter((version) => compareVersions(version, from) > 0 && compareVersions(version, target) <= 0);
	const entries = versions.sort(compareVersions).flatMap((version) => breaking[version].map((text) => ({ version, text })));
	const touching = entries.filter(({ text }) => typed || !/^\*\*[^*]*\bTypeScript\b/.test(text)).flatMap(({ version, text }) => {
		const uses = [...new Set([...text.matchAll(/`([^`]+)`/g)].flatMap(([, quoted]) => tagsIn(quoted)))].filter((tag) => used.has(tag));
		return uses.length > 0 ? [{ version, text, uses, byHand: saysNoRule(text) || !namesReported(text, names) }] : [];
	});
	return withRead({ total: entries.length, touching }, read);
}

/** The same changes, once someone went through them up to `read`. */
export const withRead = ({ total, touching }, read) => ({ total, touching: touching.map((change) => ({ ...change, open: change.byHand && (!read || compareVersions(change.version, read) > 0) })) });
