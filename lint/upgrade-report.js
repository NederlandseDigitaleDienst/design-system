/**
 * What `nldd upgrade` did and what is left, as Markdown: the text of a pull
 * request, and the worklist for whoever finishes it. In Dutch, as the teams
 * that get the pull request write theirs. A rule's message stays as the linter
 * gives it.
 */

import { code } from './code.js';
import { choicesIn, countPlaces } from './places.js';

const SITE = 'https://design.digitaledienst.overheid.nl';

/** More places than this under one rule and the list is cut: the count says the rest, and `nldd lint` lists them all. */
const MAX_PLACES = 12;

/** The heading everything folded is under. The action puts its own sections above it. */
const BACKGROUND = '## Achtergrond';

const plural = (count, one, more) => `${count} ${count === 1 ? one : more}`;

const KINDS = { manifest: 'afhankelijkheid', record: 'vastgelegde versie', reference: 'verwijzing' };

/** Why a pin stayed as it was. */
const WHY_LEFT = {
	range: 'want dit laat de nieuwe versie al toe',
	'old-range': 'want dit is geen versie die zeker de nieuwe toelaat. Zet hier zelf de nieuwe versie neer',
	later: 'want hij kwam hier na de upgrade bij, of iemand zette hem terug. Draai `nldd upgrade` nog een keer',
	ambiguous: 'want het bestand noemt meer dan één versie of hash, en welke bij het pakket hoort is gokken',
	'record-stays': 'want de vastgelegde versie in hetzelfde bestand blijft staan, en een adres van de nieuwe versie ernaast zou daarmee in tegenspraak zijn',
	'file-hash': 'want ernaast staat een hash van wat er geladen wordt. Zet de versie en die hash samen om',
	'not-utf8': 'want het bestand is geen UTF-8, en opnieuw schrijven zou andere tekens erin beschadigen',
	built: 'want dit bestand komt uit een build. Bouw opnieuw met de nieuwe versie',
	'other-hash': 'want de hash ernaast is niet die van het pakket in het register. Zet de versie en die hash samen om',
};

/** What stayed at the old version, and has to be looked at. */
function versionSection({ notRaised, lockfiles }) {
	const stale = lockfiles.filter(({ ok }) => !ok);
	if (stale.length === 0 && notRaised.length === 0) return [];
	return [
		'## De versie',
		'',
		...stale.map(({ file, command, error, skipped, locked, notInstalled }) => {
			const what = notInstalled ? '**kon niet geïnstalleerd worden**' : locked ? `**staat nog op ${locked.join(' en ')}**, want de afhankelijkheid laat die ook toe` : '**niet bijgewerkt**';
			return `- ${code(file)}: ${what}. Draai ${code(command)}${error && !skipped ? `. De fout: ${code(error)}` : ''}`;
		}),
		...notRaised.map(({ file, line, text, reason }) => `- ${code(`${file}:${line}`)}: ${code(text)} is niet aangepast, ${WHY_LEFT[reason]}`),
	];
}

/** Text that is there for who wants it, behind its title. */
const folded = (title, lines) => ['<details>', `<summary>${title}</summary>`, '', ...lines, '', '</details>'];

/** What needs no one: the versions that went up, the fixes, and per rule what was worked after them. */
function doneBlock({ to, pinned, lockfiles, fixed, earlier, work, undecided }) {
	const lines = [
		...pinned.map(({ file, kind, from, line }) => `- ${code(`${file}:${line}`)}: ${KINDS[kind]}, van ${from} naar ${to}`),
		...lockfiles.filter(({ ok }) => ok).map(({ file, command }) => `- ${code(file)}: bijgewerkt met ${code(command)}`),
	];
	if (fixed.total > 0) {
		lines.push(`- ${plural(fixed.total, 'plek', 'plekken')} in ${plural(fixed.files, 'bestand', 'bestanden')} aangepast met \`nldd lint --fix\`:`);
		for (const [rule, count] of Object.entries(fixed.byRule).sort((a, b) => b[1] - a[1])) lines.push(`  - \`${rule}\`: ${count}`);
	}
	if (fixed.references > 0) lines.push(`- ${plural(fixed.references, 'import, klasse of selector', 'imports, klassen en selectors')} van een hernoemde tag aangepast`);
	if (fixed.inFiles?.length > 0) lines.push('- De aangepaste bestanden:', ...fixed.inFiles.map(({ file, rules, references }) => `  - ${code(file)}: ${[...rules, ...(references ? ['de naam van een hernoemde tag'] : [])].join(', ')}`));
	if (earlier) {
		const now = new Map(work.map(({ rule, places }) => [rule, places.length]));
		const worked = [
			...earlier.work.map(({ rule, places }) => `  - \`${rule}\`: van ${places} naar ${now.get(rule) ?? 0}`),
			...work.filter(({ rule }) => !earlier.work.some((entry) => entry.rule === rule)).map(({ rule, places }) => `  - \`${rule}\`: nieuw, ${places.length}`),
			...(earlier.undecided > 0 ? [`  - Niet te beslissen in de bron: van ${earlier.undecided} naar ${countPlaces(undecided)}`] : []),
		];
		const isWorked = countPlaces(undecided) !== earlier.undecided || work.length !== earlier.work.length || earlier.work.some(({ rule, places }) => now.get(rule) !== places);
		if (isWorked) lines.push('- Daarna is de lijst afgewerkt:', ...worked);
	}
	return lines.length > 0 ? folded('Wat al gedaan is', lines) : [];
}

