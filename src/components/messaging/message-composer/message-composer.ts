/**
 * Nederlandse Digitale Dienst Message Composer Component (Lit + TypeScript)
 *
 * The field you write a message in, as in a chat: text, a send button, and
 * room for what goes with a message. Plain text by default, in a textarea of
 * its own that grows with the text and scrolls past ten lines, or past 40% of
 * the nldd-messenger it is in (without one, of the nearest container with a
 * size of its own, or the screen), so the messages stay in view. One line
 * stands between the controls; text that does not fit there gets the full
 * width, with the controls in a row under it, until it fits on one line again.
 * Where the text has 20rem (320px) or more beside the controls, about 45
 * characters, or with only the send button, without controls in `start` and
 * `end` or `attachable`, the text stays beside them, with the controls at the
 * last line, until it would scroll there: then it gets the full width too,
 * with the controls under it, so the scrollbar stands at the edge. It goes
 * back beside them as soon as it would not scroll there. Formatted text pasted
 * in it, from a page, a mail or a document, comes in as Markdown, which reads
 * as plain text: a list stays a list, and a link keeps its address. Nothing
 * gets a backslash, as the field shows its text as it is. Text without
 * formatting comes in as it is.
 *
 * Put an nldd-rich-text-editor in it for formatting and mentions: the composer
 * makes it `embedded`, gives it `enter-sends`, one row to start from and ten
 * at most (`rows` and `max-rows`, unless you set them), and its own
 * `accessible-label` and `placeholder`, and the editor takes the place of the
 * textarea. Its controls go in an nldd-toolbar in `formatting-toolbar`, not in
 * the `toolbar` of the editor: the composer hands them to its editor, sets the
 * `size` of the toolbar to `sm`, the size of the other controls, and puts it
 * above the text at the full width. It shows while there is text, and from
 * when the focus comes in the text or the toolbar until it leaves the composer
 * and a menu, popover or dialog it went into: empty and without focus, the
 * composer is one row, as without an editor. A control such as the paperclip
 * opens nothing. Tab goes from `start` to the text, which shows the toolbar,
 * then to the toolbar and then to `end`. With only the send button the text
 * stays beside it until it would scroll there, as in the plain field. With
 * controls in `start` or `end`, the text gets the full width once the toolbar
 * shows, and the controls go in a row under it, as in the chat apps with
 * formatting; without a toolbar, the text goes above them when it does in the
 * plain field. Past ten rows, or 40% of the messenger, the text scrolls inside
 * the editor. The ring goes round the composer while the text has focus; a
 * control in the toolbar has its own.
 *
 * Enter and Cmd/Ctrl+Enter send, and Shift+Enter starts a new line. With
 * `send-key="mod-enter"` only Cmd/Ctrl+Enter sends; set it on the messages
 * too, where the same key sends an edit. On a
 * touch screen Enter starts a new line and the button sends, as in the
 * messaging apps there: the keyboard has no Shift. In the editor Enter stays a
 * new line in a code block, and chooses in an open typeahead list;
 * Cmd/Ctrl+Enter sends from there too.
 *
 * Sending fires `send` with the text. The composer then empties the field, with
 * an `input` for a binding of `value`, and puts focus in it, so the next
 * message can follow; on a touch screen only when the focus was in the text, so
 * a closed keyboard stays closed. Cancel the event to keep the text, for
 * instance when sending failed. Empty text, or only spaces, is not sent: the
 * press puts focus in the field. A press on another button, such as the
 * paperclip, the cross of an attachment or Bold in the formatting toolbar,
 * leaves the focus where it is, so on a phone it does not open the keyboard. In
 * a form, sending submits the form, with the text under `name`, before the
 * field is emptied. A form with another field that is not valid sends nothing:
 * it shows what is wrong there, and the text stays.
 *
 * With `attachable` you can add files: with a paperclip before the text, by
 * dropping them, and by pasting them, such as a screenshot. Inside an
 * nldd-messenger the whole conversation takes a drop. All three fire `attach`
 * with the files, and the composer does nothing else with them: show each as an
 * nldd-attachment and upload it. Check the type and the size there, for every
 * file: `accept` only filters the file picker, as on a native input, and what is
 * dropped or pasted can be anything. A dropped folder is left out. With the
 * files the focus goes to the text, so you can write what goes with them, but
 * not when it is elsewhere on the page, such as in a message you are editing,
 * nor on a touch screen. A control of your own in `attachment-action`, such as a plus
 * with a menu, takes the place of the paperclip: call `showAttachmentPicker()`
 * from it.
 *
 * Files and images the user adds go in `attachments`, each an nldd-attachment
 * with `dismissible`. They stand in one row above the text, which scrolls
 * sideways when they do not fit, so the field stays low however many there are.
 * One you add later scrolls into view, and a screen reader hears how many there
 * are. With an attachment there is something to send, so `send` then also fires
 * without text, with an empty `value`. The composer does not keep the files:
 * send them along and remove the attachments yourself, and cancel `send` while
 * one is still `loading`. When a keyboard user removes one, focus goes to the
 * next attachment, else to the one before it, and to the field after the only
 * one. A screen reader hears the name of each attachment the user adds or
 * removes, from its `text`: one for each file of an `attach` that you show
 * within two seconds, and one that goes after its `dismiss`. A draft you put
 * back and the attachments you clear after sending stay quiet.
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
 * it away when the text changes. Set in a `send` listener that cancels it, or
 * through a binding right after it, the focus goes to the text, unless the
 * listener moves it elsewhere, and a screen reader hears it at once, as with
 * each new `error-text` while the focus is in the composer. A message the
 * server did not take is not the field's: it stands in the list, `unsent` on
 * its nldd-message.
 *
 * `waiting` is for while an answer is still coming in, from an assistant or a
 * process: the composer waits for it. With an empty field the send button
 * becomes a stop button that fires `stop`. What you write meanwhile you can
 * send, with Enter or the send button that comes back with the text: the app
 * decides whether it goes after the answer or stops it, and cancels `send` when
 * it can take nothing now, which keeps the text in the field. For half a second
 * after it comes, the stop button takes no click of a mouse or a finger: the
 * second click of a double click on send does not stop the answer. A key or a
 * screen reader stops it at once. A press on the stop button leaves the focus
 * where it is. Clear `waiting` when the answer is in: focus on the stop button
 * then goes to the field, after a key or a mouse. After a tap it does not, as
 * focus in the field would open the keyboard.
 *
 * The send button shows once there is text or an attachment: an empty field has
 * nothing to send. It is disabled only with the composer. Other controls go in
 * `start` (more options) and `end` (dictation, an emoji picker), where the
 * composer sizes them to fit inside the border and disables them with itself.
 * Those in `end` stand against the right edge while the field is empty, and
 * move over for the send button when it comes. What else belongs to the message
 * you are writing, such as the message you reply to, or suggestions for what to
 * ask, goes in `top`. When a keyboard user dismisses the nldd-message-quote of
 * a reply there and the app removes it, focus goes to the field. A message you
 * edit is edited in its own place: see `editing` on nldd-message.
 *
 * Name it with `accessible-label`: a placeholder is no name, and a message
 * field usually has no visible label.
 *
 * @element nldd-message-composer
 * @keywords chat, message, bericht, berichtveld, composer, prompt, send, text editor, teksteditor, textarea
 * @related nldd-messenger, nldd-message-list, nldd-message, nldd-message-list-marker, nldd-message-quote, nldd-attachment, nldd-rich-text-editor, nldd-multi-line-text-field
 *
 * @attr {string} placeholder - Placeholder text, also passed to an nldd-rich-text-editor in it
 * @attr {string} help-text - A line under the field that stays, such as that the answers of an assistant can be wrong, with the field as its description, so a screen reader hears it once
 * @attr {string} error-text - What is wrong with the text, under the field while `invalid`, and its description
 * @attr {boolean} attachable - Lets the user add files, with a paperclip, by dropping and by pasting. Each fires `attach`.
 * @attr {string} accessible-label - The name of the field, also passed to an nldd-rich-text-editor in it. Needed: a message field rarely has a visible label.
 * @attr {boolean} no-collapse - With an nldd-rich-text-editor: keeps the formatting toolbar, and the row of controls under the text, also while it is empty and has no focus. For a composer that does not stand at the bottom of an nldd-messenger, such as on its own under the messages of a page: collapsed, it grows downward on focus and moves what stands under it.
 * @attr {'enter'|'mod-enter'} send-key - The key that sends: `enter` (the default) for Enter and Cmd/Ctrl+Enter, or `mod-enter` for Cmd/Ctrl+Enter alone, and Enter starts a new line. For an app where people write long messages. Set the same on your nldd-messages. On a touch screen the button sends either way.
 * @attr {boolean} waiting - An answer is coming in: with an empty field the send button becomes a stop button that fires `stop`. Text written meanwhile can be sent.
 * @attr {boolean} invalid - The text does not pass a check of the app: the border turns red, `error-text` shows, and nothing is sent
 * @attr {string} name - Field name for form submission: the text, from the textarea or from an nldd-rich-text-editor in it
 * @attr {string} value - The text, with its line breaks. With an nldd-rich-text-editor in it, the editor's markdown.
 * @attr {number} maxlength - Most characters a message may have. Typing goes on past it; the count shows from 80% of it, and past it nothing is sent. Empty or 0 is no limit.
 * @attr {string} accept - The file types the picker of `attachable` offers, as on a native file input (e.g. 'image/*,.pdf')
 * @attr {boolean} disabled - Disabled state, also of the editor, the attachments and the controls in `start` and `end`
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @method showAttachmentPicker() - Opens the file picker of `attachable`. Only from a click or a key press, as the browser asks.
 *
 * @slot - An nldd-rich-text-editor, in place of the plain textarea
 * @slot formatting-toolbar - With an nldd-rich-text-editor, an nldd-toolbar with its controls, each with `rich-text-editor-command`: above the text, while there is text or once the focus is in the text or the toolbar. The composer sets its `size`.
 * @slot help-text - In place of `help-text`, for a line with a link: an nldd-text with a `<p>` in it. It takes the look of the line, whatever `size` or `color` it has.
 * @slot top - What belongs to the message you are writing, above the attachments and the text: the message you reply to, suggestions
 * @slot attachments - The files and images that go with the message, above the text: one or more nldd-attachments
 * @slot attachment-action - With `attachable`, a control in place of the paperclip, such as a plus with a menu that calls `showAttachmentPicker()`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets its `size`. Without `attachable` it is not shown.
 * @slot start - Controls before the text, such as a menu with more options. A control that adds a file goes in `attachment-action`, with `attachable`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 * @slot end - Controls before the send button, such as one that starts dictation. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`.
 *
 * @fires send - When the user sends the text or the attachments, by Enter or the send button (detail: { value }, which is empty for attachments without text, also with only spaces). With an nldd-rich-text-editor in it, the value is tidied as that editor's `send` says. Cancelable: cancel it to keep the text in the field.
 * @fires attach - When the user adds files, with `attachable`: picked, dropped or pasted (detail: { files, alts }, an array of File and what each shows). Show each as an nldd-attachment in `attachments`, with its alt as `alt`. An image that is only in the clipboard, which comes with formatted text pasted in the field, comes as a file too, named after the translation `pasted-image-file-name` with the extension of its type: `afbeelding.png`, then `afbeelding-2.png`, with that name in its place in the text and its alt text in `alts`.
 * @fires stop - When the user presses the stop button, while `waiting`
 * @fires input - When the user changes the text, and when a send empties it (detail: { value })
 */
