import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { NLDDDocumentTabBar, NLDDDocumentTabBarItem } from './document-tab-bar.js';
import './document-tab-bar.js';

function threeTabBar(): string {
	return `
		<nldd-document-tab-bar accessible-label="Documenten">
			<nldd-document-tab-bar-item selected text="Artikel 1" supporting-text="Wet A"></nldd-document-tab-bar-item>
			<nldd-document-tab-bar-item text="Artikel 2" supporting-text="Wet B"></nldd-document-tab-bar-item>
			<nldd-document-tab-bar-item text="Artikel 3" supporting-text="Wet C"></nldd-document-tab-bar-item>
		</nldd-document-tab-bar>
	`;
}

function getItems(el: NLDDDocumentTabBar): NLDDDocumentTabBarItem[] {
	return Array.from(el.querySelectorAll('nldd-document-tab-bar-item'));
}

function clickItem(item: Element) {
	item.shadowRoot!.querySelector('.document-tab-bar__item-tab')!.dispatchEvent(
		new MouseEvent('click', { bubbles: true, composed: true })
	);
}

function clickDismiss(item: Element) {
	item.shadowRoot!.querySelector('.document-tab-bar__item-dismiss-button')!.dispatchEvent(
		new MouseEvent('click', { bubbles: true, composed: true })
	);
}

function pressKey(target: Element, key: string) {
	target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
}


/* ============================================================
   nldd-document-tab-bar-item – render
   ============================================================ */

describe('nldd-document-tab-bar-item', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-document-tab-bar-item></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders supporting text when provided', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1" supporting-text="Wet A"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		const supportingText = el.shadowRoot!.querySelector('.document-tab-bar__item-supporting-text');
		expect(supportingText).not.toBeNull();
		expect(supportingText!.textContent?.trim()).toBe('Wet A');
	});

	it('does not render supporting text when not provided', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__item-supporting-text')).toBeNull();
	});

	it('renders short-title in short slot', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1" short-text="Art. 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__item-short-text')!.textContent?.trim()).toBe('Art. 1');
	});

	it('falls back to title in short slot when short-title not provided', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__item-short-text')!.textContent?.trim()).toBe('Artikel 1');
	});

	it('falls back to supporting-text when short-supporting-text is not provided', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1" supporting-text="Wet A"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__item-short-supporting-text')!.textContent?.trim()).toBe('Wet A');
	});

	it('sets role="none" on host', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('none');
	});

	it('sets role="tab" on inner element', async () => {
		el = await fixture('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('[role="tab"]')).not.toBeNull();
	});
});


/* ============================================================
   nldd-document-tab-bar-item – short mode
   ============================================================ */

