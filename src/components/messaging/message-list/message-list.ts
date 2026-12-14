/**
 * Nederlandse Digitale Dienst Message List Component (Lit + TypeScript)
 *
 * A conversation: nldd-message elements from old to new. Put it in an
 * nldd-messenger, with the nldd-message-composer under it: that gives it the
 * height it scrolls in. On its own it scrolls by itself once you give it a
 * height. Without one it scrolls with what it stands in, and takes that page
 * to its end as it opens.
 *
 * It opens at the latest message and stays there while new ones come in or
 * an answer grows, as long as you are there. Scroll up to read back and it
 * leaves you where you are, with a button to go back to the latest. A message
 * you send yourself (`outgoing`) always takes you to the latest. Near the
 * top it fires `load-more`: put the older messages before the first one,
 * with `loading` on while they come, and the messages you were reading stay
 * in place.
 *
 * A message that follows one of the same author, within five minutes when
 * both have a `datetime`, is set `continued`: its avatar and its name step
 * aside, so a run of messages reads as one. An nldd-divider with a `text`
 * between them, with the day or "Nieuw", starts a new run.
 *
 * `variant` says how all its messages look, also those that come in later. A
 * message with a `variant` of its own wins from it: between the bubbles of the
 * questions, the answer of an assistant is `plain`.
 *
 * Between two people the side of a bubble says who wrote it, and the title of
 * the page who it is. Set `hide-authors` there. Leave it off in a group, also
 * while one person has written: the list cannot tell, the app can.
 *
 * A screen reader hears a new message of someone else once, when it is
 * complete: when it comes in, or when an answer that came in `busy` is done.
 * Not the messages you send yourself (`outgoing`), not the older messages
 * that load, and not every word of an answer while it grows. Name the
 * conversation with `accessible-label`.
 *
 * @element nldd-message-list
 * @keywords chat, gesprek, conversation, berichten, messages, log
 * @related nldd-messenger, nldd-message, nldd-message-composer, nldd-divider
 *
 * @attr {'bubble'|'plain'} variant - How the messages look: `bubble` (the default) on a surface of their own, or `plain` without one, under the name and the time, as in a group. A message with a `variant` of its own wins from it.
 * @attr {string} accessible-label - The name of the conversation, such as who it is with
 * @attr {boolean} hide-authors - Shows no name and no avatar beside the bubbles, for a conversation between two people. A screen reader still hears the name, and the time and the `ai` label stay. A `plain` message keeps its name and avatar, as nothing else says who wrote it.
 * @attr {boolean} loading - Older messages are loading: shows an indicator above the first message
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - nldd-message elements, oldest first, with an nldd-divider between them for a day or where the new messages start
 *
 * @fires load-more - When the user scrolls near the oldest message: put older ones before it
 *
 * @method scrollToLatest - Scrolls to the latest message
 */
