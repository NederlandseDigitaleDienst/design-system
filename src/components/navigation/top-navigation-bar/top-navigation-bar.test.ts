import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { page } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, nextFrames } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDTopNavigationBar } from './top-navigation-bar.js';
import './top-navigation-bar.js';
import '../../status-and-feedback/status-bar/status-bar.js';
import { wrapUiText } from '../../../assets/styles/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../assets/styles/text-wrap.fixtures.js';

function navWithGlobalItems(): string {
	return `
		<nldd-top-navigation-bar website-title="DigID">
			<nldd-menu-bar slot="global">
				<nldd-menu-bar-item text="Home"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="About"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Contact"></nldd-menu-bar-item>
			</nldd-menu-bar>
		</nldd-top-navigation-bar>
	`;
}

function navWithUtility(): string {
	return `
		<nldd-top-navigation-bar website-title="DigID">
			<nldd-menu-bar slot="utility">
				<nldd-menu-bar-item text="Zoeken" icon="magnifier"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Account" icon="person" expandable></nldd-menu-bar-item>
			</nldd-menu-bar>
		</nldd-top-navigation-bar>
	`;
}

describe('nldd-top-navigation-bar', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-top-navigation-bar></nldd-top-navigation-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
		expect(el).toBeInstanceOf(customElements.get('nldd-top-navigation-bar'));
	});

	it('width="full" sets no --_top-navigation-bar-max-width inline style', async () => {
		el = await fixture('<nldd-top-navigation-bar width="full"></nldd-top-navigation-bar>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_top-navigation-bar-max-width')).toBe('');
	});

	it('a CSS-length width feeds --_top-navigation-bar-max-width inline', async () => {
		el = await fixture('<nldd-top-navigation-bar width="800px"></nldd-top-navigation-bar>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_top-navigation-bar-max-width')).toBe('800px');
	});

	it('an invalid width sets no --_top-navigation-bar-max-width', async () => {
		el = await fixture('<nldd-top-navigation-bar width="not-a-length"></nldd-top-navigation-bar>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_top-navigation-bar-max-width')).toBe('');
	});

	it('caps each bar to the content width and never overflows (page-section layout)', async () => {
		el = await fixture(navWithGlobalItems());
		await waitForUpdate(el);
		// variables.css tokens are not loaded in the unit-test page; inject the few
		// this layout reads (values mirror variables.css) so the var() lengths resolve.
		el.style.setProperty('--semantics-page-sections-sm-margin-inline', '16px');
		el.style.setProperty('--semantics-page-sections-md-margin-inline', '40px');
		el.style.setProperty('--semantics-page-sections-lg-margin-inline', '56px');
		el.style.setProperty('--semantics-page-sections-body-max-width', '1280px');
		el.style.setProperty('--semantics-menu-bar-items-inline-padding', '8px');
		const sr = el.shadowRoot!;
		const host = el.getBoundingClientRect();
		const logoBar = sr.querySelector('.top-navigation-bar__logo-bar')!.getBoundingClientRect();
		const mainBar = sr.querySelector('.top-navigation-bar__main-bar')!.getBoundingClientRect();
		// the wrapper inline margin insets every bar from the host edge
		expect(logoBar.left).toBeGreaterThan(host.left);
		expect(logoBar.right).toBeLessThan(host.right);
		// logo bar and main bar cap + center to the same content box
		expect(Math.abs(logoBar.left - mainBar.left)).toBeLessThanOrEqual(1);
		expect(Math.abs(logoBar.right - mainBar.right)).toBeLessThanOrEqual(1);
		// the menu negative inline margin must not force a horizontal scrollbar
		expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
	});

	it('renders logo by default', async () => {
		el = await fixture('<nldd-top-navigation-bar></nldd-top-navigation-bar>');
		await waitForUpdate(el);
		const logoBar = el.shadowRoot!.querySelector('.top-navigation-bar__logo-bar');
		expect(logoBar).not.toBeNull();
	});

	it('renders utility slot items inside the slotted menu-bar', async () => {
		el = await fixture(navWithUtility());
		await waitForUpdate(el);
		const utilityMenuBar = el.querySelector('nldd-menu-bar[slot="utility"]');
		expect(utilityMenuBar).not.toBeNull();
		expect(utilityMenuBar!.querySelectorAll('nldd-menu-bar-item').length).toBe(2);
	});

	it('renders menu-bar-end for utility slot', async () => {
		el = await fixture(navWithUtility());
		await waitForUpdate(el);
		const menuBarEnd = el.shadowRoot!.querySelector('.top-navigation-bar__menu-bar-end');
		expect(menuBarEnd).not.toBeNull();
	});
});

