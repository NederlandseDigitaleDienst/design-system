import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate, installUniversalReset, until, reduceMotion } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './menu.js';
import { wrapUiText } from '../../../utilities/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../utilities/text-wrap.fixtures.js';
import '../button/button.js';
import '../../layout/sheet/sheet.js';
import { userEvent } from 'vitest/browser';
import { deepActiveElement } from '../../../utilities/focus-deep-active-element.js';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import '../../inputs/combo-box/combo-box.js';
import '../../inputs/token-field/token-field.js';
import { pointInPolygon, wedge, apexAt, STALL_DISMISS_MS, SafeTriangleController } from './menu.safe-triangle.js';
import { menuItemFromPoint } from './menu.pointer.js';
import variablesCss from '../../../assets/styles/theme-base.css?inline';

function getButton(el: Element): HTMLElement {
	return el.shadowRoot?.querySelector('button') as HTMLElement;
}

describe('nldd-menu', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-menu></nldd-menu>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders slotted menu items', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		expect(el.querySelectorAll('nldd-menu-item').length).toBe(2);
	});

	it('renders slotted divider', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		expect(el.querySelector('nldd-menu-divider')).not.toBeNull();
	});

	it('wraps around at bottom with ArrowDown', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[0]), 'focus');
		getButton(items[items.length - 1]).focus();
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('wraps around at top with ArrowUp', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[items.length - 1]), 'focus');
		getButton(items[0]).focus();
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('focuses first item with ArrowDown when nothing focused', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[0]), 'focus');
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('focuses last item with ArrowUp when nothing focused', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[items.length - 1]), 'focus');
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('focuses first item with Home', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
				<nldd-menu-item text="Item 3"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[0]), 'focus');
		getButton(items[items.length - 1]).focus();
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('focuses last item with End', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item 1"></nldd-menu-item>
				<nldd-menu-item text="Item 2"></nldd-menu-item>
				<nldd-menu-item text="Item 3"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		const spy = vi.spyOn(getButton(items[items.length - 1]), 'focus');
		getButton(items[0]).focus();
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
		expect(spy).toHaveBeenCalled();
	});

	it('pins --_menu-width, --_menu-min-width and --_menu-max-width to an explicit width, and clears all three when unset', async () => {
		el = await fixture('<nldd-menu width="320px"><nldd-menu-item text="Item"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_menu-width')).toBe('320px');
		expect(el.style.getPropertyValue('--_menu-min-width')).toBe('320px');
		expect(el.style.getPropertyValue('--_menu-max-width')).toBe('320px');
		(el as unknown as { width: string }).width = '';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_menu-width')).toBe('');
		expect(el.style.getPropertyValue('--_menu-min-width')).toBe('');
		expect(el.style.getPropertyValue('--_menu-max-width')).toBe('');
	});
});

describe('nldd-menu-item', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-menu-item></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('reflects text attribute', async () => {
		el = await fixture('<nldd-menu-item text="Bewerk"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.getAttribute('text')).toBe('Bewerk');
	});

	it('renders the icon when the icon attribute is set', async () => {
		el = await fixture('<nldd-menu-item text="Save" icon="file"></nldd-menu-item>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('nldd-icon[icon="file"]');
		expect(icon?.closest<HTMLElement>('.menu__item-icon')?.hidden).toBe(false);
	});

	it('hides the icon box when there is no icon', async () => {
		el = await fixture('<nldd-menu-item text="Save"></nldd-menu-item>');
		await waitForUpdate(el);
		const cell = el.shadowRoot!.querySelector<HTMLElement>('.menu__item-icon')!;
		expect(cell.hidden).toBe(true);
		expect(getComputedStyle(cell).display).toBe('none');
	});

	it('shows an icon from the icon slot, over the icon attribute', async () => {
		el = await fixture('<nldd-menu-item text="Save" icon="file"><img slot="icon" alt=""></nldd-menu-item>');
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="icon"]')!;
		expect(slot.assignedElements()).toEqual([el.querySelector('img')]);
		expect(slot.closest<HTMLElement>('.menu__item-icon')!.hidden).toBe(false);
	});

	it('reflects details attribute', async () => {
		el = await fixture('<nldd-menu-item details="Cmd+S"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.getAttribute('details')).toBe('Cmd+S');
	});

	it('defaults type to button, without writing the default to the DOM', async () => {
		el = await fixture('<nldd-menu-item></nldd-menu-item>');
		await waitForUpdate(el);
		expect((el as unknown as { type: string }).type).toBe('button');
		expect(el.hasAttribute('type')).toBe(false);
	});

	it('reflects type checkbox', async () => {
		el = await fixture('<nldd-menu-item type="checkbox"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.getAttribute('type')).toBe('checkbox');
	});

	it('reflects type radio', async () => {
		el = await fixture('<nldd-menu-item type="radio"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.getAttribute('type')).toBe('radio');
	});

	it('defaults selected to false', async () => {
		el = await fixture('<nldd-menu-item></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.hasAttribute('selected')).toBe(false);
	});

	it('reflects selected attribute', async () => {
		el = await fixture('<nldd-menu-item type="checkbox" selected></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.hasAttribute('selected')).toBe(true);
	});

	it('defaults disabled to false', async () => {
		el = await fixture('<nldd-menu-item></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.hasAttribute('disabled')).toBe(false);
	});

	it('reflects disabled attribute', async () => {
		el = await fixture('<nldd-menu-item disabled></nldd-menu-item>');
		await waitForUpdate(el);
		expect(el.hasAttribute('disabled')).toBe(true);
	});

	it('dispatches select event on click', async () => {
		el = await fixture('<nldd-menu-item text="Item"></nldd-menu-item>');
		await waitForUpdate(el);
		let fired = false;
		el.addEventListener('select', () => { fired = true; });
		getButton(el)?.click();
		expect(fired).toBe(true);
	});

	it('does not dispatch select when disabled', async () => {
		el = await fixture('<nldd-menu-item text="Item" disabled></nldd-menu-item>');
		await waitForUpdate(el);
		let fired = false;
		el.addEventListener('select', () => { fired = true; });
		getButton(el)?.click();
		expect(fired).toBe(false);
	});

	// A menu role promises there is a menu around you. An item on its own cannot
	// make that true, so it stays a plain button until a menu claims it. The
	// overflow declaration inside an nldd-toolbar-item is exactly such an item.
	it('carries no menu role until a menu claims it', async () => {
		el = await fixture('<nldd-menu-item text="Item"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(getButton(el).hasAttribute('role')).toBe(false);
	});

	it('renders role menuitem for default type inside a menu', async () => {
		el = await fixture('<nldd-menu open><nldd-menu-item text="Item"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item') as HTMLElement;
		await waitForUpdate(item);
		expect(getButton(item).getAttribute('role')).toBe('menuitem');
	});

	it('renders role menuitemcheckbox for type checkbox inside a menu', async () => {
		el = await fixture('<nldd-menu open><nldd-menu-item type="checkbox" text="Item"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item') as HTMLElement;
		await waitForUpdate(item);
		expect(getButton(item).getAttribute('role')).toBe('menuitemcheckbox');
	});

	it('renders role menuitemradio for type radio inside a menu', async () => {
		el = await fixture('<nldd-menu open><nldd-menu-item type="radio" text="Item"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item') as HTMLElement;
		await waitForUpdate(item);
		expect(getButton(item).getAttribute('role')).toBe('menuitemradio');
	});

	it('sets aria-checked for checkbox type inside a menu', async () => {
		el = await fixture('<nldd-menu open><nldd-menu-item type="checkbox" selected text="Item"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item') as HTMLElement;
		await waitForUpdate(item);
		expect(getButton(item).getAttribute('aria-checked')).toBe('true');
	});

	it('leaves aria-checked off an unclaimed checkbox item', async () => {
		el = await fixture('<nldd-menu-item type="checkbox" selected text="Item"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(getButton(el).hasAttribute('aria-checked')).toBe(false);
	});

	it('does not set aria-checked for default type', async () => {
		el = await fixture('<nldd-menu-item text="Item"></nldd-menu-item>');
		await waitForUpdate(el);
		expect(getButton(el).getAttribute('aria-checked')).toBeNull();
	});
});

describe('nldd-menu-item href (link items)', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const action = (item: Element): HTMLElement => item.shadowRoot?.querySelector('.menu__item') as HTMLElement;

	it('renders a button item with an href as an anchor link', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Profiel" href="/profiel"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item')!;
		const a = action(item);
		expect(a.tagName).toBe('A');
		expect(a.getAttribute('href')).toBe('/profiel');
		expect(a.getAttribute('role')).toBe('menuitem');
		expect(item.shadowRoot!.querySelector('button.menu__item')).toBeNull();
		expect(a.querySelector('.menu__item-text')?.textContent).toBe('Profiel');
	});

	const pressSpace = async (variant: string, repeat = false, moveAway = false): Promise<{ selected: number; clicked: number; prevented: boolean }> => {
		el = await fixture(`<nldd-menu variant="${variant}"><nldd-menu-item text="Nieuw bericht"></nldd-menu-item><nldd-menu-item text="Instellingen" href="#instellingen"></nldd-menu-item></nldd-menu>`);
		(el as HTMLElement).showPopover();
		await waitForUpdate(el);
		const item = el.querySelectorAll('nldd-menu-item')[1] as HTMLElement;
		const a = action(item);
		let selected = 0;
		let clicked = 0;
		el.addEventListener('select', () => selected++);
		a.addEventListener('click', (event) => { clicked++; event.preventDefault(); });
		item.focus();
		await waitForUpdate(el);
		const space = new KeyboardEvent('keydown', { key: ' ', repeat, bubbles: true, composed: true, cancelable: true });
		a.dispatchEvent(space);
		if (moveAway) (el.querySelectorAll('nldd-menu-item')[0] as HTMLElement).focus();
		a.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, composed: true, cancelable: true }));
		return { selected, clicked, prevented: space.defaultPrevented };
	};

	it('chooses a link item with Space, as it does a button item', async () => {
		expect(await pressSpace('menu')).toEqual({ selected: 1, clicked: 1, prevented: true });
	});

	it('does not follow a link again while Space is held, nor scroll the page', async () => {
		expect(await pressSpace('menu', true)).toEqual({ selected: 0, clicked: 0, prevented: true });
	});

	it('chooses nothing when focus moves away before Space comes up', async () => {
		expect(await pressSpace('menu', false, true)).toEqual({ selected: 0, clicked: 0, prevented: true });
	});

	it('leaves Space on a link in a navigation menu to the browser', async () => {
		expect(await pressSpace('navigation')).toEqual({ selected: 0, clicked: 0, prevented: false });
	});

	it('opens in a new tab with target, and says so to a screen reader', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Handleiding" href="/handleiding" target="_blank" rel="help"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const a = action(el.querySelector('nldd-menu-item')!);
		expect(a.getAttribute('target')).toBe('_blank');
		expect(a.getAttribute('rel')).toBe('help noopener noreferrer');
		expect(a.querySelector('.menu__link-hint')?.textContent).toBe(', opent in nieuw tabblad');
	});

	it('says an item goes to another website, and nothing for a link on the page itself', async () => {
		el = await fixture(`<nldd-menu>
			<nldd-menu-item text="Elders" href="https://example.org/"></nldd-menu-item>
			<nldd-menu-item text="Hier" href="/hier"></nldd-menu-item>
		</nldd-menu>`);
		await waitForUpdate(el);
		const [elders, hier] = [...el.querySelectorAll('nldd-menu-item')].map(action);
		expect(elders.querySelector('.menu__link-hint')?.textContent).toBe(', andere website');
		expect(hier.querySelector('.menu__link-hint')).toBeNull();
		expect(hier.hasAttribute('target')).toBe(false);
		expect(hier.hasAttribute('rel')).toBe(false);
	});

	it('sets aria-current="page" on a selected link item', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Home" href="/" selected></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		expect(action(el.querySelector('nldd-menu-item')!).getAttribute('aria-current')).toBe('page');
	});

	it('ignores href for checkbox and radio items (stays a button)', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="A" type="checkbox" href="/a"></nldd-menu-item>
				<nldd-menu-item text="B" type="radio" href="/b"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		expect(action(items[0]).tagName).toBe('BUTTON');
		expect(action(items[1]).tagName).toBe('BUTTON');
	});

	it('ignores href on a submenu opener (stays a button)', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Parent" href="/parent">
					<nldd-menu>
						<nldd-menu-item text="Child"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const parent = el.querySelector('nldd-menu-item')!;
		await (parent as { updateComplete?: Promise<unknown> }).updateComplete;
		expect(action(parent).tagName).toBe('BUTTON');
	});

	it('renders a disabled href item as a disabled button, not a link', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="X" href="/x" disabled></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const a = action(el.querySelector('nldd-menu-item')!);
		expect(a.tagName).toBe('BUTTON');
		expect(a.hasAttribute('disabled')).toBe(true);
	});

	it('sanitizes a dangerous href: a javascript: URL falls back to a button with no link', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="X" href="javascript:alert(1)"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item')!;
		// Blocked protocol → no anchor renders, so the payload never reaches an href.
		expect(item.shadowRoot!.querySelector('a.menu__item')).toBeNull();
		expect(action(item).tagName).toBe('BUTTON');
		expect(item.shadowRoot!.querySelector('[href]')).toBeNull();
	});

	it('fires select when a link item is activated', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Profiel" href="#profiel"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item')!;
		let fired = false;
		item.addEventListener('select', () => { fired = true; });
		const a = action(item);
		a.addEventListener('click', e => e.preventDefault(), { once: true }); // keep the test from navigating
		a.click();
		expect(fired).toBe(true);
	});
});

describe('nldd-menu-item shortcut (display only)', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const shortcutEl = (item: Element) => item.shadowRoot?.querySelector('nldd-keyboard-shortcut');

	it('renders a keyboard-shortcut hint when shortcut is set', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Bewerk" shortcut="Cmd+E"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const ks = shortcutEl(el.querySelector('nldd-menu-item')!);
		expect(ks).not.toBeNull();
		expect(ks!.getAttribute('keys')).toBe('Cmd+E');
	});

	it('passes per-OS overrides through to the hint', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Opslaan" shortcut="Ctrl+S" shortcut-mac="Cmd+S"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const ks = shortcutEl(el.querySelector('nldd-menu-item')!)!;
		expect(ks.getAttribute('keys')).toBe('Ctrl+S');
		expect(ks.getAttribute('mac-keys')).toBe('Cmd+S');
	});

	it('renders no hint without a shortcut', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Plain"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		expect(shortcutEl(el.querySelector('nldd-menu-item')!)).toBeNull();
	});

	it('shows the hint on a link item as well', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="Zoek" href="#zoek" shortcut="Cmd+F"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item')!;
		expect(item.shadowRoot!.querySelector('a.menu__item')).not.toBeNull();
		expect(shortcutEl(item)!.getAttribute('keys')).toBe('Cmd+F');
	});
});

describe('nldd-menu filter', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('sets query attribute on matching items and clears on non-matching', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Aardappelen"></nldd-menu-item>
				<nldd-menu-item text="Broccoli"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		(el as unknown as { filter(q: string): void }).filter('aa');
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		expect(items[0].getAttribute('query')).toBe('aa');
		expect(items[0].hasAttribute('hidden')).toBe(false);
		expect(items[1].hasAttribute('hidden')).toBe(true);
		expect((items[1] as unknown as { query: string }).query).toBe('');
		expect(items[1].hasAttribute('query')).toBe(false);
	});

	it('filters without the spaces around the query', async () => {
		el = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Nederland"></nldd-menu-item><nldd-menu-item text="Belgie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const menu = el as unknown as { filter(q: string): void };
		const shown = (): string[] => [...el.querySelectorAll('nldd-menu-item:not([hidden])')].map((item) => item.getAttribute('text')!);
		menu.filter(' nederland ');
		expect(shown()).toEqual(['Nederland']);
		menu.filter('  ');
		expect(shown()).toEqual(['Nederland', 'Belgie']);
	});

	it('clears all queries when query is empty', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Aardappelen"></nldd-menu-item>
				<nldd-menu-item text="Broccoli"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const menu = el as unknown as { filter(q: string): void };
		menu.filter('aa');
		await waitForUpdate(el);
		menu.filter('');
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		items.forEach(i => {
			expect(i.getAttribute('query') ?? '').toBe('');
			expect(i.hasAttribute('hidden')).toBe(false);
		});
	});

	// For a list a server already filtered: hiding what does not contain the
	// typed text would throw away a match the server made on something else.
	it('hides nothing with hide: false, and still marks the query', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Aardappelen"></nldd-menu-item>
				<nldd-menu-item text="Broccoli"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		(el as unknown as { filter(q: string, o: { hide: boolean }): void }).filter('aa', { hide: false });
		await waitForUpdate(el);
		const items = el.querySelectorAll('nldd-menu-item');
		items.forEach(i => expect(i.hasAttribute('hidden')).toBe(false));
		expect(items[0].getAttribute('query')).toBe('aa');
	});
});

describe('nldd-menu items that change while it is open', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	const item = (text: string) => Object.assign(document.createElement('nldd-menu-item'), { text });
	const settle = async () => {
		await new Promise((resolve) => setTimeout(resolve, 50));
		await waitForUpdate(el);
	};
	const open = async (content: string) => {
		el = await fixture<HTMLElement>(`<nldd-menu>${content}</nldd-menu>`);
		el.showPopover();
		await settle();
	};
	const isEmpty = () => el.shadowRoot!.querySelector('.menu__empty') !== null;

	it('drops the empty state when an item arrives, and shows it when the last one leaves', async () => {
		await open('');
		expect(isEmpty()).toBe(true);
		el.append(item('Tim'));
		await settle();
		expect(isEmpty()).toBe(false);
		el.replaceChildren();
		await settle();
		expect(isEmpty()).toBe(true);
	});

	it('does its work once for a filter, and still takes in an item added with it', async () => {
		await open('<nldd-menu-item text="Tim"></nldd-menu-item><nldd-menu-item text="Eva"></nldd-menu-item>');
		const menu = el as HTMLElement & { filter(query: string): void; _updateEmptyState(): void };
		const work = vi.spyOn(menu, '_updateEmptyState');
		menu.filter('t');
		await settle();
		expect(work).toHaveBeenCalledTimes(1);
		const added = item('Tom');
		menu.append(added);
		menu.filter('to');
		await settle();
		expect(added.shadowRoot!.querySelector('[role="menuitem"]') ?? added.getAttribute('role')).toBeTruthy();
	});

	it('follows an item that is hidden or shown', async () => {
		await open('<nldd-menu-item text="Tim" hidden></nldd-menu-item>');
		expect(isEmpty()).toBe(true);
		el.firstElementChild!.removeAttribute('hidden');
		await settle();
		expect(isEmpty()).toBe(false);
		el.firstElementChild!.setAttribute('hidden', '');
		await settle();
		expect(isEmpty()).toBe(true);
	});

	it('shows a group it had filtered away once an item arrives in it', async () => {
		await open('<nldd-menu-group text="Team"><nldd-menu-item text="Anna"></nldd-menu-item></nldd-menu-group>');
		(el as unknown as { filter(q: string): void }).filter('tim');
		await settle();
		const group = el.querySelector('nldd-menu-group')!;
		expect(group.hasAttribute('hidden')).toBe(true);
		const tim = item('Tim');
		group.append(tim);
		await settle();
		expect(group.hasAttribute('hidden')).toBe(false);
		expect(isEmpty()).toBe(false);
		expect(tim.shadowRoot!.querySelector('.menu__item')!.getAttribute('role')).toBe('menuitem');
	});

	it('shows a filtered group that was filled while the menu was closed', async () => {
		await open('<nldd-menu-group text="Team"></nldd-menu-group>');
		const group = el.querySelector('nldd-menu-group')!;
		expect(group.hasAttribute('hidden')).toBe(true);
		el.hidePopover();
		await settle();
		group.append(item('Tim'));
		el.showPopover();
		await settle();
		expect(group.hasAttribute('hidden')).toBe(false);
		expect(isEmpty()).toBe(false);
	});

	it('leaves a group hidden that the page hid', async () => {
		await open('<nldd-menu-item text="Anna"></nldd-menu-item><nldd-menu-group text="Team" hidden><nldd-menu-item text="Tim"></nldd-menu-item></nldd-menu-group>');
		el.append(item('Bas'));
		await settle();
		expect(el.querySelector('nldd-menu-group')!.hasAttribute('hidden')).toBe(true);
	});

	it('comes to rest: its own writes cause no new round', async () => {
		await open('<nldd-menu-item text="A"></nldd-menu-item><nldd-menu-divider></nldd-menu-divider>');
		el.prepend(item('B'));
		await settle();
		let writes = 0;
		const observer = new MutationObserver((records) => { writes += records.length; });
		observer.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
		await settle();
		observer.disconnect();
		expect(writes).toBe(0);
		expect(el.querySelector('nldd-menu-divider')!.hasAttribute('hidden')).toBe(true);
	});
});

