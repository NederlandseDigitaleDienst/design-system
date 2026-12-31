import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { page } from 'vitest/browser';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import { loadTokens } from '../../../test-tokens.js';
import { fixture, cleanup, waitForUpdate, nextFrames } from '../../../test-utils.js';
import type { NLDDComboBox } from './combo-box.js';
import type { NLDDMenuItem } from '../../actions/menu/menu.js';
import './combo-box.js';
import '../token-field/token-field.js';
import '../../actions/menu/menu.js';

const item = (text: string, attributes = '') => `<nldd-menu-item text="${text}" ${attributes}></nldd-menu-item>`;

const inputOf = (field: Element) => field.shadowRoot!.querySelector('input')!;

async function type(field: HTMLElement, value: string): Promise<void> {
	const input = inputOf(field);
	input.focus();
	input.value = value;
	input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
	await waitForUpdate(field);
	await nextFrames();
	await waitForUpdate(field);
}

function press(field: HTMLElement, key: string): KeyboardEvent {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true });
	inputOf(field).dispatchEvent(event);
	return event;
}

/** The options from top to bottom, as they stand on screen. */
const onScreen = (field: HTMLElement) => Array.from(field.querySelectorAll<NLDDMenuItem>('nldd-menu-item'))
	.filter((option) => option.getBoundingClientRect().height > 0)
	.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
	.map((option) => option.text);

const active = (field: HTMLElement) => inputOf(field).ariaActiveDescendantElement as NLDDMenuItem | null;

// The menu under the field: on a small screen the options are in a sheet, which
// combo-box.sheet.test.ts covers.
const ownViewport = { width: window.innerWidth, height: window.innerHeight };
beforeAll(() => page.viewport(1280, 800));
afterAll(() => page.viewport(ownViewport.width, ownViewport.height));

