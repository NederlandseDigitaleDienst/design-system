import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate, sectionFixture } from '../../../../test-utils.js';
import './sidebar-section.js';
import '../../page/page.js';
import '../../../lists-and-tables/list/list.js';
import '../../../lists-and-tables/list-item/list-item.js';
import '../../../status-and-feedback/inline-dialog/inline-dialog.js';
import type { NLDDSidebarSection } from './sidebar-section.js';
import { loadTokens } from '../../../../test-tokens.js';

describe('nldd-sidebar-section', () => {
	let el: NLDDSidebarSection;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const make = async (attrs = ''): Promise<NLDDSidebarSection> => {
		el = await sectionFixture<NLDDSidebarSection>(`
			<nldd-sidebar-section ${attrs}>
				<p>Hoofdinhoud</p>
				<div slot="sidebar">Zijbalk-inhoud</div>
			</nldd-sidebar-section>
		`);
		await waitForUpdate(el);
		return el;
	};

	const raf = (): Promise<void> => new Promise(r => requestAnimationFrame(() => r()));

	// Drive the ResizeObserver by setting the width of the page the section sits
	// in, then wait for the collapsed state to settle (collapses below 1008px,
	// expands at/above).
	const setWidth = async (px: number, expectCollapsed = px < 1008): Promise<void> => {
		el.parentElement!.style.width = `${px}px`;
		for (let i = 0; i < 40 && el.collapsed !== expectCollapsed; i++) await raf();
		await el.updateComplete;
	};

	const dialog = () =>
		el.shadowRoot!.querySelector('.sidebar-section__sheet')!.shadowRoot!.querySelector('dialog');

	it('renders without error', async () => {
		await make();
		expect(el.shadowRoot).not.toBeNull();
	});

	// Same growth contract as simple-section: only the last (visible) section in
	// a page fills the leftover height, and the chain host -> main passes it on,
	// so an inline-dialog empty state can fill and center.
	it('grows as last section and passes the height down to the main column', async () => {
		el = await fixture<NLDDSidebarSection>(`
			<div style="display: flex; height: 600px; flex-direction: column;">
				<nldd-sidebar-section data-growing>
					<nldd-inline-dialog text="Leeg"></nldd-inline-dialog>
				</nldd-sidebar-section>
			</div>
		`);
		const section = el.querySelector('nldd-sidebar-section') as NLDDSidebarSection;
		await waitForUpdate(section);
		expect(getComputedStyle(section).flexGrow).toBe('1');
		expect(Math.round(section.getBoundingClientRect().height)).toBe(600);
		const main = section.shadowRoot!.querySelector('.sidebar-section__main')!;
		const mainStyle = getComputedStyle(main);
		expect(mainStyle.display).toBe('flex');
		expect(mainStyle.flexDirection).toBe('column');
		// The empty-state dialog takes the leftover height inside the main.
		const dialogEl = section.querySelector('nldd-inline-dialog')!;
		expect(dialogEl.getBoundingClientRect().height).toBeGreaterThan(400);
	});

	it('does not grow when it is not the last section', async () => {
		el = await sectionFixture<NLDDSidebarSection>('<nldd-sidebar-section><p>Kort</p></nldd-sidebar-section><footer>na</footer>');
		const section = (el.tagName.toLowerCase() === 'nldd-sidebar-section' ? el : el.querySelector('nldd-sidebar-section')) as NLDDSidebarSection;
		await waitForUpdate(section);
		expect(getComputedStyle(section).flexGrow).toBe('0');
	});

	it('renders the main slot content', async () => {
		await make();
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('.sidebar-section__main > slot:not([name])');
		expect(slot!.assignedElements().length).toBe(1);
	});

	it('not collapsed (lg): the sidebar is a sticky box and the sheet holds no slot', async () => {
		await make();
		await setWidth(1200);
		const box = el.shadowRoot!.querySelector<HTMLSlotElement>('.sidebar-section__sidebar > aside > slot[name="sidebar"]');
		expect(box).not.toBeNull();
		expect(box!.assignedElements().length).toBe(1);
		expect(el.shadowRoot!.querySelector('.sidebar-section__sheet slot[name="sidebar"]')).toBeNull();
		expect(el.hasAttribute('collapsed')).toBe(false);
	});

	it('the aside in the box scrolls, so the scroll fade masks the content and not the edge', async () => {
		await make();
		await setWidth(1200);
		const box = el.shadowRoot!.querySelector('.sidebar-section__sidebar')!;
		const aside = box.querySelector('aside')!;
		expect(getComputedStyle(aside).overflowY).toBe('auto');
		expect(getComputedStyle(box).overflowY).toBe('visible');
	});

	it('the box takes the surface of the section around it, edged by a divider line', async () => {
		const unloadTokens = loadTokens();
		await make('background="tinted"');
		await setWidth(1200, false);
		const box = el.shadowRoot!.querySelector('.sidebar-section__sidebar')!;
		const tinted = getComputedStyle(el).backgroundColor;
		expect(getComputedStyle(box).backgroundColor).toBe(tinted);
		el.background = 'base';
		await el.updateComplete;
		expect(getComputedStyle(box).backgroundColor).toBe(getComputedStyle(el).backgroundColor);
		expect(getComputedStyle(box).backgroundColor).not.toBe(tinted);
		const divider = document.createElement('div');
		divider.style.color = 'var(--semantics-dividers-color)';
		document.body.append(divider);
		expect(getComputedStyle(box).boxShadow).toContain(getComputedStyle(divider).color);
		divider.remove();
		unloadTokens();
	});

	it('the sticky box clears the layers above and below it, and caps its height on what is left', async () => {
		// What a page with a sticky header publishes when the document scrolls:
		// 60px of chrome above the page plus its own 50px bar, a 20px sticky
		// footer below, and no scroller of its own.
		el = await sectionFixture<NLDDSidebarSection>(`
			<nldd-sidebar-section style="--primitives-space-24: 24px; --context-inset-top: 110px; --context-inset-bottom: 20px; --context-scroller-height: initial;">
				<p>Hoofdinhoud</p>
				<div slot="sidebar">Zijbalk-inhoud</div>
			</nldd-sidebar-section>
		`);
		await waitForUpdate(el);
		await setWidth(1200);
		const box = el.shadowRoot!.querySelector('.sidebar-section__sidebar') as HTMLElement;
		const styles = getComputedStyle(box);
		expect(styles.top).toBe('134px');
		expect(styles.bottom).toBe('44px');
		// Whatever the viewport has left between the two, so the whole sidebar is
		// reachable however far the page has scrolled.
		expect(Math.round(parseFloat(styles.maxHeight))).toBe(window.innerHeight - 134 - 44);
	});

	it('caps its height on the scroller it sticks in, not on the window', async () => {
		// What a page that owns its scroller publishes: the bars around it are
		// outside that box, so the height to cap on is the scroller's, not the
		// viewport's.
		el = await sectionFixture<NLDDSidebarSection>(`
			<nldd-sidebar-section style="--primitives-space-24: 24px; --context-inset-top: 50px; --context-scroller-height: 700px;">
				<p>Hoofdinhoud</p>
				<div slot="sidebar">Zijbalk-inhoud</div>
			</nldd-sidebar-section>
		`);
		await waitForUpdate(el);
		await setWidth(1200);
		const box = el.shadowRoot!.querySelector('.sidebar-section__sidebar') as HTMLElement;
		const styles = getComputedStyle(box);
		expect(styles.top).toBe('74px');
		expect(Math.round(parseFloat(styles.maxHeight))).toBe(700 - 74 - 24);
	});

	it('collapsed (sm/md): the sidebar moves into the sheet and reflects [collapsed]', async () => {
		await make();
		await setWidth(500);
		expect(el.shadowRoot!.querySelector('.sidebar-section__sidebar')).toBeNull();
		expect(el.hasAttribute('collapsed')).toBe(true);
		const sheetSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('.sidebar-section__sheet slot[name="sidebar"]');
		expect(sheetSlot!.assignedElements().length).toBe(1);
	});

	it('collapsed: renders a default title bar with the sidebar-label and a Sluit button', async () => {
		await make();
		await setWidth(500);
		const bar = el.shadowRoot!.querySelector('nldd-top-title-bar');
		expect(bar).not.toBeNull();
		expect(bar!.getAttribute('text')).toBe('Zijbalk');
		expect(bar!.getAttribute('dismiss-text')).toBe('Sluit');
	});

	it('collapsed: the default title bar uses the overridden sidebar-label', async () => {
		await make('sidebar-label="Filters"');
		await setWidth(500);
		expect(el.shadowRoot!.querySelector('nldd-top-title-bar')!.getAttribute('text')).toBe('Filters');
	});

	it('not collapsed (lg): no sheet title bar is rendered', async () => {
		await make();
		await setWidth(1200);
		expect(el.shadowRoot!.querySelector('nldd-top-title-bar')).toBeNull();
	});

	it('the sheet-top-title-bar slot overrides the default title bar', async () => {
		el = await sectionFixture<NLDDSidebarSection>(`
			<nldd-sidebar-section>
				<p>Hoofdinhoud</p>
				<div slot="sidebar">Zijbalk-inhoud</div>
				<div slot="sheet-top-title-bar" id="custom-bar">Eigen balk</div>
			</nldd-sidebar-section>
		`);
		await waitForUpdate(el);
		await setWidth(500);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="sheet-top-title-bar"]');
		expect(slot).not.toBeNull();
		const assigned = slot!.assignedElements();
		expect(assigned.length).toBe(1);
		expect(assigned[0].id).toBe('custom-bar');
	});

	it('no-collapse: a narrow section stacks the sidebar instead of moving it to the sheet', async () => {
		await make('no-collapse');
		await setWidth(500, false);
		expect(el.collapsed).toBe(false);
		expect(el.shadowRoot!.querySelector('.sidebar-section__sidebar')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('nldd-top-title-bar')).toBeNull();
	});

	it('no-collapse toggled at runtime un-collapses a narrow section', async () => {
		await make();
		await setWidth(500);
		expect(el.collapsed).toBe(true);
		el.noCollapse = true;
		for (let i = 0; i < 20 && el.collapsed !== false; i++) await raf();
		expect(el.collapsed).toBe(false);
		expect(el.shadowRoot!.querySelector('.sidebar-section__sidebar')).not.toBeNull();
	});

	it('show() opens the sheet when collapsed', async () => {
		await make();
		await setWidth(500);
		el.show();
		await waitForUpdate(el);
		expect(dialog()!.open).toBe(true);
	});

	it('show() is a no-op on lg', async () => {
		await make();
		await setWidth(1200);
		el.show();
		await waitForUpdate(el);
		expect(dialog()!.open).toBe(false);
	});

	it('toggle() opens the sheet when collapsed', async () => {
		await make();
		await setWidth(500);
		el.toggle();
		await waitForUpdate(el);
		expect(dialog()!.open).toBe(true);
	});

	it('sidebar-label defaults to the i18n value', async () => {
		await make();
		await setWidth(1200);
		expect(el.shadowRoot!.querySelector('aside')!.getAttribute('aria-label')).toBe('Zijbalk');
	});

	it('sidebar-label is overridable', async () => {
		await make('sidebar-label="Filters"');
		await setWidth(1200);
		expect(el.shadowRoot!.querySelector('aside')!.getAttribute('aria-label')).toBe('Filters');
	});

	it('a CSS-length width feeds the body max-width', async () => {
		await make('width="200px"');
		expect(el.style.getPropertyValue('--_sidebar-section-max-width')).toBe('200px');
	});

	it('sticky-top / sticky-bottom feed the sticky insets', async () => {
		await make('sticky-top="80px" sticky-bottom="24px"');
		expect(el.style.getPropertyValue('--_sidebar-section-sticky-top')).toBe('80px');
		expect(el.style.getPropertyValue('--_sidebar-section-sticky-bottom')).toBe('24px');
	});
	describe('a link in the sheet to a place on the page', () => {
		const makeToc = async (): Promise<void> => {
			el = await sectionFixture<NLDDSidebarSection>(`
				<nldd-sidebar-section sidebar-label="Op deze pagina">
					<button id="inhoud-openen">Op deze pagina</button>
					<div style="height: 3000px"></div>
					<h2 id="wat-je-nodig-hebt">Wat je nodig hebt</h2>
					<nldd-list slot="sidebar" type="navigation" accessible-label="Op deze pagina">
						<nldd-list-item href="#wat-je-nodig-hebt" text="Wat je nodig hebt"></nldd-list-item>
						<nldd-list-item href="#zijbalk-anker" text="In de zijbalk"></nldd-list-item>
						<nldd-list-item href="/andere-pagina#wat-je-nodig-hebt" text="Andere pagina"></nldd-list-item>
						<nldd-list-item href="#wat-je-nodig-hebt" text="Download"></nldd-list-item>
					</nldd-list>
					<p slot="sidebar" id="zijbalk-anker">Onderaan de zijbalk</p>
				</nldd-sidebar-section>
			`);
			await waitForUpdate(el);
			await setWidth(500);
			(el.querySelector('#inhoud-openen') as HTMLElement).focus();
			el.show();
			await waitForUpdate(el);
		};

		const anchorOf = (index: number) =>
			el.querySelectorAll('nldd-list-item')[index].shadowRoot!.querySelector('a')!;

		const closed = (): Promise<void> => new Promise((resolve) => {
			const sheet = el.shadowRoot!.querySelector('.sidebar-section__sheet')!;
			sheet.addEventListener('close', () => queueMicrotask(() => queueMicrotask(resolve)), { once: true });
		});

		it('closes the sheet, then moves focus to the place, in view', async () => {
			await makeToc();
			const done = closed();
			anchorOf(0).click();
			await done;
			const heading = el.querySelector('#wat-je-nodig-hebt') as HTMLElement;
			expect(document.activeElement).toBe(heading);
			expect(dialog()!.open).toBe(false);
			const box = heading.getBoundingClientRect();
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.top).toBeLessThan(window.innerHeight);
			expect(location.hash).toBe('#wat-je-nodig-hebt');
			history.replaceState(history.state, '', location.pathname + location.search);
		});

		it('leaves the place as it was once focus moves on', async () => {
			await makeToc();
			const done = closed();
			anchorOf(0).click();
			await done;
			const heading = el.querySelector('#wat-je-nodig-hebt') as HTMLElement;
			expect(heading.getAttribute('tabindex')).toBe('0');
			heading.blur();
			expect(heading.hasAttribute('tabindex')).toBe(false);
			history.replaceState(history.state, '', location.pathname + location.search);
		});

		// Records whether the section claimed the click, after it had its turn,
		// and keeps the browser from following the link either way.
		const clickOn = (anchor: HTMLAnchorElement): boolean => {
			let claimed = false;
			const record = (event: Event) => { claimed = event.defaultPrevented; event.preventDefault(); };
			document.addEventListener('click', record, { once: true });
			anchor.click();
			return claimed;
		};

		it('leaves a link into the sidebar itself alone', async () => {
			await makeToc();
			expect(clickOn(anchorOf(1))).toBe(false);
			expect(dialog()!.open).toBe(true);
		});

		it('leaves a link to another page alone', async () => {
			await makeToc();
			expect(clickOn(anchorOf(2))).toBe(false);
			expect(dialog()!.open).toBe(true);
		});

		it('leaves a download link alone', async () => {
			await makeToc();
			anchorOf(3).setAttribute('download', '');
			expect(clickOn(anchorOf(3))).toBe(false);
			expect(dialog()!.open).toBe(true);
		});

		it('drops a jump whose close never came once the sheet opens again', async () => {
			await makeToc();
			const sheet = el.shadowRoot!.querySelector('.sidebar-section__sheet') as HTMLElement & { hide(): void };
			const hide = sheet.hide;
			// The click asks the sheet to close, and no close follows.
			sheet.hide = () => {};
			anchorOf(0).click();
			sheet.hide = hide;
			// The sheet opens again before the jump ever happened.
			sheet.dispatchEvent(new CustomEvent('open', { bubbles: true, composed: true }));
			const done = closed();
			el.hide();
			await done;
			expect(document.activeElement).not.toBe(el.querySelector('#wat-je-nodig-hebt'));
			history.replaceState(history.state, '', location.pathname + location.search);
		});

		it('drops a jump right away when no close starts', async () => {
			await makeToc();
			const sheet = el.shadowRoot!.querySelector('.sidebar-section__sheet') as HTMLElement & { hide(): void };
			const hide = sheet.hide;
			sheet.hide = () => {};
			anchorOf(0).click();
			sheet.hide = hide;
			// A later close, by Escape or the close button, is not the jump's close.
			const done = closed();
			el.hide();
			await done;
			expect(document.activeElement).not.toBe(el.querySelector('#wat-je-nodig-hebt'));
		});

		it('leaves a click with a modifier key alone', async () => {
			await makeToc();
			let claimed = false;
			document.addEventListener('click', (event) => { claimed = event.defaultPrevented; event.preventDefault(); }, { once: true });
			anchorOf(0).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, metaKey: true }));
			expect(claimed).toBe(false);
			expect(dialog()!.open).toBe(true);
		});

		it('leaves a click the consumer handled alone', async () => {
			await makeToc();
			const row = el.querySelector('nldd-list-item')!;
			row.addEventListener('click', (event) => event.preventDefault(), { once: true });
			anchorOf(0).click();
			await waitForUpdate(el);
			expect(dialog()!.open).toBe(true);
		});
	});
});