describe('nldd-menu empty state', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders default nldd-inline-dialog with i18n text when no items', async () => {
		el = await fixture('<nldd-menu></nldd-menu>');
		await waitForUpdate(el);
		const dialog = el.shadowRoot!.querySelector('nldd-inline-dialog');
		expect(dialog).not.toBeNull();
		expect(dialog!.getAttribute('text')).toBe('Geen opties beschikbaar');
	});

	it('empty-text attribute overrides the i18n default', async () => {
		el = await fixture('<nldd-menu empty-text="Niets gevonden"></nldd-menu>');
		await waitForUpdate(el);
		const dialog = el.shadowRoot!.querySelector('nldd-inline-dialog');
		expect(dialog!.getAttribute('text')).toBe('Niets gevonden');
	});

	it('empty-supporting-text populates the inline-dialog', async () => {
		el = await fixture('<nldd-menu empty-supporting-text="Probeer iets anders."></nldd-menu>');
		await waitForUpdate(el);
		const dialog = el.shadowRoot!.querySelector('nldd-inline-dialog');
		expect(dialog!.getAttribute('supporting-text')).toBe('Probeer iets anders.');
	});

	it('slotted content replaces the default dialog', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-inline-dialog slot="empty" text="Custom"></nldd-inline-dialog>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="empty"]')!;
		const assigned = slot.assignedElements();
		expect(assigned.length).toBe(1);
		expect(assigned[0].getAttribute('text')).toBe('Custom');
	});

	it('does not render empty container when items are present', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Item"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.menu__empty')).toBeNull();
	});

	it('is not empty when every item is present but disabled', async () => {
		// Regression: a menu whose items are all disabled still shows them (grayed),
		// so it must not fall back to the "no options" empty state. Emptiness counts
		// shown items, not navigable ones: disabled items are skipped for keyboard
		// nav but are still on screen. (A toolbar overflow of disabled controls hit
		// this once the clones started propagating disabled state correctly.)
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Inspringen vergroten" disabled></nldd-menu-item>
				<nldd-menu-item text="Inspringen verkleinen" disabled></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.menu__empty')).toBeNull();
	});

	it('keeps role="menu" static on the item list, with the empty-state outside it', async () => {
		// role="menu" lives on .menu__list (which only owns menu-items) and stays
		// present even when empty — the empty-state is a sibling in .menu__main,
		// outside the role, so ARIA's required-children rule is never violated and
		// the role no longer has to be dropped.
		el = await fixture('<nldd-menu></nldd-menu>');
		await waitForUpdate(el);
		const sr = el.shadowRoot!;
		expect(sr.querySelector('.menu')!.hasAttribute('role')).toBe(false); // the frame carries no role
		expect(sr.querySelector('.menu__list')!.getAttribute('role')).toBe('menu'); // present even when empty
		expect(sr.querySelector('.menu__empty')!.closest('[role="menu"]')).toBeNull(); // empty-state is outside the role
	});
});