describe('nldd-top-navigation-bar – menu item selection', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('deselects other items when one is current', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);

		const items = el.querySelectorAll('nldd-menu-bar[slot="global"] > nldd-menu-bar-item');
		(items[0] as HTMLElement).click();
		await waitForUpdate(el);
		expect(items[0].hasAttribute('current')).toBe(true);

		(items[1] as HTMLElement).click();
		await waitForUpdate(el);
		expect(items[0].hasAttribute('current')).toBe(false);
		expect(items[1].hasAttribute('current')).toBe(true);
	});

	it('deselects an item made current as a property, as a framework does', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);

		const items = el.querySelectorAll<HTMLElement & { current: boolean }>('nldd-menu-bar[slot="global"] > nldd-menu-bar-item');
		items[0].current = true;
		items[1].click();
		await waitForUpdate(el);
		expect(items[0].current).toBe(false);
		expect(items[1].current).toBe(true);
	});

	it('dispatches itemselect event on item click', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('itemselect', ((e: CustomEvent) => {
			detail = e.detail;
		}) as EventListener);

		const items = el.querySelectorAll('nldd-menu-bar[slot="global"] > nldd-menu-bar-item');
		(items[1] as HTMLElement).click();
		await waitForUpdate(el);

		expect(detail).toBeDefined();
		expect(detail.item).toBe(items[1]);
	});

	it('does not set current when itemselect is prevented', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);

		el.addEventListener('itemselect', ((e: CustomEvent) => {
			e.preventDefault();
		}) as EventListener);

		const items = el.querySelectorAll('nldd-menu-bar[slot="global"] > nldd-menu-bar-item');
		(items[1] as HTMLElement).click();
		await waitForUpdate(el);

		expect(items[1].hasAttribute('current')).toBe(false);
	});
});

describe('nldd-top-navigation-bar – compact breakpoint', () => {
	let el: NLDDTopNavigationBar;
	let own: { width: number; height: number };

	const compact = () => [...el.querySelectorAll('nldd-menu-bar')].map(bar => bar.hasAttribute('compact'));

	beforeEach(() => { own = { width: window.innerWidth, height: window.innerHeight }; });
	afterEach(async () => {
		if (el) cleanup(el);
		await page.viewport(own.width, own.height);
	});

	it('sets compact on slotted menu-bars on a narrow screen', async () => {
		await page.viewport(400, 800);
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		expect(compact()).toEqual([true]);
	});

	it('leaves compact off on a wide screen', async () => {
		await page.viewport(1280, 800);
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		expect(compact()).toEqual([false]);
	});

	it('follows the window when it crosses the breakpoint', async () => {
		await page.viewport(1280, 800);
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		await page.viewport(400, 800);
		await expect.poll(compact).toEqual([true]);
		await page.viewport(1280, 800);
		await expect.poll(compact).toEqual([false]);
	});

	it('does not lay out the page to decide', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		const container = el.shadowRoot!.querySelector('.top-navigation-bar') as HTMLElement;
		const width = vi.spyOn(container, 'clientWidth', 'get');
		el._onGlobalSlotChange();
		expect(width).not.toHaveBeenCalled();
	});
});

describe('nldd-top-navigation-bar – menu sheet async guards', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
		document.querySelectorAll('nldd-sheet').forEach(s => s.remove());
	});

	it('does not create sheet after disconnect during async load', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar website-title="Test">
				<nldd-menu-bar slot="global">
					<nldd-menu-bar-item text="Home"></nldd-menu-bar-item>
				</nldd-menu-bar>
			</nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);

		// Trigger menu button click (starts async load)
		const menuButton = el.shadowRoot!.querySelector('.top-navigation-bar__menu-button nldd-menu-bar-item') as HTMLElement;
		if (menuButton) {
			const clickPromise = (el as any)._onMenuButtonClick();
			// Disconnect before load resolves
			cleanup(el);
			el = null as any;
			await clickPromise.catch(() => {});
			// Sheet should not be appended to body
			expect(document.querySelector('nldd-sheet')).toBeNull();
		}
	});
});

describe('nldd-top-navigation-bar – menu sheet items', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
		document.querySelectorAll('nldd-sheet').forEach(s => s.remove());
	});

	it('renders non-link items as real buttons and link items as anchors', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar website-title="Test">
				<nldd-menu-bar slot="global">
					<nldd-menu-bar-item text="Home" href="/home"></nldd-menu-bar-item>
					<nldd-menu-bar-item text="Zoeken"></nldd-menu-bar-item>
				</nldd-menu-bar>
			</nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);

		// Opens the sheet (loads deps) and syncs the list items into it.
		await (el as any)._onMenuButtonClick();
		const list = (el as any)._menuSheet.list as HTMLElement;
		const listItems = Array.from(list.querySelectorAll('nldd-list-item')) as HTMLElement[];
		expect(listItems.length).toBe(2);
		await Promise.all(listItems.map(li => (li as any).updateComplete));

		const [linkItem, buttonItem] = listItems;

		// Link item → anchor, no bogus type attribute
		expect(linkItem.getAttribute('href')).toBe('/home');
		expect(linkItem.getAttribute('type')).toBeNull();
		expect(linkItem.shadowRoot!.querySelector('a.list-item__action')).not.toBeNull();

		// Non-link item → real <button type="button">, opted in via `button`
		expect(buttonItem.hasAttribute('button')).toBe(true);
		expect(buttonItem.getAttribute('type')).toBeNull();
		const btn = buttonItem.shadowRoot!.querySelector('button.list-item__action') as HTMLButtonElement;
		expect(btn).not.toBeNull();
		expect(btn.getAttribute('type')).toBe('button');
	});
	// WCAG 1.3.1: in the menu behind the Menu button the current item was only
	// painted. The list is a navigation list now, so its link says so too.
	it('marks the current item in the menu sheet with aria-current', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar website-title="Test">
				<nldd-menu-bar slot="global" accessible-label="Hoofdmenu">
					<nldd-menu-bar-item text="Home" href="/home"></nldd-menu-bar-item>
					<nldd-menu-bar-item text="Over" href="/over" current></nldd-menu-bar-item>
				</nldd-menu-bar>
			</nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);

		await (el as any)._onMenuButtonClick();
		const list = (el as any)._menuSheet.list as HTMLElement;
		const [home, over] = Array.from(list.querySelectorAll('nldd-list-item')) as HTMLElement[];
		await waitForUpdate(over);

		expect(list.getAttribute('role')).toBe('navigation');
		expect(list.getAttribute('aria-label')).toBe('Hoofdmenu');
		await expect.poll(() => over.shadowRoot!.querySelector('a')!.getAttribute('aria-current')).toBe('page');
		expect(home.shadowRoot!.querySelector('a')!.hasAttribute('aria-current')).toBe(false);
	});
});

