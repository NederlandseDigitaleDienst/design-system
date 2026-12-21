import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './rich-text-editor.js';
import '../../actions/toolbar/toolbar.js';

type RichTextEditorEl = HTMLElement & { value: string; maxRows: number; updateComplete: Promise<boolean> };

const lines = (count: number) => Array.from({ length: count }, (_, i) => `Regel ${i + 1}`).join('\n\n');

describe('nldd-rich-text-editor – max-rows', () => {
	let el: RichTextEditorEl;
	let removeTokens: () => void;

	afterEach(() => {
		cleanup(el);
		removeTokens?.();
	});

	it('grows with its text without max-rows', async () => {
		removeTokens = loadTokens();
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst" rows="1"></nldd-rich-text-editor>');
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		const before = scroller.clientHeight;
		el.value = lines(20);
		await waitForUpdate(el);
		expect(el.hasAttribute('max-rows')).toBe(false);
		expect(scroller.clientHeight).toBeGreaterThan(before * 10);
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});

	it('stops growing at max-rows and scrolls the text, under a toolbar that stays above it', async () => {
		removeTokens = loadTokens();
		el = await fixture<RichTextEditorEl>(`
			<nldd-rich-text-editor accessible-label="Tekst" rows="1" max-rows="4">
				<nldd-toolbar slot="toolbar" accessible-label="Opmaak"></nldd-toolbar>
			</nldd-rich-text-editor>
		`);
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		el.value = lines(3);
		await waitForUpdate(el);
		const atFour = scroller.clientHeight;
		el.value = lines(20);
		await waitForUpdate(el);
		expect(scroller.clientHeight).toBe(atFour);
		expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
		expect(getComputedStyle(scroller).overflowY).toBe('auto');
		const toolbar = el.querySelector('nldd-toolbar')!;
		expect(toolbar.getBoundingClientRect().bottom).toBeLessThanOrEqual(scroller.getBoundingClientRect().top + 1);
	});

	it('starts at max-rows when it is below rows, in every resize mode', async () => {
		removeTokens = loadTokens();
		for (const resize of ['auto', 'vertical', 'none']) {
			const reference = await fixture<RichTextEditorEl>(`<nldd-rich-text-editor accessible-label="Tekst" resize="${resize}" rows="2"></nldd-rich-text-editor>`);
			el = await fixture<RichTextEditorEl>(`<nldd-rich-text-editor accessible-label="Tekst" resize="${resize}" max-rows="2"></nldd-rich-text-editor>`);
			const height = (editor: HTMLElement) => editor.shadowRoot!.querySelector('.cm-scroller')!.getBoundingClientRect().height;
			expect(height(el)).toBe(height(reference));
			cleanup(reference);
			cleanup(el);
		}
	});

	it('fades the text at the edge where more waits, only with max-rows', async () => {
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst" rows="1"></nldd-rich-text-editor>');
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		expect(getComputedStyle(scroller).maskImage).toBe('none');
		el.maxRows = 4;
		await el.updateComplete;
		expect(getComputedStyle(scroller).maskImage).toContain('linear-gradient');
	});

	it('releases the fade once the text fits again', async () => {
		removeTokens = loadTokens();
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst" max-rows="3" style="width: 320px"></nldd-rich-text-editor>');
		el.value = lines(10);
		await el.updateComplete;
		await waitForUpdate(el);
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		const fade = () => getComputedStyle(scroller).getPropertyValue('--_scroll-fade-start');
		scroller.scrollTop = scroller.scrollHeight;
		await vi.waitFor(() => expect(fade()).not.toBe('0px'));
		el.value = 'Kort';
		await vi.waitFor(() => expect(fade()).toBe('0px'));
	});

	it('sets no limit and no fade for max-rows="0" in markup', async () => {
		removeTokens = loadTokens();
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst" rows="1" max-rows="3"></nldd-rich-text-editor>');
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		expect(getComputedStyle(scroller).maxHeight).not.toBe('none');
		// As a framework binding writes it: the attribute stays, and is not reflected
		// away.
		el.setAttribute('max-rows', '0');
		await waitForUpdate(el);
		expect(el.getAttribute('max-rows')).toBe('0');
		expect(getComputedStyle(scroller).maxHeight).toBe('none');
		expect(getComputedStyle(scroller).maskImage).toBe('none');
		el.value = lines(20);
		await waitForUpdate(el);
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});

	it('does no fade work without max-rows, and starts once it is set', async () => {
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst"></nldd-rich-text-editor>');
		await waitForUpdate(el);
		const fade = (el as unknown as { _fade: { _scroller: HTMLElement | null; release: () => void } })._fade;
		const release = vi.spyOn(fade, 'release');
		el.value = lines(5);
		await waitForUpdate(el);
		expect(fade._scroller).toBeNull();
		expect(release).not.toHaveBeenCalled();
		el.maxRows = 3;
		await waitForUpdate(el);
		expect(fade._scroller).toBe(el.shadowRoot!.querySelector('.cm-scroller'));
		el.value = lines(6);
		await waitForUpdate(el);
		expect(release).toHaveBeenCalled();
	});

	it('scrolls to the caret on focusAtEnd() when the text is taller than max-rows', async () => {
		removeTokens = loadTokens();
		type Editor = RichTextEditorEl & { focusAtEnd(): void; view: { state: { doc: { length: number } }; coordsAtPos(pos: number): { top: number; bottom: number } | null } };
		const editor = await fixture<Editor>('<nldd-rich-text-editor accessible-label="Tekst" max-rows="3" style="width: 320px"></nldd-rich-text-editor>');
		el = editor;
		editor.value = lines(20);
		await waitForUpdate(editor);
		const scroller = editor.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		expect(scroller.scrollTop).toBe(0);
		editor.focusAtEnd();
		await vi.waitFor(() => {
			const caret = editor.view.coordsAtPos(editor.view.state.doc.length)!;
			const visible = scroller.getBoundingClientRect();
			expect(caret.top).toBeGreaterThanOrEqual(visible.top - 1);
			expect(caret.bottom).toBeLessThanOrEqual(visible.bottom + 1);
		});
	});

	it('reflects max-rows, and drops the attribute again at 0', async () => {
		el = await fixture<RichTextEditorEl>('<nldd-rich-text-editor accessible-label="Tekst"></nldd-rich-text-editor>');
		el.maxRows = 8;
		await el.updateComplete;
		expect(el.getAttribute('max-rows')).toBe('8');
		el.maxRows = 0;
		await el.updateComplete;
		expect(el.hasAttribute('max-rows')).toBe(false);
	});
});
