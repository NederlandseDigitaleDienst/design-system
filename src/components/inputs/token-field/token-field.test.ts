import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './token-field.js';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import { loadTokens } from '../../../test-tokens.js';

type TokenFieldEl = HTMLElement & {
	values: string[];
	_isOpen: boolean;
	_addValue(v: string): void;
	_removeValue(v: string): void;
	_togglePicker(): void;
	_handleBlur(e: FocusEvent): void;
	setCustomValidity(message: string): void;
	internals: ElementInternals;
};

// The menu under the field: on a small screen the options are in a sheet, which
// token-field.sheet.test.ts covers.
const ownViewport = { width: window.innerWidth, height: window.innerHeight };
beforeAll(() => page.viewport(1280, 800));
afterAll(() => page.viewport(ownViewport.width, ownViewport.height));

describe('nldd-token-field', () => {
	let el: TokenFieldEl;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error and exposes the inline input', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags" allow-custom></nldd-token-field>');
		expect(el.shadowRoot).toBeTruthy();
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeTruthy();
	});

	it('houdt het validatie-icoon bovenin zodra het veld meerdere rijen wordt', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Landen" valid style="width: 300px"></nldd-token-field>');
		el.values = ['Nederland', 'België', 'Duitsland', 'Luxemburg'];
		await waitForUpdate(el);
		const area = el.shadowRoot!.querySelector('.token-field__validation-icon-area')!.getBoundingClientRect();
		const field = el.shadowRoot!.querySelector('.token-field')!.getBoundingClientRect();
		// The field wrapped, so a centered icon would sit well below its top edge.
		expect(field.height).toBeGreaterThan(area.height * 1.5);
		expect(area.top - field.top).toBeLessThan(area.height / 2);
	});

	it('renders a dismissible token per value', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags"></nldd-token-field>');
		el.values = ['a', 'b'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelectorAll('nldd-token').length).toBe(2);
	});

	it('seeds values from a comma-separated attribute (whitespace trimmed, blanks dropped)', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags" values=" a , ,b, c "></nldd-token-field>');
		await waitForUpdate(el);
		expect(el.values).toEqual(['a', 'b', 'c']);
	});

	it('uses the slotted menu-item text as the token label', async () => {
		el = await fixture(`
			<nldd-token-field accessible-label="Tags">
				<nldd-menu>
					<nldd-menu-item value="a" text="Alpha"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		el.values = ['a'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('text')).toBe('Alpha');
	});

	it('names each dismiss button after its token', async () => {
		el = await fixture(`
			<nldd-token-field accessible-label="Tags">
				<nldd-menu>
					<nldd-menu-item value="a" text="Alpha"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		el.values = ['a'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('dismiss-text')).toBe('Verwijder "Alpha"');
	});

	it('falls back to the raw value when no matching option exists', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags"></nldd-token-field>');
		el.values = ['x'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('text')).toBe('x');
	});

	it('dismissing a token drops the value and fires change', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags"></nldd-token-field>');
		el.values = ['a', 'b'];
		await waitForUpdate(el);
		let detail: { values: string[] } | null = null;
		el.addEventListener('change', (e) => {
			detail = (e as CustomEvent<{ values: string[] }>).detail;
		});
		el._removeValue('a');
		await waitForUpdate(el);
		expect(el.values).toEqual(['b']);
		expect(detail).toEqual({ values: ['b'] });
	});

	it('announces an added and a removed token by its label, not a values set by the app', async () => {
		el = await fixture(`
			<nldd-token-field accessible-label="Landen">
				<nldd-menu>
					<nldd-menu-item value="nl" text="Nederland"></nldd-menu-item>
					<nldd-menu-item value="be" text="België"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		const region = el.shadowRoot!.querySelector('.token-field__announcer')!;
		const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		expect(region.getAttribute('role')).toBe('status');

		el.values = ['be'];
		await waitForUpdate(el);
		await frames();
		expect(region.textContent).toBe('');

		el._addValue('nl');
		await frames();
		expect(region.textContent).toBe('Nederland toegevoegd');

		el._removeValue('be');
		await frames();
		expect(region.textContent).toBe('België verwijderd');
	});

	it('dedupes on add', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags"></nldd-token-field>');
		el.values = ['a'];
		el._addValue('a');
		expect(el.values).toEqual(['a']);
	});

	it('hides the input when no options remain and custom is not allowed', async () => {
		el = await fixture(`
			<nldd-token-field accessible-label="Tags">
				<nldd-menu>
					<nldd-menu-item value="a" text="Alpha"></nldd-menu-item>
					<nldd-menu-item value="b" text="Beta"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		el.values = ['a', 'b'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
	});

	it('keeps the input visible when custom values are allowed', async () => {
		el = await fixture(`
			<nldd-token-field accessible-label="Tags" allow-custom>
				<nldd-menu>
					<nldd-menu-item value="a" text="Alpha"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		el.values = ['a'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeTruthy();
	});

	it('keeps the placeholder on the input, also with tokens present', async () => {
		el = await fixture('<nldd-token-field accessible-label="Tags" allow-custom placeholder="Voeg toe…"></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		expect(input.getAttribute('placeholder')).toBe('Voeg toe…');
		el.values = ['a'];
		await waitForUpdate(el);
		expect(input.getAttribute('placeholder')).toBe('Voeg toe…');
	});

	// — Menu wiring (F2) ——————————————————————————————————————————————————————

	const withMenu = () => fixture<TokenFieldEl>(`
		<nldd-token-field accessible-label="Landen">
			<nldd-menu variant="listbox">
				<nldd-menu-item value="nl" text="Nederland"></nldd-menu-item>
				<nldd-menu-item value="be" text="België"></nldd-menu-item>
			</nldd-menu>
		</nldd-token-field>
	`);

	it('selecting an option adds it as a token and fires change', async () => {
		el = await withMenu();
		await waitForUpdate(el);
		let detail: { values: string[] } | null = null;
		el.addEventListener('change', (e) => {
			detail = (e as CustomEvent<{ values: string[] }>).detail;
		});
		el.querySelector('nldd-menu-item[value="be"]')!
			.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['be']);
		expect(detail).toEqual({ values: ['be'] });
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('text')).toBe('België');
	});

	it('hides options that are already selected from the menu', async () => {
		el = await withMenu();
		el.values = ['nl'];
		await waitForUpdate(el);
		expect(el.querySelector('nldd-menu-item[value="nl"]')!.hasAttribute('hidden')).toBe(true);
		expect(el.querySelector('nldd-menu-item[value="be"]')!.hasAttribute('hidden')).toBe(false);
	});

	it('reveals an option again when its token is removed', async () => {
		el = await withMenu();
		el.values = ['nl'];
		await waitForUpdate(el);
		el._removeValue('nl');
		await waitForUpdate(el);
		expect(el.querySelector('nldd-menu-item[value="nl"]')!.hasAttribute('hidden')).toBe(false);
	});

	// — Comma-separated custom input ——————————————————————————————————————————

	const typeInto = async (input: HTMLInputElement, value: string) => {
		input.value = value;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
	};

	it('splits comma-separated custom input into tokens, keeping the trailing part', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'a@x.com, b@y.com');
		expect(el.values).toEqual(['a@x.com']);
		expect(input.value.trim()).toBe('b@y.com');
	});

	it('commits a token on a trailing comma and clears the input', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'hello,');
		expect(el.values).toEqual(['hello']);
		expect(input.value).toBe('');
	});

	it('does not treat commas as separators without allow-custom', async () => {
		el = await withMenu(); // has options (so the input renders), no allow-custom
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'a,b');
		expect(el.values).toEqual([]);
	});

	// — Commit on blur ————————————————————————————————————————————————————————————

	it('commits free-typed text on blur (allow-custom)', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'a@x.com');
		el._handleBlur(new FocusEvent('blur'));
		await waitForUpdate(el);
		expect(el.values).toEqual(['a@x.com']);
		expect(input.value).toBe('');
	});

	it('does not commit on blur without allow-custom', async () => {
		el = await withMenu(); // options only, no allow-custom
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'freeform');
		el._handleBlur(new FocusEvent('blur'));
		await waitForUpdate(el);
		expect(el.values).toEqual([]);
	});

	// — Picker button ——————————————————————————————————————————————————————————

	it('renders a picker button and toggles the menu with it', async () => {
		el = await withMenu();
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__picker nldd-icon-button')).toBeTruthy();
		el._togglePicker();
		await waitForUpdate(el);
		expect(el._isOpen).toBe(true);
		el._togglePicker();
		await waitForUpdate(el);
		expect(el._isOpen).toBe(false);
	});

	it('keeps the menu under the input row when the picker opens it', async () => {
		el = await withMenu();
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu') as HTMLElement & { anchorElement: Element | null };
		const anchors: (Element | null)[] = [];
		const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(menu), 'anchorElement')!;
		Object.defineProperty(menu, 'anchorElement', {
			configurable: true,
			get: () => descriptor.get!.call(menu),
			set: (value: Element | null) => { anchors.push(value); descriptor.set!.call(menu, value); },
		});
		// The second time: the first open already moved it off the host.
		for (let i = 0; i < 3; i++) {
			el._togglePicker();
			await waitForUpdate(el);
		}
		expect(el._isOpen).toBe(true);
		expect(anchors).not.toContain(el);
		expect(menu.anchorElement).not.toBe(el);
	});

	it('highlights the first option when the menu opens', async () => {
		el = await withMenu();
		await waitForUpdate(el);
		el._togglePicker();
		await waitForUpdate(el);
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
		expect(el.querySelector('nldd-menu-item[highlighted]')?.getAttribute('value')).toBe('nl');
	});

	it('reacts to a values change without a change-in-update warning', async () => {
		// Regression: reacting to a values change in updated() re-syncs the menu,
		// which sets reactive state (_activeOption, as filter() re-seats the
		// highlight) after the update completed — tripping Lit's change-in-update
		// warning. The reaction now runs in willUpdate() so it folds into the same
		// cycle. Menu must be present: the sync is what touches the state.
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		el = await fixture<TokenFieldEl>(`
			<nldd-token-field accessible-label="Tags">
				<nldd-menu>
					<nldd-menu-item value="a" text="Alpha"></nldd-menu-item>
					<nldd-menu-item value="b" text="Bravo"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		el.values = ['a']; // a values change with a menu present re-syncs the menu
		await waitForUpdate(el);
		const warnedInUpdate = warn.mock.calls.some((args) =>
			args.some((a) => typeof a === 'string' && a.includes('scheduled an update')),
		);
		warn.mockRestore();
		expect(warnedInUpdate).toBe(false);
	});

	it('renders no picker for a free-text field without a menu', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__picker')).toBeNull();
	});

	const pressEnter = (input: HTMLInputElement) =>
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

	it('commits a custom value on Enter with no menu', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'test 3');
		pressEnter(input);
		await waitForUpdate(el);
		expect(el.values).toEqual(['test 3']);
	});

	it('commits a custom value on Enter when the menu has no matching option', async () => {
		el = await fixture<TokenFieldEl>(`
			<nldd-token-field accessible-label="Landen" allow-custom>
				<nldd-menu variant="listbox">
					<nldd-menu-item value="nl" text="Nederland"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		await typeInto(input, 'xyz'); // matches no option → menu closes
		pressEnter(input);
		await waitForUpdate(el);
		expect(el.values).toEqual(['xyz']);
	});

	// — Form participation (F3) ————————————————————————————————————————————————

	it('submits one form entry per token value', async () => {
		const form = document.createElement('form');
		const field = document.createElement('nldd-token-field') as TokenFieldEl;
		field.setAttribute('name', 'landen');
		form.appendChild(field);
		document.body.appendChild(form);
		field.values = ['nl', 'be'];
		await waitForUpdate(field);
		expect(new FormData(form).getAll('landen')).toEqual(['nl', 'be']);
		form.remove();
	});

	// — Keyboard navigation (F3) ———————————————————————————————————————————————

	it('Backspace focuses the last token, a second removes it and returns to the input', async () => {
		el = await withMenu();
		el.values = ['nl'];
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		const token = el.shadowRoot!.querySelectorAll('nldd-token')[0];
		expect(el.shadowRoot!.activeElement).toBe(token); // focused, not removed
		expect(el.values).toEqual(['nl']);
		token.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.values).toEqual([]);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.token-field__input'));
	});

	it('removes a token on Backspace while the token is focused', async () => {
		el = await withMenu();
		el.values = ['nl', 'be'];
		await waitForUpdate(el);
		const token = el.shadowRoot!.querySelectorAll('nldd-token')[0];
		token.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['be']);
	});

	// — Roving focus / single tab stop when the input is hidden ————————————————

	it('keeps one tab stop when the input is hidden (roving token, controls not tabbable)', async () => {
		el = await withMenu();
		el.values = ['nl', 'be']; // both options taken, no custom -> input hidden
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
		const tokens = [...el.shadowRoot!.querySelectorAll('nldd-token')];
		expect(tokens.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1']);
		for (const t of tokens) {
			expect(t.hasAttribute('roving')).toBe(true);
			const control = t.shadowRoot!.querySelector('nldd-icon-button')!;
			expect(control.hasAttribute('no-tab')).toBe(true);
			expect(control.shadowRoot!.querySelector('.icon-button')!.getAttribute('tabindex')).toBe('-1');
		}
	});

	it('focus() lands on the roving token when the input is hidden', async () => {
		el = await withMenu();
		el.values = ['nl', 'be'];
		await waitForUpdate(el);
		el.focus();
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelectorAll('nldd-token')[0]);
	});

	it('Backspace keeps focus on a token when the input stays hidden', async () => {
		// No menu and no custom input: the input never shows, so deleting must not
		// drop focus to the body — it steps onto the token now at this position.
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags"></nldd-token-field>');
		el.values = ['a', 'b', 'c'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
		const token = el.shadowRoot!.querySelector<HTMLElement>('nldd-token')!;
		token.focus();
		token.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.values).toEqual(['b', 'c']);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelectorAll('nldd-token')[0]);
	});

	it('resets the roving tab stop to the first token after focus leaves the field', async () => {
		el = await withMenu();
		el.values = ['nl', 'be']; // both options taken -> input hidden, roving active
		await waitForUpdate(el);
		const tokens = () => [...el.shadowRoot!.querySelectorAll('nldd-token')];
		// Move the roving stop to the second token.
		tokens()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await waitForUpdate(el);
		expect(tokens().map((t) => t.getAttribute('tabindex'))).toEqual(['-1', '0']);
		// Focus an element outside the field: the stop returns to the first token.
		const outside = document.createElement('button');
		document.body.appendChild(outside);
		outside.focus();
		await new Promise<void>((r) => queueMicrotask(() => r()));
		await waitForUpdate(el);
		expect(tokens().map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1']);
		outside.remove();
	});

	it('clicking empty space focuses the last token when the input is hidden', async () => {
		el = await withMenu();
		el.values = ['nl', 'be']; // all options taken -> input hidden
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
		el.shadowRoot!.querySelector('.token-field')!
			.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelectorAll('nldd-token')[1]);
	});

	it('Delete on a token moves focus to the token that took its place', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags" allow-custom></nldd-token-field>');
		el.values = ['a', 'b', 'c'];
		await waitForUpdate(el);
		const tokens = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('nldd-token')];
		tokens()[1].focus();
		tokens()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
		await waitForUpdate(el);
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.values).toEqual(['a', 'c']);
		expect(el.shadowRoot!.activeElement).toBe(tokens()[1]); // 'c' shifted into index 1
	});

	it('Backspace on the last token returns focus to the input', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags" allow-custom></nldd-token-field>');
		el.values = ['a', 'b', 'c'];
		await waitForUpdate(el);
		const tokens = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('nldd-token')];
		tokens()[2].focus();
		tokens()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.values).toEqual(['a', 'b']);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.token-field__input'));
	});

	it('ArrowLeft at the start of an empty email input steps onto the last token', async () => {
		// type="email" inputs expose no caret (selectionStart is null); an empty value
		// must still count as "at the start" so ArrowLeft steps into the tokens.
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" type="email" allow-custom></nldd-token-field>');
		el.values = ['a@x.com', 'b@y.com'];
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelectorAll('nldd-token')[1]);
	});

	// — Menu-control tokens (token-control="menu") ————————————————————————————

	const withTokenMenu = () => fixture<TokenFieldEl>(`
		<nldd-token-field accessible-label="Landen" token-control="menu">
			<nldd-menu variant="listbox">
				<nldd-menu-item value="nl" text="Nederland"></nldd-menu-item>
				<nldd-menu-item value="be" text="België"></nldd-menu-item>
			</nldd-menu>
			<nldd-token slot="template">
				<nldd-menu slot="menu">
					<nldd-menu-item value="remove" text="Verwijder" destructive></nldd-menu-item>
				</nldd-menu>
			</nldd-token>
			<nldd-token slot="template" data-value="nl">
				<nldd-menu slot="menu">
					<nldd-menu-item value="capital" text="Hoofdstad"></nldd-menu-item>
					<nldd-menu-item value="remove" text="Verwijder" destructive></nldd-menu-item>
				</nldd-menu>
			</nldd-token>
		</nldd-token-field>
	`);

	it('token-control="menu" clones the shared menu, and the data-value override where present', async () => {
		el = await withTokenMenu();
		el.values = ['nl', 'be'];
		await waitForUpdate(el);
		const tokens = [...el.shadowRoot!.querySelectorAll('nldd-token')];
		expect(tokens.map((t) => t.getAttribute('control'))).toEqual(['menu', 'menu']);
		const textsFor = (t: Element) => [...t.querySelectorAll('nldd-menu[slot="menu"] nldd-menu-item')]
			.map((i) => i.getAttribute('text'));
		expect(textsFor(tokens[0])).toEqual(['Hoofdstad', 'Verwijder']); // nl: override
		expect(textsFor(tokens[1])).toEqual(['Verwijder']); // be: shared default
	});

	it('selecting a token menu action fires token-action with the value and action', async () => {
		el = await withTokenMenu();
		el.values = ['nl', 'be'];
		await waitForUpdate(el);
		let detail: { value: string; action: string } | null = null;
		el.addEventListener('token-action', (e) => {
			detail = (e as CustomEvent<{ value: string; action: string }>).detail;
		});
		const beToken = [...el.shadowRoot!.querySelectorAll('nldd-token')]
			.find((t) => t.getAttribute('data-value') === 'be')!;
		(beToken.querySelector('nldd-menu-item[value="remove"]') as HTMLElement & { select(): void }).select();
		expect(detail).toEqual({ value: 'be', action: 'remove' });
	});

	it('an app-driven removal from a token menu moves focus to the next token', async () => {
		el = await withTokenMenu();
		el.values = ['nl', 'be'];
		await waitForUpdate(el);
		el.addEventListener('token-action', (e) => {
			const { value, action } = (e as CustomEvent<{ value: string; action: string }>).detail;
			if (action === 'remove') el.values = el.values.filter((v) => v !== value);
		});
		const tokens = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('nldd-token')];
		tokens()[0].focus(); // focus the 'nl' token, then remove it via its menu
		tokens()[0].querySelector<HTMLElement & { select(): void }>('nldd-menu-item[value="remove"]')!.select();
		await waitForUpdate(el);
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.values).toEqual(['be']);
		expect(el.shadowRoot!.activeElement).toBe(tokens()[0]); // 'be' shifted into index 0
	});

	it('an open token\'s expanded state does not leak onto another when one is removed', async () => {
		// Keyed rendering: tokens are not reused by position, so removing an "open"
		// (expanded) token can't carry that state onto the token that shifts into its slot.
		el = await withTokenMenu();
		el.values = ['nl', 'be', 'de'];
		await waitForUpdate(el);
		const tokenFor = (v: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>('nldd-token')]
			.find((t) => t.dataset.value === v)!;
		(tokenFor('be') as HTMLElement & { _expanded: boolean })._expanded = true; // its menu is "open"
		await waitForUpdate(el);
		const deBefore = tokenFor('de');
		el.values = ['nl', 'de']; // remove the expanded 'be'
		await waitForUpdate(el);
		const deAfter = tokenFor('de');
		expect(deAfter).toBe(deBefore); // same element (kept, not reused/recreated)
		expect(deAfter.hasAttribute('expanded')).toBe(false); // no stale open state leaked
	});

	it('re-clones a token menu when its template prototype changes at runtime', async () => {
		el = await withTokenMenu();
		el.values = ['be']; // 'be' uses the shared prototype (["Verwijder"])
		await waitForUpdate(el);
		const menuTexts = () => [...el.shadowRoot!.querySelectorAll('nldd-token nldd-menu[slot="menu"] nldd-menu-item')]
			.map((i) => i.getAttribute('text'));
		expect(menuTexts()).toEqual(['Verwijder']);
		// Add an action to the shared prototype at runtime; the observer re-clones it.
		const proto = el.querySelector('nldd-token[slot="template"]:not([data-value]) nldd-menu[slot="menu"]')!;
		const extra = document.createElement('nldd-menu-item');
		extra.setAttribute('value', 'edit');
		extra.setAttribute('text', 'Bewerken');
		proto.insertBefore(extra, proto.firstChild);
		await new Promise((r) => setTimeout(r, 0)); // let the MutationObserver fire
		await waitForUpdate(el);
		expect(menuTexts()).toEqual(['Bewerken', 'Verwijder']);
	});

	// — Duplicate values (F…) —————————————————————————————————————————————————

	it('dedupes values on set so the keyed render never gets duplicate keys', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags" allow-custom></nldd-token-field>');
		el.values = ['a', 'a', 'b', 'a'];
		await waitForUpdate(el);
		expect(el.values).toEqual(['a', 'b']);
		expect([...el.shadowRoot!.querySelectorAll<HTMLElement>('nldd-token')].map((t) => t.dataset.value))
			.toEqual(['a', 'b']);
	});

	it('dedupes values seeded from the comma-separated attribute', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Tags" values="a, a, b, a"></nldd-token-field>');
		await waitForUpdate(el);
		expect(el.values).toEqual(['a', 'b']);
	});

	// — Accessibility: host name + list grouping —————————————————————————————————

	it('gives the host a group role and a name that survive the input being hidden', async () => {
		el = await withMenu(); // accessible-label="Landen", options nl/be
		el.values = ['nl', 'be']; // both taken -> input (and its aria-label) gone
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
		const internals = (el as unknown as { internals: ElementInternals }).internals;
		expect(internals.role).toBe('group');
		expect(internals.ariaLabel).toBe('Landen');
		expect(el.shadowRoot!.querySelector('[role="list"]')).not.toBeNull();
		expect([...el.shadowRoot!.querySelectorAll('nldd-token')].every((t) => t.getAttribute('role') === 'listitem'))
			.toBe(true);
	});

	it('a removable token announces that it can be removed via its accessible name', async () => {
		el = await withMenu(); // 'nl' -> "Nederland"
		el.values = ['nl'];
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('aria-label'))
			.toBe('Nederland, verwijderbaar');
	});

	// — Readonly & required (F3.5) —————————————————————————————————————————————

	it('readonly hides the input and picker and makes tokens static', async () => {
		el = await withMenu();
		el.values = ['nl'];
		(el as unknown as { readonly: boolean }).readonly = true;
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.token-field__input')).toBeNull();
		expect(el.shadowRoot!.querySelector('.token-field__picker')).toBeNull();
		expect(el.shadowRoot!.querySelector('nldd-token')!.getAttribute('control')).toBeNull();
	});

	it('disabled: tokens leave the tab order and keyboard removal is inert', async () => {
		el = await withMenu();
		el.values = ['nl', 'be'];
		(el as unknown as { disabled: boolean }).disabled = true;
		await waitForUpdate(el);
		const tokens = [...el.shadowRoot!.querySelectorAll('nldd-token')];
		expect(tokens.every((t) => t.getAttribute('tabindex') === null)).toBe(true);
		tokens[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['nl', 'be']); // not removable while disabled
	});

	it('a free-text field with no slotted menu is not exposed as a combobox', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="E-mail" allow-custom></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('.token-field__input')!;
		expect(input.getAttribute('role')).toBeNull();
		expect(input.hasAttribute('aria-controls')).toBe(false);
		expect(input.hasAttribute('aria-haspopup')).toBe(false);
	});

	it('is invalid when required and empty, valid once a token is added', async () => {
		const form = document.createElement('form');
		const field = document.createElement('nldd-token-field') as TokenFieldEl;
		field.setAttribute('name', 'landen');
		field.setAttribute('required', '');
		form.appendChild(field);
		document.body.appendChild(form);
		await waitForUpdate(field);
		expect(form.checkValidity()).toBe(false);
		field.values = ['nl'];
		await waitForUpdate(field);
		expect(form.checkValidity()).toBe(true);
		form.remove();
	});

	it('keeps a custom reason through the next render', async () => {
		const field = document.createElement('nldd-token-field') as TokenFieldEl;
		document.body.appendChild(field);
		await waitForUpdate(field);
		field.setCustomValidity('Kies een land in de EU.');
		field.values = ['nl'];
		await waitForUpdate(field);
		expect(field.internals.validity.customError).toBe(true);
		expect(field.internals.validationMessage).toBe('Kies een land in de EU.');
		field.remove();
	});

});

// Same as nldd-combo-box: options a server slots in after the keystroke open
// the menu that the keystroke, with nothing to show yet, left shut.
describe('nldd-token-field options that arrive after the keystroke', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const setup = async () => {
		el = await fixture(`
			<nldd-token-field allow-custom accessible-label="Ontvangers">
				<nldd-menu></nldd-menu>
			</nldd-token-field>
		`);
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		return { input, menu: el.querySelector('nldd-menu')! };
	};

	const type = async (input: HTMLInputElement, text: string) => {
		input.value = text;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
	};

	const arrive = async (menu: Element) => {
		const item = document.createElement('nldd-menu-item') as HTMLElement & { text: string; value: string };
		item.text = 'Tim de Vries';
		item.value = 't.devries@example.org';
		menu.append(item);
		await new Promise((resolve) => setTimeout(resolve, 0));
		await waitForUpdate(el);
		return item;
	};

	it('opens when the options arrive after the keystroke', async () => {
		const { input, menu } = await setup();
		await type(input, 'ti');
		expect(menu.matches(':popover-open')).toBe(false);
		await arrive(menu);
		expect(menu.matches(':popover-open')).toBe(true);
	});

	it('stays shut when the user pressed Escape before they arrived', async () => {
		const { input, menu } = await setup();
		await type(input, 'ti');
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await arrive(menu);
		expect(menu.matches(':popover-open')).toBe(false);
	});

	it('does not open on its own when nothing was typed', async () => {
		const { menu } = await setup();
		await arrive(menu);
		expect(menu.matches(':popover-open')).toBe(false);
	});

	it('closes again when the options it showed go away', async () => {
		const { input, menu } = await setup();
		await type(input, 'ti');
		const item = await arrive(menu);
		expect(menu.matches(':popover-open')).toBe(true);
		item.remove();
		await new Promise((resolve) => setTimeout(resolve, 0));
		await waitForUpdate(el);
		expect(menu.matches(':popover-open')).toBe(false);
	});
});

// A server that searched on the e-mail address returns "Tim de Vries" for
// "vries@". The field must not hide that match because the name does not
// contain what was typed.
describe('nldd-token-field no-filter', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const typeServerQuery = async (attrs: string) => {
		el = await fixture(`
			<nldd-token-field accessible-label="Ontvanger" ${attrs}>
				<nldd-menu>
					<nldd-menu-item text="Tim de Vries" value="t1"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		input.value = 'vries@';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
		return el.querySelector('nldd-menu-item')!;
	};

	it('hides an option without the typed text by default', async () => {
		const item = await typeServerQuery('');
		expect(item.hasAttribute('hidden')).toBe(true);
	});

	it('keeps the input with no-filter when a search brings nothing', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field no-filter accessible-label="Tags"><nldd-menu><nldd-menu-item text="Een" value="1"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		el.querySelector('nldd-menu')!.replaceChildren();
		await waitForUpdate(el);
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(input);
	});

	it('shows a hidden option again once it stands for another value', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field no-filter values="nl" accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="Italië" value="it"></nldd-menu-item></nldd-menu></nldd-token-field>');
		const [first, second] = el.querySelectorAll('nldd-menu-item');
		await expect.poll(() => first.hidden).toBe(true);
		Object.assign(first, { text: 'Frankrijk', value: 'fr' });
		Object.assign(second, { text: 'Nederland', value: 'nl' });
		await expect.poll(() => [first.hidden, second.hidden]).toEqual([false, true]);
	});

	it('keeps the highlight when another option gets another text', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field no-filter accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="België" value="be"></nldd-menu-item><nldd-menu-item text="Duitsland" value="de"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		const items = [...el.querySelectorAll('nldd-menu-item')];
		const highlighted = () => items.filter((item) => item.hasAttribute('highlighted')).map((item) => item.value);
		items[2].text = 'Duitsland (4)';
		await waitForUpdate(el);
		expect(highlighted()).toEqual([]);
		expect(input.ariaActiveDescendantElement ?? null).toBeNull();
		const press = () => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
		input.focus();
		press();
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		await expect.poll(highlighted).toEqual(['nl']);
		press();
		await expect.poll(highlighted).toEqual(['be']);
		items[2].text = 'Duitsland (5)';
		await waitForUpdate(el);
		expect(highlighted()).toEqual(['be']);
	});

	it('says the option that is highlighted once the app renamed the one before', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="Duitsland" value="de"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		const [first, second] = el.querySelectorAll('nldd-menu-item');
		input.focus();
		input.value = 'land';
		input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		await expect.poll(() => input.ariaActiveDescendantElement ?? null).toBe(first);
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		first.text = 'Oranje';
		await expect.poll(() => first.hidden).toBe(true);
		await expect.poll(() => input.ariaActiveDescendantElement ?? null).toBe(second);
		expect(second.hasAttribute('highlighted')).toBe(true);
	});

	it('takes the highlight off an option that becomes a chosen value', async () => {
		el = await fixture<TokenFieldEl>('<nldd-token-field no-filter values="it" accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item><nldd-menu-item text="Duitsland" value="de"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		const [first, second] = el.querySelectorAll('nldd-menu-item');
		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		await expect.poll(() => input.ariaActiveDescendantElement ?? null).toBe(first);
		Object.assign(first, { text: 'Italië', value: 'it' });
		await expect.poll(() => first.hidden).toBe(true);
		expect(first.hasAttribute('highlighted')).toBe(false);
		await expect.poll(() => input.ariaActiveDescendantElement ?? null).toBe(second);
	});

	it('leaves the option visible with no-filter', async () => {
		const item = await typeServerQuery('no-filter');
		expect(item.hasAttribute('hidden')).toBe(false);
	});
});