describe('nldd-top-navigation-bar – menu sheet drill-down', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
		document.querySelectorAll('nldd-sheet').forEach(s => s.remove());
	});

	const drillFixture = `
		<nldd-top-navigation-bar website-title="Test">
			<nldd-menu-bar slot="global">
				<nldd-menu-bar-item text="Home" href="/home"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Onderwerpen" expandable>
					<nldd-menu>
						<nldd-menu-item text="Zorg"></nldd-menu-item>
						<nldd-menu-item text="Wonen"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-bar-item>
			</nldd-menu-bar>
		</nldd-top-navigation-bar>
	`;

	async function openSheet(host: NLDDTopNavigationBar): Promise<HTMLElement> {
		// Call the menu-button handler directly rather than dispatching a DOM
		// click: it's async (it lazy-loads the sheet's dependencies) and returns a
		// promise we can await; a synthetic click gives no handle to await on.
		await (host as any)._onMenuButtonClick();
		const list = (host as any)._menuSheet.list as HTMLElement;
		await Promise.all(
			Array.from(list.querySelectorAll('nldd-list-item')).map(li => (li as any).updateComplete),
		);
		return list;
	}

	const labels = (list: HTMLElement): (string | null | undefined)[] =>
		Array.from(list.querySelectorAll('nldd-list-item'))
			.map(r => r.querySelector('nldd-text-cell')?.getAttribute('text'));

	it('shows a chevron on parent rows, drills into the submenu, and walks back', async () => {
		el = await fixture<NLDDTopNavigationBar>(drillFixture);
		await waitForUpdate(el);
		const list = await openSheet(el);
		const titleBar = (el as any)._menuSheet.titleBar as HTMLElement;
		expect(titleBar).not.toBeNull();

		// Root: a link row + a submenu row with a chevron, no back button.
		expect(labels(list)).toEqual(['Home', 'Onderwerpen']);
		expect(titleBar.getAttribute('text')).toBe('Menu');
		expect(titleBar.hasAttribute('back-text')).toBe(false);
		const parentRow = list.querySelectorAll('nldd-list-item')[1] as HTMLElement;
		expect(parentRow.hasAttribute('button')).toBe(true);
		expect(parentRow.querySelector('nldd-icon-cell')?.getAttribute('icon')).toBe('chevron-right-small');

		// Drill in → submenu items, title becomes the parent, back points home.
		parentRow.shadowRoot!.querySelector<HTMLButtonElement>('button.list-item__action')!.click();
		await waitForUpdate(el);
		expect(labels(list)).toEqual(['Zorg', 'Wonen']);
		expect(titleBar.getAttribute('text')).toBe('Onderwerpen');
		expect(titleBar.getAttribute('back-text')).toBe('Menu');

		// Back → root again.
		titleBar.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
		await waitForUpdate(el);
		expect(labels(list)).toEqual(['Home', 'Onderwerpen']);
		expect(titleBar.hasAttribute('back-text')).toBe(false);
	});

	it('puts the full title of each level above the rows, for the bar to take over on scroll', async () => {
		el = await fixture<NLDDTopNavigationBar>(drillFixture);
		await waitForUpdate(el);
		const list = await openSheet(el);
		const sheet = (el as any)._menuSheet;
		const titleBar = sheet.titleBar as HTMLElement;
		const title = sheet.title as HTMLElement;
		expect(title.localName).toBe('nldd-title');
		expect(titleBar.getAttribute('collapse-anchor')).toBe(title.id);
		expect(title.getAttribute('text')).toBe('Menu');
		// Above the rows, in the same section.
		expect(title.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

		(list.querySelectorAll('nldd-list-item')[1] as HTMLElement)
			.shadowRoot!.querySelector<HTMLButtonElement>('button.list-item__action')!.click();
		await waitForUpdate(el);
		expect(title.getAttribute('text')).toBe('Onderwerpen');

		titleBar.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
		await waitForUpdate(el);
		expect(title.getAttribute('text')).toBe('Menu');
	});

	it('returns focus to the opener row when walking back (APG)', async () => {
		el = await fixture<NLDDTopNavigationBar>(drillFixture);
		await waitForUpdate(el);
		const list = await openSheet(el);
		// Drill into "Onderwerpen" (the second row).
		(list.querySelectorAll('nldd-list-item')[1] as HTMLElement)
			.shadowRoot!.querySelector<HTMLButtonElement>('button.list-item__action')!.click();
		await waitForUpdate(el);
		// Walk back to the root level.
		const titleBar = (el as any)._menuSheet.titleBar as HTMLElement;
		expect(titleBar).not.toBeNull();
		titleBar.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
		await waitForUpdate(el);
		await new Promise(resolve => requestAnimationFrame(() => resolve(null)));
		// Focus lands on the "Onderwerpen" opener row, not the first ("Home") row.
		const rows = Array.from(list.querySelectorAll('nldd-list-item')) as HTMLElement[];
		expect(rows[1].matches(':focus-within')).toBe(true);
		expect(rows[0].matches(':focus-within')).toBe(false);
	});

	it('forwards a submenu leaf selection (without throwing on the closed popover)', async () => {
		el = await fixture<NLDDTopNavigationBar>(drillFixture);
		await waitForUpdate(el);
		const list = await openSheet(el);

		(list.querySelectorAll('nldd-list-item')[1] as HTMLElement)
			.shadowRoot!.querySelector<HTMLButtonElement>('button.list-item__action')!.click();
		await waitForUpdate(el);

		const zorgItem = el.querySelector('nldd-menu-item')!; // first submenu item
		let selected = false;
		zorgItem.addEventListener('select', () => { selected = true; });

		const zorgRow = list.querySelectorAll('nldd-list-item')[0] as HTMLElement;
		await (zorgRow as any).updateComplete;
		zorgRow.shadowRoot!.querySelector<HTMLButtonElement>('button.list-item__action')!.click();

		expect(selected).toBe(true);
	});
});

