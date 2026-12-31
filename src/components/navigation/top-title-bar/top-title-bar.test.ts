import { describe, it, expect, afterEach, onTestFinished, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { NLDDTopTitleBar } from './top-title-bar.js';
import './top-title-bar.js';
import '../../layout/page/page.js';
import '../../actions/icon-button/icon-button.js';
import { loadTokens } from '../../../test-tokens.js';


/* ============================================================
   Smoke tests
   ============================================================ */

describe('nldd-top-title-bar', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-top-title-bar></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders the title', async () => {
		el = await fixture('<nldd-top-title-bar text="Overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__title')?.textContent?.trim()).toBe('Overzicht');
	});

	it('renders the title as an h1 by default, without a heading-level attribute', async () => {
		el = await fixture('<nldd-top-title-bar text="Overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__title')?.localName).toBe('h1');
		expect(el.hasAttribute('heading-level')).toBe(false);
	});

	it('renders the heading heading-level names', async () => {
		el = await fixture('<nldd-top-title-bar text="Details" heading-level="2"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__title')?.localName).toBe('h2');
	});

	it('falls back to an h1 for a heading-level outside 1–6', async () => {
		el = await fixture('<nldd-top-title-bar text="Details" heading-level="9"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__title')?.localName).toBe('h1');
	});

	it('renders the supporting text when set', async () => {
		el = await fixture('<nldd-top-title-bar text="Titel" supporting-text="Subtitel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__supporting-text')?.textContent?.trim()).toBe('Subtitel');
	});

	it('omits the supporting text when not set', async () => {
		el = await fixture('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__supporting-text')).toBeNull();
	});

	it('has is-compact class by default when no collapse-anchor is set', async () => {
		el = await fixture('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(true);
	});
});


/* ============================================================
   Toolbar slot
   ============================================================ */