describe('nldd-menu header / footer slots', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const withHeaderFooter = `
		<nldd-menu>
			<div slot="header"><span>Anouk</span></div>
			<nldd-menu-item text="Profiel"></nldd-menu-item>
			<nldd-menu-item text="Instellingen"></nldd-menu-item>
			<button slot="footer" class="signout">Uitloggen</button>
		</nldd-menu>
	`;

	it('renders header/footer content outside role="menu"', async () => {
		el = await fixture(withHeaderFooter);
		await waitForUpdate(el);
		const sr = el.shadowRoot!;
		const header = sr.querySelector('.menu__header')!;
		const footer = sr.querySelector('.menu__footer')!;
		expect(header.hasAttribute('hidden')).toBe(false);
		expect(footer.hasAttribute('hidden')).toBe(false);
		// Neither region sits inside the item list's role="menu".
		expect(header.closest('[role="menu"]')).toBeNull();
		expect(footer.closest('[role="menu"]')).toBeNull();
		// The role="menu" list owns only the menu-items.
		const listItems = sr.querySelector('.menu__list slot') as HTMLSlotElement;
		expect(listItems.assignedElements().every((e) => e.tagName.toLowerCase() === 'nldd-menu-item')).toBe(true);
	});

	describe('hover highlight outside the items', () => {
		// A touch in an earlier test leaves the page in touch mode, where hover highlights nothing.
		beforeEach(() => _resetInputModalityForTesting());

		const hover = (target: Element, type: 'mouseenter' | 'mouseover') =>
			target.dispatchEvent(new MouseEvent(type, { bubbles: type === 'mouseover', composed: true }));

		const highlightFirstItem = () => {
			const item = el.querySelector('nldd-menu-item')!;
			hover(item, 'mouseenter');
			hover(item, 'mouseover');
			expect(item.hasAttribute('highlighted')).toBe(true);
			return item;
		};

		it('drops the highlight when the pointer moves onto the header or footer', async () => {
			el = await fixture(withHeaderFooter);
			await waitForUpdate(el);
			for (const region of [el.querySelector('[slot="header"] span')!, el.querySelector('.signout')!]) {
				const item = highlightFirstItem();
				hover(region, 'mouseover');
				expect(item.hasAttribute('highlighted')).toBe(false);
			}
		});

		it('drops the highlight when the pointer moves onto the menu padding', async () => {
			el = await fixture(withHeaderFooter);
			await waitForUpdate(el);
			const item = highlightFirstItem();
			hover(el.shadowRoot!.querySelector('.menu__list')!, 'mouseover');
			expect(item.hasAttribute('highlighted')).toBe(false);
		});

		it('keeps the highlight while the pointer moves within an item', async () => {
			el = await fixture(withHeaderFooter);
			await waitForUpdate(el);
			const item = highlightFirstItem();
			hover(getButton(item as HTMLElement), 'mouseover');
			expect(item.hasAttribute('highlighted')).toBe(true);
		});
	});

	it('collapses the header/footer region when the slot is empty', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="X"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const sr = el.shadowRoot!;
		expect(sr.querySelector('.menu__header')!.hasAttribute('hidden')).toBe(true);
		expect(sr.querySelector('.menu__footer')!.hasAttribute('hidden')).toBe(true);
	});

	it('arrow navigation targets menu-items only, skipping the header/footer', async () => {
		el = await fixture(withHeaderFooter);
		await waitForUpdate(el);
		const firstItemButton = getButton(el.querySelector('nldd-menu-item')!);
		const spy = vi.spyOn(firstItemButton, 'focus');
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		// The first ArrowDown lands on the first menu-item, never the header content.
		expect(spy).toHaveBeenCalled();
	});

	it('keeps footer controls and items in the tab order (no roving tabindex)', async () => {
		el = await fixture(withHeaderFooter);
		await waitForUpdate(el);
		const signout = el.querySelector('.signout') as HTMLButtonElement;
		const itemButton = getButton(el.querySelector('nldd-menu-item')!);
		// The menu uses ordinary focusables (not roving tabindex=-1), so a footer
		// button and the menu-items are all Tab-reachable in DOM order.
		expect(signout.tabIndex).toBe(0);
		expect(itemButton.tabIndex).toBe(0);
	});

	it('does not render header/footer for a submenu (root-only)', async () => {
		el = await fixture(`
			<nldd-menu>
				<div slot="header"><span>Header</span></div>
				<nldd-menu-item text="X"></nldd-menu-item>
				<button slot="footer">Footer</button>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		// As the root it renders both regions.
		expect(el.shadowRoot!.querySelector('.menu__header')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.menu__footer')).not.toBeNull();
		// Force it into the "is a submenu" state the open flow sets (_parentItem is
		// reactive @state, so it re-renders), then the root-only regions drop out.
		const menu = el as unknown as { _parentMenu: unknown; _parentItem: unknown; updateComplete: Promise<unknown> };
		menu._parentMenu = document.createElement('nldd-menu');
		menu._parentItem = document.createElement('nldd-menu-item');
		await menu.updateComplete;
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.menu__header')).toBeNull();
		expect(el.shadowRoot!.querySelector('.menu__footer')).toBeNull();
	});

	it('suppresses a first group\'s top divider even though a header makes it not :first-child', async () => {
		el = await fixture(`
			<nldd-menu>
				<div slot="header"><strong>Header</strong></div>
				<nldd-menu-group text="Thema">
					<nldd-menu-item text="Systeem"></nldd-menu-item>
				</nldd-menu-group>
				<nldd-menu-item text="Log uit"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		(el as unknown as { filter(q: string): void }).filter(''); // runs _updateDividerVisibility
		await waitForUpdate(el);
		const group = el.querySelector('nldd-menu-group')!;
		expect(el.firstElementChild).not.toBe(group); // the header div is the first light-DOM child
		expect(group.hasAttribute('data-no-top-divider')).toBe(true); // still treated as the first item
	});

	it('keeps a group top divider when items precede it (with a header)', async () => {
		el = await fixture(`
			<nldd-menu>
				<div slot="header"><strong>Header</strong></div>
				<nldd-menu-item text="Profiel"></nldd-menu-item>
				<nldd-menu-group text="Thema">
					<nldd-menu-item text="Systeem"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		(el as unknown as { filter(q: string): void }).filter('');
		await waitForUpdate(el);
		expect(el.querySelector('nldd-menu-group')!.hasAttribute('data-no-top-divider')).toBe(false);
	});
});

describe('nldd-menu-divider', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-menu-divider></nldd-menu-divider>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});
});

describe('nldd-menu-group', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-menu-group text="Bestand"></nldd-menu-group>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders the text in the title element', async () => {
		el = await fixture('<nldd-menu-group text="Bestand"></nldd-menu-group>');
		await waitForUpdate(el);
		const title = el.shadowRoot!.querySelector('.menu__group-title');
		expect(title?.textContent).toBe('Bestand');
	});

	it('wraps slotted items in a role="group" container labeled by the title', async () => {
		el = await fixture(`
			<nldd-menu-group text="Bestand">
				<nldd-menu-item text="Open"></nldd-menu-item>
			</nldd-menu-group>
		`);
		await waitForUpdate(el);
		const groupContainer = el.shadowRoot!.querySelector('[role="group"]');
		const title = el.shadowRoot!.querySelector('.menu__group-title');
		expect(groupContainer).not.toBeNull();
		expect(title?.id).toBeTruthy();
		expect(groupContainer?.getAttribute('aria-labelledby')).toBe(title!.id);
	});

	it('hides the title from AT to prevent double-announcement', async () => {
		// The title doubles as the group's accessible name via aria-labelledby.
		// aria-hidden still allows label references to read its text content,
		// so the group label survives while standalone announcement does not.
		el = await fixture('<nldd-menu-group text="Bestand"></nldd-menu-group>');
		await waitForUpdate(el);
		const title = el.shadowRoot!.querySelector('.menu__group-title');
		expect(title?.getAttribute('aria-hidden')).toBe('true');
	});

	it('hides itself when all its items are filtered out', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-group text="Bestand">
					<nldd-menu-item text="Open"></nldd-menu-item>
					<nldd-menu-item text="Save"></nldd-menu-item>
				</nldd-menu-group>
				<nldd-menu-group text="Bewerken">
					<nldd-menu-item text="Knip"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const [groupA, groupB] = el.querySelectorAll('nldd-menu-group');
		(el as unknown as { filter: (q: string) => void }).filter('knip');
		await waitForUpdate(el);
		expect(groupA.hasAttribute('hidden')).toBe(true);
		expect(groupB.hasAttribute('hidden')).toBe(false);
	});

	it('shows empty groups again when filter is cleared', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-group text="Bestand">
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const group = el.querySelector('nldd-menu-group')!;
		(el as unknown as { filter: (q: string) => void }).filter('xx');
		await waitForUpdate(el);
		expect(group.hasAttribute('hidden')).toBe(true);
		(el as unknown as { filter: (q: string) => void }).filter('');
		await waitForUpdate(el);
		expect(group.hasAttribute('hidden')).toBe(false);
	});

	it('hides an explicit divider that sits directly before a group', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Recent"></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-group text="Mappen">
					<nldd-menu-item text="Documenten"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const divider = el.querySelector('nldd-menu-divider')!;
		// filter() calls _updateDividerVisibility as part of its post-update
		// pass. An empty query runs the visibility logic without actually
		// hiding any items, so we can assert the group→divider suppression
		// path directly (a divider sitting immediately above a group is
		// hidden because the group already renders its own auto-divider).
		(el as unknown as { filter: (q: string) => void }).filter('');
		await waitForUpdate(el);
		expect(divider.hasAttribute('hidden')).toBe(true);
	});
});

describe('nldd-menu-item with submenu', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('detects a child nldd-menu as a submenu', async () => {
		el = await fixture(`
			<nldd-menu-item text="Bestand">
				<nldd-menu>
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		await waitForUpdate(el);
		expect((el as unknown as { _hasSubmenu: boolean })._hasSubmenu).toBe(true);
	});

	it('renders aria-haspopup="menu" on the inner button when a submenu is present', async () => {
		el = await fixture(`
			<nldd-menu-item text="Bestand">
				<nldd-menu>
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-haspopup')).toBe('menu');
		expect(button.getAttribute('aria-expanded')).toBe('false');
	});

	it('does not render aria-haspopup when no submenu is present', async () => {
		el = await fixture('<nldd-menu-item text="Plain"></nldd-menu-item>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.hasAttribute('aria-haspopup')).toBe(false);
	});

	it('renders a chevron-right indicator when a submenu is present', async () => {
		el = await fixture(`
			<nldd-menu-item text="Bestand">
				<nldd-menu>
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		await waitForUpdate(el);
		const indicator = el.shadowRoot!.querySelector('.menu__item-submenu-icon nldd-icon[icon="chevron-right"]');
		expect(indicator).not.toBeNull();
	});

	it('dispatches submenu-open instead of select when clicked', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		let selectFired = false;
		let submenuOpenFired = false;
		el.addEventListener('select', () => { selectFired = true; });
		el.addEventListener('submenu-open', () => { submenuOpenFired = true; });
		item.shadowRoot!.querySelector('button')!.click();
		expect(submenuOpenFired).toBe(true);
		expect(selectFired).toBe(false);
	});

	it('marks the item as expanded while its submenu is open', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const button = item.shadowRoot!.querySelector('button')!;
		// Trigger submenu-open via click; the parent menu's listener wires it up.
		button.click();
		await waitForUpdate(item);
		expect(button.getAttribute('aria-expanded')).toBe('true');
	});

	it('ArrowRight on a focused item-with-submenu opens its submenu', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		// _getFocusedIndex looks for the data-focused attribute, normally set
		// by the menu-item's focusin handler. Test env focus() is unreliable
		// at firing focusin synchronously — set it directly.
		item.setAttribute('data-focused', '');
		let opened = false;
		el.addEventListener('submenu-open', () => { opened = true; });
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await waitForUpdate(el);
		expect(opened).toBe(true);
	});

	it('ArrowRight on a focused item without a submenu is a no-op', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Plain"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		item.setAttribute('data-focused', '');
		let opened = false;
		el.addEventListener('submenu-open', () => { opened = true; });
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await waitForUpdate(el);
		expect(opened).toBe(false);
	});

	it('renders aria-controls on the opener pointing at its submenu id', async () => {
		el = await fixture(`
			<nldd-menu-item text="Bestand">
				<nldd-menu id="explicit-submenu-id">
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-controls')).toBe('explicit-submenu-id');
	});

	it('auto-generates an id on a submenu when none is set so aria-controls works', async () => {
		el = await fixture(`
			<nldd-menu-item text="Bestand">
				<nldd-menu>
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		await waitForUpdate(el);
		const submenu = el.querySelector('nldd-menu')!;
		expect(submenu.id).toMatch(/^nldd-menu-/);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-controls')).toBe(submenu.id);
	});

	it('ArrowRight moves focus to the first visible item in the opened submenu', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
						<nldd-menu-item text="Save"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		item.setAttribute('data-focused', '');
		const firstSubmenuItem = item.querySelectorAll('nldd-menu-item')[0] as HTMLElement;
		const focusSpy = vi.spyOn(firstSubmenuItem, 'focus');
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		// The handler schedules focus via requestAnimationFrame once submenu-open
		// has been processed synchronously by the parent menu.
		await new Promise(r => requestAnimationFrame(() => r(null)));
		expect(focusSpy).toHaveBeenCalled();
	});

	it('ArrowLeft on an open submenu returns focus to the parent item', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const item = el.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		// Open via the synthetic submenu-open so the parent wires _parentMenu / _parentItem.
		item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
		await waitForUpdate(el);
		const focusSpy = vi.spyOn(item, 'focus');
		submenu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		expect(focusSpy).toHaveBeenCalled();
	});

	it('Escape on an open submenu returns focus to the parent item, not the root anchor', async () => {
		// Without the _isSubmenu branch in _handleKeydown, Escape would focus
		// the root anchor, dropping the user out of the chain entirely.
		el = await fixture<HTMLElement>(`
			<div>
				<button id="esc-test-anchor"></button>
				<nldd-menu anchor="esc-test-anchor">
					<nldd-menu-item text="Bestand">
						<nldd-menu>
							<nldd-menu-item text="Open"></nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		const root = el.querySelector('nldd-menu') as HTMLElement;
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		const anchor = el.querySelector('#esc-test-anchor') as HTMLElement;
		item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
		await waitForUpdate(el);
		const itemFocusSpy = vi.spyOn(item, 'focus');
		const anchorFocusSpy = vi.spyOn(anchor, 'focus');
		submenu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(itemFocusSpy).toHaveBeenCalled();
		expect(anchorFocusSpy).not.toHaveBeenCalled();
	});

	it('states a nldd-menu child that is added after mount', async () => {
		// Submenu attachment is resolved once at firstUpdated. A late addition
		// would silently miss aria-controls / chevron / hover-open.
		el = await fixture('<nldd-menu-item text="Bestand"></nldd-menu-item>');
		await waitForUpdate(el);
		const late = document.createElement('nldd-menu');
		el.appendChild(late);
		// MutationObserver delivers asynchronously — wait a microtask tick.
		await new Promise(r => setTimeout(r, 0));
		expect(el.matches(':state(late-submenu)')).toBe(true);
	});
});

describe('nldd-menu typeahead and event lifecycle', () => {
	it('typeahead jumps to the next item starting with the typed character', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Apple"></nldd-menu-item>
				<nldd-menu-item text="Banana"></nldd-menu-item>
				<nldd-menu-item text="Cherry"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		const items = menu.querySelectorAll(':scope > nldd-menu-item') as NodeListOf<HTMLElement>;
		items[0].setAttribute('data-focused', '');
		// Spy on focus() of items — the typeahead handler calls .focus() on
		// the matched item. Verifying this works regardless of whether the
		// popover is actually open (which test fixtures don't trigger).
		let focused: HTMLElement | null = null;
		items.forEach(item => {
			item.focus = () => { focused = item; };
		});
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));
		await waitForUpdate(menu);
		expect(focused).toBe(items[2]);
		cleanup(menu);
	});

	it('typeahead accumulates characters within the buffer window', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Apple"></nldd-menu-item>
				<nldd-menu-item text="Slack"></nldd-menu-item>
				<nldd-menu-item text="Slate"></nldd-menu-item>
				<nldd-menu-item text="Sun"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		const items = menu.querySelectorAll(':scope > nldd-menu-item') as NodeListOf<HTMLElement>;
		items[0].setAttribute('data-focused', '');
		let focused: HTMLElement | null = null;
		items.forEach(item => {
			item.focus = () => { focused = item; };
		});
		// Press 'S' — single char, cycles past Apple → Slack
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }));
		await waitForUpdate(menu);
		expect(focused).toBe(items[1]); // Slack

		// Press 'l' immediately after — buffer becomes "sl", matches Slack & Slate.
		// Multi-char starts at currentIndex (Slack=1) which still matches → stay.
		focused = null;
		items[1].setAttribute('data-focused', '');
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'l', bubbles: true }));
		await waitForUpdate(menu);
		expect(focused).toBe(items[1]); // Slack still matches "sl"
		cleanup(menu);
	});

	it('typeahead buffer resets after the idle window', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Slack"></nldd-menu-item>
				<nldd-menu-item text="Sun"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		const items = menu.querySelectorAll(':scope > nldd-menu-item') as NodeListOf<HTMLElement>;
		items[0].setAttribute('data-focused', '');
		let focused: HTMLElement | null = null;
		items.forEach(item => {
			item.focus = () => { focused = item; };
		});
		// Type 's' — cycles past Slack → Sun
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }));
		await waitForUpdate(menu);
		expect(focused).toBe(items[1]); // Sun

		// Wait for the buffer to reset, then type 's' again — should cycle, not extend.
		items[0].removeAttribute('data-focused');
		items[1].setAttribute('data-focused', '');
		focused = null;
		await new Promise(r => setTimeout(r, 600));
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }));
		await waitForUpdate(menu);
		expect(focused).toBe(items[0]); // wrap to Slack
		cleanup(menu);
	});

	it('dispatches submenu-close when an opened submenu closes', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		const item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		// Open via the synthetic submenu-open event.
		item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
		await waitForUpdate(menu);
		let closeFired = false;
		menu.addEventListener('submenu-close', () => { closeFired = true; });
		(submenu as HTMLElement & { hidePopover: () => void }).hidePopover();
		await waitForUpdate(menu);
		expect(closeFired).toBe(true);
		cleanup(menu);
	});

	it('dispatches submenu-close exactly once when the same submenu is re-opened before closing', async () => {
		// Regression: _handleSubmenuOpen used to register a fresh `toggle`
		// listener on every call. Hover-opening then clicking the same opener
		// (or rapid double-click) would stack listeners and fire submenu-close
		// twice on the eventual close.
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		const item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		const dispatchOpen = () => item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
		dispatchOpen();
		dispatchOpen();
		dispatchOpen();
		await waitForUpdate(menu);
		let closeCount = 0;
		menu.addEventListener('submenu-close', () => { closeCount += 1; });
		(submenu as HTMLElement & { hidePopover: () => void }).hidePopover();
		await waitForUpdate(menu);
		expect(closeCount).toBe(1);
		cleanup(menu);
	});
});

describe('nldd-menu safe-triangle internals', () => {
	it('identifies a point inside a convex wedge as inside', () => {
		// Triangle apex at (0,0), base on x=100 between y=-50..50.
		const wedge = [
			{ x: 0, y: 0 },
			{ x: 100, y: -50 },
			{ x: 100, y: 50 },
		];
		expect(pointInPolygon({ x: 50, y: 0 }, wedge)).toBe(true);
		expect(pointInPolygon({ x: 80, y: 10 }, wedge)).toBe(true);
	});

	it('identifies a point outside a convex wedge as outside', () => {
		const wedge = [
			{ x: 0, y: 0 },
			{ x: 100, y: -50 },
			{ x: 100, y: 50 },
		];
		expect(pointInPolygon({ x: -10, y: 0 }, wedge)).toBe(false);
		expect(pointInPolygon({ x: 50, y: 60 }, wedge)).toBe(false);
		expect(pointInPolygon({ x: 110, y: 0 }, wedge)).toBe(false);
	});

	it('handles a four-point wedge (apex band + far edge) symmetrically', () => {
		// Mirrors the actual safe-triangle shape — apex with ±1px band, far
		// edge on the submenu side. The wedge widens linearly with x, so at
		// the midpoint the vertical span is roughly half the far edge.
		const wedge = [
			{ x: 0, y: -1 },
			{ x: 100, y: -50 },
			{ x: 100, y: 50 },
			{ x: 0, y: 1 },
		];
		expect(pointInPolygon({ x: 50, y: 0 }, wedge)).toBe(true);
		expect(pointInPolygon({ x: 50, y: 20 }, wedge)).toBe(true);
		expect(pointInPolygon({ x: 90, y: 40 }, wedge)).toBe(true);
		// Outside the widening wedge at the midpoint.
		expect(pointInPolygon({ x: 50, y: 40 }, wedge)).toBe(false);
		expect(pointInPolygon({ x: 50, y: -40 }, wedge)).toBe(false);
	});

	it('frees the cursor where it stalls on its way to the submenu', async () => {
		const releaseAt = vi.fn();
		const host = {
			addController: () => {}, removeController: () => {}, requestUpdate: () => {},
			updateComplete: Promise.resolve(true),
			safeTriangleOpener: null, isPointInSubmenus: () => false, highlightOpener: () => {},
			releaseAt, debugSafeTriangle: false,
		};
		const triangle = new SafeTriangleController(host);
		const internals = triangle as unknown as { _lastPos: unknown; _scheduleStall(): void };
		const point = { x: 40, y: 12 };
		triangle.movingToward = true;
		internals._lastPos = point;
		internals._scheduleStall();
		await new Promise((resolve) => setTimeout(resolve, STALL_DISMISS_MS / 2));
		expect(releaseAt).not.toHaveBeenCalled();
		await new Promise((resolve) => setTimeout(resolve, STALL_DISMISS_MS / 2 + 50));
		expect(releaseAt).toHaveBeenCalledWith(point);
		expect(triangle.movingToward).toBe(false);
	});
});

describe('nldd-menu drill-in chain', () => {
	const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
	let drillInSpy: ReturnType<typeof vi.spyOn>;

	function openSubmenu(parent: HTMLElement, item: HTMLElement, submenu: HTMLElement): void {
		item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
		void parent; // grouping arg, no further use
	}

	beforeEach(() => {
		// Force every menu instance into drill-in mode regardless of viewport.
		drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
		drillInSpy.mockReturnValue(true);
	});

	afterEach(() => {
		drillInSpy.mockRestore();
		// Defensive isolation: if an assertion threw before a test's own
		// cleanup(root), drill-in submenus reparented to <body> would leak
		// into later tests. Sweep any stragglers.
		document.querySelectorAll('nldd-menu').forEach(m => m.remove());
	});

	it('select on a level-3 item collapses the entire chain (3 levels)', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2">
							<nldd-menu>
								<nldd-menu-item text="L3"></nldd-menu-item>
							</nldd-menu>
						</nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l3Item = l3Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;

		// Open root → L2 → L3.
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		openSubmenu(l2Menu, l2Item, l3Menu);
		await waitForUpdate(root);

		// In drill-in: only the deepest level is open; ancestors are hidden.
		expect(l3Menu.matches(':popover-open')).toBe(true);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		// Selecting the deepest item should collapse all levels at once.
		l3Item.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		// The chosen item blinks before the chain closes.
		await new Promise((resolve) => setTimeout(resolve, 450));
		await waitForUpdate(root);

		expect(l3Menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		cleanup(root);
	});

	it('chain state is fully reset after a select — re-opening the same chain works', async () => {
		// Regression: an earlier version captured `_parentMenu` AFTER
		// hidePopover, and synchronous toggle dispatch had already nulled
		// it via the parent's cleanup. The walk skipped grandparents,
		// leaving stale `_activeSubmenu` / cleanup / toggle listeners on
		// root. The next open of the same chain would then accumulate a
		// second toggle listener on L2; closing L2 fired both the stale
		// and the fresh cleanup, corrupting `_activeSubmenu` tracking
		// from that point on.
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2">
							<nldd-menu>
								<nldd-menu-item text="L3"></nldd-menu-item>
							</nldd-menu>
						</nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l3Item = l3Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;

		const rootInternals = root as unknown as {
			_activeSubmenu: HTMLElement | null;
			_activeLevel: unknown;
		};
		const l2Internals = l2Menu as unknown as {
			_parentMenu: HTMLElement | null;
		};

		// Session 1 — open chain to L3, then select.
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		l1Item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu: l2Menu, item: l1Item }, bubbles: true }));
		await waitForUpdate(root);
		l2Item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu: l3Menu, item: l2Item }, bubbles: true }));
		await waitForUpdate(root);

		l3Item.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		// The chosen item blinks before the chain closes.
		await new Promise((resolve) => setTimeout(resolve, 450));
		await waitForUpdate(root);

		// After select-chain-close, every level should have shed its
		// parent reference and the root should have no active submenu.
		expect(rootInternals._activeSubmenu).toBe(null);
		expect(rootInternals._activeLevel).toBe(null);
		expect(l2Internals._parentMenu).toBe(null);

		// Session 2 — same chain again. If session 1 left a stale toggle
		// listener on L2, the eventual close in this session would double-
		// fire and corrupt root's tracking. Verify a clean second cycle.
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		l1Item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu: l2Menu, item: l1Item }, bubbles: true }));
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(true);
		expect(l2Internals._parentMenu).toBe(root);
		expect(rootInternals._activeSubmenu).toBe(l2Menu);

		// Close L2 (back-button equivalent) — root should re-show cleanly,
		// and exactly one cleanup should run (no stale duplicate firing).
		(l2Menu as HTMLElement & { hidePopover: () => void }).hidePopover();
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(true);
		expect(rootInternals._activeSubmenu).toBe(null);
		expect(l2Internals._parentMenu).toBe(null);

		cleanup(root);
	});

	it('anchor click collapses the chain after 2 drill-in navigations — twice', async () => {
		// Repro: clicking the "Open menu" anchor while two levels deep in a
		// drill-in chain should collapse everything. The user reported it
		// stops working after the 2nd navigation / on a repeat cycle.
		const root = await fixture<HTMLElement>(`
			<div>
				<button id="anch">Open menu</button>
				<nldd-menu anchor="anch">
					<nldd-menu-item text="L1">
						<nldd-menu>
							<nldd-menu-item text="L2">
								<nldd-menu>
									<nldd-menu-item text="L3"></nldd-menu-item>
								</nldd-menu>
							</nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(root);

		const anch = root.querySelector('#anch') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement & { showPopover(): void };
		const l1Item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const rootInternals = menu as unknown as { _activeSubmenu: HTMLElement | null };

		const navigateTwice = async () => {
			menu.showPopover();
			await waitForUpdate(root);
			openSubmenu(menu, l1Item, l2Menu);   // navigation 1
			await waitForUpdate(root);
			openSubmenu(l2Menu, l2Item, l3Menu); // navigation 2
			await waitForUpdate(root);
			expect(l3Menu.matches(':popover-open')).toBe(true);
		};

		// Cycle 1.
		await navigateTwice();
		anch.click(); // anchor "Open menu" toggle → must collapse the chain
		await waitForUpdate(root);
		expect(l3Menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(menu.matches(':popover-open')).toBe(false);
		expect(rootInternals._activeSubmenu).toBe(null);

		// Cycle 2 — the "after the 2nd time" repeat the user described.
		await navigateTwice();
		anch.click();
		await waitForUpdate(root);
		expect(l3Menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(menu.matches(':popover-open')).toBe(false);
		expect(rootInternals._activeSubmenu).toBe(null);

		cleanup(root);
	});

	it('anchor click collapses the chain even when chain links are stale', async () => {
		// The recurring "anchor click doesn't close" bug: real interaction
		// leaves _activeSubmenu / _parentMenu stale, so the old
		// parent-walk collapse silently bailed and the click fell through
		// to showPopover() (bounce). _collapseChain is registry-driven and
		// must survive deliberately corrupted links.
		const root = await fixture<HTMLElement>(`
			<div>
				<button id="anch2">Open menu</button>
				<nldd-menu anchor="anch2">
					<nldd-menu-item text="L1">
						<nldd-menu>
							<nldd-menu-item text="L2">
								<nldd-menu>
									<nldd-menu-item text="L3"></nldd-menu-item>
								</nldd-menu>
							</nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(root);
		const anch = root.querySelector('#anch2') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement & { showPopover(): void };
		const l1Item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;

		menu.showPopover();
		await waitForUpdate(root);
		openSubmenu(menu, l1Item, l2Menu);
		await waitForUpdate(root);
		openSubmenu(l2Menu, l2Item, l3Menu);
		await waitForUpdate(root);
		expect(l3Menu.matches(':popover-open')).toBe(true);

		// Corrupt every parent/active link the old walk depended on.
		const wipe = (m: HTMLElement) => Object.assign(m as unknown as Record<string, unknown>, {
			_activeSubmenu: null, _parentMenu: null, _activeLevel: null,
		});
		wipe(menu); wipe(l2Menu); wipe(l3Menu);

		anch.click(); // registry-driven collapse must still work
		await waitForUpdate(root);

		expect(l3Menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(menu.matches(':popover-open')).toBe(false);
		expect((menu as unknown as { _openChain: unknown[] })._openChain.length).toBe(0);

		cleanup(root);
	});

	it('anchor click after a pointer-collapse never reopens', async () => {
		// Closing from deep in a drill-in submenu: the submenu's
		// pointerdown/tap collapses the chain, then the trailing click
		// reaches the root. The gesture marker (_collapsedByPointerGesture)
		// suppresses the click-driven reopen — timing-independent, so it
		// works on touch where pointerup→click can lag arbitrarily.
		const root = await fixture<HTMLElement>(`
			<div>
				<button id="anch3">Open menu</button>
				<nldd-menu anchor="anch3">
					<nldd-menu-item text="L1">
						<nldd-menu>
							<nldd-menu-item text="L2"></nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(root);
		const anch = root.querySelector('#anch3') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement & { showPopover(): void };
		const l1Item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		menu.showPopover();
		await waitForUpdate(root);
		openSubmenu(menu, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		// The submenu's capture pointerdown handler collapses the chain and
		// marks the gesture (mouse path = synchronous, like the real flow).
		anch.dispatchEvent(new PointerEvent('pointerdown', {
			bubbles: true, composed: true, pointerType: 'mouse',
		}));
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(false);

		// A pointer click: detail 1, as the browser gives it after a press.
		anch.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(root);

		expect(menu.matches(':popover-open')).toBe(false); // did NOT reopen
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect((menu as unknown as { _openChain: unknown[] })._openChain.length).toBe(0);

		cleanup(root);
	});

	it('a slotted menu closes from a submenu when its nldd-button is clicked', async () => {
		// The button opens what it saw closed on pointerdown. In drill-in the
		// root is hidden behind the submenu, so it must still count as open.
		const root = await fixture<HTMLElement>(`
			<nldd-button text="Open menu">
				<nldd-menu slot="popup">
					<nldd-menu-item text="L1">
						<nldd-menu>
							<nldd-menu-item text="L2"></nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		await waitForUpdate(root);
		const inner = root.shadowRoot!.querySelector('button') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement & { showPopover(): void };
		const l1Item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		menu.showPopover();
		await waitForUpdate(root);
		openSubmenu(menu, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		inner.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'mouse' }));
		await waitForUpdate(root);
		inner.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(root);

		expect(menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);

		// The marker is gone, so the next click opens the menu again.
		inner.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'mouse' }));
		inner.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(root);
		expect(menu.matches(':popover-open')).toBe(true);

		cleanup(root);
	});

	it('root-only drill-in: anchor click closes (no bounce) and a later click reopens', async () => {
		// Contract for a root drill-in menu with no submenu. The anchor
		// click must close it via the click handler's collapse-and-return
		// branch (no bounce), and a later anchor click must still open it.
		// (A "set the gesture marker on the root early-return regardless"
		// change would make the close click return before collapsing and
		// the open click return before showing — this locks both.)
		const root = await fixture<HTMLElement>(`
			<div>
				<button id="anch4">Open menu</button>
				<nldd-menu anchor="anch4">
					<nldd-menu-item text="Only"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(root);
		const anch = root.querySelector('#anch4') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement & { showPopover(): void };

		menu.showPopover();
		await waitForUpdate(root);
		expect(menu.matches(':popover-open')).toBe(true);

		anch.click(); // close
		await waitForUpdate(root);
		expect(menu.matches(':popover-open')).toBe(false);

		// A fresh anchor click opens it again.
		anch.click();
		await waitForUpdate(root);
		expect(menu.matches(':popover-open')).toBe(true);

		cleanup(root);
	});

	it('pointerdown outside the chain collapses every level', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2">
							<nldd-menu>
								<nldd-menu-item text="L3"></nldd-menu-item>
							</nldd-menu>
						</nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		openSubmenu(l2Menu, l2Item, l3Menu);
		await waitForUpdate(root);

		expect(l3Menu.matches(':popover-open')).toBe(true);

		// Click somewhere clearly outside the chain — a fresh element appended
		// to the body works as the pointerdown target.
		const outside = document.createElement('div');
		document.body.appendChild(outside);
		outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		await waitForUpdate(root);

		expect(l3Menu.matches(':popover-open')).toBe(false);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		outside.remove();
		cleanup(root);
	});

	it('a touch SCROLL started outside the chain leaves it open', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		const outside = document.createElement('div');
		document.body.appendChild(outside);

		// touch pointerdown outside → deferred (no immediate close)
		outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch', clientX: 10, clientY: 10 }));
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		// move past the 8px threshold → recognized as a scroll, chain untouched
		document.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch', clientX: 10, clientY: 70 }));
		document.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', clientX: 10, clientY: 70 }));
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(true);
		expect(root.matches(':popover-open')).toBe(false); // still hidden behind, chain intact

		outside.remove();
		cleanup(root);
	});

	it('a touch TAP outside the chain collapses every level', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		const outside = document.createElement('div');
		document.body.appendChild(outside);

		outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch', clientX: 10, clientY: 10 }));
		// pointerup with negligible move → tap → chain-close
		document.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', clientX: 11, clientY: 12 }));
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		outside.remove();
		cleanup(root);
	});

	it('opening a deeper level hides the parent without collapsing the chain', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		expect(root.matches(':popover-open')).toBe(true);

		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);

		// Drill-in: parent level is hidden but the chain link is intact —
		// the deeper level still references the parent via _parentMenu, and
		// closing the deeper level (without select-chain-close) re-shows
		// the parent.
		expect(l2Menu.matches(':popover-open')).toBe(true);
		expect(root.matches(':popover-open')).toBe(false);
		expect((l2Menu as unknown as { _parentMenu: HTMLElement | null })._parentMenu).toBe(root);

		// Closing L2 (back-button equivalent) re-shows the parent.
		(l2Menu as HTMLElement & { hidePopover: () => void }).hidePopover();
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(true);

		cleanup(root);
	});

	it('does not leak the reparented submenu when the parent is removed mid-open', async () => {
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);

		// Drill-in reparents the submenu to <body>.
		expect(l2Menu.parentElement).toBe(document.body);

		// Simulate SPA navigation / story teardown: the original parent
		// (the menu-item that hosted the submenu) leaves the DOM while
		// the submenu is still open and detached to <body>.
		l1Item.remove();
		expect(l1Item.isConnected).toBe(false);

		// Closing the submenu now has nowhere to restore it to — it must
		// be removed, not left orphaned in <body>.
		(l2Menu as HTMLElement & { hidePopover: () => void }).hidePopover();
		await waitForUpdate(l2Menu);
		expect(l2Menu.isConnected).toBe(false);
		expect(document.body.contains(l2Menu)).toBe(false);

		cleanup(root);
	});

	it('resolves the drill-in side from available space, content-independent', async () => {
		// Anchor near the top of the viewport → more space below.
		const anchor = document.createElement('button');
		anchor.style.cssText = 'position:fixed;left:8px;top:8px;width:40px;height:24px;';
		document.body.appendChild(anchor);

		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="A"></nldd-menu-item>
						<nldd-menu-item text="B"></nldd-menu-item>
						<nldd-menu-item text="C"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);

		const resolve = (root as unknown as {
			_resolveDrillInPlacement: (a: Element) => string;
		})._resolveDrillInPlacement.bind(root);

		expect(resolve(anchor)).toBe('bottom-start');

		// Opening a (larger) submenu must not change the resolved side —
		// the resolver reads only the anchor rect + viewport, never
		// content size, so a bigger submenu can't flip the stack.
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(resolve(anchor)).toBe('bottom-start');

		anchor.remove();
		cleanup(root);
	});

	it('resolves to the top side when there is more space above the anchor', async () => {
		const anchor = document.createElement('button');
		anchor.style.cssText = 'position:fixed;left:8px;bottom:4px;width:40px;height:24px;';
		document.body.appendChild(anchor);

		const root = await fixture<HTMLElement>(`
			<nldd-menu><nldd-menu-item text="A"></nldd-menu-item></nldd-menu>
		`);
		await waitForUpdate(root);

		const resolve = (root as unknown as {
			_resolveDrillInPlacement: (a: Element) => string;
		})._resolveDrillInPlacement.bind(root);

		expect(resolve(anchor)).toBe('top-start');

		anchor.remove();
		cleanup(root);
	});

	it('clicking the anchor while a submenu is open collapses the whole chain in one click', async () => {
		const anchor = document.createElement('button');
		anchor.id = 'drillin-anchor';
		anchor.textContent = 'Open menu';
		document.body.appendChild(anchor);

		const root = await fixture<HTMLElement>(`
			<nldd-menu anchor="drillin-anchor">
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);

		// Drill-in: submenu shows, root hidden behind it.
		expect(l2Menu.matches(':popover-open')).toBe(true);
		expect(root.matches(':popover-open')).toBe(false);

		// Real gesture: pointerdown collapses the chain via
		// _handleDocumentPointerdown, then the same gesture's click
		// reaches _handleDocumentClick with _activeSubmenu already
		// cleared. The root must NOT be re-shown — the whole menu stays
		// closed after a single click.
		anchor.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		await waitForUpdate(root);
		anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		anchor.remove();
		cleanup(root);
	});

	it('keyboard activation of the anchor (click, no pointerdown) also collapses the chain', async () => {
		const anchor = document.createElement('button');
		anchor.id = 'drillin-anchor-kbd';
		anchor.textContent = 'Open menu';
		document.body.appendChild(anchor);

		const root = await fixture<HTMLElement>(`
			<nldd-menu anchor="drillin-anchor-kbd">
				<nldd-menu-item text="L1">
					<nldd-menu>
						<nldd-menu-item text="L2"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(root, l1Item, l2Menu);
		await waitForUpdate(root);
		expect(l2Menu.matches(':popover-open')).toBe(true);

		// Enter/Space on the button fires `click` with no preceding
		// pointerdown — handled by the _activeSubmenu guard in
		// _handleDocumentClick.
		anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
		await waitForUpdate(root);

		expect(l2Menu.matches(':popover-open')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		anchor.remove();
		cleanup(root);
	});
});

