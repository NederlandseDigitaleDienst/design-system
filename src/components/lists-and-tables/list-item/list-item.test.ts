import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, deepActiveElement, installUniversalReset, nextFrames } from '../../../test-utils.js';
import { _resetInputModalityForTesting, getInputModality } from '../../../utilities/input-modality.js';
import './list-item.js';
import type { NLDDListItem } from './list-item.js';
import '../list/list.js';
import '../cells/text-cell/text-cell.js';
import '../cells/spacer-cell/spacer-cell.js';
import '../list-item-segment/list-item-segment.js';
import '../cells/icon-cell/icon-cell.js';
import '../cells/cell/cell.js';
import '../../content/avatar/avatar.js';
import '../../content/tag/tag.js';
import '../../inputs/radio-button/radio-button.js';
import '../../inputs/checkbox/checkbox.js';
import { loadTokens } from '../../../test-tokens.js';

describe('nldd-list-item', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-list-item></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('defaults to md size', async () => {
		el = await fixture('<nldd-list-item></nldd-list-item>');
		await waitForUpdate(el);
		expect((el as unknown as { size: string }).size).toBe('md');
		expect(el.hasAttribute('size')).toBe(false);
	});

	it('reflects selected attribute', async () => {
		el = await fixture('<nldd-list-item selected></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.hasAttribute('selected')).toBe(true);
	});

	it('renders a div by default', async () => {
		el = await fixture('<nldd-list-item></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('div.list-item')).not.toBeNull();
	});

	it('renders a button when button is set', async () => {
		el = await fixture('<nldd-list-item button></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button.list-item__action')).not.toBeNull();
	});

	it('renders an anchor when href is set', async () => {
		el = await fixture('<nldd-list-item href="/test"></nldd-list-item>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor).not.toBeNull();
		expect(anchor?.getAttribute('href')).toBe('/test');
	});

	it('href wins over button when both are set', async () => {
		el = await fixture('<nldd-list-item button href="/test"></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a.list-item__action')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('button')).toBeNull();
	});

	it('forwards target and rel to the anchor', async () => {
		el = await fixture('<nldd-list-item href="/test" target="_blank" rel="noopener noreferrer"></nldd-list-item>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor?.getAttribute('target')).toBe('_blank');
		expect(anchor?.getAttribute('rel')).toBe('noopener noreferrer');
	});

	it('omits target and rel when not set', async () => {
		el = await fixture('<nldd-list-item href="/test"></nldd-list-item>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor?.hasAttribute('target')).toBe(false);
		expect(anchor?.hasAttribute('rel')).toBe(false);
	});

	it('injects a visually hidden "opens in new tab" announcement into the link when target="_blank"', async () => {
		el = await fixture('<nldd-list-item href="/test" target="_blank"></nldd-list-item>');
		await waitForUpdate(el);
		const hint = el.shadowRoot!.querySelector('a.list-item__action .list-item__link-hint');
		expect(hint).not.toBeNull();
		expect(hint?.textContent).toBe(', opent in nieuw tabblad');
	});

	it('does not add the new-tab announcement for same-tab links', async () => {
		el = await fixture('<nldd-list-item href="/test"></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.list-item__link-hint')).toBeNull();
	});

	it('says a row that links to another website goes there', async () => {
		el = await fixture('<nldd-list-item href="https://open.overheid.nl/"></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a.list-item__action .list-item__link-hint')?.textContent).toBe(', andere website');
	});

	it('names its link with accessible-label, with the hint in it', async () => {
		el = await fixture('<nldd-list-item href="https://open.overheid.nl/" accessible-label="Startnotitie"><nldd-text-cell text="Startnotitie" supporting-text="De dienst begint"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action')!;
		expect(anchor.getAttribute('aria-label')).toBe('Startnotitie, andere website');
		expect(anchor.querySelector('.list-item__link-hint')).toBeNull();
	});

	it('names its button with accessible-label', async () => {
		el = await fixture('<nldd-list-item button accessible-label="Aanvraag A-1042 openen"><nldd-text-cell text="A-1042"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button.list-item__action')!.getAttribute('aria-label')).toBe('Aanvraag A-1042 openen');
	});

	it('leaves the name to the content without accessible-label', async () => {
		el = await fixture('<nldd-list-item href="/a-1042"><nldd-text-cell text="A-1042"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a.list-item__action')!.hasAttribute('aria-label')).toBe(false);
	});

	it('lets the consumer override the new-tab announcement via translations', async () => {
		el = await fixture('<nldd-list-item href="/test" target="_blank"></nldd-list-item>');
		(el as unknown as { translations: Record<string, string> }).translations = {
			'components.list-item.link-hint-new-tab-lowercase-label': 'opens in a new tab',
		};
		await waitForUpdate(el);
		const hint = el.shadowRoot!.querySelector('.list-item__link-hint');
		expect(hint?.textContent).toBe(', opens in a new tab');
	});

	it('sets is-boxed class when inside a box list', async () => {
		const wrapper = await fixture(`
			<nldd-list appearance="box-tinted">
				<nldd-list-item></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('nldd-list-item')!;
		await waitForUpdate(el);
		expect(el.classList.contains('is-boxed')).toBe(true);
	});

	it('does not set is-boxed class when inside a simple list', async () => {
		const wrapper = await fixture(`
			<nldd-list appearance="simple">
				<nldd-list-item></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('nldd-list-item')!;
		await waitForUpdate(el);
		expect(el.classList.contains('is-boxed')).toBe(false);
	});

	it('renders all content in one flat slot (start/end slots are gone)', async () => {
		const wrapper = await fixture(`
			<nldd-list appearance="simple">
				<nldd-list-item>
					<nldd-text-cell text="Inhoud"></nldd-text-cell>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('nldd-list-item')!;
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('slot[name="start"]')).toBeNull();
		expect(el.shadowRoot!.querySelector('slot[name="end"]')).toBeNull();
		expect(el.shadowRoot!.querySelector('.list-item slot:not([name])')).not.toBeNull();
	});


	it('matches [selected]:focus-within when focused on the action', async () => {
		// The :host([selected]:focus-within) CSS rule promotes a selected item
		// to the highlighted state on focus. Verify the selector semantics
		// (which the CSS then keys off of).
		el = await fixture('<nldd-list-item button selected></nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector<HTMLButtonElement>('.list-item__action')!;

		expect(el.matches('[selected]:focus-within')).toBe(false);
		action.focus();
		await waitForUpdate(el);
		expect(el.matches('[selected]:focus-within')).toBe(true);
		action.blur();
		await waitForUpdate(el);
		expect(el.matches('[selected]:focus-within')).toBe(false);
	});


	it('forces focus on the action on click (Safari/Firefox workaround)', async () => {
		el = await fixture('<nldd-list-item button></nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector<HTMLButtonElement>('.list-item__action')!;
		action.click();
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(action);
	});


	// — Mouse-focus suppression ————————————————————————————————————————————

	describe('is-pointer-focus', () => {
		beforeEach(() => {
			_resetInputModalityForTesting();
			getInputModality(); // re-register document listeners
		});

		it('adds is-pointer-focus class on mouse focus', async () => {
			el = await fixture('<nldd-list-item button></nldd-list-item>');
			await waitForUpdate(el);
			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
			const action = el.shadowRoot!.querySelector('.list-item__action') as HTMLElement;
			action.focus();
			await waitForUpdate(el);
			expect(action.classList.contains('is-pointer-focus')).toBe(true);
		});

		it('does not add is-pointer-focus class on keyboard focus', async () => {
			el = await fixture('<nldd-list-item button></nldd-list-item>');
			await waitForUpdate(el);
			document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
			const action = el.shadowRoot!.querySelector('.list-item__action') as HTMLElement;
			action.focus();
			await waitForUpdate(el);
			expect(action.classList.contains('is-pointer-focus')).toBe(false);
		});

		it('removes is-pointer-focus class on blur', async () => {
			el = await fixture('<nldd-list-item button></nldd-list-item>');
			await waitForUpdate(el);
			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
			const action = el.shadowRoot!.querySelector('.list-item__action') as HTMLElement;
			action.focus();
			await waitForUpdate(el);
			action.blur();
			await waitForUpdate(el);
			expect(action.classList.contains('is-pointer-focus')).toBe(false);
		});
	});


	// — Parent type sync: content (default) ——————————————————————————————————

	it('content parent: role="listitem", no aria-selected', async () => {
		const wrapper = await fixture(`
			<nldd-list>
				<nldd-list-item selected></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('nldd-list-item')!;
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('listitem');
		expect(el.hasAttribute('aria-selected')).toBe(false);
	});


	// — Parent type sync: navigation —————————————————————————————————————————

	it('current puts aria-current="page" on the inner action', async () => {
		el = await fixture<NLDDListItem>(`
			<nldd-list type="navigation" aria-label="Menu">
				<nldd-list-item href="/racks" current><nldd-text-cell text="Racks"></nldd-text-cell></nldd-list-item>
			</nldd-list>
		`);
		const item = el.querySelector('nldd-list-item') as NLDDListItem;
		await waitForUpdate(item);
		expect(item.shadowRoot?.querySelector('a')?.getAttribute('aria-current')).toBe('page');
	});

	it('current-type sets the aria-current value, for a table of contents', async () => {
		el = await fixture<NLDDListItem>(`
			<nldd-list type="navigation" aria-label="Op deze pagina">
				<nldd-list-item href="#racks" current current-type="location"><nldd-text-cell text="Racks"></nldd-text-cell></nldd-list-item>
			</nldd-list>
		`);
		const item = el.querySelector('nldd-list-item') as NLDDListItem;
		await waitForUpdate(item);
		const anchor = item.shadowRoot?.querySelector('a');
		expect(anchor?.getAttribute('aria-current')).toBe('location');
		item.currentType = 'page';
		await waitForUpdate(item);
		expect(anchor?.getAttribute('aria-current')).toBe('page');
		expect(item.hasAttribute('current-type')).toBe(false);
	});

	it('current reflects, so the styles can key off it', async () => {
		el = await fixture<NLDDListItem>('<nldd-list-item current><nldd-text-cell text="Racks"></nldd-text-cell></nldd-list-item>');
		const item = (el.tagName === 'NLDD-LIST-ITEM' ? el : el.querySelector('nldd-list-item')) as NLDDListItem;
		await waitForUpdate(item);
		expect(item.hasAttribute('current')).toBe(true);
		item.current = false;
		await waitForUpdate(item);
		expect(item.hasAttribute('current')).toBe(false);
	});

	it('navigation parent: aria-current="page" on inner anchor when selected', async () => {
		const wrapper = await fixture(`
			<nldd-list type="navigation">
				<nldd-list-item id="a" href="/a" selected></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('#a') as HTMLElement;
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor?.getAttribute('aria-current')).toBe('page');
	});

	it('navigation parent: aria-current="page" on inner button when selected', async () => {
		const wrapper = await fixture(`
			<nldd-list type="navigation">
				<nldd-list-item id="a" button selected></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('#a') as HTMLElement;
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button.list-item__action');
		expect(button?.getAttribute('aria-current')).toBe('page');
	});

	it('navigation parent: removes aria-current when selected is toggled off', async () => {
		const wrapper = await fixture(`
			<nldd-list type="navigation">
				<nldd-list-item id="a" href="/a" selected></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('#a') as HTMLElement;
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor?.getAttribute('aria-current')).toBe('page');

		el.removeAttribute('selected');
		await waitForUpdate(el);
		expect(anchor?.hasAttribute('aria-current')).toBe(false);
	});


	// — Parent type sync: switching at runtime ————————————————————————————————

	it('re-syncs ARIA when parent list type changes', async () => {
		const wrapper = await fixture(`
			<nldd-list>
				<nldd-list-item id="a" href="/a" selected></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(wrapper);
		el = wrapper.querySelector('#a') as HTMLElement;
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a.list-item__action');
		expect(anchor?.hasAttribute('aria-current')).toBe(false);

		wrapper.setAttribute('type', 'navigation');
		// MutationObserver fires async — wait a tick
		await waitForUpdate(wrapper);
		await waitForUpdate(el);
		expect(anchor?.getAttribute('aria-current')).toBe('page');
	});

	it('focus() delegates to the inner .list-item__action', async () => {
		const el = await fixture<HTMLElement>('<nldd-list-item href="#">Item</nldd-list-item>');
		await waitForUpdate(el);
		el.focus();
		const action = el.shadowRoot!.querySelector('.list-item__action');
		expect(deepActiveElement()).toBe(action);
		cleanup(el);
	});

	it('shows press feedback on pointerdown and clears it on pointercancel (touch-scroll)', async () => {
		el = await fixture('<nldd-list-item button>Item</nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector('.list-item__action')!;
		el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));
		expect(action.classList.contains('is-pressed')).toBe(true);
		// A touch that becomes a scroll fires pointercancel — the press must clear.
		el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true }));
		expect(action.classList.contains('is-pressed')).toBe(false);
	});

	describe('touch press', () => {
		const touch = (type: string) =>
			new PointerEvent(type, { bubbles: true, composed: true, button: 0, pointerType: 'touch' });
		let action: Element;

		beforeEach(async () => {
			el = await fixture('<nldd-list-item button>Item</nldd-list-item>');
			await waitForUpdate(el);
			action = el.shadowRoot!.querySelector('.list-item__action')!;
			vi.useFakeTimers();
		});
		afterEach(() => vi.useRealTimers());

		it('shows nothing for a quick tap', () => {
			el.dispatchEvent(touch('pointerdown'));
			vi.advanceTimersByTime(100);
			el.dispatchEvent(touch('pointerup'));
			vi.advanceTimersByTime(500);
			expect(action.classList.contains('is-pressed')).toBe(false);
		});

		it('shows the press once a touch lasts 150ms', () => {
			el.dispatchEvent(touch('pointerdown'));
			vi.advanceTimersByTime(149);
			expect(action.classList.contains('is-pressed')).toBe(false);
			vi.advanceTimersByTime(1);
			expect(action.classList.contains('is-pressed')).toBe(true);
			el.dispatchEvent(touch('pointerup'));
			expect(action.classList.contains('is-pressed')).toBe(false);
		});

		it('shows nothing for a touch that turns into a scroll', () => {
			el.dispatchEvent(touch('pointerdown'));
			vi.advanceTimersByTime(50);
			el.dispatchEvent(touch('pointercancel'));
			vi.advanceTimersByTime(500);
			expect(action.classList.contains('is-pressed')).toBe(false);
		});
	});

	it('clears press feedback when the button is let go outside the row', async () => {
		el = await fixture('<nldd-list-item button text="Rij"></nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector('.list-item__action')!;
		el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));
		expect(action.classList.contains('is-pressed')).toBe(true);
		// Let go somewhere else entirely: the row never sees this event.
		document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true }));
		expect(action.classList.contains('is-pressed')).toBe(false);
	});

	it('clears press feedback on pointerup', async () => {
		el = await fixture('<nldd-list-item button>Item</nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector('.list-item__action')!;
		el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));
		expect(action.classList.contains('is-pressed')).toBe(true);
		el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true }));
		expect(action.classList.contains('is-pressed')).toBe(false);
	});
});

