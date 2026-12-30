import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent, page } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './collection.js';
import '../card/card.js';

describe('nldd-collection', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-collection></nldd-collection>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('defaults to grid layout', async () => {
		el = await fixture('<nldd-collection></nldd-collection>');
		await waitForUpdate(el);
		// The default (grid) is kept out of the DOM; the property is the source of truth.
		expect((el as unknown as { layout: string }).layout).toBe('grid');
		expect(el.hasAttribute('layout')).toBe(false);
	});

	it('renders load-more button when show-load-more is set on grid layout', async () => {
		el = await fixture(`
			<nldd-collection layout="grid" show-load-more max-items="2">
				<div>Item 1</div>
				<div>Item 2</div>
				<div>Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-button')).not.toBeNull();
	});

	it('reads gap as a step of the spacing scale', async () => {
		el = await fixture('<nldd-collection gap="16"><div>Item</div></nldd-collection>');
		await waitForUpdate(el);

		// The token, not the number. Writing "16" through was the old bug: not a
		// length, so the declaration fell away and the gap became zero in silence.
		// A plain gap fills all three breakpoints, which is what the styles read.
		expect(el.style.getPropertyValue('--_collection-sm-gap')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_collection-md-gap')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_collection-lg-gap')).toBe('var(--primitives-space-16)');
	});

	it('lets a breakpoint gap override the plain one', async () => {
		el = await fixture(
			'<nldd-collection gap="8" lg-gap="32"><div>Item</div></nldd-collection>',
		);
		await waitForUpdate(el);

		expect(el.style.getPropertyValue('--_collection-sm-gap')).toBe('var(--primitives-space-8)');
		expect(el.style.getPropertyValue('--_collection-md-gap')).toBe('var(--primitives-space-8)');
		expect(el.style.getPropertyValue('--_collection-lg-gap')).toBe('var(--primitives-space-32)');
	});

	// The breakpoint blocks swap --_collection-gap between the three, so writing a plain gap
	// to --_collection-gap itself would beat them from the style attribute and the 32 below
	// would never reach the screen.
	it('renders the breakpoint gap beside a plain one, per container width', async () => {
		const wrapper = (width: string) =>
			`<div style="container-type: inline-size; container-name: layout-container; width: ${width};`
			+ ' --primitives-space-8: 8px; --primitives-space-32: 32px;">'
			+ '<nldd-collection gap="8" md-gap="32"><div>Item</div></nldd-collection></div>';

		el = await fixture(wrapper('800px'));
		let collection = el.querySelector('nldd-collection')!;
		await waitForUpdate(collection);
		let items = collection.shadowRoot!.querySelector('.collection__items')!;
		expect(getComputedStyle(items).gap).toBe('32px');

		cleanup(el);
		el = await fixture(wrapper('320px'));
		collection = el.querySelector('nldd-collection')!;
		await waitForUpdate(collection);
		items = collection.shadowRoot!.querySelector('.collection__items')!;
		expect(getComputedStyle(items).gap).toBe('8px');
	});

	it('refuses anything that is not a step rather than collapsing', async () => {
		// A number off the scale: var(--primitives-space-23) does not exist, so
		// writing it would be the silent zero this is here to stop.
		el = await fixture('<nldd-collection gap="23"><div>Item</div></nldd-collection>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_collection-sm-gap')).toBe('');

		// And a length, which is a value beside the scale rather than on it.
		cleanup(el);
		el = await fixture('<nldd-collection gap="23px"><div>Item</div></nldd-collection>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_collection-sm-gap')).toBe('');
	});

	it('lays lanes out in columns of the item width', async () => {
		el = await fixture(`
			<nldd-collection layout="lanes" item-min-width="200px" style="width: 640px;">
				<div>Item 1</div>
				<div>Item 2</div>
				<div>Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		const items = el.shadowRoot!.querySelector('.collection__items')!;
		const columns = getComputedStyle(items).gridTemplateColumns.split(' ');

		expect(columns.length).toBe(3);
	});

	it('lets item-max-width="100%" fill the container, as before the default', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" item-max-width="100%" style="width: 1000px;">
				<div>Item</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);

		expect(el.querySelector('div')!.getBoundingClientRect().width).toBe(1000);
	});

	it('never lets item-max-width take an item below item-min-width', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" item-min-width="320px" item-max-width="200px" style="width: 1000px;">
				<div>Item</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);

		expect(el.querySelector('div')!.getBoundingClientRect().width).toBe(320);
	});

	it('reflects item-max-width and writes it to the custom property, and clearing it gives it back', async () => {
		el = await fixture('<nldd-collection><div>Item</div></nldd-collection>');
		const collection = el as HTMLElement & { itemMaxWidth?: string };
		collection.itemMaxWidth = '400px';
		await waitForUpdate(el);
		expect(el.getAttribute('item-max-width')).toBe('400px');
		expect(el.style.getPropertyValue('--_collection-item-max-width')).toBe('400px');

		collection.itemMaxWidth = undefined;
		await waitForUpdate(el);
		expect(el.hasAttribute('item-max-width')).toBe(false);
		expect(el.style.getPropertyValue('--_collection-item-max-width')).toBe('');
	});

	it('stops a lone horizontal-scroll item at item-max-width, at the start', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" item-min-width="320px" item-max-width="400px" style="width: 1000px;">
				<div>Item</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		const items = el.shadowRoot!.querySelector('.collection__items') as HTMLElement;
		const item = el.querySelector('div')!;

		expect(item.getBoundingClientRect().width).toBe(400);
		expect(item.getBoundingClientRect().left - items.getBoundingClientRect().left).toBe(parseFloat(getComputedStyle(items).paddingLeft));
		expect(el.hasAttribute('scrollable')).toBe(false);
	});

	it('stops a lone horizontal-scroll item at 480px without item-max-width', async () => {
		const removeTokens = loadTokens();
		try {
			el = await fixture(`
				<nldd-collection layout="horizontal-scroll" style="width: 1000px;">
					<div>Item</div>
				</nldd-collection>
			`);
			await waitForUpdate(el);

			expect(el.querySelector('div')!.getBoundingClientRect().width).toBe(480);
		} finally {
			removeTokens();
		}
	});

	it('lets the default item-max-width grow with a wider item-min-width', async () => {
		const removeTokens = loadTokens();
		try {
			el = await fixture(`
				<nldd-collection layout="horizontal-scroll" item-min-width="600px" style="width: 1000px;">
					<div>Item</div>
				</nldd-collection>
			`);
			await waitForUpdate(el);

			expect(el.querySelector('div')!.getBoundingClientRect().width).toBe(600);
		} finally {
			removeTokens();
		}
	});

	it('never lets item-max-width make an item wider than the container', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" item-min-width="320px" item-max-width="400px" style="width: 300px;">
				<div>Item</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);

		expect(el.querySelector('div')!.getBoundingClientRect().width).toBe(300);
	});

	it('still scrolls once the items overflow with item-max-width set', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" item-min-width="320px" item-max-width="400px" style="width: 600px;">
				${'<div>Item</div>'.repeat(6)}
			</nldd-collection>
		`);
		await waitForUpdate(el);

		expect(el.hasAttribute('scrollable')).toBe(true);
		expect(el.shadowRoot!.querySelectorAll('nldd-icon-button').length).toBe(2);
	});

	it('ignores item-max-width in grid and lanes', async () => {
		for (const layout of ['grid', 'lanes']) {
			el = await fixture(`
				<nldd-collection layout="${layout}" item-min-width="200px" item-max-width="300px" gap="0" style="width: 1000px;">
					<div>Item</div>
				</nldd-collection>
			`);
			await waitForUpdate(el);
			const items = el.shadowRoot!.querySelector('.collection__items')!;
			const columns = getComputedStyle(items).gridTemplateColumns.split(' ');

			expect(columns).toEqual(['200px', '200px', '200px', '200px', '200px']);
			cleanup(el);
		}
		el = undefined as unknown as HTMLElement;
	});

	it('keeps the load-more button on lanes', async () => {
		// Where grid keeps it and horizontal-scroll does not: lanes pages like a
		// grid, which is also why its fallback is one.
		el = await fixture(`
			<nldd-collection layout="lanes" show-load-more max-items="2">
				<div>Item 1</div>
				<div>Item 2</div>
				<div>Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);

		expect(el.shadowRoot!.querySelector('nldd-button')).not.toBeNull();
	});

	it('does not render load-more button on horizontal-scroll layout', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" show-load-more>
				<div>Item 1</div>
				<div>Item 2</div>
				<div>Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-button')).toBeNull();
	});

	it('renders scroll navigation when horizontal content overflows', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" style="width: 200px;">
				<div style="width: 300px; flex-shrink: 0;">Item 1</div>
				<div style="width: 300px; flex-shrink: 0;">Item 2</div>
				<div style="width: 300px; flex-shrink: 0;">Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		expect(el.shadowRoot!.querySelectorAll('nldd-icon-button').length).toBe(2);
		expect(el.hasAttribute('scrollable')).toBe(true);
	});

	it('hides the scroll navigation when horizontal content fits', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" style="width: 1000px;">
				<div style="width: 100px;">Item 1</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		expect(el.shadowRoot!.querySelectorAll('nldd-icon-button').length).toBe(0);
		expect(el.shadowRoot!.querySelector('.collection__footer')!.hasAttribute('hidden')).toBe(true);
		expect(el.hasAttribute('scrollable')).toBe(false);
	});

	it('does not render a footer element, so Safari exposes no contentinfo landmark', async () => {
		el = await fixture(`<nldd-collection><div>Item 1</div></nldd-collection>`);
		expect(el.shadowRoot!.querySelector('footer')).toBeNull();
		expect(el.shadowRoot!.querySelector('.collection__footer')!.tagName).toBe('DIV');
	});

	it('updates overflow state when items are added at runtime (no resize needed)', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" style="width: 200px;">
				<div style="width: 100px; flex-shrink: 0;">Item 1</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		expect(el.hasAttribute('scrollable')).toBe(false);
		for (let i = 0; i < 3; i++) {
			const item = document.createElement('div');
			item.style.cssText = 'width: 300px; flex-shrink: 0;';
			item.textContent = 'Extra';
			el.appendChild(item);
		}
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		expect(el.hasAttribute('scrollable')).toBe(true);
		expect(el.shadowRoot!.querySelectorAll('nldd-icon-button').length).toBe(2);
	});

	it('fires load-more event when button is clicked', async () => {
		el = await fixture(`
			<nldd-collection layout="grid" show-load-more max-items="2">
				<div>Item 1</div>
				<div>Item 2</div>
				<div>Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for slotchange to trigger re-render
		let fired = false;
		el.addEventListener('load-more', () => { fired = true; });
		el.shadowRoot!.querySelector('nldd-button')!.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
		expect(fired).toBe(true);
	});

	it('horizontal-scroll items get tabindex=0 when content overflows', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" style="width: 200px;">
				<div style="width: 300px; flex-shrink: 0;">Item 1</div>
				<div style="width: 300px; flex-shrink: 0;">Item 2</div>
				<div style="width: 300px; flex-shrink: 0;">Item 3</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		const itemsEl = el.shadowRoot!.querySelector<HTMLElement>('.collection__items')!;
		expect(itemsEl.getAttribute('tabindex')).toBe('0');
		expect(itemsEl.getAttribute('aria-label')).toBe('Collectie');
	});

	it('horizontal-scroll items skip tabindex when content fits', async () => {
		el = await fixture(`
			<nldd-collection layout="horizontal-scroll" style="width: 1000px;">
				<div style="width: 100px;">Item 1</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		await waitForUpdate(el); // wait for ResizeObserver/scroll-listener to settle
		const itemsEl = el.shadowRoot!.querySelector<HTMLElement>('.collection__items')!;
		expect(itemsEl.hasAttribute('tabindex')).toBe(false);
	});

	it('grid layout never gets tabindex regardless of overflow', async () => {
		el = await fixture(`
			<nldd-collection layout="grid">
				<div>Item 1</div>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		const itemsEl = el.shadowRoot!.querySelector<HTMLElement>('.collection__items')!;
		expect(itemsEl.hasAttribute('tabindex')).toBe(false);
	});

	it('the gap attribute fills every breakpoint, and clearing it gives them back', async () => {
		el = await fixture('<nldd-collection gap="8"><div>Item 1</div></nldd-collection>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_collection-md-gap')).toBe('var(--primitives-space-8)');
		// Clearing it restores the responsive default (no inline override).
		(el as HTMLElement & { gap?: string }).gap = '';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_collection-md-gap')).toBe('');
	});

	// The arrows used to step by a fixed item + gap. From the end of the strip,
	// which is not a whole number of items, that remainder never went away and
	// every item stayed clipped. They snap to item edges now.
	const scrollFixture = `
		<div style="width: 300px;">
			<nldd-collection layout="horizontal-scroll" item-min-width="200px" style="--_collection-gap: 24px;">
				<div style="width: 200px; height: 40px;"></div>
				<div style="width: 200px; height: 40px;"></div>
				<div style="width: 200px; height: 40px;"></div>
			</nldd-collection>
		</div>
	`;

	// Item start positions in scroll coordinates, the same thing _scrollBy aims at.
	function itemStarts(collection: HTMLElement): number[] {
		const items = collection.shadowRoot!.querySelector('.collection__items') as HTMLElement;
		const slot = items.querySelector('slot') as HTMLSlotElement;
		const left = items.getBoundingClientRect().left;
		return slot.assignedElements().map(item =>
			Math.round(item.getBoundingClientRect().left - left + items.scrollLeft),
		);
	}

	it('springt met de pijl naar de volgende itemgrens', async () => {
		el = await fixture(scrollFixture);
		const collection = el.querySelector('nldd-collection') as HTMLElement;
		await waitForUpdate(collection);
		const items = collection.shadowRoot!.querySelector('.collection__items') as HTMLElement;
		expect(items.scrollWidth).toBeGreaterThan(items.clientWidth);
		const starts = itemStarts(collection);
		let target: number | undefined;
		items.scrollTo = ((options: ScrollToOptions) => { target = options.left; }) as typeof items.scrollTo;
		(collection as unknown as { _scrollBy(d: 1 | -1): void })._scrollBy(1);
		expect(target).toBe(starts[1]);
	});

	it('landt terug op een itemgrens vanaf een positie die daar niet op ligt', async () => {
		el = await fixture(scrollFixture);
		const collection = el.querySelector('nldd-collection') as HTMLElement;
		await waitForUpdate(collection);
		const items = collection.shadowRoot!.querySelector('.collection__items') as HTMLElement;
		const starts = itemStarts(collection);
		// Halfway through the second item, as after a scroll that stopped at the
		// end. Smooth scrolling would animate the assignment and mandatory snapping
		// would pull it straight back to a boundary, so both are off here: this is
		// exactly the position a browser (Safari) does end up in after a
		// programmatic scroll.
		items.style.scrollBehavior = 'auto';
		items.style.scrollSnapType = 'none';
		items.scrollLeft = starts[1] + 30;
		expect(items.scrollLeft).toBeGreaterThan(starts[1]);
		let target: number | undefined;
		items.scrollTo = ((options: ScrollToOptions) => { target = options.left; }) as typeof items.scrollTo;
		(collection as unknown as { _scrollBy(d: 1 | -1): void })._scrollBy(-1);
		expect(target).toBe(starts[1]);
	});

	// A disabled button cannot hold focus: the browser drops it to the body and
	// the next Tab starts back at the top of the page.
	it('verlegt de focus naar de andere pijl als de gefocuste pijl uitvalt', async () => {
		el = await fixture(scrollFixture);
		const collection = el.querySelector('nldd-collection') as HTMLElement;
		await waitForUpdate(collection);
		const items = collection.shadowRoot!.querySelector('.collection__items') as HTMLElement;
		const [previous, next] = collection.shadowRoot!.querySelectorAll<HTMLElement>('nldd-icon-button');

		next.focus();
		expect(collection.shadowRoot!.activeElement).toBe(next);

		// Scrolling to the end disables the next button.
		items.style.scrollBehavior = 'auto';
		items.scrollLeft = items.scrollWidth;
		items.dispatchEvent(new Event('scroll'));
		await waitForUpdate(collection);
		await (collection as unknown as { updateComplete: Promise<unknown> }).updateComplete;

		expect((next as HTMLElement & { disabled: boolean }).disabled).toBe(true);
		expect(collection.shadowRoot!.activeElement).toBe(previous);
	});

	it.each([1100, 1180])('scrolls a whole item into view when something in it takes focus, at %ipx', async (width) => {
		await page.viewport(width, 700);
		el = await fixture(`<div style="padding: 0 24px"><nldd-collection layout="horizontal-scroll" item-min-width="280px">${
			Array.from({ length: 8 }, (_, i) => `<div style="height: 80px"><a href="#">Kaart ${i + 1}</a></div>`).join('')
		}</nldd-collection></div>`);
		const collection = el.querySelector('nldd-collection') as HTMLElement & { updateComplete: Promise<unknown> };
		await collection.updateComplete;
		const scroller = collection.shadowRoot!.querySelector<HTMLElement>('.collection__items')!;
		const links = Array.from(el.querySelectorAll('a'));
		links[0].focus();
		const clipped: number[] = [];
		for (let i = 1; i < links.length; i++) {
			await userEvent.keyboard('{Tab}');
			await new Promise((resolve) => setTimeout(resolve, 400));
			const card = links[i].parentElement!.getBoundingClientRect();
			const view = scroller.getBoundingClientRect();
			if (card.left < view.left - 1 || card.right > view.right + 1) clipped.push(i + 1);
		}
		expect(clipped).toEqual([]);
	});

	it('is a list of its items, and leaves an item with a role of its own alone', async () => {
		el = await fixture(`
			<nldd-collection>
				<nldd-card></nldd-card>
				<div>Kaart</div>
				<article>Artikel</article>
			</nldd-collection>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.collection__items')!.getAttribute('role')).toBe('list');
		const roles = [...el.children].map((child) => child.getAttribute('role'));
		expect(roles).toEqual(['listitem', 'listitem', null]);
	});
});

describe('nldd-collection while the page is parsed', () => {
	let frame: HTMLIFrameElement | null = null;

	afterEach(() => {
		frame?.remove();
		frame = null;
	});

	it('walks the items once after the parse, not once per item', async () => {
		// Rendered in this document first: its styles cannot be adopted in another.
		const collection = document.createElement('nldd-collection');
		document.body.append(collection);
		await collection.updateComplete;
		frame = document.createElement('iframe');
		document.body.append(frame);
		const doc = frame.contentDocument!;
		doc.open();
		doc.write('<body>');
		doc.body.append(collection);
		for (let i = 0; i < 3; i++) {
			collection.append(doc.createElement('div'));
			// The parser runs the microtasks after each element.
			for (let tick = 0; tick < 3; tick++) await Promise.resolve();
		}

		expect(doc.readyState).toBe('loading');
		expect(collection.querySelectorAll('[role="listitem"]').length).toBe(0);
		doc.close();
		expect(collection.querySelectorAll('[role="listitem"]').length).toBe(3);
	});
});

describe('nldd-collection max-items', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const collection = async (attributes: string, count = 5) => {
		el = await fixture(`<nldd-collection ${attributes}>${'<div>Item</div>'.repeat(count)}</nldd-collection>`);
		await waitForUpdate(el);
	};
	const shown = () => [...el.children].filter((item) => !(item as HTMLElement).hidden).length;
	const button = () => el.shadowRoot!.querySelector<HTMLElement>('nldd-button');

	it('shows every item without a button to reach the rest (#596)', async () => {
		await collection('max-items="3"');
		expect(shown()).toBe(5);
		await collection('', 30);
		expect(shown()).toBe(30);
	});

	it('follows a new max-items (#596)', async () => {
		await collection('show-load-more max-items="3"');
		expect(shown()).toBe(3);
		el.setAttribute('max-items', '4');
		await waitForUpdate(el);
		expect(shown()).toBe(4);
		el.setAttribute('max-items', '10');
		await waitForUpdate(el);
		expect(shown()).toBe(5);
		expect(button()).toBeNull();
		el.setAttribute('max-items', '2');
		await waitForUpdate(el);
		expect(shown()).toBe(2);
		expect(button()).not.toBeNull();
	});

	it('keeps what the button already added when max-items changes', async () => {
		await collection('show-load-more max-items="2"', 10);
		button()!.click();
		await waitForUpdate(el);
		expect(shown()).toBe(4);
		for (const [maxItems, expected] of [['3', 4], ['1', 4], ['6', 6], ['2', 4]] as const) {
			el.setAttribute('max-items', maxItems);
			await waitForUpdate(el);
			expect(shown(), maxItems).toBe(expected);
		}
	});

	it('keeps every item in view when max-items drops after the last page came short', async () => {
		await collection('show-load-more max-items="10"', 25);
		button()!.click();
		await waitForUpdate(el);
		button()!.click();
		await waitForUpdate(el);
		expect(shown()).toBe(25);
		el.setAttribute('max-items', '5');
		await waitForUpdate(el);
		expect(shown()).toBe(25);
		expect(button()).toBeNull();
	});

	it('takes a max-items that is not above 0 as the default', async () => {
		for (const maxItems of ['0', '-3', 'many']) {
			await collection(`show-load-more max-items="${maxItems}"`, 30);
			expect(shown(), maxItems).toBe(24);
			cleanup(el);
		}
	});

	it('counts an item the app hid', async () => {
		el = await fixture('<nldd-collection show-load-more max-items="3"><div hidden></div><div></div><div></div><div></div></nldd-collection>');
		await waitForUpdate(el);
		expect(shown()).toBe(2);
	});

	it('falls back to 24 when max-items is cleared', async () => {
		await collection('show-load-more max-items="2"', 30);
		el.removeAttribute('max-items');
		await waitForUpdate(el);
		expect(shown()).toBe(24);
	});

	it('hides and shows the rest as show-load-more and the layout change', async () => {
		await collection('max-items="3"');
		el.toggleAttribute('show-load-more', true);
		await waitForUpdate(el);
		expect(shown()).toBe(3);
		el.setAttribute('layout', 'horizontal-scroll');
		await waitForUpdate(el);
		expect(shown()).toBe(5);
		el.setAttribute('layout', 'stack');
		await waitForUpdate(el);
		expect(shown()).toBe(3);
		el.toggleAttribute('show-load-more', false);
		await waitForUpdate(el);
		expect(shown()).toBe(5);
	});

	it('leaves an item the app hid alone', async () => {
		await collection('');
		(el.children[1] as HTMLElement).hidden = true;
		el.append(document.createElement('div'));
		await waitForUpdate(el);
		expect(shown()).toBe(5);
	});
});

describe('nldd-collection lazy-load', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const lazy = async (height: number, attributes = 'show-load-more lazy-load') => {
		el = await fixture(`
			<div style="height: 300px; overflow: auto">
				<nldd-collection layout="stack" gap="0" max-items="4" ${attributes}>
					${`<div style="height: ${height}px">Item</div>`.repeat(12)}
				</nldd-collection>
			</div>
		`);
		await waitForUpdate(el);
		return el.querySelector('nldd-collection') as HTMLElement;
	};
	const shown = (collection: Element) => [...collection.children].filter((item) => !(item as HTMLElement).hidden).length;
	const settle = () => new Promise((resolve) => setTimeout(resolve, 150));

	it('loads the next items once the button scrolls into view', async () => {
		const collection = await lazy(200);
		let loads = 0;
		collection.addEventListener('load-more', () => { loads++; });
		await settle();
		expect(shown(collection)).toBe(4);
		el.scrollTop = el.scrollHeight;
		await vi.waitFor(() => expect(shown(collection)).toBe(8));
		await settle();
		expect(loads).toBe(1);
		el.scrollTop = el.scrollHeight;
		await vi.waitFor(() => expect(shown(collection)).toBe(12));
		expect(collection.shadowRoot!.querySelector('nldd-button')).toBeNull();
	});

	it('goes on while the button stays in view', async () => {
		const collection = await lazy(5);
		await vi.waitFor(() => expect(shown(collection)).toBe(12));
	});

	it('stops at the last item with max-items="0"', async () => {
		el = await fixture(`<nldd-collection show-load-more lazy-load max-items="0">${'<div>Item</div>'.repeat(30)}</nldd-collection>`);
		let loads = 0;
		el.addEventListener('load-more', () => { loads++; });
		await vi.waitFor(() => expect(shown(el)).toBe(30));
		await settle();
		expect(loads).toBeLessThanOrEqual(1);
	});

	it('waits for a click without lazy-load, also when it is turned off again', async () => {
		const collection = await lazy(5, 'show-load-more');
		await settle();
		expect(shown(collection)).toBe(4);
		const other = await lazy(200);
		other.removeAttribute('lazy-load');
		await waitForUpdate(other);
		el.scrollTop = el.scrollHeight;
		await settle();
		expect(shown(other)).toBe(4);
	});

	it('goes on after a move in the document, with what it had loaded', async () => {
		const collection = await lazy(200);
		el.scrollTop = el.scrollHeight;
		await vi.waitFor(() => expect(shown(collection)).toBe(8));
		el.scrollTop = 0;
		el.append(collection);
		await settle();
		expect(shown(collection)).toBe(8);
		el.scrollTop = el.scrollHeight;
		await vi.waitFor(() => expect(shown(collection)).toBe(12));
	});
});

describe('nldd-collection paging while the page is parsed', () => {
	let frame: HTMLIFrameElement | null = null;

	afterEach(() => {
		frame?.remove();
		frame = null;
	});

	it('hides the items past the page as they come, before the parse is done', async () => {
		const collection = document.createElement('nldd-collection');
		collection.setAttribute('max-items', '2');
		collection.setAttribute('show-load-more', '');
		// No button: created in the document of the iframe, it cannot adopt its styles.
		Object.defineProperty(collection, '_hasMore', { value: false });
		document.body.append(collection);
		await collection.updateComplete;
		frame = document.createElement('iframe');
		document.body.append(frame);
		const doc = frame.contentDocument!;
		doc.open();
		doc.write('<body>');
		doc.body.append(collection);
		const footer = doc.createElement('div');
		footer.slot = 'footer';
		collection.append(footer);
		for (let i = 0; i < 4; i++) {
			const item = doc.createElement('div');
			// The app hides the last one itself.
			item.hidden = i === 3;
			collection.append(item);
			for (let tick = 0; tick < 3; tick++) await Promise.resolve();
		}

		const items = () => [...collection.querySelectorAll(':scope > div:not([slot])')].map((el) => (el as HTMLElement).hidden);
		expect(doc.readyState).toBe('loading');
		expect(items()).toEqual([false, false, true, true]);
		expect(footer.hidden).toBe(false);
		doc.close();
		expect(items()).toEqual([false, false, true, true]);
		collection.maxItems = 10;
		await collection.updateComplete;
		expect(items()).toEqual([false, false, false, true]);
	});
});

describe('nldd-collection and an item it hid', () => {
	let wrapper: HTMLElement;

	afterEach(() => cleanup(wrapper));

	it('shows it again in another collection and in a copy of the page', async () => {
		wrapper = await fixture('<div><nldd-collection show-load-more max-items="1"><div>A</div><div id="b">B</div></nldd-collection><nldd-collection><div>C</div></nldd-collection></div>');
		const [first, second] = wrapper.querySelectorAll('nldd-collection');
		await waitForUpdate(first);
		const item = wrapper.querySelector<HTMLElement>('#b')!;
		expect(item.hidden).toBe(true);
		const copy = item.cloneNode(true) as HTMLElement;
		second.append(item, copy);
		await waitForUpdate(second);
		expect([item.hidden, copy.hidden]).toEqual([false, false]);
	});
});