describe('nldd-menu drill-in status announcements (WCAG 4.1.3)', () => {
	const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
	let drillInSpy: ReturnType<typeof vi.spyOn>;

	function openSubmenu(item: HTMLElement, submenu: HTMLElement): void {
		item.dispatchEvent(new CustomEvent('submenu-open', {
			detail: { submenu, item },
			bubbles: true,
		}));
	}

	function liveText(menu: HTMLElement): string {
		const region = menu.shadowRoot?.querySelector<HTMLElement>('.menu__announcer');
		return region?.textContent ?? '';
	}

	// _announce clears then sets on a double rAF; three frames is a safe
	// margin since the call already ran synchronously before we await.
	function flushAnnounce(): Promise<void> {
		return new Promise(resolve => {
			let n = 0;
			const step = () => (++n >= 3 ? resolve() : requestAnimationFrame(step));
			requestAnimationFrame(step);
		});
	}

	function forceDrillIn(value: boolean): void {
		drillInSpy = vi.spyOn(
			NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean },
			'_drillInMode',
			'get',
		);
		drillInSpy.mockReturnValue(value);
	}

	afterEach(() => {
		drillInSpy?.mockRestore();
		// Drill-in reparents submenus to <body>; sweep any stragglers if an
		// assertion threw before the test's own cleanup(root).
		document.querySelectorAll('nldd-menu').forEach(m => m.remove());
	});

	it('announces the entered submenu on drill-in open', async () => {
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(item, submenu);
		await waitForUpdate(root);
		await flushAnnounce();

		expect(liveText(submenu)).toBe('Submenu: Bestand');
		// Nothing leaks onto the (now hidden) parent's region.
		expect(liveText(root)).toBe('');

		cleanup(root);
	});

	it('announces returning to the root on back-button click', async () => {
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(item, submenu);
		await waitForUpdate(root);

		const backButton = submenu.shadowRoot?.querySelector<HTMLElement>('.menu__back-button');
		expect(backButton).not.toBeNull();
		backButton!.click();
		await waitForUpdate(root);
		await flushAnnounce();

		// Root has no parent item, so the destination is the plain back word.
		expect(liveText(root)).toBe('Terug');

		cleanup(root);
	});

	it('draws **bold** in the back button, as the item does', async () => {
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Aanvraag **A-1042**">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(item, submenu);
		await waitForUpdate(submenu);

		const text = submenu.shadowRoot!.querySelector('.menu__back-button-text')!;
		expect(text.textContent).toBe('Aanvraag A-1042');
		expect(text.querySelector('strong, b')?.textContent).toBe('A-1042');

		cleanup(root);
	});

	it('draws the back button without cells, and breaks its text inside it', async () => {
		const removeTokens = loadTokens();
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Arbeidsongeschiktheidsverzekeringsaanvraag">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(item, submenu);
		await waitForUpdate(submenu);

		const backButton = submenu.shadowRoot!.querySelector<HTMLElement>('.menu__back-button')!;
		expect(backButton.querySelector('nldd-icon-cell, nldd-spacer-cell, nldd-text-cell')).toBeNull();
		const text = backButton.querySelector('.menu__back-button-text')!;
		expect(text.textContent).toBe('Arbeidsongeschiktheidsverzekeringsaanvraag');
		expect(wrapOf(text)).toEqual(wrapOfSets(wrapUiText));
		backButton.style.width = '160px';
		expect(backButton.scrollWidth).toBeLessThanOrEqual(160);
		expect(text.getBoundingClientRect().width).toBeGreaterThan(0);

		cleanup(root);
		removeTokens();
	});

	it('announces the destination level on ArrowLeft from a deeper submenu', async () => {
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Recent">
							<nldd-menu>
								<nldd-menu-item text="Project A"></nldd-menu-item>
							</nldd-menu>
						</nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const l1Item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l2Menu = l1Item.querySelector(':scope > nldd-menu') as HTMLElement;
		const l2Item = l2Menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const l3Menu = l2Item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(l1Item, l2Menu);
		await waitForUpdate(root);
		openSubmenu(l2Item, l3Menu);
		await waitForUpdate(root);

		// ArrowLeft from the deepest level → back to L2, whose parent item
		// ("Bestand") titles that view.
		l3Menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		await waitForUpdate(root);
		await flushAnnounce();

		expect(liveText(l2Menu)).toBe('Terug naar Bestand');

		cleanup(root);
	});

	it('does not announce in cascade mode (no view swap)', async () => {
		forceDrillIn(false);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);
		openSubmenu(item, submenu);
		await waitForUpdate(root);
		await flushAnnounce();

		// Cascade keeps both views visible — no view-change to announce.
		expect(liveText(root)).toBe('');
		expect(liveText(submenu)).toBe('');

		cleanup(root);
	});

	it('re-announces the same submenu after navigating back to it', async () => {
		// Guards the pending-scoped dedupe: an identical message must still
		// be announced again for a later, genuine transition.
		forceDrillIn(true);
		const root = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Open"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;

		(root as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(root);

		openSubmenu(item, submenu);
		await waitForUpdate(root);
		await flushAnnounce();
		expect(liveText(submenu)).toBe('Submenu: Bestand');

		submenu.shadowRoot!.querySelector<HTMLElement>('.menu__back-button')!.click();
		await waitForUpdate(root);
		await flushAnnounce();
		expect(liveText(root)).toBe('Terug');

		openSubmenu(item, submenu);
		await waitForUpdate(root);
		await flushAnnounce();
		expect(liveText(submenu)).toBe('Submenu: Bestand');

		cleanup(root);
	});
});

describe('nldd-menu close-on-resize', () => {
	it('hides an open menu when the window dispatches a resize event', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="A"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		(menu as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(menu);
		expect(menu.matches(':popover-open')).toBe(true);

		const width = vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(window.innerWidth + 100);
		window.dispatchEvent(new Event('resize'));
		await waitForUpdate(menu);
		width.mockRestore();
		expect(menu.matches(':popover-open')).toBe(false);

		cleanup(menu);
	});

	it('stays open when only the height changes, as when a phone hides its address bar', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="A"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		(menu as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(menu);

		const height = vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(window.innerHeight + 80);
		window.dispatchEvent(new Event('resize'));
		await waitForUpdate(menu);
		height.mockRestore();
		expect(menu.matches(':popover-open')).toBe(true);

		cleanup(menu);
	});

	it('does not respond to resize while closed (listener wired only on open)', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="A"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		expect(menu.matches(':popover-open')).toBe(false);

		// No-op: the resize listener is added on open, removed on close, so
		// resizes outside the open window must not throw or change state.
		window.dispatchEvent(new Event('resize'));
		await waitForUpdate(menu);
		expect(menu.matches(':popover-open')).toBe(false);

		cleanup(menu);
	});
});

describe('nldd-menu in the popup slot of its control', () => {
	it('opens on the first tap after a scroll inside the menu closed it', async () => {
		// A scroll that starts on an item has a pointerdown inside the menu
		// (and so inside the button that slots it) but no click.
		const button = await fixture<HTMLElement>(`
			<nldd-button text="Acties">
				<nldd-menu slot="popup">
					<nldd-menu-item text="A"></nldd-menu-item>
					<nldd-menu-item text="B"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		const menu = button.querySelector('nldd-menu') as HTMLElement & { showPopover(): void; hidePopover(): void };
		const inner = getButton(button);
		menu.showPopover();
		await waitForUpdate(menu);

		const item = menu.querySelector('nldd-menu-item') as HTMLElement;
		item.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch' }));
		menu.hidePopover();
		await waitForUpdate(menu);

		inner.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch' }));
		inner.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(menu);
		expect(menu.matches(':popover-open')).toBe(true);

		cleanup(button);
	});
});

describe('nldd-menu touch-scroll press suppression', () => {
	function touchEvent(type: string, target: EventTarget, x: number, y: number): TouchEvent {
		const touch = new Touch({ identifier: 0, target, clientX: x, clientY: y });
		return new TouchEvent(type, {
			bubbles: true,
			composed: true,
			touches: type === 'touchend' || type === 'touchcancel' ? [] : [touch],
			changedTouches: [touch],
		});
	}

	it('sets scroll-active once the touch moves past the threshold and clears on touchend', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="A"></nldd-menu-item>
				<nldd-menu-item text="B"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		(menu as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(menu);

		const scroller = menu.shadowRoot!.querySelector('.menu')!;

		scroller.dispatchEvent(touchEvent('touchstart', scroller, 100, 100));
		expect(menu.hasAttribute('scroll-active')).toBe(false);

		// Small jitter below the 8px threshold — still a tap, not a scroll.
		scroller.dispatchEvent(touchEvent('touchmove', scroller, 103, 104));
		expect(menu.hasAttribute('scroll-active')).toBe(false);

		// Past the threshold — now a scroll.
		scroller.dispatchEvent(touchEvent('touchmove', scroller, 100, 130));
		expect(menu.hasAttribute('scroll-active')).toBe(true);

		scroller.dispatchEvent(touchEvent('touchend', scroller, 100, 130));
		expect(menu.hasAttribute('scroll-active')).toBe(false);

		cleanup(menu);
	});

	it('keeps the colors of a pressed item while the menu scrolls, a destructive one too', async () => {
		// A key in an earlier test would light up the first item as the menu opens.
		_resetInputModalityForTesting();
		// The colors are tokens.
		const tokens = new CSSStyleSheet();
		tokens.replaceSync(variablesCss);
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, tokens];
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="Dupliceer"></nldd-menu-item>
				<nldd-menu-item text="Verwijderen" destructive></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		(menu as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(menu);
		const [plain, destructive] = [...menu.querySelectorAll('nldd-menu-item')];
		const colors = (item: Element) => {
			const button = item.shadowRoot!.querySelector('.menu__item')!;
			const style = getComputedStyle(button);
			// The text reads the context the item passes on.
			return { color: style.getPropertyValue('--context-content-color').trim(), background: style.backgroundColor };
		};
		const resting = [colors(plain), colors(destructive)];
		const scroller = menu.shadowRoot!.querySelector('.menu')!;
		scroller.dispatchEvent(touchEvent('touchstart', scroller, 100, 100));
		scroller.dispatchEvent(touchEvent('touchmove', scroller, 100, 130));
		expect(plain.hasAttribute('scroll-active')).toBe(true);
		// What a press shows: the highlighted colors, as :active:hover sets them.
		for (const item of [plain, destructive]) item.setAttribute('highlighted', '');
		expect([colors(plain), colors(destructive)]).toEqual(resting);
		scroller.dispatchEvent(touchEvent('touchend', scroller, 100, 130));
		expect(plain.hasAttribute('scroll-active')).toBe(false);
		expect(resting[1].color).not.toBe(resting[0].color);
		cleanup(menu);
		document.adoptedStyleSheets = document.adoptedStyleSheets.filter((sheet) => sheet !== tokens);
	});

	it('a pure tap (no significant move) never sets scroll-active', async () => {
		const menu = await fixture<HTMLElement>(`
			<nldd-menu>
				<nldd-menu-item text="A"></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(menu);
		(menu as HTMLElement & { showPopover: () => void }).showPopover();
		await waitForUpdate(menu);

		const scroller = menu.shadowRoot!.querySelector('.menu')!;
		scroller.dispatchEvent(touchEvent('touchstart', scroller, 50, 50));
		scroller.dispatchEvent(touchEvent('touchmove', scroller, 51, 52));
		scroller.dispatchEvent(touchEvent('touchend', scroller, 51, 52));
		expect(menu.hasAttribute('scroll-active')).toBe(false);

		cleanup(menu);
	});

	// — Drag selection (press one item, release on another) ————————————————

	describe('drag selection', () => {
		// Open a standalone menu and return its two items with their on-screen
		// center coordinates (needs real layout, which the browser test runner
		// provides — elementFromPoint resolves the release target).
		async function openTwoItemMenu() {
			const menu = await fixture<HTMLElement>(`
				<nldd-menu>
					<nldd-menu-item text="Alpha"></nldd-menu-item>
					<nldd-menu-item text="Beta"></nldd-menu-item>
				</nldd-menu>
			`);
			await waitForUpdate(menu);
			(menu as HTMLElement & { showPopover: () => void }).showPopover();
			await waitForUpdate(menu);
			const [itemA, itemB] = Array.from(menu.querySelectorAll('nldd-menu-item')) as HTMLElement[];
			const center = (el: HTMLElement) => {
				const r = el.getBoundingClientRect();
				return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
			};
			return { menu, itemA, itemB, center };
		}

		function press(item: HTMLElement, button = 0) {
			item.dispatchEvent(new PointerEvent('pointerdown', { button, bubbles: true, composed: true }));
		}
		function release(x: number, y: number) {
			document.dispatchEvent(new PointerEvent('pointerup', { button: 0, bubbles: true, composed: true, clientX: x, clientY: y }));
		}

		it('selects the item under the release, not the one pressed', async () => {
			const { menu, itemA, itemB, center } = await openTwoItemMenu();
			let aFired = false;
			let bFired = false;
			itemA.addEventListener('select', () => { aFired = true; });
			itemB.addEventListener('select', () => { bFired = true; });

			press(itemA);
			const b = center(itemB);
			release(b.x, b.y);

			expect(bFired).toBe(true);
			expect(aFired).toBe(false);
			cleanup(menu);
		});

		it('does not fire when press and release land on the same item', async () => {
			const { menu, itemA, center } = await openTwoItemMenu();
			let aFired = false;
			itemA.addEventListener('select', () => { aFired = true; });

			press(itemA);
			const a = center(itemA);
			release(a.x, a.y);

			// Same-item release is the no-drag path; the button's own click
			// handler owns it, drag-release stays out of the way.
			expect(aFired).toBe(false);
			cleanup(menu);
		});

		it('does not select a disabled item under the release', async () => {
			const menu = await fixture<HTMLElement>(`
				<nldd-menu>
					<nldd-menu-item text="Alpha"></nldd-menu-item>
					<nldd-menu-item text="Beta" disabled></nldd-menu-item>
				</nldd-menu>
			`);
			await waitForUpdate(menu);
			(menu as HTMLElement & { showPopover: () => void }).showPopover();
			await waitForUpdate(menu);
			const [itemA, itemB] = Array.from(menu.querySelectorAll('nldd-menu-item')) as HTMLElement[];
			let bFired = false;
			itemB.addEventListener('select', () => { bFired = true; });

			itemA.dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true, composed: true }));
			const r = itemB.getBoundingClientRect();
			document.dispatchEvent(new PointerEvent('pointerup', { button: 0, bubbles: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));

			expect(bFired).toBe(false);
			cleanup(menu);
		});

		it('ignores a non-left-button press', async () => {
			const { menu, itemA, itemB, center } = await openTwoItemMenu();
			let bFired = false;
			itemB.addEventListener('select', () => { bFired = true; });

			press(itemA, 2); // right button — no drag tracking starts
			const b = center(itemB);
			release(b.x, b.y);

			expect(bFired).toBe(false);
			cleanup(menu);
		});
	});
});

