/**
 * What of the package a team may read by path. The rest of dist, such as
 * dist/components and dist/utilities, follows the source and can move. Every
 * file straight in dist counts, so one that is added there has to stay.
 */

import { breakingSince } from './breaking-changes.js';

const PUBLIC = [/^dist\/(css|fonts|favicon|translations)\//, /^dist\/[^/]+$/, /^dist\/cdn\/autoloader\.js$/, /^custom-elements\.json$/];

/** What `npm --json` says of one package: itself, or in an array or an object, by the version of npm. */
export function onlyOne(output, key) {
	const found = [output, ...Object.values(output)].find((value) => value && typeof value === 'object' && key in value);
	if (!found) throw new Error(`npm gave no \`${key}\` in its answer.`);
	return found;
}

/** @param {{ files: string[], exports: object }} pkg - every file from its root, and the exports of its package.json */
const publicPaths = ({ files, exports }) => [
	...files.filter((file) => PUBLIC.some((pattern) => pattern.test(file)) && !/\.(map|d\.ts)$/.test(file)),
	...Object.keys(exports).map((key) => `@nldd/design-system${key.slice(1)}`),
];

/**
 * The public paths and imports that a release had and this build does not. One that a breaking
 * change since then names in backticks goes on purpose.
 * @param {{ version: string, files: string[], exports: object }} released
 * @param {{ files: string[], exports: object }} built
 */
export function missingPublicPaths(released, built, changelog) {
	const announced = breakingSince(changelog, released.version).join('\n');
	const has = new Set(publicPaths(built));
	return publicPaths(released).filter((path) => !has.has(path) && !announced.includes(`\`${path}\``));
}
