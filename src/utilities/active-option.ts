import { setActiveDescendant } from './aria-active-descendant.js';

/** An option that can show it is the active one, as nldd-list-item does. */
export interface ActivatableOption extends HTMLElement {
	_highlighted: boolean;
}

/**
 * The active option of a listbox while focus stays in the field above it:
 * which one it is, the keys that move it, and what a screen reader hears of it
 * (`aria-activedescendant`). It is apart from what is selected.
 *
 * `options()` gives the options on screen, in the order they appear, and may
 * span more than one list. Call `sync()` when they change or the focus does.
 * While `startsOnFirst()` is false there is no active option until an arrow key.
 */
export class ActiveOption<T extends ActivatableOption> {
	private static _count = 0;
	private _shown: T | null = null;
	private _option: T | null = null;

	constructor(
		private readonly _options: () => T[],
		private readonly _input: () => Element | null | undefined,
		private readonly _isFocused: () => boolean,
		private readonly _startsOnFirst: () => boolean = () => true,
	) {}

	/** The active option, also while the field does not have the focus. */
	get option(): T | null {
		return this._option;
	}

	private get _start(): T | null {
		return (this._startsOnFirst() && this._options()[0]) || null;
	}

	/** Keeps the active option while it is on screen, and else starts over. */
	sync(): void {
		const options = this._options();
		if (!this._option || !options.includes(this._option)) this._option = this._start;
		this._show();
	}

	/** Makes `option` the active one, without scrolling to it. */
	set(option: T | null): void {
		this._option = option;
		this._show();
	}

	/** Back to the start, for a new query. */
	reset(): void {
		this.set(this._start);
	}

	/** Moves the active option for an arrow key, around the ends.
	 *  @returns whether the key was one of these */
	handleKey(key: string): boolean {
		if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;
		const options = this._options();
		if (options.length === 0) return false;
		const index = this._option ? options.indexOf(this._option) : -1;
		const step = key === 'ArrowDown' ? 1 : -1;
		const from = index === -1 && step === -1 ? 0 : index;
		this.set(options[(from + step + options.length) % options.length]);
		this._option?.scrollIntoView({ block: 'nearest' });
		return true;
	}

	/** Shown only while the field has the focus: it is that field's focus. */
	private _show(): void {
		const next = this._isFocused() ? this._option : null;
		if (this._shown && this._shown !== next) this._shown._highlighted = false;
		if (next) {
			next._highlighted = true;
			// Where element references are not supported, the id stands in.
			next.id ||= `nldd-option-${ActiveOption._count++}`;
		}
		this._shown = next;
		setActiveDescendant(this._input(), next);
	}
}
