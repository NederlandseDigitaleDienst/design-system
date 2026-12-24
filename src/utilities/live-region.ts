import type { ReactiveController, ReactiveControllerHost } from 'lit';

/**
 * `text` as a live region says it after `last`, which it updates. The same
 * text as the last adds or drops a no-break space, which is not spoken:
 * VoiceOver skips a text that is the same as the one it said last, also after
 * the region was empty. Another text goes as it is.
 */
export function sayAgain(text: string, last: { said: string; again: boolean }): string {
	last.again = text === last.said && !last.again;
	last.said = text;
	return last.again ? `${text}\u00a0` : text;
}

/** How long a text that was only to be said stays in its region: long enough
 *  to be said, and short enough not to be read again as part of the page. */
export const SAID_FOR_MS = 7000;

/**
 * Says a text in a live region of a component, also the same text again: the
 * region is emptied first and filled two frames later, which a screen reader
 * takes as a new announcement. A text said meanwhile takes its place. The
 * component keeps the region in its template, without content of its own:
 * this writes it.
 *
 * The region lives in the host's own shadow root, so it moves along with the
 * host: a text that waits is still said when the host moves within those two
 * frames, such as a messenger that goes into a sheet. A host that goes for
 * good gets the text in its detached region, which no one hears, and holds
 * nothing after those frames.
 */
export class LiveRegionController implements ReactiveController {
	private _frame = 0;

	/** Empties the region once a text was said, with `transient`. */
	private _emptyTimer = 0;

	/** The text that waits for its frames. */
	private _waiting = '';

	/** The text said last, and whether it went with a no-break space. */
	private _last = { said: '', again: false };

	/** With `transient`, a text is emptied again once it was said: for what
	 *  happened, such as a file that was added, and not for a state that
	 *  holds, which someone reading the page should still find. */
	constructor(host: ReactiveControllerHost, private _region: () => HTMLElement | null | undefined, private _options: { transient?: boolean } = {}) {
		host.addController(this);
	}

	/** Says `text`, also when the region says it already. The same text as the
	 *  last adds or drops a no-break space, which is not spoken: VoiceOver skips
	 *  a text that is the same as the last, also after the region was empty. */
	say(text: string): void {
		this.cancel();
		const region = this._region();
		if (!region) return;
		region.textContent = '';
		this._waiting = text;
		this._frame = requestAnimationFrame(() => {
			this._frame = requestAnimationFrame(() => {
				this._frame = 0;
				// Only what is said counts: a text that another took the place of was not.
				region.textContent = sayAgain(text, this._last);
				if (this._options.transient) this._emptyTimer = window.setTimeout(() => (region.textContent = ''), SAID_FOR_MS);
			});
		});
	}

	/** Says `text` after a text that still waits, rather than in its place: for
	 *  what comes in shortly after each other, such as one file after another. */
	add(text: string): void {
		this.say(this._frame ? `${this._waiting}, ${text}` : text);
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
		clearTimeout(this._emptyTimer);
	}

	/** Leaves a text that waits to its frames: the region moves with the host,
	 *  and written at once it would not be announced. */
	hostDisconnected(): void {
		// Nothing to take down: the frames end on their own.
	}
}