describe('nldd-top-navigation-bar – back button', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders back button when back-text="Terug" is set', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar back-text="Terug"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const backBtn = el.shadowRoot!.querySelector('nldd-menu-bar-item[icon="chevron-left"]');
		expect(backBtn).not.toBeNull();
	});

	it('dispatches back-click when back button without href is clicked', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar back-text="Terug"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);

		let fired = false;
		el.addEventListener('back-click', () => { fired = true; });

		const backBtn = el.shadowRoot!.querySelector('nldd-menu-bar-item[icon="chevron-left"]') as HTMLElement;
		backBtn?.click();
		expect(fired).toBe(true);
	});

	it('renders back button with href when back-href is set', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar back-href="/home" back-text="Home"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const backItem = el.shadowRoot!.querySelector('nldd-menu-bar-item[icon="chevron-left"]') as HTMLElement;
		expect(backItem).not.toBeNull();
		expect(backItem.getAttribute('href')).toBe('/home');
	});
});

describe('nldd-top-navigation-bar – href sanitization', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders logo as non-link when logo-href is a javascript: URI', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar logo-href="javascript:alert(1)"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.top-navigation-bar__logo');
		expect(link).toBeNull();
	});

	it('renders title as non-link when website-href is a javascript: URI', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar website-title="Test" website-href="javascript:void(0)"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.top-navigation-bar__website-title');
		expect(link).toBeNull();
	});

	it('renders logo link with safe href and aria-label', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar logo-href="/"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.top-navigation-bar__logo');
		expect(link).not.toBeNull();
		expect(link!.getAttribute('href')).toBe('/');
		expect(link!.getAttribute('aria-label')).toBeTruthy();
	});

	it('renders logo+wordmark as combined link when both logo-title and logo-href are set', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar logo-title="DigID" logo-href="/"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.top-navigation-bar__logo-and-wordmark');
		expect(link).not.toBeNull();
		expect(link!.getAttribute('href')).toBe('/');
		const logo = link!.querySelector('.top-navigation-bar__logo');
		expect(logo!.getAttribute('aria-hidden')).toBe('true');
		const wordmark = link!.querySelector('.top-navigation-bar__wordmark-title');
		expect(wordmark!.textContent!.trim()).toBe('DigID');
	});

	it('renders logo+wordmark as non-link when logo-href is a javascript: URI', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar logo-title="DigID" logo-href="javascript:alert(1)"></nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.top-navigation-bar__logo-and-wordmark');
		expect(link).toBeNull();
	});
});

describe('nldd-top-navigation-bar – i18n', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('applies default Dutch accessible-label to slotted global menu-bar', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		const menuBar = el.querySelector('nldd-menu-bar[slot="global"]')!;
		expect(menuBar.getAttribute('accessible-label')).toBe('Hoofdnavigatie');
	});

	it('does not override consumer-provided accessible-label on slotted menu-bar', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar>
				<nldd-menu-bar slot="global" accessible-label="Custom label">
					<nldd-menu-bar-item text="Home"></nldd-menu-bar-item>
				</nldd-menu-bar>
			</nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		const menuBar = el.querySelector('nldd-menu-bar[slot="global"]')!;
		expect(menuBar.getAttribute('accessible-label')).toBe('Custom label');
	});

	it('applies custom translations to slotted menu-bar', async () => {
		el = await fixture<NLDDTopNavigationBar>(navWithGlobalItems());
		await waitForUpdate(el);
		(el as NLDDTopNavigationBar).translations = {
			'components.top-navigation-bar.global-menu-bar-label': 'Main navigation',
		};
		await waitForUpdate(el);
		const menuBar = el.querySelector('nldd-menu-bar[slot="global"]')!;
		expect(menuBar.getAttribute('accessible-label')).toBe('Main navigation');
	});
});

