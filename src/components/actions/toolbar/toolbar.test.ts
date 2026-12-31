import { describe, it, expect, beforeAll, afterAll, afterEach, onTestFinished, vi } from 'vitest';
import '../../status-and-feedback/badge/badge.js';
import variablesCss from '../../../assets/styles/theme-base.css?raw';
import colorsCss from '../../../assets/styles/colors/accent.generated.css?raw';
import { fixture, cleanup, waitForUpdate, until } from '../../../test-utils.js';
import { groupForOverflow } from './toolbar.js';
import { spacerZeros } from './toolbar.layout.js';
import { loadTokens } from '../../../test-tokens.js';
import '../button/button.js';
import '../../navigation/tab-bar/tab-bar.js';

/** The accessible name of the control in a built toolbar child. */
const name = (child: { element: Element }) => child.element.querySelector('[aria-label]')?.getAttribute('aria-label');

describe('nldd-toolbar', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	// ## Smoke tests

	it('renders without error', async () => {
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('fills a flex row and shrinks with it, beside a sibling', async () => {
		el = await fixture(`
			<div style="display: flex; gap: 12px; width: 700px">
				<nldd-toolbar><nldd-toolbar-title slot="start" text="Notulen.pdf"></nldd-toolbar-title></nldd-toolbar>
				<div style="width: 44px; flex-shrink: 0"></div>
			</div>
		`);
		const row = el;
		const toolbar = row.querySelector('nldd-toolbar')!;
		await waitForUpdate(toolbar);
		expect(toolbar.getBoundingClientRect().width).toBe(700 - 12 - 44);
		row.style.width = '300px';
		expect(toolbar.getBoundingClientRect().width).toBe(300 - 12 - 44);
	});

	it('defaults to md size', async () => {
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		expect((el as unknown as { size: string }).size).toBe('md');
		expect(el.hasAttribute('size')).toBe(false);
	});

	it('reflects size attribute', async () => {
		el = await fixture('<nldd-toolbar size="sm"></nldd-toolbar>');
		await waitForUpdate(el);
		expect(el.getAttribute('size')).toBe('sm');
	});

	it('registers nldd-toolbar-item and nldd-toolbar-title as custom elements', () => {
		expect(customElements.get('nldd-toolbar-item')).toBeDefined();
		expect(customElements.get('nldd-toolbar-title')).toBeDefined();
	});

	// ## Priority-based collapsing order

	it('collapses end items before start items (end has lower priority area order)', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start" priority="1">
					<nldd-icon-button aria-label="Start"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="Start"></nldd-menu-item>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="end" priority="1">
					<nldd-icon-button aria-label="End"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="End"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _getPrioritizedItems: () => { element: Element }[] };
		const prioritized = toolbar._getPrioritizedItems();
		expect(name(prioritized[0])).toBe('End');
		expect(name(prioritized[1])).toBe('Start');
	});

	it('collapses lower priority number items first', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start" priority="5">
					<nldd-icon-button aria-label="High"></nldd-icon-button>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="start" priority="1">
					<nldd-icon-button aria-label="Low"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _getPrioritizedItems: () => { element: Element; priority: number }[] };
		const prioritized = toolbar._getPrioritizedItems();
		expect(name(prioritized[0])).toBe('Low');
		expect(name(prioritized[1])).toBe('High');
	});

	// ## Children building

	it('builds start children from slot="start"', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="A"></nldd-icon-button>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="B"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { element: Element }[] };
		expect(toolbar._startChildren.length).toBe(2);
		expect(name(toolbar._startChildren[0])).toBe('A');
	});

	it('builds center children from slot="center"', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-title slot="center" text="Titel"></nldd-toolbar-title>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _centerChildren: { type: string }[] };
		expect(toolbar._centerChildren.length).toBe(1);
		expect(toolbar._centerChildren[0].type).toBe('title');
	});

	it('builds end children from slot="end"', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="end">
					<nldd-icon-button aria-label="End"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _endChildren: { element: Element }[] };
		expect(toolbar._endChildren.length).toBe(1);
		expect(name(toolbar._endChildren[0])).toBe('End');
	});

	// ## Title rendering

	it('title renders text and supporting text in its shadow root', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-title slot="center" text="Titel" supporting-text="Subtitel"></nldd-toolbar-title>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title')!;
		expect(title.shadowRoot?.querySelector('.toolbar__title')?.textContent).toBe('Titel');
		expect(title.shadowRoot?.querySelector('.toolbar__supporting-text')?.textContent).toBe('Subtitel');
	});

	it('centers title text when align="center" (overriding the inherited-text reset)', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-title slot="center" text="Titel" align="center"></nldd-toolbar-title>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title')!;
		const titleText = title.shadowRoot!.querySelector('.toolbar__title') as HTMLElement;
		expect(getComputedStyle(titleText).textAlign).toBe('center');
	});

	it('maps title min-width to --_toolbar-title-group-min-width', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-title slot="center" text="Titel" min-width="300px"></nldd-toolbar-title>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title') as HTMLElement;
		expect(title.style.getPropertyValue('--_toolbar-title-group-min-width')).toBe('300px');
	});

	it('maps title width and max-width to custom properties', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-title slot="center" text="Titel" width="40%" max-width="480px"></nldd-toolbar-title>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title')!;
		expect(title.style.getPropertyValue('--_toolbar-title-width')).toBe('40%');
		expect(title.style.getPropertyValue('--_toolbar-title-max-width')).toBe('480px');
	});

	// ## Overflow items

	it('separates overflow items from toolbar-item children', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="Item overflow"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { overflowItems: Element[] }[] };
		expect(toolbar._startChildren[0].overflowItems.length).toBe(1);
	});

	it('builds pinned overflow items from slot="overflow"', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-menu-item slot="overflow" text="Altijd zichtbaar"></nldd-menu-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _pinnedOverflowItems: Element[] };
		expect(toolbar._pinnedOverflowItems.length).toBe(1);
	});

	it('resolves the overflow menu id within its own shadow root', async () => {
		el = await fixture(`
			<div>
				<nldd-toolbar>
					<nldd-menu-item slot="overflow" text="Een"></nldd-menu-item>
				</nldd-toolbar>
				<nldd-toolbar>
					<nldd-menu-item slot="overflow" text="Twee"></nldd-menu-item>
				</nldd-toolbar>
			</div>
		`);
		await waitForUpdate(el);
		// The menu lives in the toolbar's own shadow root, so its id only has to
		// be unique there — but it does have to resolve, because the trigger
		// anchors the menu by id.
		[...el.querySelectorAll('nldd-toolbar')].forEach((toolbar) => {
			const menu = toolbar.shadowRoot!.querySelector('nldd-menu')!;
			const root = menu.getRootNode() as ShadowRoot;
			expect(root.getElementById(menu.id)).toBe(menu);
		});
	});

	// ## Size propagation

	it('propagates size to toolbar item children', async () => {
		el = await fixture(`
			<nldd-toolbar size="sm">
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const button = el.querySelector('nldd-icon-button');
		expect(button?.getAttribute('size')).toBe('sm');
	});

	it('hands size and fluid to items and titles as states, not attributes', async () => {
		el = await fixture(`
			<nldd-toolbar size="sm">
				<nldd-toolbar-title slot="start" text="Titel"></nldd-toolbar-title>
				<nldd-toolbar-item slot="end" min-width="80px">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="end">
					<nldd-icon-button aria-label="Ander"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title')!;
		const item = el.querySelector('nldd-toolbar-item')!;
		expect(title.matches(':state(size-sm)')).toBe(true);
		expect(item.matches(':state(fluid)')).toBe(true);
		for (const name of ['size', 'fluid', 'solo-fluid']) {
			expect(title.hasAttribute(name) || item.hasAttribute(name)).toBe(false);
		}
	});

	it('does not propagate size to overflow slot children', async () => {
		el = await fixture(`
			<nldd-toolbar size="sm">
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="Overflow"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const menuItem = el.querySelector('nldd-menu-item');
		expect(menuItem?.getAttribute('size')).toBeNull();
	});

	it('propagates lg size to toolbar item children', async () => {
		el = await fixture(`
			<nldd-toolbar size="lg">
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const button = el.querySelector('nldd-icon-button');
		expect(button?.getAttribute('size')).toBe('lg');
	});

	it('renders the overflow button at the toolbar size', async () => {
		el = await fixture(`
			<nldd-toolbar size="lg">
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Item"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="Item"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const overflowButton = el.shadowRoot?.querySelector('.toolbar__overflow-button nldd-icon-button');
		expect(overflowButton?.getAttribute('size')).toBe('lg');
	});

	it('reflects an explicit priority to the attribute but keeps the default 0 attribute-less', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="end"><nldd-icon-button aria-label="A"></nldd-icon-button></nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-toolbar-item') as HTMLElement & { priority: number; updateComplete: Promise<boolean> };
		// Default 0 does not pollute the DOM.
		expect(item.hasAttribute('priority')).toBe(false);
		// An explicit property value reflects, so it is visible and the toolbar's
		// attribute observer sees runtime changes.
		item.priority = 2;
		await item.updateComplete;
		expect(item.getAttribute('priority')).toBe('2');
		// Back to the default removes the attribute again.
		item.priority = 0;
		await item.updateComplete;
		expect(item.hasAttribute('priority')).toBe(false);
	});

	it('reads a priority set as a DOM property (framework binding), not only the attribute', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="end"><nldd-icon-button aria-label="A"></nldd-icon-button></nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-toolbar-item') as HTMLElement & { priority: number; updateComplete: Promise<boolean> };
		item.priority = 5; // property only — no attribute, the way Vue/React bind it
		await item.updateComplete;

		const tb = el as unknown as {
			_buildChildren(): void;
			_endChildren: { type: string; priority?: number; hasPriority?: boolean }[];
		};
		tb._buildChildren();
		const child = tb._endChildren.find(c => c.type === 'item');
		// The toolbar reads el.priority (the property), so a framework binding that
		// never touches the attribute still lands. (Reflection then mirrors it back
		// to the attribute — covered by the reflect test above.)
		expect(child?.priority).toBe(5);
		expect(child?.hasPriority).toBe(true);
	});

	it('forwards a select from an overflow clone to the original item', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="A"></nldd-icon-button>
					<nldd-menu-item slot="overflow" text="A"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);

		const original = el.querySelector('nldd-menu-item[slot="overflow"]')!;
		let fired = false;
		original.addEventListener('select', () => { fired = true; });

		// The test env has no real layout, so force the item into overflow and
		// build the clone menu directly.
		const tb = el as unknown as {
			_syncMenuItems(): void;
			_getPrioritizedItems(): { id: number; overflowItems: Element[] }[];
			_overflowIds: Set<number>;
		};
		const child = tb._getPrioritizedItems().find(c => c.overflowItems.length > 0)!;
		tb._overflowIds = new Set([child.id]);
		tb._syncMenuItems();

		const clone = el.shadowRoot!.querySelector('nldd-menu nldd-menu-item');
		expect(clone).not.toBeNull();
		clone!.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));

		expect(fired).toBe(true);
	});

	it('checks the chosen copy at once and keeps it in the menu while it blinks', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Tekststijl"></nldd-icon-button>
					<nldd-menu-group slot="overflow" text="Tekststijl">
						<nldd-menu-item text="Vet" type="checkbox"></nldd-menu-item>
						<nldd-menu-item text="Onderstrepen" type="checkbox"></nldd-menu-item>
					</nldd-menu-group>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Lijst"></nldd-icon-button>
					<nldd-menu-group slot="overflow" text="Lijst">
						<nldd-menu-item text="Geen" type="radio"></nldd-menu-item>
					</nldd-menu-group>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		// What an app does: the original follows the choice.
		const original = el.querySelector('nldd-menu-item[text="Onderstrepen"]')!;
		original.addEventListener('select', () => original.toggleAttribute('selected'));

		// Too narrow for either item, measured by the toolbar itself: a measurement
		// after the menu opened would close it.
		(el as HTMLElement).style.width = '48px';
		const menu = el.shadowRoot!.querySelector('nldd-menu')!;
		await until(() => menu.querySelector('nldd-menu-item[text="Onderstrepen"]') !== null);
		await new Promise(resolve => setTimeout(resolve, 100));
		menu.showPopover();
		await new Promise(resolve => setTimeout(resolve, 50));
		// The menu hides a group's divider at the edges when it opens.
		const dividers = () => [...menu.querySelectorAll('nldd-menu-group')]
			.map(group => [group.hasAttribute('data-no-top-divider'), group.hasAttribute('data-no-bottom-divider')]);
		const before = dividers();

		const copy = menu.querySelector('nldd-menu-item[text="Onderstrepen"]')!;
		copy.shadowRoot!.querySelector<HTMLElement>('.menu__item')!.click();
		await new Promise(resolve => setTimeout(resolve, 0));

		expect(copy.isConnected).toBe(true);
		expect(copy.hasAttribute('confirming')).toBe(true);
		expect(copy.hasAttribute('selected')).toBe(true);
		expect(dividers()).toEqual(before);
		menu.hidePopover();
	});

	it('follows hidden on an overflow item into the menu copy', async () => {
		el = await fixture(`
			<nldd-toolbar style="width: 48px">
				<nldd-toolbar-item slot="end">
					<nldd-button text="Herstel"></nldd-button>
					<nldd-menu-item slot="overflow" text="Herstel" hidden></nldd-menu-item>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="end">
					<nldd-button text="Open in nieuw tabblad"></nldd-button>
					<nldd-menu-item slot="overflow" text="Open in nieuw tabblad"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		const menu = el.shadowRoot!.querySelector('nldd-menu')!;
		const copy = () => menu.querySelector<HTMLElement>('nldd-menu-item[text="Herstel"]');
		await until(() => copy() !== null);
		expect(copy()!.hidden).toBe(true);
		const original = el.querySelector<HTMLElement>('nldd-menu-item[text="Herstel"]')!;
		original.hidden = false;
		await until(() => copy()?.hidden === false);
		original.hidden = true;
		await until(() => copy()?.hidden === true);
	});

	// ## MutationObserver

	it('rebuilds children when a new item is added', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="A"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);

		const toolbar = el as unknown as { _startChildren: unknown[]; _buildChildren: () => void };
		expect(toolbar._startChildren.length).toBe(1);

		const spy = vi.spyOn(toolbar, '_buildChildren');
		const newItem = document.createElement('nldd-toolbar-item');
		newItem.setAttribute('slot', 'start');
		el.appendChild(newItem);

		await new Promise(resolve => setTimeout(resolve, 50));
		expect(spy).toHaveBeenCalled();
	});

	it('preserves children when a descendant selected attribute changes', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<button selected>Toggle</button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);

		const toolbar = el as unknown as { _startChildren: unknown[] };
		expect(toolbar._startChildren.length).toBe(1);

		const button = el.querySelector('button')!;
		button.removeAttribute('selected');
		await waitForUpdate(el);

		expect(toolbar._startChildren.length).toBe(1);

		// The item host keeps its original slot assignment and stays projected
		// into the parent's named slot — it is not lost on a descendant change.
		const item = el.querySelector('nldd-toolbar-item')!;
		expect(item.getAttribute('slot')).toBe('start');
		const slot = el.shadowRoot?.querySelector('slot[name="start"]');
		expect(slot).not.toBeNull();
	});

	// ## spacerZeros

	it('returns both zeros true when start and end are both empty', () => {
		const result = spacerZeros(800, 8, 0, 0, 200, 0);
		expect(result.leftZero).toBe(true);
		expect(result.rightZero).toBe(true);
	});

	it('returns leftZero true when start overflows into center', () => {
		const result = spacerZeros(800, 8, 0, 500, 200, 100);
		expect(result.leftZero).toBe(true);
	});

	// ## Menu sync

	it('creates a menu element on connectedCallback', async () => {
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		const toolbar = { get _menu() { return el.shadowRoot!.querySelector('nldd-menu'); } };
		expect(toolbar._menu).not.toBeNull();
		expect(toolbar._menu?.tagName.toLowerCase()).toBe('nldd-menu');
		toolbar._menu?.remove();
	});

	it('keeps the overflow menu inside its own shadow root, not on body', async () => {
		// A body-level menu goes inert when the toolbar sits inside a modal
		// dialog (e.g. a sheet): visible in the top layer, but unclickable.
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		const toolbar = { get _menu() { return el.shadowRoot!.querySelector('nldd-menu'); } };
		expect(toolbar._menu?.getRootNode()).toBe(el.shadowRoot);
	});

	it('removes menu on disconnectedCallback', async () => {
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		const host = el;
		const menu = host.shadowRoot!.querySelector('nldd-menu');
		expect(menu).not.toBeNull();
		cleanup(el);
		el = null as unknown as HTMLElement;
		expect(menu!.isConnected).toBe(false);
		expect(host.shadowRoot!.querySelector('nldd-menu')).toBeNull();
	});

	// ## Fluid item detection

	it('marks item as fluid when min-width attribute is set', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start" min-width="120px">
					<nldd-icon-button aria-label="Fluid"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { isFluid: boolean }[] };
		expect(toolbar._startChildren[0].isFluid).toBe(true);
	});

	it('marks item as fluid when max-width attribute is set', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start" max-width="480px">
					<nldd-icon-button aria-label="Capped"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { isFluid: boolean; maxWidth: string }[] };
		expect(toolbar._startChildren[0].isFluid).toBe(true);
		expect(toolbar._startChildren[0].maxWidth).toBe('480px');
	});

	it('does not mark item as fluid without min-width, max-width or width', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Normal"></nldd-icon-button>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { isFluid: boolean }[] };
		expect(toolbar._startChildren[0].isFluid).toBe(false);
	});

	it('treats a menu-group as an overflow item', async () => {
		el = await fixture(`
			<nldd-toolbar>
				<nldd-toolbar-item slot="start">
					<nldd-icon-button aria-label="Opmaak"></nldd-icon-button>
					<nldd-menu-group slot="overflow" text="Opmaak">
						<nldd-menu-item text="Vet"></nldd-menu-item>
					</nldd-menu-group>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		const toolbar = el as unknown as { _startChildren: { overflowItems: Element[] }[] };
		const overflow = toolbar._startChildren[0].overflowItems;
		expect(overflow.length).toBe(1);
		expect(overflow[0].tagName.toLowerCase()).toBe('nldd-menu-group');
	});

	it('names the toolbar with accessible-label', async () => {
		el = await fixture('<nldd-toolbar accessible-label="Opmaak"></nldd-toolbar>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Opmaak');
	});

	it('overflows same-priority items together (whole groups)', async () => {
		el = await fixture(`
			<nldd-toolbar style="display:block;width:120px" accessible-label="T">
				<nldd-toolbar-item slot="start" priority="1"><div style="width:50px;height:24px"></div><nldd-menu-item slot="overflow" text="A"></nldd-menu-item></nldd-toolbar-item>
				<nldd-toolbar-item slot="start" priority="1"><div style="width:50px;height:24px"></div><nldd-menu-item slot="overflow" text="B"></nldd-menu-item></nldd-toolbar-item>
				<nldd-toolbar-item slot="start" priority="2"><div style="width:50px;height:24px"></div><nldd-menu-item slot="overflow" text="C"></nldd-menu-item></nldd-toolbar-item>
				<nldd-toolbar-item slot="start" priority="2"><div style="width:50px;height:24px"></div><nldd-menu-item slot="overflow" text="D"></nldd-menu-item></nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		(el as unknown as { _measureAndUpdate(): void })._measureAndUpdate();
		const items = [...el.querySelectorAll('nldd-toolbar-item')] as HTMLElement[];
		const byPriority: Record<string, HTMLElement[]> = {};
		for (const item of items) {
			const p = item.getAttribute('priority')!;
			if (!byPriority[p]) byPriority[p] = [];
			byPriority[p].push(item);
		}
		for (const group of Object.values(byPriority)) {
			const hiddenCount = group.filter(i => i.hidden).length;
			expect(hiddenCount === 0 || hiddenCount === group.length).toBe(true);
		}
		expect(items.some(i => i.hidden)).toBe(true);
	});

	it('groups only explicit priorities for overflow (no priority attribute = individual)', () => {
		// Partial fixture cast to the item type: groupForOverflow only reads
		// type/priority/hasPriority, so the remaining ToolbarChild fields are
		// intentionally omitted. If that type gains a required field this cast hides
		// it — revisit when the groupForOverflow input changes.
		const item = (id: number, priority: number, hasPriority: boolean) =>
			({ type: 'item', id, priority, hasPriority }) as unknown as Parameters<typeof groupForOverflow>[0][number];
		const ids = (groups: ReturnType<typeof groupForOverflow>) => groups.map(g => g.map(c => c.id));
		// No priority attribute → each item is its own group (overflows individually).
		expect(ids(groupForOverflow([item(1, 0, false), item(2, 0, false)]))).toEqual([[1], [2]]);
		// Shared explicit priority → one group; a different priority → its own group.
		expect(ids(groupForOverflow([item(1, 1, true), item(2, 1, true), item(3, 2, true)]))).toEqual([[1, 2], [3]]);
		// Explicit and default-0 are never merged.
		expect(ids(groupForOverflow([item(1, 0, false), item(2, 1, true), item(3, 1, true)]))).toEqual([[1], [2, 3]]);
		// Same explicit priority groups across positions (non-adjacent).
		expect(ids(groupForOverflow([item(1, 1, true), item(2, 2, true), item(3, 1, true)]))).toEqual([[1, 3], [2]]);
	});
});