describe('nldd-sidebar-section sidebar-section-only', () => {
	let el: NLDDSidebarSection;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const shown = (selector: string) => getComputedStyle(el.querySelector(selector)!).display !== 'none';

	it('shows an element at any depth only in the state it names', async () => {
		el = await sectionFixture<NLDDSidebarSection>(`<nldd-sidebar-section no-collapse>
			<div><span><button id="open" sidebar-section-only="collapsed">Filters</button></span></div>
			<p id="kop" slot="sidebar" sidebar-section-only="expanded">Filters</p>
			<p id="altijd">Resultaten</p>
		</nldd-sidebar-section>`);
		el.removeAttribute('collapsed');
		expect([shown('#open'), shown('#kop'), shown('#altijd')]).toEqual([false, true, true]);
		el.setAttribute('collapsed', '');
		expect([shown('#open'), shown('#kop'), shown('#altijd')]).toEqual([true, false, true]);
	});

	it('brings the rule into a shadow root it sits in', async () => {
		const host = document.createElement('div');
		document.body.append(host);
		const root = host.attachShadow({ mode: 'open' });
		root.innerHTML = '<nldd-sidebar-section no-collapse><button sidebar-section-only="collapsed">Filters</button></nldd-sidebar-section>';
		const section = root.querySelector('nldd-sidebar-section') as NLDDSidebarSection;
		await section.updateComplete;
		section.removeAttribute('collapsed');
		expect(getComputedStyle(root.querySelector('button')!).display).toBe('none');
		host.remove();
	});
});