/** A place says what stands there: the element, or the message where a rule words one per place, as for an event or a token. */
const placeLine = ({ file, line, tag, message }) => `- [ ] ${code(`${file}:${line}`)}${message ? ` ${message}` : tag ? ` ${code(`<${tag}>`)}` : ''}`;

/** `all` lists every place: for what no command can list again. */
const placeLines = ({ rule, places }, all = false) => [
	...places.slice(0, all ? places.length : MAX_PLACES).map(placeLine),
	...(!all && places.length > MAX_PLACES ? [`- [ ] en nog ${places.length - MAX_PLACES}: \`npx nldd lint --select ${rule}\``] : []),
];

function workSection({ work, unread, fixed }) {
	const { stillNamed } = fixed;
	if (work.length + unread.length + stillNamed.length === 0) return [];
	const lines = ['## Nog te doen'];
	if (work.length > 0) lines.push('', 'Hier moet iemand kiezen: iets bestaat niet meer, of een regel is nieuw sinds de versie waar de app vandaan komt.');
	for (const entry of work) {
		lines.push('', `### \`${entry.rule}\` (${entry.places.length}${entry.severity === 'error' ? ', fout' : ''})`, '', ...(entry.message ? [entry.message, ''] : []), ...placeLines(entry));
	}
	if (unread.length > 0) {
		lines.push('', '### Niet gelezen', '', 'In deze bestanden staan componenten op een manier die de linter niet kan lezen. Loop ze zelf na.', '');
		for (const file of unread) lines.push(`- [ ] ${code(file)}`);
	}
	if (stillNamed.length > 0) lines.push('', '### Noemt nog een oude naam', '', ...stillNamed.map((place) => `- [ ] ${code(place)}`));
	return lines;
}

/**
 * The notes of whoever worked the list, as they fit under the heading the report gives
 * them: without a title of their own, and with their headings a level below it.
 */