describe('nldd-document-tab-bar-item – short mode', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	function setItemWidth(item: HTMLElement, width: number) {
		// jsdom returns 0 from getBoundingClientRect; stub it for the seam that
		// _updateIsShort reads. Each test sets a different width.
		Object.defineProperty(item, 'getBoundingClientRect', {
			configurable: true,
			value: () => ({ width, height: 0, top: 0, left: 0, right: width, bottom: 0, x: 0, y: 0, toJSON: () => ({}) }),
		});
	}

	it('toggles _isShort and the tooltip timing gate via the threshold CSS var', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const item = getItems(el)[0] as NLDDDocumentTabBarItem;

		// Override the threshold so we don't depend on the production 200px.
		item.style.setProperty('--_document-tab-bar-short-text-threshold', '100px');

		// Below threshold → short mode active.
		setItemWidth(item, 50);
		(item as unknown as { _updateIsShort: () => void })._updateIsShort();
		await waitForUpdate(item);
		expect((item as unknown as { _isShort: boolean })._isShort).toBe(true);
		const tooltip = item.shadowRoot!.querySelector('nldd-tooltip')!;
		expect((tooltip as unknown as { timing: string }).timing).toBe('delay');

		// Above threshold → tooltip suppressed (full text already inline).
		setItemWidth(item, 150);
		(item as unknown as { _updateIsShort: () => void })._updateIsShort();
		await waitForUpdate(item);
		expect((item as unknown as { _isShort: boolean })._isShort).toBe(false);
		expect(tooltip.getAttribute('timing')).toBe('never');
	});

	it('names a short tab by the text it shows, and describes it with the full text', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const item = getItems(el)[0] as NLDDDocumentTabBarItem;
		item.setAttribute('short-text', 'Art. 1');
		item.setAttribute('short-supporting-text', 'WA');
		item.style.setProperty('--_document-tab-bar-short-text-threshold', '100px');
		const tab = () => item.shadowRoot!.querySelector('.document-tab-bar__item-tab')!;

		setItemWidth(item, 50);
		(item as unknown as { _updateIsShort: () => void })._updateIsShort();
		await waitForUpdate(item);
		expect(tab().hasAttribute('aria-label')).toBe(false);
		const shown = tab().querySelector('.document-tab-bar__item-short')!;
		expect(shown.textContent!.replace(/\s+/g, ' ').trim()).toBe('Art. 1 WA');
		const description = item.shadowRoot!.getElementById(tab().getAttribute('aria-describedby')!)!;
		expect(description.textContent!.replace(/\s+/g, ' ').trim()).toBe('Artikel 1 Wet A');

		setItemWidth(item, 150);
		(item as unknown as { _updateIsShort: () => void })._updateIsShort();
		await waitForUpdate(item);
		expect(tab().getAttribute('aria-label')).toBe('Artikel 1 · Wet A');
		expect(tab().hasAttribute('aria-describedby')).toBe(false);
	});
});


/* ============================================================
   nldd-document-tab-bar-item – events
   ============================================================ */

describe('nldd-document-tab-bar-item – events', () => {
	let el: NLDDDocumentTabBarItem;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fires select event on click', async () => {
		el = await fixture<NLDDDocumentTabBarItem>('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('select', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		clickItem(el);

		expect(detail).toBeDefined();
		expect(detail.item).toBe(el);
	});

	it('does not set selected on itself after click', async () => {
		el = await fixture<NLDDDocumentTabBarItem>('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);

		clickItem(el);
		await waitForUpdate(el);

		expect(el.selected).toBe(false);
	});

	it('fires dismiss event on dismiss button click', async () => {
		el = await fixture<NLDDDocumentTabBarItem>('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('dismiss', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		clickDismiss(el);

		expect(detail).toBeDefined();
		expect(detail.item).toBe(el);
	});

	it('dismiss does not fire select', async () => {
		el = await fixture<NLDDDocumentTabBarItem>('<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>');
		await waitForUpdate(el);

		let selectFired = false;
		el.addEventListener('select', () => { selectFired = true; });
		clickDismiss(el);

		expect(selectFired).toBe(false);
	});
});


/* ============================================================
   nldd-document-tab-bar – render & ARIA
   ============================================================ */

describe('nldd-document-tab-bar', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-document-tab-bar accessible-label="Docs"></nldd-document-tab-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders a div container by default', async () => {
		el = await fixture(threeTabBar());
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('nav')).toBeNull();
	});

	it('sets role="tablist" on items container', async () => {
		el = await fixture(threeTabBar());
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__items')!.getAttribute('role')).toBe('tablist');
	});

	it('does not set role on host', async () => {
		el = await fixture(threeTabBar());
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBeNull();
	});
});


/* ============================================================
   nldd-document-tab-bar – accessible label
   ============================================================ */

describe('nldd-document-tab-bar – accessible label', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('falls back to "Tabbladen" when no accessible-label is provided', async () => {
		el = await fixture<NLDDDocumentTabBar>('<nldd-document-tab-bar></nldd-document-tab-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__items')!.getAttribute('aria-label')).toBe('Tabbladen');
	});

	it('forwards accessible-label to container aria-label', async () => {
		el = await fixture<NLDDDocumentTabBar>('<nldd-document-tab-bar accessible-label="Mijn documenten"></nldd-document-tab-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.document-tab-bar__items')!.getAttribute('aria-label')).toBe('Mijn documenten');
	});
});


