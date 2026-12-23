/**
 * The text of the pull request: the report as it stands, what this run did to a pull request that
 * was open already, what waits for the design system, what the bots do from now on, and the state
 * the next run continues from.
 *
 *   node body.mjs <tools dir>    reads what the steps left there, and prints the text
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findingsSection } from './findings.mjs';
import { placesOf, stateBlock } from './state.mjs';

/** What GitHub takes as the text of a pull request. */
export const MAX_LENGTH = 65536;

/** `merge` is empty, `resolved`, or the files of a conflict that kept the default branch out. */
function continuedNote({ version, base, merge }) {
	const lines = [`Deze pull request liep al. Deze run bracht hem naar ${version}, bovenop wat er stond. Wat hieronder staat, is de stand van nu.`];
	if (merge === 'resolved') lines.push('', `\`${base}\` gaf een conflict in de lockfile of \`package.json\`. Die zijn van \`${base}\` genomen en daarna opnieuw geschreven.`);
	else if (merge) {
		lines.push(
			'',
			`**Deze branch loopt achter op \`${base}\`.** Die erin mergen gaf een conflict buiten de lockfiles, en dat is aan jullie. Los het op bij het mergen van deze pull request, of sluit hem, dan begint de volgende run opnieuw. Het conflict zit in:`,
			...merge.trim().split('\n').map((file) => `- \`${file}\``),
		);
	}
	return lines.map((line) => `> ${line}`.trimEnd()).join('\n');
}

function botsSection(bots, duplicates) {
	if (bots.length === 0 && duplicates.length === 0) return '';
	return [
		'## Dependabot en Renovate',
		'',
		'Deze pull requests nemen `@nldd/design-system` over, met de fixes erbij. De andere afhankelijkheden houden Dependabot en Renovate gewoon bij.',
		'',
		...bots.map(({ file, bot, written }) =>
			written
				? `- \`${file}\`: een uitzondering voor dit pakket, zodat ${bot} het niet meer ophoogt.`
				: `- \`${file}\` kon de action niet schrijven. Zet onder \`packageRules\`: \`{ "matchPackageNames": ["@nldd/design-system"], "enabled": false }\`.`,
		),
		...(duplicates.length > 0 ? [`- ${duplicates.map((number) => `#${number}`).join(' ')} hoogt alleen de versie op, zonder de fixes. Sluit die als je deze merget.`] : []),
		'',
	].join('\n');
}

/**
 * @param {object} given
 * @param {string} given.report - the first part of the report
 * @param {object} given.upgrade - what `nldd upgrade --format json` gave
 * @param {{ version: string, base: string, merge: string, inFleet: boolean, continued: boolean, duplicates: number[] }} given.run
 * @param {{ judged: object[], pending: object[] }} given.findings
 * @param {object[]} given.bots
 * @param {{ build: string, site: string } | null} given.site
 */
export function bodyOf({ report, upgrade, run, findings, bots, site }) {
	const [title, , ...rest] = report.split('\n');
	const state = stateBlock({ from: upgrade.from, places: placesOf(upgrade), ...(site && { site }), pending: findings.pending });
	const compose = (short) =>
		[title, run.continued ? continuedNote(run) : '', rest.join('\n').trimEnd(), findingsSection(findings.judged, { ...run, short }), botsSection(bots, run.duplicates), state]
			.map((part) => part.trimEnd())
			.filter(Boolean)
			.join('\n\n');
	const body = compose(false);
	return `${body.length < MAX_LENGTH ? body : compose(true)}\n`;
}

if (import.meta.main) {
	const tools = process.argv[2];
	const json = (name) => JSON.parse(readFileSync(join(tools, name), 'utf8'));
	process.stdout.write(bodyOf({ report: readFileSync(join(tools, 'report', 'upgrade.md'), 'utf8'), upgrade: json('upgrade.json'), run: json('run.json'), findings: json('findings.json'), bots: json('bots.json'), site: json('site.json') }));
}