function notesUnder(notes) {
	const lines = notes.trim().split('\n');
	if (/^# /.test(lines[0])) lines.shift();
	const levels = lines.flatMap((line) => (/^#{1,6} /.test(line) ? [line.indexOf(' ')] : []));
	const deeper = '#'.repeat(Math.max(0, 3 - Math.min(...levels, 3)));
	return lines.map((line) => (/^#{1,6} /.test(line) ? deeper + line : line)).join('\n').trim();
}

/**
 * The workarounds this release solved the issue of: those that may go, and those that whoever worked the list left
 * and says why. That one is known by a choice that names both the issue and the file: a report that says
 * a workaround may go, above a reason to keep it, contradicts itself.
 */
function solvedWorkarounds({ workarounds = [], notes = '' }) {
	const choices = notes.split(/^(?=[-*] )/m);
	const isExplained = ({ file, issue }) => choices.some((choice) => new RegExp(`(?:#|/issues/)${issue}(?!\\d)`).test(choice) && choice.includes(file.split('/').pop()));
	const solved = workarounds.filter(({ status }) => status === 'solved');
	return { solved: solved.filter((place) => !isExplained(place)), kept: solved.filter(isExplained) };
}

const issueLink = (issue) => `[#${issue}](https://github.com/NederlandseDigitaleDienst/design-system/issues/${issue})`;

/** Workarounds that link an issue of the design system: those this release solved may go. */
function workaroundSection(result) {
	const { workarounds = [], to } = result;
	if (workarounds.length === 0) return [];
	const { solved, kept } = solvedWorkarounds(result);
	const unknown = workarounds.filter(({ status }) => status === 'unknown');
	const lines = ['## Workarounds', '', `${plural(workarounds.length, 'plek verwijst', 'plekken verwijzen')} naar een issue van het designsysteem.`];
	if (solved.length > 0) {
		lines.push(`${plural(solved.length, 'issue is', 'issues zijn')} opgelost in ${to} of eerder, dus de workaround daar kan weg: gebruik het component zoals het nu is, en kijk na of de oplossing dekt wat de workaround deed.`, '');
		for (const { file, line, issue } of solved) lines.push(`- [ ] ${code(`${file}:${line}`)}: ${issueLink(issue)} is opgelost`);
	}
	if (kept.length > 0) lines.push('', `Van ${plural(kept.length, 'plek', 'plekken')} is het issue opgelost en staat de workaround er nog. Waarom, staat onder "Keuzes": ${kept.map(({ file, line, issue }) => `${code(`${file}:${line}`)} (${issueLink(issue)})`).join(', ')}.`);
	if (unknown.length > 0) lines.push('', `Van ${plural(unknown.length, 'plek', 'plekken')} kon de stand van het issue niet worden opgevraagd. Kijk zelf of het is opgelost: ${[...new Set(unknown.map(({ issue }) => issue))].map(issueLink).join(', ')}.`);
	return lines;
}

/** The first sentence of an entry: its bold lead, or its first line. */
const leadOf = (text) => text.split('\n')[0].replace(/^\*\*(.+?)\*\*.*$/, '$1').replace(/[.,:]$/, '');

/** The breaking changes that can touch the app, per version. A component the text names is not named again. */
function breakingBlock({ breaking, from, to }) {
	const { total, touching } = breaking;
	if (!from || touching.length === 0) return [];
	const lines = [`Van de ${total} tussen ${from} en ${to}. Niet elke wijziging heeft een lintregel.`];
	let last;
	for (const { version, text, uses, open } of touching) {
		if (version !== last) lines.push('', `**[${version}](${SITE}/changelog/${version}/)**`, '');
		last = version;
		const lead = leadOf(text);
		const others = uses.filter((tag) => !lead.includes(`\`${tag}\``)).slice(0, 3);
		lines.push(`- ${open ? '[ ] ' : ''}${lead}${others.length > 0 && !uses.some((tag) => lead.includes(`\`${tag}\``)) ? ` (${others.map((tag) => `\`${tag}\``).join(', ')})` : ''}`);
	}
	return folded(`Brekende wijzigingen die jullie kunnen raken (${touching.length})`, lines);
}

/** Where a binding or another file decides: no finding, and still a place the upgrade can break. */
function undecidedSection({ undecided, types }) {
	if (undecided.length === 0) return [];
	// With the project's TypeScript installed, a string in JSX is read as text and most of these are decided.
	const untyped = types?.without > 0 ? ['', `De typen van het project zijn niet gelezen, want TypeScript staat niet in \`node_modules\`. Met \`nldd upgrade --install full\` leest de linter ze wel, en blijft hier minder over.`] : [];
	return [
		'## Niet te beslissen in de bron',
		'',
		`${plural(countPlaces(undecided), 'plek', 'plekken')} waar de inhoud van een element uit een variabele of uit een onderdeel van de app komt. Of de regel daar geldt, staat niet in dit bestand, dus de linter meldt het niet als fout. Loop het na, of lees de draaiende app met \`--url\`.`,
		...untyped,
		...undecided.flatMap((entry) => ['', '<details>', `<summary><code>${entry.rule}</code> (${entry.places.length})</summary>`, '', entry.message, '', ...placeLines(entry, true), '', '</details>']),
	];
}

/** Findings of rules the project had before this upgrade: named, and not part of the work. */
function standingBlock({ standing, from }) {
	if (standing.length === 0) return [];
	return folded(`Stond er al (${countPlaces(standing)})`, [`Waarschuwingen van regels die er in ${from ?? 'deze versie'} ook waren. Ze horen niet bij deze upgrade.`, '', ...standing.map(({ rule, places }) => `- \`${rule}\`: ${places.length}`)]);
}

