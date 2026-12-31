/* eslint-disable lit-a11y/click-events-have-key-events -- native dialog handles keyboard via @cancel */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { ModalOverlay, type ModalOverlayOptions } from './overlay-modal.js';
import '../components/navigation/top-title-bar/top-title-bar.js';

let options: ModalOverlayOptions = {};

class TestOverlayModal extends LitElement {
	static override properties = { open: { type: Boolean, reflect: true } };
	open = false;
	_modalOverlay = new ModalOverlay(this, options);
	show(): void {
		this._modalOverlay.show();
	}
	hide(): void {
		this._modalOverlay.hide();
	}
	override render() {
		return html`<dialog
			style="inset: 100px; width: 200px; height: 200px; margin: 0; padding: 0"
			@pointerdown=${this._modalOverlay.handlePointerDown}
			@pointerup=${this._modalOverlay.handlePointerUp}
			@click=${this._modalOverlay.handleClick}
			@cancel=${this._modalOverlay.handleCancel}
			@close=${this._modalOverlay.handleClose}
		><slot></slot></dialog>`;
	}
}
customElements.define('test-overlay-modal', TestOverlayModal);

async function mount(opts: ModalOverlayOptions = {}, inner = ''): Promise<TestOverlayModal> {
	options = opts;
	const el = document.createElement('test-overlay-modal') as TestOverlayModal;
	el.innerHTML = inner;
	document.body.append(el);
	await el.updateComplete;
	return el;
}

const dialogOf = (el: TestOverlayModal) => el.shadowRoot!.querySelector('dialog')!;

/** A press, a release and the click they make, all at one point. */
function gesture(target: Element, down: [number, number], up = down): void {
	target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, clientX: down[0], clientY: down[1] }));
	target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true, clientX: up[0], clientY: up[1] }));
	target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: up[0], clientY: up[1] }));
}

afterEach(() => {
	for (const el of document.querySelectorAll('test-overlay-modal')) {
		const dialog = (el as TestOverlayModal).shadowRoot?.querySelector('dialog');
		if (dialog?.open) dialog.close();
	}
	document.body.replaceChildren();
});