import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { nlddMessageListTranslations } from './message-list.i18n.js';
import { messageListStyles } from './message-list.styles.js';
import { messageListTemplate } from './message-list.template.js';
import type { NLDDMessenger } from '../messenger/messenger.js';
import type { MessageVariant, NLDDMessage } from '../message/message.js';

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


	@property({ type: String, reflect: true })
	variant: MessageVariant = 'bubble';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true, attribute: 'hide-authors' })
	hideAuthors = false;

	@property({ type: Boolean, reflect: true })
	loading = false;

	/** @internal Whether the latest message is in view. */
	@state()
	_atEnd = true;

	/** @internal Whether the list scrolls by itself, with a height of its own. */
	@state()
	_scrollsItself = false;

	/** @internal Whether the list stands on the surface a bubble has itself. */
	@state()
	_onTinted = false;

	/** @internal What the live region says: a new message of someone else. */
	@state()
	_announcement = '';

	/** @internal The pane of its own, which scrolls once the list has a height. */
	@query('.message-list__scroller')
	_scroller!: HTMLElement;

	/** @internal */
	@query('.message-list__items')
	_items!: HTMLElement;

	private _mutations: MutationObserver | null = null;
	private _resize: ResizeObserver | null = null;
	private _itemsHeight = 0;
	/** How far the scroller could scroll when it was last looked at. */
	private _range = 0;
	private _outer: Element | null = null;
	/** The page around the list. It grows with a composer in its footer while the
	 *  document scrolls, and the root element keeps its height. */
	private _page: Element | null = null;
	private _messenger: NLDDMessenger | null = null;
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

	override updated(changed: PropertyValues): void {
		if (changed.has('variant') || changed.has('hideAuthors')) this._group();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._mutations?.disconnect();
		this._mutations = null;
		this._resize?.disconnect();
		this._resize = null;
		this._listenTo(null);
	}

	/** Scrolls to the latest message. */
	scrollToLatest(): void {
		const scroller = this._active();
		if (!scroller) return;
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
	}

	/** The element that scrolls the messages: the list's own pane once it
	 *  overflows, else what the list stands in. */
	private _active(): Element | null {
		return this._hasOwnHeight() ? this._scroller : this._outer;
	}

	/** Whether the list has a height to scroll in, also while its messages still
	 *  fit: the page around it is not the one to scroll then. */
	private _hasOwnHeight(): boolean {
		// On a low screen the messenger scrolls, with the field.
		if (this._messenger) return !this._messenger._isLow;
		if (this._overflows()) return true;
		// Messages stand at the end, so a height to spare shows above the first.
		const first = this.firstElementChild;
		return Boolean(first && this._items) && first!.getBoundingClientRect().top - this._items.getBoundingClientRect().top > 1;
	}

	/** The nearest scroll container around the list, through slots and shadow
	 *  roots, or the document. None when the list always scrolls by itself. */
	private _findOuter(): Element | null {
		// An nldd-messenger gives the list its height.
		if (this._messenger && !this._messenger._isLow) return null;
		let node: Element | null = this;
		while (node) {
			node = node.assignedSlot ?? node.parentElement ?? ((node.getRootNode() as ShadowRoot).host ?? null);
			if (!node || node === document.documentElement || node === document.body) break;
			const overflow = getComputedStyle(node).overflowY;
			if (overflow === 'auto' || overflow === 'scroll') return node;
		}
		return document.scrollingElement ?? document.documentElement;
	}

	/** Follows the scroll of `outer`; the document scrolls on the window. */
	private _listenTo(outer: Element | null): void {
		if (outer === this._outer) return;
		const target = (el: Element) => (el === document.scrollingElement ? window : el);
		if (this._outer) {
			target(this._outer).removeEventListener('scroll', this._handleScroll);
			this._resize?.unobserve(this._outer);
			if (this._page) this._resize?.unobserve(this._page);
		}
		this._outer = outer;
		this._page = outer && this.closest('nldd-page');
		if (outer) {
			target(outer).addEventListener('scroll', this._handleScroll, { passive: true });
			// The next frame: from `_handleResize`, a first look at an element higher
			// up is a ResizeObserver loop, which the browser reports as an error.
			requestAnimationFrame(() => {
				if (this._outer !== outer) return;
				this._resize?.observe(outer);
				if (this._page) this._resize?.observe(this._page);
			});
		}
	}

	private _watch(): void {
		this._mutations?.disconnect();
		this._mutations = new MutationObserver(this._handleMutations);
		this._mutations.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: WATCHED, attributeOldValue: true });
		this._resize?.disconnect();
		this._resize = new ResizeObserver(this._handleResize);
		this._resize.observe(this._items);
		this._resize.observe(this._scroller);
		this._outer = null;
		this._messenger = this.parentElement?.localName === 'nldd-messenger' ? this.parentElement as NLDDMessenger : null;
		this._listenTo(this._findOuter());
		this._readSurface();
		this._group();
		const scroller = this._active();
		if (scroller) scroller.scrollTop = scroller.scrollHeight;
		this._itemsHeight = this._items.offsetHeight;
		this._range = this._rangeOf(scroller);
		this._scrollsItself = this._overflows();
		this._atEnd = true;
	}

	/** @internal Remembers the place in the conversation, for an nldd-messenger
	 *  that switches what scrolls. Call what it returns once it has. */
	_keepPlace(): () => void {
		const top = this._active()?.getBoundingClientRect().top ?? 0;
		const anchor = this._atEnd ? undefined : [...this.children].find((child) => child.getBoundingClientRect().bottom > top);
		const before = anchor?.getBoundingClientRect().top ?? 0;
		return () => {
			this._listenTo(this._findOuter());
			const scroller = this._active();
			if (!scroller) return;
			if (anchor) scroller.scrollTop += anchor.getBoundingClientRect().top - before;
			else scroller.scrollTop = scroller.scrollHeight;
			this._range = this._rangeOf(scroller);
			this._scrollsItself = this._overflows();
		};
	}

	/** @internal Looks which surface the list stands on. Called again by an
	 *  nldd-messenger that gets another one. */
	_readSurface(): void {
		const style = getComputedStyle(this);
		const surface = style.getPropertyValue('--context-background-color').trim();
		this._onTinted = surface !== '' && surface === style.getPropertyValue('--semantics-surfaces-tinted-background-color').trim();
	}

	private _overflows(): boolean {
		const own = this._scroller;
		return Boolean(own) && own.scrollHeight > own.clientHeight + 1;
	}

	private _rangeOf(scroller: Element | null): number {
		return scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
	}

	/** @internal */
	_handleScroll = (): void => {
		const scroller = this._active();
		if (!scroller) return;
		const range = this._rangeOf(scroller);
		if (range - scroller.scrollTop < AT_END) this._atEnd = true;
		// Away from the end only when the reader scrolled there. With a message
		// or a line more than last time it is the end that moved, and
		// `_handleResize` follows it later in this frame.
		else if (range === this._range) this._atEnd = false;
		this._range = range;
		// How far the first message lies above the top of what is in view.
		const viewTop = scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
		const above = viewTop - this._items.getBoundingClientRect().top;
		const nearStart = above < NEAR_START && scroller.scrollHeight > scroller.clientHeight;
		if (nearStart && !this._nearStart && !this.loading) this.dispatchEvent(new CustomEvent('load-more', { bubbles: true, composed: true }));
		this._nearStart = nearStart;
	};

	/** @internal Keeps the view where the reader is: at the latest message, or on what they read. */
	_handleResize = (): void => {
		if (!this._items) return;
		// A page can switch between scrolling itself and the document scrolling.
		this._listenTo(this._findOuter());
		const scroller = this._active();
		const height = this._items.offsetHeight;
		if (scroller && this._atEnd) scroller.scrollTop = scroller.scrollHeight;
		else if (scroller && this._prepended) scroller.scrollTop += height - this._itemsHeight;
		this._prepended = false;
		this._itemsHeight = height;
		this._range = this._rangeOf(scroller);
		this._scrollsItself = this._overflows();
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
					else if (isMessage(node)) {
						// The reader wrote it, so that is where they are now.
						if (node.outgoing) this._atEnd = true;
						if (!node.busy) this._announce(node);
					}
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

	/** Sets `continued` on a message that follows one of the same author, and
	 *  tells each how to look and whether to show its author. */
	private _group(): void {
		let previous: NLDDMessage | null = null;
		for (const child of this.children) {
			if (!isMessage(child)) {
				previous = null;
				continue;
			}
			child._listVariant = this.variant;
			child._hidesAuthor = this.hideAuthors;
			const continued = previous !== null && this._continues(previous, child);
			if (child.continued !== continued) child.continued = continued;
			previous = child;
		}
	}

	/** Not `_shownVariant`: the element can still be on its way. */
	private _variantOf(message: NLDDMessage): MessageVariant {
		return message.variant || (message.getAttribute('variant') as MessageVariant) || this.variant;
	}

	private _continues(previous: NLDDMessage, message: NLDDMessage): boolean {
		if (!message.author || previous.author !== message.author) return false;
		if (previous.outgoing !== message.outgoing || this._variantOf(previous) !== this._variantOf(message)) return false;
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
