import { describe, it, expect, afterEach, vi } from 'vitest';
import { page } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../../test-utils.js';
import type { NLDDNavigationSplitView } from './navigation-split-view.js';
import './navigation-split-view.js';

async function setWidth(el: NLDDNavigationSplitView, width: number) {
	vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ width } as DOMRect);
	el._updateLayout();
	await waitForUpdate(el);
}

// All four panes slotted
async function fixtureAllPanes(width = 1280) {
	const el = await fixture<NLDDNavigationSplitView>(`
		<nldd-navigation-split-view>
			<div slot="primary-sidebar"></div>
			<div slot="secondary-sidebar" empty></div>
			<div slot="main"></div>
			<div slot="inspector"></div>
		</nldd-navigation-split-view>
	`);
	await setWidth(el, width);
	return el;
}


/* ============================================================
   Smoke tests
   ============================================================ */

describe('nldd-navigation-split-view', () => {
	let el: NLDDNavigationSplitView;

	afterEach(() => { cleanup(el); vi.restoreAllMocks(); });

	it('renders without error', async () => {
		el = await fixture('<nldd-navigation-split-view></nldd-navigation-split-view>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('defaults inspector-auto-hidden to false', async () => {
		el = await fixture('<nldd-navigation-split-view></nldd-navigation-split-view>');
		await waitForUpdate(el);
		expect(el.inspectorAutoHidden).toBe(false);
	});
});


/* ============================================================
   Primary sidebar — deprecated 'sidebar' slot alias
   ============================================================ */

/* ============================================================
   Inspector sheet
   ============================================================ */

describe('nldd-navigation-split-view – inspector sheet', () => {
	let el: NLDDNavigationSplitView;

	afterEach(() => { cleanup(el); vi.restoreAllMocks(); });

	it('sets inspector-auto-hidden when inspector does not fit', async () => {
		el = await fixtureAllPanes(640);
		expect(el.inspectorAutoHidden).toBe(true);
	});

	it('renders inspector dialog when inspector-auto-hidden', async () => {
		el = await fixtureAllPanes(640);
		expect(el.shadowRoot!.querySelector('.navigation-split-view__inspector-sheet')).not.toBeNull();
	});

	it('showInspectorSheet() opens the dialog', async () => {
		el = await fixtureAllPanes(640);
		await el.showInspectorSheet();
		const dialog = el.shadowRoot!.querySelector<HTMLDialogElement>('.navigation-split-view__inspector-sheet')!;
		expect(dialog.open).toBe(true);
	});

	it('hideInspectorSheet() adds is-closing class', async () => {
		el = await fixtureAllPanes(640);
		await el.showInspectorSheet();
		el.hideInspectorSheet();
		const dialog = el.shadowRoot!.querySelector<HTMLDialogElement>('.navigation-split-view__inspector-sheet')!;
		expect(dialog.classList.contains('is-closing')).toBe(true);
	});

	it('closes on the dismiss of a title bar, not on that of something in it', async () => {
		el = await fixtureAllPanes(640);
		await el.showInspectorSheet();
		const dialog = el.shadowRoot!.querySelector<HTMLDialogElement>('.navigation-split-view__inspector-sheet')!;
		const inspector = el.querySelector('[slot="inspector"]')!;
		const attachment = document.createElement('span');
		inspector.append(attachment);
		attachment.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
		expect(dialog.classList.contains('is-closing')).toBe(false);
		const bar = document.createElement('nldd-top-title-bar');
		inspector.append(bar);
		bar.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
		expect(dialog.classList.contains('is-closing')).toBe(true);
	});

	it('does not set inspector-auto-hidden when no inspector slotted', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 1280);
		expect(el.inspectorAutoHidden).toBe(false);
	});
});


/* ============================================================
   Sheet events
   ============================================================ */