/** What the reader can do without: folded, under one heading at the end, so the text above it is what asks for attention. */
function backgroundSection(result) {
	const blocks = [breakingBlock(result), doneBlock(result), standingBlock(result)].filter((lines) => lines.length > 0);
	return blocks.length > 0 ? [BACKGROUND, ...blocks.flatMap((lines) => ['', ...lines])] : [];
}

/** The components of the app that rendered the most places of a rule: where one change fixes many. */
function byComponent(places) {
	const counts = new Map();
	for (const { renderedBy } of places) if (renderedBy) counts.set(renderedBy, (counts.get(renderedBy) ?? 0) + 1);
	return [...counts].sort((a, b) => b[1] - a[1]);
}

function renderedSection({ rendered }) {
	if (!rendered) return [];
	const lines = ['## Op de draaiende pagina', '', `${plural(rendered.pages, 'pagina', "pagina's")} gelezen zoals de browser ze bouwt. Hier staat ook wat een expressie of een variabele invult, en dat laat de bron niet zien.`];
	for (const { url, error } of rendered.failed) lines.push('', `Niet of niet helemaal gelezen: ${code(url)}${error ? ` (${code(error)})` : ''}`);
	for (const { url, end } of rendered.landed ?? []) lines.push('', `${code(url)} leidde naar ${code(end)}, en die pagina is gelezen. Is dat een inlog, geef dan een sessie mee met \`--storage-state\`; is het de pagina zelf, geef dan dat adres.`);
	for (const url of rendered.bare ?? []) lines.push('', `Zonder component van het designsysteem, dus niet beoordeeld: ${code(url)}`);
	if (rendered.left > 0) lines.push('', `Nog ${plural(rendered.left, 'pagina is', "pagina's zijn")} gevonden en niet geopend. Met \`--max\` opent de opdracht er meer.`);
	if (rendered.work.length === 0 && rendered.pages > 0) lines.push('', notOpened({ rendered }) > 0 ? 'Op wat wel gelezen is, vraagt niets om een keuze.' : 'Niets wat om een keuze vraagt.');
	for (const { rule, severity, message, places } of rendered.work) {
		lines.push('', `### \`${rule}\` (${places.length}${severity === 'error' ? ', fout' : ''})`, '', ...(message ? [message, ''] : []));
		const components = byComponent(places);
		for (const [name, count] of components.slice(0, MAX_PLACES)) lines.push(`- [ ] ${code(name)}: ${count}`);
		if (components.length === 0) lines.push(...places.slice(0, MAX_PLACES).map(placeLine));
	}
	if (rendered.standing.length > 0) lines.push('', `Daarnaast ${plural(countPlaces(rendered.standing), 'waarschuwing', 'waarschuwingen')} van regels die er al waren. Die horen niet bij deze upgrade.`);
	return lines;
}

const standsOf = (count) => (count === 1 ? 'Die staat' : 'Ze staan');

const staleOf = ({ lockfiles }) => lockfiles.filter(({ ok, notInstalled }) => !ok && !notInstalled).length;

/** The installs that failed where the lockfile was right already: the types of the project were not read. */
const notInstalledOf = ({ lockfiles }) => lockfiles.filter(({ notInstalled }) => notInstalled).length;

/** The pages of the running app no one read: also where another one came in its place, such as that of a login, or one came without a component. */
const notOpened = ({ rendered }) => (rendered ? rendered.failed.length + (rendered.left ?? 0) + (rendered.landed?.length ?? 0) + (rendered.bare?.length ?? 0) : 0);

/** The versions someone still has to raise. A range that allows the new version, such as `workspace:*`, is done. */
const heldBack = ({ notRaised }) => notRaised.filter(({ reason }) => reason !== 'range').length;

/** The breaking changes no rule finds and no one went through yet. */
const unreadChanges = ({ breaking }) => breaking.touching.filter(({ open }) => open).length;

/**
 * That this can be merged as it is, or nothing. Only where everything was read: without the version the
 * project came from, no one knows which breaking changes it passed, and without one it has now, whether it is there.
 */
function readyLine(result) {
	const { source, rendered } = choicesIn(result);
	const left = source + rendered + countPlaces(result.undecided) + staleOf(result) + notInstalledOf(result) + notOpened(result) + heldBack(result) + result.fixed.stillNamed.length + unreadChanges(result);
	const isThere = !result.isGone && (result.pinned.length > 0 || result.was !== 'unknown');
	return left === 0 && result.from && isThere ? `- **Klaar om te mergen** als jullie checks slagen. De linter van ${result.to} vindt niets meer dat bij deze upgrade hoort.` : undefined;
}