describe('ModalOverlay', () => {
	it('opens modal, sets open and fires open', async () => {
		const el = await mount();
		const onOpen = vi.fn();
		el.addEventListener('open', onOpen);
		el.show();
		expect(dialogOf(el).matches(':modal')).toBe(true);
		expect(el.open).toBe(true);
		expect(onOpen).toHaveBeenCalledOnce();
	});

	it.each([{}, { animatedClose: true }])('stays modal without a close when it moves in the DOM while open, with %o', async (opts) => {
		const el = await mount(opts, '<button>Verder</button>');
		el.show();
		const onClose = vi.fn();
		el.addEventListener('close', onClose);
		const target = document.createElement('div');
		document.body.append(target);
		target.append(el);
		// The close event of the dialog is queued, so it comes after the move.
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(dialogOf(el).matches(':modal')).toBe(true);
		expect(el.open).toBe(true);
		expect(onClose).not.toHaveBeenCalled();
	});

	it('says it is open when its dialog was opened without it', async () => {
		const el = await mount();
		dialogOf(el).showModal();
		el.show();
		expect(el.open).toBe(true);
	});

	it('follows open set from outside', async () => {
		const el = await mount();
		el.open = true;
		await el.updateComplete;
		expect(dialogOf(el).open).toBe(true);
		el.open = false;
		await el.updateComplete;
		expect(dialogOf(el).open).toBe(false);
	});

	it('fires close once per open cycle, whatever closed it', async () => {
		const el = await mount();
		const onClose = vi.fn();
		el.addEventListener('close', onClose);
		el.show();
		el.hide();
		await new Promise((resolve) => setTimeout(resolve));
		expect(onClose).toHaveBeenCalledOnce();
		el.show();
		await el.updateComplete;
		const closed = new Promise((resolve) => dialogOf(el).addEventListener('close', resolve, { once: true }));
		dialogOf(el).close();
		await closed;
		expect(onClose).toHaveBeenCalledTimes(2);
		expect(el.open).toBe(false);
	});

	it('ignores the close event of a dialog that was opened again', async () => {
		const el = await mount();
		const onClose = vi.fn();
		el.show();
		el.hide();
		el.show();
		el.addEventListener('close', onClose);
		// The browser queues the close event of the first hide() until now.
		await new Promise((resolve) => setTimeout(resolve));
		expect(onClose).not.toHaveBeenCalled();
		expect(dialogOf(el).open).toBe(true);
		expect(el.open).toBe(true);
	});

	it('stays closed when it renders between a close of its own and the close event', async () => {
		const el = await mount();
		el.show();
		await el.updateComplete;
		const closed = new Promise((resolve) => dialogOf(el).addEventListener('close', resolve, { once: true }));
		dialogOf(el).close();
		el.requestUpdate();
		await el.updateComplete;
		await closed;
		await el.updateComplete;
		expect(dialogOf(el).open).toBe(false);
		expect(el.open).toBe(false);
	});

	it('stays closed when hidden before its first render, after open was set', async () => {
		options = {};
		const el = document.createElement('test-overlay-modal') as TestOverlayModal;
		el.open = true;
		document.body.append(el);
		el.hide();
		await el.updateComplete;
		expect(dialogOf(el).open).toBe(false);
		expect(el.open).toBe(false);
	});

	it('ignores the close of a nested component', async () => {
		const el = await mount({}, '<span></span>');
		const onClose = vi.fn();
		el.addEventListener('close', (e) => e.target === el && onClose());
		el.show();
		el.querySelector('span')!.dispatchEvent(new Event('close', { bubbles: true, composed: true }));
		expect(onClose).not.toHaveBeenCalled();
		expect(dialogOf(el).open).toBe(true);
	});

	it('plays the closing animation and can be opened again while it runs', async () => {
		const el = await mount({ animatedClose: true });
		el.show();
		el.hide();
		expect(dialogOf(el).classList.contains('is-closing')).toBe(true);
		el.show();
		expect(dialogOf(el).classList.contains('is-closing')).toBe(false);
		expect(dialogOf(el).open).toBe(true);
		expect(el.open).toBe(true);
	});

	it('fires open twice and close not at all when it is opened again during its close', async () => {
		vi.useFakeTimers();
		try {
			const el = await mount({ animatedClose: true });
			const events: string[] = [];
			el.addEventListener('open', () => events.push('open'));
			el.addEventListener('close', () => events.push('close'));
			el.show();
			el.hide();
			el.show();
			// Past the fallback of the close that was called off.
			vi.advanceTimersByTime(1000);
			expect(events).toEqual(['open', 'open']);
			expect(dialogOf(el).open).toBe(true);
			el.hide();
			vi.advanceTimersByTime(1000);
			expect(events).toEqual(['open', 'open', 'close']);
		} finally {
			vi.useRealTimers();
		}
	});

	it('finishes its close on its own animation, not on one in its content', async () => {
		const el = await mount({ animatedClose: true }, '<span>Bezig</span>');
		el.show();
		el.hide();
		el.querySelector('span')!.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		expect(dialogOf(el).open).toBe(true);
		dialogOf(el).dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		expect(dialogOf(el).open).toBe(false);
	});

	it('runs beforeOpen again when it is opened during its close', async () => {
		const beforeOpen = vi.fn();
		const el = await mount({ animatedClose: true, beforeOpen });
		el.show();
		el.hide();
		el.show();
		expect(beforeOpen).toHaveBeenCalledTimes(2);
		el.show();
		expect(beforeOpen).toHaveBeenCalledTimes(2);
	});

	it('finishes a close whose animation never ends', async () => {
		vi.useFakeTimers();
		try {
			const el = await mount({ animatedClose: true });
			el.show();
			el.hide();
			vi.advanceTimersByTime(1000);
			expect(dialogOf(el).open).toBe(false);
		} finally {
			vi.useRealTimers();
		}
	});

	it('leaves no animationend listener behind when another route ends the close', async () => {
		vi.useFakeTimers();
		try {
			const el = await mount({ animatedClose: true });
			const dialog = dialogOf(el);
			const added = vi.spyOn(dialog, 'addEventListener');
			const removed = vi.spyOn(dialog, 'removeEventListener');
			el.show();
			el.hide();
			vi.advanceTimersByTime(1000);
			const listener = added.mock.calls.find(([type]) => type === 'animationend')![1];
			expect(removed).toHaveBeenCalledWith('animationend', listener);
		} finally {
			vi.useRealTimers();
		}
	});

	it('closes on Escape through the host\'s hide()', async () => {
		const el = await mount();
		el.show();
		const hide = vi.spyOn(el, 'hide');
		const cancel = new Event('cancel', { cancelable: true });
		dialogOf(el).dispatchEvent(cancel);
		expect(cancel.defaultPrevented).toBe(true);
		expect(hide).toHaveBeenCalledOnce();
	});

	it('closes when the press and the release are both on the backdrop', async () => {
		const el = await mount();
		el.show();
		gesture(dialogOf(el), [10, 10]);
		expect(dialogOf(el).open).toBe(false);
	});

	it('stays open on a drag between the content and the backdrop', async () => {
		const el = await mount();
		el.show();
		gesture(dialogOf(el), [150, 150], [10, 10]);
		expect(dialogOf(el).open).toBe(true);
		gesture(dialogOf(el), [10, 10], [150, 150]);
		expect(dialogOf(el).open).toBe(true);
	});

	it('stays open on a click without a gesture of its own', async () => {
		const el = await mount();
		el.show();
		gesture(dialogOf(el), [150, 150]);
		dialogOf(el).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
		expect(dialogOf(el).open).toBe(true);
	});

	it('stays open on the backdrop when light dismiss is off', async () => {
		const el = await mount({ lightDismiss: () => false });
		el.show();
		gesture(dialogOf(el), [10, 10]);
		expect(dialogOf(el).open).toBe(true);
	});

	it('closes on the dismiss of a title bar inside, and of nothing else', async () => {
		const el = await mount({ titleBarDismiss: true }, '<nldd-top-title-bar text="Filters"></nldd-top-title-bar><span></span>');
		el.show();
		const outer = vi.fn();
		document.body.addEventListener('dismiss', outer);
		el.querySelector('span')!.dispatchEvent(new Event('dismiss', { bubbles: true, composed: true }));
		expect(dialogOf(el).open).toBe(true);
		el.querySelector('nldd-top-title-bar')!.dispatchEvent(new Event('dismiss', { bubbles: true, composed: true }));
		expect(dialogOf(el).open).toBe(false);
		expect(outer).toHaveBeenCalledOnce();
		document.body.removeEventListener('dismiss', outer);
	});

	it('focuses an autofocus element inside, else the dialog', async () => {
		const withInput = await mount({}, '<input autofocus>');
		withInput.show();
		expect(document.activeElement).toBe(withInput.querySelector('input'));
		withInput.hide();
		const bare = await mount();
		bare.show();
		expect(bare.shadowRoot!.activeElement).toBe(dialogOf(bare));
	});

	it('hands focus back to the opener on close', async () => {
		const opener = document.createElement('button');
		document.body.append(opener);
		opener.focus();
		const el = await mount();
		el.show();
		el.hide();
		expect(document.activeElement).toBe(opener);
	});

	it('runs beforeOpen on every open, before the dialog opens', async () => {
		let wasOpen: boolean | null = null;
		const el: TestOverlayModal = await mount({ beforeOpen: () => { wasOpen = dialogOf(el).open; } });
		el.show();
		expect(wasOpen).toBe(false);
	});

	it('waits for the first render to open, and a hide() before it cancels that', async () => {
		options = {};
		const early = document.createElement('test-overlay-modal') as TestOverlayModal;
		document.body.append(early);
		early.show();
		await early.updateComplete;
		await Promise.resolve();
		expect(dialogOf(early).open).toBe(true);

		const cancelled = document.createElement('test-overlay-modal') as TestOverlayModal;
		document.body.append(cancelled);
		cancelled.show();
		cancelled.hide();
		await cancelled.updateComplete;
		await Promise.resolve();
		expect(dialogOf(cancelled).open).toBe(false);
	});
});