describe('nldd-navigation-split-view – open and close of a sheet', () => {
	let el: NLDDNavigationSplitView;

	afterEach(() => { cleanup(el); vi.restoreAllMocks(); });

	const INSPECTOR = '.navigation-split-view__inspector-sheet';
	const SIDEBAR = '.navigation-split-view__primary-sidebar-sheet';
	const dialogOf = (selector: string) => el.shadowRoot!.querySelector<HTMLDialogElement>(selector)!;
	const listen = (target: EventTarget = el) => {
		const heard: string[] = [];
		for (const type of ['open', 'close']) {
			target.addEventListener(type, (e) => heard.push(`${type} ${(e as CustomEvent<{ pane: string }>).detail?.pane}`));
		}
		return heard;
	};

	it.each([
		['Escape', (dialog: HTMLDialogElement) => dialog.dispatchEvent(new Event('cancel', { cancelable: true }))],
		['a press on the backdrop', (dialog: HTMLDialogElement) => dialog.click()],
		['hideInspectorSheet()', () => el.hideInspectorSheet()],
		['a close that skips the view', (dialog: HTMLDialogElement) => dialog.close()],
	])('says so once when the inspector closes on %s', async (_route, close) => {
		el = await fixtureAllPanes(640);
		const heard = listen();
		const outside = listen(el.parentElement!);
		await el.showInspectorSheet();
		expect(heard).toEqual(['open inspector']);
		close(dialogOf(INSPECTOR));
		await vi.waitFor(() => expect(heard).toEqual(['open inspector', 'close inspector']));
		// The native close event of the dialog comes later, and is not a second one.
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(heard).toHaveLength(2);
		expect(dialogOf(INSPECTOR).open).toBe(false);
		expect(outside).toEqual([]);
	});

	it('says so for the primary sidebar', async () => {
		el = await fixtureAllPanes(1280);
		el.primarySidebarAsSheet = true;
		await waitForUpdate(el);
		const heard = listen();
		await el.showPrimarySidebarSheet();
		dialogOf(SIDEBAR).click();
		await vi.waitFor(() => expect(heard).toEqual(['open primary-sidebar', 'close primary-sidebar']));
	});

	it('closes the sheet when the inspector fits as a column again', async () => {
		el = await fixtureAllPanes(640);
		const heard = listen();
		await el.showInspectorSheet();
		await setWidth(el, 1600);
		expect(dialogOf(INSPECTOR)).toBeNull();
		expect(heard).toEqual(['open inspector', 'close inspector']);
	});

	it('closes the sheet when the view moves in the page, and opens it again after', async () => {
		el = await fixtureAllPanes(640);
		const heard = listen();
		await el.showInspectorSheet();
		el.parentElement!.append(el);
		await waitForUpdate(el);
		expect(heard).toEqual(['open inspector', 'close inspector']);
		await el.showInspectorSheet();
		expect(dialogOf(INSPECTOR).matches(':modal')).toBe(true);
		expect(heard).toHaveLength(3);
	});

	it('stays open when it is shown again while it closes', async () => {
		el = await fixtureAllPanes(640);
		const heard = listen();
		await el.showInspectorSheet();
		el.hideInspectorSheet();
		await el.showInspectorSheet();
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(dialogOf(INSPECTOR).open).toBe(true);
		expect(heard).toEqual(['open inspector']);
	});
});


/* ============================================================
   Single column + seam dividers
   ============================================================ */

describe('nldd-navigation-split-view – single column', () => {
	let el: NLDDNavigationSplitView;

	afterEach(() => { cleanup(el); vi.restoreAllMocks(); });

	it('reports isSingleColumn only when collapsed to full-stack', async () => {
		el = await fixtureAllPanes(1280);
		expect(el.isSingleColumn).toBe(false);
		await setWidth(el, 320);
		expect(el.isSingleColumn).toBe(true);
	});

	it('dispatches a bubbling single-column-change event when the column count flips', async () => {
		el = await fixtureAllPanes(1280);
		const seen: boolean[] = [];
		el.addEventListener('nldd-single-column-change', (e) => {
			seen.push((e as CustomEvent<{ singleColumn: boolean }>).detail.singleColumn);
		});
		await setWidth(el, 320);   // → full-stack
		await setWidth(el, 1280);  // → spatial
		expect(seen).toEqual([true, false]);
	});

	it('renders no seam divider when only one pane is visible (full-stack)', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<div slot="main" empty></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 320);
		expect(el.classList.contains('full-stack')).toBe(true);
		expect(el.shadowRoot!.querySelectorAll('nldd-split-view-divider').length).toBe(0);
	});

	it('renders a seam divider between two visible panes', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 1280);
		expect(el.shadowRoot!.querySelectorAll('nldd-split-view-divider').length).toBe(1);
	});
});


/* ============================================================
   Sheet height at sm
   ============================================================ */

