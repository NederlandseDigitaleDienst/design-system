/**
 * What of the package a team may read by path. The rest of dist, such as
 * dist/components and dist/utilities, follows the source and can move.
 */

import { upcoming } from './removed-tokens.js';

const PUBLIC = [/^dist\/(css|fonts|favicon|translations)\//, /^dist\/[^/]+$/, /^dist\/cdn\/autoloader\.js$/];

/** @param {string[]} files - every file of a package, from its root */
export const publicPaths = (files) => files.filter((file) => PUBLIC.some((pattern) => pattern.test(file)) && !/\.(map|d\.ts)$/.test(file));

/**
 * The public paths and exports that the last release had and this build does not, without those the
 * changelog of the coming release names in backticks: that one goes on purpose.
 * @param {{ files: string[], exports: object }} released
 * @param {{ files: string[], exports: object }} built
 */
export function missingPublicPaths(released, built, changelog) {
	const text = upcoming(changelog);
	const has = new Set([...built.files, ...Object.keys(built.exports)]);
	return [...publicPaths(released.files), ...Object.keys(released.exports)].filter((path) => !has.has(path) && !text.includes(`\`${path}\``));
}