describe('searching in a field with a list', () => {
	let unloadTokens: () => void;
	let el: HTMLElement;

	beforeEach(() => { unloadTokens = loadTokens(); });
	afterEach(() => {
		cleanup(el);
		unloadTokens();
	});

	const field = async (options: string, attributes = '', tag = 'nldd-combo-box') => {
		el = await fixture(`<${tag} accessible-label="Land" ${attributes}><nldd-menu>${options}</nldd-menu></${tag}>`);
		await waitForUpdate(el);
	};

	// An id does not resolve from the shadow root of the field, so the attribute
	// alone would pass this while a screen reader hears nothing.
	it.each(['nldd-combo-box', 'nldd-token-field'])('%s points at the active option, which has the role itself', async (tag) => {
		await field(item('Nederland') + item('Noorwegen', 'accessible-label="Koninkrijk Noorwegen"'), '', tag);
		await type(el, 'n');
		expect(active(el)!.text).toBe('Nederland');
		press(el, 'ArrowDown');
		await waitForUpdate(el);
		const option = active(el)!;
		expect(option.text).toBe('Noorwegen');
		expect(option.getAttribute('role')).toBe('option');
		expect(option.getAttribute('aria-label')).toBe('Koninkrijk Noorwegen');
		expect(option.shadowRoot!.querySelector('button, [role]')).toBeNull();
		press(el, 'Escape');
		await nextFrames();
		await waitForUpdate(el);
		expect(active(el)).toBeNull();
	});

	it('chooses an option on a click on the option itself, as a screen reader does', async () => {
		await field(item('Nederland', 'value="nl"') + item('Noorwegen', 'disabled'));
		await type(el, 'n');
		const [first, disabled] = el.querySelectorAll<NLDDMenuItem>('nldd-menu-item');
		disabled.click();
		expect((el as NLDDComboBox).value).toBe('');
		first.click();
		expect((el as NLDDComboBox).value).toBe('nl');
	});

	it('finds an option without its accents', async () => {
		await field(item('België') + item('Curaçao') + item('Nederland'));
		await type(el, 'belgie');
		expect(onScreen(el)).toEqual(['België']);
		await type(el, 'CURACAO');
		expect(onScreen(el)).toEqual(['Curaçao']);
	});

	it.each(['nldd-combo-box', 'nldd-token-field'])('%s puts the best match first and picks it with Enter', async (tag) => {
		await field(['Equatoriaal-Guinee', 'Papoea-Nieuw-Guinea', 'Guinee-Bissau', 'Guinee'].map((text) => item(text)).join(''), '', tag);
		await type(el, 'guinee');
		expect(onScreen(el)).toEqual(['Guinee', 'Guinee-Bissau', 'Equatoriaal-Guinee']);
		expect(active(el)!.text).toBe('Guinee');
		expect(active(el)!.getAttribute('aria-posinset')).toBe('1');
		expect(active(el)!.getAttribute('aria-setsize')).toBe('3');
		press(el, 'ArrowDown');
		await waitForUpdate(el);
		expect(active(el)!.text).toBe('Guinee-Bissau');
		press(el, 'ArrowUp');
		press(el, 'Enter');
		const { value, values } = el as unknown as { value: string; values: string[] };
		expect(tag === 'nldd-combo-box' ? value : values[0]).toBe('Guinee');
	});

	it('opens on the chosen option and brings it into view', async () => {
		await field(Array.from({ length: 40 }, (_, i) => item(`Gemeente ${i + 1}`, `value="${i + 1}"`)).join(''), 'value="30" max-items="6"');
		press(el, 'ArrowDown');
		await nextFrames();
		await waitForUpdate(el);
		expect(active(el)!.text).toBe('Gemeente 30');
		const scroller = el.querySelector('nldd-menu')!.shadowRoot!.querySelector('.menu__scroller')!.getBoundingClientRect();
		const chosen = active(el)!.getBoundingClientRect();
		expect(chosen.top).toBeGreaterThanOrEqual(scroller.top);
		expect(chosen.bottom).toBeLessThanOrEqual(scroller.bottom);
	});

	it('starts on the best match when you type over a choice', async () => {
		await field(item('Nederland') + item('Noorwegen') + item('Noord-Macedonië'), 'value="Noord-Macedonië"');
		await type(el, 'noor');
		expect(active(el)!.text).toBe('Noorwegen');
	});

	it('leaves the elements where they are, and goes back to their order', async () => {
		await field(item('Equatoriaal-Guinee') + item('Guinee'));
		const before = el.querySelector('nldd-menu')!.innerHTML;
		await type(el, 'guinee');
		expect(Array.from(el.querySelectorAll<NLDDMenuItem>('nldd-menu-item'), (option) => option.text)).toEqual(['Equatoriaal-Guinee', 'Guinee']);
		await type(el, '');
		expect(onScreen(el)).toEqual(['Equatoriaal-Guinee', 'Guinee']);
		expect(before).not.toContain('style');
		expect(el.querySelector('nldd-menu-item[style], nldd-menu-item[aria-posinset]')).toBeNull();
	});

	it('sorts within a group and between dividers, and starts on the best match', async () => {
		await field(`
			${item('Nieuw-Guinea')}${item('Guinea-pig')}
			<nldd-menu-divider></nldd-menu-divider>
			<nldd-menu-group text="Afrika">${item('Equatoriaal-Guinea')}${item('Guinea')}</nldd-menu-group>
		`);
		await type(el, 'guinea');
		expect(onScreen(el)).toEqual(['Guinea-pig', 'Nieuw-Guinea', 'Guinea', 'Equatoriaal-Guinea']);
		expect(active(el)!.text).toBe('Guinea');
	});

	it('keeps the order of a server with no-filter', async () => {
		await field(item('Equatoriaal-Guinee') + item('Guinee'), 'no-filter');
		await type(el, 'guinee');
		expect(onScreen(el)).toEqual(['Equatoriaal-Guinee', 'Guinee']);
		expect(active(el)!.text).toBe('Equatoriaal-Guinee');
	});
});