describe('nldd-menu menuItemFromPoint', () => {
	let el: HTMLElement;
	const fromPoint = (_m: HTMLElement, x: number, y: number) => menuItemFromPoint(x, y);

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('resolves the menu-item under the pointer', async () => {
		el = await fixture('<nldd-menu><nldd-menu-item text="A"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		const item = el.querySelector('nldd-menu-item')!;
		vi.spyOn(document, 'elementFromPoint').mockReturnValue(item);
		expect(fromPoint(el, 5, 5)).toBe(item);
	});

	it('returns null when nothing is at the point', async () => {
		el = await fixture('<nldd-menu></nldd-menu>');
		await waitForUpdate(el);
		vi.spyOn(document, 'elementFromPoint').mockReturnValue(null);
		expect(fromPoint(el, 0, 0)).toBeNull();
	});

	it('returns null when the element is not a menu-item and has no shadow root', async () => {
		el = await fixture('<nldd-menu></nldd-menu>');
		await waitForUpdate(el);
		vi.spyOn(document, 'elementFromPoint').mockReturnValue(document.createElement('div'));
		expect(fromPoint(el, 0, 0)).toBeNull();
	});
});

describe('nldd-menu-group en nldd-menu-divider onder een universele reset', () => {
	let el: HTMLElement;
	let removeReset: () => void;

	afterEach(() => {
		removeReset();
		if (el) cleanup(el);
	});

	it('behoudt de groepsdivider, marge en padding', async () => {
		removeReset = installUniversalReset();
		// Flex column mimics .menu__list: the host is a flex item, so the
		// wrapper's margin becomes interior space instead of collapsing out.
		el = await fixture(`
			<div style="display: flex; flex-direction: column; --primitives-space-4: 4px; --primitives-space-6: 6px; --semantics-dividers-thickness: 1px; --semantics-dividers-color: black;">
				<span></span>
				<nldd-menu-group text="Thema"></nldd-menu-group>
			</div>
		`);
		const group = el.querySelector('nldd-menu-group') as HTMLElement;
		await waitForUpdate(group);
		const title = group.shadowRoot!.querySelector('.menu__group-title')!;
		// margin (4) + divider (1) + padding-top (6) all survive the reset.
		const offset = title.getBoundingClientRect().top - group.getBoundingClientRect().top;
		expect(offset).toBe(11);
	});

	it('behoudt de ruimte rond de divider', async () => {
		removeReset = installUniversalReset();
		el = await fixture(`
			<div style="--primitives-space-4: 4px;">
				<nldd-menu-divider></nldd-menu-divider>
			</div>
		`);
		const divider = el.querySelector('nldd-menu-divider') as HTMLElement;
		await waitForUpdate(divider);
		// The line's margin stays interior thanks to the flow-root host, even
		// in plain block flow.
		const line = divider.shadowRoot!.querySelector('.menu__divider')!;
		const offset = line.getBoundingClientRect().top - divider.getBoundingClientRect().top;
		expect(offset).toBe(4);
	});
});

describe('nldd-menu anchor popup semantics', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	/** Settle the menu's deferred seed and the anchor's re-render after it. */
	async function settle(button: HTMLElement & { updateComplete?: Promise<boolean> }) {
		await waitForUpdate(button);
		await Promise.resolve();
		await button.updateComplete;
	}

	it('seeds aria-haspopup on a slotted-in anchor before any interaction', async () => {
		el = await fixture(`
			<nldd-button text="Acties">
				<nldd-menu slot="popup">
					<nldd-menu-item text="Bewerken"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		const button = el as HTMLElement & { popupType?: string };
		await settle(button);
		expect(button.popupType).toBe('menu');
		expect(getButton(button).getAttribute('aria-haspopup')).toBe('menu');
		// popupType also drives whether aria-expanded is rendered at all, so a
		// button without `expandable` used to have neither before its first open.
		expect(getButton(button).getAttribute('aria-expanded')).toBe('false');
	});

	it('seeds listbox rather than menu for a listbox variant', async () => {
		el = await fixture(`
			<nldd-button text="Kies">
				<nldd-menu slot="popup" variant="listbox">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		const button = el as HTMLElement & { popupType?: string };
		await settle(button);
		expect(button.popupType).toBe('listbox');
	});

	it('leaves a popup type the consumer chose alone', async () => {
		el = await fixture(`
			<nldd-button text="Acties" popup-type="dialog">
				<nldd-menu slot="popup">
					<nldd-menu-item text="Bewerken"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		const button = el as HTMLElement & { popupType?: string };
		await settle(button);
		expect(button.popupType).toBe('dialog');
	});

	it('seeds a button reached through the anchor attribute too', async () => {
		// The reason this lives in nldd-menu and not in the button: with
		// `anchor="id"` the button knows nothing about the menu, so only the
		// menu can tell it what kind of popup it opens.
		el = await fixture(`
			<div>
				<nldd-button id="acties-knop" text="Acties"></nldd-button>
				<nldd-menu anchor="acties-knop">
					<nldd-menu-item text="Bewerken"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		const button = el.querySelector('nldd-button') as HTMLElement & {
			popupType?: string;
			updateComplete: Promise<boolean>;
		};
		await waitForUpdate(el.querySelector('nldd-menu') as HTMLElement);
		await Promise.resolve();
		await button.updateComplete;
		expect(button.popupType).toBe('menu');
		expect(getButton(button).getAttribute('aria-haspopup')).toBe('menu');
	});

	it('seeds an anchor assigned after the menu first rendered', async () => {
		el = await fixture(`
			<div>
				<nldd-button id="later" text="Acties"></nldd-button>
				<nldd-menu>
					<nldd-menu-item text="Bewerken"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		const menu = el.querySelector('nldd-menu') as HTMLElement & {
			anchorElement: Element | null;
			updateComplete: Promise<boolean>;
		};
		const button = el.querySelector('nldd-button') as HTMLElement & {
			popupType?: string;
			updateComplete: Promise<boolean>;
		};
		await waitForUpdate(menu);
		await Promise.resolve();
		expect(button.popupType).toBeFalsy();
		menu.anchorElement = button;
		await menu.updateComplete;
		await button.updateComplete;
		expect(button.popupType).toBe('menu');
	});
	// Something other than the menu can close the popover: a modal dialog empties
	// the top layer. Safari fires no toggle for that, so the menu keeps thinking
	// it is open, the anchor keeps popoverTargetAction on 'hide', and the next
	// click asks to close a popover that is already closed. That is a
	// no-op: een dode knop.
	//
	// A popover's toggle event arrives as its own task, not synchronously. This
	// test grijpt precies dat venster: direct na hidePopover() is de popover
	// closed while the menu has not had its toggle yet. No await between the
	// steps, or that task would repair the state after all.
	it('leidt de ankerstaat af uit de popover zelf, niet uit een toggle die uitbleef', async () => {
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		const anchor = el.querySelector('#anchor-resync') as HTMLElement & {
			expanded?: boolean;
			popoverTargetAction?: string;
		};

		menu.showPopover();
		await waitForUpdate(el);
		expect(anchor.expanded).toBe(true);
		expect(anchor.popoverTargetAction).toBe('hide');

		menu.hidePopover();
		expect(menu.matches(':popover-open')).toBe(false);
		// The menu has not had its toggle yet: the anchor still says open.
		expect(anchor.popoverTargetAction).toBe('hide');

		anchor.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		expect(anchor.popoverTargetAction).toBe('show');
		expect(anchor.expanded).toBe(false);
		cleanup(el);
	});

	// The keyboard has no pointerdown: Enter and Space re-sync the same way.
	it('re-syncs the anchor on Enter, not only on pointerdown', async () => {
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync-key" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync-key">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		const anchor = el.querySelector('#anchor-resync-key') as HTMLElement & {
			expanded?: boolean;
			popoverTargetAction?: string;
		};

		menu.showPopover();
		await waitForUpdate(el);
		menu.hidePopover();
		expect(anchor.popoverTargetAction).toBe('hide');

		anchor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
		expect(anchor.popoverTargetAction).toBe('show');
		expect(anchor.expanded).toBe(false);
		cleanup(el);
	});

	// Safari drops a popover without a toggle: what the open wired up goes on
	// the re-sync, or the next open wires it a second time.
	it('undoes the open when it re-syncs a menu that closed without a toggle', async () => {
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync-cleanup" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync-cleanup">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')! as unknown as HTMLElement & { _cleanupAutoUpdate: (() => void) | null; _handleDocumentPointerdown: EventListener };
		const anchor = el.querySelector('#anchor-resync-cleanup') as HTMLElement;

		menu.showPopover();
		await until(() => menu._cleanupAutoUpdate !== null, { timeout: 1000, throwOnTimeout: false });
		expect(menu._cleanupAutoUpdate).not.toBeNull();
		const stopUpdating = vi.fn(menu._cleanupAutoUpdate!);
		menu._cleanupAutoUpdate = stopUpdating;
		const removed = vi.spyOn(document, 'removeEventListener');
		el.addEventListener('toggle', (event) => event.stopPropagation(), true);
		try {
			menu.hidePopover();
			anchor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
			expect(stopUpdating).toHaveBeenCalledTimes(1);
			expect(menu._cleanupAutoUpdate).toBeNull();
			expect(removed).toHaveBeenCalledWith('pointerdown', menu._handleDocumentPointerdown, true);
		} finally {
			removed.mockRestore();
			cleanup(el);
		}
	});

	it('undoes the open of a menu that closed without a toggle at the next press on the page', async () => {
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync-page" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync-page">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')! as unknown as HTMLElement & { _cleanupAutoUpdate: (() => void) | null };
		menu.showPopover();
		await until(() => menu._cleanupAutoUpdate !== null, { timeout: 1000, throwOnTimeout: false });
		el.addEventListener('toggle', (event) => event.stopPropagation(), true);
		try {
			menu.hidePopover();
			expect(menu._cleanupAutoUpdate).not.toBeNull();
			document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
			expect(menu._cleanupAutoUpdate).toBeNull();
		} finally {
			cleanup(el);
		}
	});

	// A popover removed from the DOM closes without a toggle. Moved while open,
	// the menu would come back with an anchor that still says open, and Enter
	// on it would ask to hide a closed popover.
	it('lets the anchor say closed after the menu is moved while open, and opens again on Enter', async () => {
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-moved" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-moved">
					<nldd-menu-item text="Een"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		const anchor = el.querySelector('#anchor-moved') as HTMLElement & {
			expanded?: boolean;
			popoverTargetAction?: string;
		};

		menu.showPopover();
		await waitForUpdate(el);
		expect(anchor.expanded).toBe(true);

		menu.remove();
		el.append(menu);
		await waitForUpdate(el);
		expect(menu.matches(':popover-open')).toBe(false);
		expect(anchor.expanded).toBe(false);
		expect(anchor.popoverTargetAction).toBe('show');
		expect(getButton(anchor).getAttribute('aria-expanded')).toBe('false');

		getButton(anchor).focus();
		await userEvent.keyboard('{Enter}');
		await until(() => menu.matches(':popover-open'), { timeout: 1000, throwOnTimeout: false });
		expect(menu.matches(':popover-open')).toBe(true);
		cleanup(el);
	});

	// Safari drops the submenu along with the menu: the level it leaves would
	// keep the anchor saying open, and its click would close what is closed.
	it('opens again after it re-syncs a menu that closed with its submenu without a toggle', async () => {
		const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
		const drillIn = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get').mockReturnValue(false);
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync-chain" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync-chain">
					<nldd-menu-item text="Bestand">
						<nldd-menu>
							<nldd-menu-item text="Open"></nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		const item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		const anchor = el.querySelector('#anchor-resync-chain') as HTMLElement;
		const stop = (event: Event) => event.stopPropagation();
		try {
			menu.showPopover();
			await waitForUpdate(menu);
			item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
			// Until the submenu's own open toggle has wired it up.
			await until(() => (submenu as unknown as { _cleanupAutoUpdate: unknown })._cleanupAutoUpdate !== null, { timeout: 1000 });
			el.addEventListener('toggle', stop, true);
			submenu.hidePopover();
			menu.hidePopover();
			await new Promise((resolve) => setTimeout(resolve, 50));
			el.removeEventListener('toggle', stop, true);

			getButton(anchor).focus();
			await userEvent.keyboard('{Enter}');
			await until(() => menu.matches(':popover-open'), { timeout: 1000, throwOnTimeout: false });
			expect(menu.matches(':popover-open')).toBe(true);

			// The submenu re-synced too: nothing of its open stays wired.
			const state = submenu as unknown as { _isOpen: boolean; _cleanupAutoUpdate: (() => void) | null };
			expect(state._isOpen).toBe(false);
			expect(state._cleanupAutoUpdate).toBeNull();

			await waitForUpdate(menu);
			item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
			await until(() => submenu.matches(':popover-open'), { timeout: 1000, throwOnTimeout: false });
			expect(submenu.matches(':popover-open')).toBe(true);
		} finally {
			el.removeEventListener('toggle', stop, true);
			drillIn.mockRestore();
			cleanup(el);
		}
	});

	// In drill-in the submenu stands in <body> and its parent is hidden already:
	// Safari drops only the submenu. Its anchor press, the collapse and its way
	// back home each re-sync it, so nothing of its open stays wired.
	it('opens again after it re-syncs a drill-in submenu that closed without a toggle', async () => {
		const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
		const drillIn = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get').mockReturnValue(true);
		const el = await fixture<HTMLElement>(`
			<div>
				<nldd-button id="anchor-resync-drill-in" text="Meer"></nldd-button>
				<nldd-menu anchor="anchor-resync-drill-in">
					<nldd-menu-item text="Bestand">
						<nldd-menu>
							<nldd-menu-item text="Open"></nldd-menu-item>
						</nldd-menu>
					</nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		const item = menu.querySelector(':scope > nldd-menu-item') as HTMLElement;
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		const anchor = el.querySelector('#anchor-resync-drill-in') as HTMLElement;
		const stop = (event: Event) => event.stopPropagation();
		try {
			menu.showPopover();
			await waitForUpdate(menu);
			item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
			await until(() => (submenu as unknown as { _cleanupAutoUpdate: unknown })._cleanupAutoUpdate !== null, { timeout: 1000 });
			expect(submenu.parentElement).toBe(document.body);
			expect(menu.matches(':popover-open')).toBe(false);
			document.addEventListener('toggle', stop, true);
			submenu.hidePopover();
			await new Promise((resolve) => setTimeout(resolve, 50));
			document.removeEventListener('toggle', stop, true);

			getButton(anchor).focus();
			await userEvent.keyboard('{Enter}');
			await until(() => menu.matches(':popover-open'), { timeout: 1000, throwOnTimeout: false });
			expect(menu.matches(':popover-open')).toBe(true);

			// The submenu re-synced too: nothing of its open stays wired.
			const state = submenu as unknown as { _isOpen: boolean; _cleanupAutoUpdate: (() => void) | null };
			expect(state._isOpen).toBe(false);
			expect(state._cleanupAutoUpdate).toBeNull();

			await waitForUpdate(menu);
			item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
			await until(() => submenu.matches(':popover-open'), { timeout: 1000, throwOnTimeout: false });
			expect(submenu.matches(':popover-open')).toBe(true);
		} finally {
			document.removeEventListener('toggle', stop, true);
			drillIn.mockRestore();
			submenu.remove();
			cleanup(el);
		}
	});
});

describe('nldd-menu check-mark column', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const open = async (menu: HTMLElement) => {
		(menu as HTMLElement & { showPopover(): void }).showPopover();
		await waitForUpdate(menu);
		await Promise.all(Array.from(menu.querySelectorAll('nldd-menu-item'), (item) => (item as unknown as { updateComplete: Promise<unknown> }).updateComplete));
	};
	const checkCell = (item: Element) => item.shadowRoot!.querySelector('.menu__item-check-mark-icon');
	const textLeft = (item: Element) => item.shadowRoot!.querySelector('.menu__item-text')!.getBoundingClientRect().left;

	it('gives every item the column when one is a radio, so the text lines up', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-group text="Taal">
					<nldd-menu-item type="radio" text="Nederlands" selected></nldd-menu-item>
					<nldd-menu-item type="radio" text="English"></nldd-menu-item>
				</nldd-menu-group>
				<nldd-menu-group text="Demo">
					<nldd-menu-item text="Demo resetten"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		`);
		await open(el);
		const [nl, en, reset] = Array.from(el.querySelectorAll('nldd-menu-item'));

		expect(checkCell(reset)).not.toBeNull();
		expect(checkCell(reset)!.querySelector('nldd-icon')).toBeNull();
		expect(checkCell(nl)!.querySelector('nldd-icon')?.getAttribute('icon')).toBe('check-mark');
		expect(textLeft(reset)).toBe(textLeft(en));
		// A plain item stays a plain item: no checked state is announced.
		expect(reset.shadowRoot!.querySelector('[aria-checked]')).toBeNull();
	});

	it('leaves the column out of a menu without checkable items', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Bewerk"></nldd-menu-item>
				<nldd-menu-item text="Verwijder"></nldd-menu-item>
			</nldd-menu>
		`);
		await open(el);

		for (const item of el.querySelectorAll('nldd-menu-item')) {
			expect(checkCell(item)).toBeNull();
		}
	});

	it('adds the column when an item becomes a checkbox while the menu is open', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Bewerk"></nldd-menu-item>
				<nldd-menu-item text="Toon zijbalk"></nldd-menu-item>
			</nldd-menu>
		`);
		await open(el);
		const [edit, sidebar] = Array.from(el.querySelectorAll('nldd-menu-item')) as Array<HTMLElement & { type: string; updateComplete: Promise<unknown> }>;
		expect(checkCell(edit)).toBeNull();

		sidebar.type = 'checkbox';
		await sidebar.updateComplete;
		await (edit as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(checkCell(edit)).not.toBeNull();
	});

	// Items in an nldd-menu-group cause no slotchange on the menu, so this one
	// comes in through the items observer.
	it('reserves the column for a checkbox added to a group of an open menu', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Bewerk"></nldd-menu-item>
				<nldd-menu-group text="Weergave"></nldd-menu-group>
			</nldd-menu>
		`);
		await open(el);
		const edit = el.querySelector('nldd-menu-item')!;
		const added = document.createElement('nldd-menu-item') as HTMLElement & { type: string; text: string };
		added.type = 'checkbox';
		added.text = 'Toon zijbalk';
		el.querySelector('nldd-menu-group')!.append(added);
		await waitForUpdate(el);
		expect(checkCell(edit)).not.toBeNull();
	});

	it('lets a submenu decide for its own items', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item type="checkbox" text="Toon zijbalk"></nldd-menu-item>
				<nldd-menu-item text="Exporteer">
					<nldd-menu>
						<nldd-menu-item text="Als PDF"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`);
		await open(el);
		const opener = el.querySelectorAll(':scope > nldd-menu-item')[1];
		const nested = el.querySelector('nldd-menu nldd-menu nldd-menu-item')!;

		expect(checkCell(opener)).not.toBeNull();
		expect(checkCell(nested)).toBeNull();
	});
});

// A menu item takes its highlight from the menu around it, and only sets its
// own when it is destructive. Neither a story at rest nor the other tests show
// a highlight, so this checks the wiring directly.
describe('nldd-menu-item – highlight from the menu', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => {
		if (el) cleanup(el);
		removeTokens();
	});

	const resolve = (value: string) => {
		const probe = document.createElement('div');
		probe.style.backgroundColor = value;
		document.body.appendChild(probe);
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	};

	const fill = (item: Element) => getComputedStyle(item.shadowRoot!.querySelector('.menu__item')!).backgroundColor;

	it('paints a highlighted item in the highlight color, and a destructive one in critical', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Bewerken" highlighted></nldd-menu-item>
				<nldd-menu-item text="Verwijderen" destructive highlighted></nldd-menu-item>
			</nldd-menu>
		`);
		await waitForUpdate(el);
		const [plain, destructive] = el.querySelectorAll('nldd-menu-item');
		const highlight = resolve('var(--semantics-list-items-is-highlighted-background-color)');
		expect(highlight).not.toBe('rgba(0, 0, 0, 0)');
		expect(fill(plain)).toBe(highlight);
		expect(fill(destructive)).not.toBe(highlight);
		expect(fill(destructive)).not.toBe('rgba(0, 0, 0, 0)');
	});
});


/* ============================================================
   variant="navigation": a submenu in a site navigation
   ============================================================ */

describe('nldd-menu – variant="navigation"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	type Menu = HTMLElement & { showPopover(): void; hidePopover(): void; _claimItems(): void; filter(q: string): void };

	const make = async (inner = ''): Promise<{ menu: Menu; button: HTMLButtonElement; after: HTMLButtonElement }> => {
		el = await fixture(`
			<div>
				<button id="navigatie-knop">Onderwerpen</button>
				<nldd-menu variant="navigation" anchor="navigatie-knop">
					<nldd-menu-item text="Dakisolatie" href="#dakisolatie"></nldd-menu-item>
					<nldd-menu-item text="Warmtepomp" href="#warmtepomp" selected></nldd-menu-item>
					<nldd-menu-divider></nldd-menu-divider>
					<nldd-menu-item text="Alle onderwerpen" href="#alle"></nldd-menu-item>
					${inner}
				</nldd-menu>
				<button id="navigatie-erna">Erna</button>
			</div>
		`);
		const menu = el.querySelector('nldd-menu') as Menu;
		await waitForUpdate(menu);
		menu._claimItems();
		await Promise.all(Array.from(menu.querySelectorAll('nldd-menu-item, nldd-menu-divider, nldd-menu-group')).map(part => waitForUpdate(part as HTMLElement)));
		return { menu, button: el.querySelector('#navigatie-knop')!, after: el.querySelector('#navigatie-erna')! };
	};

	const link = (item: Element) => item.shadowRoot!.querySelector('.menu__item') as HTMLElement;
	const open = (menu: Menu) => (menu as HTMLElement).matches(':popover-open');

	it('is a list of links, not a menu', async () => {
		const { menu } = await make();
		const items = Array.from(menu.querySelectorAll('nldd-menu-item'));

		expect(menu.shadowRoot!.querySelector('.menu__list')!.getAttribute('role')).toBe('list');
		expect(items.map(item => item.getAttribute('role'))).toEqual(['listitem', 'listitem', 'listitem']);
		// The link is a link: no menuitem role on it, and in the tab order.
		expect(items.map(item => link(item).tagName)).toEqual(['A', 'A', 'A']);
		expect(items.map(item => link(item).hasAttribute('role'))).toEqual([false, false, false]);
		expect(items.map(item => link(item).tabIndex)).toEqual([0, 0, 0]);
		expect(link(items[1]).getAttribute('aria-current')).toBe('page');
		// A list owns list items only, so the rule is drawn and not announced.
		expect(menu.querySelector('nldd-menu-divider')!.shadowRoot!.querySelector('.menu__divider')!.getAttribute('role')).toBe('none');
	});

	it('makes a group a list item that holds a list of its own', async () => {
		const { menu } = await make(`
			<nldd-menu-group text="Meer">
				<nldd-menu-item text="Zonnepanelen" href="#zonnepanelen"></nldd-menu-item>
			</nldd-menu-group>
		`);
		const group = menu.querySelector('nldd-menu-group')!;
		expect(group.getAttribute('role')).toBe('listitem');
		const inner = group.shadowRoot!.querySelector('.menu__group-items')!;
		expect(inner.getAttribute('role')).toBe('list');
		expect(inner.hasAttribute('aria-labelledby')).toBe(true);
	});

	it('gives a submenu the same variant', async () => {
		const { menu } = await make(`
			<nldd-menu-item text="Subsidies">
				<nldd-menu>
					<nldd-menu-item text="Aanvragen" href="#aanvragen"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		`);
		const openers = Array.from(menu.querySelectorAll(':scope > nldd-menu-item'));
		const opener = openers[openers.length - 1];
		await waitForUpdate(opener as HTMLElement);
		expect(opener.querySelector('nldd-menu')!.getAttribute('variant')).toBe('navigation');
		// A disclosure: expanded or not, and no promise of a menu.
		expect(link(opener).hasAttribute('aria-haspopup')).toBe(false);
		expect(link(opener).getAttribute('aria-expanded')).toBe('false');
	});

	it('moves between the links with the arrow keys, Home and End', async () => {
		const { menu } = await make();
		const items = Array.from(menu.querySelectorAll('nldd-menu-item')) as HTMLElement[];
		menu.showPopover();
		await waitForUpdate(menu);
		const press = (key: string) => menu.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		const focused = () => items.findIndex(item => item.shadowRoot!.activeElement === link(item));

		items[0].focus();
		press('ArrowDown');
		expect(focused()).toBe(1);
		press('End');
		expect(focused()).toBe(2);
		press('Home');
		expect(focused()).toBe(0);
		press('ArrowUp');
		expect(focused()).toBe(2);
		menu.hidePopover();
	});

	it('leaves the letter keys alone', async () => {
		const { menu } = await make();
		const items = Array.from(menu.querySelectorAll('nldd-menu-item')) as HTMLElement[];
		menu.showPopover();
		await waitForUpdate(menu);
		items[0].focus();
		// In an action menu "a" would jump to "Alle onderwerpen".
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
		expect(items[0].shadowRoot!.activeElement).toBe(link(items[0]));
		menu.hidePopover();
	});

	it('closes on Escape and hands focus back to the trigger', async () => {
		const { menu, button } = await make();
		menu.showPopover();
		await waitForUpdate(menu);
		(menu.querySelector('nldd-menu-item') as HTMLElement).focus();
		menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
		expect(open(menu)).toBe(false);
		expect(document.activeElement).toBe(button);
	});

	it('closes when focus leaves it', async () => {
		const { menu, after } = await make();
		menu.showPopover();
		await waitForUpdate(menu);
		const items = Array.from(menu.querySelectorAll('nldd-menu-item')) as HTMLElement[];
		items[0].focus();
		items[1].focus();
		expect(open(menu)).toBe(true);
		after.focus();
		expect(open(menu)).toBe(false);
	});

	it('closes when Tab leaves the page, and stays when the window loses focus', async () => {
		const { menu } = await make();
		const first = menu.querySelector('nldd-menu-item') as HTMLElement;
		const leave = () => first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true, relatedTarget: null }));
		menu.showPopover();
		await waitForUpdate(menu);

		// Nowhere to go and no Tab: the window lost focus, the menu stays.
		leave();
		expect(open(menu)).toBe(true);

		// Tab past the last link of the page has no target either, and does leave.
		first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }));
		leave();
		expect(open(menu)).toBe(false);
	});

	it('leaves closing to the trigger when focus goes there', async () => {
		// Focus in the menu and a click on the trigger: the trigger takes focus
		// on pointerdown. Closing on that focusout would let the click that
		// follows open the menu again.
		const { menu, button } = await make();
		menu.showPopover();
		await waitForUpdate(menu);
		(menu.querySelector('nldd-menu-item') as HTMLElement).focus();
		button.focus();
		expect(open(menu)).toBe(true);
		menu.hidePopover();
	});

	it('closes when Shift+Tab leaves the page from the first link', async () => {
		const { menu } = await make();
		const first = menu.querySelector('nldd-menu-item') as HTMLElement;
		menu.showPopover();
		await waitForUpdate(menu);
		first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, composed: true }));
		first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true, relatedTarget: null }));
		expect(open(menu)).toBe(false);
	});

	it('takes back the popup type it gave its trigger when the variant changes', async () => {
		el = await fixture(`
			<nldd-button expandable text="Onderwerpen">
				<nldd-menu slot="popup">
					<nldd-menu-item text="Dakisolatie" href="#dakisolatie"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu') as Menu & { variant: string };
		await waitForUpdate(menu);
		await waitForUpdate(el);
		expect(getButton(el).getAttribute('aria-haspopup')).toBe('menu');

		menu.variant = 'navigation';
		await waitForUpdate(menu);
		await waitForUpdate(el);
		expect(getButton(el).hasAttribute('aria-haspopup')).toBe(false);
	});

	it('takes the list item role back when the variant changes', async () => {
		const { menu } = await make();
		const item = menu.querySelector('nldd-menu-item') as HTMLElement;
		expect(item.getAttribute('role')).toBe('listitem');
		menu.removeAttribute('variant');
		await waitForUpdate(menu);
		menu._claimItems();
		await waitForUpdate(item);
		expect(item.hasAttribute('role')).toBe(false);
	});

	it('an action menu stays open when focus leaves it', async () => {
		const { menu, after } = await make();
		menu.removeAttribute('variant');
		await waitForUpdate(menu);
		menu.showPopover();
		await waitForUpdate(menu);
		(menu.querySelector('nldd-menu-item') as HTMLElement).focus();
		after.focus();
		expect(open(menu)).toBe(true);
		menu.hidePopover();
	});

	it('does not seed aria-haspopup on its trigger', async () => {
		el = await fixture(`
			<nldd-button expandable text="Onderwerpen">
				<nldd-menu slot="popup" variant="navigation">
					<nldd-menu-item text="Dakisolatie" href="#dakisolatie"></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu') as Menu;
		await waitForUpdate(menu);
		menu.showPopover();
		await waitForUpdate(menu);
		await waitForUpdate(el);
		expect(getButton(el).hasAttribute('aria-haspopup')).toBe(false);
		expect(getButton(el).getAttribute('aria-expanded')).toBe('true');
		menu.hidePopover();
	});

	it('states that it was filtered', async () => {
		const { menu } = await make('<nldd-menu-item text="Compact" type="checkbox"></nldd-menu-item>');
		menu.filter('dak');
		expect(menu.matches(':state(filtered)')).toBe(true);
	});
});

