/**
 * Nederlandse Digitale Dienst Message Component (Lit + TypeScript)
 *
 * One message in a conversation: who wrote it, when, and what. Put the text
 * in it as an nldd-text, or as an nldd-rich-text for formatted text such as
 * the answer of an assistant.
 *
 * Two variants. `bubble` (the default) puts the text on a surface of its own,
 * as in the messaging apps: a message from someone else on the start side,
 * one you sent (`outgoing`) on the end side in the accent tint, without an
 * avatar. `plain` puts every message on the start side without a surface,
 * under a line with the name and the time, as in Slack and Mattermost, and
 * for the answer of an assistant. Both can stand in one conversation: the
 * question you ask an assistant as a bubble, its answer plain.
 *
 * In an nldd-message-list a message that follows one of the same author is
 * `continued`: the list sets it, and the avatar and the line with the name
 * and the time step aside, though a screen reader still hears them.
 *
 * `busy` is for an answer that is still coming in. The message says so to
 * assistive software, which then waits for the text, and shows three dots as
 * long as it has no text yet. Actions are hidden until it is done. `ai`
 * labels a message an AI wrote, so nobody has to guess whether a person
 * answered.
 *
 * What you can do with a message (copy it, answer it, rate it) goes in
 * `actions`. They show while the pointer is over the message or focus is in
 * it, and always on a touch screen. What hangs under it, such as the sources
 * of an answer or the reactions, goes in `footer`.
 *
 * @element nldd-message
 * @keywords chat, bericht, chatbericht, bubble, ballon, conversation, gesprek
 * @related nldd-message-list, nldd-message-composer
 *
 * @attr {'bubble'|'plain'} variant - `bubble` (the default): the text on a surface of its own, on the end side when `outgoing`. `plain`: on the start side without a surface, under the name and the time.
 * @attr {boolean} outgoing - A message the user sent. As a `bubble` it goes on the end side in the accent tint, without an avatar.
 * @attr {string} author - Who wrote the message. Shown above it, and the start of what a screen reader hears for it.
 * @attr {string} datetime - When the message was sent, as an ISO date and time (`2026-12-10T14:32`). Shown as the time in the language of the page.
 * @attr {boolean} ai - The message was written by an AI. Shows a label beside the author.
 * @attr {boolean} busy - The text is still coming in. Assistive software waits for it; without text, three dots show. Actions stay hidden.
 * @attr {boolean} continued - Follows a message of the same author. Set by nldd-message-list: the avatar and the line with the name and the time step aside.
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - The text of the message: an nldd-text, or an nldd-rich-text for formatted text
 * @slot avatar - An nldd-avatar of the author, beside the message. Not shown for an `outgoing` bubble.
 * @slot actions - Controls for the message, such as copy or answer: nldd-icon-button with `size="sm"`. Shown on hover and focus, and always on a touch screen.
 * @slot footer - What hangs under the message, such as the sources of an answer or the reactions
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { langOf } from '../../../utilities/carried-context.js';
import { nlddMessageTranslations } from './message.i18n.js';
import { messageStyles } from './message.styles.js';
import { messageTemplate } from './message.template.js';

type Variant = 'bubble' | 'plain';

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
	variant: Variant = 'bubble';

	@property({ type: Boolean, reflect: true })
	outgoing = false;

	@property({ type: String, reflect: true })
	author = '';

	@property({ type: String, reflect: true })
	datetime = '';

	@property({ type: Boolean, reflect: true })
	ai = false;

	@property({ type: Boolean, reflect: true })
	busy = false;

	@property({ type: Boolean, reflect: true })
	continued = false;

	/** @internal Whether the default slot holds text or elements. */
	@state()
	_hasContent = false;

	/** @internal Whether an avatar is slotted. */
	@state()
	_hasAvatar = false;

	/** @internal Whether actions are slotted. */
	@state()
	_hasActions = false;

	/** @internal Whether a footer is slotted. */
	@state()
	_hasFooter = false;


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
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
		const nodes = slot ? slot.assignedNodes({ flatten: true }) : [...this.childNodes];
		return nodes.map(readText).join(' ').replace(/\s+/g, ' ').trim();
	}

	/** @internal */
	_handleDefaultSlotChange = (event: Event): void => {
		const nodes = (event.target as HTMLSlotElement).assignedNodes();
		this._hasContent = nodes.some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent?.trim());
	};

	/** @internal */
	_handleNamedSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		const filled = slot.assignedElements().length > 0;
		if (slot.name === 'avatar') this._hasAvatar = filled;
		else if (slot.name === 'actions') this._hasActions = filled;
		else if (slot.name === 'footer') this._hasFooter = filled;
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
