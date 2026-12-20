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

	constructor(host: ReactiveControllerHost, private _region: () => HTMLElement | null | undefined) {
		host.addController(this);
	}

	/** Says `text`, also when the region says it already. */
	say(text: string): void {
		this.cancel();
		const region = this._region();
		if (!region) return;
		region.textContent = '';
		this._frame = requestAnimationFrame(() => {
			this._frame = requestAnimationFrame(() => {
				this._frame = 0;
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
	}

	hostDisconnected(): void {
		this.cancel();
	}
}
