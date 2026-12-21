import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './multi-line-text-field.js';

describe('nldd-multi-line-text-field', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders a native textarea', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('textarea')).not.toBeNull();
	});

	it('focusAtEnd() focuses the field with the caret after the text', async () => {
		el = await fixture('<nldd-multi-line-text-field accessible-label="Tekst" value="Hallo wereld"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		(el as HTMLElement & { focusAtEnd(): void }).focusAtEnd();
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(el.shadowRoot!.activeElement).toBe(textarea);
		expect(textarea.selectionStart).toBe('Hallo wereld'.length);
		expect(textarea.selectionEnd).toBe('Hallo wereld'.length);
	});

	it('renders valid icon when valid attribute is set', async () => {
		el = await fixture('<nldd-multi-line-text-field valid></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.multi-line-text-field__validation-icon-area nldd-icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('valid');
	});

	it('renders invalid icon when invalid attribute is set', async () => {
		el = await fixture('<nldd-multi-line-text-field invalid></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.multi-line-text-field__validation-icon-area nldd-icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('invalid');
	});

	it('does not render validation icon in neutral state', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const area = el.shadowRoot!.querySelector('.multi-line-text-field__validation-icon-area');
		expect(area).toBeNull();
	});

	it('dispatches custom input event on input', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('input', handler);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		textarea.value = 'hello\nworld';
		textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
		expect(handler.mock.calls[0][0].detail.value).toBe('hello\nworld');
	});

	it('dispatches custom change event on change', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('change', handler);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		textarea.value = 'committed';
		textarea.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
		expect(handler.mock.calls[0][0].detail.value).toBe('committed');
	});

	it('does not double-fire input event', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('input', handler);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		textarea.value = 'test';
		textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
	});

	it('reflects disabled attribute to host', async () => {
		el = await fixture('<nldd-multi-line-text-field disabled></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.hasAttribute('disabled')).toBe(true);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.disabled).toBe(true);
	});

	it('reflects readonly attribute to host', async () => {
		el = await fixture('<nldd-multi-line-text-field readonly></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.hasAttribute('readonly')).toBe(true);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.readOnly).toBe(true);
	});

	it('reflects size attribute to host', async () => {
		el = await fixture('<nldd-multi-line-text-field size="sm"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('size')).toBe('sm');
	});

	it('reflects a non-default resize but keeps the default (auto) attribute-less', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		// The default (auto) is not reflected.
		expect(el.hasAttribute('resize')).toBe(false);
		// A non-default reflects to the attribute.
		(el as unknown as { resize: string }).resize = 'vertical';
		await waitForUpdate(el);
		expect(el.getAttribute('resize')).toBe('vertical');
		// Back to the default strips it from the DOM.
		(el as unknown as { resize: string }).resize = 'auto';
		await waitForUpdate(el);
		expect(el.hasAttribute('resize')).toBe(false);
	});

	it('passes rows attribute to inner textarea', async () => {
		el = await fixture('<nldd-multi-line-text-field rows="5"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.rows).toBe(5);
	});

	it('defaults to rows="3"', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.rows).toBe(3);
	});

	it('exposes rows to CSS as --_multi-line-text-field-rows on the host (auto-resize floor)', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="auto" rows="5"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_multi-line-text-field-rows')).toBe('5');
	});

	it('defaults --_multi-line-text-field-rows to 3 on the host', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_multi-line-text-field-rows')).toBe('3');
	});

	it('exposes max-rows to CSS and reflects it', async () => {
		el = await fixture('<nldd-multi-line-text-field rows="2" max-rows="4"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('max-rows')).toBe('4');
		expect(el.style.getPropertyValue('--_multi-line-text-field-max-rows')).toBe('4');
		(el as any).maxRows = 6;
		await waitForUpdate(el);
		expect(el.getAttribute('max-rows')).toBe('6');
		expect(el.style.getPropertyValue('--_multi-line-text-field-max-rows')).toBe('6');
	});

	it('keeps max-rows off the attribute while it is 0', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.hasAttribute('max-rows')).toBe(false);
	});

	it('updates --_multi-line-text-field-rows when rows changes at runtime', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="auto" rows="2"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_multi-line-text-field-rows')).toBe('2');
		(el as any).rows = 6;
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_multi-line-text-field-rows')).toBe('6');
	});

	it('forwards accessible-label to the inner textarea', async () => {
		el = await fixture('<nldd-multi-line-text-field accessible-label="Toelichting"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.getAttribute('aria-label')).toBe('Toelichting');
	});

	it('points the inner textarea at the elements that describe it', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const hint = document.createElement('p');
		document.body.appendChild(hint);
		(el as unknown as { describedByParts: readonly Element[] }).describedByParts = [hint];
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('textarea')! as Element & { ariaDescribedByElements?: readonly Element[] | null };
		expect(inner.ariaDescribedByElements).toEqual([hint]);
		hint.remove();
	});

	it('leaves the inner textarea undescribed when nothing describes it', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.hasAttribute('aria-describedby')).toBe(false);
	});

	it('participates in FormData via form-associated API', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-multi-line-text-field name="notes" value="Eerste regel"></nldd-multi-line-text-field></form>');
		el = form;
		const ml = form.querySelector('nldd-multi-line-text-field')!;
		await waitForUpdate(ml);
		expect(new FormData(form).get('notes')).toBe('Eerste regel');
	});

	it('resets to the HTML-declared initial value when the parent form is reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-multi-line-text-field name="notes" value="Standaard"></nldd-multi-line-text-field></form>');
		el = form;
		const ml = form.querySelector('nldd-multi-line-text-field')! as HTMLElement & { value: string };
		await waitForUpdate(ml);
		ml.value = 'Aangepaste tekst';
		await waitForUpdate(ml);
		form.reset();
		expect(ml.value).toBe('Standaard');
	});

	it('applies inline host width when the width property is set', async () => {
		el = await fixture('<nldd-multi-line-text-field width="240px"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('width')).toBe('240px');
		expect(el.style.getPropertyValue('--_multi-line-text-field-width')).toBe('240px');
	});

	it('clears inline textarea dimensions when resize is set to "auto"', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="vertical"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		// Simulate a manual resize: browser writes inline height on the textarea
		textarea.style.height = '200px';
		textarea.style.width = '300px';
		(el as any).resize = 'auto';
		await waitForUpdate(el);
		expect(textarea.style.height).toBe('');
		expect(textarea.style.width).toBe('');
	});

	it('removes inline host width when width is set to empty', async () => {
		el = await fixture('<nldd-multi-line-text-field width="240px"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		(el as any).width = '';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_multi-line-text-field-width')).toBe('');
	});

	it('inner textarea keeps spellcheck=true by default', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.getAttribute('spellcheck')).toBe('true');
	});

	it('no-spellcheck attribute disables spellcheck on inner textarea', async () => {
		el = await fixture('<nldd-multi-line-text-field no-spellcheck></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(textarea.getAttribute('spellcheck')).toBe('false');
	});

	it('forwards keyboard to inputmode and enter-key to enterkeyhint', async () => {
		el = await fixture('<nldd-multi-line-text-field keyboard="numeric" enter-key="send"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const area = el.shadowRoot!.querySelector('textarea')!;
		expect(area.getAttribute('inputmode')).toBe('numeric');
		expect(area.getAttribute('enterkeyhint')).toBe('send');
	});
});