describe('nldd-list-item – checkbox row', () => {
	let el: NLDDListItem;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mount = async (attrs = ''): Promise<NLDDListItem> => {
		el = await fixture<NLDDListItem>(`<nldd-list><nldd-list-item ${attrs}><nldd-text-cell text="AI"></nldd-text-cell></nldd-list-item></nldd-list>`)
			.then((list) => list.querySelector('nldd-list-item') as NLDDListItem);
		await waitForUpdate(el);
		return el;
	};

	const action = (item: NLDDListItem): HTMLElement =>
		item.shadowRoot!.querySelector('.list-item__action') as HTMLElement;

	it('renders the action as a checkbox with its state', async () => {
		await mount('checkbox');
		expect(action(el).tagName).toBe('BUTTON');
		expect(action(el).getAttribute('role')).toBe('checkbox');
		expect(action(el).getAttribute('aria-checked')).toBe('false');
	});

	it('reflects checked into aria-checked', async () => {
		await mount('checkbox checked');
		expect(action(el).getAttribute('aria-checked')).toBe('true');
	});

	it('toggles and fires change when the row is activated', async () => {
		await mount('checkbox');
		const seen: boolean[] = [];
		el.addEventListener('change', (e: Event) => seen.push((e as CustomEvent).detail.checked));
		action(el).click();
		await waitForUpdate(el);
		expect(el.checked).toBe(true);
		expect(action(el).getAttribute('aria-checked')).toBe('true');
		action(el).click();
		await waitForUpdate(el);
		expect(el.checked).toBe(false);
		expect(seen).toEqual([true, false]);
	});

	it('lets href win over checkbox', async () => {
		await mount('checkbox href="/ergens"');
		expect(action(el).tagName).toBe('A');
		expect(action(el).getAttribute('role')).toBeNull();
	});
});