describe('text that comes in without an input event, as from speech input', () => {
	let el: NLDDComboBox;
	const events: string[] = [];
	afterEach(() => cleanup(el));

	const open = async (attributes = '') => {
		events.length = 0;
		el = await fixture<NLDDComboBox>(`<nldd-combo-box accessible-label="Land" ${attributes}><nldd-menu>${item('Nederland', 'value="nl"')}${item('België', 'value="be"')}</nldd-menu></nldd-combo-box>`);
		await waitForUpdate(el);
		for (const name of ['input', 'change']) el.addEventListener(name, (e) => events.push(`${name} ${(e as CustomEvent).detail.value}`));
		inputOf(el).focus();
	};
	const leave = async () => {
		inputOf(el).blur();
		await waitForUpdate(el);
	};

	it.each(['', 'allow-custom'])('chooses the option it says in full on leaving the field (%s)', async (attributes) => {
		await open(attributes);
		inputOf(el).value = 'belgie';
		await leave();
		expect([el.value, el.text, inputOf(el).value]).toEqual(['be', 'België', 'België']);
		expect(events).toEqual(['input belgie', 'change be']);
	});

	it('takes back other text, also when the field was empty', async () => {
		await open();
		inputOf(el).value = 'Iets anders';
		await leave();
		expect([el.value, el.text, inputOf(el).value]).toEqual(['', '', '']);
	});

	it('goes back to the choice there was', async () => {
		await open('value="nl"');
		inputOf(el).value = 'Iets anders';
		await leave();
		expect([el.value, inputOf(el).value]).toEqual(['nl', 'Nederland']);
	});

	it('keeps other text with allow-custom', async () => {
		await open('allow-custom');
		inputOf(el).value = 'Iets anders';
		await leave();
		expect([el.value, inputOf(el).value]).toEqual(['Iets anders', 'Iets anders']);
	});

	it('chooses on Enter, or shows what it matches', async () => {
		await open();
		inputOf(el).value = 'ned';
		expect(press(el, 'Enter').defaultPrevented).toBe(true);
		await nextFrames();
		expect(el.value).toBe('');
		expect(el.querySelector('nldd-menu')!.matches(':popover-open')).toBe(true);
		inputOf(el).value = 'Nederland';
		press(el, 'Enter');
		await waitForUpdate(el);
		expect(el.value).toBe('nl');
		expect(el.querySelector('nldd-menu')!.matches(':popover-open')).toBe(false);
	});

	it('chooses an option typed in full on leaving the field', async () => {
		await open();
		await type(el, 'nederland');
		await leave();
		expect([el.value, inputOf(el).value]).toEqual(['nl', 'Nederland']);
		await type(el, 'neder');
		await leave();
		expect([el.value, inputOf(el).value]).toEqual(['nl', 'Nederland']);
	});

	it('leaves alone what the app wrote', async () => {
		await open();
		el.text = 'Nederland';
		await leave();
		expect(events).toEqual([]);
	});

	it('is a token in nldd-token-field with allow-custom', async () => {
		el = await fixture('<nldd-token-field accessible-label="Land" allow-custom><nldd-menu></nldd-menu></nldd-token-field>');
		await waitForUpdate(el);
		inputOf(el).focus();
		inputOf(el).value = 'Iets anders';
		await leave();
		expect((el as unknown as { values: string[] }).values).toEqual(['Iets anders']);
	});
});

describe('nldd-combo-box opened with a tap, with the menu under the field', () => {
	let el: NLDDComboBox;

	beforeEach(_resetInputModalityForTesting);
	afterEach(() => {
		cleanup(el);
		_resetInputModalityForTesting();
	});

	const render = async (attributes = '') => {
		el = await fixture<NLDDComboBox>(`<nldd-combo-box accessible-label="Land" ${attributes}><nldd-menu>${item('Niger', 'value="ne"')}${item('Nigeria', 'value="ng"')}</nldd-menu></nldd-combo-box>`);
		await waitForUpdate(el);
		inputOf(el).dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
	};
	const highlighted = () => el.querySelector('[highlighted]');

	it('highlights nothing, and checks the current choice while it is open', async () => {
		await render('value="ng"');
		el._openMenu();
		await nextFrames();
		await waitForUpdate(el);
		const [, nigeria] = el.querySelectorAll<NLDDMenuItem>('nldd-menu-item');
		expect(highlighted()).toBeNull();
		expect(active(el)).toBeNull();
		expect(nigeria.selected).toBe(true);
		expect(nigeria.shadowRoot!.querySelector('.menu__item-check-mark-icon nldd-icon')).not.toBeNull();
		el._closeMenu();
		await expect.poll(() => nigeria.selected).toBe(false);
	});

	it('takes an option typed in full on Enter, and drops any other text', async () => {
		await render();
		await type(el, 'niger');
		expect(highlighted()).toBeNull();
		press(el, 'Enter');
		await waitForUpdate(el);
		expect(el.value).toBe('ne');
		await type(el, 'nig');
		expect(highlighted()).toBeNull();
		press(el, 'Enter');
		await waitForUpdate(el);
		expect(el.value).toBe('ne');
		expect(inputOf(el).value).toBe('Niger');
	});

	it('highlights again from an arrow key on', async () => {
		await render();
		await type(el, 'nig');
		press(el, 'ArrowDown');
		await waitForUpdate(el);
		expect(active(el)?.text).toBe('Niger');
	});
});
