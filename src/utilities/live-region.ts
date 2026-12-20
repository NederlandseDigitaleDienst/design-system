import type { ReactiveController, ReactiveControllerHost } from 'lit';

/**
 * Says a text in a live region of a component, also the same text again: the
 * region is emptied first and filled two frames later, which a screen reader
 * takes as a new announcement. A text said meanwhile takes its place. The
 * component keeps the region in its template, without content of its own:
 * this writes it.
 */
export class LiveRegionController implements ReactiveController {
	private _frame = 0;
	/** The text that waits for its two frames, written at once if the host leaves. */
	private _pending: string | null = null;

	constructor(host: ReactiveControllerHost, private _region: () => HTMLElement | null | undefined) {
		host.addController(this);
	}

	/** Says `text`, also when the region says it already. */
	say(text: string): void {
		this.cancel();
		const region = this._region();
		if (!region) return;
		region.textContent = '';
		this._pending = text;
		this._frame = requestAnimationFrame(() => {
			this._frame = requestAnimationFrame(() => {
				this._frame = 0;
				this._pending = null;
				region.textContent = text;
			});
		});
	}

	/** Puts `text` in the region at once, as it is when the page loads: a
	 *  screen reader does not announce it. */
	show(text: string): void {
		this.cancel();
		const region = this._region();
		if (region) region.textContent = text;
	}

	/** Drops a text that is waiting to be said. */
	cancel(): void {
		cancelAnimationFrame(this._frame);
		this._frame = 0;
		this._pending = null;
	}

	/** Moved in the DOM, the host would keep an empty region: the text that
	 *  waits goes in at once, as `show` puts it. */
	hostDisconnected(): void {
		const text = this._pending;
		this.cancel();
		if (text !== null) this.show(text);
	}
}
