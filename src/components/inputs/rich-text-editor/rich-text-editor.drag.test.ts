import { describe, it, expect, afterEach } from 'vitest';
import { EditorSelection } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './rich-text-editor.js';

type El = HTMLElement & { view: EditorView };

describe('nldd-rich-text-editor: dragging text', () => {
	let wrap: HTMLElement;

	afterEach(() => {
		if (wrap) cleanup(wrap);
	});

	it('shows the dragged text beside the pointer, also in a container that would place or clip a fixed copy', async () => {
		// Containment, as on nldd-message, and a transform, as on a sheet that
		// slides in, make a fixed element take its place from them, not the screen.
		wrap = await fixture<HTMLElement>('<div style="contain: layout; transform: translateY(0); margin: 200px 0 0 120px; overflow: hidden; height: 120px"><nldd-rich-text-editor accessible-label="Bericht" value="Een woord om te slepen"></nldd-rich-text-editor></div>');
		const el = wrap.querySelector<El>('nldd-rich-text-editor')!;
		await waitForUpdate(el);
		el.view.dispatch({ selection: EditorSelection.range(4, 9) });
		const start = el.view.coordsAtPos(6)!;
		const x = start.left;
		const y = (start.top + start.bottom) / 2;
		el.view.contentDOM.dispatchEvent(new MouseEvent('mousedown', { clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0, detail: 1 }));
		window.dispatchEvent(new MouseEvent('mousemove', { clientX: 20, clientY: 30, bubbles: true }));
		const ghost = el.shadowRoot!.querySelector<HTMLElement>('.cm-drag-ghost')!;
		expect(ghost.textContent).toBe('woord');
		const box = ghost.getBoundingClientRect();
		expect([box.left, box.top]).toEqual([32, 42]);
		// Drawn above all, not cut off by the container.
		expect(ghost.matches(':popover-open')).toBe(true);
		// Without the frame a popover gets from the browser.
		const style = getComputedStyle(ghost);
		expect([style.borderTopWidth, style.marginTop, style.pointerEvents, style.opacity]).toEqual(['0px', '0px', 'none', '0.65']);
		window.dispatchEvent(new MouseEvent('mouseup', { clientX: 20, clientY: 30, bubbles: true, button: 0 }));
		expect(el.shadowRoot!.querySelector('.cm-drag-ghost')).toBeNull();
	});

	it('shows the copy where the browser has no `popover` property, as Safari on iOS before 18.3', async () => {
		const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'popover')!;
		Object.defineProperty(HTMLElement.prototype, 'popover', { configurable: true, writable: true, value: null });
		try {
			wrap = await fixture<HTMLElement>('<div><nldd-rich-text-editor accessible-label="Bericht" value="Een woord om te slepen"></nldd-rich-text-editor></div>');
			const el = wrap.querySelector<El>('nldd-rich-text-editor')!;
			await waitForUpdate(el);
			el.view.dispatch({ selection: EditorSelection.range(4, 9) });
			const start = el.view.coordsAtPos(6)!;
			el.view.contentDOM.dispatchEvent(new MouseEvent('mousedown', { clientX: start.left, clientY: (start.top + start.bottom) / 2, bubbles: true, cancelable: true, button: 0, detail: 1 }));
			window.dispatchEvent(new MouseEvent('mousemove', { clientX: 20, clientY: 30, bubbles: true }));
			expect(el.shadowRoot!.querySelector('.cm-drag-ghost')!.matches(':popover-open')).toBe(true);
			window.dispatchEvent(new MouseEvent('mouseup', { clientX: 20, clientY: 30, bubbles: true, button: 0 }));
			expect(el.shadowRoot!.querySelector('.cm-drag-ghost')).toBeNull();
		} finally {
			Object.defineProperty(HTMLElement.prototype, 'popover', own);
		}
	});
});