import { LitElement, type PropertyValues, type ReactiveController } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { carriesFiles, looseFiles, unwatchDrags, watchDrags, type DragState } from '../../../utilities/file-drop.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { InputFieldButtonController } from '../../../utilities/input-field-button-controller.js';
import { markListItems } from '../../../utilities/list-items.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { releaseScrollFade } from '../../../utilities/scroll-fade.js';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { EmbeddedEditorController, MAX_ROWS, sendsOnEnter } from '../../../utilities/embedded-editor.js';
import { isTouchMode } from '../../../utilities/input-modality.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { focusFirstWithin, focusIsNowhere, ignoreHeldKey } from '../../../utilities/focus-return.js';
import { closestAcross, closestDrawnIn, isDrawnIn } from '../../../utilities/ancestor-walk.js';
import { deepActiveElement } from '../../../utilities/focus-deep-active-element.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { overflowsBlock } from '../../../utilities/scroll-overflow.js';
import { CharacterCountController } from '../../../utilities/character-count.js';
import { LiveRegionController } from '../../../utilities/live-region.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';
import { clipboardMarkdown } from '../../../utilities/markdown-from-clipboard.js';
import { attachmentName, slottedAttachments } from '../../../utilities/attachment-slot.js';
import { nlddMessageComposerTranslations } from './message-composer.i18n.js';
import { messageComposerStyles } from './message-composer.styles.js';
import { messageComposerTemplate } from './message-composer.template.js';
import type { NLDDAttachment } from '../../content/attachment/attachment.js';
import type { ImageTaker, NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.js';


// # Types

export interface MessageComposerSendDetail {
	value: string;
}

export interface MessageComposerAttachDetail {
	files: File[];
	/** What each file shows, in the same order: the alt text of an image that
	 *  came with pasted text, or '' when there is none. */
	alts: string[];
}


// # Focus

/** An open menu, popover or dialog: a press in one is not elsewhere. */
const OPEN_OVERLAY_SELECTOR = ':popover-open, dialog[open]';

/** A button, a link, a checkbox or a radio button: a press on one leaves the
 *  focus where it is. */
const PRESS_KEEPS_FOCUS_SELECTOR = 'button, a[href], [role="button"], input:is([type="checkbox"], [type="radio"])';


// # Frame

/** The frame around the text and the room around the controls. */
const FRAME_SELECTOR = '.message-composer, .message-composer__main, .message-composer__input-area, .message-composer__top, .message-composer__formatting-toolbar, .message-composer__start, .message-composer__end';

/** What a press in the formatting toolbar is for. */
const CONTROL_SELECTOR = 'a[href], button, input, select, textarea, label, [role="button"], [tabindex], nldd-menu, nldd-popover';


// # Text

/** How long after a press on the textarea its focus still comes from it. */
const PRESS_FOCUS_MS = 1000;


// # Attachments

/** How long the files of an `attach` are awaited: one the app has not shown by
 *  then, it refused. */
const FILES_WAIT_MS = 2000;


// # Pasted images

/** Extensions of image types that are not the name of their type. */
const IMAGE_EXTENSIONS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'image/x-icon': 'ico' };

/** The bytes of base64 text. At once where the browser can, else in a plain
 *  loop: a call per byte took a fifth of a second for an image of a few MB,
 *  while the paste waits. */