// Collapsing changes the section's height. Observing the section itself then
// ended every breakpoint crossing in a "ResizeObserver loop" error, which apps
// report to their error tracking. And every section measures in one pass.
describe('nldd-sidebar-section meten', () => {
	let host: HTMLElement;

	afterEach(() => cleanup(host));

	const raf = (): Promise<void> => new Promise(r => requestAnimationFrame(() => r()));

	it('klapt in en uit zonder ResizeObserver-fout, en meldt alleen het kruisen', async () => {
		const errors: string[] = [];
		const onError = (e: ErrorEvent) => errors.push(e.message);
		window.addEventListener('error', onError);
		host = await fixture(`<nldd-page style="width: 1200px">
			<nldd-sidebar-section><p>Hoofdinhoud</p><div slot="sidebar">Zijbalk</div></nldd-sidebar-section>
			<nldd-sidebar-section><p>Hoofdinhoud</p><div slot="sidebar">Zijbalk</div></nldd-sidebar-section>
		</nldd-page>`);
		const sections = [...host.querySelectorAll('nldd-sidebar-section')] as NLDDSidebarSection[];
		await Promise.all(sections.map((section) => section.updateComplete));
		await raf();
		await raf();
		const changes: boolean[] = [];
		host.addEventListener('collapse-change', (e) => changes.push((e as CustomEvent).detail.collapsed));
		expect(sections.map((section) => section.collapsed)).toEqual([false, false]);

		host.style.width = '500px';
		for (let i = 0; i < 20 && !sections.every((section) => section.collapsed); i++) await raf();
		await raf();
		await raf();
		expect(sections.map((section) => section.collapsed)).toEqual([true, true]);

		host.style.width = '1200px';
		for (let i = 0; i < 20 && sections.some((section) => section.collapsed); i++) await raf();
		await raf();
		await raf();
		window.removeEventListener('error', onError);
		expect(sections.map((section) => section.collapsed)).toEqual([false, false]);
		expect(changes).toEqual([true, true, false, false]);
		expect(errors.filter((message) => message.includes('ResizeObserver'))).toEqual([]);
	});

	it('begint ingeklapt in een smalle kolom, zonder dat te melden', async () => {
		const changes: boolean[] = [];
		const onChange = (e: Event) => changes.push((e as CustomEvent).detail.collapsed);
		document.addEventListener('collapse-change', onChange);
		host = await fixture(`<nldd-page style="width: 500px">
			<nldd-sidebar-section><p>Hoofdinhoud</p><div slot="sidebar">Zijbalk</div></nldd-sidebar-section>
		</nldd-page>`);
		const section = host.querySelector('nldd-sidebar-section') as NLDDSidebarSection;
		await section.updateComplete;
		await Promise.resolve();
		await section.updateComplete;
		expect(section.collapsed).toBe(true);
		await raf();
		await raf();
		document.removeEventListener('collapse-change', onChange);
		expect(changes).toEqual([]);
	});
});