describe('nldd-top-navigation-bar – wordmark beside the ribbon', () => {
	let el: HTMLElement;
	let own: { width: number; height: number };

	beforeEach(() => { own = { width: window.innerWidth, height: window.innerHeight }; });
	afterEach(async () => {
		if (el) cleanup(el);
		await page.viewport(own.width, own.height);
	});

	const tokens = '--semantics-brand-ribbon-sm-width: 40px; --semantics-brand-ribbon-lg-width: 48px; --primitives-space-16: 16px;';

	// The bar spans the window, so the window is as wide as the bar.
	const mount = async (width: string, attrs: string) => {
		await page.viewport(parseInt(width, 10), 800);
		el = await fixture(
			`<div style="width: ${width}; ${tokens}">`
			+ `<nldd-top-navigation-bar ${attrs.includes('logo-title') ? '' : 'logo-title="Nederlandse Digitale Dienst"'} ${attrs}></nldd-top-navigation-bar></div>`,
		);
		const bar = el.querySelector('nldd-top-navigation-bar') as NLDDTopNavigationBar;
		await waitForUpdate(bar);
		const q = (selector: string) => bar.shadowRoot!.querySelector(selector)?.getBoundingClientRect() as DOMRect;
		return { bar, logo: q('.top-navigation-bar__logo'), content: q('.top-navigation-bar__wordmark-content') };
	};

	// Beside the ribbon a phone has room for a few words a line, and an official
	// name with its ministry under it took seven lines, more than the hero below.
	it('shows no wordmark on a narrow screen, but keeps it as the name', async () => {
		const { bar, logo } = await mount(
			'375px',
			'logo-href="/" logo-subtitle="Ministerie van Economische Zaken en Klimaat" logo-supporting-text1="Directie Digitale Overheid"',
		);
		const shadow = bar.shadowRoot!;
		const logoBar = shadow.querySelector('.top-navigation-bar__logo-bar')!.getBoundingClientRect();
		const wordmark = shadow.querySelector('.top-navigation-bar__wordmark')!;
		const link = shadow.querySelector('a.top-navigation-bar__logo-and-wordmark')!;

		expect(Math.round(logoBar.height)).toBe(Math.round(logo.height));
		expect(wordmark.getBoundingClientRect().width).toBeLessThanOrEqual(1);
		expect(getComputedStyle(wordmark).display).not.toBe('none');
		expect(link.textContent).toContain('Ministerie van Economische Zaken en Klimaat');
	});

	// The ribbon stands alone in the middle, so the name of the site goes under it.
	it('centers the website title under the ribbon on a narrow screen', async () => {
		const { bar, logo } = await mount('375px', 'website-title="Mijn Dienst"');
		const title = bar.shadowRoot!.querySelector('.top-navigation-bar__website-title')!.getBoundingClientRect();
		const midden = (r: DOMRect) => r.left + r.width / 2;
		expect(Math.abs(midden(title) - midden(logo))).toBeLessThan(1);
		expect(getComputedStyle(bar.shadowRoot!.querySelector('.top-navigation-bar__website-title-text')!).textAlign).toBe('center');
	});

	it('centers the website title without a logo too', async () => {
		const { bar } = await mount('375px', 'website-title="Mijn Dienst" no-logo');
		const title = bar.shadowRoot!.querySelector('.top-navigation-bar__website-title')!.getBoundingClientRect();
		const wrapper = el.getBoundingClientRect();
		expect(Math.abs(title.left + title.width / 2 - (wrapper.left + wrapper.width / 2))).toBeLessThan(1);
	});

	it('shows the wordmark from md up', async () => {
		const { content } = await mount('800px', '');
		expect(content.width).toBeGreaterThan(1);
		expect(content.height).toBeGreaterThan(1);
	});

	// A grid item is at least as wide as its longest word, and the wordmark sits
	// in one of the two tracks that keep the ribbon centred. One long name used
	// to shove the ribbon 137px off centre and the page 43px past the screen.
	it('breaks a long word rather than pushing the ribbon off centre', async () => {
		const { bar, logo } = await mount('800px', 'logo-title="Rijksinstituutvoorvolksgezondheidenmilieuhygiene"');
		const wrapper = el.getBoundingClientRect();
		const midden = (r: DOMRect) => r.left + r.width / 2;

		expect(Math.abs(midden(logo) - midden(wrapper))).toBeLessThan(1);
		expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);

		// It wrapped instead. Measured against a short title in the same run,
		// because the test browser has no RijksSans and lines it differently.
		const lang = bar.shadowRoot!.querySelector('.top-navigation-bar__wordmark-title')!.getBoundingClientRect();
		cleanup(el);
		const kort = await mount('800px', 'logo-title="Dienst"');
		const kortTitle = kort.bar.shadowRoot!.querySelector('.top-navigation-bar__wordmark-title')!.getBoundingClientRect();
		expect(lang.height).toBeGreaterThan(kortTitle.height * 1.5);
	});

	// The ribbon width is declared per breakpoint on the block, not inside the
	// logo: a wordmark that measures itself against the ribbon read the sm width
	// at every size, so on lg it reserved 80px beside a 96px ribbon.
	it('measures the wordmark against the ribbon of the breakpoint it is in', async () => {
		const { bar } = await mount('1200px', '');
		const shadow = bar.shadowRoot!;
		const wordmark = getComputedStyle(shadow.querySelector('.top-navigation-bar__wordmark')!);
		const logo = getComputedStyle(shadow.querySelector('.top-navigation-bar__logo')!);
		expect(wordmark.minHeight).toBe(logo.height);
		expect(logo.height).toBe('96px');
	});
});

