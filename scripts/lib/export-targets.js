import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/** Every path in an export target, through its conditions (`types`, `default`, …). A null target is a closed subpath. */
function pathsOf(target) {
	if (typeof target === 'string') return [target];
	return Object.values(target ?? {}).flatMap(pathsOf);
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/**
 * The exports of a package.json that lead to no file. A target with a `*` needs
 * at least one file that fits it, at any depth, as the `*` of an export matches.
 * @returns {{ subpath: string, path: string }[]}
 */
export function missingExportTargets(exports, root) {
	return Object.entries(exports).flatMap(([subpath, target]) =>
		pathsOf(target)
			.filter((path) => {
				if (!path.includes('*')) return !isFile(resolve(root, path));
				const [start, after] = path.split('*');
				const before = resolve(root, start) + (start.endsWith('/') ? '/' : '');
				const folder = before.endsWith('/') ? before : dirname(before);
				if (!existsSync(folder)) return true;
				return !readdirSync(folder, { recursive: true })
					.map((entry) => resolve(folder, entry))
					.some((file) => file.startsWith(before) && file.endsWith(after) && isFile(file));
			})
			.map((path) => ({ subpath, path })),
	);
}
