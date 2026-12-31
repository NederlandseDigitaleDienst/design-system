import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { findAutofocusTarget, focusAutofocusTarget } from './focus-autofocus.js';
import { focusAfterEntrance } from './focus-after-entrance.js';
import { isDismissFromTopTitleBar } from './top-title-bar-dismiss.js';
import { isPointerMode } from './input-modality.js';
import { FocusReturn } from './focus-return.js';

/** Generous compared to the ~0.2s close animation: long enough that a normal
 *  close always wins on animationend, short enough that a paused or dropped
 *  animation does not leave the overlay stuck. */
const CLOSE_TIMEOUT_MS = 1000;

/** Two presses closer together than this can be one double tap. */
const DOUBLE_TAP_MS = 400;

/** An overlay built on a modal `<dialog>` in its shadow root. */
export interface ModalOverlayHost extends ReactiveControllerHost, HTMLElement {
	open: boolean;
	/** The host's own hide(): every dismiss route goes through it. */
	hide(): void;
}

export interface ModalOverlayOptions {
	/** Plays the closing animation (`.is-closing` on the dialog) before it closes. */
	animatedClose?: boolean;
	/** Drops a press right after opening, the second of a double tap on what was
	 *  under the finger before, and every press while the overlay closes. */
	ignoresStrayPresses?: boolean;
	/** Closes on the dismiss button of an nldd-top-title-bar inside. */
	titleBarDismiss?: boolean;
	/** Whether a press on the backdrop closes the overlay, read on every click. */
	lightDismiss?: () => boolean;
	/** Runs on every show(), before the dialog opens: a name check, positioning. */
	beforeOpen?: () => void;
	/** The element in the host's own shadow root that gets the first focus,
	 *  before any `[autofocus]` in the content. */
	initialFocus?: () => HTMLElement | null | undefined;
	/** Gets the focus back when nothing had it on opening, as after a click on
	 *  a button in Safari. */
	returnFocusTo?: () => HTMLElement | null | undefined;
	/** For a dialog that is a part of the host, as the sheet of a field is: the
	 *  host gets no `open` and sends no events, but these are called. */
	part?: ModalOverlayPart;
}

export interface ModalOverlayPart {
	onOpen: () => void;
	/** Once it has closed, before the focus goes back. Not after `drop()`. */
	onClose: () => void;
}

type ModalOverlayPartHost = ReactiveControllerHost & HTMLElement;

/**
 * The life of a modal overlay (nldd-sheet, nldd-window, nldd-modal-dialog):
 * opening once rendered, the first focus, closing with or without an
 * animation, one `close` per open cycle, focus back to where it came from,
 * and the dismiss routes (Escape, the backdrop, a title bar).
 *
 * The host keeps `open`, show() and hide() as its API and calls show() and
 * hide() here, unless the overlay is a `part` of it. The template binds the
 * dialog's `pointerdown`, `pointerup`, `click`, `cancel` and `close` to the
 * handlers of the same name.
 */
export class ModalOverlay implements ReactiveController {
	private _closing = false;
	private _closeFallback = 0;
	private _closeEmitted = false;
	private _cancelPendingOpen: (() => void) | null = null;
	private _focusReturn = new FocusReturn();
	private _downOnBackdrop = false;
	private _upOnBackdrop = false;
	/** The open state this controller last acted on. A dialog that closed by
	 *  itself is still open here until its close event: a render in between
	 *  must not read that as a request to open it again. */
	private _known = false;
	private _openedAt = 0;
	/** The close in progress, for whichever of its three routes ends it first. */
	private _finishClose: (() => void) | null = null;

	/** The host as the overlay itself; null when the overlay is a part of it. */
	private readonly _api: ModalOverlayHost | null;

	constructor(host: ModalOverlayHost, options?: ModalOverlayOptions);
	constructor(host: ModalOverlayPartHost, options: ModalOverlayOptions & { part: ModalOverlayPart });
	constructor(
		private readonly host: ModalOverlayPartHost,
		private readonly options: ModalOverlayOptions = {},
	) {
		this._api = options.part ? null : host as ModalOverlayHost;
		host.addController(this);
	}

	/** Not on its way out. */
	get isOpen(): boolean {
		return this._known;
	}

	private _setOpen(open: boolean): void {
		this._known = open;
		if (this._api) this._api.open = open;
	}

