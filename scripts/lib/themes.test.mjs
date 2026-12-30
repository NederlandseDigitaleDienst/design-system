import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	areaSteps,
	areaTokens,
	buttonContrasts,
	buttonSteps,
	buttonTokens,
	focusRingSteps,
	focusRingTokens,
	badgeTokens,
	currentTokens,
	tabSteps,
	nearestStandingStep,
	statusBarTokens,
	contrast,
	luminance,
	NEAR_BLACK_STEPS,
	NEAR_WHITE_STEPS,
	parsePalettes,
	selectionSteps,
	listHighlightSteps,
	selectionTokens,
	THEMES,
	STATUS_IN_COLOR,
	STATUS_TINT_IN_DARK,
	tokenDefaults,
	selectionGrounds,
	textOn,
	themeColors,
	themeCss,
} from './themes.js';

const css = readFileSync(new URL('../../src/assets/styles/colors/accent.generated.css', import.meta.url), 'utf8');
const references = JSON.parse(readFileSync(new URL('../reference-colors.json', import.meta.url), 'utf8'));
const defaults = tokenDefaults(readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8'));
const palettes = parsePalettes(css);
const neutrals = parsePalettes(readFileSync(new URL('../../src/assets/styles/colors/neutral.generated.css', import.meta.url), 'utf8'));
const themes = themeColors(references);

const neutral = neutrals.get('lintblauw-neutral');
const surfaces = {
	light: { base: neutral.get(0).light, tinted: neutral.get(25).light },
	dark: { base: neutral.get(100).dark, tinted: neutral.get(75).dark },
};
const onSurfaces = (hex, mode) => Math.min(contrast(hex, surfaces[mode].base), contrast(hex, surfaces[mode].tinted));

// The interaction accent: the steps theme-base.css uses for links and accent
// text. A theme only swaps the scale, so these must hold for every theme color.
const interaction = [
	{ role: 'link', light: 600, dark: 650, min: 4.5 },
	{ role: 'accent text', light: 750, dark: 650, min: 4.5 },
	{ role: 'link hover', light: 650, dark: 700, min: 4.5 },
];

// A selected fill (a checked checkbox, the highlighted menu item) sits on the
// base or tinted surface, or on a selected list-item row, hovered or not.
const grounds = selectionGrounds(neutral);

// The selected fill and its states must reach 3:1 on every ground, with
// 4.5:1 for --primitives-color-neutral-0 on it (white in light, black in dark).
const SELECTED_OFFSETS = [0, 50, 100];
const assertSelectedFill = (palette, mode, steps) => {
	for (const step of steps) {
		const fill = palette.get(step)[mode];
		for (const ground of grounds.selected[mode]) assert.ok(contrast(fill, ground) >= 3, `${mode} ${step} on ${ground}: ${contrast(fill, ground).toFixed(2)}`);
		assert.ok(contrast(fill, neutral.get(0)[mode]) >= 4.5, `${mode} ${step} text`);
	}
};

// A selected fill stands out 3:1 from the page and carries 4.5:1 text. On a
// selected list-item row the controls take the content color instead.
const assertSelection = (palette, steps) => {
	for (const mode of ['light', 'dark']) {
		const m = steps[mode];
		const scale = m.color === 'neutral' ? neutral : palette;
		const fill = scale.get(m.step)[mode];
		for (const ground of grounds.page[mode]) assert.ok(contrast(fill, ground) >= 3, `${mode} on ${ground}: ${contrast(fill, ground).toFixed(2)}`);
		const text = m.text === 'white' ? '#FFFFFF' : '#000000';
		for (const offset of [0, 50, 100]) assert.ok(contrast(scale.get(m.at(offset))[mode], text) >= 4.5, `${mode} +${offset} text`);
		// The mark (check, radio ring, switch thumb): white, or the base color in dark mode.
		const mark = m.text === 'white' ? (mode === 'light' ? neutral.get(0).light : neutral.get(1000).dark) : mode === 'dark' ? neutral.get(100).dark : neutral.get(1000).light;
		for (const offset of [0, 50, 100]) assert.ok(contrast(scale.get(m.at(offset))[mode], mark) >= 3, `${mode} +${offset} mark`);
	}
};

test('the default selection in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	const steps = selectionSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw');
	assertSelection(palettes.get('lintblauw'), steps);
	for (const [prop, value] of selectionTokens(steps)) assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
});