describe('nldd-menu – accessible-label', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const list = (menu: Element) => menu.shadowRoot!.querySelector('.menu__list')!;

	it('names the element with the listbox role', async () => {
		el = await fixture('<nldd-menu variant="listbox" accessible-label="Zoeksuggesties"><nldd-menu-item text="Suggestie 1"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		expect(list(el).getAttribute('role')).toBe('listbox');
		expect(list(el).getAttribute('aria-label')).toBe('Zoeksuggesties');
	});

	it('takes the name of its anchor without one of its own', async () => {
		el = await fixture(`
			<div>
				<button id="zoek-anker" aria-label="Zoeken"></button>
				<nldd-menu variant="listbox" anchor="zoek-anker"><nldd-menu-item text="Suggestie 1"></nldd-menu-item></nldd-menu>
			</div>
		`);
		const menu = el.querySelector('nldd-menu')!;
		await waitForUpdate(menu);
		expect(list(menu).getAttribute('aria-label')).toBe('Zoeken');
	});

	it('takes the name of a combo box or token field it belongs to', async () => {
		el = await fixture(`
			<div>
				<nldd-combo-box accessible-label="Expertise"><nldd-menu><nldd-menu-item text="Data"></nldd-menu-item></nldd-menu></nldd-combo-box>
				<nldd-token-field accessible-label="Opdrachtgevers"><nldd-menu><nldd-menu-item text="Ministeries"></nldd-menu-item></nldd-menu></nldd-token-field>
			</div>
		`);
		const [combo, token] = [...el.querySelectorAll('nldd-menu')];
		await waitForUpdate(el.querySelector('nldd-token-field')!);
		await waitForUpdate(combo);
		await waitForUpdate(token);
		expect(list(combo).getAttribute('aria-label')).toBe('Expertise');
		expect(list(token).getAttribute('aria-label')).toBe('Opdrachtgevers');
	});
});

describe('nldd-menu safe-triangle geometry', () => {
	const rect = (left: number, top: number, right: number, bottom: number) =>
		({ left, top, right, bottom, x: left, y: top, width: right - left, height: bottom - top }) as DOMRect;

	it('runs the wedge to the submenu edge facing the cursor', () => {
		const submenu = rect(200, 0, 300, 100);
		expect(wedge({ x: 0, y: 50 }, { x: 10, y: 50 }, submenu)).toEqual([
			{ x: 0, y: 50 }, { x: 200, y: 0 }, { x: 200, y: 100 },
		]);
		expect(wedge({ x: 400, y: 50 }, { x: 390, y: 50 }, submenu)[1]).toEqual({ x: 300, y: 0 });
	});

	it('pins the apex on the crossed edge of the opener, clamped and pulled away', () => {
		const opener = rect(0, 40, 180, 60);
		expect(apexAt({ x: 250, y: 70 }, opener)).toEqual({ x: 176, y: 60 });
		expect(apexAt({ x: 90, y: 30 }, opener)).toEqual({ x: 86, y: 40 });
	});
});

describe('nldd-menu submenu chain, one level back and peers', () => {
	const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
	let drillInSpy: ReturnType<typeof vi.spyOn> | null = null;

	// These tests drive the chain themselves, and two things outside them can take
	// it over halfway. A menu closes on a window resize, and the runner's frame can
	// resize at any moment. A pointer left behind by another test file enters an
	// item as soon as it renders there, which closes the open peer and opens that
	// item 150 ms later.
	const ignore = (event: Event) => event.stopImmediatePropagation();
	const outside = ['resize', 'mouseenter', 'mouseover'];

	beforeEach(() => {
		outside.forEach((type) => window.addEventListener(type, ignore, { capture: true }));
		// A tap in an earlier test leaves the page in touch mode, where a pointer opens no submenu.
		_resetInputModalityForTesting();
	});

	afterEach(() => {
		outside.forEach((type) => window.removeEventListener(type, ignore, { capture: true }));
		drillInSpy?.mockRestore();
		drillInSpy = null;
		document.querySelectorAll('nldd-menu').forEach(m => m.remove());
	});

	function open(item: HTMLElement, submenu: HTMLElement): void {
		item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
	}

	const markup = `
		<nldd-menu>
			<nldd-menu-item text="Bestand">
				<nldd-menu>
					<nldd-menu-item text="Open"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
			<nldd-menu-item text="Bewerken">
				<nldd-menu>
					<nldd-menu-item text="Knip"></nldd-menu-item>
				</nldd-menu>
			</nldd-menu-item>
		</nldd-menu>
	`;

	it('drill-in: one level back shows the parent again and puts the submenu back under its item', async () => {
		drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
		drillInSpy.mockReturnValue(true);
		const root = await fixture<HTMLElement>(markup);
		await waitForUpdate(root);
		const item = root.querySelector(':scope > nldd-menu-item') as HTMLElement & { _submenuOpen: boolean };
		const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
		root.showPopover();
		await waitForUpdate(root);
		open(item, submenu);
		await waitForUpdate(root);
		expect(submenu.parentElement).toBe(document.body);
		expect(root.matches(':popover-open')).toBe(false);

		submenu.hidePopover();
		await waitForUpdate(root);
		expect(root.matches(':popover-open')).toBe(true);
		expect(submenu.parentElement).toBe(item);
		expect(item._submenuOpen).toBe(false);

		// And the same submenu opens again from there.
		open(item, submenu);
		await waitForUpdate(root);
		expect(submenu.matches(':popover-open')).toBe(true);
		cleanup(root);
	});

	it('cascade: opening a peer submenu closes the one that was open', async () => {
		drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
		drillInSpy.mockReturnValue(false);
		const root = await fixture<HTMLElement>(markup);
		await waitForUpdate(root);
		const [first, second] = [...root.querySelectorAll(':scope > nldd-menu-item')] as HTMLElement[];
		const firstMenu = first.querySelector(':scope > nldd-menu') as HTMLElement;
		const secondMenu = second.querySelector(':scope > nldd-menu') as HTMLElement;
		root.showPopover();
		await waitForUpdate(root);
		const closed: Element[] = [];
		root.addEventListener('submenu-close', (e) => closed.push((e as CustomEvent).detail.submenu));

		open(first, firstMenu);
		await waitForUpdate(root);
		open(second, secondMenu);
		await waitForUpdate(root);
		// Closing the one and opening the other settle on their own toggle
		// events; a loaded CI runner can take more than one update for that.
		await until(() => secondMenu.matches(':popover-open') && !firstMenu.matches(':popover-open')).catch((error) => {
			const open = [root, firstMenu, secondMenu].map((menu) => menu.matches(':popover-open'));
			throw new Error(`${error.message}\nOpen (root, first, second): ${open}`);
		});
		expect(firstMenu.matches(':popover-open')).toBe(false);
		expect(secondMenu.matches(':popover-open')).toBe(true);
		expect(closed).toEqual([firstMenu]);
		expect(first.shadowRoot!.querySelector('[aria-expanded="true"]')).toBeNull();
		expect(second.shadowRoot!.querySelector('[aria-expanded="true"]')).not.toBeNull();
		cleanup(root);
	});

	describe('hover-open on rest', () => {
		type HoverMenu = HTMLElement & { _activateItem(item: Element): void };

		const hoverMarkup = `
			<nldd-menu>
				<nldd-menu-item text="Bestand">
					<nldd-menu><nldd-menu-item text="Open"></nldd-menu-item></nldd-menu>
				</nldd-menu-item>
				<nldd-menu-item text="Bewerken">
					<nldd-menu><nldd-menu-item text="Knip"></nldd-menu-item></nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`;

		const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
		const move = (target: Element, x: number, y = 10) =>
			target.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, composed: true, clientX: x, clientY: y }));

		const setup = async () => {
			drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
			drillInSpy.mockReturnValue(false);
			const root = await fixture<HoverMenu>(hoverMarkup);
			await waitForUpdate(root);
			root.showPopover();
			await waitForUpdate(root);
			// The pointer has moved since the menu opened, so it counts.
			root.dispatchEvent(new MouseEvent('mousemove', { movementX: 4 }));
			const items = [...root.querySelectorAll(':scope > nldd-menu-item')] as HTMLElement[];
			const isOpen = (item: HTMLElement) => (item.querySelector(':scope > nldd-menu') as HTMLElement).matches(':popover-open');
			return { root, items, isOpen };
		};

		it('opens a submenu once the pointer stops on its item', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			expect(isOpen(items[0])).toBe(false);
			await until(() => isOpen(items[0]));
			cleanup(root);
		});

		it('opens a submenu straight away when the pointer slows down on its item', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			move(items[0], 10);
			await wait(20);
			move(items[0], 11);
			await waitForUpdate(root);
			expect(isOpen(items[0])).toBe(true);
			cleanup(root);
		});

		it('does not take a repeated event on the same spot for slowing down', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			move(items[0], 10);
			await wait(5);
			move(items[0], 10);
			await waitForUpdate(root);
			expect(isOpen(items[0])).toBe(false);
			await until(() => isOpen(items[0]));
			cleanup(root);
		});

		it('opens nothing while the pointer moves fast over an item', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			// Longer than the rest time, shorter than the delay.
			const start = performance.now();
			let x = 0;
			while (performance.now() - start < 100) {
				move(items[0], (x += 40));
				await wait(10);
			}
			expect(isOpen(items[0])).toBe(false);
			cleanup(root);
		});

		it('opens nothing for an item the pointer has moved on from', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			move(items[0], 0);
			await wait(10);
			root._activateItem(items[1]);
			await until(() => isOpen(items[1]));
			expect(isOpen(items[0])).toBe(false);
			cleanup(root);
		});

		const dividerMarkup = `
			<nldd-menu>
				<nldd-menu-item text="Afdrukken"></nldd-menu-item>
				<nldd-menu-divider style="height: 16px"></nldd-menu-divider>
				<nldd-menu-item text="Bewerken">
					<nldd-menu><nldd-menu-item text="Knip"></nldd-menu-item></nldd-menu>
				</nldd-menu-item>
			</nldd-menu>
		`;

		const setupDivider = async () => {
			drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
			drillInSpy.mockReturnValue(false);
			const root = await fixture<HoverMenu & { releaseAt(p: { x: number; y: number }): void }>(dividerMarkup);
			await waitForUpdate(root);
			root.showPopover();
			await waitForUpdate(root);
			const item = root.querySelector(':scope > nldd-menu-item:last-of-type') as HTMLElement;
			const divider = root.querySelector('nldd-menu-divider') as HTMLElement;
			const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
			return { root, item, divider, submenu };
		};

		it('opens nothing once the pointer moves from the item onto a divider', async () => {
			const { root, item, divider, submenu } = await setupDivider();
			window.removeEventListener('mouseover', ignore, { capture: true });
			root._activateItem(item);
			item.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, composed: true, movementX: 4 }));
			divider.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, composed: true }));
			await wait(200);
			expect(submenu.matches(':popover-open')).toBe(false);
			expect(item.hasAttribute('highlighted')).toBe(false);
			cleanup(root);
		});

		it('closes the open submenu when the pointer turns away onto a divider', async () => {
			const { root, item, submenu } = await setupDivider();
			root._activateItem(item);
			await until(() => submenu.matches(':popover-open'));
			// The divider's line lives in its shadow root; aim between the two items.
			const above = (root.querySelector(':scope > nldd-menu-item') as HTMLElement).getBoundingClientRect();
			const point = { x: above.left + above.width / 2, y: (above.bottom + item.getBoundingClientRect().top) / 2 };
			expect(document.elementFromPoint(point.x, point.y)?.closest('nldd-menu-item')).toBeNull();
			root.releaseAt(point);
			expect(submenu.matches(':popover-open')).toBe(false);
			cleanup(root);
		});

		it('keeps the submenu open when the pointer comes free on its opener', async () => {
			const { root, item, submenu } = await setupDivider();
			root._activateItem(item);
			await until(() => submenu.matches(':popover-open'));
			const rect = item.getBoundingClientRect();
			root.releaseAt({ x: rect.left + 4, y: rect.top + rect.height / 2 });
			expect(submenu.matches(':popover-open')).toBe(true);
			cleanup(root);
		});

		it('finds its own item when the menu sits in a shadow root', async () => {
			drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
			drillInSpy.mockReturnValue(false);
			const host = document.createElement('div');
			document.body.append(host);
			try {
				host.attachShadow({ mode: 'open' }).innerHTML = dividerMarkup;
				const root = host.shadowRoot!.querySelector('nldd-menu') as unknown as HoverMenu & { releaseAt(p: { x: number; y: number }): void };
				await waitForUpdate(root);
				root.showPopover();
				await waitForUpdate(root);
				const items = root.querySelectorAll(':scope > nldd-menu-item');
				const item = items[1] as HTMLElement;
				const submenu = item.querySelector(':scope > nldd-menu') as HTMLElement;
				// Opened directly: this is about releaseAt, not the hover timing.
				open(item, submenu);
				await until(() => submenu.matches(':popover-open'));
				const rect = item.getBoundingClientRect();
				root.releaseAt({ x: rect.left + 4, y: rect.top + rect.height / 2 });
				expect(submenu.matches(':popover-open')).toBe(true);
				const above = items[0].getBoundingClientRect();
				root.releaseAt({ x: above.left + 4, y: above.top + above.height / 2 });
				expect(submenu.matches(':popover-open')).toBe(false);
				expect(items[0].hasAttribute('highlighted')).toBe(true);
			} finally {
				host.remove();
			}
		});

		it('closes the open submenu when the pointer turns away out of the menu', async () => {
			const { root, item, submenu } = await setupDivider();
			root._activateItem(item);
			await until(() => submenu.matches(':popover-open'));
			const menuRect = root.getBoundingClientRect();
			const point = { x: menuRect.left + 10, y: menuRect.bottom + 20 };
			const below = document.elementFromPoint(point.x, point.y);
			expect(below).not.toBeNull();
			expect(below!.closest('nldd-menu')).toBeNull();
			root.releaseAt(point);
			expect(submenu.matches(':popover-open')).toBe(false);
			cleanup(root);
		});

		it('opens a submenu at the latest after its delay, however the pointer keeps moving', async () => {
			const { root, items, isOpen } = await setup();
			root._activateItem(items[0]);
			const start = performance.now();
			let x = 0;
			while (!isOpen(items[0]) && performance.now() - start < 400) {
				move(items[0], (x += 20));
				await wait(10);
			}
			expect(isOpen(items[0])).toBe(true);
			cleanup(root);
		});
	});
});

describe('nldd-menu-item type="submit"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('submits the form it stands in when chosen, and stays a plain menuitem', async () => {
		el = await fixture(`
			<form method="post" action="/uitloggen">
				<nldd-menu open>
					<nldd-menu-item type="submit" text="Uitloggen"></nldd-menu-item>
				</nldd-menu>
			</form>
		`);
		const form = el as HTMLFormElement;
		const item = el.querySelector('nldd-menu-item') as HTMLElement & { select(): void };
		await waitForUpdate(item);
		const order: string[] = [];
		item.addEventListener('select', () => order.push('select'));
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			order.push('submit');
		});
		item.select();
		expect(order).toEqual(['select', 'submit']);
		expect(getButton(item).getAttribute('role')).toBe('menuitem');
		expect(getButton(item).hasAttribute('aria-checked')).toBe(false);
	});

	it('submits the form its form attribute names', async () => {
		el = await fixture(`
			<div>
				<form id="verwijder-aanvraag" method="post"></form>
				<nldd-menu open>
					<nldd-menu-item type="submit" form="verwijder-aanvraag" text="Verwijder aanvraag"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		const form = el.querySelector('form')!;
		const item = el.querySelector('nldd-menu-item') as HTMLElement & { select(): void };
		await waitForUpdate(item);
		let submitted = false;
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			submitted = true;
		});
		item.select();
		expect(submitted).toBe(true);
	});

	it('submits nothing while disabled', async () => {
		el = await fixture(`
			<form method="post" action="/uitloggen">
				<nldd-menu open>
					<nldd-menu-item type="submit" text="Uitloggen" disabled></nldd-menu-item>
				</nldd-menu>
			</form>
		`);
		const item = el.querySelector('nldd-menu-item') as HTMLElement & { select(): void };
		await waitForUpdate(item);
		let submitted = false;
		el.addEventListener('submit', (event) => {
			event.preventDefault();
			submitted = true;
		});
		item.select();
		expect(submitted).toBe(false);
	});

	it('gives the menu no check-mark column', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Profiel"></nldd-menu-item>
				<nldd-menu-item type="submit" text="Uitloggen"></nldd-menu-item>
			</nldd-menu>
		`);
		(el as HTMLElement & { showPopover(): void }).showPopover();
		await waitForUpdate(el);
		const items = [...el.querySelectorAll('nldd-menu-item')] as (HTMLElement & { updateComplete: Promise<unknown> })[];
		await Promise.all(items.map((item) => item.updateComplete));
		const checkCell = (item: Element) => item.shadowRoot!.querySelector('.menu__item-check-mark-icon');
		expect(items.map(checkCell)).toEqual([null, null]);
	});
});

