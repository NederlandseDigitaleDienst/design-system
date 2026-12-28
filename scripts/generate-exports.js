/**
 * Generates the package.json "exports" field from src/components/index.ts.
 * Parses export lines to create per-component export paths.
 *
 * WARNING: This script rewrites package.json in-place. After adding or
 * removing a component in index.ts, run `npm run build:exports` and commit
 * the updated package.json.
 *
 * Usage: node scripts/generate-exports.js
 */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const indexPath = resolve(__dirname, '../src/components/index.ts');
const packagePath = resolve(__dirname, '../package.json');

const indexContent = readFileSync(indexPath, 'utf-8');
const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));

// Parse named export lines: export { NLDDButton } from './actions/button/button.ts';
// Note: does not match `export * from` barrel re-exports — only named exports are mapped.
const exportRegex = /export\s+\{[^}]+\}\s+from\s+['"](\.\/[^'"]+)['"]/g;

const componentExports = {};
for (const match of indexContent.matchAll(exportRegex)) {
	const sourcePath = match[1]; // e.g. ./actions/button/button.ts

	// Extract component name from path: ./actions/button/button.js → button
	const parts = sourcePath.split('/');
	const componentName = parts[parts.length - 1].replace(/\.(ts|js)$/, '');

	// Build dist path: ./actions/button/button.js → ./dist/components/actions/button/button.js
	// Assumes tsconfig.build.json rootDir=src, outDir=dist — src/components/… maps to dist/components/….
	const distPath = `./dist/components/${sourcePath.replace(/^\.\//, '').replace(/\.(ts|js)$/, '')}`;

	const exportKey = `./${componentName}`;
	if (componentExports[exportKey]) {
		console.error(`ERROR: Export key collision for "${exportKey}":`);
		console.error(`  Existing: ${componentExports[exportKey].default}`);
		console.error(`  New:      ${distPath}.js`);
		process.exit(1);
	}

	componentExports[exportKey] = {
		types: `${distPath}.d.ts`,
		default: `${distPath}.js`,
	};
}

