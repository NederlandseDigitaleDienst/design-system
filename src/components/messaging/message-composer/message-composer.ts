/**
 * Nederlandse Digitale Dienst Message Composer Component (Lit + TypeScript)
 *
 * The field you write a message in, as in a chat: text, a send button, and
 * room for what goes with a message. Plain text by default, in a textarea of
 * its own that grows with the text and scrolls past ten lines, or past 40% of
 * the nldd-messenger it is in, so the messages stay in view. One line stands
 * between the controls; text that does not fit there gets the full width, with
 * the controls in a row under it, until it fits on one line again. With only
 * the send button, without controls in `start` and `end` or `attachable`, the
 * text stays beside it, with the button at the last line, until it would
 * scroll there: then it gets the full width too, with the button under it, so
 * the scrollbar stands at the edge. It goes back beside the button as soon as
 * it would not scroll there.
 *
 * Put an nldd-rich-text-editor in it for formatting and mentions: the composer
 * makes it `embedded`, gives it `enter-sends`, one row to start from and ten at
 * most (`rows` and `max-rows`, unless you set them), and its own
 * `accessible-label` and `placeholder`, and the editor takes the place of the
 * textarea. Its controls go in an nldd-toolbar in `formatting-toolbar`, not in
 * the `toolbar` of the editor: the composer hands them to its editor, sets the
 * `size` of the toolbar to `sm`, the size of the other controls, and puts it
 * above the text at the full width. It shows while there is text, and from when
 * the focus comes in the text or the toolbar until it leaves the composer and a
 * menu, popover or dialog it went into: empty and without focus, the composer
 * is one row, as without an editor. A control such as the paperclip opens
 * nothing. Tab goes from `start` to the text, which shows the toolbar, then to
 * the toolbar and then to `end`. With only the send button the text stays
 * beside it until it would scroll there, as in the plain field. With controls
 * in `start` or `end`, the text gets the full width once the toolbar shows, and
 * the controls go in a row under it, as in the chat apps with formatting;
 * without a toolbar, once the text does not fit on one line beside them, as in
 * the plain field. Past ten rows, or 40% of the messenger, the text scrolls
 * inside the editor. The ring goes round the composer while the text has focus;
 * a control in the toolbar has its own.
 *
 * Enter and Cmd/Ctrl+Enter send, and Shift+Enter starts a new line. On a
 * touch screen Enter starts a new line and the button sends, as in the
 * messaging apps there: the keyboard has no Shift. In the editor Enter stays a
 * new line in a code block, and chooses in an open typeahead list;
 * Cmd/Ctrl+Enter sends from a code block too, and checks a task on a task line.
 *
 * Sending fires `send` with the text. The composer then empties the field and
 * keeps focus in it, so the next message can follow; cancel the event to keep
 * the text, for instance when sending failed. Empty text, or only spaces, is
 * not sent: the press puts focus in the field. A press on another button,
 * such as the paperclip or the cross of an attachment, leaves the focus where
 * it is, so on a phone it does not open the keyboard. In a form, sending
 * submits the form, with the text under `name`, before the field is emptied. A
 * form with another field that is not valid sends nothing: it shows what is
 * wrong there, and the text stays.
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
 * field's: it stands in the list, `unsent` on its nldd-message.
 *
 * `busy` is for an answer that is still coming in, from an assistant or a
 * process. The send button becomes a stop button that fires `stop`, and Enter
 * sends nothing, but you can keep writing. A press on the stop button leaves
 * the focus where it is. Clear `busy` when the answer is in: focus on the stop
 * button then goes to the field, after a key or a mouse. After a tap it does
 * not, as focus in the field would open the keyboard.
 *
 * The send button shows once there is text or an attachment: an empty field has
 * nothing to send. It is never disabled. Other controls go in `start` (more
 * options) and `end` (dictation, an emoji picker), where the composer sizes
 * them to fit inside the border and disables them with itself. Those in `end`
 * stand against the right edge while the field is empty, and move over for the
 * send button when it comes. What else belongs to the message you are writing,
 * such as the message you reply to, or suggestions for what to ask, goes in
 * `top`. When a keyboard user dismisses the nldd-message-quote of a reply
 * there and the app removes it, focus goes to the field. A message you edit
 * is edited in its own place: see `editing` on nldd-message.
 *
 * Name it with `accessible-label`: a placeholder is no name, and a message
 * field usually has no visible label.
 *
 * @element nldd-message-composer
 * @keywords chat, message, bericht, berichtveld, composer, prompt, send, text editor, teksteditor, textarea
 * @related nldd-messenger, nldd-message-list, nldd-message, nldd-message-list-marker, nldd-message-quote, nldd-attachment, nldd-rich-text-editor, nldd-multi-line-text-field
 *
 * @attr {string} placeholder - Placeholder text, also passed to an nldd-rich-text-editor in it
 * @attr {boolean} attachable - Lets the user add files, with a paperclip, by dropping and by pasting. Each fires `attach`.
 * @attr {string} accessible-label - The name of the field, also passed to an nldd-rich-text-editor in it. Needed: a message field rarely has a visible label.
 * @attr {string} error-text - What is wrong with the text, under the field while `invalid`, and its description
 * @attr {boolean} no-collapse - With an nldd-rich-text-editor: keeps the formatting toolbar, and the row of controls under the text, also while it is empty and has no focus. For a composer that does not stand at the bottom of an nldd-messenger, such as on its own under the messages of a page: collapsed, it grows downward on focus and moves what stands under it.
 * @attr {boolean} busy - An answer is coming in: the send button becomes a stop button that fires `stop`, and Enter sends nothing.
 * @attr {boolean} invalid - The text does not pass a check of the app: the border turns red, `error-text` shows, and nothing is sent
 * @attr {string} name - Field name for form submission: the text, from the textarea or from an nldd-rich-text-editor in it
 * @attr {string} value - The text, with its line breaks. With an nldd-rich-text-editor in it, the editor's markdown.
 * @attr {number} maxlength - Most characters a message may have. Typing goes on past it; the count shows from 80% of it, and past it nothing is sent.
 * @attr {string} accept - The file types the picker of `attachable` offers, as on a native file input (e.g. 'image/*,.pdf')
 * @attr {boolean} disabled - Disabled state, also of the editor, the attachments and the controls in `start` and `end`
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @method showAttachmentPicker - Opens the file picker of `attachable`. Only from a click or a key press, as the browser asks.
 *
 * @slot - An nldd-rich-text-editor, in place of the plain textarea
 * @slot formatting-toolbar - With an nldd-rich-text-editor, an nldd-toolbar with its controls, each with `rich-text-editor-command`: above the text, while there is text or once the focus is in the text or the toolbar. The composer sets its `size`.
 * @slot top - What belongs to the message you are writing, above the attachments and the text: the message you reply to, suggestions
 * @slot attachments - The files and images that go with the message, above the text: one or more nldd-attachments
 * @slot attachment-action - With `attachable`, a control in place of the paperclip, such as a plus with a menu that calls `showAttachmentPicker()`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets its `size`. Without `attachable` it is not shown.
 * @slot start - Controls before the text, such as a menu with more options. A control that adds a file goes in `attachment-action`, with `attachable`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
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
import { releaseScrollFade, scrollFadeSize } from '../../../assets/styles/scroll-fade.js';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { EmbeddedEditorController, sendsOnEnter } from '../../../utilities/embedded-editor.js';
import { isTouchMode } from '../../../utilities/input-modality.js';
import { focusFirstWithin, ignoreHeldKey } from '../../../utilities/return-focus.js';
import { deferFocus } from '../../../utilities/defer-focus.js';
import { CharacterCountController } from '../../../utilities/character-count.js';
import { LiveRegionController } from '../../../utilities/live-region.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';
import { nlddMessageComposerTranslations } from './message-composer.i18n.js';
import { messageComposerStyles } from './message-composer.styles.js';
import { messageComposerTemplate } from './message-composer.template.js';
import type { NLDDAttachment } from '../../content/attachment/attachment.js';
import type { NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.js';

export interface MessageComposerSendDetail {
	value: string;
}

export interface MessageComposerAttachDetail {
	files: File[];
}

/** `node` and everything it is drawn in, up to the page: out of a slot into the
 *  shadow root that has it, as the `dialog` of an nldd-sheet stands in its own
 *  shadow root, around what the app puts in the sheet. */