describe('nldd-multi-line-text-field – button slot', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const end = () => el.shadowRoot!.querySelector<HTMLElement>('.multi-line-text-field__end')!;

	it('reserves no space while the slot is empty', async () => {
		el = await fixture('<nldd-multi-line-text-field></nldd-multi-line-text-field>');
		expect(end().hidden).toBe(true);
	});

	it('puts the button in a row under the text, sized one step below the field', async () => {
		el = await fixture('<nldd-multi-line-text-field><nldd-button slot="button" size="lg" text="Plaats"></nldd-button></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const button = el.querySelector('nldd-button')!;
		expect(end().hidden).toBe(false);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		expect(end().getBoundingClientRect().top).toBeGreaterThanOrEqual(textarea.getBoundingClientRect().bottom);
		expect(button.getAttribute('size')).toBe('sm');
		el.setAttribute('size', 'sm');
		await waitForUpdate(el);
		expect(button.getAttribute('size')).toBe('xs');
	});

	it('disables the button with the field, and enables only what it disabled', async () => {
		el = await fixture('<nldd-multi-line-text-field><nldd-button slot="button" text="Plaats"></nldd-button></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const button = el.querySelector('nldd-button')!;
		el.setAttribute('disabled', '');
		await waitForUpdate(el);
		expect(button.hasAttribute('disabled')).toBe(true);
		el.removeAttribute('disabled');
		await waitForUpdate(el);
		expect(button.hasAttribute('disabled')).toBe(false);
	});

});

describe('nldd-multi-line-text-field – scroll fade', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mask = () => getComputedStyle(el.shadowRoot!.querySelector('textarea')!);

	it('fades the text, and keeps the resize grip out of the fade', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="vertical"></nldd-multi-line-text-field>');
		expect(mask().maskImage).toContain('linear-gradient');
		expect(mask().maskSize).toBe('100% 100%, 16px 16px');
		expect(mask().maskPosition).toBe('0px 0px, 100% 100%');
	});

	it('keeps the grip corner at the start in a right-to-left page', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="vertical" dir="rtl"></nldd-multi-line-text-field>');
		expect(mask().maskPosition).toBe('0px 0px, 0px 100%');
	});

	it('has one fade layer when there is no grip', async () => {
		el = await fixture('<nldd-multi-line-text-field resize="none"></nldd-multi-line-text-field>');
		expect(mask().maskImage).toContain('linear-gradient');
		expect(mask().maskImage).not.toContain('), linear-gradient');
	});

	it('shows no fade once the text fits again', async () => {
		el = await fixture('<nldd-multi-line-text-field max-rows="3" accessible-label="Bericht"></nldd-multi-line-text-field>');
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		const fade = () => getComputedStyle(textarea).getPropertyValue('--_scroll-fade-start');
		(el as any).value = Array.from({ length: 10 }, (_, i) => `Regel ${i + 1}`).join('\n');
		await waitForUpdate(el);
		textarea.scrollTop = textarea.scrollHeight;
		await vi.waitFor(() => expect(fade()).not.toBe('0px'));
		(el as any).value = 'Kort';
		await vi.waitFor(() => expect(fade()).toBe('0px'));
	});

	it('starts at max-rows when it is below rows, in every resize mode', async () => {
		for (const resize of ['auto', 'vertical', 'none']) {
			const reference = await fixture(`<nldd-multi-line-text-field resize="${resize}" rows="2" accessible-label="Bericht"></nldd-multi-line-text-field>`);
			el = await fixture(`<nldd-multi-line-text-field resize="${resize}" max-rows="2" accessible-label="Bericht"></nldd-multi-line-text-field>`);
			const height = (field: HTMLElement) => field.shadowRoot!.querySelector('textarea')!.getBoundingClientRect().height;
			expect(height(el)).toBe(height(reference));
			cleanup(reference);
			cleanup(el);
		}
	});

	it('sets no limit for max-rows="0" in markup', async () => {
		el = await fixture('<nldd-multi-line-text-field max-rows="3" accessible-label="Bericht"></nldd-multi-line-text-field>');
		expect(mask().maxHeight).not.toBe('none');
		// As a framework binding writes it: the attribute stays, and is not reflected
		// away.
		el.setAttribute('max-rows', '0');
		await waitForUpdate(el);
		expect(el.getAttribute('max-rows')).toBe('0');
		expect(mask().maxHeight).toBe('none');
	});

	it('leaves the fade alone on a value change while the field grows with its text', async () => {
		el = await fixture('<nldd-multi-line-text-field accessible-label="Bericht"></nldd-multi-line-text-field>');
		// The resize observer releases the fade too, at least once as it starts
		// to observe: wait for that, so only a release on the value counts.
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		const release = vi.spyOn((el as any)._fade, 'release');
		(el as any).value = 'Tekst';
		await waitForUpdate(el);
		expect(release).not.toHaveBeenCalled();
		(el as any).maxRows = 3;
		await waitForUpdate(el);
		release.mockClear();
		(el as any).value = 'Meer tekst';
		await waitForUpdate(el);
		expect(release).toHaveBeenCalled();
	});

	it('does no fade work while the field grows with its text, and starts with max-rows or resize', async () => {
		el = await fixture('<nldd-multi-line-text-field accessible-label="Bericht"></nldd-multi-line-text-field>');
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		const followed = () => (el as any)._fade._scroller;
		expect(followed()).toBeNull();
		(el as any).maxRows = 3;
		await waitForUpdate(el);
		expect(followed()).toBe(textarea);
		(el as any).maxRows = 0;
		await waitForUpdate(el);
		expect(followed()).toBeNull();
		el.setAttribute('resize', 'none');
		await waitForUpdate(el);
		expect(followed()).toBe(textarea);
	});

	it('drops the fade when max-rows goes, and the field grows with its text again', async () => {
		el = await fixture('<nldd-multi-line-text-field max-rows="3" accessible-label="Bericht"></nldd-multi-line-text-field>');
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		const fade = () => getComputedStyle(textarea).getPropertyValue('--_scroll-fade-start');
		(el as any).value = Array.from({ length: 10 }, (_, i) => `Regel ${i + 1}`).join('\n');
		await waitForUpdate(el);
		textarea.scrollTop = textarea.scrollHeight;
		await vi.waitFor(() => expect(fade()).not.toBe('0px'));
		(el as any).maxRows = 0;
		await vi.waitFor(() => expect(fade()).toBe('0px'));
	});

	it('fades with a max-rows set after the first render, and drops the fade once the text fits', async () => {
		el = await fixture('<nldd-multi-line-text-field accessible-label="Bericht"></nldd-multi-line-text-field>');
		(el as any).maxRows = 3;
		await waitForUpdate(el);
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		const fade = () => getComputedStyle(textarea).getPropertyValue('--_scroll-fade-start');
		(el as any).value = Array.from({ length: 10 }, (_, i) => `Regel ${i + 1}`).join('\n');
		await waitForUpdate(el);
		textarea.scrollTop = textarea.scrollHeight;
		await vi.waitFor(() => expect(fade()).not.toBe('0px'));
		(el as any).value = 'Kort';
		await vi.waitFor(() => expect(fade()).toBe('0px'));
	});
});

