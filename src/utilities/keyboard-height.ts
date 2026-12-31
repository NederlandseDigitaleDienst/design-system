import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** Smaller differences are a browser bar that moves, not a keyboard. */
const MIN_KEYBOARD_PX = 80;

/** The part of the layout viewport the on-screen keyboard covers, in px. */
export function keyboardHeight(): number {
	const viewport = window.visualViewport;
	// Zoomed in, the visual viewport is smaller without a keyboard.
	if (!viewport || viewport.scale > 1.01) return 0;
	const covered = window.innerHeight - viewport.height - viewport.offsetTop;
	return covered < MIN_KEYBOARD_PX ? 0 : Math.round(covered);
}

/**
 * Says how much of the screen the on-screen keyboard covers, while `start()`
 * has been called: 0 without one. iOS lays the keyboard over the page, and
 * neither `100dvh` nor a fixed element makes room for it.
 */
export class KeyboardHeightController implements ReactiveController {
	private _active = false;

	constructor(host: ReactiveControllerHost, private readonly _onChange: (height: number) => void) {
		host.addController(this);
	}

	start(): void {
		this._active = true;
		this._listen();
		this._update();
	}

	stop(): void {
		this._active = false;
		this._unlisten();
		this._onChange(0);
	}

	hostConnected(): void {
		if (this._active) this._listen();
	}

	hostDisconnected(): void {
		this._unlisten();
	}

	private _update = (): void => this._onChange(keyboardHeight());

	private _listen(): void {
		window.visualViewport?.addEventListener('resize', this._update);
		window.visualViewport?.addEventListener('scroll', this._update);
	}

	private _unlisten(): void {
		window.visualViewport?.removeEventListener('resize', this._update);
		window.visualViewport?.removeEventListener('scroll', this._update);
	}
}
