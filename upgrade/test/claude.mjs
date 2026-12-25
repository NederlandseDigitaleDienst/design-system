#!/usr/bin/env node
/**
 * A stand-in for the agent in the tests of the action. It answers the
 * command that says what it can reach with $AGENT_REACH, or stops with $AGENT_ERROR as for a key that is refused, writes the drafts of $AGENT_DRAFTS, does
 * what $AGENT_SCRIPT says with $WORK in it, and logs what it was given.
 */

import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const args = process.argv.slice(2);
if (args[0] === '--version') {
	console.log('2.1.354 (Claude Code)');
	process.exit(0);
}
const settings = JSON.parse(readFileSync(args[args.indexOf('--settings') + 1], 'utf8'));
const work = args[args.indexOf('--add-dir') + 1];
if (args[args.indexOf('--print') + 1].includes('nldd-reach')) {
	if (process.env.AGENT_ERROR) {
		console.log(process.env.AGENT_ERROR);
		process.exit(1);
	}
	const word = /'(checked \S+)'/.exec(readFileSync(join(dirname(args[args.indexOf('--settings') + 1]), 'bin', 'nldd-reach'), 'utf8'))[1];
	writeFileSync(join(work, 'reach'), process.env.AGENT_REACH ?? `${word}\n`);
	process.exit(0);
}
mkdirSync(join(work, 'issues'), { recursive: true });
for (const [name, text] of Object.entries(JSON.parse(process.env.AGENT_DRAFTS || '{}'))) writeFileSync(join(work, 'issues', name), text);
appendFileSync(join(work, 'keuzes.md'), '- De kleur volgt het vlak.\n');
writeFileSync('gemaakt.txt', 'Van de agent.\n');
if (process.env.AGENT_SCRIPT) execFileSync('sh', ['-ec', process.env.AGENT_SCRIPT], { env: { ...process.env, WORK: work } });
writeFileSync(process.env.AGENT_LOG, JSON.stringify({ sandbox: [settings.sandbox.enabled, settings.sandbox.failIfUnavailable, !settings.sandbox.allowUnsandboxedCommands], domains: settings.sandbox.network.allowedDomains, scrub: process.env.CLAUDE_CODE_SUBPROCESS_ENV_SCRUB, git: process.env.GIT_CONFIG_GLOBAL, env: Object.keys(process.env), prompt: args[args.indexOf('--print') + 1] }));