describe('nldd-multi-line-text-field – counter', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	type Field = HTMLElement & {
		value: string;
		validity: ValidityState;
		validationMessage: string;
		checkValidity(): boolean;
	};
	const textarea = () => el.shadowRoot!.querySelector('textarea')!;
	const counter = () => el.shadowRoot!.querySelector('.multi-line-text-field__counter');
	const type = async (text: string) => {
		textarea().value = text;
		textarea().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
	};
	const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

	afterEach(() => vi.useRealTimers());

	it('stops typing at maxlength without counter, as a native textarea', async () => {
		el = await fixture('<nldd-multi-line-text-field maxlength="10"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(textarea().maxLength).toBe(10);
		expect(counter()).toBeNull();
	});

	it('counts null as no text, and shows the text the app keeps', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10" value="Hallo"></nldd-multi-line-text-field>');
		const textarea = el.shadowRoot!.querySelector('textarea')!;
		el.addEventListener('input', () => { (el as unknown as { value: string }).value = 'Hallo'; });
		textarea.value = 'Hallo daar';
		textarea.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
		expect(textarea.value).toBe('Hallo');
		(el as unknown as { value: unknown }).value = undefined;
		await waitForUpdate(el);
		expect(textarea.value).toBe('');
	});

	it('shows nothing with counter but no maxlength', async () => {
		el = await fixture('<nldd-multi-line-text-field counter></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(counter()).toBeNull();
		expect(el.shadowRoot!.querySelector('.multi-line-text-field__end')!.hasAttribute('hidden')).toBe(true);
	});

	it('counts down, lets the text run past the limit and is tooLong there', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10"></nldd-multi-line-text-field>');
		const field = el as Field;
		await waitForUpdate(el);
		expect(textarea().hasAttribute('maxlength')).toBe(false);
		expect(counter()!.textContent!.trim()).toBe('Nog 10 tekens');

		await type('Dakisolati');
		expect(counter()!.textContent!.trim()).toBe('Maximaal aantal tekens bereikt');
		expect(field.validity.valid).toBe(true);

		await type('Dakisolatie');
		expect(counter()!.textContent!.trim()).toBe('1 teken te veel');
		await type('Dakisolatie!!');
		expect(counter()!.textContent!.trim()).toBe('3 tekens te veel');
		expect(counter()!.classList.contains('is-over')).toBe(true);
		expect(field.validity.tooLong).toBe(true);
		expect(field.validationMessage).toBe('Gebruik maximaal 10 tekens');
		expect(field.checkValidity()).toBe(false);

		await type('Dak');
		expect(counter()!.textContent!.trim()).toBe('Nog 7 tekens');
		expect(counter()!.classList.contains('is-over')).toBe(false);
		expect(field.validity.valid).toBe(true);
	});

	it('says one character in the singular', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="4"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		await type('Dak');
		expect(counter()!.textContent!.trim()).toBe('Nog 1 teken');
	});

	it('is tooLong for a value the app sets past the limit', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="3"></nldd-multi-line-text-field>');
		const field = el as Field;
		field.value = 'Dakisolatie';
		await waitForUpdate(el);
		expect(field.validity.tooLong).toBe(true);
	});

	it('hands the limit back to the textarea when counter is turned off', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(textarea().hasAttribute('maxlength')).toBe(false);
		await type('Dakisolatie met meer');
		expect((el as Field).validity.tooLong).toBe(true);

		el.removeAttribute('counter');
		await waitForUpdate(el);
		expect(textarea().maxLength).toBe(10);
		expect(counter()).toBeNull();
		expect(el.shadowRoot!.querySelector('.multi-line-text-field__maximum')).toBeNull();
	});

	it('hides the count from a screen reader and describes the field with the limit', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="200"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		expect(counter()!.getAttribute('aria-hidden')).toBe('true');
		const described = (textarea() as HTMLTextAreaElement & { ariaDescribedByElements: Element[] | null }).ariaDescribedByElements ?? [];
		expect(described.map((node) => node.textContent!.trim())).toContain('Maximaal 200 tekens');
	});

	it('describes the field with the limit when counter is turned on later', async () => {
		el = await fixture('<nldd-multi-line-text-field maxlength="200"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const described = () => ((textarea() as HTMLTextAreaElement & { ariaDescribedByElements: Element[] | null }).ariaDescribedByElements ?? [])
			.map((node) => node.textContent!.trim());
		expect(described()).not.toContain('Maximaal 200 tekens');

		el.setAttribute('counter', '');
		await waitForUpdate(el);
		expect(described()).toContain('Maximaal 200 tekens');

		el.removeAttribute('counter');
		await waitForUpdate(el);
		expect(described()).not.toContain('Maximaal 200 tekens');
	});

	it('clears what it read when the app sets the value after an input that changed nothing', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const region = el.shadowRoot!.querySelector('.multi-line-text-field__announcer')!;
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		await type('Dakisola');
		vi.advanceTimersByTime(1000);
		await frames();
		expect(region.textContent).toBe('Nog 2 tekens');

		// An input event on the same text, as the end of an IME composition can send.
		await type('Dakisola');
		(el as Field).value = '';
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		expect(region.textContent).toBe('');
	});

	it('reads the count only after a pause, and only near the limit', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const region = el.shadowRoot!.querySelector('.multi-line-text-field__announcer')!;
		expect(region.getAttribute('role')).toBe('status');
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

		await type('Dak');
		vi.advanceTimersByTime(1000);
		await frames();
		expect(region.textContent).toBe('');

		await type('Dakisola');
		vi.advanceTimersByTime(500);
		await frames();
		expect(region.textContent).toBe('');
		vi.advanceTimersByTime(500);
		await frames();
		expect(region.textContent).toBe('Nog 2 tekens');
	});

	it('clears what it read when the app sets the value', async () => {
		el = await fixture('<nldd-multi-line-text-field counter maxlength="10"></nldd-multi-line-text-field>');
		await waitForUpdate(el);
		const region = el.shadowRoot!.querySelector('.multi-line-text-field__announcer')!;
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		await type('Dakisola');
		vi.advanceTimersByTime(1000);
		await frames();
		expect(region.textContent).toBe('Nog 2 tekens');

		(el as Field).value = '';
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		expect(region.textContent).toBe('');
	});
});

describe('nldd-multi-line-text-field without a value', () => {
	it('stays in the form with no text when the app sets null', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-multi-line-text-field name="bericht" value="Hallo"></nldd-multi-line-text-field></form>');
		const field = form.querySelector('nldd-multi-line-text-field')!;
		await waitForUpdate(field);
		(field as { value: string | null }).value = null;
		await field.updateComplete;
		expect([...new FormData(form)]).toEqual([['bericht', '']]);
		cleanup(form);
	});
});