// Pulling the page down shows the ribbon carrying on above it. It has to end
// at the top of the page: ending right above the logo put it over a status bar
// that sits above the navigation bar.
describe('nldd-top-navigation-bar ribbon above the page', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('ends at the top of the page, also with a bar above it', async () => {
		window.scrollTo(0, 0);
		el = await fixture(`
			<div>
				<div style="height: 24px;"></div>
				<nldd-top-navigation-bar></nldd-top-navigation-bar>
			</div>
		`);
		const bar = el.querySelector('nldd-top-navigation-bar')!;
		await waitForUpdate(bar);
		const logo = bar.shadowRoot!.querySelector('.top-navigation-bar__logo')!;
		const logoTop = logo.getBoundingClientRect().top + window.scrollY;
		expect(logoTop).toBeGreaterThanOrEqual(24);
		expect(bar.style.getPropertyValue('--_top-navigation-bar-logo-offset')).toBe(`${Math.round(logoTop)}px`);
	});

	// Chrome paints nothing above the page, so only the fixed piece would show
	// and a hard pull would open a gap between it and the logo.
	it('is not drawn outside WebKit', async () => {
		el = await fixture(`<nldd-top-navigation-bar></nldd-top-navigation-bar>`);
		const logo = el.shadowRoot!.querySelector('.top-navigation-bar__logo')!;
		expect(getComputedStyle(logo, '::before').content).toBe('none');
		expect(getComputedStyle(logo, '::after').content).toBe('none');
	});
});

// The link spans the wordmark's whole track so the ribbon stays centered, but
// only the ribbon and the text take a click: the space beside them is not a link.
describe('nldd-top-navigation-bar – clickable area of the logo link', () => {
	let el: HTMLElement;
	let own: { width: number; height: number };

	beforeEach(() => { own = { width: window.innerWidth, height: window.innerHeight }; });
	afterEach(async () => {
		if (el) cleanup(el);
		await page.viewport(own.width, own.height);
	});

	// From md up: on a narrow screen the text is hidden and only the ribbon shows.
	it('takes a click on the ribbon and the text, not on the space beside them', async () => {
		await page.viewport(1200, 800);
		el = await fixture(
			'<div style="width: 100%; --semantics-brand-ribbon-sm-width: 40px; --semantics-brand-ribbon-md-width: 44px; --semantics-brand-ribbon-lg-width: 48px; --primitives-space-16: 16px;">'
			+ '<nldd-top-navigation-bar logo-title="Mijn Dienst" logo-href="/"></nldd-top-navigation-bar></div>',
		);
		const bar = el.querySelector('nldd-top-navigation-bar') as NLDDTopNavigationBar;
		await waitForUpdate(bar);
		const root = bar.shadowRoot!;
		const link = root.querySelector<HTMLAnchorElement>('a.top-navigation-bar__logo-and-wordmark')!;
		const inLink = (x: number, y: number) => !!root.elementFromPoint(x, y)?.closest('a');
		const logo = root.querySelector('.top-navigation-bar__logo')!.getBoundingClientRect();
		// The text itself, not its paragraph: a paragraph is as wide as its column.
		const range = document.createRange();
		range.selectNodeContents(root.querySelector('.top-navigation-bar__wordmark-title')!);
		const title = range.getBoundingClientRect();
		const area = link.getBoundingClientRect();

		expect(inLink(logo.left + logo.width / 2, logo.top + logo.height / 2)).toBe(true);
		expect(inLink(title.left + 2, title.top + title.height / 2)).toBe(true);
		expect(area.right - title.right).toBeGreaterThan(40);
		expect(inLink(title.right + 20, title.top + title.height / 2)).toBe(false);
		expect(link.tabIndex).toBe(0);
	});
});

/* WCAG 1.4.10 (Reflow) next to 1.4.4 (Resize text): at 320 CSS px the utility
   items have to stay reachable with their text, without the page scrolling
   sideways. Items that keep their text move into the overflow menu; items that
   fall back to their icon stay in the bar. Needs the tokens, since the widths
   come from them. */
describe('nldd-top-navigation-bar utility op 320 px', () => {
	let el: HTMLElement;
	let unloadTokens: () => void;
	let eigen: { width: number; height: number };

	const bar = (priority: string) => `
		<nldd-top-navigation-bar>
			<nldd-menu-bar slot="global">
				<nldd-menu-bar-item text="Aanvragen" href="/aanvragen"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Dossiers" href="/dossiers"></nldd-menu-bar-item>
			</nldd-menu-bar>
			<nldd-menu-bar slot="utility">
				<nldd-menu-bar-item text="Zoeken" icon="search" content-priority="${priority}"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Feedback" icon="info" content-priority="${priority}" href="/feedback"></nldd-menu-bar-item>
				<nldd-menu-bar-item text="Instellingen" icon="settings" content-priority="${priority}" href="/instellingen"></nldd-menu-bar-item>
			</nldd-menu-bar>
		</nldd-top-navigation-bar>
	`;

	const settle = async () => {
		await waitForUpdate(el);
		await expect.poll(() => el.querySelector('[slot="utility"]')!.hasAttribute('compact')).toBe(true);
		await nextFrames();
	};

	beforeEach(async () => {
		eigen = { width: window.innerWidth, height: window.innerHeight };
		unloadTokens = loadTokens();
		await page.viewport(320, 800);
	});

	afterEach(async () => {
		if (el) cleanup(el);
		document.querySelectorAll('nldd-menu').forEach(m => m.remove());
		unloadTokens();
		await page.viewport(eigen.width, eigen.height);
	});

	it('zet items die hun tekst houden in het overloopmenu', async () => {
		el = await fixture(bar('text'));
		await settle();
		const items = [...el.querySelectorAll('[slot="utility"] nldd-menu-bar-item')];
		await expect.poll(() => items.some(item => item.hasAttribute('data-overflow'))).toBe(true);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});

	it('houdt items die op hun icoon terugvallen in de balk, met de tekst als tooltip', async () => {
		el = await fixture(bar('icon'));
		await settle();
		const items = [...el.querySelectorAll('[slot="utility"] nldd-menu-bar-item')];
		expect(items.some(item => item.hasAttribute('data-overflow'))).toBe(false);
		expect(items.map(item => item.shadowRoot!.querySelector('nldd-tooltip')!.getAttribute('text')))
			.toEqual(['Zoeken', 'Feedback', 'Instellingen']);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});
});


