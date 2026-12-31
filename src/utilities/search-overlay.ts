import type { ReactiveControllerHost } from 'lit';
import type { NLDDSearchField } from '../components/inputs/search-field/search-field.js';
import { KeyboardHeightController } from './keyboard-height.js';
import { ScrollFadeController } from './scroll-fade.js';

export interface SearchOverlayOptions {
	/** The BEM block of the overlay, as for `scrollFadeGradient`. */
	block: string;
	field: () => NLDDSearchField | null;
	/** What scrolls under the field, for the fades. */
	content: () => HTMLElement | null;
	/** The element around the options, which the field names as its popup. */
	options: () => HTMLElement | null;
	isOpen: () => boolean;
	/** How much of the screen the on-screen keyboard covers, in px. */
	keyboardHeightChange: (height: number) => void;
	/** Escape in a field with text: it is empty now. */
	clear: () => void;
	/** Escape in an empty field. */
	hide: () => void;
}

/** Also what is on screen, at once: a `value` that is back where the last render
 *  was is no change to Lit, which would leave the typed text. A type="search"
 *  with text also keeps the next Escape for itself. */
export function writeSearchField(field: NLDDSearchField, value: string): void {
	field.value = value;
	const input = field._input as HTMLInputElement | null;
	if (input && input.value !== value) input.value = value;
}

/**
 * An overlay with a search field above its options, which scrolls as a whole:
 * the room the on-screen keyboard takes, the fades, the field as the combobox of
 * the options, and Escape. For nldd-search and `InputFieldSheetController`.
 * What the options are and what choosing one means stays with them.
 *
 * Call `start()` when the overlay opens and `stop()` when it has closed: a
 * closed one watches nothing.
 */
export class SearchOverlayController {
	private readonly _keyboardHeight: KeyboardHeightController;
	/** Both follow the content, which can come to fit while the overlay keeps its size. */
	private readonly _fades: ScrollFadeController[];

	constructor(
		host: ReactiveControllerHost & HTMLElement,
		private readonly _options: SearchOverlayOptions,
	) {
		this._keyboardHeight = new KeyboardHeightController(host, _options.keyboardHeightChange);
		this._fades = ['start', 'end'].map((side) => new ScrollFadeController(
			host,
			() => host.shadowRoot!.querySelector<HTMLElement>(`.${_options.block}__${side}-fade`),
		));
	}

	/** The input the active option belongs to. */
	get input(): HTMLInputElement | null {
		return this._options.field()?._input ?? null;
	}

	start(): void {
		this._keyboardHeight.start();
		const content = this._options.content();
		if (content) for (const fade of this._fades) fade.observeContent([content]);
	}

	stop(): void {
		this._keyboardHeight.stop();
		for (const fade of this._fades) fade.observeContent([]);
	}

	/** Makes the field, once it has rendered, the combobox of the options. They
	 *  can be in the page, where no id reaches its shadow root: it names the
	 *  element around them by reference. */
	linkOptions(expanded: boolean): void {
		const { input } = this;
		if (!input) return;
		input.setAttribute('role', 'combobox');
		input.setAttribute('aria-expanded', String(expanded));
		input.setAttribute('aria-autocomplete', 'list');
		input.setAttribute('autocomplete', 'off');
		const options = this._options.options();
		if (options) input.ariaControlsElements = [options];
	}

	/**
	 * Takes Escape, and every key while the overlay is on its way out.
	 * @returns whether the key is one from the open field that is left to handle
	 */
	handleKeydown(event: KeyboardEvent): boolean {
		const { input, _options: options } = this;
		if (!input || event.composedPath()[0] !== input || event.isComposing || event.keyCode === 229) return false;
		const isOpen = options.isOpen();
		if (isOpen && event.key !== 'Escape') return true;
		// Closing: a second Enter would choose again. Escape is not left to the
		// dialog: a browser can keep the key for its own field.
		event.preventDefault();
		event.stopPropagation();
		if (!isOpen) return false;
		if (!input.value) {
			options.hide();
			return false;
		}
		writeSearchField(options.field()!, '');
		options.clear();
		return false;
	}
}