/* ============================================================
   nldd-document-tab-bar – item selection
   ============================================================ */

describe('nldd-document-tab-bar – item selection', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('deselects other items when one is selected', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		expect(items[0].selected).toBe(true);

		clickItem(items[1]);
		await waitForUpdate(el);

		expect(items[0].selected).toBe(false);
		expect(items[1].selected).toBe(true);
	});

	it('dispatches tab-change event with item detail', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('tab-change', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);

		clickItem(getItems(el)[1]);
		await waitForUpdate(el);

		expect(detail).toBeDefined();
		expect(detail.item).toBe(getItems(el)[1]);
	});

	it('select event does not bubble past the tab bar', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		let selectBubbled = false;
		document.addEventListener('select', () => { selectBubbled = true; }, { once: true });

		clickItem(getItems(el)[0]);
		await waitForUpdate(el);

		expect(selectBubbled).toBe(false);
	});
});


/* ============================================================
   nldd-document-tab-bar – dismiss
   ============================================================ */

describe('nldd-document-tab-bar – dismiss', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('dispatches tab-dismiss with item and nextItem', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('tab-dismiss', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);

		const items = getItems(el);
		clickDismiss(items[0]);
		await waitForUpdate(el);

		expect(detail.item).toBe(items[0]);
	});

	it('selects right neighbor when selected item is dismissed', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		expect(items[0].selected).toBe(true);

		let detail: any;
		el.addEventListener('tab-dismiss', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);

		clickDismiss(items[0]);
		await waitForUpdate(el);

		expect(detail.nextItem).toBe(items[1]);
		expect(items[1].selected).toBe(true);
	});

	it('selects left neighbor when rightmost selected item is dismissed', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar accessible-label="Docs">
				<nldd-document-tab-bar-item text="A"></nldd-document-tab-bar-item>
				<nldd-document-tab-bar-item selected text="B"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);

		const items = getItems(el);
		let detail: any;
		el.addEventListener('tab-dismiss', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);

		clickDismiss(items[1]);
		await waitForUpdate(el);

		expect(detail.nextItem).toBe(items[0]);
		expect(items[0].selected).toBe(true);
	});

	it('nextItem is null when unselected item is dismissed', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('tab-dismiss', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);

		clickDismiss(getItems(el)[1]);
		await waitForUpdate(el);

		expect(detail.nextItem).toBeNull();
	});

	it('dispatches tab-empty when last item is dismissed', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar accessible-label="Docs">
				<nldd-document-tab-bar-item selected text="A"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);

		let emptyFired = false;
		el.addEventListener('tab-empty', () => { emptyFired = true; });

		clickDismiss(getItems(el)[0]);
		await waitForUpdate(el);

		expect(emptyFired).toBe(true);
	});

	it('dismiss event does not bubble past the tab bar', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		let dismissBubbled = false;
		document.addEventListener('dismiss', () => { dismissBubbled = true; }, { once: true });

		clickDismiss(getItems(el)[0]);
		await waitForUpdate(el);

		expect(dismissBubbled).toBe(false);
	});
});


/* ============================================================
   nldd-document-tab-bar – keyboard navigation
   ============================================================ */

