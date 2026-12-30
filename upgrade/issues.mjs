/**
 * What GitHub says about the issues of the design system that the project cites next to a workaround, as JSON
 * by number for `nldd upgrade --issues`. It reads the commits and not the files, so no link in a checkout is followed.
 *
 *   node issues.mjs <checkout> <commit>...
 */

import { spawnSync } from 'node:child_process';
import { WORKAROUND_EXTENSIONS, answerOf, workaroundsIn } from '../lint/workarounds.js';
import { DESIGN, gh } from './github.mjs';

/** Each is a question to GitHub. A project cites a handful; one with more holds a copy of a changelog. */
const MOST = 100;

const [checkout, ...commits] = process.argv.slice(2);
// Only the lines that may cite one. Git exits with 1 where there are none.
const search = ['grep', '--no-color', '-h', '-I', '-i', '-E', '-e', 'design-system(#|/issues/)[0-9]', '-e', 'NLDD #[0-9]', ...commits, '--', ...WORKAROUND_EXTENSIONS.map((extension) => `*${extension}`)];
const found = spawnSync('git', ['-C', checkout, ...search], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
if (found.error || found.status > 1) console.error(`::warning::The workarounds in the project were not looked up: ${String(found.error ?? found.stderr).split('\n')[0]}`);

const numbers = [...new Set(workaroundsIn(found.stdout ?? '').map(({ issue }) => issue))].slice(0, MOST);
const answers = {};
for (const number of numbers) {
	try {
		answers[number] = answerOf(JSON.parse(gh(['api', `repos/${DESIGN}/issues/${number}`])));
	} catch (error) {
		// Left out, so the command asks it itself. An issue that is not there gives this as well.
		console.error(`::warning::GitHub did not say how issue ${number} of the design system stands: ${error.message.split('\n')[0]}`);
	}
}
console.log(JSON.stringify(answers));
