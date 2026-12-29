/** GitHub, through the `gh` of the runner: the calls of the action and of the job after the fleet. */

import { spawnSync } from 'node:child_process';

export const DESIGN = 'NederlandseDigitaleDienst/design-system';

export function gh(args, { input, token = process.env.GH_TOKEN } = {}) {
	const result = spawnSync('gh', args, { input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GH_TOKEN: token } });
	if (result.status !== 0) throw new Error(`gh ${args.slice(0, 3).join(' ')}: ${String(result.stderr || result.error).trim()}`);
	return result.stdout;
}

/** A GraphQL query; its variables are strings. */
export const graphql = (query, variables = {}, extra = []) => JSON.parse(gh(['api', 'graphql', ...extra, '-f', `query=${query}`, ...Object.entries(variables).flatMap(([name, value]) => ['-f', `${name}=${value}`])]));