describe('nldd-sidebar-section fade where the sidebar scrolls', () => {
	let host: HTMLElement;
	let removeTokens: (() => void) | undefined;
	afterEach(() => {
		if (host) cleanup(host);
		removeTokens?.();
	});

	it('drops the fade once the sidebar fits again', async () => {
		removeTokens = loadTokens();
		host = await fixture(`<nldd-page style="width: 1200px; height: 400px">
			<nldd-sidebar-section><div style="height: 2000px"></div><div slot="sidebar" style="height: 1200px"></div></nldd-sidebar-section>
		</nldd-page>`);
		const section = host.querySelector('nldd-sidebar-section') as NLDDSidebarSection;
		await waitForUpdate(section);
		const scroller = section.shadowRoot!.querySelector<HTMLElement>('.sidebar-section__sidebar-scroller')!;
		const fade = () => getComputedStyle(scroller).getPropertyValue('--_scroll-fade-mask-start');
		await vi.waitFor(() => expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight));
		scroller.scrollTop = scroller.scrollHeight;
		await vi.waitFor(() => expect(fade()).toBe('24px'));
		section.querySelector<HTMLElement>('[slot="sidebar"]')!.style.height = '50px';
		await vi.waitFor(() => expect(fade()).toBe('0px'));
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});
});
