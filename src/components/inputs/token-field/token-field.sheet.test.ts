import { page, userEvent } from 'vitest/browser';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../../../test-utils.js';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import type { InputFieldSheetController } from '../../../utilities/input-field-sheet.js';
import type { NLDDTokenField } from './token-field.js';
import type { NLDDMenu, NLDDMenuItem } from '../../actions/menu/menu.js';
import '../../../assets/styles/theme-base.css';
import './token-field.js';

const OPTIONS = `<nldd-menu>
	<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item>
	<nldd-menu-item text="België" value="be"></nldd-menu-item>
	<nldd-menu-item text="Duitsland" value="de"></nldd-menu-item>
</nldd-menu>`;

const settle = (ms = 0): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('nldd-token-field on a small screen', () => {
	const own = { width: window.innerWidth, height: window.innerHeight };
	let el: NLDDTokenField;

	beforeAll(() => page.viewport(390, 800));
	afterAll(() => page.viewport(own.width, own.height));
	beforeEach(_resetInputModalityForTesting);
	afterEach(() => {
		cleanup(el);
		_resetInputModalityForTesting();
	});

	const render = async (attrs = '', menu = OPTIONS): Promise<void> => {
		el = await fixture<NLDDTokenField>(`<nldd-token-field accessible-label="Landen" ${attrs}>${menu}</nldd-token-field>`);
		await waitForUpdate(el);
		await waitForUpdate(el);
	};
	const input = (): HTMLInputElement => el.shadowRoot!.querySelector('.token-field__input')!;
	const sheet = (): InputFieldSheetController => el._sheet;
	const dialog = (): HTMLDialogElement => el.shadowRoot!.querySelector('dialog')!;
	const items = (): NLDDMenuItem[] => [...el.querySelectorAll<NLDDMenuItem>('nldd-menu-item')];
	const checked = (): string[] => items().filter((item) => item.selected).map((item) => item.value);
	const custom = (): NLDDMenuItem | null => el.shadowRoot!.querySelector('nldd-menu[data-custom] nldd-menu-item');
	const active = (): Element | null => sheet().input?.ariaActiveDescendantElement ?? null;
	const press = (item: NLDDMenuItem): void => item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
	const open = async (tap = false): Promise<void> => {
		if (tap) input().dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		input().click();
		await expect.poll(() => el.shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
		await settle(50);
	};
	const closed = (): Promise<void> => expect.poll(() => dialog().open).toBe(false) as unknown as Promise<void>;
	const events = (): string[] => {
		const seen: string[] = [];
		for (const type of ['input', 'change', 'open', 'close', 'query', 'closed', 'search', 'dismiss']) {
			el.parentElement!.addEventListener(type, (event) => {
				const { detail } = event as CustomEvent;
				seen.push(`${type}:${detail?.values?.join('+') ?? detail?.value ?? ''}`);
			});
		}
		return seen;
	};

	it('opens on a tap and not on focus, with the chosen options in it', async () => {
		await render('values="be"');
		el.focus();
		await settle(50);
		expect(dialog().open).toBe(false);
		expect(input().inputMode).toBe('none');
		expect(input().getAttribute('aria-haspopup')).toBe('dialog');
		await open();
		expect(items().every((item) => item.getBoundingClientRect().height > 0)).toBe(true);
		expect(checked()).toEqual(['be']);
		const bar = el.shadowRoot!.querySelector('nldd-top-title-bar')!;
		expect([bar.text, bar.dismissText]).toEqual(['Landen', 'Klaar']);
		expect(el.querySelector('nldd-menu')!.shadowRoot!.querySelector('[role="listbox"]')!.getAttribute('aria-multiselectable')).toBe('true');
	});

	it('adds and takes away at once, and stays open until it is closed', async () => {
		await render();
		await open(true);
		const seen = events();
		press(items()[0]);
		press(items()[2]);
		await waitForUpdate(el);
		expect(checked()).toEqual(['nl', 'de']);
		press(items()[0]);
		await waitForUpdate(el);
		expect(checked()).toEqual(['de']);
		expect(dialog().open).toBe(true);
		expect(el.querySelector('[highlighted]')).toBeNull();
		expect(seen).toEqual(['change:nl', 'change:nl+de', 'change:de']);
		sheet().hide();
		await closed();
		expect(el.values).toEqual(['de']);
		expect(checked()).toEqual([]);
		expect(el.shadowRoot!.querySelectorAll('nldd-token')).toHaveLength(1);
	});

	it('keeps the field to open when every option is chosen', async () => {
		await render('values="nl, be, de"');
		await open();
		press(items()[1]);
		await waitForUpdate(el);
		expect(el.values).toEqual(['nl', 'de']);
	});

	it('empties the search after a choice and shows the option between the others', async () => {
		await render();
		await open(true);
		await userEvent.keyboard('duits');
		expect(items().filter((item) => !item.hidden)).toHaveLength(1);
		const seen = events();
		press(items()[2]);
		await settle(50);
		expect(sheet().input!.value).toBe('');
		expect(items().every((item) => !item.hidden)).toBe(true);
		expect(seen).toEqual(['change:de', 'input:']);
	});

	it('only puts the keyboard away on Enter after a tap', async () => {
		await render('allow-custom');
		await open(true);
		await userEvent.keyboard('Nederland{Enter}');
		await settle(50);
		expect(el.values).toEqual([]);
		expect(dialog().open).toBe(true);
		expect(el.shadowRoot!.activeElement).toBeNull();
	});

	it('goes on from the chosen option with a keyboard', async () => {
		await render();
		await open();
		expect(active()).toBe(items()[0]);
		await userEvent.keyboard('belg{Enter}');
		await settle(50);
		expect(el.values).toEqual(['be']);
		expect(active()).toBe(items()[1]);
		await userEvent.keyboard('{ArrowDown}{Enter}');
		expect(el.values).toEqual(['be', 'de']);
	});

	it('offers typed text to add with allow-custom, and a comma adds it too', async () => {
		await render('allow-custom');
		await open(true);
		await userEvent.keyboard('Mars');
		await expect.poll(custom).not.toBeNull();
		expect(custom()!.text).toBe('Voeg "Mars" toe');
		press(custom()!);
		await settle(50);
		expect(el.values).toEqual(['Mars']);
		expect(custom()).toBeNull();
		expect(dialog().open).toBe(true);
		await userEvent.keyboard('Venus,België,Plu');
		await settle(50);
		expect(el.values).toEqual(['Mars', 'Venus', 'be']);
		expect(sheet().input!.value).toBe('Plu');
		expect(checked()).toEqual(['be']);
		sheet().hide();
		await closed();
		expect(el.values).toEqual(['Mars', 'Venus', 'be']);
	});

	it.each([
		['Nederland,Mars,', '', ['nl', 'Mars']],
		[',', '', []],
		['Mars,z', 'z', ['Mars']],
	])('leaves only what is not a value yet in the search field after pasting "%s"', async (text, left, values) => {
		await render('allow-custom');
		await open(true);
		if (left) await userEvent.keyboard(left);
		await settle(50);
		const search = sheet().input!;
		search.value = text;
		search.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste', bubbles: true, composed: true }));
		await settle(50);
		expect(el.values).toEqual(values);
		expect(search.value).toBe(left);
		await userEvent.keyboard('x');
		await settle(50);
		expect(search.value).toBe(`${left}x`);
		expect(el.values).toEqual(values);
	});

	it('takes over what is typed in the field', async () => {
		await render();
		input().focus();
		await userEvent.keyboard('n');
		await expect.poll(() => dialog().open).toBe(true);
		expect(sheet().query).toBe('n');
		expect(input().value).toBe('');
	});

	it('says in the sheet what was added', async () => {
		await render();
		await open(true);
		press(items()[0]);
		await expect.poll(() => el.querySelector('nldd-menu')!.shadowRoot!.querySelector('.menu__announcer')!.textContent).toBe('Nederland toegevoegd');
	});

	it('marks values and options that change while it is open', async () => {
		await render('values="fr"');
		await open(true);
		el.values = ['nl', 'fr'];
		await waitForUpdate(el);
		expect(checked()).toEqual(['nl']);
		el.querySelector<NLDDMenu>('nldd-menu')!.insertAdjacentHTML('beforeend', '<nldd-menu-item text="Frankrijk" value="fr"></nldd-menu-item>');
		await settle(50);
		expect(checked()).toEqual(['nl', 'fr']);
	});

	it('has no sheet without a menu', async () => {
		await render('allow-custom', '');
		expect(dialog()).toBeNull();
		expect(input().inputMode).toBe('');
	});

	it('goes back to the menu, without the chosen options, on a wider screen', async () => {
		await render('values="be"');
		await open();
		await page.viewport(1280, 800);
		await expect.poll(() => dialog()).toBeNull();
		await settle(50);
		expect(items().map((item) => item.hidden)).toEqual([false, true, false]);
		expect(checked()).toEqual([]);
		expect(el.querySelector('nldd-menu')!.hasAttribute('popover')).toBe(true);
		await page.viewport(390, 800);
	});

	it('marks the options by value when their elements are used again', async () => {
		await render('values="nl" no-filter');
		await open();
		const [first, second] = items();
		Object.assign(first, { text: 'Frankrijk', value: 'fr' });
		Object.assign(second, { text: 'Nederland', value: 'nl' });
		await expect.poll(checked).toEqual(['nl']);
		expect(second.selected).toBe(true);
	});

	it('goes with read-only and opens again after it', async () => {
		await render();
		await open();
		el.readonly = true;
		await waitForUpdate(el);
		el.readonly = false;
		await waitForUpdate(el);
		await open();
		expect(dialog().open).toBe(true);
	});

	it('can be typed in right after the screen grew with the sheet open', async () => {
		await render();
		await open();
		await page.viewport(1280, 800);
		await expect.poll(() => el.shadowRoot!.activeElement?.matches('.token-field__input')).toBe(true);
		await userEvent.keyboard('du');
		await expect.poll(() => el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!.value).toBe('du');
		await page.viewport(390, 800);
	});

	it('stays open while the app leaves the menu out for a moment', async () => {
		await render('no-filter');
		await open();
		await userEvent.keyboard('x');
		const menu = el.querySelector('nldd-menu')!;
		menu.remove();
		await settle(60);
		el.append(menu);
		await settle(60);
		await userEvent.keyboard('yz');
		expect(el.shadowRoot!.querySelector('dialog')!.open).toBe(true);
		expect(sheet().input!.value).toBe('xyz');
		expect(items()[0].getBoundingClientRect().height).toBeGreaterThan(0);
		// The first one empties the search.
		await userEvent.keyboard('{Escape}{Escape}');
		await expect.poll(() => el.shadowRoot!.querySelector('dialog')!.open).toBe(false);
		await userEvent.keyboard('n');
		await expect.poll(() => sheet().input!.value).toContain('n');
	});

	it('gives the focus back in a field that takes text, also with the menu away', async () => {
		await render('allow-custom');
		await open();
		el.querySelector('nldd-menu')!.remove();
		await settle(60);
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => el.shadowRoot!.querySelector('dialog')!.open).toBe(false);
		await userEvent.keyboard('z');
		await expect.poll(() => sheet().input!.value).toBe('z');
	});
});
