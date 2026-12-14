/**
 * Nederlandse Digitale Dienst Message Component (Lit + TypeScript)
 *
 * One message in a conversation: who wrote it, when, and what. Put the text
 * in it as an nldd-rich-text with `spacing="tight"`, also when it is one line:
 * what someone writes can have line breaks, a link or a list, and an nldd-text
 * with `text` draws it all as one line. An nldd-text is for a line of the app
 * itself, such as "Dit bericht is verwijderd".
 *
 * Two variants. `bubble` (the default) puts the text on a surface of its own,
 * as in the messaging apps: a message from someone else on the start side,
 * one you sent (`outgoing`) on the end side in the accent tint, without an
 * avatar. `plain` puts every message on the start side without a surface,
 * under a line with the name and the time, as in Slack and Mattermost, and
 * for the answer of an assistant. An nldd-message-list sets one for all its
 * messages, and a message with a `variant` of its own wins from it: the
 * question you ask an assistant as a bubble, its answer plain. A bubble is no
 * wider than a line reads well, and leaves some room free on the other side,
 * so you see whose it is: more for a message with `actions`, which stand there.
 * It is as wide as its text, so an nldd-rich-text straight in it gets
 * `width="fit-content"`, unless you set a `width`.
 *
 * In an nldd-message-list a message that follows one of the same author is
 * `continued`: the list sets it, and the avatar and the line with the name
 * and the time step aside, though a screen reader still hears them.
 *
 * `busy` is for an answer that is still coming in, or a person who is typing.
 * The message says so to assistive software, which then waits for the text, and
 * shows three dots, under the text once there is some, so a pause does not read
 * as the end. Actions are hidden until it is done. `ai`
 * labels a message an AI wrote, so nobody has to guess whether a person
 * answered.
 *
 * What you can do with a message goes in `actions`, beside a bubble or in the
 * top corner of a `plain` message: one or two buttons, and a button with a menu
 * for the rest when there is more. They show while the pointer is over the
 * message or focus is in it, while the menu or popover of one is open, and on a
 * touch screen after a tap on the message, until a tap on it again or beside
 * it. A screen reader finds them at any time. Their room is kept, so nothing
 * shifts. A `plain` message lights up with them, as a row of an nldd-list does,
 * so you see which message they are for.
 *
 * Copying is built in, as the last of the actions: no need to make a button for
 * it. It copies the text, without the author and the time. Formatted text goes
 * along twice, with its formatting for an app like Word and as Markdown for a
 * plain field. The button says whether it worked, as that of nldd-code-viewer
 * does. Set `no-copy` where copying makes no sense, such as on a message that was
 * deleted. There is no button where there is no text, and none where the browser
 * does not allow it: without https, and in an iframe of another site without
 * `allow="clipboard-write"`.
 *
 * Files and images that came with the message go in `attachments`, above the
 * text, each an nldd-attachment with `href` to open it. Several stand side by
 * side and wrap. One image on its own can have `size="lg"`. The text can be left
 * out: there is then no button to copy either.
 *
 * What belongs under the message and stays in view goes in `footer`: the
 * reactions, the sources of an answer, or the few buttons an answer of an
 * assistant has. Both work the same in each variant.
 *
 * @element nldd-message
 * @keywords chat, bericht, chatbericht, bubble, ballon, conversation, gesprek, typing, typt
 * @related nldd-messenger, nldd-message-list, nldd-message-composer, nldd-attachment
 *
 * @attr {'bubble'|'plain'} variant - `bubble`: the text on a surface of its own, on the end side when `outgoing`. `plain`: on the start side without a surface, under the name and the time. Unset it follows the `variant` of the nldd-message-list around it, and is a bubble outside one.
 * @attr {boolean} outgoing - A message the user sent. As a `bubble` it goes on the end side in the accent tint, without an avatar.
 * @attr {string} author - Who wrote the message. Shown above it, and the start of what a screen reader hears for it.
 * @attr {string} datetime - When the message was sent, as an ISO date and time (`2026-12-10T14:32`). Shown as the time in the language of the page.
 * @attr {boolean} ai - The message was written by an AI. Shows a label beside the author.
 * @attr {boolean} no-copy - Leaves out the button that copies the text of the message.
 * @attr {boolean} busy - The text is still coming in. Assistive software waits for it, and three dots show under what there is. Actions stay hidden.
 * @attr {boolean} continued - Follows a message of the same author. Set by nldd-message-list: the avatar and the line with the name and the time step aside.
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - The text of the message: an nldd-rich-text with `spacing="tight"`, or an nldd-text for a fixed line of the app itself
 * @slot avatar - An nldd-avatar of the author, beside the message. Leave its `size` off: the message makes it 32px, and 24px at the `sm` breakpoint. Not shown for an `outgoing` bubble.
 * @slot attachments - The files and images of the message, above its text: one or more nldd-attachments
 * @slot actions - What else you can do with the message than copy it, beside it: one or two nldd-icon-buttons with `size="sm"`, with an nldd-menu behind `icon="more"` for the rest when there is more. Shown on hover and focus, while the menu or popover of one is open, and after a tap on the message on a touch screen. Hidden while `busy`.
 * @slot footer - What stands under the message and is always in view, such as the reactions, the sources of an answer, or buttons to rate it. Each element gets a row of its own; put buttons that stand side by side in an nldd-container. At the end side under an `outgoing` bubble
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { langOf } from '../../../utilities/carried-context.js';
import { copyToClipboard, isClipboardAvailable } from '../../../utilities/clipboard.js';
import { CopyButtonController } from '../../../utilities/copy-button-controller.js';
import { hasSlotContent, holdsContent, slottedNodes } from '../../../utilities/slot-content.js';
import { hasMarkup, toMarkdown } from '../../../utilities/html-to-markdown.js';
import { toPlainHtml } from '../../../utilities/plain-html.js';
import { nlddMessageTranslations } from './message.i18n.js';
import { messageStyles } from './message.styles.js';
import { messageTemplate } from './message.template.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/tooltip/tooltip.js';

export type MessageVariant = 'bubble' | 'plain';

/** What a tap in the message is for itself, and not to show the actions. */
const CONTROL = 'a[href], button, input, select, textarea, summary, label, audio, video, [role="button"], [slot="actions"]';

