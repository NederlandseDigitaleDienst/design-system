import { describe, it, expect, afterEach, onTestFinished, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate, nextFrames, until } from '../../../test-utils.js';
import type { NLDDCodeViewer } from './code-viewer.js';
import './code-viewer.js';
import { loadTokens } from '../../../test-tokens.js';
import { pairChangedLines, parseUnifiedDiff } from './code-viewer.diff.js';

describe('nldd-code-viewer', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-code-viewer>hello</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('mount een read-only CodeMirror editor', async () => {
		el = await fixture('<nldd-code-viewer>hello</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.cm-editor')).not.toBeNull();
		const content = el.shadowRoot!.querySelector('.cm-content') as HTMLElement;
		expect(content.getAttribute('contenteditable')).toBe('false');
	});

	it('toont slot content in de editor', async () => {
		el = await fixture('<nldd-code-viewer>example content</nldd-code-viewer>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('example content');
	});

	it('kondigt de read-only content niet aan als een editable textbox', async () => {
		el = await fixture('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.getAttribute('role')).toBe('code'); // not CodeMirror's default "textbox"
	});

	it('laat de textbox-attributen van CodeMirror niet op role="code" staan', async () => {
		el = await fixture('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		const viewer = el as NLDDCodeViewer;
		const expectNoTextboxAttrs = () => {
			const content = el.shadowRoot!.querySelector('.cm-content')!;
			expect(content.hasAttribute('aria-multiline')).toBe(false);
			expect(content.hasAttribute('aria-readonly')).toBe(false);
		};
		expectNoTextboxAttrs();

		el.textContent = 'y';
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.cm-content')!.textContent).toContain('y');
		expectNoTextboxAttrs();

		viewer.wrap = true;
		await waitForUpdate(el);
		expectNoTextboxAttrs();
	});

	// Regression: a detach/reattach — as Vue <KeepAlive> does when switching a
	// v-if panel back into view — destroyed the CodeMirror view on disconnect
	// but never re-mounted it (Lit's firstUpdated is one-shot), so the viewer
	// came back blank until a page reload. The base class now re-mounts from the
	// preserved document on reconnect.
	it('rebuilds the view with its content after a detach/reattach', async () => {
		el = await fixture('<nldd-code-viewer language="yaml">a: 1\nb: 2</nldd-code-viewer>');
		await waitForUpdate(el);
		const parent = el.parentElement!;
		const marker = document.createComment('placeholder');

		// Detach (disconnectedCallback → destroyEditor), then reattach.
		parent.replaceChild(marker, el);
		expect(el.shadowRoot!.querySelector('.cm-content')).toBeNull();
		parent.replaceChild(el, marker);
		await waitForUpdate(el);

		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('a: 1');
		expect(content.textContent).toContain('b: 2');
	});

	// A long file in a frame of its own. With `wrap` nothing overflows sideways,
	// so the scroller used to stay out of the tab order while it scrolled
	// vertically (axe: scrollable-region-focusable, WCAG 2.1.1).
	it('max-height caps the block, and the scroller that overflows is a named tab stop', async () => {
		const lines = Array.from({ length: 80 }, (_, i) => `regel: ${i}`).join('\n');
		el = await fixture(`<nldd-code-viewer wrap max-height="200px">${lines}</nldd-code-viewer>`);
		await waitForUpdate(el);
		const block = el.shadowRoot!.querySelector('.code-viewer') as HTMLElement;
		const scroller = el.shadowRoot!.querySelector('.cm-scroller') as HTMLElement;
		expect(block.getBoundingClientRect().height).toBeLessThanOrEqual(200);
		await expect.poll(() => scroller.getAttribute('tabindex')).toBe('0');
		expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
		expect(scroller.getAttribute('role')).toBe('region');
		expect(scroller.getAttribute('aria-label')).toBeTruthy();
	});

	it('max-height without a unit is ignored', async () => {
		el = await fixture('<nldd-code-viewer max-height="40">a: 1</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_code-viewer-max-height')).toBe('');
		expect(el.matches(':state(invalid-max-height)')).toBe(true);
	});

	it('max-height leaves a short block at its own height, without a tab stop', async () => {
		el = await fixture('<nldd-code-viewer wrap max-height="200px">a: 1</nldd-code-viewer>');
		await waitForUpdate(el);
		const block = el.shadowRoot!.querySelector('.code-viewer') as HTMLElement;
		const scroller = el.shadowRoot!.querySelector('.cm-scroller') as HTMLElement;
		expect(block.getBoundingClientRect().height).toBeLessThan(200);
		expect(scroller.hasAttribute('tabindex')).toBe(false);
	});

	// A line that scrolls passed under the copy button and stopped at its edge.
	it('fades the surface in behind the copy button while the code overflows, and not before', async () => {
		onTestFinished(loadTokens());
		const fade = () => getComputedStyle(el.shadowRoot!.querySelector('.code-viewer__actions')!, '::before').backgroundImage;
		el = await fixture(`<div style="width: 240px"><nldd-code-viewer>${'regel '.repeat(60)}</nldd-code-viewer></div>`).then((wrap) => wrap.firstElementChild as HTMLElement);
		await waitForUpdate(el);
		await expect.poll(() => el.shadowRoot!.querySelector('.cm-scroller')!.getAttribute('tabindex')).toBe('0');
		expect(fade()).toMatch(/^radial-gradient/);
		// Scrolled to its end, the line stops where the fade ends, not under it.
		const room = (viewer: HTMLElement) => {
			const actions = viewer.shadowRoot!.querySelector('.code-viewer__actions')!;
			// The fade reaches from the right edge of the box as far as it is wide.
			return parseFloat(getComputedStyle(viewer.shadowRoot!.querySelector('.cm-content')!).paddingRight)
				- parseFloat(getComputedStyle(actions, '::before').width);
		};
		expect(Math.abs(room(el))).toBeLessThan(1);
		const padding = (viewer: HTMLElement) => parseFloat(getComputedStyle(viewer.shadowRoot!.querySelector('.cm-content')!).paddingRight);
		const overflowing = padding(el);
		el.parentElement!.remove();
		el = await fixture('<nldd-code-viewer>a: 1</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(fade()).toBe('none');
		expect(padding(el)).toBeLessThan(overflowing);
	});

	it('reflects the wrap attribute', async () => {
		el = await fixture('<nldd-code-viewer wrap>x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.hasAttribute('wrap')).toBe(true);
	});

	it('rendert inhoud plain zonder taal', async () => {
		el = await fixture('<nldd-code-viewer>const x = 1;</nldd-code-viewer>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('const x = 1;');
	});

	it('highlight de inhoud met een bekende taal (CM tokens)', async () => {
		el = await fixture('<nldd-code-viewer language="json">{"foo": 1, "bar": true}</nldd-code-viewer>');
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('"foo"');
		// CodeMirror wraps highlighted tokens in <span> nodes; plain text has none.
		expect(content.querySelectorAll('span').length).toBeGreaterThan(0);
	});

	it('onbekende taal: rendert plain zonder fout', async () => {
		el = await fixture('<nldd-code-viewer language="not-a-real-language">plain text</nldd-code-viewer>');
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('plain text');
	});


	/* ============================================================
	   Container (appearance)
	   ============================================================ */

	it('defaults to appearance="box-tinted"', async () => {
		el = await fixture('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		// Both defaults are kept out of the DOM; the properties are the source of truth.
		expect((el as unknown as { appearance: string }).appearance).toBe('box-tinted');
		expect(el.hasAttribute('appearance')).toBe(false);
	});

	it('reflects appearance attribute', async () => {
		el = await fixture('<nldd-code-viewer appearance="simple">x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.getAttribute('appearance')).toBe('simple');
		expect((el as { appearance?: string }).appearance).toBe('simple');
	});

	it('reflects a non-default appearance value', async () => {
		// 'box-tinted' is the default and is kept out of the DOM (covered above);
		// the other two must reflect, since the styles select on them.
		el = await fixture('<nldd-code-viewer appearance="box-base">x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.getAttribute('appearance')).toBe('box-base');
	});


	/* ============================================================
	   Copy button
	   ============================================================ */

	it('renders the copy button by default', async () => {
		el = await fixture('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.code-viewer__copy-button')).not.toBeNull();
	});

	it('no-copy hides the copy button', async () => {
		el = await fixture('<nldd-code-viewer no-copy>x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.code-viewer__copy-button')).toBeNull();
	});

	it('clicking copy writes the raw slot text to the clipboard', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>hello world</nldd-code-viewer>');
			await waitForUpdate(el);
			(el as unknown as NLDDCodeViewer)._copy.press();
			await waitForUpdate(el);
			expect(writeText).toHaveBeenCalledWith('hello world');
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('success state swaps icon to check-mark and opens the tooltip', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			await waitForUpdate(el);
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await waitForUpdate(el);
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('success');
			const iconBtn = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-icon-button');
			expect(iconBtn!.getAttribute('icon')).toBe('check-mark');
			const tooltip = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-tooltip');
			expect(tooltip!.hasAttribute('open')).toBe(true);
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('failure state keeps the copy icon and opens the tooltip with failure text', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			await waitForUpdate(el);
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await waitForUpdate(el);
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('failure');
			const iconBtn = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-icon-button');
			expect(iconBtn!.getAttribute('icon')).toBe('copy');
			const tooltip = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-tooltip');
			expect(tooltip!.getAttribute('text')).toBe('Kopiëren mislukt');
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a failure stays and clears on blur', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
		vi.useFakeTimers();
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const litEl = el as HTMLElement & { updateComplete: Promise<boolean> };
			await litEl.updateComplete;
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await litEl.updateComplete;
			await vi.advanceTimersByTimeAsync(5000);
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('failure');

			const iconBtn = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-icon-button')!;
			iconBtn.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
		} finally {
			vi.useRealTimers();
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a success stays while the pointer is on the button, and clears after it leaves', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		vi.useFakeTimers();
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const litEl = el as HTMLElement & { updateComplete: Promise<boolean> };
			await litEl.updateComplete;
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await litEl.updateComplete;
			await vi.advanceTimersByTimeAsync(5000);
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('success');
			const tooltip = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-tooltip')!;
			expect(tooltip.hasAttribute('open')).toBe(true);

			// Crossing onto the tooltip keeps it.
			tooltip.dispatchEvent(new PointerEvent('pointerleave'));
			await vi.advanceTimersByTimeAsync(100);
			tooltip.dispatchEvent(new PointerEvent('pointerenter'));
			await vi.advanceTimersByTimeAsync(1000);
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('success');

			tooltip.dispatchEvent(new PointerEvent('pointerleave'));
			await vi.advanceTimersByTimeAsync(400);
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
		} finally {
			vi.useRealTimers();
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a success stays after the pointer leaves while the button has focus', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const litEl = el as HTMLElement & { updateComplete: Promise<boolean> };
			await litEl.updateComplete;
			const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;
			// As on touch: the tap focuses the button, and the pointer leaves right after.
			await (el as unknown as NLDDCodeViewer)._copy.press({ currentTarget: button } as unknown as Event);
			await litEl.updateComplete;
			const tooltip = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-tooltip')!;
			tooltip.dispatchEvent(new PointerEvent('pointerleave'));
			await new Promise((resolve) => setTimeout(resolve, 400));
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('success');
			button.blur();
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a success clears on blur', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const litEl = el as HTMLElement & { updateComplete: Promise<boolean> };
			await litEl.updateComplete;
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await litEl.updateComplete;
			const iconBtn = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-icon-button')!;
			iconBtn.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('tooltip dismiss (Escape) resets copy state to idle', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		vi.useFakeTimers();
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const litEl = el as HTMLElement & { updateComplete: Promise<boolean> };
			await litEl.updateComplete;
			await (el as unknown as NLDDCodeViewer)._copy.press();
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('success');
			const tooltip = el.shadowRoot!.querySelector('.code-viewer__copy-button nldd-tooltip')!;
			tooltip.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
			expect(tooltip.hasAttribute('open')).toBe(false);
			await vi.advanceTimersByTimeAsync(2100);
			await litEl.updateComplete;
			expect((el as unknown as NLDDCodeViewer)._copy.state).toBe('idle');
		} finally {
			vi.useRealTimers();
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a scroll clears the outcome, also with focus on the button', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const viewer = el as unknown as NLDDCodeViewer;
			await viewer.updateComplete;
			const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('success');
			window.dispatchEvent(new Event('scroll'));
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('idle');
			const iconBtn = el.shadowRoot!.querySelector('nldd-icon-button')!;
			expect(iconBtn.getAttribute('icon')).toBe('copy');
			expect(el.shadowRoot!.querySelector('nldd-tooltip')!.hasAttribute('open')).toBe(false);
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a resize clears the outcome, as a scroll does', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const viewer = el as unknown as NLDDCodeViewer;
			await viewer.updateComplete;
			const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('success');
			window.dispatchEvent(new Event('resize'));
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('idle');
			const iconBtn = el.shadowRoot!.querySelector('nldd-icon-button')!;
			expect(iconBtn.getAttribute('icon')).toBe('copy');
			expect(el.shadowRoot!.querySelector('nldd-tooltip')!.hasAttribute('open')).toBe(false);
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	// The content of nldd-page scrolls in its shadow root, where a scroll
	// event never reaches the document.
	it('a scroller in a shadow root clears the outcome too', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		const host = document.createElement('div');
		host.attachShadow({ mode: 'open' }).innerHTML = '<div style="overflow:auto;height:100px"><div style="height:1000px"><slot></slot></div></div>';
		host.innerHTML = '<nldd-code-viewer>x</nldd-code-viewer>';
		document.body.append(host);
		try {
			const viewer = host.firstElementChild as NLDDCodeViewer;
			await viewer.updateComplete;
			const button = viewer.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('success');
			(host.shadowRoot!.firstElementChild as HTMLElement).scrollTop = 20;
			await until(() => viewer._copy.state === 'idle');
			expect(viewer.shadowRoot!.querySelector('nldd-tooltip')!.hasAttribute('open')).toBe(false);
		} finally {
			host.remove();
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('a tap or a pen shows the outcome for 2 seconds, a click keeps it while focused', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
		vi.useFakeTimers();
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			const viewer = el as unknown as NLDDCodeViewer;
			await viewer.updateComplete;
			const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;

			button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('success');
			await vi.advanceTimersByTimeAsync(2100);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('idle');

			button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'pen', bubbles: true, composed: true }));
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			await vi.advanceTimersByTimeAsync(2100);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('idle');

			button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true, composed: true }));
			await viewer._copy.press({ currentTarget: button } as unknown as Event);
			await viewer.updateComplete;
			await vi.advanceTimersByTimeAsync(2100);
			await viewer.updateComplete;
			expect(viewer._copy.state).toBe('success');
		} finally {
			vi.useRealTimers();
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	// Off a secure context navigator.clipboard is undefined, so the copy button
	// would be a dead button that only ever flashes "Kopiëren mislukt". It must
	// not render at all when the Clipboard API can't work.
	it('hides the copy button on a non-secure context (no clipboard)', async () => {
		const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'isSecureContext');
		Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.code-viewer__copy-button')).toBeNull();
			// The reserved actions space is dropped too (internal attribute).
			expect(el.hasAttribute('copy-unavailable')).toBe(true);
		} finally {
			if (originalDescriptor) Object.defineProperty(window, 'isSecureContext', originalDescriptor);
		}
	});

	it('hides the copy button when navigator.clipboard is undefined even in a secure context', async () => {
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
		try {
			el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.code-viewer__copy-button')).toBeNull();
			expect(el.hasAttribute('copy-unavailable')).toBe(true);
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('renders the copy button when the clipboard is available (secure context)', async () => {
		// The test browser is a secure context with a real clipboard; assert the
		// positive case so the two hide-cases above are meaningful.
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.code-viewer__copy-button')).not.toBeNull();
		expect(el.hasAttribute('copy-unavailable')).toBe(false);
	});


	/* ============================================================
	   Reactive slot text (character-data mutations)
	   ============================================================ */

	// A framework that patches an existing text node in place ({{ reactiveString }})
	// mutates characterData without swapping the node, so no slotchange fires. The
	// viewer's MutationObserver must catch it and re-read the content.
	it('updates when a slotted text node mutates in place (no slotchange)', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>before</nldd-code-viewer>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.cm-content')!.textContent).toContain('before');

		// Mutate the existing text node's data — no add/remove, so no slotchange.
		const textNode = el.firstChild as Text;
		textNode.data = 'after';
		await waitForUpdate(el);

		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('after');
		expect(content.textContent).not.toContain('before');
	});


	/* ============================================================
	   Detach / reattach with changed slot content
	   ============================================================ */

	// The base re-mounts from getRemountDoc() on reconnect; the viewer overrides it
	// to read the live slot, so content swapped while detached shows on reattach
	// (rather than the stale doc captured on disconnect).
	it('reflects slot content changed while detached, on reattach', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>original</nldd-code-viewer>');
		await waitForUpdate(el);
		const parent = el.parentElement!;
		const marker = document.createComment('placeholder');

		parent.replaceChild(marker, el);
		// Swap the light-DOM content while detached (observers are disconnected).
		el.textContent = 'replaced';
		parent.replaceChild(el, marker);
		await waitForUpdate(el);

		const content = el.shadowRoot!.querySelector('.cm-content')!;
		expect(content.textContent).toContain('replaced');
		expect(content.textContent).not.toContain('original');
	});


	/* ============================================================
	   Scrollable region a11y (ResizeObserver)
	   ============================================================ */

	// A long unwrapped line overflows horizontally; the scroller becomes the
	// focusable, labeled scroll region (WCAG 2.1.1).
	it('marks the scroller focusable + labeled when content overflows', async () => {
		el = await fixture<NLDDCodeViewer>(
			`<nldd-code-viewer style="width: 120px">${'x'.repeat(400)}</nldd-code-viewer>`,
		);
		await waitForUpdate(el);
		await nextFrames();
		const scroller = el.shadowRoot!.querySelector('.cm-scroller')!;
		expect(scroller.getAttribute('tabindex')).toBe('0');
		expect(scroller.getAttribute('role')).toBe('region');
		expect(scroller.getAttribute('aria-label')).toBe('Code');
		expect((el as unknown as NLDDCodeViewer)._isScrollable).toBe(true);
	});

	// Regression (fix 1): a width:0 ResizeObserver tick — as forceScrollLayerRepaint
	// produces during a color-scheme flip — must NOT strip the scroll region's
	// a11y attributes off an overflowing block.
	it('keeps the scroll region a11y attributes across a width:0 resize tick', async () => {
		el = await fixture<NLDDCodeViewer>(
			`<nldd-code-viewer style="width: 120px">${'x'.repeat(400)}</nldd-code-viewer>`,
		);
		await waitForUpdate(el);
		await nextFrames();
		const scroller = el.shadowRoot!.querySelector('.cm-scroller') as HTMLElement;
		expect(scroller.getAttribute('role')).toBe('region');

		// Simulate the transient reflow: hide → force layout → show. This fires the
		// ResizeObserver with a 0-width contentRect, which the guard must ignore.
		const prevDisplay = scroller.style.display;
		scroller.style.display = 'none';
		void scroller.offsetHeight;
		scroller.style.display = prevDisplay;
		await nextFrames();

		// Still reachable — attributes intact.
		expect(scroller.getAttribute('tabindex')).toBe('0');
		expect(scroller.getAttribute('role')).toBe('region');
		expect((el as unknown as NLDDCodeViewer)._isScrollable).toBe(true);
	});

	// A direct _updateScrollable() while the scroller measures 0×0 (no layout) must
	// be a no-op, not a strip — this is the unit-level guard behind fix 1.
	it('_updateScrollable ignores a 0-width measurement', async () => {
		el = await fixture<NLDDCodeViewer>(
			`<nldd-code-viewer style="width: 120px">${'x'.repeat(400)}</nldd-code-viewer>`,
		);
		await waitForUpdate(el);
		await nextFrames();
		// _updateScrollable/_isScrollable are private on the class; reach them via a
		// plain structural type (intersecting with the class would collapse to never).
		const viewer = el as unknown as { _updateScrollable(): void; _isScrollable: boolean };
		const scroller = el.shadowRoot!.querySelector('.cm-scroller') as HTMLElement;
		expect(scroller.getAttribute('role')).toBe('region');

		// Zero out layout, then call the recompute directly: it must bail rather
		// than flip _isScrollable false and strip the attributes.
		scroller.style.display = 'none';
		viewer._updateScrollable();
		scroller.style.display = '';
		expect(viewer._isScrollable).toBe(true);
		expect(scroller.getAttribute('role')).toBe('region');
	});


	/* ============================================================
	   Sizing (wrap vs horizontal scroll)
	   ============================================================ */

	// wrap breaks long lines instead of scrolling, so the scroller never overflows
	// and stays out of the tab order.
	it('wrap keeps the scroller non-scrollable (no horizontal overflow)', async () => {
		el = await fixture<NLDDCodeViewer>(
			`<nldd-code-viewer wrap style="width: 120px">${'x'.repeat(400)}</nldd-code-viewer>`,
		);
		await waitForUpdate(el);
		await nextFrames();
		const scroller = el.shadowRoot!.querySelector('.cm-scroller') as HTMLElement;
		expect((el as unknown as NLDDCodeViewer)._isScrollable).toBe(false);
		expect(scroller.hasAttribute('tabindex')).toBe(false);
		expect(scroller.hasAttribute('role')).toBe(false);
	});


	/* ============================================================
	   Programmatic focus (fix 6)
	   ============================================================ */

	// A read-only viewer's focus() must land on the labeled scroll region
	// (.cm-scroller), the same target a keyboard tab reaches — not the
	// non-editable .cm-content the base focus() would target.
	it('focus() targets the scroller when the content is scrollable', async () => {
		el = await fixture<NLDDCodeViewer>(
			`<nldd-code-viewer style="width: 120px">${'x'.repeat(400)}</nldd-code-viewer>`,
		);
		await waitForUpdate(el);
		await nextFrames();
		(el as unknown as { focus(): void }).focus();
		const scroller = el.shadowRoot!.querySelector('.cm-scroller');
		expect(el.shadowRoot!.activeElement).toBe(scroller);
	});

	// Nothing to focus when the content doesn't overflow (the scroller isn't
	// focusable), so focus() is a no-op rather than landing on .cm-content.
	it('focus() is a no-op when the content is not scrollable', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>x</nldd-code-viewer>');
		await waitForUpdate(el);
		(el as unknown as { focus(): void }).focus();
		expect(el.shadowRoot!.activeElement).toBeNull();
	});
});

const DIFF = `diff --git a/aanvraag.ts b/aanvraag.ts
--- a/aanvraag.ts
+++ b/aanvraag.ts
@@ -1,4 +1,5 @@
 const aanvraag = {
-  status: 'nieuw',
+  status: 'in behandeling',
+  team: 'Uitvoering',
 };
@@ -20,2 +21,2 @@
-const a = 1;
+const totaalAnders = 'Dossier D-318';
\\ No newline at end of file`;

describe('parseUnifiedDiff', () => {
	it('telt de oude en nieuwe regelnummers vanaf de @@-koppen en laat de bestandskoppen weg', () => {
		const parsed = parseUnifiedDiff(DIFF);
		expect(parsed.doc.split('\n')[0]).toBe('const aanvraag = {');
		expect(parsed.lines.map((l) => [l.kind, l.oldNumber, l.newNumber])).toEqual([
			['context', 1, 1],
			['removed', 2, null],
			['added', null, 2],
			['added', null, 3],
			['context', 3, 4],
			['removed', 20, null],
			['added', null, 21],
		]);
		expect(parsed.lines[0].hunk).toBe('@@ -1,4 +1,5 @@');
		expect(parsed.lines[5].hunk).toBe('@@ -20,2 +21,2 @@');
		expect([parsed.added, parsed.removed]).toEqual([3, 2]);
	});

	it('begint zonder @@-kop bij regel 1', () => {
		const parsed = parseUnifiedDiff(' a\n-b\n+c');
		expect(parsed.lines.map((l) => [l.oldNumber, l.newNumber])).toEqual([[1, 1], [2, null], [null, 2]]);
	});

	it('neemt de koppen van een volgend bestand niet voor code', () => {
		const parsed = parseUnifiedDiff(`diff --git a/a.ts b/a.ts
index 1111111..2222222 100644
--- a/a.ts
+++ b/a.ts
@@ -1,2 +1,2 @@
 een
-twee
+drie
diff --git a/b.ts b/b.ts
index 3333333..4444444 100644
--- a/b.ts
+++ b/b.ts
@@ -10 +10 @@
-oud
+nieuw`);
		expect(parsed.doc).toBe('een\ntwee\ndrie\noud\nnieuw');
		expect(parsed.lines.map((l) => [l.kind, l.oldNumber, l.newNumber])).toEqual([
			['context', 1, 1],
			['removed', 2, null],
			['added', null, 2],
			['removed', 10, null],
			['added', null, 10],
		]);
		expect([parsed.added, parsed.removed]).toEqual([2, 2]);
	});

	it('telt de regels die buiten de telling van hun @@-kop vallen', () => {
		const parsed = parseUnifiedDiff('@@ -1 +1 @@\n-a\n+b\n+te veel');
		expect(parsed.lines.map((l) => l.text)).toEqual(['a', 'b']);
		expect(parsed.dropped).toBe(1);
		expect(parseUnifiedDiff(`@@ -1 +1 @@\n-a\n+b\ndiff --git a/c b/c\n--- a/c\n+++ b/c\n@@ -1 +1 @@\n-c\n+d`).dropped).toBe(0);
	});

	it('nummert een nieuw en een verwijderd bestand zoals git', () => {
		const created = parseUnifiedDiff('--- /dev/null\n+++ b/nieuw.ts\n@@ -0,0 +1,2 @@\n+a\n+b');
		expect(created.lines.map((l) => [l.kind, l.oldNumber, l.newNumber])).toEqual([['added', null, 1], ['added', null, 2]]);
		const deleted = parseUnifiedDiff('--- a/oud.ts\n+++ /dev/null\n@@ -1,2 +0,0 @@\n-a\n-b');
		expect(deleted.lines.map((l) => [l.kind, l.oldNumber, l.newNumber])).toEqual([['removed', 1, null], ['removed', 2, null]]);
	});

	it('laat zonder @@-kop de bestandskop weg, maar niet een coderegel die met --- begint', () => {
		const headed = parseUnifiedDiff('diff --git a/a.sql b/a.sql\n--- a/a.sql\n+++ b/a.sql\n-oud\n+nieuw');
		expect(headed.lines.map((l) => [l.kind, l.text])).toEqual([['removed', 'oud'], ['added', 'nieuw']]);
		const code = parseUnifiedDiff('--- commentaar\n+nieuw');
		expect(code.lines.map((l) => [l.kind, l.text])).toEqual([['removed', '-- commentaar'], ['added', 'nieuw']]);
	});

	it('paart verwijderde en direct volgende toegevoegde regels op volgorde', () => {
		expect(pairChangedLines(parseUnifiedDiff(DIFF).lines)).toEqual([[1, 2], [5, 6]]);
	});
});

describe('nldd-code-viewer diff', () => {
	let el: NLDDCodeViewer;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mount = async (content = DIFF) => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer diff></nldd-code-viewer>');
		el.textContent = content;
		await waitForUpdate(el);
		await el.updateComplete;
		return el.shadowRoot!;
	};

	it('toont de code zonder de tekens en kleurt toegevoegde en verwijderde regels', async () => {
		const root = await mount();
		const lines = [...root.querySelectorAll('.cm-line')];
		expect(lines[1].classList.contains('cm-diff-removed')).toBe(true);
		expect(lines[2].classList.contains('cm-diff-added')).toBe(true);
		expect(root.querySelector('.cm-content')!.textContent).not.toContain('+++');
		expect(root.querySelectorAll('.cm-diff-hunk')).toHaveLength(2);
	});

	it('toont oude en nieuwe regelnummers in twee kolommen', async () => {
		const root = await mount();
		const numbers = (name: string) => [...root.querySelectorAll(`.cm-diff-${name}-gutter .cm-gutterElement`)].map((n) => n.textContent).filter(Boolean);
		expect(numbers('old')).toContain('20');
		expect(numbers('new')).toContain('21');
		expect(numbers('sign')).toEqual(expect.arrayContaining(['+', '−']));
	});

	it('vertelt een screenreader wat er veranderd is', async () => {
		const root = await mount();
		expect(root.querySelector('.code-viewer__diff-summary')!.textContent).toBe('3 regels toegevoegd, 2 regels verwijderd');
		const labels = [...root.querySelectorAll('.cm-diff-line-label')].map((n) => n.textContent);
		expect(labels).toContain('Verwijderd, regel 2: ');
		expect(labels).toContain('Toegevoegd, regel 3: ');
		expect(root.querySelector('.cm-gutters')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('markeert de gewijzigde woorden, maar niet als het grootste deel van de regel anders is', async () => {
		const root = await mount();
		const words = [...root.querySelectorAll('.cm-diff-removed-word, .cm-diff-added-word')].map((n) => n.textContent);
		expect(words).toEqual(['nieuw', 'in behandeling']);
	});

	it('kopieert de diff zelf', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		const originalClipboard = navigator.clipboard;
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		try {
			await mount();
			el._copy.press();
			await waitForUpdate(el);
			expect(writeText).toHaveBeenCalledWith(DIFF);
		} finally {
			Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
		}
	});

	it('leest de inhoud als diff zodra diff aan gaat', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer></nldd-code-viewer>');
		el.textContent = DIFF;
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		expect(root.querySelector('.cm-diff-added')).toBeNull();
		el.diff = true;
		await el.updateComplete;
		expect(root.querySelector('.cm-diff-added')).not.toBeNull();
		expect(root.querySelector('.code-viewer__diff-summary')!.textContent).toBe('3 regels toegevoegd, 2 regels verwijderd');
		expect([...root.querySelectorAll('.cm-line')].some((line) => line.textContent!.startsWith('@@'))).toBe(false);
	});

	it('toont de diff als gewone tekst zodra diff uit gaat', async () => {
		const root = await mount();
		el.diff = false;
		await el.updateComplete;
		expect(root.querySelector('.cm-diff-added')).toBeNull();
		expect(root.querySelector('.code-viewer__diff-summary')).toBeNull();
		expect(root.querySelector('.cm-content')!.textContent).toContain('@@ -1,4 +1,5 @@');
	});
	it('maakt een simple viewer met kopieerknop minstens zo hoog als de knop', async () => {
		const removeTokens = loadTokens();
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer appearance="simple" language="javascript" code="const a = 1;"></nldd-code-viewer>');
		await waitForUpdate(el);
		await nextFrames();
		const frame = el.shadowRoot!.querySelector('.code-viewer')!.getBoundingClientRect();
		const button = el.shadowRoot!.querySelector('nldd-icon-button')!.getBoundingClientRect();
		expect(frame.bottom).toBeGreaterThanOrEqual(button.bottom - 0.01);
		removeTokens();
	});

	it('laat het einde van een lange regel in een simple viewer naast de kopieerknop staan', async () => {
		const removeTokens = loadTokens();
		el = await fixture<NLDDCodeViewer>(`<nldd-code-viewer appearance="simple" style="width: 240px">${'const greet = name;'.repeat(6)}</nldd-code-viewer>`);
		await waitForUpdate(el);
		await nextFrames();
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.cm-scroller')!;
		scroller.scrollLeft = scroller.scrollWidth;
		const range = document.createRange();
		range.selectNodeContents(el.shadowRoot!.querySelector('.cm-line')!);
		const textEnd = range.getBoundingClientRect().right;
		const button = el.shadowRoot!.querySelector('nldd-icon-button')!.getBoundingClientRect();
		expect(button.left - textEnd).toBeGreaterThanOrEqual(8 - 0.5);
		removeTokens();
	});
});

describe('nldd-code-viewer line-numbers', () => {
	let el: NLDDCodeViewer;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const numbers = () => [...el.shadowRoot!.querySelectorAll('.cm-lineNumbers .cm-gutterElement')].map((n) => n.textContent).filter(Boolean);

	it('numbert elke regel, en houdt de nummers uit de code', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer line-numbers>een\ntwee\ndrie</nldd-code-viewer>');
		await el.updateComplete;
		expect(numbers()).toEqual(expect.arrayContaining(['1', '2', '3']));
		expect(el.shadowRoot!.querySelector('.cm-content')!.textContent).not.toMatch(/\d/);
	});

	it('toont geen nummers zonder het attribuut, en zet ze aan en uit', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer>een\ntwee</nldd-code-viewer>');
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('.cm-lineNumbers')).toBeNull();
		el.lineNumbers = true;
		await el.updateComplete;
		expect(numbers()).toEqual(expect.arrayContaining(['1', '2']));
	});

	it('laat een diff zijn eigen kolommen houden', async () => {
		el = await fixture<NLDDCodeViewer>('<nldd-code-viewer diff line-numbers>@@ -1 +1 @@\n-oud\n+nieuw</nldd-code-viewer>');
		await waitForUpdate(el);
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('.cm-lineNumbers')).toBeNull();
		expect(el.shadowRoot!.querySelector('.cm-diff-new-gutter')).not.toBeNull();
	});
});
