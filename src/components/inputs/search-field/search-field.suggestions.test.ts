import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, nextFrames, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import type { NLDDSearchField } from './search-field.js';
import type { NLDDMenu, NLDDMenuItem } from '../../actions/menu/menu.js';
import './search-field.js';

describe('nldd-search-field with suggestions', () => {
	let el: HTMLElement;
	let field: NLDDSearchField;
	let menu: NLDDMenu;
	let input: HTMLInputElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const ITEMS = '<nldd-menu-item text="Ministerie van BZK" value="bzk"></nldd-menu-item><nldd-menu-item text="Belastingdienst" value="bd"></nldd-menu-item>';

	const mount = async (items = ITEMS): Promise<void> => {
		el = await fixture<HTMLElement>(`<div><nldd-search-field accessible-label="Zoek op opdrachtgever"><nldd-menu slot="suggestions">${items}</nldd-menu></nldd-search-field><button>Verder</button></div>`);
		field = el.querySelector('nldd-search-field')!;
		menu = el.querySelector('nldd-menu')!;
		await waitForUpdate(field);
		input = field.shadowRoot!.querySelector('input')!;
		field.focus();
	};
	const isOpen = () => menu.matches(':popover-open');
	const settle = async () => { await nextFrames(); await waitForUpdate(field); };
	const press = async (keys: string) => { await userEvent.keyboard(keys); await settle(); };
	const highlighted = () => menu.getHighlighted()?.text ?? null;

	it('is a plain search input without suggestions', async () => {
		el = await fixture<HTMLElement>('<nldd-search-field></nldd-search-field>');
		const plain = el.shadowRoot!.querySelector('input')!;
		expect(plain.type).toBe('search');
		expect(plain.hasAttribute('role')).toBe(false);
		expect(plain.hasAttribute('aria-expanded')).toBe(false);
	});

	it('is a combobox that says whether its list is open', async () => {
		await mount();
		expect(input.getAttribute('role')).toBe('combobox');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		await press('min');
		expect(input.getAttribute('aria-expanded')).toBe('true');
		expect(isOpen()).toBe(true);
	});

	it('stays closed on focus, and without anything to suggest', async () => {
		await mount('');
		expect(isOpen()).toBe(false);
		await press('min');
		expect(isOpen()).toBe(false);
	});

	it('opens when a server sends suggestions later, and closes when they go', async () => {
		await mount('');
		await press('min');
		menu.innerHTML = ITEMS;
		await settle();
		expect(isOpen()).toBe(true);
		menu.innerHTML = '';
		await settle();
		expect(isOpen()).toBe(false);
		menu.innerHTML = ITEMS;
		await settle();
		expect(isOpen()).toBe(true);
	});

	it('leaves out nothing itself', async () => {
		await mount();
		await press('xyz');
		expect([...menu.querySelectorAll<NLDDMenuItem>('nldd-menu-item')].filter((item) => !item.hidden)).toHaveLength(2);
	});

	it('searches for the typed text on Enter until an arrow key', async () => {
		await mount();
		const search = vi.fn();
		const select = vi.fn();
		field.addEventListener('search', search);
		menu.addEventListener('select', select);
		await press('min');
		expect(highlighted()).toBeNull();
		await press('{Enter}');
		expect(search).toHaveBeenCalledTimes(1);
		expect(select).not.toHaveBeenCalled();
		expect(isOpen()).toBe(false);
	});

	it('chooses the active suggestion on Enter and leaves the value alone', async () => {
		await mount();
		const search = vi.fn();
		const chosen: string[] = [];
		field.addEventListener('search', search);
		menu.addEventListener('select', (event) => chosen.push((event.target as NLDDMenuItem).value));
		await press('min');
		await press('{ArrowDown}{ArrowDown}');
		expect(highlighted()).toBe('Belastingdienst');
		expect(input.ariaActiveDescendantElement).toBe(menu.querySelectorAll('nldd-menu-item')[1]);
		await press('{Enter}');
		expect(chosen).toEqual(['bd']);
		expect(search).not.toHaveBeenCalled();
		expect(field.value).toBe('min');
		expect(isOpen()).toBe(false);
		expect(deepActiveElement()).toBe(input);
	});

	it('searches again after another letter', async () => {
		await mount();
		await press('min');
		await press('{ArrowDown}');
		expect(highlighted()).toBe('Ministerie van BZK');
		await press('i');
		expect(highlighted()).toBeNull();
		expect(input.ariaActiveDescendantElement).toBeNull();
	});

	it('chooses on a click and keeps the focus in the field', async () => {
		await mount();
		const select = vi.fn();
		menu.addEventListener('select', select);
		await press('min');
		await userEvent.click(menu.querySelector('nldd-menu-item')!);
		await settle();
		expect(select).toHaveBeenCalledTimes(1);
		expect(isOpen()).toBe(false);
		expect(deepActiveElement()).toBe(input);
	});

	it('leaves the focus where the app put it on a choice', async () => {
		await mount();
		const next = el.querySelector('button')!;
		menu.querySelector('nldd-menu-item')!.addEventListener('select', () => next.focus());
		await press('min');
		await press('{ArrowDown}{Enter}');
		expect(document.activeElement).toBe(next);
	});

	it('closes on Escape first, stays closed, and clears on the next', async () => {
		await mount();
		const outside = vi.fn();
		el.addEventListener('keydown', outside);
		await press('min');
		outside.mockClear();
		await press('{Escape}');
		expect(isOpen()).toBe(false);
		expect(field.value).toBe('min');
		expect(outside).not.toHaveBeenCalled();
		menu.append(document.createElement('nldd-menu-item'));
		await settle();
		expect(isOpen()).toBe(false);
		await press('{Escape}');
		expect(field.value).toBe('');
	});

	it('opens again on an arrow key', async () => {
		await mount();
		await press('min');
		await press('{Escape}');
		await press('{ArrowDown}');
		expect(isOpen()).toBe(true);
	});

	it('closes when the focus leaves', async () => {
		await mount();
		await press('min');
		el.querySelector('button')!.focus();
		await settle();
		expect(isOpen()).toBe(false);
	});

	it('closes when the app clears the value on a choice', async () => {
		await mount();
		menu.addEventListener('select', () => { field.value = ''; });
		await press('min');
		await press('{ArrowDown}{Enter}');
		expect(input.value).toBe('');
		expect(isOpen()).toBe(false);
	});
});