/** The text of a node in the flat tree: into shadow roots, through their slots. */
function readText(node: Node): string {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
	if (!(node instanceof Element) || ['STYLE', 'SCRIPT', 'TEMPLATE'].includes(node.tagName)) return '';
	if (node.getAttribute('aria-hidden') === 'true' || (node.hasAttribute('slot') && node.parentElement?.localName === 'nldd-message')) return '';
	if (node instanceof HTMLSlotElement) {
		const assigned = node.assignedNodes({ flatten: true });
		return (assigned.length ? assigned : [...node.childNodes]).map(readText).join(' ');
	}
	const children = node.shadowRoot ? [...node.shadowRoot.childNodes] : [...node.childNodes];
	return children.map(readText).join(' ');
}

@customElement('nldd-message')
export class NLDDMessage extends withTranslations(LitElement, nlddMessageTranslations) {

	static override styles = messageStyles;


	@property({ type: String, reflect: true })
	variant?: MessageVariant;

	@property({ type: Boolean, reflect: true })
	outgoing = false;

	@property({ type: String, reflect: true })
	author = '';

	@property({ type: String, reflect: true })
	datetime = '';

	@property({ type: Boolean, reflect: true })
	ai = false;

	@property({ type: Boolean, reflect: true, attribute: 'no-copy' })
	noCopy = false;

	@property({ type: Boolean, reflect: true })
	busy = false;

	@property({ type: Boolean, reflect: true })
	continued = false;

	/** @internal The `variant` of the nldd-message-list around it, which sets this. */
	@state()
	_listVariant?: MessageVariant;

	/** @internal Set by an nldd-message-list with `hide-authors`. */
	@state()
	_hidesAuthor = false;

	/** @internal Whether an avatar is slotted. */
	@state()
	_hasAvatar = false;

	/** @internal Whether actions are slotted. */
	@state()
	_hasActions = false;

	/** @internal Whether a menu or popover of an action is open, so the action
	 *  stays in view while the pointer and the focus are in there. */
	@state()
	_actionsOpen = false;

	/** @internal Whether a tap on a touch screen brought the actions in view. */
	@state()
	_tapped = false;

	/** @internal Whether a footer is slotted. */
	@state()
	_hasFooter = false;

	/** @internal Whether attachments are slotted. */
	@state()
	_hasAttachments = false;

	/** @internal Whether there is anything in the message but attachments. */
	@state()
	_hasText = false;

	/** @internal The button that copies the text. */
	_copy = new CopyButtonController(this, {
		write: () => this._write(),
		texts: () => ({
			action: this._t('components.message.copy-action'),
			label: this._copyLabel,
			success: this._t('components.message.copy-success-text'),
			failure: this._t('components.message.copy-failure-text'),
		}),
		appearance: 'neutral-transparent',
	});

	/** The rich texts whose `width` this message has set. */
	private _fitted = new WeakSet<Element>();
	private _actionsObserver?: MutationObserver;
	/** The pointer of the last press: only a finger or a pen taps. */
	private _pointerType = '';

