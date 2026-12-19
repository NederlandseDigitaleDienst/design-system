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
 * stands at the last line, until it scrolls: then it gets the full width too,
 * with the button under it, so the scrollbar stands at the edge.
 *
 * Put an nldd-rich-text-editor in it for formatting, mentions and a toolbar: the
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
 * not sent: the press puts focus in the field. A press on another button,
 * such as the paperclip or the cross of an attachment, leaves the focus where
 * it is, so on a phone it does not open the keyboard. In a form, sending
 * submits the form, with the text under `name`, before the field is emptied.
 *
 * With `attachable` you can add files: with a paperclip before the text, by
 * dropping them, and by pasting them, such as a screenshot. Inside an
 * nldd-messenger the whole conversation takes a drop. All three fire `attach`
 * with the files, and the composer does nothing else with them: show each as an
 * nldd-attachment and upload it. Check the type and the size there, for every
 * file: `accept` only filters the file picker, as on a native input, and what is
 * dropped or pasted can be anything. A dropped folder is left out. A control of
 * your own in `attachment-action`, such as a plus with a menu, takes the place
 * of the paperclip: call `showAttachmentPicker()` from it.
 *
 * Files and images the user adds go in `attachments`, each an nldd-attachment
 * with `dismissible`. They stand in one row above the text, which scrolls
 * sideways when they do not fit, so the field stays low however many there are.
 * One you add later scrolls into view, and a screen reader hears how many there
 * are. With an attachment there is something to send, so `send` then also fires
 * without text, with an empty `value`. The composer does not keep the files:
 * send them along and remove the attachments yourself, and cancel `send` while
 * one is still `loading`. When a keyboard user removes one, focus goes to the
 * next attachment, or to the field after the last one. A screen reader hears
 * the name of each attachment the user adds or removes, from its `text`: one
 * that stands there after an `attach`, and one that goes after its `dismiss`.
 * A draft you put back and the attachments you clear after sending stay quiet.
 *
 * `maxlength` is the most characters a message may have. You can type and
 * paste past it, so nothing is lost: the count shows under the field from 80%
 * of the limit on, turns red past it with how many are too many, and a screen
 * reader hears it when typing pauses. Past the limit the press sends nothing
 * and puts focus in the field, and a screen reader hears the limit. With an
 * nldd-rich-text-editor in it, the count is of its markdown.
 *
 * `invalid` is for a check of the app itself, such as a word that is not
 * allowed. The border turns red and `error-text`, when set, stands under the
 * field and describes it. The press sends nothing while it is `invalid`; take
 * it away when the text changes. A message the server did not take is not the
 * field's: it stands in the list, `invalid` on its nldd-message.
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
 * send button when it comes. What else belongs to the message you are writing,
 * such as the message you reply to, or suggestions for what to ask, goes in
 * `top`. A message you edit is edited in its own place: see `editing` on
 * nldd-message.
 *
 * Name it with `accessible-label`: a placeholder is no name, and a message
 * field usually has no visible label.
 *
 * @element nldd-message-composer
 * @keywords chat, message, bericht, berichtveld, composer, prompt, send, text editor, teksteditor, textarea
 * @related nldd-messenger, nldd-attachment, nldd-rich-text-editor, nldd-multi-line-text-field
 *
 * @attr {string} placeholder - Placeholder text, also passed to an nldd-rich-text-editor in it
 * @attr {boolean} attachable - Lets the user add files, with a paperclip, by dropping and by pasting. Each fires `attach`.
 * @attr {string} accessible-label - The name of the field, also passed to an nldd-rich-text-editor in it. Needed: a message field rarely has a visible label.
 * @attr {string} error-text - What is wrong with the text, under the field while `invalid`, and its description
 * @attr {boolean} busy - An answer is coming in: the send button becomes a stop button that fires `stop`, and Enter sends nothing.
 * @attr {boolean} invalid - The text does not pass a check of the app: the border turns red, `error-text` shows, and nothing is sent
 * @attr {string} name - Field name for form submission: the text, from the textarea or from an nldd-rich-text-editor in it
 * @attr {string} value - The text, with its line breaks. With an nldd-rich-text-editor in it, the editor's markdown.
 * @attr {number} maxlength - Most characters a message may have. Typing goes on past it; the count shows from 80% of it, and past it nothing is sent.
 * @attr {string} accept - The file types the picker of `attachable` offers, as on a native file input (e.g. 'image/*,.pdf')
 * @attr {boolean} disabled - Disabled state, also of the editor and the controls in `start` and `end`
 * @attr {object} translations - Override the texts of the buttons and of the drop area. Unset keys fall back to Dutch.
 *
 * @method showAttachmentPicker - Opens the file picker of `attachable`. Only from a click or a key press, as the browser asks.
 *
 * @slot - An nldd-rich-text-editor, in place of the plain textarea
 * @slot top - What belongs to the message you are writing, above the attachments and the text: the message you reply to, suggestions
 * @slot attachments - The files and images that go with the message, above the text: one or more nldd-attachments
 * @slot attachment-action - With `attachable`, a control in place of the paperclip, such as a plus with a menu that calls `showAttachmentPicker()`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets its `size`. Without `attachable` it is not shown.
 * @slot start - Controls before the text, such as one that adds a file. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 * @slot end - Controls before the send button, such as one that starts dictation. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 *
 * @fires send - When the user sends the text or the attachments, by Enter or the send button (detail: { value }, which is empty for attachments without text). Cancelable: cancel it to keep the text in the field.
 * @fires attach - When the user adds files, with `attachable`: picked, dropped or pasted (detail: { files }, an array of File). Show each as an nldd-attachment in `attachments`.
 * @fires stop - When the user presses the stop button, while `busy`
 * @fires input - When the user changes the text (detail: { value })
 */