function base64Bytes(base64: string): Uint8Array<ArrayBuffer> {
	const decoded = (Uint8Array as unknown as { fromBase64?: (text: string) => Uint8Array<ArrayBuffer> }).fromBase64?.(base64);
	if (decoded) return decoded;
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let at = 0; at < binary.length; at += 1) bytes[at] = binary.charCodeAt(at);
	return bytes;
}

/** A `data:` address as a file, or null when it is none. */
function fileFromDataUrl(src: string, name: string): File | null {
	const found = /^data:([^;,]*)((?:;[^;,]*)*),(.*)$/is.exec(src);
	if (!found) return null;
	const [, type, parameters, data] = found;
	try {
		const bytes = /;base64/i.test(parameters)
			? base64Bytes(data.replace(/\s+/g, ''))
			: new TextEncoder().encode(decodeURIComponent(data));
		return new File([bytes], name, { type });
	} catch {
		return null;
	}
}


// # Measuring

/** Longer than this a line wraps, however narrow its characters and wide the
 *  composer: the copy that measures it would cost each key more than it says. */
const ONE_LINE_MAX_LENGTH = 2000;

/** Whether `text` has more than `count` lines, without reading past them. */
function hasMoreLinesThan(text: string, count: number): boolean {
	let at = -1;
	for (let line = 0; line < count; line += 1) {
		at = text.indexOf('\n', at + 1);
		if (at === -1) return false;
	}
	return true;
}

/** Without it the textarea keeps one line and scrolls: text that scrolled
 *  there stays above the button, or it would go back and forth. */
let growsWithText: boolean | undefined;

/* Read for all of them before any writes: a page can have more than one. */
const measurePass = new LayoutPass<NLDDMessageComposer>((composers) => {
	growsWithText ??= CSS.supports('field-sizing', 'content');
	for (const composer of composers) composer._roomy = composer._hasRoomBeside();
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
	for (const composer of following) composer._scrollToCaret();
	for (const composer of composers) composer._releaseFades();
});

const sizeObserver = sharedResizeObserver<NLDDMessageComposer>((composers) => {
	for (const composer of composers) measurePass.schedule(composer);
});


// # Send

/** How long after a send the app cancels its `invalid` still answers it. */
const CANCEL_ANSWER_MS = 1000;

/** How long a stop button that just came takes no click of a mouse or a
 *  finger, in ms: about the time of a double click. */
const STOP_AFTER_MS = 500;


// # nldd-message-composer

@customElement('nldd-message-composer')
export class NLDDMessageComposer extends FormAssociated(withTranslations(LitElement, nlddMessageComposerTranslations)) {

	static override shadowRootOptions: ShadowRootInit = {
		...LitElement.shadowRootOptions,
		delegatesFocus: true,
	};

	static override styles = messageComposerStyles;

	static formProperties = ['value'];

	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;

	/** @internal The controls in `attachment-action`, `start` and `end`: their size and their disabled state. */
	_buttons = new InputFieldButtonController(this, ['attachment-action', 'start', 'end']);

	@property({ type: String })
	placeholder = '';

	@property({ type: String, attribute: 'help-text' })
	helpText = '';

	@property({ type: String, attribute: 'error-text' })
	errorText = '';

	@property({ type: Boolean, reflect: true })
	attachable = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-collapse' })
	noCollapse = false;

	@property({ reflect: true, attribute: 'send-key', converter: reflectNonDefault<'enter' | 'mod-enter'>('enter') })
	sendKey: 'enter' | 'mod-enter' = 'enter';

	@property({ type: Boolean, reflect: true })
	waiting = false;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	// Reflected: the form takes the name of the attribute, also when a framework
	// sets the property.
	@property({ reflect: true, converter: reflectNonDefault('') })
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

	@query('.message-composer__file-input')
	private _fileInput?: HTMLInputElement;

	@query('.message-composer__input')
	private _textarea?: HTMLTextAreaElement;

	/** The nldd-rich-text-editor in the default slot: its defaults, its toolbar,
	 *  and its `send`, which the composer's takes the place of. */
	private _embedded = new EmbeddedEditorController(this, {
		onSend: () => this._send(),
		sendKey: () => this.sendKey,
	});

	/** @internal The count under the field, with `maxlength`. */
	_count = new CharacterCountController(this, {
		// Empty, as a framework can write it, is no limit: none is 0 characters.
		max: () => this.maxlength || undefined,
		// What is sent: Bold pressed on and left empty is not.
		value: () => this._sendableText,
		text: (key, count) => this._t(`components.message-composer.${key}`, { count }),
		announce: (message) => this._live.say(message),
	});

	private _live = new LiveRegionController(this, () => this.shadowRoot?.querySelector<HTMLElement>('.message-composer__announcer'), { transient: true });


	// # Lifecycle

	constructor() {
		super();
		// What the user types in the editor.
		this.addEventListener('input', (event) => {
			if (!this._editor || event.target !== this._editor) return;
			this._takeTyped(this._editor.value);
			// The form has the text before the `input` reaches the page, as from the
			// textarea.
			this.commitFormValue();
		});
		// The textarea fires no `change` that leaves the composer, nor does the
		// editor in it.
		this.addEventListener('change', (event) => {
			if (this._editor && event.target === this._editor) event.stopPropagation();
		});
		// The ring goes round the composer for the text only: a control in the
		// toolbar has a ring of its own, as a button in a text field does.
		this.addEventListener('focusin', (event) => {
			const path = event.composedPath();
			this._editorTextFocused = this._editor !== null && path.includes(this._editor) && !path.some((node) => node instanceof Element && node.localName === 'nldd-toolbar');
			// A control in `start` or `end`, such as the paperclip, is no writing:
			// it leaves the composer as it is.
			if (this._editorTextFocused || (this._formattingToolbar !== null && path.includes(this._formattingToolbar))) {
				this._focusWithin = true;
				document.addEventListener('focusin', this._handleElsewhere, true);
				document.addEventListener('click', this._handleElsewhere, true);
			}
			const [focused] = path;
			this._focusInTop = focused instanceof Element && this._inTop(event.target as Element) && focused.matches(':focus-visible') ? event.target as Element : null;
		});
		this.addEventListener('focusout', () => {
			this._editorTextFocused = false;
			// Chromium says so before it takes an element out, and what the app took
			// out is looked at after it.
			const inTop = this._focusInTop;
			setTimeout(() => {
				if (this._focusInTop === inTop) this._focusInTop = null;
				// Out to nowhere, as with `blur()` or the button of a phone that hides
				// its keyboard: no focusin or click elsewhere follows. A window that
				// lost the focus gives it back here.
				if (focusIsNowhere() && document.hasFocus() && !this.disabled) this._collapse();
			});
		});
		// Before a listener on the attachment itself, which can remove it at once.
		this.addEventListener('dismiss', this._handleAttachmentDismiss, true);
		this.addEventListener('mousedown', this._handlePress, true);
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
		this._watchHelpText();
		// An editor defined while it was out of the page gets its class after this.
		queueMicrotask(this._takeEditor);
	}

	override disconnectedCallback(): void {
		this._cancelledSend = null;
		super.disconnectedCallback();
		this._attachmentsObserver?.disconnect();
		this._attachmentsObserver = null;
		this._helpObserver?.disconnect();
		this._helpObserver = null;
		this._unwatchDrops();
		sizeObserver.unobserveAll(this);
		measurePass.cancel(this);
		// Safari fires no focusout for what leaves the page with the focus in it.
		this._collapse();
		this._editorTextFocused = false;
		this._focusInTop = null;
	}