function* drawnIn(node: Node): Generator<Node> {
	let current: Node | null = node;
	while (current) {
		yield current;
		const slot: Node | null = current instanceof Element || current instanceof Text ? current.assignedSlot : null;
		current = slot ?? current.parentNode ?? (current instanceof ShadowRoot ? current.host : null);
	}
}

/** `closest()` through the shadow roots and the slots on the way up. */
function closestAcross(node: Node, selector: string): Element | null {
	for (const around of drawnIn(node)) if (around instanceof Element && around.matches(selector)) return around;
	return null;
}

/** Whether `node` is `ancestor` or in it, through the shadow roots and the slots. */
function isWithinAcross(node: Node, ancestor: Element): boolean {
	for (const around of drawnIn(node)) if (around === ancestor) return true;
	return false;
}

/** The element with the focus, down through the shadow roots. */
function focusedElement(): Element | null {
	let active: Element | null = document.activeElement;
	while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
	return active;
}

/** Whether the focus is on an element, and not nowhere. */
function focusIsSomewhere(): boolean {
	const active = focusedElement();
	return active !== null && active !== document.body;
}

/** How long after the user added a file an attachment with another name still
 *  counts as that file. */
const AWAITED_DURATION_MS = 10_000;

const OVERLAY = ':popover-open, dialog[open]';

/** How long after a tap the browser can still focus the text for it. */
const TAP_FOCUS_MS = 500;

/** What a press in the formatting toolbar is for. */
const CONTROL = 'a[href], button, input, select, textarea, label, [role="button"], [tabindex], nldd-menu, nldd-popover';

/** Without it the textarea keeps one line and scrolls: text that scrolled
 *  there stays above the button, or it would go back and forth. */
let growsWithText: boolean | undefined;