// A theme's gray, read back from its generated stylesheet.
const themeNeutral = (name) => {
	const rule = readFileSync(new URL(`../../src/assets/styles/themes/${name}.css`, import.meta.url), 'utf8');
	const scale = new Map();
	const pattern = /--primitives-color-neutral-(\d+): (?:light-dark\((#[0-9A-F]{6}), (#[0-9A-F]{6})\)|(#[0-9A-F]{6}))/g;
	for (const [, step, light, dark, both] of rule.matchAll(pattern)) {
		scale.set(Number(step), { light: light ?? both, dark: dark ?? both });
	}
	return scale;
};

test('every reference color but the neutral and the default becomes a theme', () => {
	const names = themes.map((t) => t.name);
	assert.ok(!names.includes('lintblauw-neutral'));
	assert.ok(!names.includes('lintblauw'));
	assert.equal(names.length, references.length - 2);
});

test('every theme says how much tint its gray has', () => {
	for (const { name, grayTint } of themes) assert.ok(grayTint >= 0 && grayTint <= 1, name);
});

test('every theme has an accent and a neutral scale, and nothing else is in the two files', () => {
	const names = ['lintblauw', ...themes.map((t) => t.name)].sort();
	assert.deepEqual([...palettes.keys()].sort(), names);
	assert.deepEqual([...neutrals.keys()].sort(), names.map((name) => `${name}-neutral`).sort());
});

test('the neutral a theme sets is its scale in neutral.generated.css', () => {
	const scale = readFileSync(new URL('../../src/assets/styles/colors/neutral.generated.css', import.meta.url), 'utf8');
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	const declarations = (text, prefix) => [...text.matchAll(new RegExp(`^\\t--primitives-color-${prefix}(\\d+: .+)$`, 'gm'))].map((m) => m[1]);
	assert.deepEqual(declarations(variables, 'neutral-'), declarations(scale, 'lintblauw-neutral-'));
	for (const { name } of themes) assert.deepEqual(themeNeutral(name), neutrals.get(`${name}-neutral`), name);
});

/** The value of a token in the light and the dark mode of a theme. */
const modesOf = (rule) => (token) => {
	const value = rule.match(new RegExp(`^\\t${token}: (.+);$`, 'm'))?.[1] ?? defaults.get(token);
	return value.match(/^light-dark\((var\([^)]+\)), (var\([^)]+\))\)$/)?.slice(1) ?? [value, value];
};

for (const { name, hex } of themes) {
	const palette = palettes.get(name);
	const theme = THEMES[name] ?? {};
	const status = theme.kind === 'status';

	test(`${name}: the interaction accent keeps its contrast`, () => {
		for (const { role, light, dark, min } of interaction) {
			assert.ok(onSurfaces(palette.get(light).light, 'light') >= min, `${role} in light`);
			assert.ok(onSurfaces(palette.get(dark).dark, 'dark') >= min, `${role} in dark`);
		}
	});

	test(`${name}: the selection is the button, a darker step or a gray, and a gray reaches 3:1 on every ground`, () => {
		const steps = selectionSteps(palette, hex, grounds, name);
		const button = buttonSteps(palette, hex, grounds, name);
		for (const mode of ['light', 'dark']) {
			if (steps[mode].color === 'neutral') assertSelectedFill(neutral, mode, SELECTED_OFFSETS.map(steps[mode].at));
			else if (mode === 'dark' || !theme.darkerSelection) assert.equal(steps[mode].step, button[mode].step, mode);
		}
		assertSelection(palette, steps);
	});

	test(`${name}: text on the accent area reaches 4.5:1`, () => {
		const area = areaSteps(palette, hex);
		for (const mode of ['light', 'dark']) {
			const text = area[mode].text === 'white' ? '#FFFFFF' : '#000000';
			assert.ok(contrast(palette.get(area[mode].step)[mode], text) >= 4.5, mode);
		}
	});

	test(`${name}: in dark mode the button stands out 3:1 from the page`, () => {
		const fill = palette.get(buttonSteps(palette, hex, grounds, name).dark.step).dark;
		for (const ground of grounds.page.dark) assert.ok(contrast(fill, ground) >= 3, ground);
	});

	test(`${name}: the highlighted row of a list or menu reaches 3:1 on the page, with 4.5:1 text`, () => {
		const steps = listHighlightSteps(palette, hex, grounds, name);
		for (const mode of ['light', 'dark']) {
			const m = steps[mode];
			const scale = m.color === 'neutral' ? neutral : palette;
			const fill = scale.get(m.step)[mode];
			for (const ground of grounds.page[mode]) assert.ok(contrast(fill, ground) >= 3, `${mode} on ${ground}: ${contrast(fill, ground).toFixed(2)}`);
			const text = m.text === 'white' ? '#FFFFFF' : '#000000';
			for (const offset of [0, 50, 100]) assert.ok(contrast(scale.get(m.at(offset))[mode], text) >= 4.5, `${mode} +${offset} text`);
		}
	});

	if (theme.accentText) {
		test(`${name}: accent text in the theme color reaches 4.5:1 on the page`, () => {
			const modes = theme.accentText;
			for (const [mode, steps] of [['light', [600, 650, 700]], ['dark', [650, 700, 750]]].filter(([mode]) => modes[mode])) {
				for (const step of steps) for (const ground of grounds.page[mode]) assert.ok(contrast(palette.get(step)[mode], ground) >= 4.5, `${mode} ${step}`);
			}
		});
	}

	test(`${name}: the focus ring reaches 4.5:1 against the base surface of its halo`, () => {
		const steps = focusRingSteps(palette, hex, grounds, name);
		for (const mode of ['light', 'dark']) {
			const scale = steps[mode].color === 'neutral' ? neutral : palette;
			assert.ok(contrast(scale.get(steps[mode].step)[mode], surfaces[mode].base) >= 4.5, mode);
		}
	});

	test(`${name}: the border of the button stands out more from the page than its fill`, () => {
		const steps = buttonSteps(palette, hex, grounds, name);
		for (const mode of ['light', 'dark']) {
			const m = steps[mode];
			const page = grounds.page[mode][0];
			for (const offset of [0, 50, 100]) {
				const fill = palette.get(m.at(offset))[mode];
				const border = palette.get(Math.min(1000, m.at(offset) + 50))[mode];
				assert.ok(contrast(border, page) >= contrast(fill, page), `${mode} +${offset}: border ${contrast(border, page).toFixed(2)}, fill ${contrast(fill, page).toFixed(2)}`);
			}
		}
	});

	test(`${name}: button text reaches 4.5:1 in every state`, () => {
		for (const { mode, offset, role, ratio } of buttonContrasts(palette, buttonSteps(palette, hex, grounds, name))) {
			assert.ok(ratio >= 4.5, `${role} ${mode} +${offset}: ${ratio.toFixed(2)}`);
		}
	});

	test(`${name}: every pair of gray steps that passes with the default gray passes with the tinted gray`, () => {
		const gray = themeNeutral(name);
		assert.equal(gray.size, neutral.size);
		for (const mode of ['light', 'dark']) {
			for (const a of neutral.keys()) {
				for (const b of neutral.keys()) {
					const before = contrast(neutral.get(a)[mode], neutral.get(b)[mode]);
					const after = contrast(gray.get(a)[mode], gray.get(b)[mode]);
					for (const min of [3, 4.5]) {
						if (before >= min) assert.ok(after >= min, `${mode} ${a}/${b}: ${before.toFixed(2)} → ${after.toFixed(2)}`);
					}
				}
			}
		}
	});

	if (theme.kind) {
		test(`${name}: every near-black step is darker than the accent step it replaces`, () => {
			const gray = themeNeutral(name);
			for (const [step, replacement] of NEAR_BLACK_STEPS) {
				assert.ok(luminance(gray.get(replacement).light) <= luminance(palette.get(step).light), `${step} → ${replacement}`);
			}
		});

		test(`${name}: links are lintblauw in light mode (red stays red), and reach 4.5:1 in dark mode`, () => {
			const lightLink = theme.lightLinkInColor ? 'accent' : 'lintblauw';
			assert.match(themeCss(name, palette, hex, { grounds }), new RegExp(`--semantics-links-color: (light-dark\\()?var\\(--primitives-color-${lightLink}-600\\)`));
			if (theme.lightLinkInColor) {
				for (const step of [600, 650, 700]) for (const ground of grounds.page.light) assert.ok(contrast(palette.get(step).light, ground) >= 4.5, `light ${step}`);
			}
			if (theme.darkLink) {
				const step = theme.darkLink;
				for (const offset of [0, 50, 100]) {
					const link = palette.get(Math.min(1000, step + offset)).dark;
					for (const ground of grounds.page.dark) assert.ok(contrast(link, ground) >= 4.5, `+${offset} on ${ground}`);
				}
			}
		});
	}

	if (status) {
		test(`${name}: every near-white step is lighter than the gray step it replaces in dark mode`, () => {
			const gray = themeNeutral(name);
			for (const [step, replacement] of NEAR_WHITE_STEPS) {
				assert.ok(luminance(gray.get(replacement).dark) >= luminance(gray.get(step).dark), `${step} → ${replacement}`);
			}
		});

		test(`${name}: only the button, the hero, the badge, the status bar, the current tab, the focus ring, the category, the progress and the steps keep the theme color`, () => {
			const rule = themeCss(name, palette, hex, { grounds });
			const ownColor = [...rule.matchAll(new RegExp(`^\\t(--[\\w-]+): .*(?:--primitives-color-accent-|--semantics-categories-${name}-)`, 'gm'))].map((m) => m[1])
				.filter((prop) => !prop.startsWith('--primitives-color-accent-'));
			assert.ok(ownColor.length > 0);
			for (const prop of ownColor) {
				const kept = ['--semantics-buttons-accent-filled-', '--semantics-surfaces-accent-filled-', '--semantics-content-on-accent-filled-', '--semantics-categories-accent-', '--components-progress-bar-accent-', '--components-progress-circle-accent-', '--semantics-steps-progress-', '--semantics-steps-is-past-', '--components-badge-accent-', '--semantics-controls-is-current-', '--components-status-bar-accent-', '--semantics-list-items-is-highlighted-', '--semantics-focus-ring-', ...(theme.darkLink ? ['--semantics-links-'] : []), ...(theme.accentText ? ['--semantics-content-accent-color', '--semantics-buttons-accent-transparent-'] : []), ...(theme.darkSelectionInColor ? ['--semantics-controls-is-selected-', '--semantics-list-items-is-highlighted-'] : [])];
				assert.ok(kept.some((prefix) => prop.startsWith(prefix)), prop);
			}
			assert.match(rule, new RegExp(`--semantics-categories-accent-tinted-background-color: var\\(--semantics-categories-${name}-`));
		});
	}

	if (status) {
		test(`${name}: a token on the accent scale stays as it was, unless it takes the theme color on purpose`, () => {
			const rule = themeCss(name, palette, hex, { grounds, defaults });
			const written = new Map([...rule.matchAll(/^\t(--[\w-]+): (.+);$/gm)].map((m) => [m[1], m[2]]));
			for (const [token, value] of defaults) {
				if (!/--primitives-color-accent-\d/.test(value)) continue;
				assert.ok(written.has(token) || STATUS_IN_COLOR.has(token), `${token} falls through to the theme color`);
			}
			for (const token of STATUS_IN_COLOR) assert.ok(!written.has(token), `${token} is written, so it keeps its gray`);
		});

		test(`${name}: the accent-tinted surface stays gray on hover and press, or it would read as an error`, () => {
			const rule = themeCss(name, palette, hex, { grounds, defaults });
			for (const token of defaults.keys()) {
				if (!token.startsWith('--semantics-surfaces-accent-tinted-')) continue;
				const value = rule.match(new RegExp(`^\\t${token}: (.+);$`, 'm'))?.[1] ?? '';
				assert.match(value, /neutral/, token);
				assert.doesNotMatch(value, /-accent-/, token);
			}
		});

		test(`${name}: a light tint is gray in light mode and the theme color in dark mode`, () => {
			const rule = themeCss(name, palette, hex, { grounds, defaults });
			for (const token of STATUS_TINT_IN_DARK) {
				const value = rule.match(new RegExp(`^\\t${token}: (.+);$`, 'm'))?.[1];
				assert.ok(value, `${token} is not written`);
				const [, light, dark] = value.match(/^light-dark\((var\([^)]+\)), (var\([^)]+\))\)$/) ?? [];
				assert.match(light ?? '', /--primitives-color-neutral-/, `${token} light`);
				assert.match(dark ?? '', /--primitives-color-accent-/, `${token} dark`);
			}
		});
	}

	test(`${name}: a tint of the selection is gray where the border around it is`, () => {
		const modes = modesOf(themeCss(name, palette, hex, { grounds, defaults }));
		const border = modes('--semantics-controls-is-selected-filled-background-color');
		for (const token of ['--components-date-picker-day-is-in-range-background-color', '--components-date-picker-day-is-in-range-is-hovered-background-color', '--components-date-picker-day-is-today-is-in-range-border-color', '--semantics-controls-is-selected-outlined-background-color', '--semantics-controls-is-selected-outlined-is-hovered-background-color', '--semantics-controls-is-selected-outlined-is-active-background-color']) {
			const tint = modes(token);
			for (const i of [0, 1]) {
				assert.equal(tint[i].includes('-neutral-'), border[i].includes('-neutral-'), `${token} ${i ? 'dark' : 'light'}: border ${border[i]}, tint ${tint[i]}`);
			}
		}
	});

	test(`${name}: the border of a selected control stands out 3:1 from the page`, () => {
		const steps = selectionSteps(palette, hex, grounds, name);
		for (const mode of ['light', 'dark']) {
			const scale = steps[mode].color === 'neutral' ? neutral : palette;
			for (const ground of grounds.page[mode]) assert.ok(contrast(scale.get(steps[mode].step)[mode], ground) >= 3, `${mode} on ${ground}`);
		}
	});

	test(`${name}: a selected button has another surface than a neutral-tinted one that is off`, () => {
		const modes = modesOf(themeCss(name, palette, hex, { grounds, defaults }));
		for (const state of ['', 'is-hovered-', 'is-active-']) {
			const selected = modes(`--semantics-controls-is-selected-outlined-${state}background-color`);
			const off = modes(`--semantics-buttons-neutral-tinted-${state}background-color`);
			for (const i of [0, 1]) assert.notEqual(selected[i], off[i], `${state || 'rest'} ${i ? 'dark' : 'light'}`);
		}
	});

	if (theme.darkerSelection) {
		test(`${name}: the darker selection keeps 3:1 on a neutral-tinted button and on its own tint, and carries 4.5:1 text, in every state`, () => {
			const { light } = selectionSteps(palette, hex, grounds, name);
			assert.notEqual(light.color, 'neutral');
			for (const offset of [0, 50, 100]) {
				const fill = palette.get(light.at(offset)).light;
				for (const ground of grounds.control.light) assert.ok(contrast(fill, ground) >= 3, `${offset} on ${ground}`);
				assert.ok(contrast(fill, palette.get(100 + offset).light) >= 3, `${offset} on its own tint`);
				assert.ok(contrast(fill, '#FFFFFF') >= 4.5, `${offset} text`);
			}
		});
	}

	if (theme.bannerIcon) {
		test(`${name}: the accent banner icon reaches 3:1 on the accent-tinted surface`, () => {
			const surface = { light: 25, dark: 75 };
			for (const [mode, step] of Object.entries(theme.bannerIcon)) {
				const ratio = contrast(palette.get(step)[mode], palette.get(surface[mode])[mode]);
				assert.ok(ratio >= 3, `${mode}: ${ratio.toFixed(2)}`);
			}
		});
	}

	if (theme.menuBarIndicator) {
		test(`${name}: the menu bar indicator reaches 3:1 on the page`, () => {
			const step = nearestStandingStep(palette, buttonSteps(palette, hex, grounds, name).light.step, grounds);
			for (const ground of grounds.page.light) assert.ok(contrast(palette.get(step).light, ground) >= 3, ground);
		});
	}

	test(`${name}: the accent scale is the theme's own scale`, () => {
		const rule = themeCss(name, palette, hex, { grounds, defaults });
		for (const step of palette.keys()) {
			assert.match(rule, new RegExp(`--primitives-color-accent-${step}: var\\(--primitives-color-${name}-${step}\\);`));
		}
	});

	test(`${name}: the stylesheet scopes everything to its attribute`, () => {
		const rule = themeCss(name, palette, hex, { grounds });
		assert.match(rule, new RegExp(`^:root\\[data-nldd-theme="${name}"\\] \\{`));
		assert.equal(rule.match(/--primitives-color-accent-\d+:/g).length, palette.size);
		assert.equal(rule.match(/--semantics-categories-accent-/g).length, 8);
	});
}

test('the default button in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of buttonTokens(buttonSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('the default focus ring in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of focusRingTokens(focusRingSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('the default accent area in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of areaTokens(areaSteps(palettes.get('lintblauw'), '#154273'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('the default accent badge in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of badgeTokens(buttonSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('the default current tab in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of currentTokens(tabSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('the default accent status bar in theme-base.css follows the same rule as a theme', () => {
	const variables = readFileSync(new URL('../../src/assets/styles/theme-base.css', import.meta.url), 'utf8');
	for (const [prop, value] of statusBarTokens(buttonSteps(palettes.get('lintblauw'), '#154273', grounds, 'lintblauw'))) {
		assert.ok(variables.includes(`\t${prop}: ${value};`), prop);
	}
});

test('text on a color is white whenever white reaches 4.5:1', () => {
	assert.equal(textOn('#007AC5'), 'white');
	assert.equal(textOn('#FFFFFF'), 'black');
});

test('a light color keeps a light button in dark mode', () => {
	const steps = buttonSteps(palettes.get('geel'), '#F9E11E', grounds);
	assert.equal(steps.light.text, 'black');
	assert.equal(steps.dark.text, 'black');
	assert.ok(steps.dark.step > 500, 'the mirrored dark scale is light above 500');
});