describe('nldd-top-title-bar – toolbar slot', () => {
	let el: NLDDTopTitleBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders the toolbar slot', async () => {
		el = await fixture<NLDDTopTitleBar>(`
			<nldd-top-title-bar text="Titel">
				<nldd-button slot="toolbar" text="Actie"></nldd-button>
			</nldd-top-title-bar>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="toolbar"]');
		expect(slot).not.toBeNull();
		expect(slot!.assignedElements().length).toBe(1);
	});
});


/* ============================================================
   Back button
   ============================================================ */

describe('nldd-top-title-bar – terugknop', () => {
	let el: NLDDTopTitleBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('hides the back button when back-text is not set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__text-back-button')).toBeNull();
		expect(el.shadowRoot!.querySelector('.top-title-bar__icon-back-button')).toBeNull();
	});

	it('renders both back button variants when back-text is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" back-text="Overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__text-back-button')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.top-title-bar__icon-back-button')).not.toBeNull();
	});

	it('shows icon back button when is-compact class is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" back-text="Overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		el.classList.add('is-compact');
		await waitForUpdate(el);
		// CSS hides text back and shows icon back — check accessible-label on icon button
		const iconBtn = el.shadowRoot!.querySelector('.top-title-bar__icon-back-button nldd-icon-button');
		expect(iconBtn!.getAttribute('accessible-label')).toBe('Overzicht');
	});

	it('sets href on back buttons when back-href is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" back-text="Overzicht" back-href="/overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		const textBtn = el.shadowRoot!.querySelector('.top-title-bar__text-back-button nldd-button');
		const iconBtn = el.shadowRoot!.querySelector('.top-title-bar__icon-back-button nldd-icon-button');
		expect(textBtn!.getAttribute('href')).toBe('/overzicht');
		expect(iconBtn!.getAttribute('href')).toBe('/overzicht');
	});

	it('fires a back event when _handleBack is called without backHref', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" back-text="Overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		const listener = vi.fn();
		el.addEventListener('back', listener);
		el._handleBack();
		expect(listener).toHaveBeenCalledOnce();
	});

	it('does not fire a back event when back-href is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" back-text="Overzicht" back-href="/overzicht"></nldd-top-title-bar>');
		await waitForUpdate(el);
		const listener = vi.fn();
		el.addEventListener('back', listener);
		el._handleBack();
		expect(listener).not.toHaveBeenCalled();
	});
});


/* ============================================================
   Dismiss button
   ============================================================ */

describe('nldd-top-title-bar – sluitknop', () => {
	let el: NLDDTopTitleBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('hides the dismiss button when dismiss-text is not set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__dismiss-button')).toBeNull();
	});

	it('shows the dismiss button when dismiss-text is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" dismiss-text="Sluit"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__dismiss-button')).not.toBeNull();
	});

	it('renders the dismiss text', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" dismiss-text="Annuleer"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.top-title-bar__dismiss-button nldd-button')?.getAttribute('text')).toBe('Annuleer');
	});

	it('fires a dismiss event when _handleDismiss is called', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" dismiss-text="Sluit"></nldd-top-title-bar>');
		await waitForUpdate(el);
		const listener = vi.fn();
		el.addEventListener('dismiss', listener);
		el._handleDismiss();
		expect(listener).toHaveBeenCalledOnce();
	});
});


/* ============================================================
   is-compact class / title anchor
   ============================================================ */

describe('nldd-top-title-bar – is-compact', () => {
	let el: NLDDTopTitleBar;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('has is-compact by default when no collapse-anchor is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(true);
	});

	it('does not auto-compact when neither collapse-anchor nor text is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar back-text="Terug"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(false);
	});

	it('toggles is-compact when text changes while no collapse-anchor is set', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar back-text="Terug"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(false);

		el.text = 'Titel';
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(true);

		el.text = '';
		await waitForUpdate(el);
		expect(el.classList.contains('is-compact')).toBe(false);
	});

	it('stores the anchor element when collapse-anchor id matches', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Titel" collapse-anchor="heading"></nldd-top-title-bar>
				<h1 id="heading">Titel</h1>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		expect((el as any)._anchorElement).not.toBeNull();
		cleanup(container);
	});

	// #522: updateComplete is false when an update asks for another one, which
	// is what Lit warns about (change-in-update).
	it('connects its anchor in one update, also when the id changes', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<h1 id="heading">Titel</h1>
				<h1 id="other">Titel</h1>
			</div>
		`);
		el = document.createElement('nldd-top-title-bar');
		el.setAttribute('collapse-anchor', 'heading');
		container.prepend(el);
		expect(await (el as NLDDTopTitleBar).updateComplete).toBe(true);
		expect((el as any)._anchorElement).toBe(container.querySelector('#heading'));
		el.setAttribute('collapse-anchor', 'other');
		expect(await (el as NLDDTopTitleBar).updateComplete).toBe(true);
		expect((el as any)._anchorElement).toBe(container.querySelector('#other'));
		cleanup(container);
	});

	it('hides its title from assistive technology when anchored', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Titel" collapse-anchor="heading"></nldd-top-title-bar>
				<h1 id="heading">Titel</h1>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('.top-title-bar__title-group');
		expect(group!.getAttribute('aria-hidden')).toBe('true');
		cleanup(container);
	});

	it('gives an nldd-title anchor without a heading-level its own level', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Aanvraag A-1042" heading-level="2" collapse-anchor="title"></nldd-top-title-bar>
				<nldd-title id="title" text="Aanvraag A-1042"></nldd-title>
				<nldd-title id="other" text="Dossier D-318" heading-level="3"></nldd-title>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		await waitForUpdate(el);
		expect(container.querySelector('#title')!.getAttribute('heading-level')).toBe('2');
		const group = el.shadowRoot!.querySelector('.top-title-bar__title-group');
		expect(group!.getAttribute('aria-hidden')).toBe('true');
		cleanup(container);
	});

	it('keeps its own title and states it when the anchor is no heading', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Aanvraag A-1042" collapse-anchor="intro"></nldd-top-title-bar>
				<div id="intro">Aanvraag A-1042</div>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('.top-title-bar__title-group');
		expect(group!.hasAttribute('aria-hidden')).toBe(false);
		expect(el.matches(':state(anchor-not-heading)')).toBe(true);
		cleanup(container);
	});

	it('keeps its title exposed without an anchor, because nothing else carries it', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel"></nldd-top-title-bar>');
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('.top-title-bar__title-group');
		expect(group!.hasAttribute('aria-hidden')).toBe(false);
	});

	it('does not set _anchorElement when id does not match', async () => {
		el = await fixture<NLDDTopTitleBar>('<nldd-top-title-bar text="Titel" collapse-anchor="does-not-exist"></nldd-top-title-bar>');
		await waitForUpdate(el);
		expect((el as any)._anchorElement).toBeNull();
	});

	it('picks up an anchor that only renders once the page has its data', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Titel" collapse-anchor="late-heading"></nldd-top-title-bar>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		expect((el as any)._anchorElement).toBeNull();

		const heading = document.createElement('h1');
		heading.id = 'late-heading';
		container.append(heading);
		await waitForUpdate(el);

		expect((el as any)._anchorElement).toBe(heading);
		cleanup(container);
	});

	it('removes scroll listener on disconnect', async () => {
		const container = await fixture<HTMLElement>(`
			<div>
				<nldd-top-title-bar text="Titel" collapse-anchor="heading"></nldd-top-title-bar>
				<h1 id="heading">Titel</h1>
			</div>
		`);
		el = container.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(el);
		const removeSpy = vi.spyOn(window, 'removeEventListener');
		el.remove();
		expect(removeSpy).toHaveBeenCalled();
		removeSpy.mockRestore();
		cleanup(container);
	});
});