/**
 * What the reader has to do, before anything about how the upgrade went: whether this can be
 * merged as it is, and where a choice waits. The sections below say the rest.
 */
function summaryLines(result) {
	const { undecided, breaking, fixed } = result;
	const choices = choicesIn(result);
	const open = countPlaces(undecided);
	const lines = [];
	const stale = staleOf(result);
	const unread = unreadChanges(result);
	const ready = readyLine(result);
	if (ready) lines.push(ready);
	const unknown = 'Welke brekende wijzigingen het onderweg tegenkwam, staat hier dus niet. Met `--from <oude versie>` staan ze er wel.';
	if (!result.from && result.was === 'current') lines.push(`- **Het project stond al op ${result.to}.** ${unknown}`);
	else if (!result.from && result.was === 'newer') lines.push(`- **Het project staat op een nieuwere versie dan ${result.to}.** Draai de opdracht van die versie.`);
	else if (result.was === 'unknown' && result.pinned.length === 0 && (!result.from || stale + heldBack(result) === 0)) lines.push(`- **Welke versie het project heeft, is niet gevonden.** Kijk zelf na of het ${result.to} is.${result.from ? '' : ` ${unknown}`}`);
	if (result.isGone) lines.push(`- **Geen \`package.json\` noemt \`${result.package}\` nog.** Na de upgrade stond het er wel. Kijk na of dat klopt.`);
	if (stale > 0) lines.push(`- **${plural(stale, 'lockfile is', 'lockfiles zijn')} niet bijgewerkt.** Zie "De versie".`);
	if (notInstalledOf(result) > 0) lines.push('- **De afhankelijkheden konden niet geïnstalleerd worden.** De linter las de typen van het project dus niet, en kan een plek missen. Zie "De versie".');
	const held = heldBack(result);
	if (held > 0) lines.push(`- **${plural(held, 'versie is', 'versies zijn')} niet opgehoogd.** Dat moet met de hand${result.fixed.total > 0 ? `, en voor het mergen: de aangepaste markup is voor ${result.to}, en werkt niet waar nog een oudere versie laadt` : ''}. Zie "De versie".`);
	if (choices.source > 0) lines.push(`- **${plural(choices.source, 'plek vraagt', 'plekken vragen')} om een keuze.** ${standsOf(choices.source)} onder "Nog te doen".`);
	if (choices.rendered > 0) lines.push(`- **${plural(choices.rendered, 'plek vraagt', 'plekken vragen')} om een keuze in de draaiende app.** ${standsOf(choices.rendered)} onder "Op de draaiende pagina".`);
	const closed = notOpened(result);
	if (closed > 0) lines.push(`- **${plural(closed, 'pagina is', "pagina's zijn")} niet gelezen in de draaiende app.** Zie "Op de draaiende pagina".`);
	if (open > 0) lines.push(`- **${plural(open, 'plek', 'plekken')} kan de linter niet beslissen in de bron.** Kijk dat na in de draaiende app.`);
	const solved = solvedWorkarounds(result).solved.length;
	if (solved > 0) lines.push(`- **${plural(solved, 'workaround kan', 'workarounds kunnen')} weg:** het issue waar ${solved === 1 ? 'hij' : 'ze'} op wachtte${solved === 1 ? '' : 'n'}, is opgelost.`);
	if (fixed.stillNamed.length > 0) lines.push(`- **${plural(fixed.stillNamed.length, 'plek noemt', 'plekken noemen')} nog een oude naam.** ${standsOf(fixed.stillNamed.length)} onder "Nog te doen".`);
	if (unread > 0) lines.push(`- **${plural(unread, 'brekende wijziging', 'brekende wijzigingen')} kan de linter niet vinden.** Zoek ${unread === 1 ? 'hem' : 'ze'} na, ook in scripts en stijlen. ${unread === 1 ? 'Hij staat' : 'Ze staan'} met een vakje onder "Achtergrond": vink ${unread === 1 ? 'hem' : 'ze'} daar af.`);
	else if (breaking.touching.length > 0) lines.push(`- ${plural(breaking.touching.length, 'brekende wijziging kan', 'brekende wijzigingen kunnen')} jullie raken. ${breaking.touching.length === 1 ? 'Hij staat' : 'Ze staan'} onder "Achtergrond".`);
	return lines;
}

