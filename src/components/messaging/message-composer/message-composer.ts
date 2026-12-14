/**
 * Nederlandse Digitale Dienst Message Composer Component (Lit + TypeScript)
 *
 * The field you write a message in, as in a chat: text, a send button, and
 * room for what goes with a message. Plain text by default, in a textarea of
 * its own that grows with the text and scrolls past ten lines, or past 40% of
 * the nldd-messenger it is in, so the messages stay in view. One line stands
 * between the controls; text that does not fit there gets the full width, with
 * the controls in a row under it, until it fits on one line again. With no
 * controls in `start` and `end` the text stays beside the send button, which
 * stands at the last line.
 *
 * Put an nldd-text-editor in it for formatting, mentions and a toolbar: the
 * composer makes it `embedded`, gives it `enter-sends`, one row to start from
 * and ten at most (`rows` and `max-rows`, unless you set them), and its own
 * `accessible-label` and `placeholder`, and the editor takes the place of the
 * textarea. The text, with the toolbar of the editor above it, then has the full
 * width, and the controls of `start` and `end` and the send button go in a row
 * under it, as in the chat apps with formatting. The composer sets the `size` of
 * that toolbar to `sm`, the size of the other controls. Past ten rows, or 40% of
 * the messenger, the text scrolls inside the editor, under its toolbar. The ring
 * goes round the composer while the text has focus; a control in the toolbar has
 * its own.
 *
 * Enter sends and Shift+Enter starts a new line, as do Cmd/Ctrl+Enter. On a
 * touch screen Enter starts a new line and the button sends, as in the
 * messaging apps there: the keyboard has no Shift. In the editor Enter stays a
 * new line in a code block, and chooses in an open typeahead list.
 *
 * Sending fires `send` with the text. The composer then empties the field and
 * keeps focus in it, so the next message can follow; cancel the event to keep
 * the text, for instance when sending failed. Empty text, or only spaces, is
 * not sent: the press puts focus in the field. In a form, sending submits the
 * form, with the text under `name`, before the field is emptied.
 *
 * Files and images the user adds go in `top` as nldd-attachment, in an
 * nldd-container with `layout="wrap"` and `list`, so many of them wrap and a
 * screen reader hears how many there are. With an attachment there is something
 * to send, so `send` then also fires without text, with an empty `value`. The
 * composer does not keep the files: send them along and remove the attachments
 * yourself, and cancel `send` while one is still `loading`. When a keyboard
 * user removes one, focus goes to the next attachment, or to the field after
 * the last one.
 *
 * `busy` is for an answer that is still coming in, from an assistant or a
 * process. The send button becomes a stop button that fires `stop`, and Enter
 * sends nothing, but you can keep writing. Clear `busy` when the answer is in:
 * focus on the stop button then goes to the field.
 *
 * The send button shows once there is text or an attachment: an empty field has
 * nothing to send. It is never disabled. Other controls go in `start` (add a file, more
 * options) and `end` (dictation, an emoji picker), where the composer sizes
 * them to fit inside the border and disables them with itself. Those in `end`
 * stand against the right edge while the field is empty, and move over for the
 * send button when it comes. What belongs to the message you are writing, such as the files
 * you added, the message you reply to or the one you are editing, or
 * suggestions for what to ask, goes in `top`.
 *
 * Name it with `accessible-label`: a placeholder is no name, and a message
 * field usually has no visible label.
 *
 * @element nldd-message-composer
 * @keywords chat, message, bericht, berichtveld, composer, prompt, send, text editor, teksteditor, textarea
 * @related nldd-messenger, nldd-attachment, nldd-text-editor, nldd-multi-line-text-field
 *
 * @attr {string} placeholder - Placeholder text, also passed to an nldd-text-editor in it
 * @attr {string} accessible-label - The name of the field, also passed to an nldd-text-editor in it. Needed: a message field rarely has a visible label.
 * @attr {boolean} busy - An answer is coming in: the send button becomes a stop button that fires `stop`, and Enter sends nothing.
 * @attr {string} name - Field name for form submission: the text, from the textarea or from an nldd-text-editor in it
 * @attr {string} value - The text, with its line breaks. With an nldd-text-editor in it, the editor's markdown.
 * @attr {boolean} disabled - Disabled state, also of the editor and the controls in `start` and `end`
 * @attr {object} translations - Override the texts of the send and stop button. Unset keys fall back to Dutch.
 *
 * @slot - An nldd-text-editor, in place of the plain textarea
 * @slot top - What belongs to the message you are writing, above the text: the files you added as `nldd-attachment`, the message you reply to or edit, suggestions
 * @slot start - Controls before the text, such as one that adds a file. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 * @slot end - Controls before the send button, such as one that starts dictation. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 *
 * @fires send - When the user sends the text or the attachments, by Enter or the send button (detail: { value }, which is empty for attachments without text). Cancelable: cancel it to keep the text in the field.
 * @fires stop - When the user presses the stop button, while `busy`
 * @fires input - When the user changes the text (detail: { value })
 */
