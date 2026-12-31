import { LitElement, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { ModalOverlay } from '../../../utilities/overlay-modal.js';
import { KeyboardHeightController } from '../../../utilities/keyboard-height.js';
import { ScrollFadeController } from '../../../utilities/scroll-fade.js';
import { fieldSheetStyles } from './field-sheet.styles.js';
import { fieldSheetTemplate } from './field-sheet.template.js';
import type { NLDDSearchField } from '../search-field/search-field.js';
import '../search-field/search-field.js';
import '../../navigation/top-title-bar/top-title-bar.js';
import '../../status-and-feedback/inline-dialog/inline-dialog.js';

/** The keys the field that owns the options handles. */
export type FieldSheetKey = 'ArrowDown' | 'ArrowUp' | 'Enter';

const OPTION_KEYS: readonly string[] = ['ArrowDown', 'ArrowUp', 'Enter'] satisfies FieldSheetKey[];

/**
 * The options of a field on a small screen: a bottom sheet with the name of the
 * field, a search field and the options under it, where the whole sheet
 * scrolls. Internal, in the shadow root of a field such as nldd-combo-box, and
 * so not in the manifest.
 *
 * The field owns the options and what choosing one means. The sheet tells it
 * what is typed (`query`) and which option key is pressed (`option-key`), and
 * says when it is closed (`closed`). None of these leave the field.
 */
@customElement('nldd-field-sheet')
export class NLDDFieldSheet extends LitElement {

	static override styles = fieldSheetStyles;

	/** The name of the field, as title of the sheet and name of the search field. */
	@property()
	text = '';

	// The texts come from the field: its `translations` do not reach in here.

	@property({ attribute: 'dismiss-text' })
	dismissText = '';

	@property({ attribute: 'search-text' })
	searchText = '';

	@property({ attribute: 'prompt-text' })
	promptText = '';

	/** What is typed in the search field. */
	@property({ attribute: false })
	value = '';

	/** Most characters the typed text may have, when it can become the value. */
	@property({ type: Number })
	maxlength?: number;

	/** Asks to type something, in place of the options: there are none yet. */
	@property({ type: Boolean })
	prompts = false;

	/** Read by ModalOverlay. Open and close with show() and hide(). */
	@property({ attribute: false })
	open = false;

	/** Gets the focus back when nothing had it on opening. */
	@property({ attribute: false })
	returnFocusTo: HTMLElement | null = null;

	/** The header renders on the first open: a page can have many of these fields. */
	@state()
	_hasOpened = false;

	@query('nldd-search-field')
	private _field!: NLDDSearchField | null;

	@query('.field-sheet__header')
	private _header!: HTMLElement | null;

	@query('.field-sheet__options')
	private _options!: HTMLElement;

	private _keyboardHeight = new KeyboardHeightController(this, (height) => {
		this.style.setProperty('--_field-sheet-covered-height', `${height}px`);
	});

	/** Both follow the content, which can come to fit while the sheet keeps its size. */
	private _fades = ['.field-sheet__start-fade', '.field-sheet__end-fade'].map(
		(selector) => new ScrollFadeController(this, () => this.shadowRoot!.querySelector<HTMLElement>(selector)),
	);

	_modalOverlay: ModalOverlay = new ModalOverlay(this, {
		animatedClose: true,
		titleBarDismiss: true,
		ignoresStrayPresses: true,
		initialFocus: () => this._field,
		returnFocusTo: () => this.returnFocusTo,
	});

	constructor() {
		super();
		// Its own open and close are the field's to know, not the page's: a sheet
		// around the field would read them as those of an overlay in it.
		this.addEventListener('open', this._handleOpen);
		this.addEventListener('close', this._handleClose);
	}

	/** The input the active option belongs to. */
	get input(): HTMLInputElement | null {
		return this._field?._input ?? null;
	}

	show(): void {
		if (!this._hasOpened) {
			this._hasOpened = true;
			// Now, and not in the next update: iOS only opens its keyboard for a
			// focus during the tap, and there has to be a field to focus.
			this.performUpdate();
		}
		this._modalOverlay.show();
	}

	hide(): void {
		this._modalOverlay.hide();
	}

	/** Closes at once and without a word, when the field leaves the page. */
	drop(): void {
		this._modalOverlay.drop();
		this._rest();
	}

	/** Puts `option` in the middle of what is in view, for the current choice. */
	reveal(option: Element): void {
		const dialog = this._modalOverlay.dialog;
		if (!dialog) return;
		const { top, height } = option.getBoundingClientRect();
		const start = this._header?.offsetHeight ?? 0;
		dialog.scrollTop += top + height / 2 - dialog.getBoundingClientRect().top - (start + dialog.clientHeight) / 2;
	}

	scrollToTop(): void {
		if (this._modalOverlay.dialog) this._modalOverlay.dialog.scrollTop = 0;
	}

	private _tell(type: string, detail?: unknown): void {
		this.dispatchEvent(new CustomEvent(type, { detail }));
	}

	private _handleOpen = (event: Event): void => {
		event.stopPropagation();
		if (event.target !== this) return;
		this._keyboardHeight.start();
		for (const fade of this._fades) fade.observeContent([this._options]);
		if (this._header) this.style.setProperty('--_field-sheet-header-height', `${this._header.offsetHeight}px`);
		void this._field?.updateComplete.then(() => {
			const { input } = this;
			if (!input || !this.open) return;
			input.setAttribute('role', 'combobox');
			input.setAttribute('aria-expanded', 'true');
			input.setAttribute('aria-autocomplete', 'list');
			input.setAttribute('autocomplete', 'off');
			input.ariaControlsElements = [this._options];
			input.setSelectionRange(input.value.length, input.value.length);
			this._tell('ready');
		});
	};

	private _handleClose = (event: Event): void => {
		event.stopPropagation();
		if (event.target !== this) return;
		this._rest();
		this._tell('closed');
	};

	/** A page can have many of these fields: a closed sheet watches nothing. */
	private _rest(): void {
		this._keyboardHeight.stop();
		for (const fade of this._fades) fade.observeContent([]);
	}

	_stopEvent = (event: Event): void => {
		event.stopPropagation();
	};

	/** A press on an option leaves the focus, and the keyboard, as they are. */
	_keepFocus = (event: Event): void => {
		event.preventDefault();
	};

	private _setQuery(value: string): void {
		this.value = value;
		this.scrollToTop();
		this._tell('query', { value });
	}

	_handleInput = (event: CustomEvent<{ value: string }>): void => {
		event.stopPropagation();
		this._setQuery(event.detail.value);
	};

	_handleKeydown = (event: KeyboardEvent): void => {
		const { input } = this;
		if (!input || event.composedPath()[0] !== input || event.isComposing || event.keyCode === 229) return;
		if (!this.open) {
			// On its way out: a second Enter would choose again.
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		if (event.key === 'Escape') {
			// Not left to the dialog: a browser can keep the key for its own field.
			event.preventDefault();
			event.stopPropagation();
			if (!this.value) {
				this.hide();
				return;
			}
			// Also what is on screen: a type="search" with text keeps the next Escape.
			this._field!.value = '';
			input.value = '';
			this._setQuery('');
			return;
		}
		if (!OPTION_KEYS.includes(event.key)) return;
		// Also an Enter that finds nothing: it never submits the form behind the sheet.
		event.preventDefault();
		event.stopPropagation();
		this._tell('option-key', { key: event.key });
	};

	override updated(changed: PropertyValues): void {
		if (changed.has('value') && this._field && this._field.value !== this.value) this._field.value = this.value;
	}

	override render() {
		return fieldSheetTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-field-sheet': NLDDFieldSheet;
	}
}