describe('nldd-toolbar centered title layout', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	// Let the ResizeObserver-driven measurement pass (scheduled from updated() via
	// updateComplete.then) run and its state re-render settle.
	const settle = async (host: HTMLElement): Promise<void> => {
		await (host as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
		await (host as unknown as { updateComplete: Promise<unknown> }).updateComplete;
	};

	const mount = async (inner: string): Promise<HTMLElement> => {
		el = await fixture<HTMLElement>(`<nldd-toolbar size="md" style="width:360px">${inner}</nldd-toolbar>`);
		await waitForUpdate(el);
		await settle(el);
		return el;
	};

	const centerOnly = (host: HTMLElement): boolean =>
		(host as unknown as { _centerOnly: boolean })._centerOnly;

	const titleCenterOffset = (host: HTMLElement): number => {
		const box = host.getBoundingClientRect();
		const p = host.querySelector('nldd-toolbar-title')!.shadowRoot!.querySelector('.toolbar__title')!;
		const pr = p.getBoundingClientRect();
		return pr.left + pr.width / 2 - box.left;
	};

	const TITLE = '<nldd-toolbar-title slot="center" align="center" text="boodschappen"></nldd-toolbar-title>';
	const HIDDEN_START = '<nldd-toolbar-item slot="start" style="display:none"><nldd-icon-button icon="chevron-left" text="Terug"></nldd-icon-button></nldd-toolbar-item>';

	it('treats a display:none-only start/end as center-only (routes to the centered layout)', async () => {
		await mount(HIDDEN_START + TITLE);
		expect(centerOnly(el)).toBe(true);
		expect(el.shadowRoot!.querySelector('.toolbar__center-fill')).not.toBeNull();
	});

	it('is not center-only when a real start item is present', async () => {
		// A real width: without the tokens loaded the icon button renders 300px
		// wide, and next to a title that keeps its own width it would overflow.
		await mount('<nldd-toolbar-item slot="start"><nldd-icon-button icon="chevron-left" text="Terug" style="width:44px"></nldd-icon-button></nldd-toolbar-item>' + TITLE);
		expect(centerOnly(el)).toBe(false); // a rendered start item still balances via the spacers
	});

	it('promotes a lone centered title to solo-fluid despite a hidden start item', async () => {
		await mount(HIDDEN_START + TITLE);
		const title = el.querySelector('nldd-toolbar-title')!;
		expect(title.matches(':state(solo-fluid)')).toBe(true);
	});

	it('actually centers a lone title (hidden start) — the reported bug', async () => {
		await mount(HIDDEN_START + TITLE);
		expect(titleCenterOffset(el)).toBeCloseTo(180, -1); // ±5px of the 360px toolbar's center
	});

	it('centers a lone title with no start/end at all', async () => {
		await mount(TITLE);
		expect(titleCenterOffset(el)).toBeCloseTo(180, -1);
	});
});