describe('nldd-menu confirms a choice', () => {
	let root: HTMLElement;

	afterEach(() => {
		if (root) cleanup(root);
	});

	it('blinks the chosen item and closes after it, with select right away', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-item text="Warmtepomp"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const [first, second] = Array.from(root.querySelectorAll('nldd-menu-item'));
		let selected = 0;
		root.addEventListener('select', () => selected++);
		first.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(selected).toBe(1);
		expect(first.hasAttribute('confirming')).toBe(true);
		expect(root.matches(':popover-open')).toBe(true);
		// A second click during the blink is not a second choice.
		second.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(selected).toBe(1);
		await new Promise((resolve) => setTimeout(resolve, 450));
		expect(root.matches(':popover-open')).toBe(false);
		expect(first.hasAttribute('confirming')).toBe(false);
	});

	it('closes at once with no-blink, also from a submenu', async () => {
		root = await fixture<HTMLElement>(
			'<nldd-menu no-blink><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-item text="Meer"><nldd-menu><nldd-menu-item text="Warmtepomp"></nldd-menu-item></nldd-menu></nldd-menu-item></nldd-menu>',
		);
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const first = root.querySelector('nldd-menu-item')!;
		let selected = 0;
		root.addEventListener('select', () => selected++);
		first.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(selected).toBe(1);
		expect(first.hasAttribute('confirming')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);

		root.showPopover();
		await waitForUpdate(root);
		const opener = root.querySelectorAll(':scope > nldd-menu-item')[1] as HTMLElement;
		const nested = opener.querySelector('nldd-menu-item')!;
		opener.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		await waitForUpdate(opener);
		nested.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(nested.hasAttribute('confirming')).toBe(false);
		expect(root.matches(':popover-open')).toBe(false);
	});

	it('keeps the highlight on the chosen item while it blinks', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-item text="Warmtepomp"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const [first, second] = Array.from(root.querySelectorAll('nldd-menu-item'));
		first.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		(root as HTMLElement & { moveHighlight(direction: 'next' | 'prev'): void }).moveHighlight('next');
		second.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true, composed: true }));
		second.dispatchEvent(new MouseEvent('mouseenter'));
		expect(first.hasAttribute('highlighted')).toBe(true);
		expect(second.hasAttribute('highlighted')).toBe(false);
		await new Promise((resolve) => setTimeout(resolve, 450));
	});

	it('holds the highlight after a tap, where there is no hover to blink from', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		const removeTokens = loadTokens();
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		button.click();
		expect(item.getAttribute('confirming')).toBe('touch');
		expect(getComputedStyle(button).animationName).toBe('menu-item-confirm-hold');
		removeTokens();
		await new Promise((resolve) => setTimeout(resolve, 650));
		expect(root.matches(':popover-open')).toBe(false);
		expect(item.hasAttribute('confirming')).toBe(false);
	});

	it('lights a tapped item from the press, so it does not go dark before the hold', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-item text="Warmtepomp"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const [first, second] = Array.from(root.querySelectorAll('nldd-menu-item'));
		const button = second.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		expect(second.hasAttribute('highlighted')).toBe(true);
		expect(first.hasAttribute('highlighted')).toBe(false);
		button.click();
		expect(second.hasAttribute('highlighted')).toBe(true);
		expect(second.getAttribute('confirming')).toBe('touch');
		await new Promise((resolve) => setTimeout(resolve, 650));
	});

	it('drops the highlight of a touch that turns into a scroll', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		button.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true, composed: true }));
		expect(item.hasAttribute('highlighted')).toBe(false);
	});

	it('does not highlight on a mouse press, where hover already does', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true, composed: true }));
		expect(item.hasAttribute('highlighted')).toBe(false);
	});

	it('still holds a tapped item with reduced motion, but closes at once after a click', async () => {
		const restore = await reduceMotion();
		try {
			root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
			await waitForUpdate(root);
			root.showPopover();
			await waitForUpdate(root);
			const item = root.querySelector('nldd-menu-item')!;
			const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
			button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
			button.click();
			expect(item.getAttribute('confirming')).toBe('touch');
			expect(root.matches(':popover-open')).toBe(true);
			await new Promise((resolve) => setTimeout(resolve, 650));
			expect(root.matches(':popover-open')).toBe(false);
			root.showPopover();
			await waitForUpdate(root);
			button.click();
			expect(item.hasAttribute('confirming')).toBe(false);
			expect(root.matches(':popover-open')).toBe(false);
		} finally {
			await restore();
		}
	});

	it('blinks for a select without a press, also after a tap', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		button.click();
		await new Promise((resolve) => setTimeout(resolve, 650));
		root.showPopover();
		await waitForUpdate(root);
		button.click();
		expect(item.getAttribute('confirming')).toBe('');
		await new Promise((resolve) => setTimeout(resolve, 450));
	});

	it('blinks for a select after a touch that scrolled instead', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		button.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true, composed: true }));
		button.click();
		expect(item.getAttribute('confirming')).toBe('');
		await new Promise((resolve) => setTimeout(resolve, 450));
	});

	it('blinks for a select after a tap that chose nothing', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-divider></nldd-menu-divider></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const divider = root.querySelector('nldd-menu-divider')!;
		divider.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		divider.click();
		item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(item.getAttribute('confirming')).toBe('');
		await new Promise((resolve) => setTimeout(resolve, 450));
	});

	it('blinks again after a key press that follows a tap', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
		button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true, composed: true }));
		button.click();
		expect(item.getAttribute('confirming')).toBe('');
		await new Promise((resolve) => setTimeout(resolve, 450));
	});

	it('does not blink in a listbox', async () => {
		root = await fixture<HTMLElement>('<nldd-menu variant="listbox"><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(item.hasAttribute('confirming')).toBe(false);
	});

	const pressAndClick = async (target: HTMLElement, pointerType = 'mouse'): Promise<void> => {
		target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType }));
		target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
		await waitForUpdate(target);
	};

	for (const pointerType of ['mouse', 'touch']) {
		it(`reopens on a ${pointerType} press of its nldd-button during the blink`, async () => {
			root = await fixture<HTMLElement>(`
				<nldd-button text="Menu">
					<nldd-menu slot="popup"><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>
				</nldd-button>
			`);
			await waitForUpdate(root);
			const inner = root.shadowRoot!.querySelector('button') as HTMLButtonElement;
			const menu = root.querySelector('nldd-menu') as HTMLElement;
			const item = menu.querySelector('nldd-menu-item')!;
			await pressAndClick(inner);
			expect(menu.matches(':popover-open')).toBe(true);
			await waitForUpdate(menu);

			const button = item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!;
			button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType }));
			button.click();
			expect(item.hasAttribute('confirming')).toBe(true);

			await pressAndClick(inner, pointerType);
			expect(item.hasAttribute('confirming')).toBe(false);
			expect(menu.matches(':popover-open')).toBe(true);
			// The blink's fallback timer is gone, so it does not close the reopened menu.
			await new Promise((resolve) => setTimeout(resolve, 450));
			expect(menu.matches(':popover-open')).toBe(true);
		});
	}

	it('reopens on a press of its anchor during the blink', async () => {
		root = await fixture<HTMLElement>(`
			<div>
				<button id="blink-anchor">Menu</button>
				<nldd-menu anchor="blink-anchor"><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>
			</div>
		`);
		const anchor = root.querySelector('button') as HTMLButtonElement;
		const menu = root.querySelector('nldd-menu') as HTMLElement;
		await waitForUpdate(menu);
		await pressAndClick(anchor);
		expect(menu.matches(':popover-open')).toBe(true);
		await waitForUpdate(menu);

		const item = menu.querySelector('nldd-menu-item')!;
		item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(item.hasAttribute('confirming')).toBe(true);

		await pressAndClick(anchor);
		expect(item.hasAttribute('confirming')).toBe(false);
		expect(menu.matches(':popover-open')).toBe(true);
	});

	it('stops the blink when the menu leaves the page', async () => {
		root = await fixture<HTMLElement>('<nldd-menu><nldd-menu-item text="Dakisolatie"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(root);
		root.showPopover();
		await waitForUpdate(root);
		const item = root.querySelector('nldd-menu-item')!;
		item.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		expect(item.hasAttribute('confirming')).toBe(true);
		root.remove();
		expect(item.hasAttribute('confirming')).toBe(false);
	});
});

describe('nldd-menu after it closed', () => {
	let wrap: HTMLElement;
	afterEach(() => wrap?.remove());

	async function nearBottom(): Promise<HTMLElement & { reposition(): Promise<void> }> {
		wrap = document.createElement('div');
		wrap.style.cssText = `position: fixed; left: 20px; top: ${innerHeight - 120}px`;
		wrap.innerHTML = `<nldd-button text="Acties"><nldd-menu slot="popup">${
			Array.from({ length: 6 }, (_, i) => `<nldd-menu-item text="Item ${i}"></nldd-menu-item>`).join('')
		}</nldd-menu></nldd-button>`;
		document.body.append(wrap);
		const menu = wrap.querySelector('nldd-menu') as HTMLElement & { reposition(): Promise<void> };
		await waitForUpdate(menu);
		return menu;
	}

	const opened = async (menu: HTMLElement): Promise<void> => {
		menu.showPopover();
		await until(() => menu.hasAttribute('positioned'));
	};

	it('stays put when asked to move after it closed', async () => {
		const menu = await nearBottom();
		await opened(menu);
		// WebKit and Gecko resize the hidden menu before the toggle event says it closed.
		menu.hidePopover();
		menu.style.top = '-999px';
		await menu.reposition();
		expect(menu.style.top).toBe('-999px');
	});
});

describe('nldd-menu – opens on the current choice', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => {
		cleanup(el);
		removeTokens();
	});

	it('scrolls the selected item to one and a half items below the top of the list, not the page', async () => {
		const items = Array.from({ length: 30 }, (_, i) =>
			`<nldd-menu-item type="radio" text="Item ${i + 1}"${i === 19 ? ' selected' : ''}></nldd-menu-item>`).join('');
		el = await fixture(`<div><button id="opener">Open</button><nldd-menu anchor="opener" max-items="5">${items}</nldd-menu></div>`);
		const menu = el.querySelector('nldd-menu') as HTMLElement & { updateComplete: Promise<unknown> };
		const pageScroll = document.scrollingElement!.scrollTop;
		menu.showPopover();
		const scroller = menu.shadowRoot!.querySelector<HTMLElement>('.menu__scroller')!;
		await until(() => scroller.scrollTop > 0);
		const selected = menu.querySelector('[selected]')!.getBoundingClientRect();
		const area = scroller.getBoundingClientRect();
		expect(Math.abs(selected.top - area.top - selected.height * 1.5)).toBeLessThan(2);
		expect(document.scrollingElement!.scrollTop).toBe(pageScroll);
		menu.hidePopover();
	});

	it('leaves the scrolling of a listbox to its field', async () => {
		const items = Array.from({ length: 30 }, (_, i) =>
			`<nldd-menu-item type="radio" text="Item ${i + 1}"${i === 19 ? ' selected' : ''}></nldd-menu-item>`).join('');
		el = await fixture(`<div><button id="opener">Open</button><nldd-menu anchor="opener" variant="listbox" max-items="5">${items}</nldd-menu></div>`);
		const menu = el.querySelector('nldd-menu') as HTMLElement & { updateComplete: Promise<unknown> };
		menu.showPopover();
		await menu.updateComplete;
		await new Promise(resolve => setTimeout(resolve, 50));
		expect(menu.shadowRoot!.querySelector<HTMLElement>('.menu__scroller')!.scrollTop).toBe(0);
		menu.hidePopover();
	});

	it('counts from the bottom edge when it flips above its anchor', async () => {
		const items = Array.from({ length: 30 }, (_, i) =>
			`<nldd-menu-item type="radio" text="Item ${i + 1}"${i === 19 ? ' selected' : ''}></nldd-menu-item>`).join('');
		el = await fixture(`<div><button id="opener" style="position: fixed; bottom: 0">Open</button><nldd-menu anchor="opener" max-items="5">${items}</nldd-menu></div>`);
		const menu = el.querySelector('nldd-menu') as HTMLElement;
		menu.showPopover();
		const scroller = menu.shadowRoot!.querySelector<HTMLElement>('.menu__scroller')!;
		await until(() => scroller.scrollTop > 0);
		const selected = menu.querySelector('[selected]')!.getBoundingClientRect();
		const area = scroller.getBoundingClientRect();
		expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(document.getElementById('opener')!.getBoundingClientRect().top + 1);
		expect(Math.abs(area.top + scroller.clientHeight - selected.bottom - selected.height * 1.5)).toBeLessThan(2);
		menu.hidePopover();
	});

	it('counts from the bottom edge when it opens above its anchor', async () => {
		const items = Array.from({ length: 30 }, (_, i) =>
			`<nldd-menu-item type="radio" text="Item ${i + 1}"${i === 19 ? ' selected' : ''}></nldd-menu-item>`).join('');
		el = await fixture(`<div><button id="opener" style="margin-top: 700px">Open</button><nldd-menu anchor="opener" placement="top-start" max-items="5">${items}</nldd-menu></div>`);
		const menu = el.querySelector('nldd-menu') as HTMLElement;
		menu.showPopover();
		const scroller = menu.shadowRoot!.querySelector<HTMLElement>('.menu__scroller')!;
		await until(() => scroller.scrollTop > 0);
		const selected = menu.querySelector('[selected]')!.getBoundingClientRect();
		const area = scroller.getBoundingClientRect();
		expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(document.getElementById('opener')!.getBoundingClientRect().top + 1);
		expect(Math.abs(area.top + scroller.clientHeight - selected.bottom - selected.height * 1.5)).toBeLessThan(2);
		menu.hidePopover();
	});
});

describe('nldd-menu-item – breaking long words', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => { cleanup(el); removeTokens(); });

	it('breaks its text and details with wrapUiText, inside a menu of 280px', async () => {
		el = await fixture('<div style="width: 280px"><nldd-menu-item text="Arbeidsongeschiktheidsverzekeringsaanvraag" details="Dakisolatie"></nldd-menu-item></div>');
		const item = el.querySelector('nldd-menu-item') as HTMLElement & { updateComplete: Promise<unknown> };
		await item.updateComplete;
		const root = item.shadowRoot!;
		expect(wrapOf(root.querySelector('.menu__item-text')!)).toEqual(wrapOfSets(wrapUiText));
		expect(wrapOf(root.querySelector('.menu__item-details')!)).toEqual(wrapOfSets(wrapUiText));
		const box = root.querySelector('.menu__item')!;
		expect(box.scrollWidth).toBeLessThanOrEqual(Math.ceil(box.getBoundingClientRect().width));
	});

	const parts = async (width: number, attrs: string) => {
		el = await fixture(`<div style="width: ${width}px"><nldd-menu-item ${attrs}></nldd-menu-item></div>`);
		const item = el.querySelector('nldd-menu-item') as HTMLElement & { updateComplete: Promise<unknown> };
		await item.updateComplete;
		const root = item.shadowRoot!;
		return {
			box: root.querySelector<HTMLElement>('.menu__item')!,
			text: root.querySelector<HTMLElement>('.menu__item-text')!,
			details: root.querySelector<HTMLElement>('.menu__item-details')!,
		};
	};

	const wordWidth = (word: string, like: HTMLElement) => {
		const probe = document.createElement('span');
		probe.style.font = getComputedStyle(like).font;
		probe.textContent = word;
		el.append(probe);
		return probe.getBoundingClientRect().width;
	};

	// #520: text took what a long details left over, down to 0px.
	it.each([280, 346])('keeps text at its longest word beside a long details, at %ipx', async (width) => {
		const { box, text } = await parts(width, 'text="Voornaam Achternaam" details="Senior beleidsadviseur digitale overheid"');
		expect(text.getBoundingClientRect().width).toBeGreaterThanOrEqual(Math.floor(wordWidth('Achternaam', text)));
		expect(box.scrollWidth).toBeLessThanOrEqual(Math.ceil(box.getBoundingClientRect().width));
	});

	it('keeps a short details on one line beside a long text', async () => {
		const { text, details } = await parts(280, 'text="Een nieuwe aanvraag voor dakisolatie indienen" details="Team Beleid"');
		expect(details.getClientRects().length).toBe(1);
		expect(details.getBoundingClientRect().width).toBeGreaterThanOrEqual(Math.floor(wordWidth('Team Beleid', details)));
		expect(text.getBoundingClientRect().width).toBeGreaterThan(100);
	});
});

// #503: a sheet that opens while the chosen item still blinks remembered the
// item, which is out of view once the menu has closed, so focus fell to the body.
describe('nldd-menu – focus after a sheet opened from a choice', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('goes back to the button of the menu when the sheet closes', async () => {
		el = await fixture(`
			<div>
				<nldd-button id="more" text="Acties">
					<nldd-menu slot="popup">
						<nldd-menu-item id="direct" text="Wijzigen"></nldd-menu-item>
					</nldd-menu>
				</nldd-button>
				<nldd-sheet accessible-label="Wijzigen"><nldd-button text="Sluit"></nldd-button></nldd-sheet>
			</div>
		`);
		const button = el.querySelector<HTMLElement>('#more')!;
		const menu = el.querySelector<HTMLElement>('nldd-menu')!;
		const sheet = el.querySelector('nldd-sheet') as HTMLElement & { show(): void; hide(): void };
		el.querySelector('#direct')!.addEventListener('select', () => sheet.show());
		await waitForUpdate(button);

		button.focus();
		await userEvent.keyboard('{Enter}');
		await until(() => menu.matches(':popover-open'));
		await until(() => {
			const active = deepActiveElement();
			return !!active && (active.id === 'direct' || el.querySelector('#direct')!.shadowRoot?.contains(active) === true);
		});
		await userEvent.keyboard('{Enter}');
		await until(() => sheet.matches(':popover-open, [open]') && !menu.matches(':popover-open'));

		const closed = new Promise((resolve) => sheet.addEventListener('close', resolve, { once: true }));
		sheet.hide();
		await closed;
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		const active = deepActiveElement();
		expect(active === button || button.shadowRoot!.contains(active)).toBe(true);
	});
});

describe('nldd-menu – gesture marker and the document listener', () => {
	it('spends a marker set while disconnected once the menu is connected', async () => {
		const menu = document.createElement('nldd-menu') as HTMLElement & { _collapsedByPointerGesture: boolean };
		menu._collapsedByPointerGesture = true;
		document.body.append(menu);
		try {
			document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
			expect(menu._collapsedByPointerGesture).toBe(false);
		} finally {
			menu.remove();
		}
	});

	it('leaves the marker alone while the menu is not on the page', async () => {
		const menu = document.createElement('nldd-menu') as HTMLElement & { _collapsedByPointerGesture: boolean };
		menu._collapsedByPointerGesture = true;
		document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(menu._collapsedByPointerGesture).toBe(true);
	});
});