/* Read for all of them before any writes: a page can have more than one. */
const measurePass = new LayoutPass<NLDDMessageComposer>((composers) => {
	growsWithText ??= CSS.supports('field-sizing', 'content');
	// An editor with only the send button beside it, and text in it.
	const editors = composers.map((composer) => composer._editor !== null && composer._stacksOnScroll && composer.value !== '');
	const wraps = composers.map((composer) => composer._textWraps());
	const scrolls = composers.map((composer, index) => (editors[index] ? composer._editor!._textScrolls() : composer._textScrolls()));
	// Stacked, the text is wider and may not scroll there, so it is measured
	// beside the controls: it goes back once it would not scroll there. An
	// editor is given that width for a moment, a textarea a copy of its text.
	const stacked = composers.map((composer, index) => composer._scrolled && (editors[index] || (growsWithText && wraps[index] && composer._stacksOnScroll)));
	// An editor with other controls and no toolbar stacks as the textarea does,
	// once its text does not fit on one line beside them.
	const bare = composers.map((composer) => composer._editor !== null && !composer._hasToolbar && !composer._stacksOnScroll && composer.value !== '');
	const narrowed = composers.map((composer, index) => (stacked[index] && editors[index]) || (bare[index] && composer._stacked));
	const rooms = composers.map((composer, index) => (stacked[index] || narrowed[index] ? composer._roomBeside() : 0));
	composers.forEach((composer, index) => {
		if (stacked[index] || narrowed[index]) composer._setBesideWidth(rooms[index], narrowed[index]);
	});
	const fits = composers.map((composer, index) => stacked[index] && (editors[index] ? !composer._editor!._textScrolls() : composer._textFitsBeside()));
	const editorWraps = composers.map((composer, index) => bare[index] && composer._editor!._textWraps());
	composers.forEach((composer, index) => {
		if (narrowed[index]) composer._setBesideWidth(null, true);
	});
	// After a change by the user, once the layout holds: the browser put the
	// caret in view before the field grew or moved, so it is put there again.
	const following = composers.filter((composer, index) => {
		const wrapped = composer._wraps;
		const scrolled = composer._scrolled;
		composer._wraps = bare[index] ? editorWraps[index] : wraps[index];
		composer._scrolled = (editors[index] || wraps[index]) && (scrolled ? !fits[index] : scrolls[index]);
		return composer._followsCaret && composer._wraps === wrapped && composer._scrolled === scrolled;
	});
	for (const composer of following) composer._placeCaretMeasure();
	const caretTops = following.map((composer) => composer._scrollTopForCaret());
	following.forEach((composer, index) => composer._scrollToCaret(caretTops[index]));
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

	@property({ type: Boolean, reflect: true, attribute: 'no-collapse' })
	noCollapse = false;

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

	/** @internal Whether `formatting-toolbar` holds a toolbar. */
	@state()
	_hasToolbar = false;

	/** The toolbar in `formatting-toolbar`, which the editor takes the controls of. */
	private _formattingToolbar: Element | null = null;

	/** @internal Whether the text of the editor has focus, not a control in its toolbar. */
	@state()
	_editorTextFocused = false;

	private _editorHadFocus = false;

	/** @internal Whether the focus came in the text or the formatting toolbar,
	 *  and has not left the composer, or what a control of it opened, since. */
	@state()
	_focusWithin = false;

	/** With focus or with text, or with `no-collapse`: an editor shows all it has. */
	private get _expanded(): boolean {
		return this.noCollapse || this._focusWithin || this.value !== '';
	}

	/** @internal The formatting toolbar shows with focus or with text, or with
	 *  `no-collapse`: an empty composer without focus stays small. */
	get _showsToolbar(): boolean {
		return this._hasToolbar && this._editor !== null && this._expanded;
	}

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

	/** @internal The text would scroll beside the send button: it stands above
	 *  it, until it fits there again. */
	@state()
	_scrolled = false;

	/** @internal With only the send button, the text stays beside it until it
	 *  would scroll there, so the scrollbar stands at the edge. With other
	 *  controls it goes above them at its second line. */
	get _stacksOnScroll(): boolean {
		return !this._hasStart && !this.attachable && !this._hasEnd;
	}

	/** @internal Whether the text stands above the controls, at the full width.
	 *  With an editor and controls: once its toolbar shows, or without a
	 *  toolbar once the text needs a second line, as in the textarea. */
	get _stacked(): boolean {
		if (this._editor !== null && this._stacksOnScroll) return this._scrolled;
		if (this._showsToolbar) return true;
		if (!this._wraps) return false;
		return this._stacksOnScroll ? this._scrolled : true;
	}

	@query('.message-composer__file-input')
	private _fileInput?: HTMLInputElement;

	@query('.message-composer__input')
	private _textarea?: HTMLTextAreaElement;

	/** The nldd-rich-text-editor in the default slot: its defaults, its toolbar,
	 *  and its `send`, which the composer's takes the place of. */
	private _embedded = new EmbeddedEditorController(this, {
		onSend: () => this._send(),
	});

	/** Watches for attachments that come and go, also inside an element of the app. */
	private _attachmentsObserver: MutationObserver | null = null;

	/** What stands in `attachments`, each a list item while it does. */
	private _attachmentItems: Element[] = [];

	/** An attachment a keyboard user dismissed, and what stood around it. */
	private _dismissed: { attachment: Element; neighbors: HTMLElement[] } | null = null;

	/** The attachments the last sync saw, to tell which came and which went. */
	private _knownAttachments: HTMLElement[] = [];

	/** The files the user added that have no attachment yet. Only those are
	 *  announced: not the ones of a draft the app puts back. */
	private _awaitedFiles: { name: string; since: number }[] = [];

	/** Attachments the user dismissed, announced once the app removes them, and
	 *  not the ones the app clears after sending. */
	private _dismissedAttachments = new WeakSet<Element>();

	/** @internal The count under the field, with `maxlength`. */
	_count = new CharacterCountController(this, {
		max: () => this.maxlength,
		value: () => this.value,
		text: (key, count) => this._t(`components.message-composer.${key}`, { count }),
		announce: (message) => this._live.say(message),
	});

	private _live = new LiveRegionController(this, () => this.shadowRoot?.querySelector<HTMLElement>('.message-composer__announcer'));

	/** Set while a value comes from typing, so updated() can tell it from one the app set. */
	private _valueFromInput = false;

	/** The value of the editor the composer saw last, so an update of the
	 *  editor for something else does not undo a value the app set here. */
	private _editorValueSeen = '';

	/** Takes a value the app set on the editor, which fires no event, after
	 *  the editor has updated. */
	private _editorValue: ReactiveController = {
		hostUpdated: () => {
			if (!this._editor || this._editor.value === this._editorValueSeen) return;
			this._editorValueSeen = this._editor.value;
			if (this._editor.value !== this.value) this.value = this._editor.value;
		},
	};

	constructor() {
		super();
		// What the user types in the editor.
		this.addEventListener('input', (event) => {
			if (!this._editor || event.target !== this._editor) return;
			this._valueFromInput = this._editor.value !== this.value;
			this._followsCaret = true;
			this.value = this._editor.value;
			this._count.schedule();
		});
		// The ring goes round the composer for the text only: a control in the
		// toolbar has a ring of its own, as a button in a text field does.
		this.addEventListener('focusin', (event) => {
			const path = event.composedPath();
			this._editorTextFocused = this._editor !== null && path.includes(this._editor) && !path.some((node) => node instanceof Element && node.localName === 'nldd-toolbar');
			// A control in `start` or `end`, such as the paperclip, is no writing:
			// it leaves the composer as it is.
			if (this._editorTextFocused || (this._formattingToolbar !== null && path.includes(this._formattingToolbar))) this._focusWithin = true;
			this._focusLeftInPress = false;
			const [focused] = path;
			this._focusInTop = focused instanceof Element && this._inTop(event.target as Element) && focused.matches(':focus-visible') ? event.target as Element : null;
		});
		this.addEventListener('focusout', (event) => {
			// Chromium says so before it takes the editor out, and the slotchange
			// after it asks what had the focus.
			this._editorHadFocus = this._editorTextFocused;
			const inTop = this._focusInTop;
			setTimeout(() => {
				this._editorHadFocus = false;
				if (this._focusInTop === inTop) this._focusInTop = null;
			});
			this._editorTextFocused = false;
			const to = event.relatedTarget;
			// Of what is in a shadow root it names the host only, such as the
			// nldd-sheet whose `dialog` takes the focus. The focusin that follows
			// at once has the element itself.
			if (to instanceof Element && to.shadowRoot && !isWithinAcross(to, this)) {
				this._stopFollowingOutside();
				document.addEventListener('focusin', this._handleDocumentFocusIn, true);
				return;
			}
			this._followFocusOut(to);
		});
		this.addEventListener('dismiss', this._handleAttachmentDismiss);
		this.addEventListener('mousedown', this._handlePress, true);
		this.addEventListener('pointerdown', this._handlePointerDown, true);
		// Before the editor, which would put the text of a file in the message.
		this.addEventListener('paste', this._handlePaste, true);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the slot keeps its editor, and no slotchange comes again.
		if (!this.hasUpdated) return;
		this._watchAttachments();
		this._watchSize();
		this._watchDrops();
		// An editor defined while it was out of the page gets its class after this.
		queueMicrotask(this._takeEditor);
	}

	override firstUpdated(): void {
		// Taken out again before it rendered: it watches once it comes back.
		if (!this.isConnected) return;
		this._watchAttachments();
		this._watchSize();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._attachmentsObserver?.disconnect();
		this._attachmentsObserver = null;
		this._unwatchDrops();
		sizeObserver.unobserveAll(this);
		measurePass.cancel(this);
		this._stopFollowingOutside();
		// Safari fires no focusout for what leaves the page with the focus in it.
		this._focusWithin = false;
		this._editorTextFocused = false;
		this._focusInTop = null;
	}

	/** Whether a press in the text itself is focusing it, which puts the caret
	 *  where it lands. */
	private _pressingText = false;

	/** Where the caret was when the field lost the focus, in the text it had.
	 *  A text the app sets forgets it. */
	private _selection: { start: number; end: number; direction: 'forward' | 'backward' | 'none' } | null = null;

	/** @internal Until the press is over: Safari can fire more than one focus
	 *  event for one press, and a press that scrolls focuses nothing. A tap
	 *  focuses the text only after the finger is up, just before its click. */
	_handleTextPointerDown = (event: PointerEvent): void => {
		this._endTextPress?.abort();
		const press = this._endTextPress = new AbortController();
		this._pressingText = true;
		const end = (): void => {
			setTimeout(() => {
				if (press.signal.aborted) return;
				press.abort();
				this._pressingText = false;
			});
		};
		const options = { capture: true, signal: press.signal };
		addEventListener('pointercancel', end, options);
		addEventListener('pointerup', () => {
			if (event.pointerType !== 'touch') {
				end();
				return;
			}
			addEventListener('click', end, options);
			setTimeout(end, TAP_FOCUS_MS);
		}, options);
	};

	private _endTextPress: AbortController | null = null;

	/** @internal Focus from anywhere but a press in the text, such as a click on
	 *  the counter, Tab or `focus()`, puts the caret back where it was, or after
	 *  the text the first time: you go on writing. The browser puts it at the
	 *  start. */
	_handleTextFocus = (): void => {
		const textarea = this._textarea;
		if (!textarea || this._pressingText) return;
		const length = textarea.value.length;
		const { start, end, direction } = this._selection ?? { start: length, end: length, direction: 'none' as const };
		textarea.setSelectionRange(start, end, direction);
		// Focused by the browser, it sets the caret only after the focus event,
		// at the start. Before the next paint, so it never shows there.
		requestAnimationFrame(() => {
			if (!this._pressingText && this.shadowRoot?.activeElement === textarea && !textarea.selectionStart && !textarea.selectionEnd && end) textarea.setSelectionRange(start, end, direction);
		});
	};

	/** @internal */
	_handleTextBlur = (): void => {
		const textarea = this._textarea;
		if (textarea) this._selection = { start: textarea.selectionStart, end: textarea.selectionEnd, direction: textarea.selectionDirection };
	};

	/** Whether a press in the composer is going on. Safari focuses no button
	 *  it presses, so the focus leaves the text for nowhere; collapsing then
	 *  would move the button away before the click. */
	private _pressingWithin = false;
	private _focusLeftInPress = false;

	private _handlePointerDown = (): void => {
		this._pressingWithin = true;
		const release = (): void => {
			removeEventListener('pointerup', release, true);
			removeEventListener('pointercancel', release, true);
			// After the click, which can put the focus back in the text.
			setTimeout(() => {
				this._pressingWithin = false;
				if (!this._focusLeftInPress) return;
				this._focusLeftInPress = false;
				if (!this._hasFocus()) this._focusWithin = false;
			});
		};
		addEventListener('pointerup', release, true);
		addEventListener('pointercancel', release, true);
	};

	/** The focus left: the toolbar hides, unless it went into an open menu,
	 *  popover or dialog, such as one a control of the composer opened, which
	 *  can stand elsewhere in the page. It hides once the focus leaves that too. */
	private _followFocusOut(target: EventTarget | null): void {
		this._stopFollowingOutside();
		if (target instanceof Node && isWithinAcross(target, this)) return;
		if (target === null && this._pressingWithin) {
			this._focusLeftInPress = true;
			return;
		}
		// The window lost the focus, not the composer: it comes back where it was,
		// which has to be in view for that. Chromium also says so before it takes
		// an element out, so look again after.
		if (target === null && this._hasFocus()) {
			queueMicrotask(() => {
				if (!this._hasFocus()) this._focusWithin = false;
			});
			return;
		}
		// A popover or dialog the composer itself stands in is no place it opened.
		const overlay = target instanceof Node ? closestAcross(target, OVERLAY) : null;
		if (overlay && !isWithinAcross(this, overlay)) {
			this._followedOverlay = overlay;
			this._watchOverlay(overlay);
			document.addEventListener('focusin', this._handleDocumentFocusIn, true);
			document.addEventListener('focusout', this._handleDocumentFocusOut, true);
			return;
		}
		this._focusWithin = false;
	}

	/** The open popover or dialog the focus went into, while it is followed. */
	private _followedOverlay: Element | null = null;

	/** Sees the followed overlay leave the page: it fires no `toggle` or `close`
	 *  then, and in Safari what had the focus in it no `focusout`. */
	private _overlayObserver: MutationObserver | null = null;

	private _watchOverlay(overlay: Element): void {
		this._overlayObserver = new MutationObserver(() => {
			if (!overlay.isConnected) this._handleOverlayGone();
		});
		// A mutation in a shadow root is not seen from the page around it.
		for (let root = overlay.getRootNode(); ; root = (root as ShadowRoot).host.getRootNode()) {
			this._overlayObserver.observe(root, { childList: true, subtree: true });
			if (!(root instanceof ShadowRoot)) return;
		}
	}

	private _stopFollowingOutside(): void {
		document.removeEventListener('focusin', this._handleDocumentFocusIn, true);
		document.removeEventListener('focusout', this._handleDocumentFocusOut, true);
		this._followedOverlay?.removeEventListener('toggle', this._handleOverlayClose);
		this._followedOverlay?.removeEventListener('close', this._handleOverlayClose);
		this._followedOverlay = null;
		this._overlayObserver?.disconnect();
		this._overlayObserver = null;
	}

	private _handleDocumentFocusIn = (event: FocusEvent): void => {
		const target = event.composedPath()[0];
		if (target instanceof Node && isWithinAcross(target, this)) {
			this._stopFollowingOutside();
			return;
		}
		this._followFocusOut(target ?? null);
	};

	/** Out of the menu or popover to nowhere, as a light dismiss or a `blur()`
	 *  does: no `focusin` follows. */
	private _handleDocumentFocusOut = (event: FocusEvent): void => {
		if (event.relatedTarget !== null) return;
		setTimeout(() => {
			if (focusIsSomewhere()) return;
			// A press on the padding of the popover leaves it open: the composer
			// stays open until the popover closes.
			const overlay = this._followedOverlay;
			if (overlay?.isConnected && overlay.matches(OVERLAY)) {
				overlay.addEventListener('toggle', this._handleOverlayClose);
				overlay.addEventListener('close', this._handleOverlayClose);
				return;
			}
			this._stopFollowingOutside();
			this._focusWithin = false;
		});
	};

	/** The followed popover or dialog closed with the focus nowhere. Where the
	 *  focus went elsewhere, `focusin` already said so. */
	private _handleOverlayClose = (event: Event): void => {
		if (event instanceof ToggleEvent && event.newState === 'open') return;
		this._handleOverlayGone();
	};

	private _handleOverlayGone(): void {
		setTimeout(() => {
			if (focusIsSomewhere()) return;
			this._stopFollowingOutside();
			this._focusWithin = false;
		});
	}

	/** Whether the focus is in the composer now. */
	private _hasFocus(): boolean {
		const active = focusedElement();
		return active !== null && isWithinAcross(active, this);
	}

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		if (this._editor) this._editor.focus(options);
		else this._textarea?.focus(options);
	}

	override formValue(): FormValue {
		return this.value;
	}

	/** The send and the stop button take each other's place, focus and all, and
	 *  the send button goes when there is nothing left to send. Not after a tap:
	 *  focus in the field would open the keyboard. */
	override willUpdate(changed: PropertyValues): void {
		// A framework can have no text yet, and says so with null.
		this.value ??= '';
		super.willUpdate(changed);
		const leaves = changed.has('busy') || (!this.busy && !this._canSend);
		if (leaves && !isTouchMode() && this.shadowRoot?.activeElement?.closest('.message-composer__primary-button')) this.focus();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('value')) {
			measurePass.schedule(this);
			// A value the app sets is not read, so a count still to be read no longer
			// holds, and neither does where the caret was in the old text.
			if (!this._valueFromInput) {
				this._count.cancel();
				this._selection = null;
			}
			this._valueFromInput = false;
		}
		if (changed.has('attachable')) this._watchDrops();
		if (changed.has('_editor')) {
			// An editor taken out lets go of the toolbar.
			(changed.get('_editor') as NLDDRichTextEditor | null | undefined)?._bindToolbar(null);
			this._editor?._bindToolbar(this._formattingToolbar);
		}
		const editor = this._editor;
		if (!editor) return;
		if (changed.has('value') && editor.value !== this.value) {
			editor.value = this.value;
			// The editor draws the text in its own update, so measure after that.
			void editor.updateComplete.then(() => measurePass.schedule(this));
		}
		if (changed.has('_editor') || changed.has('accessibleLabel')) {
			if (this.accessibleLabel || editor.accessibleLabel === changed.get('accessibleLabel')) editor.accessibleLabel = this.accessibleLabel;
		}
		if (changed.has('_editor') || changed.has('placeholder')) {
			if (this.placeholder || editor.placeholder === changed.get('placeholder')) editor.placeholder = this.placeholder;
		}
		if (changed.has('_editor') || changed.has('disabled')) editor.disabled = this.disabled;
		if (changed.has('_editor') || changed.has('invalid') || changed.has('value') || changed.has('maxlength')) editor.invalid = this.invalid || this._count.tooLong;
		// The texts and not the elements: a reference from the editor does not
		// reach into the shadow root of the composer. Only a change is written.
		contributeInputDescribedBy(editor, this, 'validation', this._descriptions);
	}

	/** @internal What describes the field: the limit, and what is wrong with the text. */
	get _descriptions(): string[] {
		const limit = this._count.counting ? this._t('components.message-composer.maximum-text', { max: this.maxlength! }) : '';
		const error = this.invalid ? this.errorText : '';
		return [limit, error].filter(Boolean);
	}

	/** @internal The default slot. */
	@query('slot:not([name])')
	_editorSlot!: HTMLSlotElement;

	/** @internal Uses the editor in the default slot, or the plain field without
	 *  one. The text and the focus move along. */
	_takeEditor = (): void => {
		const editor = EmbeddedEditorController.find(this._editorSlot);
		if (editor === this._editor) return;
		// Its module can load after this one, such as with the autoloader. Until
		// then it has nothing to work with, and the plain field stands in for it.
		if (editor && !('addController' in editor)) {
			void customElements.whenDefined('nldd-rich-text-editor').then(() => {
				if (this.isConnected) this._takeEditor();
			});
			return;
		}
		const focused = this._textarea !== null && this.shadowRoot!.activeElement === this._textarea
			|| ((this._editorTextFocused || this._editorHadFocus) && !focusIsSomewhere());
		if (this._editor) {
			this._editor.removeController(this._editorValue);
			withdrawInputDescribedBy(this._editor, this);
		}
		this._editor = editor;
		this._selection = null;
		// Safari fires no focusout for an editor taken out with the focus in it.
		if (!this._hasFocus()) {
			this._editorTextFocused = false;
			if (!this._followedOverlay) this._focusWithin = false;
		}
		this._embedded.adopt(editor);
		if (focused) {
			void this.updateComplete.then(() => {
				if (focusIsSomewhere()) return;
				// The user goes on writing, after the text there is.
				if (this._editor) this._editor.focusAtEnd();
				else this.focus();
			});
		}
		if (!editor) return;
		editor.embedded = true;
		// The text so far moves with it, whichever of the two has some.
		if (this.value && !editor.value) editor.value = this.value;
		else this.value = editor.value;
		this._editorValueSeen = editor.value;
		editor.addController(this._editorValue);
	};

	/** Takes files dropped on the conversation, while `attachable`. */
	private _watchDrops(): void {
		this._unwatchDrops();
		if (!this.attachable || !this.isConnected) return;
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
		this._dropping = state === 'over' && this._takesDrops;
	}

	/** Whether it can take a file now: not while disabled, or out of view, as
	 *  in a `closed` messenger. */
	private get _takesDrops(): boolean {
		return !this.disabled && this.checkVisibility();
	}

	/** Whether it comes from an attachment, which can have a field of its own. */
	private _fromAttachment(event: Event): boolean {
		return event.composedPath().some((node) => node instanceof Element && node.localName === 'nldd-attachment');
	}

	private _handleDragOver = (event: DragEvent): void => {
		// Left alone when it cannot take it: the window listeners then refuse the drop.
		if (!carriesFiles(event.dataTransfer) || !this._takesDrops) return;
		event.preventDefault();
		event.dataTransfer!.dropEffect = 'copy';
	};

	private _handleDrop = (event: DragEvent): void => {
		if (!carriesFiles(event.dataTransfer) || !this._takesDrops) return;
		event.preventDefault();
		this._attach(looseFiles(event.dataTransfer!));
	};

	private _handlePaste = (event: ClipboardEvent): void => {
		const data = event.clipboardData;
		if (!this.attachable || this.disabled || !data || this._fromAttachment(event)) return;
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
		this._awaitedFiles.push(...files.map(({ name }) => ({ name, since: performance.now() })));
		this.dispatchEvent(new CustomEvent<MessageComposerAttachDetail>('attach', { detail: { files }, bubbles: true, composed: true }));
		// What goes with the files can be typed at once. On a touch screen that
		// would open the keyboard over them.
		if (shortcutsAvailable()) this.focus();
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
			this._focusAfterTop();
		};
		this._attachmentsObserver = new MutationObserver(sync);
		this._attachmentsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot'] });
		this._knownAttachments = this._attachments;
		sync();
	}

	/** Whether an attachment with this name shows a file the user added. An app
	 *  can give it another name, so any file of a moment ago will do. A file it
	 *  refused gets no attachment, and would stand for one that comes later. */
	private _takeAwaited(name: string): boolean {
		const recent = performance.now() - AWAITED_DURATION_MS;
		const named = this._awaitedFiles.findIndex((file) => file.name === name);
		const index = named >= 0 ? named : this._awaitedFiles.findIndex((file) => file.since > recent);
		if (index < 0) return false;
		this._awaitedFiles.splice(index, 1);
		return true;
	}

	/** Tells a screen reader which attachments the user added or removed: one
	 *  added by a drop or a paste shows nowhere near the focus, and one removed
	 *  leaves no trace. */
	private _announceAttachments(attachments: HTMLElement[]): void {
		const before = this._knownAttachments;
		this._knownAttachments = attachments;
		const name = (attachment: Element): string => (attachment as Partial<NLDDAttachment>).text || attachment.getAttribute('text') || '';
		// One that is refused says why. Its own live region arrives with that text
		// already in it, and a screen reader skips that.
		const addedText = (attachment: Element): string => {
			const { invalid, _shownError } = attachment as Partial<NLDDAttachment>;
			if (invalid) return `${name(attachment)}: ${_shownError}`;
			return this._t('components.message-composer.attachment-added-text', { name: name(attachment) });
		};
		const added = attachments.filter((attachment) => !before.includes(attachment) && this._takeAwaited(name(attachment)));
		const removed = before.filter((attachment) => !attachment.isConnected && this._dismissedAttachments.has(attachment));
		const named = [...added, ...removed].filter(name);
		if (!named.length) return;
		const say = (): void => this._live.add(named
			.map((attachment) => (added.includes(attachment) ? addedText(attachment) : this._t('components.message-composer.attachment-removed-text', { name: name(attachment) })))
			.join(', '));
		// Its module can load after this one, such as with the autoloader. Until
		// then it does not say whether it is refused.
		if (customElements.get('nldd-attachment')) say();
		else void customElements.whenDefined('nldd-attachment').then(say);
	}

	/** Past the limit the form gets no value it would refuse. */
	override ownValidity(): OwnValidity | null {
		if (!this._count.tooLong) return null;
		return {
			flags: { tooLong: true },
			message: this._t('components.message-composer.too-long-error-text', { max: this.maxlength! }),
		};
	}

	/** A press on a button or link leaves the focus where it is. Safari focuses
	 *  no button on a press, and delegatesFocus then hands it to the field: on a
	 *  phone that opens the keyboard. The field and the editor take a press as
	 *  usual, and so does the frame around them. */
	private _handlePress = (event: MouseEvent): void => {
		const path = event.composedPath();
		if (this._editor && path.includes(this._editor)) return;
		// A tap on the frame focuses the text on its click.
		if (this._frameTouched || path.some((node) => node instanceof Element && node.matches('button, a[href], [role="button"]'))) event.preventDefault();
	};

	/** The app removes the attachment, now or later, and focus goes with it. Only
	 *  for a keyboard: after a tap, focus in the field would open the keyboard. */
	private _handleAttachmentDismiss = (event: Event): void => {
		let focused = document.activeElement;
		while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
		const byKeyboard = Boolean(focused?.matches(':focus-visible'));
		// The quote of a reply in `top`: the field is what is left to go to.
		const quote = event.target as HTMLElement;
		if (quote.localName === 'nldd-message-quote' && this._inTop(quote)) {
			this._dismissed = byKeyboard && quote.matches(':focus-within') ? { attachment: quote, neighbors: [] } : null;
			return;
		}
		const attachments = this._attachments;
		const index = attachments.indexOf(event.target as HTMLElement);
		if (index < 0) return;
		this._dismissedAttachments.add(attachments[index]);
		this._dismissed = byKeyboard
			? { attachment: attachments[index], neighbors: [...attachments.slice(index + 1), ...attachments.slice(0, index).reverse()] }
			: null;
	};

	/** Whether `element` stands in `top`, itself or in an element of the app there. */
	private _inTop(element: Element): boolean {
		return [...this.children].some((child) => child.slot === 'top' && child.contains(element));
	}

	/** What has the focus of the keyboard in `top`. */
	private _focusInTop: Element | null = null;

	/** What the app takes out of `top` with the focus on it, such as a suggestion
	 *  that was chosen, leaves the focus to the field. */
	private _focusAfterTop(): void {
		if (!this._focusInTop || this._focusInTop.isConnected) return;
		this._focusInTop = null;
		if (!focusIsSomewhere()) this.focus();
	}

	private _focusAfterDismiss(): void {
		if (!this._dismissed || this._dismissed.attachment.isConnected) return;
		const { neighbors } = this._dismissed;
		this._dismissed = null;
		// Focus that the app or the user put somewhere else in the meantime stays there.
		if (document.activeElement && document.activeElement !== document.body) return;
		// One without a button or a link, such as while it uploads, takes no focus.
		if (!neighbors.some((neighbor) => neighbor.isConnected && focusFirstWithin(neighbor))) this.focus();
		ignoreHeldKey();
	}

	/** Follows what decides whether the text fits on one line: the room, the
	 *  controls beside it, and the text itself, which a font that loads changes.
	 *  And the height the text gets, which a keyboard that opens changes. */
	private _watchSize(): void {
		for (const part of ['single-line-total-room-measure', 'single-line-text-measure', 'start', 'end', 'attachments', 'input-area']) sizeObserver.observe(this.shadowRoot!.querySelector(`.message-composer__${part}`)!, this);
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

	private get _besideProbe(): HTMLElement | null {
		return this.shadowRoot!.querySelector<HTMLElement>('.message-composer__beside-text-measure');
	}

	/** @internal The width the text has beside the controls. */
	_roomBeside(): number {
		const width = (part: string): number => this.shadowRoot!.querySelector(`.message-composer__${part}`)!.getBoundingClientRect().width;
		return width('single-line-total-room-measure') - width('start') - width('end');
	}

	/** @internal The width of the text beside the controls: on the copy of the
	 *  text, or on the editor itself, until null takes it off again. */
	_setBesideWidth(width: number | null, editor = false): void {
		const target = editor ? this.shadowRoot!.querySelector<HTMLElement>('.message-composer__input-area') : this._besideProbe;
		if (!target) return;
		target.style.width = width === null ? '' : `${width}px`;
		// Measured with the padding it has beside the controls.
		if (editor) target.classList.toggle('is-measured-beside', width !== null);
	}

	/** @internal Whether the text, beside the controls, would show whole. */
	_textFitsBeside(): boolean {
		const textarea = this._textarea;
		const probe = this._besideProbe;
		if (!textarea || !probe) return false;
		return probe.getBoundingClientRect().height <= parseFloat(getComputedStyle(textarea).maxHeight) + 1;
	}

	/** @internal Set by a change the user made in the text, until the layout
	 *  holds and the caret is in view. */
	_followsCaret = false;

	private get _caretMeasure(): HTMLElement | null {
		return this.shadowRoot!.querySelector<HTMLElement>('.message-composer__caret-measure');
	}

	/** @internal A copy of the text up to the caret, at the width of the textarea. */
	_placeCaretMeasure(): void {
		const textarea = this._textarea;
		const measure = this._caretMeasure;
		if (!textarea || !measure || this.shadowRoot!.activeElement !== textarea) return;
		const style = getComputedStyle(textarea);
		measure.style.width = `${textarea.clientWidth}px`;
		measure.style.padding = `${style.paddingTop} ${style.paddingRight} 0 ${style.paddingLeft}`;
		const caret = textarea.selectionDirection === 'backward' ? textarea.selectionStart : textarea.selectionEnd;
		measure.textContent = `${textarea.value.slice(0, caret)}\u200b`;
	}

	/** @internal Where the textarea scrolls to show the caret, or null where it shows. */
	_scrollTopForCaret(): number | null {
		const textarea = this._textarea;
		const measure = this._caretMeasure;
		if (!textarea || !measure?.textContent) return null;
		const style = getComputedStyle(textarea);
		const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
		// Clear of the padding and of the fade, which falls over the text while
		// there is more to scroll; past the last line, that is the end.
		const fade = scrollFadeSize(textarea);
		const caretBottom = measure.getBoundingClientRect().height;
		const bottom = caretBottom + Math.max(parseFloat(style.paddingBottom), fade);
		const top = caretBottom - line - Math.max(parseFloat(style.paddingTop), fade);
		if (bottom > textarea.scrollTop + textarea.clientHeight) return bottom - textarea.clientHeight;
		if (top < textarea.scrollTop) return Math.max(0, top);
		return null;
	}

	/** @internal */
	_scrollToCaret(top: number | null): void {
		this._followsCaret = false;
		// The editor knows where its caret is.
		if (this._editor) {
			if (this._editorTextFocused) this._editor._revealCaret();
			return;
		}
		const measure = this._caretMeasure;
		if (measure) measure.textContent = '';
		if (top !== null && this._textarea) this._textarea.scrollTop = top;
	}

	/** @internal Both scroll, and both can have less in them than before. */
	_releaseFades(): void {
		for (const scroller of this.shadowRoot!.querySelectorAll<HTMLElement>('.message-composer__attachments, .message-composer__input')) releaseScrollFade(scroller);
	}

	/** @internal */
	_handleFormattingToolbarSlotChange = (event: Event): void => {
		const toolbar = (event.target as HTMLSlotElement).assignedElements().find((element) => element.localName === 'nldd-toolbar') ?? null;
		this._hasToolbar = toolbar !== null;
		if (toolbar && toolbar.getAttribute('size') !== 'sm') toolbar.setAttribute('size', 'sm');
		if (toolbar === this._formattingToolbar) return;
		this._formattingToolbar = toolbar;
		this._editor?._bindToolbar(toolbar);
	};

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
		const textarea = event.target as HTMLTextAreaElement;
		// Only a change reaches updated(), which clears the flag again.
		this._valueFromInput = textarea.value !== this.value;
		this._followsCaret = true;
		this.value = textarea.value;
		this.emitFormEvent('input', { value: this.value });
		this._count.schedule();
	};

	/** @internal Enter sends, Shift+Enter is a new line; on a touch screen Enter is a new line. */
	_handleKeydown = (event: KeyboardEvent): void => {
		if (!sendsOnEnter(event)) return;
		event.preventDefault();
		// Held down, it sends no more than once, and nothing after a press that
		// brought the focus here, such as on the stop button.
		if (!event.repeat) this._send();
	};

	/** Whether an event lands on the frame around the text, on the room around the
	 *  controls, or on the error and the count under it. */
	private _isOnFrame(event: Event): boolean {
		const target = event.composedPath()[0];
		if (!(target instanceof HTMLElement)) return false;
		return target.matches('.message-composer, .message-composer__main, .message-composer__input-area, .message-composer__top, .message-composer__formatting-toolbar, .message-composer__start, .message-composer__end')
			// Not the scrollbar of the attachments.
			|| (target.matches('.message-composer__attachments') && (event as MouseEvent).offsetY < target.clientHeight)
			|| target.closest('.message-composer__validation') !== null
			|| this._isBesideToolbarControls(event);
	}

	/** Whether a finger or a pen went down on the frame. That can be a swipe, so
	 *  the text gets the focus on the click of a tap. */
	private _frameTouched = false;

	/** @internal A press on the frame puts the caret in the text. Not through
	 *  delegatesFocus: Safari puts it at the start, and Chrome too in a field that
	 *  has the focus. */
	_handleFramePointerDown = (event: PointerEvent): void => {
		this._frameTouched = false;
		if (event.button !== 0 || !this._isOnFrame(event)) return;
		if (event.pointerType === 'touch' || event.pointerType === 'pen') {
			this._frameTouched = true;
			return;
		}
		event.preventDefault();
		this.focus();
	};

	/** @internal */
	_handleFrameClick = (event: MouseEvent): void => {
		if (!this._frameTouched || !this._isOnFrame(event)) return;
		this._frameTouched = false;
		this.focus();
	};

	/** Whether a press lands in the formatting toolbar, but on no control in it. */
	private _isBesideToolbarControls(event: Event): boolean {
		const path = event.composedPath();
		const at = this._formattingToolbar ? path.indexOf(this._formattingToolbar) : -1;
		return at >= 0 && !path.slice(0, at).some((node) => node instanceof Element && (node.matches(CONTROL) || node.shadowRoot?.delegatesFocus));
	}

	/** @internal */
	_handleSendClick = (): void => {
		this._send();
	};

	/** @internal */
	_handleStopClick = (): void => {
		this.dispatchEvent(new CustomEvent('stop', { bubbles: true, composed: true }));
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
		if (this._count.tooLong || this.invalid) {
			this.focus();
			const reason = this._count.tooLong
				? this._t('components.message-composer.too-long-error-text', { max: this.maxlength! })
				: this.errorText;
			// The count waiting to be read gives way to the reason.
			if (reason) {
				this._count.cancel();
				this._live.say(reason);
			}
			return;
		}
		// A form that would refuse to submit, such as for an empty field before this
		// one, says so itself; the text stays here. The form reads the text as it is
		// now, also one set just before.
		this.commitFormValue();
		if (this.form && !this.form.noValidate && !this.form.reportValidity()) return;
		const send = new CustomEvent<MessageComposerSendDetail>('send', {
			detail: { value },
			bubbles: true,
			composed: true,
			cancelable: true,
		});
		if (!this.dispatchEvent(send)) return;
		// What the user took out and the app left goes with the message now.
		this._awaitedFiles = [];
		this._dismissedAttachments = new WeakSet();
		this._dismissed = null;
		// A listener can have changed the text that the form submits.
		this.commitFormValue();
		this.form?.requestSubmit();
		this.value = '';
		if (this._editor) {
			const editor = this._editor;
			editor.value = '';
			// Undo would bring back what was written for the message that is gone.
			void editor.updateComplete.then(() => {
				if (!editor.value) editor.clearHistory();
			});
		}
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