describe('nldd-toolbar title width', () => {
	let el: HTMLElement;
	let styles: HTMLStyleElement[] = [];

	// Real widths need the tokens: without them the overflow button alone is
	// wider than the row. theme-base.css imports the palettes, which an @import
	// in a <style> tag cannot resolve, so those go in separately.
	beforeAll(() => {
		styles = [colorsCss, variablesCss.replace(/@import[^;]+;/g, '')].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((style) => style.remove());
	});

	afterEach(() => {
		if (el) cleanup(el);
	});

	const frames = (n: number): Promise<void> => new Promise((resolve) => {
		const step = (left: number) => (left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1)));
		step(n);
	});

	const item = (text: string, slot: string, priority: number): string => `
		<nldd-toolbar-item slot="${slot}" priority="${priority}">
			<button type="button" style="width:100px">${text}</button>
			<nldd-menu-item slot="overflow" text="${text}"></nldd-menu-item>
		</nldd-toolbar-item>`;

	const hiddenItems = (host: HTMLElement): string =>
		Array.from(host.querySelectorAll('nldd-toolbar-item')).map(i => ((i as HTMLElement).hidden ? '-' : '+')).join('');

	const titleTruncated = (host: HTMLElement): boolean => {
		const text = host.querySelector('nldd-toolbar-title')!.shadowRoot!.querySelector('.toolbar__title') as HTMLElement;
		return text.scrollWidth > text.clientWidth + 1;
	};

	it('moves items into the menu before the title truncates', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-toolbar style="width:260px">
				<nldd-toolbar-title slot="start" text="Aanvraag A-1042"></nldd-toolbar-title>
				${item('Download', 'end', 0)}${item('Delen', 'end', 1)}${item('Sla op', 'end', 2)}
			</nldd-toolbar>`);
		await waitForUpdate(el);
		await frames(4);
		expect(hiddenItems(el)).toContain('-');
		expect(titleTruncated(el)).toBe(false);
	});

	it('lets the title shrink first with min-width="0"', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-toolbar style="width:360px">
				<nldd-toolbar-title slot="start" min-width="0" text="Aanvraag A-1042"></nldd-toolbar-title>
				${item('Download', 'end', 0)}${item('Delen', 'end', 1)}
			</nldd-toolbar>`);
		await waitForUpdate(el);
		await frames(4);
		expect(hiddenItems(el)).toBe('++');
	});

	// A centered title used to send the toolbar back and forth: with every item
	// in the menu it switched to the center-only layout, where an item fit again.
	it('settles with a centered title once every item is in the menu', async () => {
		el = await fixture<HTMLElement>(`
			<nldd-toolbar style="width:200px">
				${item('Vet', 'start', 1)}
				<nldd-toolbar-title slot="center" text="Document titel"></nldd-toolbar-title>
				${item('Annuleer', 'end', 3)}${item('Sla op', 'end', 10)}
			</nldd-toolbar>`);
		await waitForUpdate(el);
		await frames(4);
		const first = hiddenItems(el);
		await frames(6);
		expect(hiddenItems(el)).toBe(first);
		expect(first).toBe('---');
		const items = el.shadowRoot!.querySelector('.toolbar__items') as HTMLElement;
		expect(items.scrollWidth).toBeLessThanOrEqual(items.clientWidth + 1);
	});
});