describe('nldd-document-tab-bar – keyboard navigation', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('first item has tabindex="0" when no tab is selected', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar>
				<nldd-document-tab-bar-item text="Artikel 1"></nldd-document-tab-bar-item>
				<nldd-document-tab-bar-item text="Artikel 2"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);
		const items = getItems(el);
		const tabA = items[0].shadowRoot!.querySelector('.document-tab-bar__item-tab')!;
		const tabB = items[1].shadowRoot!.querySelector('.document-tab-bar__item-tab')!;
		expect(tabA.getAttribute('tabindex')).toBe('0');
		expect(tabB.getAttribute('tabindex')).toBe('-1');
	});

	it('selected tab has tabindex="0"', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		const inner = items[0].shadowRoot!.querySelector('.document-tab-bar__item-tab')!;
		expect(inner.getAttribute('tabindex')).toBe('0');
	});

	it('non-selected tabs have tabindex="-1"', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		const innerB = items[1].shadowRoot!.querySelector('.document-tab-bar__item-tab')!;
		const innerC = items[2].shadowRoot!.querySelector('.document-tab-bar__item-tab')!;
		expect(innerB.getAttribute('tabindex')).toBe('-1');
		expect(innerC.getAttribute('tabindex')).toBe('-1');
	});

	it('focus moves to next selected tab after dismiss', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		const spy = vi.spyOn(items[1] as HTMLElement, 'focus');
		clickDismiss(items[0]);
		await waitForUpdate(el);
		expect(spy).toHaveBeenCalled();
	});

	it('dismiss button of non-selected tab has tabindex="-1"', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		const dismissBtn = items[1].shadowRoot!.querySelector('.document-tab-bar__item-dismiss-button')!;
		expect(dismissBtn.getAttribute('tabindex')).toBe('-1');
	});

	it('dismiss button of selected tab has tabindex="0"', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		const dismissBtn = items[0].shadowRoot!.querySelector('.document-tab-bar__item-dismiss-button')!;
		expect(dismissBtn.getAttribute('tabindex')).toBe('0');
	});

	it('ArrowRight auto-activates next tab', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		pressKey(items[0], 'ArrowRight');
		await waitForUpdate(el);
		expect(items[1].selected).toBe(true);
		expect(items[0].selected).toBe(false);
	});

	it('ArrowLeft auto-activates previous tab', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		pressKey(items[1], 'ArrowLeft');
		await waitForUpdate(el);
		expect(items[0].selected).toBe(true);
		expect(items[1].selected).toBe(false);
	});

	it('ArrowRight calls focus on next item', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		const spy = vi.spyOn(items[1] as HTMLElement, 'focus');
		pressKey(items[0], 'ArrowRight');
		expect(spy).toHaveBeenCalled();
	});

	it('ArrowLeft calls focus on previous item', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		const spy = vi.spyOn(items[0] as HTMLElement, 'focus');
		pressKey(items[1], 'ArrowLeft');
		expect(spy).toHaveBeenCalled();
	});

	it('ArrowRight wraps from last to first', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		const spy = vi.spyOn(items[0] as HTMLElement, 'focus');
		pressKey(items[2], 'ArrowRight');
		expect(spy).toHaveBeenCalled();
	});

	it('Home calls focus on first item', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		const spy = vi.spyOn(items[0] as HTMLElement, 'focus');
		pressKey(items[2], 'Home');
		expect(spy).toHaveBeenCalled();
	});

	it('End calls focus on last item', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);

		const items = getItems(el);
		const spy = vi.spyOn(items[2] as HTMLElement, 'focus');
		pressKey(items[0], 'End');
		expect(spy).toHaveBeenCalled();
	});
});


/* ============================================================
   nldd-document-tab-bar – navigation mode
   ============================================================ */