/* With logo-href the ribbon sits in a span inside the link. An inline SVG
   there stands on the text baseline, the line box grows below it for
   descenders, and centering that taller box pushed the ribbon above the bar. */
describe('nldd-top-navigation-bar logo', () => {
	let el: HTMLElement;
	let unloadTokens: () => void;

	beforeEach(() => { unloadTokens = loadTokens(); });
	afterEach(() => {
		if (el) cleanup(el);
		unloadTokens();
	});

	for (const [naam, attrs] of [['zonder logo-href', ''], ['met logo-href', 'logo-href="/"']]) {
		it(`begint het lint precies bovenaan de balk, ${naam}`, async () => {
			el = await fixture(`<div style="font: 18px / 27px sans-serif"><nldd-top-navigation-bar website-title="Mijn Dienst" ${attrs}></nldd-top-navigation-bar></div>`);
			const bar = el.querySelector('nldd-top-navigation-bar') as HTMLElement;
			await waitForUpdate(bar);
			const logo = bar.shadowRoot!.querySelector('.top-navigation-bar__logo')!;
			const svg = logo.querySelector('svg')!;
			expect(svg.getBoundingClientRect().top).toBe(logo.getBoundingClientRect().top);
			expect(svg.getBoundingClientRect().height).toBe(logo.getBoundingClientRect().height);
		});
	}
});

describe('nldd-top-navigation-bar – logo and title to the same page', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('states that logo and website title link to the same page', async () => {
		el = await fixture(`<nldd-top-navigation-bar website-title="Mijn Dienst" website-href="/" logo-href="${location.origin}/"></nldd-top-navigation-bar>`);
		(el as NLDDTopNavigationBar).websiteTitle = 'Mijn Dienst – Home';
		await (el as NLDDTopNavigationBar).updateComplete;
		expect(el.matches(':state(same-href)')).toBe(true);
	});

	it('knows when they link to different pages', async () => {
		el = await fixture('<nldd-top-navigation-bar website-title="Mijn Dienst" website-href="/mijn-dienst" logo-href="https://www.rijksoverheid.nl"></nldd-top-navigation-bar>');
		expect(el.matches(':state(same-href)')).toBe(false);
	});
});

describe('nldd-top-navigation-bar – ribbon at the top', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it.each([
		['a logo with a wordmark and a link', 'logo-title="Mijn Dienst" logo-href="/"'],
		['a logo with a link', 'logo-href="/"'],
		['a logo without a link', ''],
	])('keeps the ribbon that hides on scroll inside %s', async (_, attributes) => {
		el = await fixture(`<nldd-top-navigation-bar ${attributes}></nldd-top-navigation-bar>`);
		expect(el.shadowRoot!.querySelector('.top-navigation-bar__logo > .top-navigation-bar__ribbon-at-top')).not.toBeNull();
	});
});

describe('nldd-top-navigation-bar – under a status bar', () => {
	let wrap: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => {
		if (wrap) cleanup(wrap);
		removeTokens();
	});

	const nav = () => wrap.querySelector('nldd-top-navigation-bar')!;

	it('leaves the ribbon above the page to a status bar above it', async () => {
		wrap = await fixture('<div><nldd-status-bar text="Gepland onderhoud"></nldd-status-bar><nldd-top-navigation-bar></nldd-top-navigation-bar></div>');
		await nextFrames();
		expect(nav().hasAttribute('data-under-status-bar')).toBe(true);
	});

	it('draws the ribbon above the page without one', async () => {
		wrap = await fixture('<div><nldd-top-navigation-bar></nldd-top-navigation-bar></div>');
		await nextFrames();
		expect(nav().hasAttribute('data-under-status-bar')).toBe(false);
	});

	it('measures again when a status bar comes or goes', async () => {
		wrap = await fixture('<div><nldd-top-navigation-bar></nldd-top-navigation-bar></div>');
		const bar = document.createElement('nldd-status-bar');
		bar.setAttribute('text', 'Gepland onderhoud');
		wrap.prepend(bar);
		await waitForUpdate(bar);
		await nextFrames();
		expect(nav().hasAttribute('data-under-status-bar')).toBe(true);
		bar.remove();
		await nextFrames();
		expect(nav().hasAttribute('data-under-status-bar')).toBe(false);
	});
});