// A bottom sheet is content-sized, and the slotted pane's `flex-basis: 0` used
// to fix that content height at 0: the dialog opened as a bare backdrop while
// its content stayed focusable. Only below 641px, because md/lg give the sheet
// a definite height. Needs a real viewport, since the breakpoint is a media
// query and setWidth() only mocks the element's own box.
describe('nldd-navigation-split-view – sheet height at sm', () => {
	let el: NLDDNavigationSplitView;

	afterEach(async () => {
		cleanup(el);
		vi.restoreAllMocks();
		await page.viewport(1280, 800);
	});

	// theme-base.css is not loaded in the test environment, so the sheet's
	// max-height calc() would be invalid and resolve to none. Supply just the
	// one token it needs, so the cap is real here too.
	const INSET = 'style="--semantics-sheets-bottom-top-inset: 48px"';

	async function fixtureSheet(attr: string, slot: string) {
		await page.viewport(390, 800);
		const el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view ${attr} ${INSET}>
				<div slot="${slot}" style="height: 200px"></div>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await waitForUpdate(el);
		return el;
	}

	it('opens the sidebar sheet at its content height, not zero', async () => {
		el = await fixtureSheet('primary-sidebar-as-sheet', 'primary-sidebar');
		await el.showPrimarySidebarSheet();
		const sheet = el.shadowRoot!.querySelector('.navigation-split-view__primary-sidebar-sheet')!;
		expect(sheet.getBoundingClientRect().height).toBeGreaterThanOrEqual(200);
	});

	it('opens the inspector sheet at its content height, not zero', async () => {
		el = await fixtureSheet('inspector-as-sheet', 'inspector');
		await el.showInspectorSheet();
		const sheet = el.shadowRoot!.querySelector('.navigation-split-view__inspector-sheet')!;
		expect(sheet.getBoundingClientRect().height).toBeGreaterThanOrEqual(200);
	});

	it('caps a sheet taller than the viewport at its max-height', async () => {
		await page.viewport(390, 800);
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view primary-sidebar-as-sheet ${INSET}>
				<div slot="primary-sidebar" style="height: 4000px"></div>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await waitForUpdate(el);
		await el.showPrimarySidebarSheet();
		const sheet = el.shadowRoot!.querySelector('.navigation-split-view__primary-sidebar-sheet')!;
		expect(sheet.getBoundingClientRect().height).toBeLessThan(800);
	});
});

describe('nldd-navigation-split-view – panes slotted straight in', () => {
	let el: NLDDNavigationSplitView;

	afterEach(() => { cleanup(el); vi.restoreAllMocks(); });

	const backDisplay = (slot: string) =>
		getComputedStyle(el.querySelector(`[slot="${slot}"]`)!).getPropertyValue('--context-back-button-display').trim();

	it('stacked, shows main unless it says nothing is chosen with empty', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 320);
		expect(el._showMain).toBe(true);
		expect(el._showPrimarySidebar).toBe(false);

		el.querySelector('[slot="main"]')!.setAttribute('empty', '');
		await setWidth(el, 320);
		expect(el._showMain).toBe(false);
		expect(el._showPrimarySidebar).toBe(true);
	});

	it('stacked, reads empty off the page in view when a pane holds steps', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<div slot="main" hidden></div>
				<div slot="main" empty></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 320);
		expect(el._showMain).toBe(false);

		el.querySelectorAll('[slot="main"]')[0].removeAttribute('hidden');
		el.querySelectorAll('[slot="main"]')[1].setAttribute('hidden', '');
		await setWidth(el, 320);
		expect(el._showMain).toBe(true);
	});

	it('keeps the back button of a step, while the pane before it is in view', async () => {
		await import('../../page/page.js');
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<nldd-page slot="main" id="start" hidden></nldd-page>
				<nldd-page slot="main" id="step" parent="start">
					<div slot="header" id="probe"></div>
				</nldd-page>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 1600);
		const probe = el.querySelector('#probe')!;
		expect(getComputedStyle(probe).getPropertyValue('--context-back-button-display').trim()).toBe('flex');
	});

	it('keeps a back button with back-in-pane, while the pane before it is in view', async () => {
		await import('../../../navigation/top-title-bar/top-title-bar.js');
		const bars = (slot: string) => `
			<div slot="${slot}">
				<nldd-top-title-bar text="Team Uitvoering" back-text="Menu"></nldd-top-title-bar>
				<nldd-top-title-bar text="Dossier D-318" back-text="Dossiers" back-in-pane></nldd-top-title-bar>
			</div>
		`;
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				${bars('secondary-sidebar')}
				${bars('main')}
			</nldd-navigation-split-view>
		`);
		const shown = (slot: string) => [...el.querySelectorAll(`[slot="${slot}"] nldd-top-title-bar`)]
			.map((bar) => getComputedStyle(bar.shadowRoot!.querySelector('.top-title-bar__back-button')!).display !== 'none');

		await setWidth(el, 1600);
		expect(shown('secondary-sidebar')).toEqual([false, true]);
		expect(shown('main')).toEqual([false, true]);

		await setWidth(el, 320);
		expect(shown('main')).toEqual([true, true]);
	});

	it('hides the back buttons of main and the secondary sidebar while the pane before them is in view', async () => {
		el = await fixture<NLDDNavigationSplitView>(`
			<nldd-navigation-split-view>
				<div slot="primary-sidebar"></div>
				<div slot="secondary-sidebar"></div>
				<div slot="main"></div>
			</nldd-navigation-split-view>
		`);
		await setWidth(el, 1600);
		expect(backDisplay('secondary-sidebar')).toBe('none');
		expect(backDisplay('main')).toBe('none');

		await setWidth(el, 320);
		expect(backDisplay('main')).not.toBe('none');
	});

	it('gives what is slotted in a layout container, as the pane did', async () => {
		el = await fixtureAllPanes();
		const main = el.querySelector('[slot="main"]')!;
		expect(getComputedStyle(main).containerName).toBe('layout-container');
		expect(getComputedStyle(main).containerType).toBe('inline-size');
	});
});