describe('ModalOverlay as a part of its host', () => {
	const seen: string[] = [];

	class TestOverlayPart extends LitElement {
		_modalOverlay = new ModalOverlay(this, {
			part: {
				onOpen: () => seen.push('open'),
				onClose: () => seen.push('close'),
			},
			returnFocusTo: () => this.shadowRoot!.querySelector('input'),
		});
		override render() {
			return html`<input><dialog
				@click=${this._modalOverlay.handleClick}
				@cancel=${this._modalOverlay.handleCancel}
				@close=${this._modalOverlay.handleClose}
				@dismiss=${this._modalOverlay.handleDismiss}
			><nldd-top-title-bar text="Land" dismiss-text="Sluit"></nldd-top-title-bar></dialog>`;
		}
	}
	customElements.define('test-overlay-part', TestOverlayPart);

	const mountPart = async (): Promise<TestOverlayPart> => {
		seen.length = 0;
		const el = document.createElement('test-overlay-part') as TestOverlayPart;
		document.body.append(el);
		await el.updateComplete;
		return el;
	};

	it('tells the host with calls, and the page with nothing', async () => {
		const el = await mountPart();
		const heard: string[] = [];
		for (const type of ['open', 'close', 'dismiss']) el.addEventListener(type, () => heard.push(type));
		el.shadowRoot!.querySelector('input')!.focus();
		el._modalOverlay.show();
		expect(el._modalOverlay.isOpen).toBe(true);
		el.requestUpdate();
		await el.updateComplete;
		expect(el._modalOverlay.dialog!.open).toBe(true);
		el.shadowRoot!.querySelector('nldd-top-title-bar')!.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
		expect(el._modalOverlay.dialog!.open).toBe(false);
		expect(el._modalOverlay.isOpen).toBe(false);
		expect(seen).toEqual(['open', 'close']);
		expect(heard).toEqual([]);
		expect('open' in el).toBe(false);
		expect(el.shadowRoot!.activeElement?.localName).toBe('input');
		el.remove();
	});

	it('closes on Escape and drops without a word', async () => {
		const el = await mountPart();
		el._modalOverlay.show();
		el._modalOverlay.dialog!.dispatchEvent(new Event('cancel', { cancelable: true }));
		expect(seen).toEqual(['open', 'close']);
		el._modalOverlay.show();
		el._modalOverlay.drop();
		expect(el._modalOverlay.dialog!.open).toBe(false);
		expect(seen).toEqual(['open', 'close', 'open']);
		el.remove();
	});
});
