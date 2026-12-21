import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** The texts a count is said in: the last part of each translation key. */
export type CharacterCountText = 'remaining-one-text' | 'remaining-text' | 'limit-reached-text' | 'over-one-text' | 'over-text';

/** From this share of the limit on, a pause in typing reads the count. */
const ANNOUNCE_FROM = 0.8;
/** How long typing has to pause before the count is read. */
const ANNOUNCE_DELAY_MS = 1000;

export interface CharacterCountOptions {
	/** The limit, or undefined when there is none to count against. */
	max: () => number | undefined;
	/** The text that is counted. */
	value: () => string;
	/** One of the texts of the count, from the translations of the component. */
	text: (key: CharacterCountText, count: number) => string;
	/** Says the count to a screen reader. */
	announce: (message: string) => void;
}

/**
 * Counts the characters of a field against its limit, and reads the count to
 * a screen reader once typing pauses near it: not on every key, which would be
 * a stream of numbers. Counted in UTF-16 code units, as `maxlength` on a
 * native field counts them. The component keeps its own translation keys and
 * its own live region; this only knows when and what to say.
 */
export class CharacterCountController implements ReactiveController {
	private _timer = 0;

	constructor(host: ReactiveControllerHost, private _options: CharacterCountOptions) {
		host.addController(this);
	}

	/** Whether there is a limit to count against. */
	get counting(): boolean {
		const max = this._options.max();
		return typeof max === 'number' && max >= 0;
	}

	/** A framework can have no text yet, and says so with null. */
	private get _length(): number {
		return (this._options.value() ?? '').length;
	}

	/** Characters left; below zero, how many are too many. */
	get remaining(): number {
		return (this._options.max() ?? 0) - this._length;
	}

	/** From 80% of the limit on, where the count is read. */
	get nearLimit(): boolean {
		return this.counting && this._length >= this._options.max()! * ANNOUNCE_FROM;
	}

	/** Past the limit. */
	get tooLong(): boolean {
		return this.counting && this.remaining < 0;
	}

	/** The count in words: what is left, that the limit is reached, or what is too many. */
	get text(): string {
		const remaining = this.remaining;
		const { text } = this._options;
		if (remaining === 0) return text('limit-reached-text', 0);
		if (remaining > 0) return remaining === 1 ? text('remaining-one-text', 1) : text('remaining-text', remaining);
		return remaining === -1 ? text('over-one-text', 1) : text('over-text', -remaining);
	}

	/** Reads the count once typing pauses near the limit. Call it for what the
	 *  user typed only: a value the app sets is not read. */
	schedule(): void {
		this.cancel();
		if (!this.nearLimit) return;
		this._timer = window.setTimeout(() => this._options.announce(this.text), ANNOUNCE_DELAY_MS);
	}

	/** Drops a count that is waiting to be read. */
	cancel(): void {
		clearTimeout(this._timer);
	}

	hostDisconnected(): void {
		this.cancel();
	}
}
