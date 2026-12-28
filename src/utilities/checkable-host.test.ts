import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, deepActiveElement, fixture, waitForUpdate } from '../test-utils.js';
import '../components/inputs/checkbox/checkbox.js';
import '../components/inputs/checkbox-field/checkbox-field.js';
import '../components/inputs/radio-button/radio-button.js';
import '../components/inputs/radio-button-field/radio-button-field.js';
import '../components/inputs/switch/switch.js';
import '../components/inputs/switch-field/switch-field.js';

type Control = HTMLElement & { checked: boolean; disabled: boolean; noTab: boolean; updateComplete: Promise<boolean> };

const press = (el: Element, key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
	const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
	el.dispatchEvent(e);
	return e;
};

const release = (el: Element, key: string): void => {
	el.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, composed: true, cancelable: true }));
};

/** The element that is the control: in a field with a `<label>` the one inside. */
const controlOf = (el: Element): Element => el.shadowRoot!.querySelector('label > * > *') ?? el;

let root: HTMLElement;

afterEach(() => {
	if (root) cleanup(root);
});

describe.each(['nldd-checkbox', 'nldd-switch', 'nldd-radio-button'])('%s as the control itself', (tag) => {
	const render = async (html: string): Promise<Control> => {
		root = await fixture<HTMLElement>(`<div>${html}</div>`);
		const el = root.querySelector<Control>(tag)!;
		await waitForUpdate(el);
		return el;
	};

	it.each([
		['for', `<${tag} id="x"></${tag}><label for="x">Thema</label>`],
		['around it', `<label>Thema <${tag}></${tag}></label>`],
	])('a label %s checks it, with one change', async (_, html) => {
		const el = await render(html);
		const change = vi.fn();
		el.addEventListener('change', change);
		root.querySelector('label')!.click();
		expect([el.checked, change.mock.calls.length]).toEqual([true, 1]);
	});

	it('a click on itself inside a label counts once', async () => {
		const el = await render(`<label>Thema <${tag}></${tag}></label>`);
		const change = vi.fn();
		el.addEventListener('change', change);
		el.click();
		expect([el.checked, change.mock.calls.length]).toEqual([true, 1]);
	});

	it('a label does nothing when it is disabled', async () => {
		const el = await render(`<${tag} id="x" disabled></${tag}><label for="x">Thema</label>`);
		root.querySelector('label')!.click();
		press(el, ' ');
		release(el, ' ');
		expect(el.checked).toBe(false);
	});

	it('takes accessible-label as its name, and leaves an aria-label of the app alone', async () => {
		const el = await render(`<${tag} accessible-label="Thema"></${tag}>`);
		expect(el.getAttribute('aria-label')).toBe('Thema');
		cleanup(root);
		expect((await render(`<${tag} aria-label="Eigen" accessible-label="Thema"></${tag}>`)).getAttribute('aria-label')).toBe('Eigen');
	});

	it('space checks it once on letting go, however long the key is held', async () => {
		const el = await render(`<${tag}></${tag}>`);
		const change = vi.fn();
		el.addEventListener('change', change);
		expect(press(el, ' ').defaultPrevented).toBe(true);
		expect(press(el, ' ', { repeat: true }).defaultPrevented).toBe(true);
		expect(el.checked).toBe(false);
		release(el, ' ');
		expect([el.checked, change.mock.calls.length]).toEqual([true, 1]);
	});

	it.each(['ctrlKey', 'altKey', 'metaKey'])('leaves space with %s to the browser', async (modifier) => {
		const el = await render(`<${tag}></${tag}>`);
		expect(press(el, ' ', { [modifier]: true }).defaultPrevented).toBe(false);
		release(el, ' ');
		expect(el.checked).toBe(false);
	});

	it('does nothing when the focus moves away, or comes in, while space is down', async () => {
		const el = await render(`<${tag}></${tag}><button>Verder</button>`);
		el.focus();
		press(el, ' ');
		root.querySelector('button')!.focus();
		el.focus();
		release(el, ' ');
		expect(el.checked).toBe(false);
	});

	it('takes the focus itself, and leaves the tab order with no-tab or disabled', async () => {
		const el = await render(`<${tag}></${tag}>`);
		el.focus();
		expect(document.activeElement).toBe(el);
		expect(el.tabIndex).toBe(0);
		el.noTab = true;
		await waitForUpdate(el);
		expect(el.tabIndex).toBe(-1);
		el.noTab = false;
		el.disabled = true;
		await waitForUpdate(el);
		expect(el.tabIndex).toBe(-1);
	});
});

describe.each(['nldd-checkbox', 'nldd-switch', 'nldd-radio-button', 'nldd-checkbox-field', 'nldd-switch-field', 'nldd-radio-button-field'])('%s in a form', (tag) => {
	it('submits it with Enter', async () => {
		root = await fixture<HTMLElement>(`<form><${tag} label="Thema"></${tag}><button>Verstuur</button></form>`);
		const el = root.querySelector<Control>(tag)!;
		await waitForUpdate(el);
		const submit = vi.fn((e: Event) => e.preventDefault());
		root.addEventListener('submit', submit);
		press(controlOf(el), 'Enter');
		expect([submit.mock.calls.length, el.checked]).toEqual([1, false]);
	});
});

describe.each(['nldd-checkbox-field', 'nldd-switch-field'])('%s', (tag) => {
	it('switches with its label and with the control, one change each', async () => {
		root = await fixture<HTMLElement>(`<div><${tag} label="Thema"></${tag}></div>`);
		const el = root.querySelector<Control>(tag)!;
		await waitForUpdate(el);
		const change = vi.fn();
		el.addEventListener('change', change);
		el.shadowRoot!.querySelector<HTMLElement>('[class$="__label"]')!.click();
		expect([el.checked, change.mock.calls.length]).toEqual([true, 1]);
		await waitForUpdate(el);
		(controlOf(el) as HTMLElement).click();
		expect([el.checked, change.mock.calls.length]).toEqual([false, 2]);
		el.focus();
		expect(deepActiveElement()).toBe(controlOf(el));
	});
});
