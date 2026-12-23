import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './code-editor.js';

describe('nldd-code-editor', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('mount een CodeMirror editor', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.cm-editor')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.cm-content')).not.toBeNull();
	});

	it('houdt de caret na verplaatsen, en neemt een value over die de app zette terwijl hij los was', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code" value="eerste tekst"></nldd-code-editor>');
		await waitForUpdate(el);
		type View = { state: { selection: { main: { head: number } }; doc: { toString(): string } }; dispatch(spec: object): void };
		const view = () => (el as unknown as { view: View }).view;
		view().dispatch({ selection: { anchor: 3 } });
		const parent = el.parentElement!;
		el.remove();
		parent.append(el);
		expect(view().state.selection.main.head).toBe(3);
		el.remove();
		(el as HTMLElement & { value: string }).value = 'tweede tekst';
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		parent.append(el);
		expect(view().state.doc.toString()).toBe('tweede tekst');
		expect(view().state.selection.main.head).toBe(0);
	});

	it('toont de initiële waarde in de editor', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code" value="foo: bar"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('foo: bar');
	});

	it('synct de value-property naar de editor', async () => {
		const el2 = await fixture<HTMLElement & { value: string }>('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el2);
		el2.value = 'changed: true';
		await waitForUpdate(el2);
		const content = el2.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('changed: true');
		cleanup(el2);
	});

	it('focus() verlegt de focus naar de interne editor', async () => {
		const el2 = await fixture('<nldd-code-editor accessible-label="Code" value="foo: bar"></nldd-code-editor>');
		await waitForUpdate(el2);
		(el2 as unknown as { focus(): void }).focus();
		const content = el2.shadowRoot!.querySelector('.cm-content');
		expect(el2.shadowRoot!.activeElement).toBe(content);
		cleanup(el2);
	});

	it('focusAtEnd() focuses the editor with the caret after the text', async () => {
		const el2 = await fixture<HTMLElement & { focusAtEnd(): void; view: { state: { doc: { length: number }; selection: { main: { head: number; empty: boolean } } } } }>('<nldd-code-editor accessible-label="Code" value="foo: bar"></nldd-code-editor>');
		await waitForUpdate(el2);
		el2.focusAtEnd();
		expect(el2.shadowRoot!.activeElement).toBe(el2.shadowRoot!.querySelector('.cm-content'));
		const { doc, selection } = el2.view.state;
		expect(doc.length).toBe(8);
		expect(selection.main.empty).toBe(true);
		expect(selection.main.head).toBe(doc.length);
		cleanup(el2);
	});

	it('reflects the wrap attribute', async () => {
		el = await fixture('<nldd-code-editor wrap accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		expect(el.hasAttribute('wrap')).toBe(true);
	});

	it('is not embedded by default', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		expect((el as unknown as { embedded: boolean }).embedded).toBe(false);
		expect(el.hasAttribute('embedded')).toBe(false);
	});

	it('reflects embedded', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		(el as unknown as { embedded: boolean }).embedded = true;
		await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
		expect(el.hasAttribute('embedded')).toBe(true);
	});

	it('readonly blijft focusbaar (content editable, niet "false")', async () => {
		el = await fixture('<nldd-code-editor readonly value="x" accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('contenteditable')).not.toBe('false');
	});

	it('disabled maakt de content niet-bewerkbaar', async () => {
		el = await fixture('<nldd-code-editor disabled accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('contenteditable')).toBe('false');
	});

	it('emits input event en synct value bij typen, zonder het native event van de tekst', async () => {
		const el2 = await fixture<HTMLElement & { value: string }>('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el2);
		const received: unknown[] = [];
		el2.addEventListener('input', ((e: CustomEvent) => { received.push(e.detail?.value); }) as EventListener);
		const content = el2.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		content.focus();
		document.execCommand('insertText', false, 'foo: bar');
		await waitForUpdate(el2);
		expect(received).toEqual(['foo: bar']);
		expect(el2.value).toBe('foo: bar');
		cleanup(el2);
	});

	it('formResetCallback restores the initial value', async () => {
		const el2 = await fixture<HTMLElement & { formResetCallback: () => void; value: string }>(
			'<nldd-code-editor accessible-label="Code" value="initial"></nldd-code-editor>',
		);
		await waitForUpdate(el2);
		el2.value = 'edited';
		await waitForUpdate(el2);
		expect(el2.value).toBe('edited');
		el2.formResetCallback();
		await waitForUpdate(el2);
		expect(el2.value).toBe('initial');
		cleanup(el2);
	});

	it('formStateRestoreCallback applies a string state', async () => {
		const el2 = await fixture<HTMLElement & { formStateRestoreCallback: (state: unknown) => void; value: string }>(
			'<nldd-code-editor accessible-label="Code"></nldd-code-editor>',
		);
		await waitForUpdate(el2);
		el2.formStateRestoreCallback('restored');
		await waitForUpdate(el2);
		expect(el2.value).toBe('restored');
		cleanup(el2);
	});

	it('formStateRestoreCallback ignores non-string state', async () => {
		const el2 = await fixture<HTMLElement & { formStateRestoreCallback: (state: unknown) => void; value: string }>(
			'<nldd-code-editor accessible-label="Code" value="kept"></nldd-code-editor>',
		);
		await waitForUpdate(el2);
		el2.formStateRestoreCallback(new FormData());
		await waitForUpdate(el2);
		expect(el2.value).toBe('kept');
		cleanup(el2);
	});


	/* ============================================================
	   Editable a11y (textbox semantics — parity with <textarea>)
	   ============================================================ */

	// CodeMirror's content is a bare contenteditable; it must carry the textbox
	// semantics a native textarea had so screen readers announce it (WCAG 4.1.2).
	it('gives the content role=textbox and aria-multiline', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('role')).toBe('textbox');
		expect(content.getAttribute('aria-multiline')).toBe('true');
	});

	it('reflects readonly as aria-readonly on the content', async () => {
		el = await fixture('<nldd-code-editor readonly accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('aria-readonly')).toBe('true');
	});

	it('reflects disabled as aria-readonly on the content', async () => {
		el = await fixture('<nldd-code-editor disabled accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('aria-readonly')).toBe('true');
	});

	it('reflects required as aria-required on the content', async () => {
		el = await fixture('<nldd-code-editor required accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('aria-required')).toBe('true');
	});

	it('omits aria-readonly/aria-required by default', async () => {
		el = await fixture('<nldd-code-editor accessible-label="Code"></nldd-code-editor>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.hasAttribute('aria-readonly')).toBe(false);
		expect(content.hasAttribute('aria-required')).toBe(false);
	});

	// fix 8: focusFromPoint is documented as a no-op on a non-editable view. On a
	// read-only editor a direct call must not move the caret (it early-returns on
	// state.readOnly before dispatching any selection change).
	it('focusFromPoint does not move the caret on a read-only view', async () => {
		const el2 = await fixture<HTMLElement & { focusFromPoint(x: number, y: number): void }>(
			'<nldd-code-editor readonly value="line one\nline two\nline three" accessible-label="Code"></nldd-code-editor>',
		);
		await waitForUpdate(el2);
		const view = (el2 as unknown as { view: { state: { selection: { main: { head: number } } } } }).view;
		const before = view.state.selection.main.head;
		// A point well inside the content; on an editable view this would move the
		// caret there. Read-only must leave the selection untouched.
		el2.focusFromPoint(40, 40);
		await waitForUpdate(el2);
		expect(view.state.selection.main.head).toBe(before);
		cleanup(el2);
	});

	it('updates aria-readonly/aria-required when readonly/required toggle at runtime', async () => {
		const el2 = await fixture<HTMLElement & { readonly: boolean; required: boolean }>(
			'<nldd-code-editor accessible-label="Code"></nldd-code-editor>',
		);
		await waitForUpdate(el2);
		const content = el2.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.hasAttribute('aria-readonly')).toBe(false);

		el2.readonly = true;
		el2.required = true;
		await waitForUpdate(el2);
		expect(content.getAttribute('aria-readonly')).toBe('true');
		expect(content.getAttribute('aria-required')).toBe('true');

		el2.readonly = false;
		el2.required = false;
		await waitForUpdate(el2);
		expect(content.hasAttribute('aria-readonly')).toBe(false);
		expect(content.hasAttribute('aria-required')).toBe(false);
		cleanup(el2);
	});
});

describe('nldd-code-editor – focus() before the view', () => {
	let box: HTMLElement;

	afterEach(() => box.remove());

	it('focuses the editor once it has mounted, as htmx does with autofocus after a swap', async () => {
		box = document.createElement('div');
		document.body.append(box);
		box.innerHTML = '<nldd-code-editor accessible-label="Tekst" autofocus value="Hallo"></nldd-code-editor>';
		const el = box.firstElementChild as HTMLElement & { updateComplete: Promise<boolean> };
		el.focus();
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.cm-content'));
	});

	it('leaves focus that moved on before the mount', async () => {
		box = document.createElement('div');
		document.body.append(box);
		box.innerHTML = '<nldd-code-editor accessible-label="Tekst"></nldd-code-editor><button>Elders</button>';
		const el = box.firstElementChild as HTMLElement & { updateComplete: Promise<boolean> };
		el.focus();
		box.querySelector('button')!.focus();
		await waitForUpdate(el);
		expect(document.activeElement).toBe(box.querySelector('button'));
	});

	it('leaves Escape with a selection to what is around it', async () => {
		box = document.createElement('div');
		document.body.append(box);
		box.innerHTML = '<nldd-code-editor accessible-label="Tekst" value="Hallo"></nldd-code-editor>';
		const el = box.firstElementChild as HTMLElement & { updateComplete: Promise<boolean>; view: { dispatch(spec: object): void } };
		await waitForUpdate(el);
		el.view.dispatch({ selection: { anchor: 0, head: 5 } });
		const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, composed: true });
		el.shadowRoot!.querySelector('.cm-content')!.dispatchEvent(escape);
		expect(escape.defaultPrevented).toBe(false);
	});
});