	/** Every dismiss route: through the host's own hide(), if it has one. */
	private _dismiss(): void {
		(this._api ?? this).hide();
	}

	get dialog(): HTMLDialogElement | null {
		return this.host.shadowRoot?.querySelector('dialog') ?? null;
	}

	hostConnected(): void {
		if (this.options.titleBarDismiss) this.host.addEventListener('dismiss', this.handleDismiss);
		// Moved in the DOM while open: the dialog keeps `open` but is modal no more.
		const { dialog } = this;
		if (!dialog?.open || !this._known) return;
		dialog.close();
		dialog.showModal();
		this._focusFirst(dialog);
	}

	hostDisconnected(): void {
		this.host.removeEventListener('dismiss', this.handleDismiss);
	}

	/** Follows `open` set from outside, as a binding does: only a change. */
	hostUpdated(): void {
		if (!this._api) return;
		const { open } = this._api;
		if (open === this._known) return;
		if (open) this.show();
		else this.hide();
	}

	show(): void {
		const dialog = this.dialog;
		this._cancelPendingOpen?.();
		this._cancelPendingOpen = null;
		if (!dialog) {
			// Opened in the same tick it was created: wait for the dialog, once. If it
			// is still not there after the update, the element never rendered.
			let cancelled = false;
			this._cancelPendingOpen = () => { cancelled = true; };
			void this.host.updateComplete.then(() => {
				if (!cancelled && this.dialog) this.show();
			});
			return;
		}

		if (dialog.open && !this._closing) {
			this._setOpen(true);
			return;
		}
		// Also when it reopens during the close: what it reads may have changed since.
		this.options.beforeOpen?.();
		if (this._closing) {
			// Opened again while the close animation runs: call the close off. The
			// dialog stayed modal, so focus is still inside it, where it was.
			this._settle(dialog);
		} else {
			this._focusReturn.remember(this.options.returnFocusTo?.());
			// The dialog itself, and not the first field in it: see _focusFirst().
			dialog.autofocus = true;
			if (this.options.ignoresStrayPresses) {
				this._openedAt = performance.now();
				dialog.addEventListener('click', this._dropStrayPress, true);
			}
			dialog.showModal();
			this._focusFirst(dialog);
		}
		// New open cycle: the next close may emit again.
		this._closeEmitted = false;
		this._setOpen(true);
		if (this.options.part) this.options.part.onOpen();
		else this.host.dispatchEvent(new CustomEvent('open', { bubbles: true, composed: true }));
	}

	hide(): void {
		// A hide() beats a show() that is still waiting for the first render.
		this._cancelPendingOpen?.();
		this._cancelPendingOpen = null;

		// Also before the first render: an `open` set earlier must not open it then.
		this._setOpen(false);
		const dialog = this.dialog;
		if (!dialog || !dialog.open || this._closing) return;

		if (!this.options.animatedClose) {
			// The native close event follows later: handleClose skips it if the
			// dialog was opened again by then, and _emitClose() once per cycle.
			dialog.close();
			this._emitClose();
			return;
		}

		this._closing = true;
		dialog.classList.add('is-closing');
		const finish = (event?: Event): void => {
			// Only this close: after a reopen and a second hide() in the same frame,
			// the first close's frame callback is still due.
			if (this._finishClose !== finish) return;
			// animationend bubbles: an animation in the content ends no close.
			if (event && event.target !== dialog) return;
			this._settle(dialog);
			dialog.close();
			this._emitClose();
		};
		this._finishClose = finish;
		// Not once: one from the content is skipped. _settle() takes it off.
		dialog.addEventListener('animationend', finish);
		// Reduced motion: no animation runs, so none ends.
		requestAnimationFrame(() => {
			if (getComputedStyle(dialog).animationName === 'none') finish();
		});
		// animationend is not guaranteed: a background tab pauses animations, and
		// `_closing` would then keep the overlay open for good. One timer at a
		// time: the next hide() only comes after a show(), whose _settle() cleared it.
		this._closeFallback = window.setTimeout(finish, CLOSE_TIMEOUT_MS);
	}

	/** Closes at once, without an event or a focus return: for a host that leaves
	 *  the page with what opened it.
	 *  @param dialog - the open one, when the host no longer renders it */
	drop(dialog = this.dialog): void {
		this._setOpen(false);
		this._closeEmitted = true;
		if (!dialog?.open) return;
		this._settle(dialog);
		dialog.close();
	}

