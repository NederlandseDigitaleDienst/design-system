#!/usr/bin/env node
/** A stand-in for `npm` in the tests of the action: the registry has this version, and a tool that is installed is the one of this repository. */

import { chmodSync, cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const repository = join(import.meta.dirname, '..', '..');
/** The package that is installed: that of this repository, unless a test has another. */
const design = process.env.TEST_PACKAGE ?? repository;
const [command, ...args] = process.argv.slice(2);
if (command === 'view') console.log(args[1] === 'time' ? JSON.stringify({ [process.env.TEST_VERSION]: process.env.TEST_RELEASED }) : process.env.TEST_VERSION);
/** A directory with a link in its node_modules. */
const link = (prefix, name, target) => {
	mkdirSync(dirname(join(prefix, 'node_modules', name)), { recursive: true });
	symlinkSync(target, join(prefix, 'node_modules', name));
};
if (command === 'install' && args.some((arg) => arg.startsWith('@nldd/design-system@'))) link(args[1], '@nldd/design-system', design);
// The tools of the action, as its lockfile says; without the agent there is no program of Claude Code.
if (command === 'ci') {
	const wanted = JSON.parse(readFileSync(join(args[1], 'package.json'), 'utf8')).dependencies;
	const programs = { '@anthropic-ai/claude-code': 'claude', playwright: 'playwright' };
	const bin = join(args[1], 'node_modules', '.bin');
	mkdirSync(bin, { recursive: true });
	link(args[1], 'yaml', join(repository, 'node_modules', 'yaml'));
	for (const [name, program] of Object.entries(programs)) {
		if (!wanted[name]) throw new Error(`${name} is not in the tools of the action`);
		mkdirSync(join(args[1], 'node_modules', name), { recursive: true });
		if (program === 'claude') writeFileSync(join(args[1], 'node_modules', name, 'install.cjs'), '');
		if (program === 'claude' && args.includes('--omit=optional')) continue;
		cpSync(join(import.meta.dirname, `${program}.mjs`), join(bin, program));
		chmodSync(join(bin, program), 0o755);
	}
}
