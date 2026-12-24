/**
 * The release before a version, from the list npm gives: the highest one below it. A patch on an older
 * minor can come after a newer one, so the order of the list says nothing.
 *
 * Usage: npm view @nldd/design-system versions --json | node scripts/lib/previous-release.js <version>
 */

import { readFileSync } from 'node:fs';

const RELEASE = /^\d+\.\d+\.\d+$/;

const compare = (a, b) => {
	const [x, y] = [a, b].map((version) => version.split('.').map(Number));
	return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

export function previousRelease(versions, version) {
	if (!RELEASE.test(version)) throw new Error(`${version} is no release.`);
	return versions
		.filter((one) => RELEASE.test(one) && compare(one, version) < 0)
		.sort(compare)
		.at(-1);
}

if (import.meta.main) console.log(previousRelease([JSON.parse(readFileSync(0, 'utf8'))].flat(), process.argv[2] ?? '') ?? '');