import { LitElement, type PropertyValues, type ReactiveController } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { FieldButtonController } from '../../../utilities/field-button-controller.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { nlddMessageComposerTranslations } from './message-composer.i18n.js';
import { messageComposerStyles } from './message-composer.styles.js';
import { messageComposerTemplate } from './message-composer.template.js';
import type { NLDDTextEditor } from '../../inputs/text-editor/text-editor.js';

export interface MessageComposerSendDetail {
	value: string;
}

/* Read for all of them before any writes: a page can have more than one. */
const measurePass = new LayoutPass<NLDDMessageComposer>((composers) => {
	const wraps = composers.map((composer) => composer._textWraps());
	composers.forEach((composer, index) => { composer._wraps = wraps[index]; });
});

const sizeObserver = sharedResizeObserver<NLDDMessageComposer>((composers) => {
	for (const composer of composers) measurePass.schedule(composer);
});

@customElement('nldd-message-composer')
export class NLDDMessageComposer extends FormAssociated(withTranslations(LitElement, nlddMessageComposerTranslations)) {

	static override shadowRootOptions = {
		...LitElement.shadowRootOptions,
		delegatesFocus: true,
	};

	static override styles = messageComposerStyles;

	static formProperties = ['value'];

	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;


	/** @internal The `start` and `end` slots: their size and their disabled state. */
	_buttons = new FieldButtonController(this, ['start', 'end']);


	@property({ type: String })
	placeholder = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	busy = false;

	@property({ type: String })
	name = '';

	@property({ type: String })
	value = '';

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** @internal The nldd-text-editor in the default slot, if there is one. */
	@state()
	_editor: NLDDTextEditor | null = null;

	/** @internal Whether `start` holds anything, so an empty one takes no room. */
	@state()
	_hasStart = false;

	/** @internal Whether `end` holds anything, so the row keeps its end while empty. */
	@state()
	_hasEnd = false;

	/** @internal Whether the editor has an nldd-toolbar in its `toolbar` slot. */
	@state()
	_hasToolbar = false;

	/** @internal Whether the text of the editor has focus, not a control in its toolbar. */
	@state()
	_editorTextFocused = false;

	/** @internal Whether `top` holds anything, so an empty one takes no room. */
	@state()
	_hasTop = false;

	/** @internal Whether `top` holds an nldd-attachment, which can go without text. */
	@state()
	_hasAttachments = false;

	/** @internal Whether the text needs more than the line between the controls. */
	@state()
	_wraps = false;

	@query('.message-composer__input')
	private _textarea?: HTMLTextAreaElement;

	/** Watches the editor for a toolbar put in or taken out. */
	private _editorObserver: MutationObserver | null = null;

	/** Watches for attachments added to and taken out of `top`, at any depth. */
	private _attachmentsObserver: MutationObserver | null = null;

	/** An attachment a keyboard user dismissed, and what stood around it. */
	private _dismissed: { attachment: Element; neighbors: HTMLElement[] } | null = null;

	/** Takes the value of the editor after each of its updates: typed, or set
	 *  on the editor by the app, which fires no event. */
	private _editorValue: ReactiveController = {
		hostUpdated: () => {
			if (this._editor && this._editor.value !== this.value) this.value = this._editor.value;
		},
	};