describe('nldd-list-item – radio row', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('is a radio carrying its own checked state', async () => {
		el = await fixture('<nldd-list-item radio checked><nldd-text-cell text="Error"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const action = el.shadowRoot!.querySelector('.list-item__action')!;
		expect(action.getAttribute('role')).toBe('radio');
		expect(action.getAttribute('aria-checked')).toBe('true');
	});

	it('becomes checked on activation and says so once', async () => {
		el = await fixture('<nldd-list-item radio><nldd-text-cell text="Error"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const changes: boolean[] = [];
		el.addEventListener('change', (e) => changes.push((e as CustomEvent).detail.checked));
		const action = el.shadowRoot!.querySelector('.list-item__action') as HTMLElement;
		action.click();
		await waitForUpdate(el);
		expect(el.hasAttribute('checked')).toBe(true);
		// Picking what you already picked is not a change, and not a way to
		// unpick it either.
		action.click();
		await waitForUpdate(el);
		expect(el.hasAttribute('checked')).toBe(true);
		expect(changes).toEqual([true]);
	});

	it('leaves the choice to href and checkbox, which both outrank it', async () => {
		el = await fixture('<nldd-list-item radio checkbox><nldd-text-cell text="Error"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.list-item__action')!.getAttribute('role')).toBe('checkbox');
	});
});

describe('nldd-list-item – checked action selects the row', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const blockOf = (item: Element) =>
		item.shadowRoot!.querySelector('.list-item') as HTMLElement;

	it('paints the whole row when a checkbox action is checked', async () => {
		el = await fixture<HTMLElement>(
			`<nldd-list type="tree" accessible-label="X">
				<nldd-list-item>
					<nldd-list-item-segment button disclosure accessible-label="Klap uit"></nldd-list-item-segment>
					<nldd-list-item-segment checkbox width="full" accessible-label="Kies">
						<nldd-text-cell text="Ministeries"></nldd-text-cell>
					</nldd-list-item-segment>
				</nldd-list-item>
			</nldd-list>`,
		);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-list-item')!;
		const action = el.querySelector('nldd-list-item-segment[checkbox]')!;
		expect(blockOf(item).classList.contains('is-action-checked')).toBe(false);

		// setAttribute, not click: consumers check rows programmatically too.
		action.setAttribute('checked', '');
		await waitForUpdate(item as NLDDListItem);
		expect(blockOf(item).classList.contains('is-action-checked')).toBe(true);

		action.removeAttribute('checked');
		await waitForUpdate(item as NLDDListItem);
		expect(blockOf(item).classList.contains('is-action-checked')).toBe(false);
	});

	it('does not light up an ancestor row for a checked nested row', async () => {
		el = await fixture<HTMLElement>(
			`<nldd-list type="tree" accessible-label="X">
				<nldd-list-item expanded>
					<nldd-list-item-segment checkbox width="full" accessible-label="Ouder">
						<nldd-text-cell text="Tak"></nldd-text-cell>
					</nldd-list-item-segment>
					<nldd-list-item slot="children">
						<nldd-list-item-segment checkbox checked width="full" accessible-label="Kind">
							<nldd-text-cell text="Blad"></nldd-text-cell>
						</nldd-list-item-segment>
					</nldd-list-item>
				</nldd-list-item>
			</nldd-list>`,
		);
		await waitForUpdate(el);
		const [outer, inner] = [...el.querySelectorAll('nldd-list-item')];
		await waitForUpdate(inner as NLDDListItem);
		expect(blockOf(inner).classList.contains('is-action-checked')).toBe(true);
		expect(blockOf(outer).classList.contains('is-action-checked')).toBe(false);
	});
});

