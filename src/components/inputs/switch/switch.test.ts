import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { NLDDSwitch } from './switch.js';
import './switch.js';

describe('nldd-switch', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('is itself the switch, and holds no other control', async () => {
		el = await fixture('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('switch');
		expect(el.shadowRoot!.querySelector('input:not([hidden])')).toBeNull();
	});
});


/* ============================================================
   State
   ============================================================ */

describe('nldd-switch – state', () => {
	let el: NLDDSwitch;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it.each([['', 'false'], ['checked', 'true']])('announces "%s" as %s', async (attrs, state) => {
		el = await fixture<NLDDSwitch>(`<nldd-switch accessible-label="Test" ${attrs}></nldd-switch>`);
		await waitForUpdate(el);
		expect(el.getAttribute('aria-checked')).toBe(state);
	});
});


/* ============================================================
   Change event
   ============================================================ */

describe('nldd-switch – change event', () => {
	let el: NLDDSwitch;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fires input and change once for a click, with the new state', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		const heard: unknown[] = [];
		el.addEventListener('input', () => heard.push(['input', el.checked]));
		el.addEventListener('change', (e) => heard.push(['change', (e as CustomEvent).detail]));
		el.click();
		expect(heard).toEqual([['input', true], ['change', { checked: true, value: 'on' }]]);
	});
});


/* ============================================================
   Toggle
   ============================================================ */

describe('nldd-switch – toggle', () => {
	let el: NLDDSwitch;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('toggle() flips checked and dispatches change', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('change', ((e: CustomEvent) => {
			detail = e.detail;
		}) as EventListener);

		el.toggle();
		expect(el.checked).toBe(true);
		expect(detail?.checked).toBe(true);
	});

	it('toggle() does nothing when disabled', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test" disabled></nldd-switch>');
		await waitForUpdate(el);
		el.toggle();
		expect(el.checked).toBe(false);
	});

	it('toggle() does not dispatch change when disabled', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test" disabled></nldd-switch>');
		await waitForUpdate(el);
		let changeFired = false;
		el.addEventListener('change', () => { changeFired = true; });
		el.toggle();
		expect(changeFired).toBe(false);
	});
});


/* ============================================================
   Swipe gesture
   ============================================================ */

describe('nldd-switch – swipe gesture', () => {
	let el: NLDDSwitch;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	function swipe(target: HTMLElement, startX: number, endX: number) {
		target.dispatchEvent(new PointerEvent('pointerdown', { clientX: startX, bubbles: true }));
		target.dispatchEvent(new PointerEvent('pointermove', { clientX: endX, bubbles: true }));
		target.dispatchEvent(new PointerEvent('pointerup', { clientX: endX, bubbles: true }));
	}

	it('swipe right turns on when unchecked and dispatches change', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		let detail: any;
		el.addEventListener('change', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		swipe(el, 0, 20);
		expect(el.checked).toBe(true);
		expect(detail?.checked).toBe(true);
	});

	it('swipe left turns off when checked and dispatches change', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test" checked></nldd-switch>');
		await waitForUpdate(el);
		let detail: any;
		el.addEventListener('change', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		swipe(el, 20, 0);
		expect(el.checked).toBe(false);
		expect(detail?.checked).toBe(false);
	});

	it('swipe right does nothing when already checked', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test" checked></nldd-switch>');
		await waitForUpdate(el);
		let changeFired = false;
		el.addEventListener('change', () => { changeFired = true; });
		swipe(el, 0, 20);
		expect(el.checked).toBe(true);
		expect(changeFired).toBe(false);
	});

	it('small movement does not trigger swipe', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		swipe(el, 0, 5);
		expect(el.checked).toBe(false);
	});

	it('swipe does nothing when disabled', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test" disabled></nldd-switch>');
		await waitForUpdate(el);
		swipe(el, 0, 20);
		expect(el.checked).toBe(false);
	});

	it('the click that ends a swipe does not switch it back, and the next click counts', async () => {
		el = await fixture<NLDDSwitch>('<nldd-switch accessible-label="Test"></nldd-switch>');
		await waitForUpdate(el);
		swipe(el, 0, 20);
		el.click();
		expect(el.checked).toBe(true);
		await new Promise((resolve) => setTimeout(resolve, 5));
		el.click();
		expect(el.checked).toBe(false);
	});

	// Note: relies on JSDOM computing direction from the dir attribute.
	// Wraps in a dir="rtl" ancestor to match real-world usage (dir on <html> or wrapper).
	it('swipe left turns on in RTL mode', async () => {
		el = await fixture<NLDDSwitch>('<div dir="rtl"><nldd-switch accessible-label="Test"></nldd-switch></div>' as any);
		el = el.querySelector('nldd-switch') as NLDDSwitch;
		await waitForUpdate(el);
		swipe(el, 20, 0);
		expect(el.checked).toBe(true);
	});
});


/* ============================================================
   Accessibility
   ============================================================ */

describe('nldd-switch – accessibility', () => {
	let el: NLDDSwitch | HTMLFormElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('participates in FormData when checked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch name="alerts" value="on" accessible-label="Meldingen" checked></nldd-switch></form>');
		el = form;
		const sw = form.querySelector('nldd-switch')!;
		await waitForUpdate(sw);
		expect(new FormData(form).get('alerts')).toBe('on');
	});

	it('is omitted from FormData when unchecked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch name="alerts" value="on" accessible-label="Meldingen"></nldd-switch></form>');
		el = form;
		const sw = form.querySelector('nldd-switch')!;
		await waitForUpdate(sw);
		expect(new FormData(form).has('alerts')).toBe(false);
	});

	it('resets to the HTML-declared initial checked state when the parent form is reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch name="alerts" value="on" accessible-label="Meldingen" checked></nldd-switch></form>');
		el = form;
		const sw = form.querySelector<NLDDSwitch>('nldd-switch')!;
		await waitForUpdate(sw);
		sw.checked = false;
		await waitForUpdate(sw);
		form.reset();
		expect(sw.checked).toBe(true);
	});
});

describe('nldd-switch – color="content"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fills a checked track with the surrounding text color, and the thumb with the surface color', async () => {
		el = await fixture(`
			<div style="--context-content-color: rgb(255, 255, 255); --context-background-color: rgb(24, 69, 118);">
				<nldd-switch color="content" checked accessible-label="Meldingen"></nldd-switch>
			</div>`);
		const control = el.querySelector('nldd-switch') as HTMLElement;
		await waitForUpdate(control);
		const track = control.shadowRoot!.querySelector('.switch__track') as HTMLElement;
		const thumb = control.shadowRoot!.querySelector('.switch__thumb') as HTMLElement;
		expect(getComputedStyle(track).backgroundColor).toBe('rgb(255, 255, 255)');
		expect(getComputedStyle(thumb).backgroundColor).toBe('rgb(24, 69, 118)');
	});
});