	constructor() {
		super();
		// The editor asks to send with its own `send`: the composer's takes its place.
		this.addEventListener('send', (event) => {
			if (event.target === this || event.target !== this._editor) return;
			event.stopImmediatePropagation();
			this._send();
		});
		// The ring goes round the composer for the text only: a control in the
		// toolbar has a ring of its own, as a button in a text field does.
		this.addEventListener('focusin', (event) => {
			const path = event.composedPath();
			this._editorTextFocused = this._editor !== null && path.includes(this._editor) && !path.some((node) => node instanceof Element && node.localName === 'nldd-toolbar');
		});
		this.addEventListener('focusout', () => {
			this._editorTextFocused = false;
		});
		this.addEventListener('dismiss', this._handleAttachmentDismiss);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the slot keeps its editor, and no slotchange comes again.
		if (!this.hasUpdated) return;
		this._watchEditor();
		this._watchAttachments();
		this._watchSize();
	}

	override firstUpdated(): void {
		this._watchAttachments();
		this._watchSize();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._editorObserver?.disconnect();
		this._editorObserver = null;
		this._attachmentsObserver?.disconnect();
		this._attachmentsObserver = null;
		sizeObserver.unobserveAll(this);
		measurePass.cancel(this);
	}

	override focus(options?: FocusOptions): void {
		if (this._editor) this._editor.focus(options);
		else this._textarea?.focus(options);
	}

	override formValue(): FormValue {
		return this.value;
	}

