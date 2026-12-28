import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../test-utils.js';
import '../components/forms/form-field/form-field.js';
import '../components/forms/form-field-row/form-field-row.js';
import '../components/inputs/checkbox-field/checkbox-field.js';
import '../components/inputs/radio-button-field/radio-button-field.js';
import '../components/inputs/switch-field/switch-field.js';
import '../components/actions/menu/menu.js';
import '../components/lists-and-tables/cells/text-cell/text-cell.js';
import '../components/lists-and-tables/cells/title-cell/title-cell.js';
import { loadTokens } from '../test-tokens.js';

/** Every `<b>` under a root, through the shadow roots. */
function bolds(root: ParentNode): HTMLElement[] {
	return [...root.querySelectorAll<HTMLElement>('*')].flatMap((el) => [
		...(el.tagName === 'B' ? [el] : []),
		...(el.shadowRoot ? bolds(el.shadowRoot) : []),
	]);
}

const weights = (el: HTMLElement) => bolds(el.parentElement!).map((b) => getComputedStyle(b).fontWeight);

describe('the weight of **bold** in an attribute', () => {
	let el: HTMLElement;

	beforeAll(() => { loadTokens(); });

	afterEach(() => {
		document.documentElement.style.removeProperty('--primitives-font-weight-body-bold');
		document.documentElement.style.removeProperty('--primitives-font-weight-display-black');
		cleanup(el);
	});

	// 640 and 810 are in no scale, so only the token of a theme gives them.
	const theme = () => {
		document.documentElement.style.setProperty('--primitives-font-weight-body-bold', '640');
		document.documentElement.style.setProperty('--primitives-font-weight-display-black', '810');
	};

	it.each([
		['form-field', 3, '<nldd-form-field label="a **b**" supporting-label="a **b**" help-text="a **b**"><input></nldd-form-field>'],
		['form-field-row', 3, '<nldd-form-field-row label="a **b**" supporting-label="a **b**" help-text="a **b**"></nldd-form-field-row>'],
		['checkbox-field', 1, '<nldd-checkbox-field label="a **b**"></nldd-checkbox-field>'],
		['radio-button-field', 1, '<nldd-radio-button-field label="a **b**"></nldd-radio-button-field>'],
		['switch-field', 1, '<nldd-switch-field label="a **b**"></nldd-switch-field>'],
		['menu-item', 1, '<nldd-menu><nldd-menu-item text="a **b**"></nldd-menu-item></nldd-menu>'],
		['text-cell', 3, '<nldd-text-cell overline="a **b**" text="a **b**" supporting-text="a **b**"></nldd-text-cell>'],
	])('is that of the theme in %s', async (_name, count, markup) => {
		theme();
		el = await fixture(markup);
		await waitForUpdate(el);
		expect(weights(el)).toEqual(Array(count).fill('640'));
	});

	it('stands out in the title of a title-cell, which is bold itself', async () => {
		theme();
		el = await fixture('<nldd-title-cell text="Aanvraag" query="aan" query-mark-mode="match" supporting-text="a **b**"></nldd-title-cell>');
		await waitForUpdate(el);
		const [title] = bolds(el.parentElement!);
		expect(getComputedStyle(title).fontWeight).toBe('810');
		expect(getComputedStyle(title.parentElement!).fontWeight).toBe('600');
	});
});