describe('nldd-list-item – widened geometry', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const settle = () => new Promise(resolve => setTimeout(resolve, 60));

	it('keeps content on the same grid for plain and interactive rows', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item><nldd-text-cell text="Plain"></nldd-text-cell></nldd-list-item>
					<nldd-list-item button><nldd-text-cell text="Actie"></nldd-text-cell></nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		const [plain, action] = [...el.querySelectorAll('nldd-text-cell')];
		expect(action.getBoundingClientRect().left).toBeCloseTo(plain.getBoundingClientRect().left, 1);
	});

	it('marks rows with an action as is-interactive', async () => {
		el = await fixture(`
			<nldd-list accessible-label="X">
				<nldd-list-item><nldd-text-cell text="Plain"></nldd-text-cell></nldd-list-item>
				<nldd-list-item button><nldd-text-cell text="Knop"></nldd-text-cell></nldd-list-item>
				<nldd-list-item>
					<nldd-list-item-segment button accessible-label="Action"></nldd-list-item-segment>
					<nldd-text-cell text="Segmentrij"></nldd-text-cell>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		await settle();
		const [plain, button, actionRow] = [...el.querySelectorAll('nldd-list-item')];
		expect(plain.classList.contains('is-interactive')).toBe(false);
		expect(button.classList.contains('is-interactive')).toBe(true);
		expect(actionRow.classList.contains('is-interactive')).toBe(true);
	});

	it('makes the painted overhang clickable on a row-wide action', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item button><nldd-text-cell text="Actie"></nldd-text-cell></nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-list-item')!;
		const cell = el.querySelector('nldd-text-cell')!;
		const cellRect = cell.getBoundingClientRect();
		// 4px into the overhang, left of the content grid.
		const hit = document.elementFromPoint(cellRect.left - 4, cellRect.top + cellRect.height / 2);
		expect(hit === item || item.contains(hit as Node)).toBe(true);
	});

	it('moves a leading action out to the row edge, without making it wider', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list type="tree" accessible-label="X">
					<nldd-list-item>
						<nldd-list-item-segment button disclosure accessible-label="Klap"></nldd-list-item-segment>
						<nldd-text-cell text="Rij"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const row = el.querySelector('nldd-list-item')!;
		const action = el.querySelector('nldd-list-item-segment')!;
		const rowRect = row.getBoundingClientRect();
		const actionRect = action.getBoundingClientRect();
		// The action starts at the row's own (widened) edge — exactly where a
		// row-wide action's fill and hit area would start...
		expect(Math.round(actionRect.left - rowRect.left)).toBe(0);
		// ...and it shifted there rather than grown: the footprint stays the
		// control size, so its trailing edge moves out by the same 8px.
		expect(Math.round(actionRect.width)).toBe(44);
		expect(Math.round(actionRect.right - rowRect.left)).toBe(44);
	});

	it('puts the text of a leading action on the same grid as a plain row', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list accessible-label="X">
					<nldd-list-item><nldd-text-cell text="Plain"></nldd-text-cell></nldd-list-item>
					<nldd-list-item>
						<nldd-list-item-segment button width="full" accessible-label="Actie">
							<nldd-text-cell text="Action"></nldd-text-cell>
						</nldd-list-item-segment>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const [plainCell, actionCell] = [...el.querySelectorAll('nldd-text-cell')];
		expect(actionCell!.getBoundingClientRect().left)
			.toBeCloseTo(plainCell!.getBoundingClientRect().left, 1);
	});

	it('lets a trailing action absorb the end edge only', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-text-cell text="Rij"></nldd-text-cell>
						<nldd-list-item-segment button accessible-label="Meer"></nldd-list-item-segment>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const row = el.querySelector('nldd-list-item')!;
		const action = el.querySelector('nldd-list-item-segment')!;
		expect(Math.round(row.getBoundingClientRect().right - action.getBoundingClientRect().right)).toBe(0);
		expect(Math.round(action.getBoundingClientRect().width)).toBe(44);
	});

	it('still sees its trailing action on a branch row with child rows', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list type="tree" accessible-label="X">
					<nldd-list-item expanded>
						<nldd-list-item-segment button disclosure accessible-label="Klap"></nldd-list-item-segment>
						<nldd-list-item-segment button width="full" accessible-label="Kies">
							<nldd-text-cell text="Tak"></nldd-text-cell>
						</nldd-list-item-segment>
						<nldd-list-item slot="children">
							<nldd-text-cell text="Blad"></nldd-text-cell>
						</nldd-list-item>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const branch = el.querySelector('nldd-list-item')!;
		// The child rows sit in the `children` slot and must not be mistaken for
		// the row's own last child — otherwise the trailing action stops short
		// of the row edge while the child rows below it do reach it.
		expect(branch.classList.contains('has-trailing-segment')).toBe(true);
		const actions = branch.querySelectorAll(':scope > nldd-list-item-segment');
		const trailing = actions[actions.length - 1]!;
		expect(Math.round(branch.getBoundingClientRect().right - trailing.getBoundingClientRect().right)).toBe(0);
	});

	it('leaves a mid-row action on the grid', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-text-cell text="Rij"></nldd-text-cell>
						<nldd-list-item-segment button accessible-label="Midden"></nldd-list-item-segment>
						<nldd-text-cell text="Achter"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const action = el.querySelector('nldd-list-item-segment')!;
		// No edge to absorb: the plain control-size footprint.
		expect(Math.round(action.getBoundingClientRect().width)).toBe(44);
	});
});

describe('nldd-list-item – divider markers', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const settle = () => new Promise(resolve => setTimeout(resolve, 80));

	it('runs the divider from a divider-start cell', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell divider-start text="Vanaf hier"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		expect(inset).toBeGreaterThanOrEqual(40);
		expect(item.style.getPropertyValue('--_list-item-divider-inset-end')).toBe('');
	});

	// Each read after a write forces a layout of the whole page, so a list of
	// thousands of rows that measured row by row blocked the page for minutes.
	it('measures the dividers of a long list in passes, every read of a pass before its writes', async () => {
		const proto = customElements.get('nldd-list-item')!.prototype as NLDDListItem;
		const calls: string[] = [];
		const originalRead = proto._readDividerInsets;
		const originalWrite = proto._writeDividerInsets;
		proto._readDividerInsets = function (this: NLDDListItem) {
			calls.push('read');
			return originalRead.call(this);
		};
		proto._writeDividerInsets = function (this: NLDDListItem, insets) {
			calls.push('write');
			return originalWrite.call(this, insets);
		};
		try {
			const rows = Array.from({ length: 200 }, (_, i) => `<nldd-list-item><nldd-text-cell text="Artikel ${i}"></nldd-text-cell></nldd-list-item>`).join('');
			el = await fixture(`<div style="width: 400px"><nldd-list accessible-label="Artikelen">${rows}</nldd-list></div>`);
			await waitForUpdate(el);
			await settle();
			const reads = calls.filter((call) => call === 'read').length;
			// A read right after a write is one forced layout. Row by row that was
			// one per row; in passes it is one per pass.
			const forcedLayouts = calls.filter((call, i) => call === 'read' && calls[i - 1] === 'write').length;
			expect(reads).toBeGreaterThanOrEqual(200);
			expect(forcedLayouts).toBeLessThanOrEqual(3);
			const items = [...el.querySelectorAll('nldd-list-item')] as HTMLElement[];
			expect(items.every((item) => item.style.getPropertyValue('--_list-item-divider-inset-start') !== '')).toBe(true);
		} finally {
			proto._readDividerInsets = originalRead;
			proto._writeDividerInsets = originalWrite;
		}
	});

	it('measures nothing in a list without dividers, and again once they return', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X" dividers="never">
					<nldd-list-item>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell divider-start text="Vanaf hier"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const list = el.querySelector('nldd-list') as HTMLElement & { dividers: string };
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(item.style.getPropertyValue('--_list-item-divider-inset-start')).toBe('');

		list.dividers = 'always';
		await waitForUpdate(list);
		await settle();
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThanOrEqual(40);
	});

	// A row that opens with an icon already lines the divider up with the text, so
	// every list does that consistently without having to set markers.
	it('laat de divider vanzelf bij de tekst beginnen na een leidend icoon', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-icon-cell size="20"><nldd-icon icon="star"></nldd-icon></nldd-icon-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell text="Met icoon"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		expect(inset).toBeGreaterThanOrEqual(40);
	});

	// The marker overrides the derivation: on the icon cell you get the full line back.
	it('geeft de volle lijn terug met divider-start op de icoon-cel', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-icon-cell divider-start size="20"><nldd-icon icon="star"></nldd-icon></nldd-icon-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell text="Met icoon"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		expect(inset).toBeLessThan(40);
	});

	// An avatar has no cell of its own, so it arrives in a plain nldd-cell; it
	// should inset the divider the way a leading icon does.
	it('laat de divider inspringen bij een leidende avatar in een gewone cel', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-cell width="fit-content"><nldd-avatar name="Bart" style="width: 32px; height: 32px"></nldd-avatar></nldd-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell text="Met avatar"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThan(0);
	});

	// Any single glyph-sized thing counts, not just an avatar.
	it('laat de divider inspringen bij een leidende radio in een gewone cel', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-cell width="fit-content"><nldd-radio-button name="x" value="a" style="width: 24px; height: 24px"></nldd-radio-button></nldd-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell text="Met radio"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThan(0);
	});

	// The text can sit inside a segment; the divider still starts there.
	it('laat de divider inspringen wanneer de tekst in een segment zit', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-cell width="fit-content"><nldd-avatar name="Bart" style="width: 32px; height: 32px"></nldd-avatar></nldd-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-list-item-segment button width="full">
							<nldd-text-cell text="In een action"></nldd-text-cell>
						</nldd-list-item-segment>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		// At the text, not at the action's padding edge.
		const block = item.shadowRoot!.querySelector('.list-item')!.getBoundingClientRect();
		const text = item.querySelector('nldd-text-cell')!.getBoundingClientRect();
		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		expect(inset).toBeCloseTo(text.left - block.left, 0);
	});

	// The action can open with an icon of its own; the text after it is the mark.
	it('slaat een icoon aan het begin van een segment over', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-cell width="fit-content"><nldd-avatar name="Bart" style="width: 32px; height: 32px"></nldd-avatar></nldd-cell>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-list-item-segment button width="full">
							<nldd-icon-cell size="20"><nldd-icon icon="star"></nldd-icon></nldd-icon-cell>
							<nldd-spacer-cell size="40"></nldd-spacer-cell>
							<nldd-text-cell text="Na het icoon"></nldd-text-cell>
						</nldd-list-item-segment>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const block = item.shadowRoot!.querySelector('.list-item')!.getBoundingClientRect();
		const text = item.querySelector('nldd-text-cell')!.getBoundingClientRect();
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeCloseTo(
			text.left - block.left,
			0,
		);
	});

	// A cell holding more than one thing is not a glyph cell.
	it('springt ook in bij een leidende cel met meer dan een ding erin', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-cell width="fit-content">
							<nldd-avatar name="Bart" size="32"></nldd-avatar>
							<nldd-tag size="sm" text="Nieuw"></nldd-tag>
						</nldd-cell>
						<nldd-text-cell text="Twee dingen"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		// What comes before it does not matter: the line starts at the text.
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThan(0);
	});

	// The text opens the row, so the derived start coincides with the content edge:
	// dezelfde volle lijn, uitgedrukt als inspringing nul.
	it('houdt de volle lijn als de rij met zijn tekst opent', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-text-cell text="Geen icoon"></nldd-text-cell>
						<nldd-icon-cell size="20"><nldd-icon icon="chevron-right"></nldd-icon></nldd-icon-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBe(0);
	});

	// A tree indents with spacers, so the dividers indent along with it.
	it('begint bij de tekst voorbij de inspring-spacers', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-16: 16px; --primitives-space-32: 32px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-spacer-cell size="16"></nldd-spacer-cell>
						<nldd-spacer-cell size="32"></nldd-spacer-cell>
						<nldd-text-cell text="Blad zonder chevron"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThanOrEqual(48);
	});

	// De marker weghalen leidt opnieuw af in plaats van te wissen: dezelfde cel,
	// on its own now, rather than by hand.
	it('valt terug op de afgeleide start als de marker weg is', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-text-cell divider-start text="Vanaf hier"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		el.querySelector('[divider-start]')!.removeAttribute('divider-start');
		await settle();
		expect(parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'))).toBeGreaterThanOrEqual(40);
	});

	// Nothing to derive it from, so the vars disappear.
	it('wist de vars als de rij geen tekst- of titel-cel heeft', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-spacer-cell size="40"></nldd-spacer-cell>
						<nldd-icon-cell divider-start size="20"><nldd-icon icon="star"></nldd-icon></nldd-icon-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		el.querySelector('[divider-start]')!.removeAttribute('divider-start');
		await settle();
		expect(item.style.getPropertyValue('--_list-item-divider-inset-start')).toBe('');
	});

	it('falls back to full width when start lies past the last end', async () => {
		el = await fixture(`
			<div style="width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px; --semantics-controls-sm-min-size: 32px; --primitives-space-40: 40px; --semantics-dividers-thickness: 1px;">
				<nldd-list accessible-label="X">
					<nldd-list-item>
						<nldd-text-cell divider-end text="Eind"></nldd-text-cell>
						<nldd-text-cell divider-start text="Start te laat" width="full"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await settle();
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		expect(item.style.getPropertyValue('--_list-item-divider-inset-start')).toBe('');
		expect(item.style.getPropertyValue('--_list-item-divider-inset-end')).toBe('');
	});
});