/* ============================================================
   collapse-anchor — measured against the bar (root-scroll safe)
   ============================================================ */

describe('nldd-top-title-bar – collapse against the bar', () => {
	let page: HTMLElement;
	let bar: NLDDTopTitleBar;

	afterEach(() => { if (page) cleanup(page); vi.restoreAllMocks(); });

	async function setup() {
		page = await fixture<HTMLElement>(`
			<nldd-page>
				<nldd-top-title-bar slot="header" text="Titel" collapse-anchor="anchor"></nldd-top-title-bar>
				<h1 id="anchor">Titel</h1>
			</nldd-page>
		`);
		bar = page.querySelector('nldd-top-title-bar')!;
		await waitForUpdate(bar);
		return bar;
	}

	it('compacts by comparing the anchor to the bar top, not the page top', async () => {
		bar = await setup();
		const anchor = (bar as unknown as { _anchorElement: HTMLElement })._anchorElement;
		const onScroll = () => (bar as unknown as { _onScroll(): void })._onScroll();

		// The bar is the sticky header line at the viewport top; the page element
		// itself sits lower (in root-scroll it scrolls away under the bar). Old
		// code compared the anchor to the page top and would compact far too early.
		vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect);
		vi.spyOn(page, 'getBoundingClientRect').mockReturnValue({ top: 100 } as DOMRect);

		// Anchor still below the bar → expanded (would be compact against page top).
		const anchorRect = vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({ top: 40 } as DOMRect);
		onScroll();
		expect(bar.classList.contains('is-compact')).toBe(false);

		// Anchor scrolled up to the bar top → compact.
		anchorRect.mockReturnValue({ top: -10 } as DOMRect);
		onScroll();
		expect(bar.classList.contains('is-compact')).toBe(true);
	});

	it('re-points its scroll listener when the page flips scroll mode', async () => {
		bar = await setup();
		const barInternals = bar as unknown as { _activeScrollTarget: EventTarget | null };

		// Page switches to root-scroll: its scroll event target becomes `window`
		// (where viewport scroll actually fires), not document.scrollingElement.
		vi.spyOn(page as unknown as { scrollEventTarget: EventTarget }, 'scrollEventTarget', 'get').mockReturnValue(window);
		(page as unknown as { readScrollMode(mode: string): void }).readScrollMode('root');
		expect(barInternals._activeScrollTarget).toBe(window);
	});

	it('turns compact in a page that gets a sticky bar later, or that rendered after the bar', async () => {
		for (const sticky of ['sticky-header', '']) {
			page = await fixture<HTMLElement>(`
				<nldd-page ${sticky} style="height: 300px">
					<nldd-top-title-bar slot="header" text="Titel" collapse-anchor="late-anchor"></nldd-top-title-bar>
					<h1 id="late-anchor">Titel</h1>
					<div style="height: 2000px"></div>
				</nldd-page>
			`) as typeof page;
			bar = page.querySelector<NLDDTopTitleBar>('nldd-top-title-bar')!;
			await bar.updateComplete;
			(page as HTMLElement & { stickyHeader: boolean }).stickyHeader = true;
			await (page as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
			(page as unknown as { scrollTarget: HTMLElement }).scrollTarget.scrollTop = 400;
			await vi.waitFor(() => expect(bar.classList.contains('is-compact'), sticky).toBe(true));
			if (!sticky) break;
			cleanup(page);
		}
	});
});


