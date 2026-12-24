/**
 * The text of the pull request: the report as it stands, what merging the default branch
 * gave, what waits for the design system, what the bots do from now on, and the state
 * the next run continues from.
 *
 *   node body.mjs <tools dir>    reads what the steps left there, and prints the text
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findingsSection, isWaiting } from './findings.mjs';
import { placesOf, stateBlock } from './state.mjs';

/** What GitHub takes as the text of a pull request. */
export const MAX_LENGTH = 65536;

/** What merging the default branch gave. `merge` is empty, `resolved`, or the files of a conflict that kept it out. */
function mergeNote({ base, merge }) {
	if (!merge) return '';
	const lines =
		merge === 'resolved'
			? [`\`${base}\` gaf een conflict in de lockfile of \`package.json\`. Die zijn van \`${base}\` genomen en daarna opnieuw geschreven.`]
			: [
					`**Deze branch loopt achter op \`${base}\`.** Die erin mergen gaf een conflict buiten de lockfiles, en dat is aan jullie. Los het op bij het mergen van deze pull request, of sluit hem, dan begint de volgende run opnieuw. Het conflict zit in:`,
					...merge.trim().split('\n').map((file) => `- \`${file}\``),
				];
	return lines.map((line) => `> ${line}`).join('\n');
}

/**
 * The report in two: what asks for attention, and the folded background. The sections of the action go
 * between them. A pull request that waits for the design system, or that holds a conflict, is not ready,
 * whatever the linter says.
 */
function partsOf(report, isReady) {
	const [title, , ...rest] = report.split('\n');
	const [attention, ...background] = rest.join('\n').split(/\n(?=## Achtergrond\n)/);
	return { title, attention: isReady ? attention : attention.replace(/^- \*\*Klaar om te mergen\*\*.*\n?/m, '').trimStart(), background: background.join('\n') };
}

/** The files the agent added: easy to miss in a long diff, so they are named. */
function addedNote({ added = [] }) {
	if (added.length === 0) return '';
	const shown = added.slice(0, 20).map((file) => `- \`${file.replace(/[`\p{Cc}]/gu, '')}\``);
	return ['## Nieuwe bestanden', '', 'Deze bestanden stonden niet in het project. Kijk na of ze erin horen.', '', ...shown, ...(added.length > shown.length ? [`- en nog ${added.length - shown.length}`] : [])].join('\n');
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
 * @param {{ base: string, merge: string, inFleet: boolean, duplicates: number[], added?: string[] }} given.run
 * @param {{ judged: object[], pending: object[] }} given.findings
 * @param {object[]} given.bots
 * @param {{ build: string, site: string } | null} given.site
 */
export function bodyOf({ report, upgrade, run, findings, bots, site }) {
	const { title, attention, background } = partsOf(report, !isWaiting(findings.judged) && ['', 'resolved'].includes(run.merge));
	const state = stateBlock({ from: upgrade.from, places: placesOf(upgrade), ...(site && { site }), pending: findings.pending });
	const compose = (short) =>
		[title, mergeNote(run), attention, addedNote(run), findingsSection(findings.judged, { ...run, short }), botsSection(bots, run.duplicates), background, state]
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