describe('nldd-list-item – nested widening', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('does not stack the widened inset per nesting level', async () => {
		el = await fixture(`
			<div style="padding: 40px; width: 400px; --semantics-list-items-indicator-inline-inset: 8px; --semantics-controls-md-min-size: 44px;">
				<nldd-list type="tree" accessible-label="X">
					<nldd-list-item expanded>
						<nldd-list-item-segment checkbox width="full" accessible-label="Ouder">
							<nldd-text-cell text="Tak"></nldd-text-cell>
						</nldd-list-item-segment>
						<nldd-list-item slot="children" expanded>
							<nldd-list-item-segment checkbox width="full" accessible-label="Kind">
								<nldd-text-cell text="Subtak"></nldd-text-cell>
							</nldd-list-item-segment>
							<nldd-list-item slot="children">
								<nldd-list-item-segment checkbox width="full" accessible-label="Kleinkind">
									<nldd-text-cell text="Blad"></nldd-text-cell>
								</nldd-list-item-segment>
							</nldd-list-item>
						</nldd-list-item>
					</nldd-list-item>
				</nldd-list>
			</div>
		`);
		await waitForUpdate(el);
		await new Promise(resolve => setTimeout(resolve, 60));
		const [outer, middle, inner] = [...el.querySelectorAll('nldd-list-item')];
		// Every level's widened box spans the same inline range: the children
		// group re-insets the parent's widened strip, so nesting never stacks.
		const outerRect = outer.getBoundingClientRect();
		expect(Math.round(middle.getBoundingClientRect().left)).toBe(Math.round(outerRect.left));
		expect(Math.round(inner.getBoundingClientRect().left)).toBe(Math.round(outerRect.left));
		expect(Math.round(middle.getBoundingClientRect().right)).toBe(Math.round(outerRect.right));
		expect(Math.round(inner.getBoundingClientRect().right)).toBe(Math.round(outerRect.right));
	});
});

