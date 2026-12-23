#!/usr/bin/env node
/**
 * A stand-in for the agent in the tests of the action. It starts the session hook the way Claude
 * Code does, without the key in a sandbox, writes the drafts of $AGENT_DRAFTS, and logs what it was given.
 */

import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
if (args[0] === '--version') {
	console.log('2.1.330 (Claude Code)');
	process.exit(0);
}
const settings = JSON.parse(readFileSync(args[args.indexOf('--settings') + 1], 'utf8'));
const work = args[args.indexOf('--add-dir') + 1];
const env = { ...process.env };
if (env.CLAUDE_CODE_SUBPROCESS_ENV_SCRUB === '1') delete env.CLAUDE_CODE_OAUTH_TOKEN;
spawnSync(settings.hooks.SessionStart[0].hooks[0].command, { env, shell: true });
mkdirSync(join(work, 'issues'), { recursive: true });
for (const [name, text] of Object.entries(JSON.parse(process.env.AGENT_DRAFTS || '{}'))) writeFileSync(join(work, 'issues', name), text);
appendFileSync(join(work, 'keuzes.md'), '- De kleur volgt het vlak.\n');
writeFileSync('gemaakt.txt', 'Van de agent.\n');
writeFileSync(process.env.AGENT_LOG, JSON.stringify({ sandbox: settings.sandbox.enabled, scrub: process.env.CLAUDE_CODE_SUBPROCESS_ENV_SCRUB, env: Object.keys(process.env) }));