/**
 * @param {object} result - from upgradeProject()
 * @returns {string} Markdown
 */
export function formatReport(result) {
	const title = result.from ? `# Designsysteem van ${result.from} naar ${result.to}` : `# Designsysteem naar ${result.to}`;
	const notes = result.notes?.trim() ? ['## Keuzes', '', notesUnder(result.notes)] : [];
	const sections = [workSection(result), versionSection(result), workaroundSection(result), notes, undecidedSection(result), renderedSection(result), backgroundSection(result)];
	return `${[[title], summaryLines(result), ...sections].filter((lines) => lines.length > 0).map((lines) => lines.join('\n')).join('\n\n')}\n`;
}

/**
 * GitHub takes 65,536 characters as the text of a pull request or of a comment. The action adds
 * its own sections and its state to the first part, so a part leaves room for those.
 */
export const PART_LIMIT = 45000;

/** The pieces a text falls into at a heading of this depth, each starting with its heading. */
const piecesAt = (text, depth) => text.split(new RegExp(`\\n(?=${'#'.repeat(depth)} )`));

/**
 * The report as texts that each fit where it goes: a pull request, and a comment
 * under it per part that follows. Cut at a section, inside a section too long
 * for one part at a rule, and inside that at a line. Nothing is left out.
 * @returns {string[]} one part, or more, each ending in a newline
 */
export function splitReport(text, limit = PART_LIMIT) {
	if (text.length <= limit) return [text];
	const title = text.split('\n')[0];
	// Room for the line that says another part follows, and for the title of that part.
	const room = limit - title.length - 200;
	const atoms = (piece, depth) => {
		if (piece.length <= room) return [piece];
		if (depth <= 3) return piecesAt(piece, depth).flatMap((part) => atoms(part, depth + 1));
		const lines = [];
		for (const line of piece.split('\n')) {
			if (lines.length > 0 && lines.at(-1).length + line.length + 1 <= room) lines[lines.length - 1] += `\n${line}`;
			else lines.push(line.slice(0, room));
		}
		return lines;
	};
	const parts = [];
	for (const atom of atoms(text.trimEnd(), 2)) {
		if (parts.length > 0 && parts.at(-1).length + atom.length + 1 <= room) parts[parts.length - 1] += `\n${atom}`;
		else parts.push(atom);
	}
	return parts.map((part, index) => {
		const head = index === 0 ? '' : `${title} (deel ${index + 1} van ${parts.length})\n\n`;
		const tail = index < parts.length - 1 ? `\n\nHet verslag gaat verder in ${index === 0 ? 'de reacties hieronder' : 'de volgende reactie'}.` : '';
		return `${head}${part.trimEnd()}${tail}\n`;
	});
}

/**
 * The first part of the report in pieces, for whoever puts sections of its own between them: the title,
 * the line that says it is ready (or null), what asks for attention, and the background. The action
 * reads these and never searches the text, so a sentence here can change.
 * @param {string} part - the first of splitReport()
 */
export function piecesOf(result, part) {
	const ready = readyLine(result) ?? null;
	const [title, ...rest] = part.trimEnd().split('\n');
	const text = rest.join('\n').trim();
	const at = text.startsWith(`${BACKGROUND}\n`) ? 0 : text.indexOf(`\n${BACKGROUND}\n`);
	const attention = at < 0 ? text : text.slice(0, at);
	return { title, ready, attention: (ready ? attention.replace(ready, '') : attention).trim(), background: at < 0 ? '' : text.slice(at).trim() };
}

/** One line for the terminal, when the report goes to a file. */
export function formatSummary(result) {
	const { source, rendered } = choicesIn(result);
	const version = result.pinned.length > 0 ? `${result.from} -> ${result.to} in ${plural(result.pinned.length, 'place', 'places')}` : { current: `already at ${result.to}`, newer: `at a newer version than ${result.to}` }[result.was] ?? (result.from ? `stays at ${result.from}, not raised to ${result.to}` : `no version of ${result.package} found`);
	return `${version}; fixed ${result.fixed.total} in ${plural(result.fixed.files, 'file', 'files')}; ${plural(source + rendered, 'place', 'places')} left to do.`;
}