describe('nldd-document-tab-bar – navigation mode', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders a nav element when navigation is set', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar navigation accessible-label="Documenten">
				<nldd-document-tab-bar-item text="Artikel 1" href="/artikel-1"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nav')).not.toBeNull();
	});

	it('does not render role="tablist" when navigation is set', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar navigation accessible-label="Documenten">
				<nldd-document-tab-bar-item text="Artikel 1" href="/artikel-1"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('[role="tablist"]')).toBeNull();
	});

	it('renders an anchor when href is set on item', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const items = getItems(el);
		items[0].href = '/artikel-1';
		await waitForUpdate(el);
		expect(items[0].shadowRoot!.querySelector('a')).not.toBeNull();
	});

	it('sets aria-current="page" on selected item in navigation mode', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar navigation accessible-label="Documenten">
				<nldd-document-tab-bar-item selected text="Artikel 1" href="/artikel-1"></nldd-document-tab-bar-item>
				<nldd-document-tab-bar-item text="Artikel 2" href="/artikel-2"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);
		const items = getItems(el);
		const linkA = items[0].shadowRoot!.querySelector('a')!;
		const linkB = items[1].shadowRoot!.querySelector('a')!;
		expect(linkA.getAttribute('aria-current')).toBe('page');
		expect(linkB.getAttribute('aria-current')).toBeNull();
	});

	it('does not auto-activate on ArrowRight in navigation mode', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<nldd-document-tab-bar navigation accessible-label="Documenten">
				<nldd-document-tab-bar-item selected text="Artikel 1" href="/artikel-1"></nldd-document-tab-bar-item>
				<nldd-document-tab-bar-item text="Artikel 2" href="/artikel-2"></nldd-document-tab-bar-item>
			</nldd-document-tab-bar>
		`);
		await waitForUpdate(el);
		const items = getItems(el);
		pressKey(items[0], 'ArrowRight');
		await waitForUpdate(el);
		expect(items[0].selected).toBe(true);
		expect(items[1].selected).toBe(false);
	});
});

describe('nldd-document-tab-bar – translations', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('uses default Dutch overflow label', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		await waitForUpdate(el);
		const overflowBtn = el.shadowRoot!.querySelector('.document-tab-bar__overflow-button nldd-icon-button');
		expect(overflowBtn?.getAttribute('text')).toBe('Toon meer tabbladen');
	});

	it('accepts custom translations via property', async () => {
		el = await fixture<NLDDDocumentTabBar>(threeTabBar());
		(el as NLDDDocumentTabBar).translations = {
			'components.document-tab-bar.show-more-tabs-action': 'Show more tabs',
		};
		await waitForUpdate(el);
		const overflowBtn = el.shadowRoot!.querySelector('.document-tab-bar__overflow-button nldd-icon-button');
		expect(overflowBtn?.getAttribute('text')).toBe('Show more tabs');
	});
});


/* Closing a row of tabs with the pointer: the next close button has to come to
   the pointer, so the tabs keep their width until the pointer leaves the bar. */
describe('nldd-document-tab-bar – sluiten met de muis', () => {
	let el: NLDDDocumentTabBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const make = async (): Promise<NLDDDocumentTabBar> => {
		el = await fixture<NLDDDocumentTabBar>(`
			<div style="width: 900px">
				<nldd-document-tab-bar accessible-label="Documenten">
					<nldd-document-tab-bar-item selected text="Aanvraag A-1042"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Aanvraag A-1043"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Dossier D-318"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Dossier D-319"></nldd-document-tab-bar-item>
				</nldd-document-tab-bar>
			</div>
		`);
		const bar = el.querySelector('nldd-document-tab-bar') as NLDDDocumentTabBar;
		await waitForUpdate(bar);
		bar.addEventListener('tab-dismiss', (e) => ((e as CustomEvent).detail.item as HTMLElement).remove());
		return bar;
	};

	const widths = (bar: NLDDDocumentTabBar) => getItems(bar).map(item => Math.round(item.getBoundingClientRect().width));
	const usePointer = () => document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }));
	const useKeyboard = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));

	it('houdt de breedte van de andere tabs vast tot de muis de balk verlaat', async () => {
		const bar = await make();
		const before = widths(bar)[1];
		usePointer();
		clickDismiss(getItems(bar)[0]);
		await waitForUpdate(bar);

		expect(getItems(bar).length).toBe(3);
		expect(widths(bar)).toEqual([before, before, before]);

		bar.dispatchEvent(new PointerEvent('pointerleave'));
		await waitForUpdate(bar);
		expect(widths(bar)[0]).toBeGreaterThan(before);
	});

	it('houdt de breedte vast over meer sluitingen achter elkaar', async () => {
		const bar = await make();
		const before = widths(bar)[0];
		usePointer();
		clickDismiss(getItems(bar)[0]);
		clickDismiss(getItems(bar)[0]);
		await waitForUpdate(bar);
		expect(widths(bar)).toEqual([before, before]);
		bar.dispatchEvent(new PointerEvent('pointerleave'));
	});

	it('laat niets opschuiven als tabs uit de overloop terugkomen en de overloopknop verdwijnt', async () => {
		el = await fixture<NLDDDocumentTabBar>(`
			<div style="width: 520px">
				<nldd-document-tab-bar accessible-label="Documenten">
					${Array.from({ length: 7 }, (_, i) => `<nldd-document-tab-bar-item ${i === 0 ? 'selected' : ''} text="Aanvraag A-${1042 + i}"></nldd-document-tab-bar-item>`).join('')}
				</nldd-document-tab-bar>
			</div>
		`);
		const bar = el.querySelector('nldd-document-tab-bar') as NLDDDocumentTabBar;
		await waitForUpdate(bar);
		bar.addEventListener('tab-dismiss', (e) => ((e as CustomEvent).detail.item as HTMLElement).remove());
		await new Promise(requestAnimationFrame);
		const lefts = () => getItems(bar).filter(item => !item.hidden).map(item => Math.round(item.getBoundingClientRect().left));
		const before = lefts();
		expect(getItems(bar).some(item => item.hidden)).toBe(true);

		usePointer();
		// Close until the overflow is empty and one more, so the step where
		// the overflow button goes away is part of it.
		let closes = 0;
		while (closes < 10 && (getItems(bar).some(item => item.hidden) || closes === 0 || lefts().length === before.length)) {
			clickDismiss(getItems(bar)[0]);
			await new Promise(requestAnimationFrame);
			await waitForUpdate(bar);
			closes++;
			// Every tab that is still shown stands where a tab stood before.
			expect(lefts()).toEqual(before.slice(0, lefts().length));
		}
		expect(getItems(bar).some(item => item.hidden)).toBe(false);
		bar.dispatchEvent(new PointerEvent('pointerleave'));
	});

	it('laat de breedtes los als de balk van breedte verandert', async () => {
		const bar = await make();
		usePointer();
		clickDismiss(getItems(bar)[0]);
		await waitForUpdate(bar);
		expect(bar.hasAttribute('data-holding-widths')).toBe(true);

		(el as HTMLElement).style.width = '600px';
		await expect.poll(() => bar.hasAttribute('data-holding-widths')).toBe(false);
	});

	it('verdeelt de tabs meteen als de laatste van de rij sluit en er niets in de overloop staat', async () => {
		const bar = await make();
		const before = widths(bar)[0];
		usePointer();
		clickDismiss(getItems(bar)[3]);
		await waitForUpdate(bar);
		expect(bar.hasAttribute('data-holding-widths')).toBe(false);
		expect(widths(bar)[0]).toBeGreaterThan(before);
	});

	it('verdeelt de tabs meteen bij sluiten met het toetsenbord', async () => {
		const bar = await make();
		const before = widths(bar)[1];
		useKeyboard();
		clickDismiss(getItems(bar)[0]);
		await waitForUpdate(bar);
		expect(widths(bar)[0]).toBeGreaterThan(before);
	});
});

/* ============================================================
   While the page loads, and the overflow menu

   The parser sends a slotchange per tab it adds; each would measure the bar
   and fill its menu again. The bar does that once, after the parse. The menu
   is filled when it opens.
   ============================================================ */

describe('nldd-document-tab-bar – while the page loads', () => {
	let el: HTMLElement;
	let finishLoading: (() => void) | null = null;

	afterEach(() => {
		finishLoading?.();
		finishLoading = null;
		if (el) cleanup(el);
	});

	/** The document says it is loading until the returned function. */
	function pretendLoading(): () => void {
		Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' });
		return () => {
			delete (document as { readyState?: string }).readyState;
			document.dispatchEvent(new Event('readystatechange'));
		};
	}

	const tabs = (count: number) => Array.from({ length: count }, (_, i) =>
		`<nldd-document-tab-bar-item ${i === 0 ? 'selected' : ''} text="Aanvraag A-${1042 + i}"></nldd-document-tab-bar-item>`).join('');

	it('handles the tabs once after the parse, not per tab', async () => {
		const bar = await fixture<NLDDDocumentTabBar>('<nldd-document-tab-bar accessible-label="Documenten"></nldd-document-tab-bar>');
		el = bar;
		await waitForUpdate(bar);
		const handled = vi.spyOn(bar as unknown as { _slotChanged: () => void }, '_slotChanged');
		let slotChanges = 0;
		bar.shadowRoot!.querySelector('slot:not([name])')!.addEventListener('slotchange', () => slotChanges++);
		finishLoading = pretendLoading();
		for (let i = 0; i < 3; i++) {
			const item = document.createElement('nldd-document-tab-bar-item');
			item.setAttribute('text', `Dossier D-${318 + i}`);
			bar.append(item);
			// Microtasks only, as between two elements of a parse: no frame.
			for (let j = 0; j < 3; j++) await Promise.resolve();
		}
		expect(slotChanges).toBe(3);
		expect(handled).not.toHaveBeenCalled();
		finishLoading();
		finishLoading = null;
		expect(handled).toHaveBeenCalledTimes(1);
		expect(getItems(bar)[0]._isFallbackFocusable).toBe(true);
	});

	it('fills the overflow menu when it opens', async () => {
		el = await fixture(`<div style="width: 520px"><nldd-document-tab-bar accessible-label="Documenten">${tabs(9)}</nldd-document-tab-bar></div>`);
		const bar = el.querySelector('nldd-document-tab-bar') as NLDDDocumentTabBar;
		await waitForUpdate(bar);
		await new Promise(requestAnimationFrame);
		await waitForUpdate(bar);
		const hidden = getItems(bar).filter(item => item.hidden);
		expect(hidden.length).toBeGreaterThan(0);

		const menu = bar.shadowRoot!.querySelector('nldd-menu') as HTMLElement;
		expect(menu.children.length).toBe(0);
		menu.showPopover();
		expect([...menu.children].map(item => item.getAttribute('text'))).toEqual(hidden.map(item => item.text));
		menu.hidePopover();
	});

	it('closes the overflow menu when the bar gets another width, and lists what does not fit then', async () => {
		el = await fixture(`<div style="width: 520px"><nldd-document-tab-bar accessible-label="Documenten">${tabs(9)}</nldd-document-tab-bar></div>`);
		const bar = el.querySelector('nldd-document-tab-bar') as NLDDDocumentTabBar;
		await expect.poll(() => bar._overflowCount).toBeGreaterThan(0);
		const menu = bar.shadowRoot!.querySelector('nldd-menu') as HTMLElement;
		const button = bar.shadowRoot!.querySelector<HTMLElement>('.document-tab-bar__overflow-button nldd-icon-button')!;
		(button.shadowRoot!.querySelector('button') as HTMLElement).click();
		await expect.poll(() => bar._menuOpen).toBe(true);
		await new Promise(resolve => setTimeout(resolve, 100));
		expect(menu.matches(':popover-open')).toBe(true);
		const before = bar._overflowCount;

		el.style.width = '700px';
		await expect.poll(() => menu.matches(':popover-open')).toBe(false);
		await expect.poll(() => bar._overflowCount).toBeLessThan(before);
		await expect.poll(() => bar._menuOpen).toBe(false);
		menu.showPopover();
		expect(menu.children.length).toBe(bar._overflowCount);
		menu.hidePopover();
	});
});

describe('nldd-document-tab-bar – overflow after reconnecting', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	it('volgt de breedte van de rij weer als de balk opnieuw in de pagina komt', async () => {
		el = await fixture(`
			<div style="width: 900px">
				<nldd-document-tab-bar accessible-label="Documenten">
					<nldd-document-tab-bar-item selected text="Aanvraag A-1042"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Aanvraag A-1043"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Dossier D-318"></nldd-document-tab-bar-item>
					<nldd-document-tab-bar-item text="Dossier D-319"></nldd-document-tab-bar-item>
				</nldd-document-tab-bar>
			</div>
		`);
		const bar = el.querySelector('nldd-document-tab-bar') as NLDDDocumentTabBar;
		await waitForUpdate(bar);
		await expect.poll(() => bar._overflowCount).toBe(0);
		bar.remove();
		el.append(bar);
		await waitForUpdate(bar);
		el.style.width = '200px';
		await expect.poll(() => bar._overflowCount).toBeGreaterThan(0);
	});
});
