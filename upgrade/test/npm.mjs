#!/usr/bin/env node
/** A stand-in for `npm` in the tests of the action: the registry has this version, and a tool that is installed is the one of this repository. */

import { chmodSync, cpSync, mkdirSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';

const repository = join(import.meta.dirname, '..', '..');
const [command, ...args] = process.argv.slice(2);
if (command === 'view') console.log(args[1] === 'time' ? JSON.stringify({ [process.env.TEST_VERSION]: '2026-11-20T00:00:00Z' }) : process.env.TEST_VERSION);
if (command === 'install' && args[0] === '--prefix') {
	const modules = join(args[1], 'node_modules');
	const link = (name, target) => {
		mkdirSync(dirname(join(modules, name)), { recursive: true });
		symlinkSync(target, join(modules, name));
	};
	const wants = (name) => args.some((arg) => arg.startsWith(name));
	if (wants('@nldd/design-system@')) link('@nldd/design-system', repository);
	if (wants('yaml@')) link('yaml', join(repository, 'node_modules', 'yaml'));
	for (const [name, bin] of [['@anthropic-ai/claude-code@', 'claude'], ['playwright', 'playwright']]) {
		if (!wants(name)) continue;
		mkdirSync(join(modules, '.bin'), { recursive: true });
		cpSync(join(import.meta.dirname, `${bin}.mjs`), join(modules, '.bin', bin));
		chmodSync(join(modules, '.bin', bin), 0o755);
	}
}