	constructor() {
		super();
		this.addEventListener('pointerdown', this._handlePointerDown);
		this.addEventListener('click', this._handleClick);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Before the first slotchange, so the button to copy does not come in later.
		if (!this.hasUpdated) this._hasText = holdsContent(slottedNodes(this));
		// Moved in the DOM: the slotchange does not come again.
		if (this._hasActions) this._watchActions();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._actionsObserver?.disconnect();
		this._actionsObserver = undefined;
		this._setTapped(false);
		// What the list said; the one it lands in next says it again.
		this._listVariant = undefined;
		this._hidesAuthor = false;
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('variant') || changed.has('_listVariant')) this._fitRichText();
	}

	/** @internal A bubble is as wide as its text, and a rich text fills what it is in. */
	_fitRichText = (): void => {
		const fits = this._shownVariant === 'bubble';
		for (const child of this.children) {
			if (child.localName !== 'nldd-rich-text' || child.hasAttribute('slot')) continue;
			if (fits && !child.hasAttribute('width')) {
				child.setAttribute('width', 'fit-content');
				this._fitted.add(child);
			} else if (!fits && this._fitted.delete(child)) child.removeAttribute('width');
		}
	};

	/** @internal Whether there is a button to copy: not without text, and not where a browser refuses. */
	get _canCopy(): boolean {
		return !this.noCopy && this._hasText && isClipboardAvailable();
	}

	/** Says whose message it is, since every message has this button. */
	private get _copyLabel(): string {
		if (this.outgoing) return this._t('components.message.copy-own-message-label');
		if (!this.author) return this._t('components.message.copy-message-label');
		return this._t('components.message.copy-message-of-label', { author: this.author });
	}

	private get _content(): Node[] {
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
		return slot ? slot.assignedNodes({ flatten: true }) : [...this.childNodes];
	}

	private _write(): Promise<void> {
		const content = toPlainHtml(this._content);
		if (!hasMarkup(content)) return copyToClipboard(toMarkdown(content));
		const box = document.createElement('div');
		box.append(content.cloneNode(true));
		return copyToClipboard(toMarkdown(content), box.innerHTML);
	}

	/** An action can sit in a tooltip or a container, so it looks at any depth. */
	private _watchActions(): void {
		const selector = ':scope > [slot="actions"][expanded], :scope > [slot="actions"] [expanded]';
		const read = () => { this._actionsOpen = this.querySelector(selector) !== null; };
		this._actionsObserver ??= new MutationObserver(read);
		this._actionsObserver.observe(this, { subtree: true, attributeFilter: ['expanded'] });
		read();
	}

	private _handlePointerDown = (event: PointerEvent): void => {
		this._pointerType = event.pointerType;
	};

	/** For a finger: with a keyboard, focus on an action shows them. */
	private _handleClick = (event: Event): void => {
		if (!['touch', 'pen'].includes(this._pointerType) || !(this._hasActions || this._canCopy)) return;
		const path = event.composedPath();
		const inside = path.slice(0, path.indexOf(this));
		if (inside.some((node) => node instanceof Element && node.matches(CONTROL))) return;
		this._setTapped(!this._tapped);
	};

	/** On pointerup and not on pointerdown: a finger that scrolls taps nothing. */
	private _handleTapElsewhere = (event: PointerEvent): void => {
		if (!event.composedPath().includes(this)) this._setTapped(false);
	};

	private _setTapped(tapped: boolean): void {
		this._tapped = tapped;
		if (tapped) document.addEventListener('pointerup', this._handleTapElsewhere, true);
		else document.removeEventListener('pointerup', this._handleTapElsewhere, true);
	}

	/** @internal The variant it shows: its own, or else that of the list. */
	get _shownVariant(): MessageVariant {
		return this.variant || this._listVariant || 'bubble';
	}

	/** @internal The time of `datetime`, as the language of the page writes it. */
	get _time(): string {
		if (!this.datetime) return '';
		const date = new Date(this.datetime);
		if (Number.isNaN(date.getTime())) return '';
		return new Intl.DateTimeFormat(langOf(this) ?? 'nl-NL', { hour: '2-digit', minute: '2-digit' }).format(date);
	}

	/**
	 * @internal The text of the message as it reads, through the shadow roots
	 * of the elements in it: an nldd-text with `text` keeps its words there.
	 */
	get _spokenText(): string {
		const attachments = [...this.querySelectorAll(':scope > nldd-attachment[slot="attachments"], :scope > [slot="attachments"] nldd-attachment')]
			.map((attachment) => attachment.getAttribute('alt') || attachment.getAttribute('text') || '');
		return [...attachments.filter(Boolean).map((name) => `${name}.`), ...this._content.map(readText)].join(' ').replace(/\s+/g, ' ').trim();
	}

	/** @internal */
	_handleSlotChange = (event: Event): void => {
		this._hasText = hasSlotContent(event.target as HTMLSlotElement);
		this._fitRichText();
	};

	/** @internal */
	_handleNamedSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		const filled = slot.assignedElements().length > 0;
		if (slot.name === 'avatar') this._hasAvatar = filled;
		else if (slot.name === 'actions') {
			this._hasActions = filled;
			if (filled) this._watchActions();
		}
		else if (slot.name === 'footer') this._hasFooter = filled;
		else if (slot.name === 'attachments') this._hasAttachments = filled;
	};

	override render() {
		return messageTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message': NLDDMessage;
	}
}