/* ============================================================
   Click on the title
   ============================================================ */

describe('nldd-top-title-bar – click on the title', () => {
	let page: HTMLElement;

	afterEach(() => {
		document.getSelection()?.removeAllRanges();
		vi.restoreAllMocks();
		if (page) cleanup(page);
	});

	async function scrolledPage(anchor: string) {
		page = await fixture<HTMLElement>(`
			<nldd-page sticky-header style="height: 300px">
				<nldd-top-title-bar slot="header" text="Aanvraag A-1042" ${anchor}></nldd-top-title-bar>
				<h1 id="title-click-anchor">Aanvraag A-1042</h1>
				<div style="height: 2000px"></div>
			</nldd-page>
		`);
		await waitForUpdate(page);
		const scroller = (page as any).scrollTarget as HTMLElement;
		scroller.scrollTo({ top: 600, behavior: 'instant' });
		const bar = page.querySelector('nldd-top-title-bar')!;
		await vi.waitFor(() => expect(bar.classList.contains('is-compact')).toBe(true));
		return { bar, scroller, title: bar.shadowRoot!.querySelector<HTMLElement>('.top-title-bar__title')! };
	}

	it('scrolls the page back to the top', async () => {
		const { bar, scroller, title } = await scrolledPage('collapse-anchor="title-click-anchor"');
		title.click();
		await vi.waitFor(() => expect(scroller.scrollTop).toBe(0), { timeout: 4000 });
		await vi.waitFor(() => expect(bar.classList.contains('is-compact')).toBe(false));
	});

	it('does not animate when the reader asks for less motion', async () => {
		const { scroller, title } = await scrolledPage('collapse-anchor="title-click-anchor"');
		vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
		title.click();
		expect(scroller.scrollTop).toBe(0);
	});

	it('stays put when the click ends a text selection', async () => {
		const { scroller, title } = await scrolledPage('collapse-anchor="title-click-anchor"');
		const scrollTo = vi.spyOn(scroller, 'scrollTo');
		document.getSelection()!.selectAllChildren(page.querySelector('h1')!);
		title.click();
		expect(scrollTo).not.toHaveBeenCalled();
	});

	it('does nothing in a bar that keeps its own title for assistive technology', async () => {
		const { scroller, title } = await scrolledPage('');
		const scrollTo = vi.spyOn(scroller, 'scrollTo');
		title.click();
		expect(scrollTo).not.toHaveBeenCalled();
	});

	it('covers the title and not the empty part of the bar', async () => {
		const { bar } = await scrolledPage('collapse-anchor="title-click-anchor"');
		const group = bar.shadowRoot!.querySelector<HTMLElement>('.top-title-bar__title-group')!;
		expect(group.offsetWidth).toBeLessThan(bar.offsetWidth / 2);
	});
});

describe('nldd-top-title-bar with a long title', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('starts a long title after the back button', async () => {
		onTestFinished(loadTokens());
		el = await fixture(`<div style="width: 390px"><nldd-top-title-bar back-text="Aanvragen" text="Aanvraag A-1042 voor dakisolatie en een warmtepomp">
			<nldd-icon-button slot="toolbar" icon="search" text="Zoek"></nldd-icon-button>
			<nldd-icon-button slot="toolbar" icon="ellipsis" text="Meer"></nldd-icon-button>
		</nldd-top-title-bar></div>`);
		const bar = el.querySelector('nldd-top-title-bar') as NLDDTopTitleBar;
		await waitForUpdate(bar);
		await vi.waitFor(() => expect(bar.classList.contains('is-compact')).toBe(true));
		const box = (name: string) => bar.shadowRoot!.querySelector(`.top-title-bar__${name}`)!.getBoundingClientRect();
		expect(box('title').width).toBeGreaterThan(0);
		expect(box('title').left).toBeGreaterThanOrEqual(box('divider').right);
	});
});