describe('nldd-menu variant="popover"', () => {
	const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
	let el: HTMLElement;
	let drillInSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
		drillInSpy.mockReturnValue(false);
	});

	afterEach(() => {
		drillInSpy.mockRestore();
		if (el) cleanup(el);
		document.querySelectorAll('nldd-menu').forEach((menu) => menu.remove());
	});

	async function render(): Promise<{ root: HTMLElement; item: HTMLElement; submenu: HTMLElement & { close(): void }; buttons: HTMLButtonElement[] }> {
		el = await fixture<HTMLElement>(`
			<div>
				<button id="popover-variant-anchor">Meer</button>
				<nldd-menu anchor="popover-variant-anchor">
					<nldd-menu-item text="Emoji toevoegen">
						<nldd-menu variant="popover">
							<button>👍</button>
							<button>❤️</button>
						</nldd-menu>
					</nldd-menu-item>
					<nldd-menu-item text="Kopieer"></nldd-menu-item>
				</nldd-menu>
			</div>
		`);
		const root = el.querySelector<HTMLElement>(':scope > nldd-menu')!;
		await waitForUpdate(root);
		const item = root.querySelector<HTMLElement>(':scope > nldd-menu-item')!;
		const submenu = item.querySelector<HTMLElement & { close(): void }>(':scope > nldd-menu')!;
		await waitForUpdate(submenu);
		return { root, item, submenu, buttons: [...submenu.querySelectorAll('button')] };
	}

	async function openChain(root: HTMLElement, item: HTMLElement, submenu: HTMLElement): Promise<void> {
		root.showPopover();
		await waitForUpdate(root);
		item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu, item }, bubbles: true }));
		await waitForUpdate(root);
		await until(() => submenu.matches(':popover-open'));
	}

	it('stays open when text is selected in a field in it', async () => {
		const { root, item, submenu } = await render();
		const field = document.createElement('input');
		field.value = 'hallo wereld';
		submenu.append(field);
		await openChain(root, item, submenu);
		field.focus();
		field.setSelectionRange(0, 5);
		field.dispatchEvent(new Event('select', { bubbles: true }));
		await waitForUpdate(submenu);
		expect(submenu.matches(':popover-open')).toBe(true);
		expect(root.matches(':popover-open')).toBe(true);
	});

	it('stays open, with the menu it hangs in, on a choice in it, until close()', async () => {
		const { root, item, submenu } = await render();
		submenu.insertAdjacentHTML('beforeend', '<nldd-menu-item text="Meer emoji"></nldd-menu-item><span id="popover-variant-tabs"></span><button id="popover-variant-inner-anchor">Kies</button><nldd-menu anchor="popover-variant-inner-anchor"><nldd-menu-item text="Duim"></nldd-menu-item></nldd-menu>');
		await openChain(root, item, submenu);
		// An item of its own, a component that tells of a choice, and a menu in it.
		const own = submenu.querySelector<HTMLElement>(':scope > nldd-menu-item')!;
		own.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		submenu.querySelector('#popover-variant-tabs')!.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		const inner = submenu.querySelector<HTMLElement>(':scope > nldd-menu')!;
		submenu.querySelector<HTMLElement>('#popover-variant-inner-anchor')!.click();
		await until(() => inner.matches(':popover-open'));
		// The menu takes its opening from the toggle event, a task later.
		await new Promise((resolve) => setTimeout(resolve, 50));
		inner.querySelector('nldd-menu-item')!.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		// Past the blink of a chosen item.
		await new Promise((resolve) => setTimeout(resolve, 700));
		// A plain menu in it closes on its own item, as anywhere else.
		expect(inner.matches(':popover-open')).toBe(false);
		expect(submenu.matches(':popover-open')).toBe(true);
		expect(root.matches(':popover-open')).toBe(true);
		submenu.close();
		await until(() => !root.matches(':popover-open'));
	});

	it('is a dialog for a screen reader, and its item says so', async () => {
		const { item, submenu } = await render();
		await waitForUpdate(item);
		expect(submenu.shadowRoot!.querySelector('[role="dialog"]')).not.toBeNull();
		expect(submenu.shadowRoot!.querySelector('[role="menu"]')).toBeNull();
		expect(item.shadowRoot!.querySelector('button')!.getAttribute('aria-haspopup')).toBe('dialog');
		// Content of your own, not items: no empty state.
		expect(submenu.shadowRoot!.querySelector('[role="status"]')?.textContent?.trim() ?? '').toBe('');
	});

	it('leaves the arrow keys to its content, and goes back a level on Escape', async () => {
		const { root, item, submenu, buttons } = await render();
		await openChain(root, item, submenu);
		const itemFocus = vi.spyOn(item, 'focus');
		buttons[0].focus();
		buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }));
		buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
		expect([itemFocus.mock.calls.length, submenu.matches(':popover-open'), document.activeElement]).toEqual([0, true, buttons[0]]);
		buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
		expect([itemFocus.mock.calls.length, submenu.matches(':popover-open'), root.matches(':popover-open')]).toEqual([1, false, true]);
	});

	it('slides back to the menu on Escape when it slid in', async () => {
		drillInSpy.mockReturnValue(true);
		const { root, item, submenu, buttons } = await render();
		await openChain(root, item, submenu);
		expect(root.matches(':popover-open')).toBe(false);
		buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
		await until(() => root.matches(':popover-open'));
		expect([submenu.matches(':popover-open'), root.matches(':popover-open')]).toEqual([false, true]);
	});

	it('closes the whole stack with close()', async () => {
		const { root, item, submenu } = await render();
		await openChain(root, item, submenu);
		submenu.close();
		await until(() => !root.matches(':popover-open'));
		expect([root.matches(':popover-open'), submenu.matches(':popover-open')]).toEqual([false, false]);
	});

	it('keeps its side on a phone, as every menu without submenus does', async () => {
		drillInSpy.mockReturnValue(true);
		const cases = [
			['variant="popover"', '<button>👍</button>', true],
			['', '<nldd-menu-item text="Kopieer"></nldd-menu-item>', true],
			// With a submenu it takes the roomiest side, below, so the levels stay in
			// one place.
			['', '<nldd-menu-item text="Exporteer"><nldd-menu><nldd-menu-item text="Als PDF"></nldd-menu-item></nldd-menu></nldd-menu-item>', false],
		] as const;
		for (const [attributes, content, above] of cases) {
			el = await fixture<HTMLElement>(`
				<div>
					<button id="side-anchor" style="position: fixed; top: 40%;">Open</button>
					<nldd-menu anchor="side-anchor" placement="top" ${attributes}>${content}</nldd-menu>
				</div>
			`);
			const menu = el.querySelector<HTMLElement>(':scope > nldd-menu')!;
			const anchor = el.querySelector<HTMLElement>('#side-anchor')!;
			await waitForUpdate(menu);
			menu.showPopover();
			// Placed by Floating UI a few frames after it opens.
			await new Promise((resolve) => setTimeout(resolve, 200));
			expect([attributes, content.slice(0, 30), menu.getBoundingClientRect().bottom <= anchor.getBoundingClientRect().top]).toEqual([attributes, content.slice(0, 30), above]);
			cleanup(el);
		}
	});

	it('stays beside its anchor on a phone at the top or the bottom of the screen', async () => {
		drillInSpy.mockReturnValue(true);
		for (const edge of ['top', 'bottom']) {
			el = await fixture<HTMLElement>(`
				<div>
					<button id="corner-anchor" style="position: fixed; ${edge}: 10px; right: 10px; width: 40px;">Open</button>
					<nldd-menu anchor="corner-anchor" placement="left">${'<nldd-menu-item text="Kopieer"></nldd-menu-item>'.repeat(5)}</nldd-menu>
				</div>
			`);
			const menu = el.querySelector<HTMLElement>('nldd-menu')!;
			await waitForUpdate(menu);
			menu.style.width = '120px';
			menu.showPopover();
			await new Promise((resolve) => setTimeout(resolve, 200));
			expect(menu.getBoundingClientRect().right, edge).toBeLessThanOrEqual(el.querySelector('button')!.getBoundingClientRect().left);
			cleanup(el);
		}
	});

	it('goes below or above on a phone where neither side has the width for it', async () => {
		drillInSpy.mockReturnValue(true);
		for (const placement of ['left', 'right-start']) {
			el = await fixture<HTMLElement>(`
				<div>
					<button id="middle-anchor" style="position: fixed; top: 30%; left: calc(50% - 20px); width: 40px;">Open</button>
					<nldd-menu anchor="middle-anchor" placement="${placement}"><nldd-menu-item text="Kopieer"></nldd-menu-item></nldd-menu>
				</div>
			`);
			const menu = el.querySelector<HTMLElement>('nldd-menu')!;
			await waitForUpdate(menu);
			menu.style.width = '60vw';
			menu.showPopover();
			await new Promise((resolve) => setTimeout(resolve, 200));
			const { left, right } = menu.getBoundingClientRect();
			expect([left >= 0, right <= window.innerWidth], placement).toEqual([true, true]);
			cleanup(el);
		}
	});

	it('starts at its first control when it slid in, after the button back to its menu', async () => {
		drillInSpy.mockReturnValue(true);
		const { root, item, submenu, buttons } = await render();
		await openChain(root, item, submenu);
		await waitForUpdate(submenu);
		expect(submenu.shadowRoot!.querySelector('.menu__back-button')).not.toBeNull();
		(submenu as unknown as { _focusStart(): void })._focusStart();
		expect(document.activeElement).toBe(buttons[0]);
	});

	it('closes when Tab takes the focus out, also where it counts a button Safari passes over', async () => {
		el = await fixture<HTMLElement>(`
			<div>
				<button id="popover-root-anchor">Reageer</button>
				<nldd-menu variant="popover" anchor="popover-root-anchor">
					<input aria-label="Zoek">
					<button>👍</button>
				</nldd-menu>
				<button>Verder</button>
			</div>
		`);
		const popover = el.querySelector<HTMLElement>('nldd-menu')!;
		await waitForUpdate(popover);
		popover.showPopover();
		await waitForUpdate(popover);
		const input = popover.querySelector('input')!;
		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }));
		// Safari leaves the button out and goes on after the popover.
		el.querySelector<HTMLElement>(':scope > button:last-child')!.focus();
		expect(popover.matches(':popover-open')).toBe(false);
	});

	it('stays open when the focus goes elsewhere without Tab, as to a dialog it opens', async () => {
		el = await fixture<HTMLElement>(`
			<div>
				<button id="popover-stay-anchor">Reageer</button>
				<nldd-menu variant="popover" anchor="popover-stay-anchor">
					<input aria-label="Zoek">
				</nldd-menu>
				<button>Elders</button>
			</div>
		`);
		const popover = el.querySelector<HTMLElement>('nldd-menu')!;
		await waitForUpdate(popover);
		popover.showPopover();
		await waitForUpdate(popover);
		popover.querySelector('input')!.focus();
		el.querySelector<HTMLElement>(':scope > button:last-child')!.focus();
		expect(popover.matches(':popover-open')).toBe(true);
	});

	it('gives the focus to its first control on ArrowRight from its item', async () => {
		const { root, item, buttons } = await render();
		root.showPopover();
		await waitForUpdate(root);
		const focus = vi.spyOn(buttons[0], 'focus');
		item.setAttribute('data-focused', '');
		root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await until(() => focus.mock.calls.length > 0);
		expect(focus).toHaveBeenCalled();
	});
});

describe('nldd-menu fade where it scrolls', () => {
	let el: HTMLElement;
	let removeTokens: () => void;
	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => {
		if (el) cleanup(el);
		removeTokens();
	});

	it('drops the fade once the items left all fit', async () => {
		el = await fixture<HTMLElement>(`<nldd-menu>${'<nldd-menu-item text="Dossier"></nldd-menu-item>'.repeat(30)}</nldd-menu>`);
		el.showPopover();
		await waitForUpdate(el);
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.menu__scroller')!;
		// What Floating UI does for a menu with an anchor and little room.
		el.style.setProperty('--_menu-max-height', '200px');
		const fade = () => getComputedStyle(scroller).getPropertyValue('--_scroll-fade-mask-start');
		await vi.waitFor(() => expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight));
		scroller.scrollTop = scroller.scrollHeight;
		await vi.waitFor(() => expect(fade()).toBe('24px'));
		while (el.children.length > 2) el.lastElementChild!.remove();
		await vi.waitFor(() => expect(fade()).toBe('0px'));
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});
});

describe('nldd-menu Tab out of a submenu', () => {
	const NLDDMenuCtor = customElements.get('nldd-menu') as CustomElementConstructor;
	let el: HTMLElement;
	let drillInSpy: ReturnType<typeof vi.spyOn>;
	const ignore = (event: Event) => event.stopImmediatePropagation();
	const outside = ['resize', 'mouseenter', 'mouseover'];

	afterEach(() => {
		outside.forEach((type) => window.removeEventListener(type, ignore, { capture: true }));
		drillInSpy.mockRestore();
		if (el) cleanup(el);
		document.querySelectorAll('nldd-menu').forEach((menu) => menu.remove());
	});

	async function render(drillIn: boolean, submenu = '<nldd-menu><nldd-menu-item text="Knip"></nldd-menu-item><nldd-menu-item text="Plak"></nldd-menu-item></nldd-menu>') {
		outside.forEach((type) => window.addEventListener(type, ignore, { capture: true }));
		drillInSpy = vi.spyOn(NLDDMenuCtor.prototype as unknown as { _drillInMode: boolean }, '_drillInMode', 'get');
		drillInSpy.mockReturnValue(drillIn);
		el = await fixture<HTMLElement>(`
			<div>
				<button id="submenu-tab-anchor">Meer</button>
				<nldd-menu anchor="submenu-tab-anchor">
					<nldd-menu-item text="Kopieer"></nldd-menu-item>
					<nldd-menu-item text="Bewerken">${submenu}</nldd-menu-item>
				</nldd-menu>
				<button>Verder</button>
			</div>
		`);
		const root = el.querySelector<HTMLElement>(':scope > nldd-menu')!;
		await waitForUpdate(root);
		const item = root.querySelector<HTMLElement>(':scope > nldd-menu-item:last-of-type')!;
		const sub = item.querySelector<HTMLElement>(':scope > nldd-menu')!;
		await waitForUpdate(sub);
		root.showPopover();
		await waitForUpdate(root);
		item.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu: sub, item }, bubbles: true }));
		await waitForUpdate(root);
		await until(() => sub.matches(':popover-open'));
		const anchor = el.querySelector<HTMLElement>('#submenu-tab-anchor')!;
		const after = el.querySelector<HTMLElement>(':scope > button:last-child')!;
		return { root, sub, anchor, after };
	}

	const tab = (target: Element, shiftKey = false) => target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, composed: true, cancelable: true }));
	const focused = () => {
		let active = document.activeElement;
		while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
		return active;
	};

	for (const drillIn of [false, true]) {
		it(`closes every menu past the last item and goes on after the control${drillIn ? ', also when the submenu slides over' : ''}`, async () => {
			const { root, sub, after } = await render(drillIn);
			const items = sub.querySelectorAll<HTMLElement>('nldd-menu-item');
			items[1].focus();
			tab(items[1]);
			expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
			expect(after.contains(focused())).toBe(true);
		});
	}

	it('closes every menu and goes back to the control when nothing comes after it, as the submenu slides over', async () => {
		const { root, sub, anchor, after } = await render(true);
		after.remove();
		const items = sub.querySelectorAll<HTMLElement>('nldd-menu-item');
		items[1].focus();
		tab(items[1]);
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
		expect(anchor.contains(focused())).toBe(true);
	});

	it('leaves Shift+Tab from the first item to the button back as the submenu slides over, and closes every menu from there', async () => {
		const { root, sub, anchor } = await render(true);
		const first = sub.querySelector<HTMLElement>('nldd-menu-item')!;
		first.focus();
		expect(tab(first, true)).toBe(true);
		expect(sub.matches(':popover-open')).toBe(true);
		const back = sub.shadowRoot!.querySelector<HTMLElement>('.menu__back-button')!;
		back.focus();
		tab(back, true);
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
		expect(anchor.contains(focused())).toBe(true);
	});

	it('closes every menu past the last item of a submenu, also with a deeper level open from it', async () => {
		const { root, sub, after } = await render(false, '<nldd-menu><nldd-menu-item text="Knip"></nldd-menu-item><nldd-menu-item text="Plak"><nldd-menu><nldd-menu-item text="Als tekst"></nldd-menu-item></nldd-menu></nldd-menu-item></nldd-menu>');
		const opener = sub.querySelector<HTMLElement>(':scope > nldd-menu-item:last-of-type')!;
		const deeper = opener.querySelector<HTMLElement>(':scope > nldd-menu')!;
		opener.dispatchEvent(new CustomEvent('submenu-open', { detail: { submenu: deeper, item: opener }, bubbles: true }));
		await until(() => deeper.matches(':popover-open'));
		opener.focus();
		tab(opener);
		expect([root, sub, deeper].map((menu) => menu.matches(':popover-open'))).toEqual([false, false, false]);
		expect(after.contains(focused())).toBe(true);
	});

	it('closes every menu before the first item and goes back to the control on Shift+Tab', async () => {
		const { root, sub, anchor } = await render(false);
		const first = sub.querySelector<HTMLElement>('nldd-menu-item')!;
		first.focus();
		tab(first, true);
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
		expect(anchor.contains(focused())).toBe(true);
	});

	it('stays open on Tab between the items of a submenu under the last item', async () => {
		const { root, sub } = await render(false);
		const first = sub.querySelector<HTMLElement>('nldd-menu-item')!;
		first.focus();
		expect(tab(first)).toBe(true);
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([true, true]);
	});

	it('closes every menu past the last control of a popover', async () => {
		const { root, sub, after } = await render(false, '<nldd-menu variant="popover"><button>👍</button><button>❤️</button></nldd-menu>');
		const buttons = sub.querySelectorAll('button');
		buttons[1].focus();
		tab(buttons[1]);
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
		expect(after.contains(focused())).toBe(true);
	});

	it('closes every menu when Tab takes the focus out of a popover where Safari passes over a button', async () => {
		const { root, sub, after } = await render(false, '<nldd-menu variant="popover"><input aria-label="Zoek"><button>👍</button></nldd-menu>');
		const input = sub.querySelector('input')!;
		input.focus();
		tab(input);
		after.focus();
		expect([root.matches(':popover-open'), sub.matches(':popover-open')]).toEqual([false, false]);
	});
});

// #525
describe('nldd-menu-item – accessible-label', () => {
	let el: HTMLElement;

	afterEach(() => { if (el) cleanup(el); });

	it('names a button and a link, and keeps the hint of the link', async () => {
		el = await fixture(`
			<nldd-menu>
				<nldd-menu-item text="Start" details="10" accessible-label="Start 10 taken"></nldd-menu-item>
				<nldd-menu-item text="Start" details="10" accessible-label="Start 10 taken" href="/start"></nldd-menu-item>
				<nldd-menu-item text="Start" details="10" accessible-label="Start 10 taken" href="/start" target="_blank"></nldd-menu-item>
				<nldd-menu-item text="Start" details="10"></nldd-menu-item>
			</nldd-menu>`);
		await waitForUpdate(el);
		const labels = [...el.querySelectorAll('nldd-menu-item')].map(item => item.shadowRoot!.querySelector('.menu__item')!.getAttribute('aria-label'));
		expect(labels[0]).toBe('Start 10 taken');
		expect(labels[1]).toBe('Start 10 taken');
		expect(labels[2]).toMatch(/^Start 10 taken, .*nieuw tabblad/);
		expect(labels[3]).toBeNull();
	});
});

// WebKit can keep a closed menu in the scroll height of the scroller around it,
// so the close lays it out as fixed for a moment. Chromium has no such error:
// what is tested here is that nothing of the workaround stays behind.
describe('nldd-menu in a scroller', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const nextToggle = (menu: Element) => new Promise((resolve) => { menu.addEventListener('toggle', resolve, { once: true }); });

	async function menuInScroller(): Promise<HTMLElement> {
		el = await fixture(`
			<div style="overflow-x: auto; height: 90px">
				<nldd-button expandable text="Bewerken">
					<nldd-menu slot="popup">
						${'<nldd-menu-item text="Kopieer"></nldd-menu-item>'.repeat(8)}
					</nldd-menu>
				</nldd-button>
			</div>
		`);
		await waitForUpdate(el);
		return el.querySelector<HTMLElement>('nldd-menu')!;
	}

	it('leaves no position and no scroll height behind after closing', async () => {
		const menu = await menuInScroller();
		const before = el.scrollHeight;
		let toggled = nextToggle(menu);
		menu.showPopover();
		await toggled;
		toggled = nextToggle(menu);
		menu.hidePopover();
		await toggled;
		expect(el.scrollHeight).toBe(before);
		expect(menu.style.position).toBe('');
	});

	it('opens in its own position when it opens again before the close is reported', async () => {
		const menu = await menuInScroller();
		const toggled = nextToggle(menu);
		menu.showPopover();
		await toggled;
		menu.hidePopover();
		menu.showPopover();
		expect(menu.style.position).toBe('');
		expect(getComputedStyle(menu).position).toBe('absolute');
	});
});

describe('nldd-menu – a pointer at rest', () => {
	let el: HTMLElement & { moveHighlight(direction: 'next' | 'prev'): void; filter(query: string): void };

	beforeEach(async () => {
		_resetInputModalityForTesting();
		el = await fixture('<nldd-menu variant="listbox"><nldd-menu-item text="Dakisolatie"></nldd-menu-item><nldd-menu-item text="Warmtepomp"></nldd-menu-item><nldd-menu-item text="Zonnepanelen"></nldd-menu-item></nldd-menu>');
		await waitForUpdate(el);
		el.showPopover();
		await waitForUpdate(el);
	});
	afterEach(() => cleanup(el));

	const items = () => Array.from(el.querySelectorAll<HTMLElement>('nldd-menu-item'));
	const enter = (item: HTMLElement) => item.dispatchEvent(new MouseEvent('mouseenter'));
	const move = (item: HTMLElement, movementX = 4) => item.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, composed: true, movementX }));
	const highlighted = () => items().filter((item) => item.hasAttribute('highlighted')).map((item) => item.getAttribute('text'));

	it('leaves the highlight alone when the menu opens under it, until it moves', () => {
		el.moveHighlight('next');
		enter(items()[2]);
		expect(highlighted()).toEqual(['Dakisolatie']);
		move(items()[2]);
		expect(highlighted()).toEqual(['Zonnepanelen']);
		enter(items()[1]);
		expect(highlighted()).toEqual(['Warmtepomp']);
	});

	it.each([
		['an arrow key', () => el.moveHighlight('next'), 'Warmtepomp'],
		['a filter', () => el.filter('dak'), 'Dakisolatie'],
	])('does not count after %s moved the items under it', (_, act, expected) => {
		move(items()[0]);
		act();
		enter(items()[2]);
		move(items()[2], 0);
		expect(highlighted()).toEqual([expected]);
	});
});