describe('nldd-toolbar solo fluid item', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const settle = async (host: HTMLElement): Promise<void> => {
		await (host as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
		await (host as unknown as { updateComplete: Promise<unknown> }).updateComplete;
	};

	const mount = async (inner: string): Promise<HTMLElement> => {
		el = await fixture<HTMLElement>(`<nldd-toolbar size="md" style="width:360px">${inner}</nldd-toolbar>`);
		await waitForUpdate(el);
		await settle(el);
		return el;
	};

	const FLUID = '<nldd-toolbar-item slot="start" width="100%" min-width="80px"><nldd-search-field placeholder="Zoeken"></nldd-search-field></nldd-toolbar-item>';
	const HIDDEN_END = '<nldd-toolbar-item slot="end" style="display:none"><nldd-button text="Filter"></nldd-button></nldd-toolbar-item>';

	const itemWidth = (host: HTMLElement): number =>
		host.querySelector('nldd-toolbar-item')!.getBoundingClientRect().width;

	it('lets a lone fluid item fill the row', async () => {
		await mount(FLUID);
		expect(itemWidth(el)).toBeCloseTo(360, -1);
	});

	it('lets a fluid item fill the row despite a display:none sibling', async () => {
		await mount(FLUID + HIDDEN_END);
		// Without counting real rendering the flexible spacer stays in the row and
		// caps the fluid item at half the toolbar (180px).
		expect(itemWidth(el)).toBeCloseTo(360, -1);
	});

	it('does not treat two rendered items as solo fluid', async () => {
		el = await fixture<HTMLElement>('<nldd-toolbar size="md" style="width:600px"><nldd-toolbar-item slot="start"><nldd-button text="Een"></nldd-button></nldd-toolbar-item><nldd-toolbar-item slot="end"><nldd-button text="Twee"></nldd-button></nldd-toolbar-item></nldd-toolbar>');
		await waitForUpdate(el);
		await settle(el);
		expect((el as unknown as { _soloFluid: boolean })._soloFluid).toBe(false);
		expect(el.shadowRoot!.querySelector('.toolbar__flexible-spacer')).not.toBeNull();
	});
});

