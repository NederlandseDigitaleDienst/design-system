import { page, userEvent } from 'vitest/browser';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../../../test-utils.js';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import type { NLDDComboBox } from './combo-box.js';
import type { NLDDFieldSheet } from '../field-sheet/field-sheet.js';
import type { NLDDMenu, NLDDMenuItem } from '../../actions/menu/menu.js';
import '../../../assets/styles/theme-base.css';
import './combo-box.js';
import '../../layout/sheet/sheet.js';

const OPTIONS = `<nldd-menu>
	<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item>
	<nldd-menu-item text="België" value="be"></nldd-menu-item>
	<nldd-menu-item text="Duitsland" value="de"></nldd-menu-item>
</nldd-menu>`;

const settle = (ms = 0): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('nldd-combo-box on a small screen', () => {
	const own = { width: window.innerWidth, height: window.innerHeight };
	let el: NLDDComboBox;

	beforeAll(() => page.viewport(390, 800));
	afterAll(() => page.viewport(own.width, own.height));
	afterEach(() => cleanup(el));

	const render = async (attrs = '', menu = OPTIONS): Promise<void> => {
		el = await fixture<NLDDComboBox>(`<nldd-combo-box accessible-label="Land" ${attrs}>${menu}</nldd-combo-box>`);
		await waitForUpdate(el);
	};
	const input = (): HTMLInputElement => el.shadowRoot!.querySelector('.combo-box__input')!;
	const sheet = (): NLDDFieldSheet => el.shadowRoot!.querySelector('nldd-field-sheet')!;
	const dialog = (): HTMLDialogElement => sheet().shadowRoot!.querySelector('dialog')!;
	const menu = (): NLDDMenu => el.querySelector('nldd-menu')!;
	const items = (): NLDDMenuItem[] => [...el.querySelectorAll<NLDDMenuItem>('nldd-menu-item')];
	const active = (): Element | null | undefined => sheet().input?.ariaActiveDescendantElement;
	const open = async (): Promise<void> => {
		input().focus();
		input().click();
		await expect.poll(() => active() ?? null).not.toBeNull();
		await expect.poll(() => sheet().input!.getRootNode() instanceof ShadowRoot && sheet().shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
	};
	const type = (text: string): void => {
		sheet().input!.value = text;
		sheet().input!.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
	};
	const closed = (): Promise<void> => expect.poll(() => dialog().open).toBe(false) as unknown as Promise<void>;
	const events = (): string[] => {
		const seen: string[] = [];
		for (const type of ['input', 'change', 'open', 'close', 'query', 'closed', 'search', 'dismiss']) {
			el.parentElement!.addEventListener(type, (event) => seen.push(`${type}:${(event as CustomEvent).detail?.value ?? ''}`));
		}
		return seen;
	};

	it.each(['insertFromPaste', 'historyUndo'])('leaves text from %s in the field and stays closed', async (inputType) => {
		await render('allow-custom');
		input().focus();
		input().value = 'Bel';
		input().dispatchEvent(new InputEvent('input', { inputType, data: null, bubbles: true, composed: true }));
		await settle(100);
		expect(dialog().open).toBe(false);
		expect(el.text).toBe('Bel');
	});

	it('opens on a tap and not on focus', async () => {
		await render();
		el.focus();
		await settle(50);
		expect(dialog().open).toBe(false);
		expect(input().inputMode).toBe('none');
		await userEvent.click(input());
		await expect.poll(() => dialog().open).toBe(true);
		await userEvent.keyboard('{Escape}');
		await closed();
		expect(input().getAttribute('aria-haspopup')).toBe('dialog');
		await open();
		expect(input().getAttribute('aria-expanded')).toBe('true');
		expect(sheet().shadowRoot!.querySelector('nldd-top-title-bar')!.text).toBe('Land');
		expect(menu().matches(':popover-open')).toBe(false);
		expect(items()[0].getBoundingClientRect().height).toBeGreaterThan(0);
	});

	it('opens from the button and with the arrow key', async () => {
		await render();
		el.shadowRoot!.querySelector<HTMLElement>('.combo-box__picker-button nldd-icon-button')!.click();
		await expect.poll(() => dialog().open).toBe(true);
		await userEvent.keyboard('{Escape}');
		await closed();
		el.focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.poll(() => dialog().open).toBe(true);
	});

	it('chooses an option on a tap, closes and gives the focus back', async () => {
		await render();
		const seen = events();
		await open();
		await userEvent.click(items()[1]);
		await closed();
		expect(el.value).toBe('be');
		await expect.poll(() => input().value).toBe('België');
		expect(seen).toEqual(['change:be']);
		expect(el.shadowRoot!.activeElement).toBe(input());
	});

	it('filters what you type in the sheet, and keeps the field as it is until you choose', async () => {
		await render('value="nl"');
		const seen = events();
		await open();
		await userEvent.keyboard('du');
		await expect.poll(() => active()).toBe(items()[2]);
		expect(items().map((item) => item.hidden)).toEqual([true, true, false]);
		expect(input().value).toBe('Nederland');
		await userEvent.keyboard('{Enter}');
		await closed();
		expect(el.value).toBe('de');
		expect(seen).toEqual(['input:d', 'input:du', 'change:de']);
		expect(items().every((item) => !item.hidden)).toBe(true);
	});

	it('starts on the current choice, with a check mark while the sheet is open', async () => {
		await render('value="be"');
		await open();
		expect(active()).toBe(items()[1]);
		expect(items()[1].getAttribute('aria-selected')).toBe('true');
		expect(items()[1].shadowRoot!.querySelector('nldd-icon[icon="check-mark"]')).not.toBeNull();
		expect(items()[0].shadowRoot!.querySelector('nldd-icon[icon="check-mark"]')).toBeNull();
		await userEvent.keyboard('{Escape}');
		await closed();
		expect(items()[1].selected).toBe(false);
		expect(el.value).toBe('be');
	});

	it('goes on with what is typed in the field on the page', async () => {
		await render('value="nl"');
		el.focus();
		await userEvent.keyboard('b');
		await expect.poll(() => dialog().open).toBe(true);
		await expect.poll(() => sheet().input!.value).toBe('b');
		expect(input().value).toBe('Nederland');
		expect(items()[1].hidden).toBe(false);
		expect(items()[2].hidden).toBe(true);
	});

	it('clears the search with Escape first, and then closes', async () => {
		await render();
		await open();
		await userEvent.keyboard('du{Escape}');
		expect(sheet().input!.value).toBe('');
		expect(dialog().open).toBe(true);
		expect(items().every((item) => !item.hidden)).toBe(true);
		await userEvent.keyboard('{Escape}');
		await closed();
	});

	it('offers a value of its own above the options with allow-custom', async () => {
		await render('allow-custom');
		const seen = events();
		await open();
		await userEvent.keyboard('land');
		const custom = (): NLDDMenuItem => el.shadowRoot!.querySelector('nldd-menu[data-custom] nldd-menu-item')!;
		await expect.poll(() => custom()?.text).toBe('Gebruik "land"');
		expect(custom().getBoundingClientRect().top).toBeLessThan(items()[0].getBoundingClientRect().top);
		expect(active()).toBe(items()[0]);
		await userEvent.keyboard('{ArrowUp}');
		await expect.poll(() => active()).toBe(custom());
		await userEvent.keyboard('{ArrowDown}');
		await expect.poll(() => active()).toBe(items()[0]);
		await userEvent.keyboard('x');
		await expect.poll(() => active()).toBe(custom());
		expect(menu().getBoundingClientRect().height).toBe(0);
		await userEvent.keyboard('{Enter}');
		await closed();
		expect(el.value).toBe('landx');
		expect(input().value).toBe('landx');
		expect(seen.at(-1)).toBe('change:landx');
	});

	it('offers no value of its own for the name of an option, or without allow-custom', async () => {
		await render('allow-custom');
		await open();
		await userEvent.keyboard('belgie');
		await settle(50);
		expect(el.shadowRoot!.querySelector('nldd-menu[data-custom]')).toBeNull();
	});

	it('asks for a search term while a server has sent nothing, and shows what comes in', async () => {
		await render('no-filter', '<nldd-menu></nldd-menu>');
		await userEvent.click(input());
		await expect.poll(() => sheet().shadowRoot!.querySelector('.field-sheet__prompt nldd-inline-dialog')?.getAttribute('text')).toBe('Vul een zoekterm in');
		await expect.poll(() => sheet().shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
		await userEvent.keyboard('u');
		menu().innerHTML = '<nldd-menu-item text="Utrecht" value="u"></nldd-menu-item>';
		await expect.poll(() => active()).toBe(items()[0]);
		await userEvent.keyboard('{Enter}');
		await closed();
		expect(el.value).toBe('u');
	});

	it('leaves the sheet around it open', async () => {
		el = await fixture<NLDDComboBox>(`<nldd-sheet accessible-label="Adres"><nldd-combo-box accessible-label="Land">${OPTIONS}</nldd-combo-box></nldd-sheet>`);
		const outer = el as unknown as HTMLElement & { open: boolean; show(): void };
		el = outer.querySelector('nldd-combo-box')!;
		await waitForUpdate(el);
		outer.show();
		await settle(400);
		const seen: string[] = [];
		outer.addEventListener('close', () => seen.push('close'));
		await open();
		sheet().shadowRoot!.querySelector('nldd-top-title-bar')!.shadowRoot!.querySelector<HTMLElement>('.top-title-bar__dismiss-button nldd-button')!.click();
		await closed();
		expect(outer.open).toBe(true);
		expect(seen).toEqual([]);
		cleanup(outer);
	});

	it('does not submit the form with an Enter that finds nothing', async () => {
		el = await fixture<NLDDComboBox>(`<form><nldd-combo-box accessible-label="Land">${OPTIONS}</nldd-combo-box></form>`);
		const form = el as unknown as HTMLFormElement;
		el = form.querySelector('nldd-combo-box')!;
		await waitForUpdate(el);
		let submits = 0;
		form.addEventListener('submit', (event) => { event.preventDefault(); submits++; });
		await open();
		await userEvent.keyboard('zzz{Enter}');
		await settle(50);
		expect(submits).toBe(0);
		expect(dialog().open).toBe(true);
	});

	it('is a menu under the field again on a wider screen', async () => {
		await render();
		await open();
		await page.viewport(1000, 800);
		await expect.poll(() => el.shadowRoot!.querySelector('nldd-field-sheet')).toBeNull();
		expect(menu().hasAttribute('popover')).toBe(true);
		el.focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.poll(() => menu().matches(':popover-open')).toBe(true);
		expect(input().inputMode).toBe('');
		await page.viewport(390, 800);
		await expect.poll(() => el.shadowRoot!.querySelector('nldd-field-sheet')).not.toBeNull();
	});

	it('stays a plain field while readonly', async () => {
		await render('value="nl" readonly');
		await userEvent.click(input());
		await settle(50);
		expect(el.shadowRoot!.querySelector('nldd-field-sheet')).toBeNull();
		expect(menu().matches(':popover-open')).toBe(false);
	});

	describe('opened with a tap', () => {
		beforeEach(_resetInputModalityForTesting);
		afterEach(_resetInputModalityForTesting);

		const tap = async (pointerType = 'touch'): Promise<void> => {
			input().dispatchEvent(new PointerEvent('pointerdown', { pointerType, bubbles: true, composed: true }));
			input().focus();
			input().click();
			await expect.poll(() => sheet().shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
			await settle(50);
		};
		const highlighted = (): Element[] => [...el.querySelectorAll('[highlighted]'), ...el.shadowRoot!.querySelectorAll('[highlighted]')];

		it.each(['touch', 'pen'])('highlights nothing and checks the current choice (%s)', async (pointerType) => {
			await render('value="de"');
			await tap(pointerType);
			expect(highlighted()).toEqual([]);
			expect(active() ?? null).toBeNull();
			expect(items()[2].selected).toBe(true);
			await userEvent.keyboard('n');
			await settle(50);
			expect(highlighted()).toEqual([]);
		});

		it('chooses nothing with Enter, also for an option in full', async () => {
			await render('', '<nldd-menu><nldd-menu-item text="Niger"></nldd-menu-item><nldd-menu-item text="Nigeria"></nldd-menu-item></nldd-menu>');
			await tap();
			await userEvent.keyboard('Niger');
			const seen = events();
			await userEvent.keyboard('{Enter}');
			await settle(50);
			expect(dialog().open).toBe(true);
			expect(sheet().shadowRoot!.activeElement).toBeNull();
			expect(items().every((item) => !item.hidden)).toBe(true);
			expect(el.value).toBe('');
			expect(seen).toEqual([]);
			items()[1].shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
			await closed();
			expect(el.value).toBe('Nigeria');
		});

		it('leaves a typed value to a tap as well', async () => {
			await render('allow-custom');
			await tap();
			await userEvent.keyboard('Mars{Enter}');
			await settle(50);
			expect(highlighted()).toEqual([]);
			expect(dialog().open).toBe(true);
			expect(el.value).toBe('');
		});

		it('keeps a pressed option from turning into the highlighted one', async () => {
			await render();
			await tap();
			items()[1].shadowRoot!.querySelector('.menu__item')!.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
			items()[1].dispatchEvent(new MouseEvent('mouseenter'));
			expect(highlighted()).toEqual([]);
		});

		it('highlights from the current choice on with the arrow keys', async () => {
			await render('value="nl"');
			await tap();
			await userEvent.keyboard('{ArrowDown}');
			expect(highlighted()).toEqual([items()[1]]);
			await userEvent.keyboard('{Enter}');
			await closed();
			expect(el.value).toBe('be');
			expect(items().some((item) => item.selected)).toBe(false);
		});
	});

	describe('while something changes around it', () => {
		const marked = (): string[] => items().filter((item) => item.selected).map((item) => item.text);
		const tap = (target: Element, detail = 1): boolean =>
			target.dispatchEvent(new MouseEvent('click', { detail, bubbles: true, composed: true, cancelable: true }));

		it('closes when the field is disabled: no tap would reach it any more', async () => {
			await render();
			await open();
			el.disabled = true;
			await closed();
		});

		it('goes with read-only, and opens again after it', async () => {
			await render();
			await open();
			el.readonly = true;
			await waitForUpdate(el);
			expect(sheet()).toBeNull();
			expect(el.shadowRoot!.activeElement).toBe(input());
			el.readonly = false;
			await waitForUpdate(el);
			await open();
			expect(dialog().open).toBe(true);
		});

		it('is an ordinary field until there is a menu', async () => {
			await render('', '');
			expect(input().inputMode).toBe('');
			el.innerHTML = OPTIONS;
			await expect.poll(() => input().inputMode).toBe('none');
			await open();
		});

		it('marks the option that has the value, also in elements that are used again', async () => {
			await render('value="nl" no-filter');
			await open();
			expect(marked()).toEqual(['Nederland']);
			const [first, second] = items();
			Object.assign(first, { text: 'Frankrijk', value: 'fr' });
			Object.assign(second, { text: 'Nederland', value: 'nl' });
			await expect.poll(marked).toEqual(['Nederland']);
			menu().innerHTML = '<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="Italië" value="it"></nldd-menu-item>';
			await expect.poll(marked).toEqual(['Nederland']);
			el.value = 'it';
			await expect.poll(marked).toEqual(['Italië']);
		});

		it('leaves out the second tap of a double tap, and one while it closes', async () => {
			await render();
			input().click();
			await expect.poll(() => dialog().open).toBe(true);
			const seen = events();
			const press = (index: number, detail?: number): boolean => tap(items()[index].shadowRoot!.querySelector('.menu__item')!, detail);
			press(1, 2);
			expect(seen).toEqual([]);
			await settle(450);
			press(1);
			press(2);
			await closed();
			expect(seen.filter((event) => event.startsWith('change'))).toEqual(['change:be']);
			expect(el.value).toBe('be');
		});

		it('holds a custom value to its maxlength', async () => {
			await render('allow-custom maxlength="5"');
			await open();
			expect(sheet().input!.maxLength).toBe(5);
		});

		it('opens again after the field was moved with its sheet open', async () => {
			await render();
			await open();
			const box = document.createElement('div');
			el.parentElement!.append(box);
			box.append(el);
			await waitForUpdate(el);
			expect(dialog().open).toBe(false);
			await open();
			expect(dialog().matches(':modal')).toBe(true);
		});
	});

	it('starts afresh after read-only took a sheet that was closing', async () => {
		await render();
		await open();
		sheet().hide();
		el.readonly = true;
		await waitForUpdate(el);
		el.readonly = false;
		await waitForUpdate(el);
		await open();
		// Longer than a close may take.
		await settle(1200);
		expect(dialog().open).toBe(true);
		expect(input().getAttribute('aria-expanded')).toBe('true');
	});

	it('scrolls to the choice after a search that found nothing', async () => {
		await render('value="60"', `<nldd-menu>${Array.from({ length: 80 }, (_, i) => `<nldd-menu-item text="Optie ${i}" value="${i}"></nldd-menu-item>`).join('')}</nldd-menu>`);
		await open();
		await expect.poll(() => dialog().scrollTop).toBeGreaterThan(500);
		type('zzz');
		await settle(100);
		sheet().hide();
		await closed();
		await open();
		await expect.poll(() => dialog().scrollTop).toBeGreaterThan(500);
	});

	it('searches on in a menu that took the place of the other', async () => {
		await render();
		await open();
		type('ned');
		const next = document.createElement('nldd-menu');
		next.innerHTML = '<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="Spanje" value="es"></nldd-menu-item>';
		menu().replaceWith(next);
		await expect.poll(() => [...next.querySelectorAll('nldd-menu-item')].map((item) => item.hidden)).toEqual([false, true]);
	});

	it('can be typed in right after the screen grew with the sheet open', async () => {
		await render();
		await open();
		await page.viewport(1280, 800);
		await expect.poll(() => el.shadowRoot!.activeElement?.matches('.combo-box__input')).toBe(true);
		await userEvent.keyboard('du');
		await expect.poll(() => el.shadowRoot!.querySelector<HTMLInputElement>('.combo-box__input')!.value).toBe('du');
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
		expect(sheet().shadowRoot!.querySelector('dialog')!.open).toBe(true);
		expect(sheet().input!.value).toBe('xyz');
		expect(items()[0].getBoundingClientRect().height).toBeGreaterThan(0);
		// The first one empties the search.
		await userEvent.keyboard('{Escape}{Escape}');
		await expect.poll(() => sheet().shadowRoot!.querySelector('dialog')!.open).toBe(false);
		await userEvent.keyboard('n');
		await expect.poll(() => sheet().input!.value).toContain('n');
	});

	it('gives the focus back in a field that takes text, also with the menu away', async () => {
		await render('allow-custom');
		await open();
		el.querySelector('nldd-menu')!.remove();
		await settle(60);
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => sheet().shadowRoot!.querySelector('dialog')!.open).toBe(false);
		await userEvent.keyboard('z');
		await expect.poll(() => sheet().input!.value).toBe('z');
	});
});
