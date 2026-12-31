import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { cleanup, fixture, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDTokenField } from './token-field.js';
import '../../actions/menu/menu.js';
import './token-field.js';

describe('nldd-token-field – place of the picker', () => {
	let el: NLDDTokenField;
	let removeTokens: () => void;

	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());
	// Wide enough for the menu; a small screen has the sheet.
	beforeEach(() => page.viewport(1280, 800));
	afterEach(() => cleanup(el));

	const mount = async (attrs: string, values: string[]): Promise<void> => {
		el = await fixture<NLDDTokenField>(`<nldd-token-field style="width: 340px" accessible-label="Landen" ${attrs}>
			<nldd-menu>
				<nldd-menu-item text="Frankrijk" value="fr"></nldd-menu-item>
				<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item>
				<nldd-menu-item text="Een land met een naam die niet op de regel past" value="xx"></nldd-menu-item>
				<nldd-menu-item text="Spanje" value="es"></nldd-menu-item>
			</nldd-menu>
		</nldd-token-field>`);
		el.values = values;
		await waitForUpdate(el);
		await waitForUpdate(el);
	};
	const box = (name: string): DOMRect => el.shadowRoot!.querySelector(`.token-field${name}`)!.getBoundingClientRect();
	const button = (): DOMRect => box('__picker-button');
	const middle = (rect: DOMRect): number => rect.left + rect.width / 2;

	it.each(['invalid', 'valid'])('stands before the icon on one row (%s)', async (state) => {
		await mount(state, []);
		const icon = box('__validation-icon-area');
		expect(button().right).toBeCloseTo(icon.left, 0);
		expect(button().top + button().height / 2).toBeCloseTo(icon.top + icon.height / 2, 0);
		expect(box('__input').right).toBeLessThanOrEqual(button().left);
	});

	it.each([['fr', 'nl'], ['xx']])('stands under the icon, on the row of the input, on more rows', async (...values) => {
		await mount('invalid', values);
		const icon = box('__validation-icon-area');
		const input = box('__input');
		expect(input.top).toBeGreaterThan(icon.top + icon.height / 2);
		expect(middle(button())).toBeCloseTo(middle(icon), 0);
		expect(button().top + button().height / 2).toBeCloseTo(input.top + input.height / 2, 0);
		expect(button().top).toBeGreaterThan(icon.top + icon.height / 2);
	});

	it('wraps the input at the same width as with the button in the row', async () => {
		await mount('invalid', ['fr']);
		for (let width = 280; width <= 440; width += 20) {
			el.style.width = `${width}px`;
			const rows = box('__input').top > box('__validation-icon-area').top + 20;
			expect(middle(button()) > box('__validation-icon-area').left).toBe(rows);
		}
	});

	it('leaves the tokens under its layer in reach', async () => {
		await mount('invalid', ['fr', 'nl']);
		const token = el.shadowRoot!.querySelector('nldd-token')!;
		const { left, top, height } = token.getBoundingClientRect();
		expect(el.shadowRoot!.elementFromPoint(left + 10, top + height / 2)).toBe(token);
	});

	it.each([['invalid', ['fr', 'nl']], ['invalid', []], ['', ['fr', 'nl']]])('opens a menu that ends with the button (%s, %s)', async (attrs, values) => {
		await mount(attrs, values);
		el.shadowRoot!.querySelector<HTMLElement>('.token-field__picker-button nldd-icon-button')!.click();
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		expect(menu.matches(':popover-open')).toBe(true);
		expect(parseFloat(menu.width)).toBeCloseTo(button().right - box('__input-area').left, 0);
	});
});