	/** The send and the stop button take each other's place, focus and all. */
	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		if (changed.has('busy') && this.shadowRoot?.activeElement?.closest('.message-composer__action-button')) this.focus();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('value')) measurePass.schedule(this);
		const editor = this._editor;
		if (!editor) return;
		if (changed.has('value') && editor.value !== this.value) editor.value = this.value;
		if (changed.has('_editor') || changed.has('accessibleLabel')) {
			if (this.accessibleLabel) editor.accessibleLabel = this.accessibleLabel;
		}
		if (changed.has('_editor') || changed.has('placeholder')) {
			if (this.placeholder) editor.placeholder = this.placeholder;
		}
		if (changed.has('_editor') || changed.has('disabled')) editor.disabled = this.disabled;
	}

	/** @internal */
	_handleDefaultSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		const editor = (slot.assignedElements().find((element) => element.localName === 'nldd-text-editor') ?? null) as NLDDTextEditor | null;
		if (editor === this._editor) return;
		this._editor?.removeController(this._editorValue);
		this._editor = editor;
		if (!editor) return;
		editor.embedded = true;
		editor.enterSends = true;
		if (!editor.hasAttribute('rows')) editor.rows = 1;
		if (!editor.hasAttribute('max-rows')) editor.maxRows = 10;
		// The text so far moves with it, whichever of the two has some.
		if (this.value && !editor.value) editor.value = this.value;
		else this.value = editor.value;
		editor.addController(this._editorValue);
		this._watchEditor();
	};

	/** Follows the toolbar of the editor: its size, and whether there is one. */
	private _watchEditor(): void {
		this._editorObserver?.disconnect();
		this._editorObserver = null;
		const editor = this._editor;
		if (!editor) {
			this._hasToolbar = false;
			return;
		}
		const sync = (): void => {
			const toolbar = editor.querySelector(':scope > nldd-toolbar[slot="toolbar"]');
			this._hasToolbar = toolbar !== null;
			if (toolbar && toolbar.getAttribute('size') !== 'sm') toolbar.setAttribute('size', 'sm');
		};
		this._editorObserver = new MutationObserver(sync);
		this._editorObserver.observe(editor, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot'] });
		sync();
	}

	/** The attachments of the message, in `top` itself or in a container there. */
	private get _attachments(): HTMLElement[] {
		return [...this.querySelectorAll<HTMLElement>(':scope > nldd-attachment[slot="top"], :scope > [slot="top"] nldd-attachment')];
	}

	private _watchAttachments(): void {
		this._attachmentsObserver?.disconnect();
		const sync = (): void => {
			this._hasAttachments = this._attachments.length > 0;
			this._focusAfterDismiss();
		};
		this._attachmentsObserver = new MutationObserver(sync);
		this._attachmentsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot'] });
		sync();
	}

	/** The app removes the attachment, now or later, and focus goes with it. Only
	 *  for a keyboard: after a tap, focus in the field would open the keyboard. */
	private _handleAttachmentDismiss = (event: Event): void => {
		const attachments = this._attachments;
		const index = attachments.indexOf(event.target as HTMLElement);
		if (index < 0) return;
		let focused = document.activeElement;
		while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
		this._dismissed = focused?.matches(':focus-visible')
			? { attachment: attachments[index], neighbors: [...attachments.slice(index + 1), ...attachments.slice(0, index).reverse()] }
			: null;
	};

	private _focusAfterDismiss(): void {
		if (!this._dismissed || this._dismissed.attachment.isConnected) return;
		const { neighbors } = this._dismissed;
		this._dismissed = null;
		// Focus that the app or the user put somewhere else in the meantime stays there.
		if (document.activeElement && document.activeElement !== document.body) return;
		(neighbors.find((neighbor) => neighbor.isConnected) ?? this).focus();
	}

	/** Follows what decides whether the text fits on one line: the room, the
	 *  controls beside it, and the text itself, which a font that loads changes. */
	private _watchSize(): void {
		for (const part of ['measure', 'measure-text', 'start', 'end']) sizeObserver.observe(this.shadowRoot!.querySelector(`.message-composer__${part}`)!, this);
	}

	/** @internal Whether the text does not fit on the line between the controls.
	 *  Always measured for that line, also while the text stands above them, so
	 *  the answer does not depend on where the text is now. */
	_textWraps(): boolean {
		if (this._editor || !this.value) return false;
		if (this.value.includes('\n')) return true;
		const width = (part: string): number => this.shadowRoot!.querySelector(`.message-composer__${part}`)!.getBoundingClientRect().width;
		const room = width('measure');
		return room > 0 && width('measure-text') > room - width('start') - width('end');
	}

	/** @internal */
	_handleStartSlotChange = (event: Event): void => {
		this._hasStart = (event.target as HTMLSlotElement).assignedElements().length > 0;
		this._buttons.handleSlotChange();
	};

	/** @internal */
	_handleEndSlotChange = (event: Event): void => {
		this._hasEnd = (event.target as HTMLSlotElement).assignedElements().length > 0;
		this._buttons.handleSlotChange();
	};

	/** @internal Whether there is something to send, so the send button shows. */
	get _canSend(): boolean {
		return this.value.trim() !== '' || this._hasAttachments;
	}

	/** @internal */
	_handleTopSlotChange = (event: Event): void => {
		this._hasTop = (event.target as HTMLSlotElement).assignedElements().length > 0;
	};

	/** @internal */
	_handleInput = (event: Event): void => {
		event.stopPropagation();
		this.value = (event.target as HTMLTextAreaElement).value;
		this.emitFormEvent('input', { value: this.value });
	};

	/** @internal Enter sends, Shift+Enter is a new line; on a touch screen Enter is a new line. */
	_handleKeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.isComposing || event.keyCode === 229) return;
		if (!shortcutsAvailable()) return;
		event.preventDefault();
		this._send();
	};

	/** @internal A press on the frame around the text, not on a control, puts the caret in the text. */
	_handleFramePointerDown = (event: PointerEvent): void => {
		const target = event.composedPath()[0] as Element;
		if (!(target instanceof Element) || !target.matches('.message-composer, .message-composer__row, .message-composer__input-area')) return;
		event.preventDefault();
		this.focus();
	};

	/** @internal */
	_handleSendClick = (): void => {
		this._send();
	};

	/** @internal */
	_handleStopClick = (): void => {
		this.dispatchEvent(new CustomEvent('stop', { bubbles: true, composed: true }));
		this.focus();
	};

	private _send(): void {
		if (this.disabled || this.busy) return;
		// The editor may hold text it has not passed on yet, before its next update.
		if (this._editor && this._editor.value !== this.value) this.value = this._editor.value;
		const value = this.value;
		if (!this._canSend) {
			this.focus();
			return;
		}
		const send = new CustomEvent<MessageComposerSendDetail>('send', {
			detail: { value },
			bubbles: true,
			composed: true,
			cancelable: true,
		});
		if (!this.dispatchEvent(send)) return;
		this.form?.requestSubmit();
		this.value = '';
		if (this._editor) this._editor.value = '';
		this.commitFormValue();
		this.focus();
	}

	override render() {
		return messageComposerTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-composer': NLDDMessageComposer;
	}
}