// Typing an option's label in full means that option. Its value becomes the
// token, so the form sends "be" and not the label "België".
describe('nldd-token-field typed option labels', () => {
	let el: HTMLElement & { values: string[] };

	afterEach(() => {
		if (el) cleanup(el);
	});

	const setup = async (attrs = '') => {
		el = await fixture(`
			<nldd-token-field allow-custom accessible-label="Landen" ${attrs}>
				<nldd-menu>
					<nldd-menu-item text="Nederland" value="nl"></nldd-menu-item>
					<nldd-menu-item text="België" value="be"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		return input;
	};

	const type = async (input: HTMLInputElement, text: string) => {
		input.value = text;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
	};

	it('takes the option value on Enter', async () => {
		const input = await setup();
		await type(input, 'belgië');
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['be']);
	});

	it('takes the option value when focus leaves', async () => {
		const input = await setup();
		await type(input, 'België');
		input.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['be']);
	});

	it('does not take a disabled option', async () => {
		const input = await setup();
		el.querySelector<HTMLElement & { disabled: boolean }>('[value="be"]')!.disabled = true;
		await type(input, 'België');
		input.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['België']);
	});

	it('takes the option value for a part before a comma', async () => {
		const input = await setup();
		await type(input, 'België, Luxemburg,');
		expect(el.values).toEqual(['be', 'Luxemburg']);
	});

	it('adds no second token for an option already chosen', async () => {
		const input = await setup('values="be"');
		await type(input, 'België');
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		await waitForUpdate(el);
		expect(el.values).toEqual(['be']);
	});
});

describe('nldd-token-field in a narrow column', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => {
		removeTokens = loadTokens();
	});

	afterEach(() => {
		if (el) cleanup(el);
		removeTokens();
	});

	for (const width of [160, 200]) {
		it(`houdt het invoergebied binnen een veld van ${width}px`, async () => {
			el = await fixture(`<div style="width: ${width}px"><nldd-token-field accessible-label="Teams"><nldd-menu><nldd-menu-item text="Team Beleid"></nldd-menu-item></nldd-menu></nldd-token-field></div>`);
			const field = el.querySelector('nldd-token-field') as HTMLElement;
			await waitForUpdate(field);
			const area = field.shadowRoot!.querySelector('.token-field__input-area')!;
			expect(area).not.toBeNull();

			expect(area.getBoundingClientRect().right).toBeLessThanOrEqual(field.getBoundingClientRect().right + 0.5);
		});
	}
});

// The native `input` is composed, and would reach a listener on the field as a
// second one without a value.
describe('nldd-token-field: one input per keystroke', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	it('sends one input, with the value', async () => {
		el = await fixture('<nldd-token-field accessible-label="Naam" allow-custom><nldd-menu></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const details: unknown[] = [];
		el.addEventListener('input', (e: Event) => details.push((e as CustomEvent).detail));
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		const type = async (value: string) => {
			input.value = value;
			input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
			await waitForUpdate(el);
		};
		await type('t');
		expect(details).toEqual([{ value: 't' }]);
		await type('tim,');
		expect(details).toEqual([{ value: 't' }, { value: '' }]);
	});
});

describe('nldd-token-field: active descendant on a choice', () => {
	it.each([
		['a click', (option: HTMLElement) => option.click()],
		['a typed comma', (_option: HTMLElement, input: HTMLInputElement) => {
			input.value = 'Nederland,';
			input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		}],
		['a value from the app', (_option: HTMLElement, _input: HTMLInputElement, el: TokenFieldEl) => { el.values = ['nl']; }],
	])('lets go of the option before %s hides it', async (_name, choose) => {
		const el = await fixture<TokenFieldEl & { _openMenu(): void }>(`
			<nldd-token-field accessible-label="Landen" allow-custom>
				<nldd-menu>
					<nldd-menu-item value="nl" text="Nederland"></nldd-menu-item>
					<nldd-menu-item value="be" text="België"></nldd-menu-item>
				</nldd-menu>
			</nldd-token-field>
		`);
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		const option = el.querySelector<HTMLElement>('nldd-menu-item')!;
		el._openMenu();
		await vi.waitFor(() => expect(input.ariaActiveDescendantElement).toBe(option));

		let atHide: Element | null | undefined;
		const setAttribute = option.setAttribute.bind(option);
		option.setAttribute = (name, value) => {
			if (name === 'hidden') atHide = input.ariaActiveDescendantElement;
			setAttribute(name, value);
		};
		choose(option, input, el);
		await vi.waitFor(() => expect(option.hidden).toBe(true));

		expect(el.values).toEqual(['nl']);
		expect(atHide).toBeNull();
		cleanup(el);
	});
});

describe('nldd-token-field opened with a tap, with the menu under the field', () => {
	let el: TokenFieldEl;

	beforeEach(_resetInputModalityForTesting);
	afterEach(() => {
		cleanup(el);
		_resetInputModalityForTesting();
	});

	it('highlights nothing, and Enter takes only an option typed in full', async () => {
		el = await fixture('<nldd-token-field accessible-label="Landen"><nldd-menu><nldd-menu-item value="ne" text="Niger"></nldd-menu-item><nldd-menu-item value="ng" text="Nigeria"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		input.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
		const type = async (value: string) => {
			input.focus();
			input.value = value;
			input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
			await vi.waitFor(() => expect(el._isOpen).toBe(true));
			await waitForUpdate(el);
			expect(el.querySelector('[highlighted]')).toBeNull();
			input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true }));
			await vi.waitFor(() => expect(el._isOpen).toBe(false));
		};
		await type('nig');
		expect(el.values).toEqual([]);
		await type('niger');
		expect(el.values).toEqual(['ne']);
	});
});

describe('nldd-token-field: a composition', () => {
	it('chooses nothing on the Enter that accepts it', async () => {
		const el = await fixture<HTMLElement>('<nldd-token-field accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		input.focus();
		input.value = 'ned';
		input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		const onChange = vi.fn();
		el.addEventListener('change', onChange);
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		await expect.poll(() => el.querySelector('nldd-menu-item')!.hasAttribute('highlighted')).toBe(true);
		const enter = (init: KeyboardEventInit) => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init }));
		enter({ isComposing: true });
		enter({ keyCode: 229 } as KeyboardEventInit);
		expect(onChange).not.toHaveBeenCalled();
		enter({});
		await expect.poll(() => onChange.mock.calls.length).toBe(1);
		cleanup(el);
	});
});

describe('nldd-token-field: another menu while the first is open', () => {
	it('opens the same one again after it was away for a moment', async () => {
		const el = await fixture<HTMLElement>('<nldd-token-field no-filter accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		const menu = el.querySelector('nldd-menu')!;
		input.focus();
		await userEvent.keyboard('n');
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		menu.remove();
		await expect.poll(() => el.shadowRoot!.querySelector('input')?.getAttribute('aria-expanded') ?? 'false').toBe('false');
		el.append(menu);
		await waitForUpdate(el);
		el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!.focus();
		await userEvent.keyboard('e');
		await expect.poll(() => menu.matches(':popover-open')).toBe(true);
		cleanup(el);
	});

	it('opens the new one on typing', async () => {
		const el = await fixture<HTMLElement>('<nldd-token-field accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('.token-field__input')!;
		const type = (text: string) => {
			input.value = text;
			input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		};
		input.focus();
		type('n');
		await expect.poll(() => el.querySelector('nldd-menu')!.matches(':popover-open')).toBe(true);
		await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true');
		const next = document.createElement('nldd-menu');
		next.innerHTML = '<nldd-menu-item text="Nepal" value="np"></nldd-menu-item>';
		el.querySelector('nldd-menu')!.replaceWith(next);
		await waitForUpdate(el);
		type('ne');
		await expect.poll(() => next.matches(':popover-open')).toBe(true);
		cleanup(el);
	});
});

describe('nldd-token-field – closed again within a frame', () => {
	it('marks no option in a menu that is closed by then', async () => {
		const el = await fixture<HTMLElement>('<nldd-token-field accessible-label="Land"><nldd-menu><nldd-menu-item text="Nederland" value="nl"></nldd-menu-item></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		const field = el as unknown as { _handleMenuToggle(open: boolean): void; _activeOption: Element | null };
		field._handleMenuToggle(true);
		field._handleMenuToggle(false);
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		expect(field._activeOption).toBeNull();
		expect(el.querySelector('[highlighted]')).toBeNull();
		cleanup(el);
	});
});