describe('nldd-top-navigation-bar – more bars on a page', () => {
	let wrap: HTMLElement;

	afterEach(() => { if (wrap) cleanup(wrap); });

	const bars = () => [...wrap.querySelectorAll('nldd-top-navigation-bar')];

	it('draws the ribbon above the page for the bar nearest the top only', async () => {
		wrap = await fixture('<div><nldd-top-navigation-bar></nldd-top-navigation-bar><nldd-top-navigation-bar></nldd-top-navigation-bar></div>');
		await nextFrames();
		expect(bars().map(bar => bar.hasAttribute('data-ribbon'))).toEqual([true, false]);
	});

	it('hands the ribbon on when the top bar leaves', async () => {
		wrap = await fixture('<div><nldd-top-navigation-bar></nldd-top-navigation-bar><nldd-top-navigation-bar></nldd-top-navigation-bar></div>');
		await nextFrames();
		bars()[0].remove();
		await nextFrames();
		expect(bars()[0].hasAttribute('data-ribbon')).toBe(true);
	});
});

describe('nldd-top-navigation-bar – moved in the DOM', () => {
	let wrap: HTMLDivElement;
	let removeTokens: () => void;

	beforeEach(() => { removeTokens = loadTokens(); });
	afterEach(() => {
		if (wrap) cleanup(wrap);
		removeTokens();
	});

	const frames = (n = 4) => new Promise<void>(r => {
		const step = (k: number) => (k ? requestAnimationFrame(() => step(k - 1)) : r());
		step(n);
	});

	it('still turns compact on a narrow screen after it is taken out and put back', async () => {
		const own = { width: window.innerWidth, height: window.innerHeight };
		await page.viewport(1200, 800);
		wrap = await fixture<HTMLDivElement>(`
			<div>
				<nldd-top-navigation-bar website-title="Mijn Dienst">
					<nldd-menu-bar slot="global">
						<nldd-menu-bar-item text="Aanvragen" href="/aanvragen"></nldd-menu-bar-item>
						<nldd-menu-bar-item text="Dossiers" href="/dossiers"></nldd-menu-bar-item>
					</nldd-menu-bar>
				</nldd-top-navigation-bar>
			</div>
		`);
		const bar = wrap.querySelector('nldd-top-navigation-bar')!;
		const menuBar = bar.querySelector('nldd-menu-bar')!;
		await waitForUpdate(bar);
		await frames();
		expect(menuBar.hasAttribute('compact')).toBe(false);

		bar.remove();
		wrap.appendChild(bar);
		await waitForUpdate(bar);
		await frames();
		await page.viewport(360, 800);
		await frames(6);
		expect(menuBar.hasAttribute('compact')).toBe(true);
		await page.viewport(own.width, own.height);
	});
});

describe('nldd-top-navigation-bar – the name of the menu sheet list', () => {
	let el: NLDDTopNavigationBar;

	afterEach(() => {
		if (el) cleanup(el);
		document.querySelectorAll('nldd-sheet').forEach(sheet => sheet.remove());
	});

	it('follows a label the site sets on the menu bar after the sheet was first opened', async () => {
		el = await fixture<NLDDTopNavigationBar>(`
			<nldd-top-navigation-bar website-title="Mijn Dienst">
				<nldd-menu-bar slot="global">
					<nldd-menu-bar-item text="Aanvragen" href="/aanvragen"></nldd-menu-bar-item>
				</nldd-menu-bar>
			</nldd-top-navigation-bar>
		`);
		await waitForUpdate(el);
		await (el as any)._onMenuButtonClick();
		const list = (el as any)._menuSheet.list as HTMLElement;
		expect(list.getAttribute('aria-label')).toBe('Hoofdnavigatie');

		el.querySelector('nldd-menu-bar')!.setAttribute('accessible-label', 'Mijn Dienst');
		await (el as any)._onMenuButtonClick();
		expect(list.getAttribute('aria-label')).toBe('Mijn Dienst');
	});
});

describe('nldd-top-navigation-bar – a long website title', () => {
	const TITLE = 'Mijn Arbeidsongeschiktheidsverzekeringsportaalomgeving';
	let el: NLDDTopNavigationBar;
	let own: { width: number; height: number };
	let removeTokens: () => void;

	beforeEach(() => {
		own = { width: window.innerWidth, height: window.innerHeight };
		removeTokens = loadTokens();
	});

	afterEach(async () => {
		if (el) cleanup(el);
		removeTokens();
		await page.viewport(own.width, own.height);
	});

	it.each([
		['a link', ' website-href="/"'],
		['plain text', ''],
	])('keeps a long word inside the bar on a narrow screen, as %s', async (_name, href) => {
		await page.viewport(360, 800);
		el = await fixture<NLDDTopNavigationBar>(`<nldd-top-navigation-bar website-title="${TITLE}"${href}></nldd-top-navigation-bar>`);
		await waitForUpdate(el);
		const text = el.shadowRoot!.querySelector('.top-navigation-bar__website-title-text')!;
		expect(wrapOf(text)).toEqual(wrapOfSets(wrapUiText));
		const range = document.createRange();
		range.selectNodeContents(text);
		expect(range.getBoundingClientRect().right).toBeLessThanOrEqual(el.getBoundingClientRect().right + 1);
	});
});