	/** An `[autofocus]` inside, else the dialog itself, with a ring only for the keyboard. */
	private _focusFirst(dialog: HTMLDialogElement): void {
		const own = this.options.initialFocus?.();
		const target = own ?? findAutofocusTarget(this.host);
		if (target && focusAfterEntrance(dialog, target)) return;
		if (own) {
			own.focus();
			return;
		}
		if (focusAutofocusTarget(this.host, { isOpen: () => dialog.open && !this._closing })) return;
		dialog.classList.toggle('is-pointer-focus', isPointerMode());
		dialog.focus();
	}

	private _settle(dialog: HTMLDialogElement): void {
		window.clearTimeout(this._closeFallback);
		if (this._finishClose) dialog.removeEventListener('animationend', this._finishClose);
		this._finishClose = null;
		this._closing = false;
		dialog.classList.remove('is-closing');
	}

	/** Once per open cycle, from whichever route closed the dialog. */
	private _emitClose(): void {
		this._setOpen(false);
		if (this._closeEmitted) return;
		this._closeEmitted = true;
		const { part } = this.options;
		if (part) part.onClose();
		else this.host.dispatchEvent(new CustomEvent('close', { bubbles: false, composed: true }));
		// After the event, so focus a close handler moves elsewhere stays there.
		this._focusReturn.restore((part && this.dialog) || this.host);
	}

	/** On the backdrop: the event targets the dialog itself, outside its box. The
	 *  target comes first, because a click from code carries 0,0 as coordinates. */
	private _onBackdrop(e: MouseEvent): boolean {
		const dialog = this.dialog;
		if (!dialog || (e.composedPath()[0] ?? e.target) !== dialog) return false;
		const rect = dialog.getBoundingClientRect();
		return e.clientX < rect.left || e.clientX > rect.right
			|| e.clientY < rect.top || e.clientY > rect.bottom;
	}

	handlePointerDown = (e: PointerEvent): void => {
		this._downOnBackdrop = this._onBackdrop(e);
	};

	handlePointerUp = (e: PointerEvent): void => {
		this._upOnBackdrop = this._onBackdrop(e);
	};

	private _dropStrayPress = (e: MouseEvent): void => {
		// A click from code or a key has no `detail`; iOS counts every tap as the
		// first, so there it is one while the overlay still slides in.
		const isDoubleTap = performance.now() - this._openedAt < DOUBLE_TAP_MS
			&& (e.detail > 1 || (e.detail === 1 && this.dialog!.getAnimations().length > 0));
		if (!isDoubleTap && !this._closing) return;
		e.preventDefault();
		e.stopImmediatePropagation();
	};

	/** Closes only when the press and the release both land on the backdrop: a
	 *  drag between the content and the backdrop is no dismissal (WCAG 2.5.2). */
	handleClick = (e: MouseEvent): void => {
		const onBackdrop = this._downOnBackdrop && this._upOnBackdrop && this._onBackdrop(e);
		// Each click gets the flags of its own gesture only: a click from code or
		// from assistive technology would otherwise read the last one's.
		this._downOnBackdrop = false;
		this._upOnBackdrop = false;
		if (onBackdrop && (this.options.lightDismiss?.() ?? true)) this._dismiss();
	};

	/** Escape: close through hide(), with its animation, not the browser's close. */
	handleCancel = (e: Event): void => {
		e.preventDefault();
		this._dismiss();
	};

	/** A close that skips hide(), such as a `<form method="dialog">`. */
	handleClose = (e: Event): void => {
		// Only the dialog's own close: a nested component's composed `close`
		// reaches this listener too, retargeted to its slotted host.
		// Nor the queued close of a dialog that has been opened again since: no
		// _settle() needed there, since the show() that reopened it settled first.
		const dialog = this.dialog;
		if (!dialog || e.target !== dialog || dialog.open) return;
		this._settle(dialog);
		this._emitClose();
	};

	/** `titleBarDismiss` listens on the host. For a `part`, bind it to the dialog
	 *  instead: the host's own `dismiss` listeners would hear it too. */
	handleDismiss = (e: Event): void => {
		// Only a title bar's dismiss: nldd-token, nldd-banner and others fire their
		// own for their own element. Stopped here, so an outer overlay stays open.
		if (!isDismissFromTopTitleBar(e)) return;
		e.stopPropagation();
		this._dismiss();
	};
}