describe('nldd-list-item – row-wide disclosure', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('says collapsed for an expandable row without expanded, and tells its disclosure segment', async () => {
		el = await fixture(`
			<nldd-list accessible-label="X">
				<nldd-list-item button expandable><nldd-text-cell text="Rij"></nldd-text-cell></nldd-list-item>
				<nldd-list-item expandable>
					<nldd-list-item-segment button disclosure accessible-label="Open"><nldd-icon-cell icon="chevron-right"></nldd-icon-cell></nldd-list-item-segment>
					<nldd-text-cell text="Rij"></nldd-text-cell>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const [row, segmented] = el.querySelectorAll<NLDDListItem>('nldd-list-item');
		const action = row.shadowRoot!.querySelector('.list-item__action')!;
		expect(action.getAttribute('aria-expanded')).toBe('false');
		row.expanded = true;
		await waitForUpdate(row);
		expect(action.getAttribute('aria-expanded')).toBe('true');
		const segment = segmented.querySelector('nldd-list-item-segment')!;
		await waitForUpdate(segment);
		expect(segment.shadowRoot!.querySelector('.list-item-segment')!.getAttribute('aria-expanded')).toBe('false');
	});

	it('turns a chevron cell marked disclosure with its own expanded state', async () => {
		el = await fixture(`
			<nldd-list type="tree" accessible-label="X">
				<nldd-list-item button expanded>
					<nldd-icon-cell disclosure size="20"></nldd-icon-cell>
					<nldd-text-cell text="Tak"></nldd-text-cell>
					<nldd-list-item slot="children"><nldd-text-cell text="Blad"></nldd-text-cell></nldd-list-item>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const row = el.querySelector<NLDDListItem>('nldd-list-item')!;
		const chevron = row.querySelector('nldd-icon-cell[disclosure]')!;
		// The whole row is the control here — no disclosure action in sight. The
		// GLYPH turns, not the cell: a rotated cell would report a turned box, and
		// that box is what the divider measurement reads.
		expect(getComputedStyle(chevron).rotate).toBe('none');
		const glyph = chevron.shadowRoot!.querySelector('[part="icon"]')!;
		expect(getComputedStyle(glyph).rotate).toBe('90deg');

		row.expanded = false;
		await waitForUpdate(row);
		expect(getComputedStyle(glyph).rotate).toBe('0deg');
	});
});

describe('nldd-list-item – nested press', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('does not flash a branch row when a child row is pressed', async () => {
		el = await fixture(`
			<nldd-list type="tree" accessible-label="X">
				<nldd-list-item button expanded>
					<nldd-text-cell text="Tak"></nldd-text-cell>
					<nldd-list-item slot="children" button>
						<nldd-text-cell text="Blad"></nldd-text-cell>
					</nldd-list-item>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const [branch, leaf] = [...el.querySelectorAll<NLDDListItem>('nldd-list-item')];
		await waitForUpdate(leaf!);
		leaf!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));
		// The child's pointer event travels through the branch — only the child
		// may show the press.
		expect(leaf!.shadowRoot!.querySelector('.list-item__action')!.classList.contains('is-pressed')).toBe(true);
		expect(branch!.shadowRoot!.querySelector('.list-item__action')!.classList.contains('is-pressed')).toBe(false);
	});
});

describe('nldd-list-item onder een universele reset', () => {
	let el: HTMLElement;
	let removeReset: () => void;

	afterEach(() => {
		removeReset();
		if (el) cleanup(el);
	});

	it('behoudt de negatieve inline-marge van een interactieve rij', async () => {
		removeReset = installUniversalReset();
		el = await fixture(`
			<div style="--semantics-list-items-indicator-inline-inset: 8px;">
				<nldd-list-item button>
					Rij
				</nldd-list-item>
			</div>
		`);
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		await waitForUpdate(item);
		expect(item.classList.contains('is-interactive')).toBe(true);
		expect(getComputedStyle(item).marginLeft).toBe('-8px');
	});
});

describe('nldd-list-item divider met verborgen cellen', () => {
	// A row that shows different cells per width sets divider-start on both
	// variants. The hidden one has an empty rect, which measures as inset 0: the
	// line would then start at the edge of the row rather than at the text.
	it('negeert een divider-start op een cel die niet gerenderd wordt', async () => {
		const el = await fixture(`
			<nldd-list>
				<nldd-list-item>
					<nldd-cell><nldd-icon icon="info"></nldd-icon></nldd-cell>
					<nldd-spacer-cell size="12"></nldd-spacer-cell>
					<nldd-text-cell divider-start style="display: none" text="Verborgen"></nldd-text-cell>
					<nldd-text-cell divider-start text="Zichtbaar"></nldd-text-cell>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const zichtbaar = el.querySelectorAll('nldd-text-cell')[1] as HTMLElement;
		const block = item.shadowRoot!.querySelector('.list-item') as HTMLElement;
		// Two frames, not one: the inset is measured in a frame of its own, so a
		// single one only gets us to the measurement rather than past it.
		await nextFrames();

		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		const verwacht = zichtbaar.getBoundingClientRect().left - block.getBoundingClientRect().left;
		expect(inset).toBeGreaterThan(0);
		expect(Math.abs(inset - verwacht)).toBeLessThan(1);
		cleanup(el);
	});
});

