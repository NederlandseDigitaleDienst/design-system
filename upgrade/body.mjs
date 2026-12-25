/**
 * The text of the pull request: the report as it stands, what merging the default branch
 * gave, what waits for the design system, what the bots do from now on, and the state
 * the next run continues from.
 *
 *   node body.mjs <tools dir>    reads what the steps left there, and prints the text
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findingsSection, isWaiting } from './findings.mjs';
import { placesBefore, placesOf, stateBlock } from './state.mjs';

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
		'Deze pull requests nemen `@nldd/design-system` over, met de fixes erbij. De andere afhankelijkheden houden Dependabot en Renovate gewoon bij. Stoppen jullie met deze pull requests, haal de uitzondering dan weer weg: anders hoogt niets het pakket nog op.',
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
 * @param {{ title: string, ready: string | null, attention: string, background: string }} given.text - the first
 *   part of the report in pieces, as the command gives them. The sections of the action go between them
 * @param {object} given.upgrade - what `nldd upgrade --format json` gave
 * @param {{ base: string, merge: string, inFleet: boolean, duplicates: number[], added?: string[] }} given.run
 * @param {{ judged: object[], pending: object[] }} given.findings
 * @param {string} [given.read] - up to which version an agent went through the breaking changes
 * @param {Record<string, number> | null} [given.worked] - the places the pull request remembered, when the agent of
 *   this run did not get through the list: only those count as seen
 * @param {object[]} given.bots
 * @param {{ build: string, site: string } | null} given.site
 */
export function bodyOf({ text: { title, ready, attention, background }, upgrade, run, findings, read, worked, bots, site }) {
	// One that waits for the design system, or that holds a conflict, is not ready, whatever the linter says.
	const isReady = ready && !isWaiting(findings.judged) && ['', 'resolved'].includes(run.merge);
	const asks = isReady ? `${ready}${attention.startsWith('- ') ? '\n' : '\n\n'}${attention}` : attention;
	const places = worked ? placesBefore(placesOf(upgrade), worked) : placesOf(upgrade);
	const state = stateBlock({ from: upgrade.from, ...(read && { read }), places, ...(site && { site }), pending: findings.pending });
	const compose = (short) =>
		[title, mergeNote(run), asks, addedNote(run), findingsSection(findings.judged, { ...run, short }), botsSection(bots, run.duplicates), background, state]
			.map((part) => part.trimEnd())
			.filter(Boolean)
			.join('\n\n');
	const body = compose(false);
	return `${body.length < MAX_LENGTH ? body : compose(true)}\n`;
}

if (import.meta.main) {
	const tools = process.argv[2];
	const json = (name) => JSON.parse(readFileSync(join(tools, name), 'utf8'));
	const worked = existsSync(join(tools, 'unworked')) ? (json('state.json').places ?? {}) : null;
	process.stdout.write(bodyOf({ worked, text: json('report.json').text, read: readFileSync(join(tools, 'read'), 'utf8').trim(), upgrade: json('upgrade.json'), run: json('run.json'), findings: json('findings.json'), bots: json('bots.json'), site: json('site.json') }));
}