import { LitElement, type PropertyValues, type ReactiveController } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { carriesFiles, looseFiles, unwatchDrags, watchDrags, type DragState } from '../../../utilities/file-drop.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { FieldButtonController } from '../../../utilities/field-button-controller.js';
import { markListItems } from '../../../utilities/list-items.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { releaseScrollFade } from '../../../assets/styles/scroll-fade.js';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { nlddMessageComposerTranslations } from './message-composer.i18n.js';
import { messageComposerStyles } from './message-composer.styles.js';
import { messageComposerTemplate } from './message-composer.template.js';
import type { NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.js';

/** From this share of `maxlength` on, the count shows and a pause reads it. */
const COUNT_FROM = 0.8;
/** How long typing has to pause before the count is read. */
const COUNT_DELAY_MS = 1000;

export interface MessageComposerSendDetail {
	value: string;
}

export interface MessageComposerAttachDetail {
	files: File[];
}

/* Read for all of them before any writes: a page can have more than one. */
const measurePass = new LayoutPass<NLDDMessageComposer>((composers) => {
	const wraps = composers.map((composer) => composer._textWraps());
	const scrolls = composers.map((composer) => composer._textScrolls());
	composers.forEach((composer, index) => {
		composer._wraps = wraps[index];
		// Stays stacked once it scrolled: wider, the text may fit again, and it
		// would go back and forth.
		composer._scrolled = wraps[index] && (composer._scrolled || scrolls[index]);
	});
	for (const composer of composers) composer._releaseFades();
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


	/** @internal The controls in `attachment-action`, `start` and `end`: their size and their disabled state. */
	_buttons = new FieldButtonController(this, ['attachment-action', 'start', 'end']);


	@property({ type: String })
	placeholder = '';

	@property({ type: Boolean, reflect: true })
	attachable = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: String, attribute: 'error-text' })
	errorText = '';


	@property({ type: Boolean, reflect: true })
	busy = false;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ type: String })
	name = '';

	@property({ type: String })
	value = '';

	@property({ type: Number })
	maxlength?: number;

	@property({ type: String })
	accept = '';

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** @internal The nldd-rich-text-editor in the default slot, if there is one. */
	@state()
	_editor: NLDDRichTextEditor | null = null;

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

	/** @internal Whether `attachments` holds an nldd-attachment, which can go without text. */
	@state()
	_hasAttachments = false;

	/** @internal Whether a file is dragged over what takes it. */
	@state()
	_dropping = false;

	/** @internal What takes a dropped file: the messenger around it, or itself. */
	_dropZone: HTMLElement | null = null;

	/** @internal Whether the text needs more than the line between the controls. */
	@state()
	_wraps = false;

	/** @internal The text scrolled beside the send button, so it has the full
	 *  width, with the button under it, until it fits on one line again. */
	@state()
	_scrolled = false;

	@query('.message-composer__file-input')
	private _fileInput?: HTMLInputElement;

	@query('.message-composer__input')
	private _textarea?: HTMLTextAreaElement;

	/** Watches the editor for a toolbar put in or taken out. */
	private _editorObserver: MutationObserver | null = null;

	/** Watches for attachments that come and go, also inside an element of the app. */
	private _attachmentsObserver: MutationObserver | null = null;

	/** What stands in `attachments`, each a list item while it does. */
	private _attachmentItems: Element[] = [];

	/** An attachment a keyboard user dismissed, and what stood around it. */
	private _dismissed: { attachment: Element; neighbors: HTMLElement[] } | null = null;

	/** The attachments the last sync saw, to tell which came and which went. */
	private _knownAttachments: HTMLElement[] = [];

	/** How many files the user added that have no attachment yet. Only those
	 *  are announced: not the ones of a draft the app puts back. */
	private _awaitedAttachments = 0;

	/** Attachments the user dismissed, announced once the app removes them, and
	 *  not the ones the app clears after sending. */
	private _dismissedAttachments = new WeakSet<Element>();

	/** Pending write to the live region; a newer announcement replaces it. */
	private _announceFrame = 0;

	/** Reads the count once typing pauses near the limit. */
	private _countTimer = 0;

	/** Takes the value of the editor after each of its updates: typed, or set
	 *  on the editor by the app, which fires no event. */
	private _editorValue: ReactiveController = {
		hostUpdated: () => {
			if (!this._editor || this._editor.value === this.value) return;
			this.value = this._editor.value;
			this._scheduleCount();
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
		this.addEventListener('mousedown', this._handlePress, true);
		// Before the editor, which would put the text of a file in the message.
		this.addEventListener('paste', this._handlePaste, true);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the slot keeps its editor, and no slotchange comes again.
		if (!this.hasUpdated) return;
		this._watchEditor();
		this._watchAttachments();
		this._watchSize();
		this._watchDrops();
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
		cancelAnimationFrame(this._announceFrame);
		clearTimeout(this._countTimer);
		this._unwatchDrops();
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
		if (changed.has('busy') && this.shadowRoot?.activeElement?.closest('.message-composer__primary-button')) this.focus();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('value')) measurePass.schedule(this);
		if (changed.has('attachable')) this._watchDrops();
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
		if (changed.has('_editor') || changed.has('invalid') || changed.has('value') || changed.has('maxlength')) editor.invalid = this.invalid || this._tooLong;
	}

	/** @internal */
	_handleDefaultSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		const editor = (slot.assignedElements().find((element) => element.localName === 'nldd-rich-text-editor') ?? null) as NLDDRichTextEditor | null;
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

	/** Takes files dropped on the conversation, while `attachable`. */
	private _watchDrops(): void {
		this._unwatchDrops();
		if (!this.attachable) return;
		this._dropZone = this.closest<HTMLElement>('nldd-messenger') ?? this;
		this._dropZone.addEventListener('dragover', this._handleDragOver, true);
		this._dropZone.addEventListener('drop', this._handleDrop, true);
		watchDrags(this);
	}

	private _unwatchDrops(): void {
		this._dropZone?.removeEventListener('dragover', this._handleDragOver, true);
		this._dropZone?.removeEventListener('drop', this._handleDrop, true);
		this._dropZone = null;
		this._dropping = false;
		unwatchDrags(this);
	}

	/** @internal Called by the shared window listeners in file-drop.ts. */
	_setDrag(state: DragState): void {
		this._dropping = state === 'over' && !this.disabled;
	}

	private _handleDragOver = (event: DragEvent): void => {
		// Left alone while disabled: the window listeners then refuse the drop.
		if (this.disabled || !carriesFiles(event.dataTransfer)) return;
		event.preventDefault();
		event.dataTransfer!.dropEffect = 'copy';
	};

	private _handleDrop = (event: DragEvent): void => {
		if (this.disabled || !carriesFiles(event.dataTransfer)) return;
		event.preventDefault();
		this._attach(looseFiles(event.dataTransfer!));
	};

	private _handlePaste = (event: ClipboardEvent): void => {
		const data = event.clipboardData;
		if (!this.attachable || this.disabled || !data) return;
		// Text copied from an app such as Word brings a picture of itself along.
		if (data.types.includes('text/html') && data.types.includes('text/plain')) return;
		const files = looseFiles(data);
		if (!files.length) return;
		event.preventDefault();
		this._attach(files);
	};

	/** @internal */
	_handleFilesPicked = (event: Event): void => {
		event.stopPropagation();
		const input = event.target as HTMLInputElement;
		const files = [...(input.files ?? [])];
		// The same file can be picked again after it was taken out.
		input.value = '';
		this._attach(files);
	};

	/** @internal The file input is no field of the message. */
	_stopNativeEvent = (event: Event): void => {
		event.stopPropagation();
	};

	showAttachmentPicker = (): void => {
		if (!this.disabled) this._fileInput?.click();
	};

	private _attach(files: File[]): void {
		if (!files.length) return;
		this._awaitedAttachments = files.length;
		this.dispatchEvent(new CustomEvent<MessageComposerAttachDetail>('attach', { detail: { files }, bubbles: true, composed: true }));
		// What goes with the files can be typed at once. On a touch screen that
		// would open the keyboard over them.
		if (shortcutsAvailable()) this.focus();
	}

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

	/** The attachments of the message, in the slot itself or in an element there. */
	private get _attachments(): HTMLElement[] {
		return [...this.querySelectorAll<HTMLElement>(':scope > nldd-attachment[slot="attachments"], :scope > [slot="attachments"] nldd-attachment')];
	}

	private _watchAttachments(): void {
		this._attachmentsObserver?.disconnect();
		const sync = (): void => {
			const attachments = this._attachments;
			this._hasAttachments = attachments.length > 0;
			this._announceAttachments(attachments);
			this._focusAfterDismiss();
		};
		this._attachmentsObserver = new MutationObserver(sync);
		this._attachmentsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot'] });
		this._knownAttachments = this._attachments;
		sync();
	}

	/** Tells a screen reader which attachments the user added or removed: one
	 *  added by a drop or a paste shows nowhere near the focus, and one removed
	 *  leaves no trace. Clears the region first and writes on a double rAF, so
	 *  the same text is read again. */
	private _announceAttachments(attachments: HTMLElement[]): void {
		const before = this._knownAttachments;
		this._knownAttachments = attachments;
		const added = attachments.filter((attachment) => !before.includes(attachment)).slice(0, this._awaitedAttachments);
		this._awaitedAttachments -= added.length;
		const removed = before.filter((attachment) => !attachment.isConnected && this._dismissedAttachments.has(attachment));
		const name = (attachment: Element): string => attachment.getAttribute('text') ?? '';
		const message = [
			...added.filter(name).map((attachment) => this._t('components.message-composer.attachment-added-text', { name: name(attachment) })),
			...removed.filter(name).map((attachment) => this._t('components.message-composer.attachment-removed-text', { name: name(attachment) })),
		].join(', ');
		if (message) this._announce(message);
	}

	/** Writes to the live region. Clears it first and writes on a double rAF,
	 *  so the same text is read again. */
	private _announce(message: string): void {
		const region = this.shadowRoot?.querySelector<HTMLElement>('.message-composer__announcer');
		if (!region) return;
		cancelAnimationFrame(this._announceFrame);
		region.textContent = '';
		this._announceFrame = requestAnimationFrame(() => {
			this._announceFrame = requestAnimationFrame(() => {
				this._announceFrame = 0;
				region.textContent = message;
			});
		});
	}

	/** @internal Whether there is a limit to count against. */
	get _counting(): boolean {
		return typeof this.maxlength === 'number' && this.maxlength >= 0;
	}

	/** @internal Characters left; below zero, how many are too many. Counted
	 *  in UTF-16 code units, as `maxlength` on a native field counts them. */
	get _remaining(): number {
		return (this.maxlength ?? 0) - this.value.length;
	}

	/** @internal Whether the count shows: from 80% of the limit on. */
	get _showsCount(): boolean {
		return this._counting && this.value.length >= this.maxlength! * COUNT_FROM;
	}

	/** @internal Past the limit. */
	get _tooLong(): boolean {
		return this._counting && this._remaining < 0;
	}

	/** @internal The count in words: what is left, that the limit is reached, or what is too many. */
	get _counterText(): string {
		const remaining = this._remaining;
		if (remaining === 0) return this._t('components.message-composer.limit-reached-text');
		if (remaining > 0) {
			return remaining === 1
				? this._t('components.message-composer.remaining-one-text')
				: this._t('components.message-composer.remaining-text', { count: remaining });
		}
		return remaining === -1
			? this._t('components.message-composer.over-one-text')
			: this._t('components.message-composer.over-text', { count: -remaining });
	}

	/** Past the limit the form gets no value it would refuse. */
	override ownValidity(): OwnValidity | null {
		if (!this._tooLong) return null;
		return {
			flags: { tooLong: true },
			message: this._t('components.message-composer.too-long-error-text', { max: this.maxlength! }),
		};
	}

	/** Reads the count once typing pauses near the limit: not on every key,
	 *  which would be a stream of numbers. */
	private _scheduleCount(): void {
		clearTimeout(this._countTimer);
		if (!this._showsCount) return;
		this._countTimer = window.setTimeout(() => this._announce(this._counterText), COUNT_DELAY_MS);
	}

	/** A press on a button or link leaves the focus where it is. Safari focuses
	 *  no button on a press, and delegatesFocus then hands it to the field: on a
	 *  phone that opens the keyboard. The field and the editor take a press as
	 *  usual, and so does the frame around them. */
	private _handlePress = (event: MouseEvent): void => {
		const path = event.composedPath();
		if (this._editor && path.includes(this._editor)) return;
		if (path.some((node) => node instanceof Element && node.matches('button, a[href], [role="button"]'))) event.preventDefault();
	};

	/** The app removes the attachment, now or later, and focus goes with it. Only
	 *  for a keyboard: after a tap, focus in the field would open the keyboard. */
	private _handleAttachmentDismiss = (event: Event): void => {
		const attachments = this._attachments;
		const index = attachments.indexOf(event.target as HTMLElement);
		if (index < 0) return;
		this._dismissedAttachments.add(attachments[index]);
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
		for (const part of ['single-line-total-room-measure', 'single-line-text-measure', 'start', 'end', 'attachments']) sizeObserver.observe(this.shadowRoot!.querySelector(`.message-composer__${part}`)!, this);
	}

	/** @internal Whether the text does not fit on the line between the controls.
	 *  Always measured for that line, also while the text stands above them, so
	 *  the answer does not depend on where the text is now. */
	_textWraps(): boolean {
		if (this._editor || !this.value) return false;
		if (this.value.includes('\n')) return true;
		const width = (part: string): number => this.shadowRoot!.querySelector(`.message-composer__${part}`)!.getBoundingClientRect().width;
		const room = width('single-line-total-room-measure');
		return room > 0 && width('single-line-text-measure') > room - width('start') - width('end');
	}

	/** @internal Whether the textarea has more text than it shows. */
	_textScrolls(): boolean {
		const textarea = this._textarea;
		return Boolean(textarea) && textarea!.scrollHeight > textarea!.clientHeight + 1;
	}

	/** @internal Both scroll, and both can have less in them than before. */
	_releaseFades(): void {
		for (const scroller of this.shadowRoot!.querySelectorAll<HTMLElement>('.message-composer__attachments, .message-composer__input')) releaseScrollFade(scroller);
	}

	/** @internal */
	_handleStartSlotChange = (event: Event): void => {
		this._hasStart = (event.target as HTMLSlotElement).assignedElements().length > 0;
		this._buttons.handleSlotChange();
	};

	/** @internal */
	_handleAttachmentActionSlotChange = (): void => {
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
	_handleAttachmentsSlotChange = (event: Event): void => {
		const items = (event.target as HTMLSlotElement).assignedElements();
		const before = this._attachmentItems;
		this._attachmentItems = items;
		// One that was sent stands in a message now, outside a list.
		for (const item of before) {
			if (!items.includes(item) && item.getAttribute('role') === 'listitem') item.removeAttribute('role');
		}
		markListItems(items);
		measurePass.schedule(this);
		// The first ones show from the start; what comes later scrolls into view.
		const added = items.filter((item) => !before.includes(item));
		if (before.some((item) => items.includes(item)) && added.length) void this._revealAttachment(added[added.length - 1]);
	};

	/** Scrolls the row to an attachment, and nothing around the row. */
	private async _revealAttachment(item: Element): Promise<void> {
		// It has no width before it has rendered.
		await (item as Partial<LitElement>).updateComplete;
		const row = this.shadowRoot!.querySelector('.message-composer__attachments')!;
		const [box, view] = [item.getBoundingClientRect(), row.getBoundingClientRect()];
		const inset = parseFloat(getComputedStyle(row).scrollPaddingInlineEnd) || 0;
		const past = Math.max(box.right - view.right + inset, 0) || Math.min(box.left - view.left - inset, 0);
		if (!past) return;
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		row.scrollBy({ left: past, behavior: still ? 'instant' : 'smooth' });
	}

	/** @internal */
	_handleInput = (event: Event): void => {
		event.stopPropagation();
		this.value = (event.target as HTMLTextAreaElement).value;
		this.emitFormEvent('input', { value: this.value });
		this._scheduleCount();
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
		if (!(target instanceof Element) || !target.matches('.message-composer, .message-composer__main, .message-composer__input-area')) return;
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
		// The button stays: a disabled one would not say why.
		if (this._tooLong || this.invalid) {
			this.focus();
			const reason = this._tooLong
				? this._t('components.message-composer.too-long-error-text', { max: this.maxlength! })
				: this.errorText;
			if (reason) this._announce(reason);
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
