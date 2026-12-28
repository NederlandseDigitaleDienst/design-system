/** Renders findings. `text` is for people, `json` for agents and tools, `github` for CI. */

import { relative } from 'node:path';
import { relativePath } from './project.js';

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (text) => (useColor ? `\u001b[${code}m${text}\u001b[0m` : text);
const red = paint(31);
const yellow = paint(33);
const dim = paint(2);
const blue = paint(34);
const bold = paint(1);

function codeFrame(sourceLine, line, column, tag) {
	const gutter = String(line);
	const pointer = '^'.repeat(Math.max(1, tag.length + 1));
	const lead = sourceLine.slice(0, column - 1).replace(/[^\t]/g, ' ');
	return [
		`  ${dim(`${gutter} │`)} ${sourceLine}`,
		`  ${' '.repeat(gutter.length)} ${dim('│')} ${lead}${red(pointer)}`,
	].join('\n');
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** A hint is advice, so it gets one entry however often it applies. */
function hintSummary(results, root, explainRule) {
	const grouped = new Map();
	for (const { filename, findings } of results) {
		for (const { severity, rule, message, line } of findings) {
			if (severity !== 'hint') continue;
			const key = `${rule}\n${message}`;
			const entry = grouped.get(key) ?? { rule, message, places: [] };
			entry.places.push(`${relative(root, filename)}:${line}`);
			grouped.set(key, entry);
		}
	}
	const lines = [];
	for (const { rule, message, places } of grouped.values()) {
		const shown = places.slice(0, 2).join(', ');
		const more = places.length > 2 ? `, +${places.length - 2}` : '';
		lines.push(`  ${rule}  ${dim(`${places.length}× ${shown}${more}`)}`, `    ${message}`);
		const see = explainRule?.(rule)?.url;
		if (see) lines.push(dim(`    → ${see}`));
	}
	return lines;
}

/** `in 2 files`, and how many with our markup the linter could not read besides. */
const inFiles = (files, unread) => `in ${plural(files, 'file')}${unread ? ` (${unread} not read)` : ''}`;

/** Which pages of a running site are not in the counts, or not in full. */
const notRead = (failed) => (failed.length > 0 ? `, and ${plural(failed.length, 'page')} not read, or not completely` : '');

export function formatText(results, { root, files, unread, ms, skipped, loose, failed = [], explainRule }) {
	const lines = [];
	for (const { filename, source, findings } of results) {
		const sourceLines = source.split('\n');
		for (const finding of findings.filter(({ severity }) => severity !== 'hint')) {
			const { line, column, severity, rule, message, tag } = finding;
			const location = `${relative(root, filename)}:${line}:${column}`;
			const label = severity === 'error' ? red('error') : yellow('warn');
			lines.push(`${bold(location)}  ${label}  ${rule}`, `  ${message}`);
			if (tag) lines.push(codeFrame(sourceLines[line - 1] ?? '', line, column, tag));
			// On a running page the line is in what the browser built. This says where it came from.
			if (finding.renderedBy) lines.push(dim(`  rendered by ${finding.renderedBy}`));
			lines.push(dim(`  → nldd explain ${rule}`), '');
		}
	}
	const all = results.flatMap((result) => result.findings);
	const advice = hintSummary(results, root, explainRule);
	if (advice.length > 0) lines.push(blue('Hints'), ...advice, '');
	const count = (level) => all.filter((finding) => finding.severity === level).length;
	const errors = count('error');
	const warnings = count('warn');
	const hints = count('hint') ? `, ${plural(count('hint'), 'hint')}` : '';
	const known = (skipped ? dim(` (${skipped} in baseline)`) : '') + (loose ? dim(` (${loose} accepted no longer found: run --tighten-baseline)`) : '');
	const summary = `${plural(errors, 'error')}, ${plural(warnings, 'warning')}${hints} ${inFiles(files, unread)} (${ms} ms)`;
	const fixable = all.filter(({ fix }) => fix).length;
	const canFix = fixable ? `, ${fixable} fixable with --fix` : '';
	lines.push(`${errors + warnings + failed.length ? red('✖') : '✔'} ${summary}${known}${canFix}${notRead(failed)}`);
	return lines.join('\n');
}

/** A count per rule, most first: where to start when a project has hundreds. */
export function formatStatistics(results, { files, unread, ms, skipped, failed = [] }) {
	const counts = new Map();
	for (const { rule, severity, fix } of results.flatMap(({ findings }) => findings)) {
		const entry = counts.get(rule) ?? { rule, severity, count: 0 };
		entry.count += 1;
		entry.fixable ||= Boolean(fix);
		counts.set(rule, entry);
	}
	const rows = [...counts.values()].sort((a, b) => b.count - a.count || a.rule.localeCompare(b.rule));
	const width = String(rows[0]?.count ?? 0).length;
	const total = rows.reduce((sum, { count }) => sum + count, 0);
	return [
		...rows.map(({ count, severity, rule, fixable }) => `${String(count).padStart(width)}  ${severity.padEnd(5)}  ${rule}${fixable ? '  [--fix]' : ''}`),
		...(rows.length > 0 ? [''] : []),
		`${plural(total, 'finding')} ${inFiles(files, unread)} (${ms} ms)${skipped ? ` (${skipped} in baseline)` : ''}${notRead(failed)}`,
	].join('\n');
}

/** Everything an agent needs to fix a finding without opening the docs. */
export function formatJson(results, { root, explainRule, skipped = 0, loose = 0, failed = [] }) {
	const findings = results.flatMap(({ filename, findings: list }) =>
		list.map((finding) => {
			const detail = explainRule(finding.rule);
			return {
				file: relativePath(root, filename),
				line: finding.line,
				column: finding.column,
				severity: finding.severity,
				rule: finding.rule,
				message: finding.message,
				see: detail?.see,
				url: detail?.url,
				fixable: Boolean(finding.fix),
				example: detail?.examples?.passed?.[0],
				...(finding.renderedBy ? { renderedBy: finding.renderedBy } : {}),
			};
		}),
	);
	return JSON.stringify({ findings, baseline: { accepted: skipped, noLongerFound: loose }, ...(failed.length > 0 && { notRead: failed }) }, null, 2);
}

function escapeGithub(text) {
	return text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
}

const escapeProperty = (text) => escapeGithub(text).replace(/:/g, '%3A').replace(/,/g, '%2C');

export function formatGithub(results, { root, loose = 0, failed = [] }) {
	const lines = [];
	for (const { url, error } of failed) lines.push(`::error title=not read::${escapeGithub(`${url}: ${error}`)}`);
	if (loose) lines.push(`::notice title=baseline::${loose} accepted findings are no longer found: run nldd lint --tighten-baseline.`);
	for (const { filename, findings } of results) {
		for (const { severity, line, column, rule, message } of findings) {
			const level = { error: 'error', warn: 'warning', hint: 'notice' }[severity];
			const file = relativePath(root, filename);
			lines.push(`::${level} file=${escapeProperty(file)},line=${line},col=${column},title=${rule}::${escapeGithub(message)}`);
		}
	}
	return lines.join('\n');
}