/* ============================================================
   Re-measuring when a control changes width

   What decides the layout is the width a control needs, and that changes for
   reasons no attribute filter catches. A `text` that gets shorter is the one
   that bit: the mutation observer saw it and filed it under "a visible control
   changed, no toolbar work needed", so the freed space stayed reserved and an
   item that had been pushed into the overflow menu stayed there.
   ============================================================ */

function frames(n = 10): Promise<void> {
	return new Promise(resolve => {
		let left = n;
		const tick = () => (--left <= 0 ? resolve() : requestAnimationFrame(tick));
		requestAnimationFrame(tick);
	});
}

describe('nldd-toolbar – re-measures on a width change', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('measures a toolbar with padding no more often than one without', async () => {
		const count = async (style: string) => {
			const proto = customElements.get('nldd-toolbar')!.prototype as { _measureSteps: () => void };
			const measure = vi.spyOn(proto, '_measureSteps');
			el = await fixture(`
				<nldd-toolbar accessible-label="Balk" style="width: 340px; ${style}">
					<nldd-toolbar-item slot="start"><nldd-button text="Bewaar"></nldd-button></nldd-toolbar-item>
				</nldd-toolbar>
			`);
			await waitForUpdate(el);
			await frames(10);
			const calls = measure.mock.calls.length;
			measure.mockRestore();
			cleanup(el);
			return calls;
		};
		const plain = await count('');
		const padded = await count('padding-inline: 24px');
		expect(padded).toBe(plain);
	});

	it('measures again when a control inside an item gets narrower', async () => {
		el = await fixture(`
			<nldd-toolbar accessible-label="Balk" style="width: 340px">
				<nldd-toolbar-item slot="start">
					<nldd-button id="name" text="Een behoorlijk lange naam"></nldd-button>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="start"><nldd-button text="Tweede knop"></nldd-button></nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		await frames(10);

		const toolbar = el as unknown as { _measureSteps: () => void };
		const measure = vi.spyOn(toolbar, '_measureSteps');

		el.querySelector('#name')!.setAttribute('text', 'Kort');
		await frames(14);

		expect(measure).toHaveBeenCalled();
	});

	// A web font that finishes loading changes how wide an item is, and an item
	// the toolbar already moved into the menu has no width to watch. Measured
	// before the font, a tab bar in the toolbar-with-actions pattern took 310px
	// and went into the menu; with the font it is 292px and fits.
	it('measures again once the fonts have loaded, for an item that went into the menu', async () => {
		// From outside the item: a font changes no attribute the item could see.
		const font = document.createElement('style');
		font.textContent = '#wide { width: 400px }';
		document.head.append(font);
		onTestFinished(() => font.remove());
		el = await fixture(`
			<nldd-toolbar accessible-label="Balk" style="width: 300px">
				<nldd-toolbar-item slot="start" priority="1">
					<span id="wide" style="display: inline-block">Weergave</span>
					<nldd-menu-item slot="overflow" text="Weergave"></nldd-menu-item>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="end" priority="2">
					<span style="display: inline-block; width: 40px">Deel</span>
					<nldd-menu-item slot="overflow" text="Deel"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		await frames(10);
		const [wide] = el.querySelectorAll('nldd-toolbar-item');
		expect(wide.hidden).toBe(true);

		// What the font does: the hidden item would be narrow enough now.
		font.textContent = '#wide { width: 120px }';
		await frames(10);
		expect(wide.hidden).toBe(true);

		document.fonts.dispatchEvent(new Event('loadingdone'));
		await frames(10);
		expect(wide.hidden).toBe(false);
	});

	it('settles instead of measuring on and on', async () => {
		el = await fixture(`
			<nldd-toolbar accessible-label="Balk" style="width: 340px">
				<nldd-toolbar-item slot="start">
					<nldd-button id="name2" text="Een behoorlijk lange naam"></nldd-button>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="start"><nldd-button text="Tweede knop"></nldd-button></nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		await frames(10);

		const toolbar = el as unknown as { _measureSteps: () => void };
		const measure = vi.spyOn(toolbar, '_measureSteps');

		el.querySelector('#name2')!.setAttribute('text', 'Kort');
		await frames(20);
		const afterChange = measure.mock.calls.length;

		await frames(20);
		expect(measure.mock.calls.length).toBe(afterChange);
		expect(afterChange).toBeLessThanOrEqual(3);
	});
});

/* ============================================================
   A tab bar in a toolbar

   A tab bar has its own overflow menu. In a toolbar the other items go first,
   by priority; when it is the tab bar's turn, it narrows down to the current
   tab beside its button, and only goes into the toolbar's menu after that.
   ============================================================ */

describe('nldd-toolbar – met een tab-bar', () => {
	let el: HTMLElement;
	let removeTokens: () => void;
	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mount = async (width: number): Promise<HTMLElement> => {
		el = await fixture(`
			<nldd-toolbar accessible-label="Aanvragen" style="width: ${width}px">
				<nldd-toolbar-item slot="start">
					<nldd-tab-bar variant="text" accessible-label="Aanvragen">
						<nldd-tab-bar-item text="Alle aanvragen"></nldd-tab-bar-item>
						<nldd-tab-bar-item current text="In behandeling"></nldd-tab-bar-item>
						<nldd-tab-bar-item text="Afgerond"></nldd-tab-bar-item>
						<nldd-tab-bar-item text="Dossiers"></nldd-tab-bar-item>
					</nldd-tab-bar>
					<nldd-menu-item slot="overflow" text="Aanvragen"></nldd-menu-item>
				</nldd-toolbar-item>
				<nldd-toolbar-item slot="end">
					<nldd-button text="Zoeken"></nldd-button>
					<nldd-menu-item slot="overflow" text="Zoeken"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`);
		await waitForUpdate(el);
		await frames(10);
		return el;
	};

	const state = () => {
		const [tabs, action] = el.querySelectorAll('nldd-toolbar-item');
		const overflowed = [...el.querySelectorAll('nldd-tab-bar-item')].filter(item => item.hasAttribute('data-overflow')).length;
		return { tabs, action, overflowed };
	};

	it('laat alles staan als het past', async () => {
		await mount(900);
		const { tabs, action, overflowed } = state();
		expect(tabs.matches(':state(shrinkable)')).toBe(true);
		expect(tabs.matches(':state(shrunk)')).toBe(false);
		expect(action.hidden).toBe(false);
		expect(overflowed).toBe(0);
	});

	it('zet eerst de andere items in het menu en laat dan de tab-bar krimpen', async () => {
		const toolbar = await mount(900);
		const full = state().tabs.getBoundingClientRect().width;
		toolbar.style.width = `${Math.round(full * 0.75)}px`;
		await frames(10);
		const { tabs, action, overflowed } = state();
		expect(action.hidden).toBe(true);
		expect(tabs.hidden).toBe(false);
		expect(tabs.matches(':state(shrunk)')).toBe(true);
		expect(overflowed).toBeGreaterThan(0);
		expect(el.querySelector('nldd-tab-bar-item[current]')!.hasAttribute('data-overflow')).toBe(false);
	});

	it('zet de tab-bar pas in het menu als zelfs de huidige tab niet past', async () => {
		await mount(120);
		const { tabs, action } = state();
		expect(action.hidden).toBe(true);
		expect(tabs.hidden).toBe(true);
	});

	// A count that arrives later makes a tab longer. The item shrinks along in
	// its row, so its own size does not change and only the text can tell.
	it('meet opnieuw als de tekst van een tab langer wordt', async () => {
		await mount(900);
		const before = state().tabs.getBoundingClientRect().width;
		el.querySelector('nldd-tab-bar-item')!.setAttribute('text', 'Alle aanvragen (10) en nog wat meer');
		await frames(14);
		const { tabs, overflowed } = state();
		expect(tabs.getBoundingClientRect().width).toBeGreaterThan(before + 40);
		expect(overflowed).toBe(0);
	});

	// #525
	it('meet opnieuw als een tab een badge krijgt en als die langer wordt', async () => {
		await mount(900);
		const width = () => state().tabs.getBoundingClientRect().width;
		const before = width();
		el.querySelector('nldd-tab-bar-item')!.insertAdjacentHTML('beforeend', '<nldd-badge slot="badge" number="1"></nldd-badge>');
		await frames(14);
		const withBadge = width();
		expect(withBadge).toBeGreaterThan(before + 15);
		el.querySelector('nldd-badge')!.setAttribute('number', '150');
		await frames(14);
		expect(width()).toBeGreaterThan(withBadge + 5);
		expect(state().overflowed).toBe(0);
	});

	it('measures again when a tab gets shorter while the tab bar is in the menu', async () => {
		await mount(160);
		expect(state().tabs.hidden).toBe(true);
		el.querySelectorAll('nldd-tab-bar-item').forEach(item => item.setAttribute('text', 'A'));
		await frames(14);
		expect(state().tabs.hidden).toBe(false);
	});

	// An ordinary control does not narrow along: its own width tells. Hidden it
	// has none, so the item says that something in it changed.
	it.each([
		['text', (button: Element) => button.setAttribute('text', 'Zoeken')],
		['icon', (button: Element) => button.removeAttribute('start-icon')],
	])('shows a button again when a shorter %s makes it fit', async (what, shorten) => {
		const toolbar = await mount(900);
		const { action } = state();
		const button = action.querySelector('nldd-button')!;
		if (what === 'icon') button.setAttribute('start-icon', 'search');
		else button.setAttribute('text', 'Zoeken in alle aanvragen');
		await frames(14);
		const room = [...el.querySelectorAll('nldd-toolbar-item')].reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
		// Just too narrow for both.
		for (let width = Math.ceil(room) + 40; !action.hidden; width -= 4) {
			toolbar.style.width = `${width}px`;
			await frames(3);
		}
		shorten(button);
		await frames(14);
		expect(action.hidden).toBe(false);
	});

	it('shows an element of the app again when its text gets shorter', async () => {
		const toolbar = await mount(900);
		const { action } = state();
		const own = document.createElement('span');
		own.textContent = 'Zoeken in alle aanvragen en dossiers';
		action.querySelector('nldd-button')!.replaceWith(own);
		await frames(14);
		toolbar.style.width = `${state().tabs.getBoundingClientRect().width + 120}px`;
		await frames(14);
		expect(action.hidden).toBe(true);
		own.firstChild!.nodeValue = 'Zoek';
		await frames(14);
		expect(action.hidden).toBe(false);
	});

	it('measures once for a change in a hidden item, and not for its menu item', async () => {
		const toolbar = await mount(120) as HTMLElement & { _measureSteps: () => unknown };
		const { tabs, action } = state();
		expect([tabs.hidden, action.hidden]).toEqual([true, true]);
		const measure = vi.spyOn(toolbar, '_measureSteps');
		action.querySelector('nldd-menu-item')!.setAttribute('text', 'Zoek');
		await frames(14);
		expect(measure).not.toHaveBeenCalled();
		action.querySelector('nldd-button')!.setAttribute('text', 'Zoeken in alles');
		tabs.querySelector('nldd-tab-bar-item')!.setAttribute('text', 'Alle aanvragen en dossiers');
		await frames(14);
		const calls = measure.mock.calls.length;
		expect(calls).toBeGreaterThan(0);
		expect(calls).toBeLessThanOrEqual(2);
		await frames(14);
		expect(measure).toHaveBeenCalledTimes(calls);
	});

	it('haalt alles terug als er weer ruimte is', async () => {
		const toolbar = await mount(120);
		toolbar.style.width = '900px';
		await frames(10);
		const { tabs, action, overflowed } = state();
		expect(tabs.hidden).toBe(false);
		expect(tabs.matches(':state(shrunk)')).toBe(false);
		expect(action.hidden).toBe(false);
		expect(overflowed).toBe(0);
	});
});

describe('nldd-toolbar – moved in the DOM', () => {
	let removeTokens: () => void;
	let wrap: HTMLDivElement;

	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());
	afterEach(() => { if (wrap) cleanup(wrap); });

	const frames = (n = 3) => new Promise<void>(r => {
		const step = (k: number) => (k ? requestAnimationFrame(() => step(k - 1)) : r());
		step(n);
	});

	it('still follows its width after it is taken out and put back', async () => {
		const items = Array.from({ length: 6 }, (_, i) => `
			<nldd-toolbar-item slot="end">
				<nldd-button text="Actie ${i}"></nldd-button>
				<nldd-menu-item slot="overflow" text="Actie ${i}"></nldd-menu-item>
			</nldd-toolbar-item>`).join('');
		wrap = await fixture<HTMLDivElement>(`<div style="width:240px"><nldd-toolbar>${items}</nldd-toolbar></div>`);
		const toolbar = wrap.querySelector('nldd-toolbar')!;
		const hidden = () => [...toolbar.querySelectorAll('nldd-toolbar-item')].filter(item => item.hidden).length;
		await new Promise(r => setTimeout(r, 50));
		await waitForUpdate(toolbar);
		await frames();
		expect(hidden()).toBeGreaterThan(0);

		toolbar.remove();
		wrap.appendChild(toolbar);
		await new Promise(r => setTimeout(r, 50));
		await waitForUpdate(toolbar);
		wrap.style.width = '1200px';
		await new Promise(r => setTimeout(r, 100));
		await frames(5);
		expect(hidden()).toBe(0);
	});
});

/* ============================================================
   While the page loads

   The mutation observer calls back per item the parser adds. The toolbar
   builds its children once after the parse, and toolbars measure together.
   ============================================================ */

describe('nldd-toolbar – while the page loads', () => {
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

	const item = (text: string) => {
		const host = document.createElement('nldd-toolbar-item');
		host.setAttribute('slot', 'start');
		host.innerHTML = `<nldd-button text="${text}"></nldd-button><nldd-menu-item slot="overflow" text="${text}"></nldd-menu-item>`;
		return host;
	};

	it('builds its children once after the parse, not per item', async () => {
		el = await fixture('<nldd-toolbar accessible-label="Balk" style="width: 600px"></nldd-toolbar>');
		await waitForUpdate(el);
		await new Promise(resolve => setTimeout(resolve, 10));
		const build = vi.spyOn(el as unknown as { _buildChildren: () => void }, '_buildChildren');
		finishLoading = pretendLoading();
		for (const text of ['Vet', 'Cursief', 'Onderstrepen']) {
			el.append(item(text));
			// Microtasks only, as between two elements of a parse: no frame.
			for (let i = 0; i < 3; i++) await Promise.resolve();
		}
		expect(build).not.toHaveBeenCalled();
		finishLoading();
		finishLoading = null;
		expect(build).toHaveBeenCalledTimes(1);
		expect((el as unknown as { _startChildren: unknown[] })._startChildren).toHaveLength(3);
	});

	it('measures toolbars in one pass, every read before any write', async () => {
		el = await fixture(`
			<div>
				<nldd-toolbar accessible-label="Een" style="width: 300px">
					<nldd-toolbar-item slot="start"><nldd-button text="Opslaan"></nldd-button><nldd-menu-item slot="overflow" text="Opslaan"></nldd-menu-item></nldd-toolbar-item>
				</nldd-toolbar>
				<nldd-toolbar accessible-label="Twee" style="width: 300px">
					<nldd-toolbar-item slot="start"><nldd-button text="Opslaan"></nldd-button><nldd-menu-item slot="overflow" text="Opslaan"></nldd-menu-item></nldd-toolbar-item>
				</nldd-toolbar>
			</div>
		`);
		const toolbars = [...el.querySelectorAll('nldd-toolbar')] as HTMLElement[];
		await Promise.all(toolbars.map(toolbar => waitForUpdate(toolbar)));
		await new Promise(resolve => setTimeout(resolve, 20));
		const order: string[] = [];
		toolbars.forEach((toolbar, i) => {
			const read = toolbar.getBoundingClientRect.bind(toolbar);
			toolbar.getBoundingClientRect = () => { order.push(`read ${i}`); return read(); };
			const style = toolbar.style;
			const set = style.setProperty.bind(style);
			style.setProperty = (name: string, value: string | null, priority?: string) => {
				if (name === '--_toolbar-width') order.push(`write ${i}`);
				set(name, value, priority);
			};
		});
		document.fonts.dispatchEvent(new Event('loadingdone'));
		expect(order.slice(0, 4)).toEqual(['read 0', 'read 1', 'write 0', 'write 1']);
	});
});

describe('nldd-toolbar – gap', () => {
	let el: HTMLElement;
	let removeTokens: () => void;
	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());
	afterEach(() => cleanup(el));

	const gap = (toolbar: HTMLElement) => getComputedStyle(toolbar.shadowRoot!.querySelector('.toolbar__items')!).gap;

	it('puts 8px between its controls, and 4px at size sm', async () => {
		el = await fixture('<nldd-toolbar></nldd-toolbar>');
		await waitForUpdate(el);
		expect(gap(el)).toBe('8px');
		el.setAttribute('size', 'sm');
		await waitForUpdate(el);
		expect(gap(el)).toBe('4px');
	});

	it('gives a title its full width again when an item comes in beside it', async () => {
		el = await fixture(`
			<div style="width: 1000px">
				<nldd-toolbar>
					<nldd-toolbar-item slot="start" style="display: none"><button style="width: 44px">Terug</button></nldd-toolbar-item>
					<nldd-toolbar-title slot="start" text="NLDD Designsysteem" min-width="0" max-width="400px"></nldd-toolbar-title>
					<nldd-toolbar-item slot="center"><button style="width: 480px">Zoeken</button></nldd-toolbar-item>
					<nldd-toolbar-item slot="end"><button style="width: 120px">Thema</button></nldd-toolbar-item>
				</nldd-toolbar>
			</div>
		`);
		await waitForUpdate(el);
		const title = el.querySelector('nldd-toolbar-title')!.shadowRoot!.querySelector('.toolbar__title')!;
		const text = document.createRange();
		text.selectNodeContents(title);
		el.querySelector<HTMLElement>('nldd-toolbar-item[slot="start"]')!.style.display = '';
		el.style.width = '1200px';
		await new Promise(resolve => setTimeout(resolve, 200));
		expect(title.getBoundingClientRect().width).toBeCloseTo(text.getBoundingClientRect().width, 2);
	});
});