// A part that registers its own tag in a file of its own (menu-item.ts beside
// menu.ts) gets a subpath too, so every tag can be imported by its own name.
// Only a part its parent imports: that is what makes it part of the component,
// and not a tool beside it such as the LQIP encoder of nldd-image. Both paths
// are the same file, so the tag is registered once.
const componentsDir = resolve(__dirname, '../src/components');
const definesTag = /@customElement\(\s*['"]nldd-|customElements\.define\(\s*['"]nldd-/;
const parentSources = Object.values(componentExports).map((entry) =>
	readFileSync(resolve(__dirname, '..', entry.default.replace('./dist/', 'src/').replace(/\.js$/, '.ts')), 'utf-8'));
for (const entry of readdirSync(componentsDir, { recursive: true })) {
	const file = String(entry);
	if (!file.endsWith('.ts') || /\.(test|stories|styles|template|i18n|d)\.ts$/.test(file)) continue;
	const name = file.split('/').pop().replace(/\.ts$/, '');
	const exportKey = `./${name}`;
	if (componentExports[exportKey]) continue;
	if (!definesTag.test(readFileSync(resolve(componentsDir, file), 'utf-8'))) continue;
	const importedByParent = new RegExp(`from '\\./${name}\\.js'`);
	if (!parentSources.some((source) => importedByParent.test(source))) continue;
	const distPath = `./dist/components/${file.replace(/\.ts$/, '')}`;
	componentExports[exportKey] = {
		types: `${distPath}.d.ts`,
		default: `${distPath}.js`,
	};
}

// Build complete exports map
const exports = {
	// The same modules as the subpaths, so mixing '.' with a subpath loads each
	// component once, and a second customElements.define cannot happen.
	'.': {
		types: './dist/components/index.d.ts',
		default: './dist/components/index.js',
	},
	// The standalone browser bundle: everything in one minified file, for a page
	// with a plain <script src> and no build step. Anyone bundling themselves uses
	// '.', which externalizes lit and the rest.
	'./bundle': './dist/nldd.min.js',
	// Registers each component the first time it appears on the page. For a
	// bundler; dist/cdn holds the same with lit inside, for a page without one.
	'./autoloader': {
		types: './dist/utilities/autoloader.d.ts',
		default: './dist/utilities/autoloader.js',
	},
	'./cdn/*': './dist/cdn/*',
	...componentExports,
	'./styles': './dist/css/global.css',
	// Same stylesheet with Inter in place of RijksSans, for consumers that may not
	// use the Rijksoverheid house typeface (see NOTICES.md).
	'./styles/open-font': './dist/css/global-open-font.css',
	// Every token, with lintblauw as the default theme. A theme comes on top of it.
	'./styles/theme-base': './dist/css/theme-base.css',
	// The color scales, for a build that generates its own tokens from them: the
	// accent of every theme, which ./styles/theme-base imports too, and the
	// neutral of every theme, which no other entry loads.
	'./styles/colors/accent': './dist/css/colors/accent.generated.css',
	'./styles/colors/neutral': './dist/css/colors/neutral.generated.css',
	// The fonts, each on its own, for a site that picks stylesheets one by one.
	// RijksSans is only for the Rijksoverheid (see NOTICES.md); Inter replaces it.
	'./styles/fonts/rijksoverheid': './dist/css/fonts/rijksoverheid.css',
	'./styles/fonts/inter': './dist/css/fonts/inter.css',
	'./styles/fonts/jetbrains-mono': './dist/css/fonts/jetbrains-mono.css',
	// The starting point of the document itself (html and body), in @layer reset.
	// Not a normalizer. Part of ./styles, and here for a site that picks stylesheets.
	'./styles/reset': './dist/css/document/reset.css',
	// The FOUC guard, which hides the page until custom elements upgrade. Part of
	// ./styles, and here for a site that picks stylesheets one by one.
	'./styles/fouc': './dist/css/document/fouc.css',
	// The global sheets of the components that style plain HTML in light DOM,
	// all part of ./styles, for a site that picks stylesheets one by one.
	'./styles/text': './dist/css/text.css',
	'./styles/title': './dist/css/title.css',
	'./styles/link': './dist/css/link.css',
	'./styles/dropdown': './dist/css/dropdown.css',
	'./styles/form': './dist/css/form.css',
	'./styles/rich-text': './dist/css/rich-text.css',
	// The themes: one stylesheet per accent color (themes/geel), or themes/all for a
	// site that switches at runtime. Each one only applies under data-nldd-theme on <html>.
	'./styles/themes/*': './dist/css/themes/*.css',
	// The font files themselves, for a site that serves them without a bundler
	// (a static site that only publishes its own folder): a build step copies
	// them from here instead of a copy living in every repository. Their terms
	// stay in NOTICES.md; this only makes the path reachable.
	'./fonts/*': './dist/fonts/*',
	// The identity marks, for the tab strip and the home screen. Plain paths, so
	// a bundler resolves them to a URL and a build step can copy them; an entry
	// here is what makes that possible at all, since a package with an exports
	// map answers nothing that is not listed in it.
	'./favicon.svg': './dist/favicon.svg',
	'./touch-icon.png': './dist/touch-icon.png',
	'./app-icon-192.png': './dist/app-icon-192.png',
	'./app-icon-512.png': './dist/app-icon-512.png',
	'./app-icon-maskable-512.png': './dist/app-icon-maskable-512.png',
	// The same marks per theme: favicon/geel/favicon.svg, touch-icon.png and the app icons.
	'./favicon/*': './dist/favicon/*',
	// Breakpoints for consumers that drive matchMedia / layout logic from the
	// same source as CSS. Replaced the ./tokens aggregator, which only ever
	// re-exported this one module.
	'./breakpoints': {
		types: './dist/utilities/breakpoints.d.ts',
		default: './dist/utilities/breakpoints.js',
	},
	// One layer of texts for the whole package: setTranslations() and the two
	// complete sets, the Dutch defaults as a template and the shipped US English.
	'./translations': {
		types: './dist/utilities/translations.d.ts',
		default: './dist/utilities/translations.js',
	},
	'./translations/nl': {
		types: './dist/translations/nl.generated.d.ts',
		default: './dist/translations/nl.generated.js',
	},
	'./translations/en-US': {
		types: './dist/translations/en-US.d.ts',
		default: './dist/translations/en-US.js',
	},
	// Concept sets, not yet checked by a native speaker; missing keys fall back to Dutch.
	'./translations/fy': {
		types: './dist/translations/fy.d.ts',
		default: './dist/translations/fy.js',
	},
	'./translations/pap-AW': {
		types: './dist/translations/pap-AW.d.ts',
		default: './dist/translations/pap-AW.js',
	},
	'./translations/pap-CW': {
		types: './dist/translations/pap-CW.d.ts',
		default: './dist/translations/pap-CW.js',
	},
	// Types only: declares every nldd-* tag for Vue's template type-checking.
	// Generated by scripts/generate-vue-types.js during the build.
	'./vue': {
		types: './dist/types/vue.d.ts',
	},
	// Types only: declares every nldd-* tag in React's JSX.
	// Generated by scripts/generate-react-types.js during the build.
	'./react': {
		types: './dist/types/react.d.ts',
	},
};

// A stylesheet carries a type as well, so TypeScript knows the import when it
// checks side-effect imports (noUncheckedSideEffectImports).
for (const [key, target] of Object.entries(exports)) {
	if (typeof target === 'string' && target.endsWith('.css')) exports[key] = { types: './dist/css/stylesheet.d.ts', default: target };
}

pkg.exports = exports;
writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');

console.log(`Generated ${Object.keys(componentExports).length} component exports in package.json`);
