/**
 * Nederlandse Digitale Dienst Message List Component (Lit + TypeScript)
 *
 * A conversation: nldd-message elements from old to new, in a pane of its
 * own that scrolls. Give it a height, or let a flex layout give it one, and
 * put an nldd-message-composer under it.
 *
 * It opens at the latest message and stays there while new ones come in or
 * an answer grows, as long as you are there. Scroll up to read back and it
 * leaves you where you are, with a button to go back to the latest. Near the
 * top it fires `load-more`: put the older messages before the first one,
 * with `loading` on while they come, and the messages you were reading stay
 * in place.
 *
 * A message that follows one of the same author, within five minutes when
 * both have a `datetime`, is set `continued`: its avatar and its name step
 * aside, so a run of messages reads as one. An nldd-message-list-divider
 * between them, with the day or "Nieuw", starts a new run.
 *
 * A screen reader hears a new message of someone else once, when it is
 * complete: when it comes in, or when an answer that came in `busy` is done.
 * Not the messages you send yourself (`outgoing`), not the older messages
 * that load, and not every word of an answer while it grows. Name the
 * conversation with `accessible-label`.
 *
 * @element nldd-message-list
 * @keywords chat, gesprek, conversation, berichten, messages, log
 * @related nldd-message, nldd-message-composer
 *
 * @attr {string} accessible-label - The name of the conversation, such as who it is with
 * @attr {boolean} loading - Older messages are loading: shows an indicator above the first message
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - nldd-message elements, oldest first, with nldd-message-list-divider between them
 *
 * @fires load-more - When the user scrolls near the oldest message: put older ones before it
 *
 * @method scrollToLatest - Scrolls to the latest message
 */
import { LitElement } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { nlddMessageListTranslations } from './message-list.i18n.js';
import { messageListStyles } from './message-list.styles.js';
import { messageListTemplate } from './message-list.template.js';
import type { NLDDMessage } from '../../content/message/message.js';
import './message-list-divider.js';

/** A message within this time of the one before, by the same author, continues it. */
const CONTINUE_WITHIN = 5 * 60 * 1000;
/** How close to the end counts as being at the latest message. */
const AT_END = 4;
/** How close to the start asks for older messages. */
const NEAR_START = 200;
/** The attributes of a message that change how it groups or what is heard. */
const WATCHED = ['author', 'outgoing', 'datetime', 'variant', 'busy'];

const isMessage = (el: Element | null | undefined): el is NLDDMessage => el?.localName === 'nldd-message';

@customElement('nldd-message-list')
export class NLDDMessageList extends withTranslations(LitElement, nlddMessageListTranslations) {

	static override styles = messageListStyles;


	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	loading = false;

	/** @internal Whether the latest message is in view. */
	@state()
	_atEnd = true;

	/** @internal What the live region says: a new message of someone else. */
	@state()
	_announcement = '';

	/** @internal */
	@query('.message-list__scroller')
	_scroller!: HTMLElement;

	/** @internal */
	@query('.message-list__items')
	_items!: HTMLElement;

	private _mutations: MutationObserver | null = null;
	private _resize: ResizeObserver | null = null;
	private _scrollHeight = 0;
	private _prepended = false;
	private _nearStart = false;


	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: `firstUpdated` does not come again.
		if (this.hasUpdated) this._watch();
	}

	override firstUpdated(): void {
		this._watch();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._mutations?.disconnect();
		this._mutations = null;
		this._resize?.disconnect();
		this._resize = null;
	}

	/** Scrolls to the latest message. */
	scrollToLatest(): void {
		const scroller = this._scroller;
		if (!scroller) return;
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
	}

	private _watch(): void {
		this._mutations?.disconnect();
		this._mutations = new MutationObserver(this._handleMutations);
		this._mutations.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: WATCHED, attributeOldValue: true });
		this._resize?.disconnect();
		this._resize = new ResizeObserver(this._handleResize);
		this._resize.observe(this._items);
		this._resize.observe(this._scroller);
		this._group();
		this._scroller.scrollTop = this._scroller.scrollHeight;
		this._scrollHeight = this._scroller.scrollHeight;
		this._atEnd = true;
	}

	/** @internal */
	_handleScroll = (): void => {
		const scroller = this._scroller;
		this._atEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < AT_END;
		const nearStart = scroller.scrollTop < NEAR_START && scroller.scrollHeight > scroller.clientHeight;
		if (nearStart && !this._nearStart && !this.loading) this.dispatchEvent(new CustomEvent('load-more', { bubbles: true, composed: true }));
		this._nearStart = nearStart;
	};

	/** @internal Keeps the view where the reader is: at the latest message, or on what they read. */
	_handleResize = (): void => {
		const scroller = this._scroller;
		if (!scroller) return;
		const height = scroller.scrollHeight;
		if (this._atEnd) scroller.scrollTop = height;
		else if (this._prepended) scroller.scrollTop += height - this._scrollHeight;
		this._prepended = false;
		this._scrollHeight = height;
	};

	private _handleMutations = (records: MutationRecord[]): void => {
		let regroup = false;
		for (const record of records) {
			if (record.type === 'childList' && record.target === this) {
				regroup = true;
				for (const node of record.addedNodes) {
					if (!(node instanceof Element)) continue;
					// Something that was here already follows it: older messages came in before.
					if (this._followedByOld(node, record.addedNodes)) this._prepended = true;
					else if (isMessage(node) && !node.busy) this._announce(node);
				}
			} else if (record.type === 'attributes' && isMessage(record.target as Element) && (record.target as Element).parentElement === this) {
				const message = record.target as NLDDMessage;
				if (record.attributeName === 'busy') {
					if (record.oldValue !== null && !message.hasAttribute('busy')) this._announce(message);
				} else {
					regroup = true;
				}
			}
		}
		if (regroup) this._group();
	};

	private _followedByOld(node: Element, added: NodeList): boolean {
		const fresh = new Set(added);
		for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
			if (!fresh.has(next)) return true;
		}
		return false;
	}

	private _announce(message: NLDDMessage): void {
		if (message.outgoing) return;
		// Cleared first, so the same words said twice are heard twice. Read a
		// frame later, once the elements in the message have drawn their text.
		this._announcement = '';
		requestAnimationFrame(() => {
			const text = message._spokenText ?? '';
			if (text) this._announcement = message.author ? `${message.author}: ${text}` : text;
		});
	}

	/** Sets `continued` on a message that follows one of the same author. */
	private _group(): void {
		let previous: NLDDMessage | null = null;
		for (const child of this.children) {
			if (!isMessage(child)) {
				previous = null;
				continue;
			}
			const continued = previous !== null && this._continues(previous, child);
			if (child.continued !== continued) child.continued = continued;
			previous = child;
		}
	}

	private _continues(previous: NLDDMessage, message: NLDDMessage): boolean {
		if (!message.author || previous.author !== message.author) return false;
		if (previous.outgoing !== message.outgoing || previous.variant !== message.variant) return false;
		const before = Date.parse(previous.datetime);
		const now = Date.parse(message.datetime);
		if (Number.isNaN(before) || Number.isNaN(now)) return true;
		return now - before >= 0 && now - before <= CONTINUE_WITHIN;
	}

	override render() {
		return messageListTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-list': NLDDMessageList;
	}
}