	override willUpdate(changed: PropertyValues): void {
		// A framework can have no text yet, and says so with null.
		this.value ??= '';
		super.willUpdate(changed);
		if (changed.has('disabled') && this.disabled) this._focusedBeforeDisabled = this._hasFocus();
		// The send and the stop button take each other's place, and the send
		// button goes when there is nothing left to send: the focus on either goes
		// to the field. Not after a tap: focus in the field would open the
		// keyboard.
		const swaps = this._showsStop !== this._showedStopBefore;
		this._showedStopBefore = this._showsStop;
		if (swaps && this._showsStop) this._stopCameAt = performance.now();
		const leaves = swaps || (!this.waiting && !this._canSend);
		if (leaves && !isTouchMode() && this.shadowRoot?.activeElement?.closest('.message-composer__primary-button')) this.focus();
	}

	override firstUpdated(): void {
		// Taken out again before it rendered: it watches once it comes back.
		if (!this.isConnected) return;
		this._watchAttachments();
		this._watchSize();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('value')) {
			this._forgetImageNames();
			measurePass.schedule(this);
			// A value the app sets is not read, so a count still to be read no longer
			// holds.
			if (!this._valueFromInput) {
				this._count.cancel();
				this._caret = null;
			}
			this._valueFromInput = false;
		}
		if (changed.has('_roomy')) measurePass.schedule(this);
		if (changed.has('disabled') && !this.disabled && this._focusedBeforeDisabled) this._restoreFocus();
		// What the app finds wrong as the user sends or types, a screen reader hears
		// at once. Without the focus here, the field says it when it gets it.
		const answered = changed.has('invalid') && this._answerCancelledSend(true);
		if (!answered && this.invalid && this.errorText && (changed.get('invalid') === false || changed.has('errorText')) && this._hasFocus()) this._sayNow(this.errorText);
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
			// The editor draws the text in its own update. The caret goes after it,
			// as a textarea does by itself.
			void editor.updateComplete.then(() => {
				editor._moveCaretToEnd();
				measurePass.schedule(this);
			});
		}
		if (changed.has('_editor') || changed.has('accessibleLabel')) {
			if (this.accessibleLabel || editor.accessibleLabel === changed.get('accessibleLabel')) editor.accessibleLabel = this.accessibleLabel;
		}
		if (changed.has('_editor') || changed.has('placeholder')) {
			if (this.placeholder || editor.placeholder === changed.get('placeholder')) editor.placeholder = this.placeholder;
		}
		if (changed.has('_editor') || changed.has('disabled')) editor.disabled = this.disabled;
		if (changed.has('_editor') || changed.has('invalid') || changed.has('value') || changed.has('maxlength')) editor.invalid = this._showsInvalid;
		// The texts and not the elements: a reference from the editor does not
		// reach into the shadow root of the composer. Only a change is written.
		contributeInputDescribedBy(editor, this, 'validation', this._descriptions);
	}

	override render() {
		return messageComposerTemplate(this);
	}


	// # Public methods

	showAttachmentPicker = (): void => {
		if (!this.disabled) this._fileInput?.click();
	};


	// # Form

	override formValue(): FormValue {
		return this.value;
	}

	/** Where a form that is not valid puts the focus: the text. The browser
	 *  focuses this element itself, so in an editor it is the one that edits. */
	override validationAnchor(): HTMLElement | undefined {
		return this._editor?._editable() ?? this._textarea ?? undefined;
	}

	/** Past the limit the form gets no value it would refuse. */
	override ownValidity(): OwnValidity | null {
		if (!this._count.tooLong) return null;
		return { flags: { tooLong: true }, message: this._tooLongText };
	}

	/** @internal What says the text is past the limit. */
	get _tooLongText(): string {
		return this._t('components.message-composer.too-long-error-text', { max: this.maxlength! });
	}

	/** @internal Whether the field shows as invalid: by the app, or past the limit. */
	get _showsInvalid(): boolean {
		return this.invalid || this._count.tooLong;
	}


	// # Descriptions

	/** @internal The text of what `help-text` holds, which describes the
	 *  field; empty when nothing is in it. */
	@state()
	_helpSlotText = '';

	/** What describes the field, each with the id of its part in the template:
	 *  the limit, what is wrong with the text, and the help text. */
	private get _descriptionParts(): [id: string, text: string][] {
		const parts: [id: string, text: string][] = [
			['maximum', this._count.counting ? this._t('components.message-composer.maximum-text', { max: this.maxlength! }) : ''],
			['error', this.invalid ? this.errorText : ''],
			['help-text', this._helpText],
		];
		return parts.filter(([, text]) => text);
	}

	/** @internal What describes the field. */
	get _descriptions(): string[] {
		return this._descriptionParts.map(([, text]) => text);
	}

	/** @internal The ids of the parts of the template that describe the text field. */
	get _describedBy(): string {
		return this._descriptionParts.map(([id]) => id).join(' ');
	}

	/** @internal The line under the field: what its slot holds, or the attribute. */
	get _helpText(): string {
		return this._helpSlotText || this.helpText;
	}

	/** What is in `help-text`, whose text can come later than the element,
	 *  such as a translation: no slotchange says so. */
	private _helpObserver: MutationObserver | null = null;

	private _watchHelpText(): void {
		this._helpObserver?.disconnect();
		const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="help-text"]');
		const elements = slot?.assignedElements() ?? [];
		this._readHelpText();
		if (!elements.length) return;
		this._helpObserver ??= new MutationObserver(this._readHelpText);
		for (const element of elements) this._helpObserver.observe(element, { childList: true, subtree: true, characterData: true });
	}

	private _readHelpText = (): void => {
		const elements = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="help-text"]')?.assignedElements() ?? [];
		this._helpSlotText = elements.map((element) => element.textContent!.replace(/\s+/g, ' ').trim()).join(' ').trim();
	};


	// # Slots

	/** @internal Whether `top` holds anything, so an empty one takes no room. */
	@state()
	_hasTop = false;

	/** @internal Whether `start` holds anything, so an empty one takes no room. */
	@state()
	_hasStart = false;

	/** @internal Whether `formatting-toolbar` holds a toolbar. */
	@state()
	_hasToolbar = false;

	/** The toolbar in `formatting-toolbar`, which the editor takes the controls of. */
	private _formattingToolbar: Element | null = null;

	/** @internal Whether `end` holds anything, so the row keeps its end while empty. */
	@state()
	_hasEnd = false;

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
		this._forgetImageNames();
		// The first ones show from the start; what comes later scrolls into view.
		const added = items.filter((item) => !before.includes(item));
		if (before.some((item) => items.includes(item)) && added.length) void this._revealAttachment(added[added.length - 1]);
	};

	/** @internal */
	_handleAttachmentActionSlotChange = (): void => {
		this._buttons.handleSlotChange();
	};

	/** @internal */
	_handleStartSlotChange = (event: Event): void => {
		this._hasStart = (event.target as HTMLSlotElement).assignedElements().length > 0;
		this._buttons.handleSlotChange();
	};

	/** @internal The default slot. */
	@query('slot:not([name])')
	_editorSlot!: HTMLSlotElement;

	/** @internal Uses the editor in the default slot, or the plain field without
	 *  one. The text moves along, and so does the focus of the plain field. */
	_takeEditor = (): void => {
		const editor = EmbeddedEditorController.find(this._editorSlot);
		if (editor === this._editor) return;
		// Its module can load after this one, such as with the autoloader. Until
		// then it has nothing to work with, and the plain field stands in for it.
		if (editor && !('addController' in editor)) {
			void customElements.whenDefined('nldd-rich-text-editor').then(() => {
				if (!this.isConnected) return;
				// The tag can be defined and this editor still wait for its class:
				// Safari runs this between the two when the markup did not come from
				// a script. Looking again without the class would go on forever.
				customElements.upgrade(editor);
				if ('addController' in editor) this._takeEditor();
			});
			return;
		}
		const focused = this._textarea !== null && this.shadowRoot!.activeElement === this._textarea;
		if (this._editor) {
			this._editor.removeController(this._editorValue);
			withdrawInputDescribedBy(this._editor, this);
			if (this._editor._imageTaker === this._imageTaker) this._editor._imageTaker = null;
		}
		this._editor = editor;
		// Safari fires no focusout for an editor taken out with the focus in it.
		if (!this._hasFocus()) this._editorTextFocused = false;
		this._embedded.adopt(editor);
		if (editor) editor._imageTaker = this._imageTaker;
		if (focused) {
			void this.updateComplete.then(() => {
				if (!focusIsNowhere()) return;
				// The user goes on writing, after the text there is.
				this._editor?.focusAtEnd();
			});
		}
		if (!editor) return;
		editor.embedded = true;
		// The text so far moves with it, whichever of the two has some.
		if (this.value && !editor.value) editor.value = this.value;
		else this.value = editor.value;
		this._editorValueSeen = editor.value;
		// The user goes on writing after it.
		if (editor.value) void editor.updateComplete.then(() => editor._moveCaretToEnd());
		editor.addController(this._editorValue);
	};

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
	_handleEndSlotChange = (event: Event): void => {
		this._hasEnd = (event.target as HTMLSlotElement).assignedElements().length > 0;
		this._buttons.handleSlotChange();
	};

	/** @internal */
	_handleHelpTextSlotChange = (): void => {
		this._watchHelpText();
	};


	// # Focus

	/** @internal Whether the text of the editor has focus, not a control in its toolbar. */
	@state()
	_editorTextFocused = false;

	/** @internal Whether the focus came in the text or the formatting toolbar, and
	 *  the user did not go on elsewhere since. */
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

	/** Whether the focus is in the composer now. */
	private _hasFocus(): boolean {
		const active = deepActiveElement();
		return active !== null && isDrawnIn(active, this);
	}

	/** Whether `element`, such as the one with the focus, is in the text: the
	 *  textarea, or the editor. */
	private _isInText(element: Element | null): boolean {
		return element !== null && (element === this._textarea || (this._editor !== null && isDrawnIn(element, this._editor)));
	}

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		(this._editor ?? this._textarea)?.focus(options);
	}

	/** Whether it had the focus when the app disabled it, such as while it sends:
	 *  the browser takes the focus away, and the user goes on writing after it. */
	private _focusedBeforeDisabled = false;

	private _restoreFocus(): void {
		this._focusedBeforeDisabled = false;
		// The editor gets `disabled` in this update, and takes the focus after its own.
		void this.updateComplete.then(() => this._editor?.updateComplete).then(() => {
			if (!focusIsNowhere() && !this._hasFocus()) return;
			// Safari leaves the focus on the disabled field, and the caret behind.
			this._textarea?.blur();
			this.focus();
		});
	}

	/** The user goes on elsewhere: the toolbar hides. Not for an open menu,
	 *  popover or dialog, such as one a control of the composer opened, which can
	 *  stand elsewhere in the page; one the composer itself stands in is no place
	 *  it opened. */
	private _handleElsewhere = (event: Event): void => {
		// A selection dragged out of the composer ends in a click outside it, with
		// the caret still in the text.
		if (this._editor?.matches(':focus-within')) return;
		const target = event.composedPath()[0];
		if (target instanceof Node) {
			if (isDrawnIn(target, this)) return;
			const overlay = closestDrawnIn(target, OPEN_OVERLAY_SELECTOR);
			if (overlay && !isDrawnIn(this, overlay)) return;
		}
		this._collapse();
	};

	private _collapse(): void {
		this._focusWithin = false;
		// What the blur of the text left for a press in the toolbar goes now, so
		// the app gets the text alone and the composer closes.
		this._editor?._settle();
		document.removeEventListener('focusin', this._handleElsewhere, true);
		document.removeEventListener('click', this._handleElsewhere, true);
	}

	/** What has the focus of the keyboard in `top`. */
	private _focusInTop: Element | null = null;

	/** Whether `element` stands in `top`, itself or in an element of the app there. */
	private _inTop(element: Element): boolean {
		return [...this.children].some((child) => child.slot === 'top' && child.contains(element));
	}

	/** What the app takes out of `top` with the focus on it, such as a suggestion
	 *  that was chosen, leaves the focus to the field. */
	private _focusAfterTop(): void {
		if (!this._focusInTop || this._focusInTop.isConnected) return;
		this._focusInTop = null;
		if (!focusIsNowhere()) return;
		this.focus();
		ignoreHeldKey();
	}

	/** A press on a button, a link, a checkbox or a radio button leaves the
	 *  focus where it is. Safari focuses none of them on a press, and
	 *  delegatesFocus then hands it to the field: on a phone that opens the
	 *  keyboard. Or the focus goes nowhere, and an editor that lost it folds its
	 *  toolbar away under the pointer, as with Bold. The field and the editor take
	 *  a press as usual, and so does the frame around them. */
	private _handlePress = (event: MouseEvent): void => {
		const path = event.composedPath();
		if (this._editor && path.includes(this._editor)) return;
		// A tap on the frame focuses the text on its click.
		if (this._frameTouched || path.some((node) => node instanceof Element && node.matches(PRESS_KEEPS_FOCUS_SELECTOR))) event.preventDefault();
	};


	// # Frame

	/** Whether an event lands on the frame around the text, on the room around the
	 *  controls, or on the error and the count under it. */
	private _isOnFrame(event: Event): boolean {
		const target = event.composedPath()[0];
		if (!(target instanceof HTMLElement)) return false;
		return target.matches(FRAME_SELECTOR)
			// Not the scrollbar of the attachments.
			|| (target.matches('.message-composer__attachments') && (event as MouseEvent).offsetY < target.clientHeight)
			|| target.closest('.message-composer__error-text, .message-composer__counter') !== null
			|| this._isBesideToolbarControls(event);
	}

	/** Whether a press lands in the formatting toolbar, but on no control in it. */
	private _isBesideToolbarControls(event: Event): boolean {
		const path = event.composedPath();
		const at = this._formattingToolbar ? path.indexOf(this._formattingToolbar) : -1;
		return at >= 0 && !path.slice(0, at).some((node) => node instanceof Element && (node.matches(CONTROL_SELECTOR) || node.shadowRoot?.delegatesFocus));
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


	// # Text

	/** Set while a value comes from typing, so updated() can tell it from one the app set. */
	private _valueFromInput = false;

	/** Takes what the user typed, in the textarea or the editor. */
	private _takeTyped(value: string): void {
		// Only a change reaches updated(), which clears the flag again.
		this._valueFromInput = value !== this.value;
		this._followsCaret = true;
		this.value = value;
		this._count.schedule();
	}

	/** The value of the editor the composer saw last, so an update of the
	 *  editor for something else does not undo a value the app set here. */
	private _editorValueSeen = '';

	/** Takes a value the app set on the editor, which fires no event, after
	 *  the editor has updated. */
	private _editorValue: ReactiveController = {
		hostUpdated: () => {
			// The editor is drawn anew when it moves: the form points at the new one.
			this.commitValidity();
			if (!this._editor || this._editor.value === this._editorValueSeen) return;
			this._editorValueSeen = this._editor.value;
			if (this._editor.value === this.value) return;
			this.value = this._editor.value;
			// A draft put back goes on after its text, as with a value set on the
			// composer, once the editor drew it: a controller hears of the update
			// before the editor's own `updated()`. Someone in the text keeps the
			// caret where the editor puts it.
			const editor = this._editor;
			if (editor.matches(':focus-within')) return;
			void editor.updateComplete.then(() => editor._moveCaretToEnd());
		},
	};

	/** Where the caret was when the text lost the focus. A text the app sets
	 *  forgets it. */
	private _caret: [number, number] | null = null;

	/** @internal When the textarea was last pressed. */
	_pressedAt = -Infinity;

	/** @internal A press that turns into a scroll gives no focus. */
	_handleTextPressCancel = (): void => {
		this._pressedAt = -Infinity;
	};

	/** @internal */
	_handleTextPress = (event: PointerEvent): void => {
		// Only a press that gives it the focus: one in a field that has it moves
		// the caret itself.
		if (this.shadowRoot?.activeElement !== event.currentTarget) this._pressedAt = performance.now();
	};

	/** @internal Safari puts the caret at the start when the text gets the focus
	 *  in any way, Tab and `focus()` too. It goes back where it was, or after the
	 *  text: you go on writing. A press in the text puts it where it lands. */
	_handleTextFocus = (event: FocusEvent): void => {
		const textarea = event.target as HTMLTextAreaElement;
		// A press puts the caret where it lands, also at the start. On a phone the
		// focus comes after the finger lifts.
		const pressed = performance.now() - this._pressedAt < PRESS_FOCUS_MS;
		this._pressedAt = -Infinity;
		if (pressed) return;
		// The browser sets the caret after this event. Before the next paint, so it
		// never shows at the start.
		requestAnimationFrame(() => {
			if (textarea.selectionEnd || !textarea.value) return;
			const [start, end] = this._caret ?? [textarea.value.length, textarea.value.length];
			textarea.setSelectionRange(start, end);
		});
	};

	/** @internal Formatted text, from a page, a mail or a document, comes in as
	 *  Markdown, which reads as plain text: a list stays a list, and a link
	 *  keeps its address. Text without formatting comes in as it is. */
	_handleTextPaste = (event: ClipboardEvent): void => {
		// Taken as files already: an image copied from a page brings its <img> along.
		if (event.defaultPrevented) return;
		const html = event.clipboardData?.getData('text/html');
		const textarea = event.target as HTMLTextAreaElement;
		// The field shows its text as it is: a backslash would stay in sight.
		const markdown = html ? clipboardMarkdown(html, { nameImage: this._imageTaker.name, plain: true }) : null;
		if (!markdown) {
			this._imageTaker.done(false);
			return;
		}
		event.preventDefault();
		const { value, selectionStart: from, selectionEnd: to } = textarea;
		// A block starts and ends on a line of its own.
		const block = /^(?:[-*+] |\d{1,9}[.)] |> |#{1,6} |```|~~~|\|)/.test(markdown);
		const before = block && from > 0 && value[from - 1] !== '\n' ? '\n' : '';
		const after = block && to < value.length && value[to] !== '\n' ? '\n' : '';
		const text = `${before}${markdown}${after}`;
		// Through the browser, so undo takes it back in one step.
		textarea.focus();
		if (!document.execCommand('insertText', false, text)) {
			textarea.setRangeText(text, from, to, 'end');
			textarea.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: text }));
		}
		this._imageTaker.done(true);
	};

	/** @internal */
	_handleTextBlur = (event: FocusEvent): void => {
		const { selectionStart, selectionEnd } = event.target as HTMLTextAreaElement;
		this._caret = [selectionStart, selectionEnd];
	};

	/** @internal */
	_handleInput = (event: Event): void => {
		event.stopPropagation();
		this._takeTyped((event.target as HTMLTextAreaElement).value);
		this.emitFormEvent('input', { value: this.value });
	};

	/** @internal The key of `send-key` sends, Shift+Enter is a new line; on a touch screen Enter is a new line. */
	_handleKeydown = (event: KeyboardEvent): void => {
		if (!sendsOnEnter(event, this.sendKey)) return;
		event.preventDefault();
		// Held down, it sends no more than once, and nothing after a press that
		// brought the focus here, such as on the stop button.
		if (!event.repeat) this._send();
	};


	// # Attachments

	/** @internal Whether `attachments` holds an nldd-attachment, which can go without text. */
	@state()
	_hasAttachments = false;

	/** Watches for attachments that come and go, also inside an element of the app. */
	private _attachmentsObserver: MutationObserver | null = null;

	/** What stands in `attachments`, each a list item while it does. */
	private _attachmentItems: Element[] = [];

	/** An attachment a keyboard user dismissed, and what stood around it. */
	private _dismissed: { attachment: Element; neighbors: HTMLElement[] } | null = null;

	/** The attachments the last sync saw, to tell which came and which went. */
	private _knownAttachments: HTMLElement[] = [];

	/** How many files the user added that have no attachment yet: only those
	 *  are announced as they come, and not a draft the app puts back. */
	private _filesToCome = 0;

	/** Forgets the files the app did not show in time. */
	private _filesWait?: ReturnType<typeof setTimeout>;

	/** Attachments the user dismissed, announced once the app removes them, and
	 *  not the ones the app clears after sending. */
	private _dismissedAttachments = new WeakSet<Element>();

	/** @internal */
	_handleFilesPicked = (event: Event): void => {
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

	private _attach(files: File[], alts: string[] = files.map(() => '')): void {
		if (!files.length) return;
		this._filesToCome += files.length;
		clearTimeout(this._filesWait);
		this._filesWait = setTimeout(() => { this._filesToCome = 0; }, FILES_WAIT_MS);
		this.dispatchEvent(new CustomEvent<MessageComposerAttachDetail>('attach', { detail: { files, alts }, bubbles: true, composed: true }));
		// What goes with the files can be typed at once. On a touch screen that
		// would open the keyboard over them. A field elsewhere keeps the focus.
		if (shortcutsAvailable() && !isTouchMode() && (focusIsNowhere() || this._hasFocus())) this.focus();
	}

	/** The attachments of the message, in the slot itself or in a plain element
	 *  there: not in the shadow root of one. */
	private get _attachments(): HTMLElement[] {
		return slottedAttachments(this);
	}

	private _watchAttachments(): void {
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

	/** Tells a screen reader which attachments the user added or removed: one
	 *  added by a drop or a paste shows nowhere near the focus, and one removed
	 *  leaves no trace. */
	private _announceAttachments(attachments: HTMLElement[]): void {
		const before = this._knownAttachments;
		this._knownAttachments = attachments;
		// One that is refused says why. Its own live region arrives with that text
		// already in it, and a screen reader skips that.
		const addedText = (attachment: Element): string => {
			const { invalid, _shownError } = attachment as Partial<NLDDAttachment>;
			if (invalid) return `${attachmentName(attachment)}: ${_shownError}`;
			return this._t('components.message-composer.attachment-added-text', { name: attachmentName(attachment) });
		};
		// An app can render those that were there anew: per name, only those
		// past the number there were are new, as a second pasted `image.png`.
		const count = (list: Element[], text: string): number => list.filter((attachment) => attachmentName(attachment) === text).length;
		const added = attachments
			.filter((attachment, index) => !before.includes(attachment) && count(attachments.slice(0, index + 1), attachmentName(attachment)) > count(before, attachmentName(attachment)))
			.slice(0, this._filesToCome);
		this._filesToCome -= added.length;
		const removed = before.filter((attachment) => !attachment.isConnected && this._dismissedAttachments.has(attachment));
		const named = [...added, ...removed].filter(attachmentName);
		if (!named.length) return;
		const say = (): void => this._live.add(named
			.map((attachment) => (added.includes(attachment) ? addedText(attachment) : this._t('components.message-composer.attachment-removed-text', { name: attachmentName(attachment) })))
			.join(', '));
		// Its module can load after this one, such as with the autoloader. Until
		// then it does not say whether it is refused.
		void customElements.whenDefined('nldd-attachment').then(say);
	}

	/** The app removes the attachment, now or later, and focus goes with it. Only
	 *  for a keyboard: after a tap, focus in the field would open the keyboard. */
	private _handleAttachmentDismiss = (event: Event): void => {
		const focused = deepActiveElement();
		const byKeyboard = Boolean(focused?.matches(':focus-visible'));
		const attachments = this._attachments;
		const index = attachments.indexOf(event.target as HTMLElement);
		if (index < 0) return;
		this._dismissedAttachments.add(attachments[index]);
		this._dismissed = byKeyboard
			? { attachment: attachments[index], neighbors: [...attachments.slice(index + 1), ...attachments.slice(0, index).reverse()] }
			: null;
	};

	private _focusAfterDismiss(): void {
		if (!this._dismissed || this._dismissed.attachment.isConnected) return;
		const { neighbors } = this._dismissed;
		this._dismissed = null;
		// Focus that the app or the user put somewhere else in the meantime stays there.
		if (!focusIsNowhere()) return;
		// One without a button or a link, such as while it uploads, takes no focus,
		// unless its name is cut short.
		if (!neighbors.some((neighbor) => neighbor.isConnected && focusFirstWithin(neighbor))) this.focus();
		ignoreHeldKey();
	}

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


	// # Dropping and pasting files

	/** @internal Whether a file is dragged over what takes it. */
	@state()
	_dropping = false;

	/** @internal What takes a dropped file: the messenger around it, or itself. */
	_dropZone: HTMLElement | null = null;

	/** Takes files dropped on the conversation, while `attachable`. */
	private _watchDrops(): void {
		this._unwatchDrops();
		if (!this.attachable || !this.isConnected) return;
		// The nldd-messenger it is in, also from the shadow root of an element of the app.
		this._dropZone = (closestAcross(this, 'nldd-messenger') as HTMLElement | null) ?? this;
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
		if (!this.attachable || this.disabled || !data) return;
		// Text copied from an app such as Word brings a picture of itself along.
		if (data.types.includes('text/html') && data.types.includes('text/plain')) return;
		const files = looseFiles(data);
		if (!files.length) return;
		event.preventDefault();
		this._attach(files);
	};


	// # Pasted images

	/** Images that came with pasted text, to attach once the paste is in. */
	private _pastedImages: { file: File; alt: string }[] = [];

	/** The names given to pasted images until the message goes or the draft
	 *  is empty again: the app can show an attachment only after an upload, and
	 *  the text names them. */
	private _imageNames = new Set<string>();

	/** An empty draft, with no text and no files, names no image any more. */
	private _forgetImageNames(): void {
		if (!this.value.trim() && !this._attachments.length) this._imageNames.clear();
	}

	/** Takes an image that is only in the clipboard, which came with pasted
	 *  text, as a file to attach once the paste is in, named for what it is,
	 *  with the extension of its type: `afbeelding.png`, and then
	 *  `afbeelding-2.png`, with a number no attachment has yet, nor an image
	 *  pasted before for this message. The text gets its name in its place, and
	 *  the alt text goes along with `attach`. */
	private _imageTaker: ImageTaker = {
		name: (src, alt) => {
			if (!this.attachable || this.disabled) return null;
			const type = /^data:([^;,]*)/i.exec(src)?.[1].toLowerCase() ?? '';
			const extension = IMAGE_EXTENSIONS[type] ?? type.split('/')[1]?.replace(/\+.*/, '') ?? 'png';
			const base = this._t('components.message-composer.pasted-image-file-name');
			const taken = new Set([
				...this._attachments.map(attachmentName),
				...this._pastedImages.map(({ file }) => file.name),
				...this._imageNames,
			]);
			let name = `${base}.${extension}`;
			for (let number = 2; taken.has(name); number++) name = `${base}-${number}.${extension}`;
			const file = fileFromDataUrl(src, name);
			if (!file) return null;
			this._pastedImages.push({ file, alt });
			return name;
		},
		done: (pasted) => {
			const images = this._pastedImages;
			this._pastedImages = [];
			if (!pasted) return;
			for (const { file } of images) this._imageNames.add(file.name);
			this._attach(images.map(({ file }) => file), images.map(({ alt }) => alt));
		},
	};


	// # Measuring

	/** @internal Whether the text needs more than the line between the controls. */
	@state()
	_wraps = false;

	/** @internal The text would scroll beside the send button: it stands above
	 *  it, until it fits there again. */
	@state()
	_scrolled = false;

	/** @internal Whether the text has room beside the controls for lines that
	 *  read well. */
	@state()
	_roomy = false;

	/** @internal With only the send button, or with enough room, the text stays
	 *  beside the controls until it would scroll there, so the scrollbar stands
	 *  at the edge. In a narrow field with other controls it goes above them at
	 *  its second line. An editor with a toolbar keeps its row of controls. */
	get _stacksOnScroll(): boolean {
		if (!this._hasStart && !this.attachable && !this._hasEnd) return true;
		return this._roomy && !(this._editor && this._hasToolbar);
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

	/** Follows what decides whether the text fits on one line: the room, the
	 *  controls beside it, and the text itself, which a font that loads changes.
	 *  And the height the text gets, which a keyboard that opens changes. */
	private _watchSize(): void {
		for (const part of ['total-room-measure', 'enough-room-measure', 'single-line-text-measure', 'start', 'end', 'attachments', 'input-area']) sizeObserver.observe(this.shadowRoot!.querySelector(`.message-composer__${part}`)!, this);
	}

	/** @internal Whether the text does not fit on the line between the controls.
	 *  Always measured for that line, also while the text stands above them, so
	 *  the answer does not depend on where the text is now. */
	_textWraps(): boolean {
		if (this._editor || !this.value) return false;
		if (!this._mightFitOneLine) return true;
		return this._widthOf('total-room-measure') > 0 && this._widthOf('single-line-text-measure') > this._roomBeside();
	}

	/** @internal Whether the text can be on one line at all. Only then a copy
	 *  of it measures that, as each key would lay out the copy too. */
	get _mightFitOneLine(): boolean {
		return !this.value.includes('\n') && this.value.length <= ONE_LINE_MAX_LENGTH;
	}

	/** @internal Whether the text can show whole beside the controls: not with
	 *  more lines than the field shows. Only then a copy of it measures that. */
	get _mightFitBeside(): boolean {
		return !hasMoreLinesThan(this.value, MAX_ROWS);
	}

	/** @internal Whether the textarea has more text than it shows. */
	_textScrolls(): boolean {
		return overflowsBlock(this._textarea);
	}

	private get _besideControlsTextMeasure(): HTMLElement {
		return this.shadowRoot!.querySelector<HTMLElement>('.message-composer__beside-controls-text-measure')!;
	}

	/** @internal The width the text has beside the controls. */
	_roomBeside(): number {
		return this._widthOf('total-room-measure') - this._widthOf('start') - this._widthOf('end');
	}

	/** @internal Whether that width is enough for lines that read well. The same
	 *  answer above the controls and beside them. */
	_hasRoomBeside(): boolean {
		const enough = this._widthOf('enough-room-measure');
		return enough > 0 && this._roomBeside() >= enough;
	}

	/** The width of the part of the composer with the class `message-composer__${part}`. */
	private _widthOf(part: string): number {
		return this.shadowRoot!.querySelector(`.message-composer__${part}`)!.getBoundingClientRect().width;
	}

	/** @internal The width of the text beside the controls: on the copy of the
	 *  text, or on the editor itself, until null takes it off again. */
	_setBesideWidth(width: number | null, editor = false): void {
		const target = editor ? this.shadowRoot!.querySelector<HTMLElement>('.message-composer__input-area')! : this._besideControlsTextMeasure;
		target.style.width = width === null ? '' : `${width}px`;
		// Measured with the padding it has beside the controls.
		if (editor) target.classList.toggle('is-measured-beside', width !== null);
	}

	/** @internal Whether the text, beside the controls, would show whole. Only
	 *  without an editor, so with the textarea. */
	_textFitsBeside(): boolean {
		// The copy comes with the update after the room for it.
		if (!this._mightFitBeside || !this._besideControlsTextMeasure.textContent) return false;
		return this._besideControlsTextMeasure.getBoundingClientRect().height <= parseFloat(getComputedStyle(this._textarea!).maxHeight) + 1;
	}

	/** @internal Set by a change the user made in the text, until the layout
	 *  holds and the caret is in view. */
	_followsCaret = false;

	/** @internal To the end, past the last line, where the fade does not fall over
	 *  it: a long text is pasted there. The editor knows where its caret is. */
	_scrollToCaret(): void {
		this._followsCaret = false;
		if (this._editor) {
			if (this._editorTextFocused) this._editor._revealCaret();
			return;
		}
		const textarea = this._textarea;
		if (textarea && textarea.selectionEnd === textarea.value.length) textarea.scrollTop = textarea.scrollHeight;
	}

	/** @internal Both scroll, and both can have less in them than before. */
	_releaseFades(): void {
		for (const scroller of this.shadowRoot!.querySelectorAll<HTMLElement>('.message-composer__attachments, .message-composer__input')) releaseScrollFade(scroller);
	}


	// # Send

	/** @internal Whether there is something to send, so the send button shows. */
	get _canSend(): boolean {
		return this._sendableText.trim() !== '' || this._hasAttachments;
	}

	/** The text as it would be sent: Bold pressed on with nothing typed in it is
	 *  no text yet. */
	private get _sendableText(): string {
		return this._editor && this._editor.value === this.value ? this._editor._sendable() : this.value;
	}

	/** @internal The stop button takes the place of the send button: while
	 *  `waiting`, with nothing to send. */
	get _showsStop(): boolean {
		return this.waiting && !this._canSend;
	}

	/** A send the app cancelled, and where the focus was as it went. */
	private _cancelledSend: { active: Element | null; at: number } | null = null;

	/** Says `text` at once: the count waiting to be read gives way to it. */
	private _sayNow(text: string): void {
		this._count.cancel();
		this._live.say(text);
	}

	/** As when it was before the press, the focus goes to the text and a screen
	 *  reader hears why. Focus the app moved elsewhere, also onto something in
	 *  the composer, stays there. Later, focus the user moved stays too, and a
	 *  screen reader hears it only in the composer. Whether there was an answer
	 *  to give. */
	private _answerCancelledSend(later = false): boolean {
		const cancelled = this._cancelledSend;
		if (!cancelled || !this.invalid) return false;
		this._cancelledSend = null;
		if (performance.now() - cancelled.at > CANCEL_ANSWER_MS) return false;
		const after = deepActiveElement();
		if (after === cancelled.active || (!later && focusIsNowhere()) || this._isInText(after)) this.focus();
		if (this.errorText && (!later || this._hasFocus())) this._sayNow(this.errorText);
		return true;
	}

	/** Whether the stop button showed at the last update. */
	private _showedStopBefore = false;

	/** When the stop button came, where the send button was just clicked: the
	 *  second click of a double click does not stop the answer. */
	private _stopCameAt = -Infinity;

	/** @internal */
	_handleSendClick = (): void => {
		this._send();
	};

	/** @internal */
	_handleStopClick = (event: MouseEvent): void => {
		// A click of a mouse or a finger, which a keyboard and a screen reader
		// make with a detail of 0: they stop at once.
		if (event.detail > 0 && performance.now() - this._stopCameAt < STOP_AFTER_MS) return;
		// Held down, Enter would stop again and again.
		ignoreHeldKey();
		this.dispatchEvent(new CustomEvent('stop', { bubbles: true, composed: true }));
	};

	private _send(): void {
		this._cancelledSend = null;
		// The editor may hold text it has not passed on yet, before its next update.
		if (this._editor && this._editor.value !== this.value) this.value = this._editor.value;
		if (!this._canSend) {
			this.focus();
			return;
		}
		// The button stays: a disabled one would not say why.
		if (this._showsInvalid) {
			this.focus();
			const reason = this._count.tooLong ? this._tooLongText : this.errorText;
			if (reason) this._sayNow(reason);
			return;
		}
		// A form that would refuse to submit, such as for an empty field before this
		// one, says so itself; the text stays here. The form reads the text as it is
		// now, also one set just before.
		this.commitFormValue();
		if (this.form && !this.form.noValidate && !this.form.reportValidity()) return;
		// Tidied only now, on its way out: a press that sends nothing leaves the
		// text as it is.
		const tidied = this._embedded.settle();
		if (tidied !== null && tidied !== this.value) this.value = tidied;
		// Only spaces next to a file is no text.
		const value = this.value.trim() ? this.value : '';
		// Read before the event: a listener that empties the field itself still
		// leaves a binding with the text it heard last.
		const emptied = this.value !== '';
		const send = new CustomEvent<MessageComposerSendDetail>('send', {
			detail: { value },
			bubbles: true,
			composed: true,
			cancelable: true,
		});
		// On a touch screen the keyboard stays as it was: open only with the text.
		const active = deepActiveElement();
		const refocus = !isTouchMode() || this._isInText(active);
		if (!this.dispatchEvent(send)) {
			// The app found it wrong. A framework sets `invalid` after the event,
			// so the answer waits for it a moment.
			this._cancelledSend = { active, at: performance.now() };
			this._answerCancelledSend();
			return;
		}
		// What the user took out and the app left goes with the message now.
		this._filesToCome = 0;
		this._dismissedAttachments = new WeakSet();
		this._dismissed = null;
		this._imageNames.clear();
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
		// A binding such as `v-model` in Vue holds the text it heard last, and
		// would put the message that went back in the field.
		if (emptied) this.emitFormEvent('input', { value: '' });
		if (refocus) this.focus();
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-composer': NLDDMessageComposer;
	}
}
