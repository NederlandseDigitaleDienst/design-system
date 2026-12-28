import { describe, it, expect, afterEach } from 'vitest';
import { loadTokens } from '../../../test-tokens.js';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { NLDDCheckbox } from './checkbox.js';
import './checkbox.js';

describe('nldd-checkbox', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-checkbox></nldd-checkbox>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('is itself the checkbox, and holds no other one', async () => {
		el = await fixture('<nldd-checkbox></nldd-checkbox>');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('checkbox');
		expect(el.shadowRoot!.querySelector('input:not([hidden])')).toBeNull();
	});
});


/* ============================================================
   State
   ============================================================ */

describe('nldd-checkbox – state', () => {
	let el: NLDDCheckbox;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it.each([
		['', 'false'],
		['checked', 'true'],
		['indeterminate', 'mixed'],
		['checked indeterminate', 'mixed'],
	])('announces "%s" as %s', async (attrs, state) => {
		el = await fixture<NLDDCheckbox>(`<nldd-checkbox ${attrs}></nldd-checkbox>`);
		await waitForUpdate(el);
		expect(el.getAttribute('aria-checked')).toBe(state);
	});

	it('says that it is disabled or required', async () => {
		el = await fixture<NLDDCheckbox>('<nldd-checkbox disabled required></nldd-checkbox>');
		await waitForUpdate(el);
		expect([el.getAttribute('aria-disabled'), el.getAttribute('aria-required')]).toEqual(['true', 'true']);
		el.disabled = false;
		el.required = false;
		await waitForUpdate(el);
		expect([el.hasAttribute('aria-disabled'), el.hasAttribute('aria-required')]).toEqual([false, false]);
	});

	it('shows the dash instead of the check mark when indeterminate', async () => {
		el = await fixture<NLDDCheckbox>('<nldd-checkbox checked></nldd-checkbox>');
		await waitForUpdate(el);
		const shown = () => ['check', 'indeterminate'].map((name) => getComputedStyle(el.shadowRoot!.querySelector(`.checkbox__${name}-icon`)!).display !== 'none');
		expect(shown()).toEqual([true, false]);
		el.indeterminate = true;
		await waitForUpdate(el);
		expect(shown()).toEqual([false, true]);
	});
});


/* ============================================================
   Change event
   ============================================================ */

describe('nldd-checkbox – change event', () => {
	let el: NLDDCheckbox;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fires input and change once for a click, with the new state', async () => {
		el = await fixture<NLDDCheckbox>('<nldd-checkbox value="agree"></nldd-checkbox>');
		await waitForUpdate(el);
		const heard: unknown[] = [];
		el.addEventListener('input', () => heard.push(['input', el.checked]));
		el.addEventListener('change', (e) => heard.push(['change', (e as CustomEvent).detail]));
		el.click();
		expect(heard).toEqual([['input', true], ['change', { checked: true, value: 'agree' }]]);
	});

	it('a click settles an indeterminate one', async () => {
		el = await fixture<NLDDCheckbox>('<nldd-checkbox indeterminate></nldd-checkbox>');
		await waitForUpdate(el);
		el.click();
		expect([el.checked, el.indeterminate]).toEqual([true, false]);
	});
});

describe('nldd-checkbox – accessibility', () => {
	let el: NLDDCheckbox | HTMLFormElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('participates in FormData when checked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-checkbox name="tos" value="agreed" checked></nldd-checkbox></form>');
		el = form;
		const cb = form.querySelector('nldd-checkbox')!;
		await waitForUpdate(cb);
		expect(new FormData(form).get('tos')).toBe('agreed');
	});

	it('is omitted from FormData when unchecked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-checkbox name="tos" value="agreed"></nldd-checkbox></form>');
		el = form;
		const cb = form.querySelector('nldd-checkbox')!;
		await waitForUpdate(cb);
		expect(new FormData(form).has('tos')).toBe(false);
	});

	it('resets to the HTML-declared initial checked state when the parent form is reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-checkbox name="tos" value="agreed" checked></nldd-checkbox></form>');
		el = form;
		const cb = form.querySelector<NLDDCheckbox>('nldd-checkbox')!;
		await waitForUpdate(cb);
		cb.checked = false;
		await waitForUpdate(cb);
		form.reset();
		expect(cb.checked).toBe(true);
	});
	// Decorative: the shape without a control, for a row that is the control.
	describe('decorative', () => {
		it('rendert geen input', async () => {
			el = await fixture(`<nldd-checkbox decorative checked></nldd-checkbox>`);
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('input')).toBeNull();
		});

		it('is niet focusbaar', async () => {
			el = await fixture(`<nldd-checkbox decorative></nldd-checkbox>`);
			await waitForUpdate(el);
			expect(['role', 'tabindex', 'aria-checked'].filter((name) => el.hasAttribute(name))).toEqual([]);
			el.click();
			expect((el as NLDDCheckbox).checked).toBe(false);
		});
	});
});

describe('nldd-checkbox – color="content"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fills a checked box with the surrounding text color, and draws the mark in the surface color', async () => {
		el = await fixture(`
			<div style="--context-content-color: rgb(255, 255, 255); --context-background-color: rgb(24, 69, 118);">
				<nldd-checkbox color="content" checked accessible-label="Afgerond"></nldd-checkbox>
			</div>`);
		const checkbox = el.querySelector('nldd-checkbox') as NLDDCheckbox;
		await waitForUpdate(checkbox);
		const box = checkbox.shadowRoot!.querySelector('.checkbox__box') as HTMLElement;
		const icon = checkbox.shadowRoot!.querySelector('.checkbox__check-icon') as Element;
		expect(getComputedStyle(box).backgroundColor).toBe('rgb(255, 255, 255)');
		expect(getComputedStyle(icon).color).toBe('rgb(24, 69, 118)');
	});

	// Without a surface of its own the mark takes the page background, the
	// default of --context-background-color.
	it('draws the mark in the page background when no surface sets one', async () => {
		const unloadTokens = loadTokens();
		try {
			el = await fixture(`
				<div style="--context-content-color: rgb(24, 69, 118);">
					<nldd-checkbox color="content" checked accessible-label="Afgerond"></nldd-checkbox>
				</div>`);
			const checkbox = el.querySelector('nldd-checkbox') as NLDDCheckbox;
			await waitForUpdate(checkbox);
			const icon = checkbox.shadowRoot!.querySelector('.checkbox__check-icon') as Element;
			const page = getComputedStyle(document.body).getPropertyValue('--semantics-surfaces-base-background-color');
			const probe = document.createElement('div');
			probe.style.color = page;
			document.body.append(probe);
			expect(getComputedStyle(icon).color).toBe(getComputedStyle(probe).color);
			probe.remove();
		} finally {
			unloadTokens();
		}
	});
});