describe('nldd-list-item divider zonder eigen marker', () => {
	// Without an explicit divider-start the row derives one. If it only ever
	// offered the first text cell and that one is hidden per breakpoint, the
	// measurement would come up empty and the line would fall back to the full
	// width, even though a later cell in the same row is on screen.
	it('leidt de start af uit de eerste cel die wel gerenderd wordt', async () => {
		const el = await fixture(`
			<nldd-list>
				<nldd-list-item>
					<nldd-cell><nldd-icon icon="info"></nldd-icon></nldd-cell>
					<nldd-spacer-cell size="12"></nldd-spacer-cell>
					<nldd-text-cell style="display: none" text="Verborgen"></nldd-text-cell>
					<nldd-text-cell text="Zichtbaar"></nldd-text-cell>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-list-item') as HTMLElement;
		const zichtbaar = el.querySelectorAll('nldd-text-cell')[1] as HTMLElement;
		const block = item.shadowRoot!.querySelector('.list-item') as HTMLElement;
		await nextFrames();

		const inset = parseFloat(item.style.getPropertyValue('--_list-item-divider-inset-start'));
		const verwacht = zichtbaar.getBoundingClientRect().left - block.getBoundingClientRect().left;
		expect(inset).toBeGreaterThan(0);
		expect(Math.abs(inset - verwacht)).toBeLessThan(1);
		cleanup(el);
	});
});

describe('nldd-list-item – current from a segment', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('marks the row as current when one of its segments is', async () => {
		el = await fixture(`
			<nldd-list-item>
				<nldd-list-item-segment button disclosure accessible-label="Vouw"></nldd-list-item-segment>
				<nldd-list-item-segment href="/nu" current><nldd-text-cell text="Nu"></nldd-text-cell></nldd-list-item-segment>
			</nldd-list-item>
		`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-current')).toBe(true);
	});

	it('lets the row go back to normal when the segment stops being current', async () => {
		el = await fixture(`
			<nldd-list-item>
				<nldd-list-item-segment href="/nu" current><nldd-text-cell text="Nu"></nldd-text-cell></nldd-list-item-segment>
			</nldd-list-item>
		`);
		await waitForUpdate(el);
		el.querySelector('nldd-list-item-segment')!.removeAttribute('current');
		await waitForUpdate(el);
		expect(el.hasAttribute('data-current')).toBe(false);
	});

	it('ignores a current segment in a nested row', async () => {
		el = await fixture(`
			<nldd-list-item>
				<nldd-text-cell text="Tak"></nldd-text-cell>
				<nldd-list-item slot="children">
					<nldd-list-item-segment href="/kind" current><nldd-text-cell text="Kind"></nldd-text-cell></nldd-list-item-segment>
				</nldd-list-item>
			</nldd-list-item>
		`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-current')).toBe(false);
		expect(el.querySelector('nldd-list-item')!.hasAttribute('data-current')).toBe(true);
	});
});

describe('nldd-list-item – een aangevinkte rij', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const fill = (row: Element) =>
		getComputedStyle(row).getPropertyValue('--_list-item-background-color').trim();

	it('paints like a selected row', async () => {
		el = await fixture(`
			<nldd-list>
				<nldd-list-item id="ticked" checkbox checked><nldd-text-cell text="Aan"></nldd-text-cell></nldd-list-item>
				<nldd-list-item id="picked" button selected><nldd-text-cell text="Gekozen"></nldd-text-cell></nldd-list-item>
				<nldd-list-item id="plain" checkbox><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const ticked = fill(el.querySelector('#ticked')!);
		expect(ticked).toBe(fill(el.querySelector('#picked')!));
		expect(ticked).not.toBe(fill(el.querySelector('#plain')!));
	});

	it('needs the checkbox: `checked` on a row that is not one paints nothing', async () => {
		el = await fixture(`
			<nldd-list>
				<nldd-list-item id="odd" button checked><nldd-text-cell text="Raar"></nldd-text-cell></nldd-list-item>
				<nldd-list-item id="plain" button><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		expect(fill(el.querySelector('#odd')!)).toBe(fill(el.querySelector('#plain')!));
	});
});

describe('nldd-list-item – disabled', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('switches a button row off', async () => {
		el = await fixture('<nldd-list-item button disabled><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const control = el.shadowRoot!.querySelector('button.list-item__action')!;
		expect(control.hasAttribute('disabled')).toBe(true);
	});

	it('blocks the click on a link row, which cannot be disabled natively', async () => {
		el = await fixture('<nldd-list-item href="/ergens" disabled><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.list-item__action')!;
		expect(link.getAttribute('aria-disabled')).toBe('true');
		const event = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true });
		link.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
	});

	it('does not toggle a disabled checkbox row', async () => {
		el = await fixture('<nldd-list-item checkbox disabled><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const control = el.shadowRoot!.querySelector('button.list-item__action')!;
		control.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
		await waitForUpdate(el);
		expect((el as NLDDListItem).checked).toBe(false);
	});

	it('is skipped by the arrow keys', async () => {
		el = await fixture(`
			<nldd-list>
				<nldd-list-item button><nldd-text-cell text="Een"></nldd-text-cell></nldd-list-item>
				<nldd-list-item button disabled><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item>
				<nldd-list-item button><nldd-text-cell text="Twee"></nldd-text-cell></nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const rows = [...el.querySelectorAll('nldd-list-item')] as (NLDDListItem & { updateComplete: Promise<boolean> })[];
		await Promise.all(rows.map(r => r.updateComplete));
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		await waitForUpdate(el);
		await Promise.all(rows.map(r => r.updateComplete));
		const tabindex = (row: Element) =>
			row.shadowRoot!.querySelector('.list-item__action')!.getAttribute('tabindex');
		expect(tabindex(rows[1])).not.toBe('0');
		expect(tabindex(rows[2])).toBe('0');
	});

	it('leaves a row whose only segment is disabled out of the arrow order', async () => {
		el = await fixture(`
			<nldd-list>
				<nldd-list-item button><nldd-text-cell text="Een"></nldd-text-cell></nldd-list-item>
				<nldd-list-item>
					<nldd-list-item-segment button disabled accessible-label="Uit"><nldd-text-cell text="Uit"></nldd-text-cell></nldd-list-item-segment>
				</nldd-list-item>
			</nldd-list>
		`);
		await waitForUpdate(el);
		const rows = [...el.querySelectorAll('nldd-list-item')] as NLDDListItem[];
		expect(rows[1]._isRovingStop).toBe(false);
	});
});

describe('nldd-list-item – what goes in a row', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	const firstRow = () => el.querySelector('nldd-list-item') as HTMLElement;

	const mount = async (content: string) => {
		el = await fixture(`<nldd-list><nldd-list-item button>${content}</nldd-list-item></nldd-list>`);
		const row = el.querySelector('nldd-list-item') as HTMLElement;
		await waitForUpdate(row);
		await nextFrames();
	};

	it('states bare text in a row', async () => {
		await mount('Dossier 2024-001');
		expect(firstRow().matches(':state(bare-text)')).toBe(true);
	});

	it('takes cells, segments and whitespace for what they are', async () => {
		await mount(`
			<nldd-text-cell text="Dossier"></nldd-text-cell>
			<nldd-cell></nldd-cell>
		`);
		expect(firstRow().matches(':state(bare-text)')).toBe(false);
		cleanup(el);
		el = await fixture(`<nldd-list><nldd-list-item>
			<nldd-list-item-segment button><nldd-text-cell text="Dossier"></nldd-text-cell></nldd-list-item-segment>
		</nldd-list-item></nldd-list>`);
		await waitForUpdate(el.querySelector('nldd-list-item') as HTMLElement);
		await nextFrames();
		expect(firstRow().matches(':state(bare-text)')).toBe(false);
	});

	it('states a control inside a row that is its own control', async () => {
		el = await fixture(`<nldd-list><nldd-list-item href="/dossier">
			<nldd-text-cell text="Dossier"></nldd-text-cell>
			<nldd-cell><nldd-icon-button icon="delete" accessible-label="Verwijder"></nldd-icon-button></nldd-cell>
		</nldd-list-item></nldd-list>`);
		await waitForUpdate(el.querySelector('nldd-list-item') as HTMLElement);
		await nextFrames();
		expect(firstRow().matches(':state(nested-control)')).toBe(true);
	});

	it('states a segment in a row that is its own control', async () => {
		el = await fixture(`<nldd-list><nldd-list-item button>
			<nldd-list-item-segment button><nldd-text-cell text="Dossier"></nldd-text-cell></nldd-list-item-segment>
		</nldd-list-item></nldd-list>`);
		await waitForUpdate(el.querySelector('nldd-list-item') as HTMLElement);
		await nextFrames();
		expect(firstRow().matches(':state(nested-control)')).toBe(true);
	});

	it('leaves a checked control on a selected row in the accent, as anywhere else', async () => {
		const unloadTokens = loadTokens();
		try {
			el = await fixture(`<nldd-list>
				<nldd-list-item checkbox checked>
					<nldd-cell><nldd-checkbox decorative checked></nldd-checkbox></nldd-cell>
					<nldd-text-cell text="Dossier D-318"></nldd-text-cell>
				</nldd-list-item>
				<nldd-checkbox checked></nldd-checkbox>
			</nldd-list>`);
			const row = el.querySelector('nldd-list-item') as HTMLElement;
			await waitForUpdate(row);
			const fill = (checkbox: Element) => getComputedStyle(checkbox).getPropertyValue('--_checkbox-is-selected-background-color');
			const onRow = fill(row.querySelector('nldd-checkbox') as Element);
			expect(onRow).toBe(fill(el.querySelector(':scope > nldd-checkbox') as Element));
		} finally {
			unloadTokens();
		}
	});

	it('takes a decorative glyph, or controls in a row without an action, as fine', async () => {
		el = await fixture(`<nldd-list>
			<nldd-list-item checkbox>
				<nldd-cell><nldd-checkbox decorative></nldd-checkbox></nldd-cell>
				<nldd-text-cell text="Dossier"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-list-item-segment href="/dossier"><nldd-text-cell text="Dossier"></nldd-text-cell></nldd-list-item-segment>
				<nldd-list-item-segment button><nldd-icon-cell icon="delete"></nldd-icon-cell></nldd-list-item-segment>
			</nldd-list-item>
		</nldd-list>`);
		const rows = [...el.querySelectorAll('nldd-list-item')] as HTMLElement[];
		await Promise.all(rows.map((row) => waitForUpdate(row)));
		await nextFrames();
		for (const row of rows) expect(row.matches(':state(nested-control)')).toBe(false);
	});

});

describe('<nldd-list-item> with download', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('puts download on the link and says it downloads the file', async () => {
		el = await fixture('<nldd-list-item href="/verslag.pdf" download="verslag.pdf"><nldd-text-cell text="Verslag"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.getAttribute('download')).toBe('verslag.pdf');
		expect(el.shadowRoot!.textContent).toContain('downloadt bestand');
	});

	it('states that target does nothing on a download', async () => {
		el = await fixture('<nldd-list-item href="/verslag.pdf" target="_blank" download="verslag.pdf"><nldd-text-cell text="Verslag"></nldd-text-cell></nldd-list-item>');
		await waitForUpdate(el);
		expect(el.matches(':state(download-with-target)')).toBe(true);
	});

	it('states when accessible-label does not start with the row\'s title', async () => {
		el = await fixture(`
			<nldd-list-item href="#" accessible-label="Open de aanvraag">
				<nldd-title-cell text="Aanvraag A-1042" supporting-text="Dakisolatie"></nldd-title-cell>
			</nldd-list-item>
		`);
		await waitForUpdate(el);
		expect(el.matches(':state(label-without-title)')).toBe(true);
		cleanup(el);
		el = await fixture(`
			<nldd-list-item href="#" accessible-label="Aanvraag A-1042, in behandeling">
				<nldd-title-cell text="Aanvraag A-1042"></nldd-title-cell>
			</nldd-list-item>
		`);
		await waitForUpdate(el);
		expect(el.matches(':state(label-without-title)')).toBe(false);
	});
});

describe('nldd-list-item – context background', () => {
	let el: HTMLElement;
	let unloadTokens: () => void;

	beforeEach(() => {
		unloadTokens = loadTokens();
	});

	afterEach(async () => {
		await userEvent.unhover(document.body);
		if (el) cleanup(el);
		unloadTokens();
	});

	const probe = (id: string) => `<nldd-cell><span class="probe" id="${id}" style="display: block; background-color: var(--context-background-color)"></span></nldd-cell>`;
	const ring = (root: ParentNode, id: string) => getComputedStyle(root.querySelector(`#${id}`)!).backgroundColor;
	const paint = (row: Element, selector = '.list-item__action') =>
		getComputedStyle(row.shadowRoot!.querySelector(selector)!, '::before').backgroundColor;

	it('hands a ring the fill of the row on hover, press, selected, current and highlighted', async () => {
		el = await fixture(`<nldd-list>
			<nldd-list-item id="hovered" button>${probe('p-hovered')}</nldd-list-item>
			<nldd-list-item id="pressed" button>${probe('p-pressed')}</nldd-list-item>
			<nldd-list-item id="selected" button selected>${probe('p-selected')}</nldd-list-item>
			<nldd-list-item id="current" href="#" current>${probe('p-current')}</nldd-list-item>
			<nldd-list-item id="still" selected>${probe('p-still')}</nldd-list-item>
		</nldd-list>`);
		const rows = [...el.querySelectorAll('nldd-list-item')] as HTMLElement[];
		await Promise.all(rows.map((row) => waitForUpdate(row)));
		const row = (id: string) => el.querySelector(`#${id}`)!;

		const transparent = 'rgba(0, 0, 0, 0)';
		const pressed = row('pressed').shadowRoot!.querySelector('.list-item__action')!;
		pressed.classList.add('is-pressed');
		expect(paint(row('pressed'))).not.toBe(transparent);
		expect(ring(el, 'p-pressed')).toBe(paint(row('pressed')));

		expect(ring(el, 'p-selected')).toBe(paint(row('selected')));
		expect(ring(el, 'p-current')).toBe(paint(row('current')));
		expect(ring(el, 'p-still')).toBe(paint(row('still'), '.list-item'));

		(row('current').shadowRoot!.querySelector('.list-item__action') as HTMLElement).focus();
		expect(ring(el, 'p-current')).toBe(paint(row('current')));

		await userEvent.hover(row('hovered').shadowRoot!.querySelector('.list-item__action')!);
		expect(paint(row('hovered'))).not.toBe(transparent);
		expect(ring(el, 'p-hovered')).toBe(paint(row('hovered')));

		row('still').shadowRoot!.querySelector('.list-item')!.classList.add('is-highlighted');
		expect(ring(el, 'p-still')).toBe(paint(row('still'), '.list-item'));
	});

	it.each(['', 'selected', 'current'])('keeps a highlighted row in its own color on hover and press: %s', async (state) => {
		el = await fixture(`<nldd-list><nldd-list-item button ${state}>${probe('p-row')}</nldd-list-item></nldd-list>`);
		const row = el.querySelector('nldd-list-item')!;
		await waitForUpdate(row as HTMLElement);
		const token = (name: string) => {
			const swatch = document.createElement('div');
			swatch.style.backgroundColor = `var(--semantics-list-items-is-highlighted-${name}background-color)`;
			el.append(swatch);
			const color = getComputedStyle(swatch).backgroundColor;
			swatch.remove();
			return color;
		};
		const action = row.shadowRoot!.querySelector('.list-item__action')!;
		row.shadowRoot!.querySelector('.list-item')!.classList.add('is-highlighted');

		await userEvent.hover(action);
		expect(paint(row)).toBe(token('is-hovered-'));
		expect(ring(el, 'p-row')).toBe(paint(row));

		action.classList.add('is-pressed');
		expect(paint(row)).toBe(token('is-active-'));
		expect(ring(el, 'p-row')).toBe(paint(row));
	});

	it('leaves the child rows of a selected row on the surface', async () => {
		el = await fixture(`<nldd-list>
			<nldd-list-item id="parent" button selected expanded>
				${probe('p-parent')}
				<nldd-list-item slot="children" button>${probe('p-child')}</nldd-list-item>
			</nldd-list-item>
			<nldd-list-item button>${probe('p-plain')}</nldd-list-item>
		</nldd-list>`);
		const rows = [...el.querySelectorAll('nldd-list-item')] as HTMLElement[];
		await Promise.all(rows.map((row) => waitForUpdate(row)));
		expect(ring(el, 'p-parent')).not.toBe(ring(el, 'p-plain'));
		expect(ring(el, 'p-child')).toBe(ring(el, 'p-plain'));
	});

	it('hands a ring the fill of a hovered segment', async () => {
		el = await fixture(`<nldd-list><nldd-list-item>
			<nldd-list-item-segment id="segment" button>${probe('p-segment')}</nldd-list-item-segment>
		</nldd-list-item></nldd-list>`);
		const segment = el.querySelector('#segment') as HTMLElement;
		await waitForUpdate(segment);
		const control = segment.shadowRoot!.querySelector('.list-item-segment')!;
		await userEvent.hover(control);
		const fill = getComputedStyle(control, '::before').backgroundColor;
		expect(fill).not.toBe('rgba(0, 0, 0, 0)');
		expect(ring(el, 'p-segment')).toBe(fill);
	});

	it('strips a javascript: href, and keeps a data: href only with download', async () => {
		el = await fixture('<nldd-list-item href="javascript:alert(1)"><nldd-text-cell><p>Aanvraag A-1042</p></nldd-text-cell></nldd-list-item>');
		const href = () => el.shadowRoot!.querySelector('a')?.getAttribute('href') ?? null;
		expect(href()).toBeNull();
		el.setAttribute('href', 'data:text/csv,a');
		await (el as NLDDListItem).updateComplete;
		expect(href()).toBeNull();
		el.setAttribute('download', 'f.csv');
		await (el as NLDDListItem).updateComplete;
		expect(href()).toBe('data:text/csv,a');
		el.removeAttribute('download');
		await (el as NLDDListItem).updateComplete;
		expect(href()).toBeNull();
	});
});
