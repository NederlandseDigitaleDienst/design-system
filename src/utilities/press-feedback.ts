/** How long a touch lasts before it shows as a press. iOS waits about as long. */
export const TOUCH_PRESS_DELAY_MS = 150;

/**
 * Toggles `is-pressed` on a row's control. A touch shows the press only once
 * it has lasted TOUCH_PRESS_DELAY_MS: a tap opens the row without a grey flash
 * before its current state, and a touch that turns into a scroll is cancelled
 * before anything shows. Mouse and pen show it at once.
 */
export class PressFeedback {
	private _timer?: ReturnType<typeof setTimeout>;

	constructor(private readonly _target: () => Element | null | undefined) {}

	start(e: PointerEvent) {
		clearTimeout(this._timer);
		if (e.pointerType === 'touch') {
			this._timer = setTimeout(() => this._target()?.classList.add('is-pressed'), TOUCH_PRESS_DELAY_MS);
		} else {
			this._target()?.classList.add('is-pressed');
		}
	}

	clear() {
		clearTimeout(this._timer);
		this._target()?.classList.remove('is-pressed');
	}
}
