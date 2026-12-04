import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../test-utils.js';
import './variables.css';
import '../../components/actions/button/button.js';
import '../../components/inputs/text-field/text-field.js';
import '../../components/content/icon/icon.js';
import '../../components/status-and-feedback/progress-bar/progress-bar.js';
import '../../components/status-and-feedback/progress-circle/progress-circle.js';
import '../../components/status-and-feedback/banner/banner.js';

/**
 * The default theme has square corners, but every rounding is still computed
 * from the radius tokens. A theme that sets them on :root, as this one does,
 * gets the rounded corners back, nested corners included.
 */
const ROUNDED_THEME = `
	:root {
		--primitives-corner-radius-xxs: 4px;
		--primitives-corner-radius-xs: 6px;
		--primitives-corner-radius-sm: 8px;
		--primitives-corner-radius-md: 10px;
		--primitives-corner-radius-lg: 12px;
		--primitives-corner-radius-xl: 16px;
		--primitives-corner-radius-xxl: 20px;
		--primitives-corner-radius-xxxl: 24px;
		--semantics-tracks-corner-radius: var(--primitives-corner-radius-full);
		--semantics-tracks-line-cap: round;
		--semantics-tiles-corner-ratio: 0.2;
	}
`;

describe('a theme with rounded corners', () => {
	let theme: HTMLStyleElement;
	let el: HTMLElement;

	beforeAll(() => {
		theme = document.createElement('style');
		theme.textContent = ROUNDED_THEME;
		document.head.append(theme);
	});

	afterAll(() => theme.remove());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const radiusOf = (host: Element, selector: string) =>
		parseFloat(getComputedStyle(host.shadowRoot!.querySelector(selector)!).borderTopLeftRadius);

	it('rounds a button', async () => {
		el = await fixture('<nldd-button text="Bewaar"></nldd-button>');
		expect(radiusOf(el, 'button')).toBe(10);
	});

	it('gives a button in a field a smaller corner that follows the field', async () => {
		el = await fixture('<nldd-text-field accessible-label="Code"><nldd-button slot="button" text="Verzilver"></nldd-button></nldd-text-field>');
		const button = el.querySelector('nldd-button')!;
		await waitForUpdate(button);
		const nested = radiusOf(button, 'button');
		expect(nested).toBeGreaterThan(0);
		expect(nested).toBeLessThan(radiusOf(el, '.text-field__input-container, .text-field'));
	});

	it('gives a small banner a smaller corner than a medium one', async () => {
		el = await fixture('<nldd-banner text="Aanvraag A-1042 is in behandeling"></nldd-banner>');
		const md = radiusOf(el, '.banner');
		el.setAttribute('size', 'sm');
		await waitForUpdate(el);
		const sm = radiusOf(el, '.banner');
		expect(sm).toBeGreaterThan(0);
		expect(sm).toBeLessThan(md);
	});

	it('rounds a tile by a fifth', async () => {
		el = await fixture('<nldd-icon name="seal-star" tile></nldd-icon>');
		expect(getComputedStyle(el).borderTopLeftRadius).toBe('20%');
	});

	it('rounds the ends of a track', async () => {
		el = await fixture('<nldd-progress-bar value="40" accessible-label="Voortgang"></nldd-progress-bar>');
		expect(radiusOf(el, '.progress-bar__track')).toBeGreaterThan(100);
	});

	it('gives an arc round caps', async () => {
		el = await fixture('<nldd-progress-circle value="40" accessible-label="Voortgang"></nldd-progress-circle>');
		await waitForUpdate(el);
		const arc = el.shadowRoot!.querySelector('.progress-circle__segment-indicator')!;
		expect(getComputedStyle(arc).strokeLinecap).toBe('round');
	});
});
