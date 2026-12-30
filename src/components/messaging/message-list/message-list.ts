/**
 * Nederlandse Digitale Dienst Message List Component (Lit + TypeScript)
 *
 * A conversation: nldd-message elements from old to new. On its own the list
 * grows with its messages and the page scrolls, as for messages on a page about
 * an application. In an nldd-messenger, with the nldd-message-composer under
 * it, it always scrolls, in the height the messenger gives it: also when it
 * comes in through a slot of an element of your own. Elsewhere `scrollable`
 * makes it scroll, in a height you give it.
 *
 * It opens at the latest message. With an nldd-message-list-marker with
 * `variant="new"`, and more new messages than fit under it, it opens with that
 * marker at the top: the reader starts where they left off. Put the marker in
 * with the messages, also when the list gets another conversation: one that
 * comes after them moves nothing. It stays at the latest while new ones come in
 * or an answer grows, as long as you are there: while the end of the latest
 * message is in view, or within a line of it. A message of someone else that
 * no longer fits in the view, such as a long answer, stops it at its start, so
 * you read it from its first line. Scroll up further to read back and it
 * leaves you where you are, also when something above grows, such as an image
 * that loads. Once the latest message is out of view, a button goes back to
 * it. Do messages of others come in meanwhile, the button says how many,
 * "2 nieuwe berichten", and goes to the first of them, with its start at the
 * top: you read on from there, and the button then goes to the latest. A
 * message you send yourself (`outgoing`) always takes
 * you to the latest, and so does one of yours that arrives after all as the
 * latest, when you take its `unsent` away.
 *
 * Give it the latest messages, some 50, and older ones as they are asked for:
 * every message takes time to draw, and a long history at once keeps a phone
 * busy for seconds. Near the top it fires `load-more`, and so it does while
 * the messages all fit in it, with nothing to scroll: put the older messages
 * before the first one, with `loading-older` on while they come, and the messages
 * you were reading stay in place.
 *
 * Add a message that comes in to the list, also one from a server, such as
 * with `hx-swap="beforeend"` in htmx. A new list in its place starts the
 * conversation again: the reader loses their place, and hears nothing of what
 * came in.
 *
 * A reply links to the message it replies to: give each message an `id`, and
 * the nldd-message-quote in the reply an `href` of `#` followed by that id,
 * such as `href="#message-42"`. A click on the quote scrolls to the message,
 * puts the focus on it, so Tab goes on to its actions, and rings it for a
 * moment. Is it not there yet, the list fires `load-more` with its id in
 * `detail.id`, and again as each batch of older messages comes in, until it is
 * there. It stops looking when the reader scrolls themselves or presses in
 * the list, when a batch brings no older messages (`loading-older` goes off and the
 * first message is still the same), or when another conversation takes the
 * place of this one.
 * `goToMessage()` does the same from your own code, such as for a
 * search result.
 *
 * The list is one stop for Tab: the newest message, also someone who is typing,
 * or the one the user was at last. Tab goes on through what is in that message,
 * such as its links, its files and its actions, and then out of the list; what
 * is in the other messages is left out of the Tab order, and a screen reader
 * still reads it. On a message, the arrows up and down go to the one before or
 * after it, Home and End to the first and the last, and Escape on what is in a
 * message goes back to the message. The list sets `tabindex="-1"` on the
 * messages that are not the stop.
 *
 * When the message with the focus goes, the focus goes to the message with the
 * same `id`, such as when your framework draws the list anew, and else to the
 * one in its place, or before it at the end; someone who is typing is skipped.
 * A message that is moved, or taken out and put back in the same task, keeps
 * it. Give each message an `id` for this.
 *
 * A message that follows one of the same author, within five minutes when
 * both have a `datetime`, is set `continued`: its avatar and its name step
 * aside, so a run of messages reads as one. One with another `ai` or
 * `author-role` starts a new run, so its label shows, and so does one after an
 * nldd-message-list-marker: a moment, "Nieuw" above the first message the
 * reader has not seen, or something that happened, such as someone who was
 * added. See nldd-message-list-marker.
 *
 * It puts the room between its messages and markers, as they have none of
 * their own: less before a message that follows one of the same author, and
 * none above the first. A message of someone who is typing grows in and out
 * with the room above it, so the conversation slides instead of jumping.
 *
 * `variant` says how all its messages look, also those that come in later. A
 * message with a `variant` of its own wins from it: between the bubbles of the
 * questions, the answer of an assistant is `plain`.
 *
 * In a personal conversation between two people the side of a bubble says who
 * wrote it, and the title of the page who it is. Set `hide-authors` there.
 * Leave it off in a group, also while one person has written: the list cannot
 * tell, the app can.
 *
 * A screen reader hears a new message of someone else once, when it is
 * complete: when it comes in, or when an answer that came in `busy` is done.
 * It hears who wrote it as the header says it: the `author-role`, and with
 * `ai` that an AI made it.
 * Not the messages you send yourself (`outgoing`), not the older messages
 * that load, and not every word of an answer while it grows. Nor what comes
 * into a list with nothing to read yet, empty or with only someone who is
 * typing: the list cannot tell a conversation that loads from one that
 * starts, so that is the conversation opening. A first message that comes as
 * someone who was typing, a `busy` message that gets its text, is heard.
 * While such an answer comes in, it hears its `busy-text`, what the answer
 * does: the latest, and the next not within three seconds. Name the
 * conversation with `accessible-label`.
 *
 * When it does not scroll, it groups, announces and links to a quoted message as it
 * does in a messenger, and scrolls the page there. What belongs to a pane of
 * its own stays out: it opens where the page starts, follows no new message,
 * has no button to the latest and fires `load-more` only for a quote.
 *
 * @element nldd-message-list
 * @keywords chat, gesprek, conversation, berichten, messages, log
 * @related nldd-messenger, nldd-message, nldd-message-composer, nldd-message-list-marker, nldd-message-quote
 *
 * @attr {'bubble'|'plain'} variant - How the messages look: `bubble` (the default) on a surface of their own, or `plain` without one, under the name and the time, as in a group. A message with a `variant` of its own wins from it.
 * @attr {boolean} scrollable - Scrolls its messages in the height it gets, instead of growing with them. In an nldd-messenger it always scrolls
 * @attr {string} accessible-label - The name of the conversation, such as who it is with
 * @attr {boolean} hide-authors - Shows no name and no avatar beside the bubbles, for a personal conversation between two people. A screen reader still hears the name, and the time and the `ai` label stay. A `plain` message keeps its name and avatar, as nothing else says who wrote it.
 * @attr {boolean} no-avatars - Shows no avatar beside any message, also when it has one in `avatar`, and a `plain` message no initials: its text starts at the edge, under its name and time. For a conversation where the name says enough, such as with one person or one team.
 * @attr {boolean} loading-older - Older messages are loading: shows an indicator above the first message
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - nldd-message elements, oldest first, with an nldd-message-list-marker between them for a moment, where the new messages start, or something that happened
 *
 * @fires load-more - When the user scrolls near the oldest message, or all messages fit in the list, so there is nothing to scroll: put older ones before the first. `detail.id` is the id of the message a quote links to while it looks for one, and empty otherwise
 *
 * @method scrollToLatest() - Scrolls to the latest message
 * @method goToMessage(id) - Scrolls to the message with this id, puts the focus on it and rings it for a moment; asks for older messages until it is there
 */
import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { ScrollFadeController } from '../../../utilities/scroll-fade.js';
import { nlddMessageListTranslations } from './message-list.i18n.js';
import { messageListStyles } from './message-list.styles.js';
import { messageListTemplate } from './message-list.template.js';
import { focusWaits, type MessageVariant, type NLDDMessage } from '../message/message.js';
import type { NLDDMessageListMarker } from '../message-list-marker/message-list-marker.js';
import type { NLDDMessenger } from '../messenger/messenger.js';
import '../message/message.js';
import '../message-list-marker/message-list-marker.js';
import { parseDateTime } from '../../../utilities/language-format.js';
import { focusAsLastInput, focusIsNowhere, focusUntilBlur } from '../../../utilities/focus-return.js';
import { isWithin } from '../../../utilities/ancestor-walk.js';
import { deepActiveElement } from '../../../utilities/focus-deep-active-element.js';
import { SAID_FOR_MS, sayAgain } from '../../../utilities/live-region.js';
import { overflowsBlock } from '../../../utilities/scroll-overflow.js';


// # Messages

const isMessage = (el: Element | null | undefined): el is NLDDMessage => el?.localName === 'nldd-message';
/** Whether it stands for someone who is typing, or an answer of which no text came yet. */
const isTyping = (el: Element): boolean => isMessage(el) && el.busy && (Boolean(el.hidden) || !el._hasText);


// # Keys and clicks

/** The keys that scroll the list. */
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
/** The keys that scroll it up, with Shift+Space. */
const UP_KEYS = ['ArrowUp', 'PageUp', 'Home'];


// # Going to a message

/** How long nothing scrolls before a scroll to a message counts as stopped. */
const STOPPED_MS = 200;

/** The message it scrolls to, and where that scroll ends. */
interface Going {
	message: NLDDMessage;
	scroller: HTMLElement;
	top: number;
	/** With its start at the top of the view, instead of in the middle. */
	start: boolean;
}


// # The pane

/** How long nothing changes size before the list looks whether it is full: a
 *  message is low until its text is drawn. */
const AT_REST_MS = 100;
/** The attributes of a message that change how it groups, what is heard, or
 *  where the reader goes: an `unsent` message that arrives after all. */
const WATCHED_ATTRIBUTES = ['author', 'ai', 'author-role', 'outgoing', 'datetime', 'variant', 'busy', 'busy-text', 'hidden', 'unsent'];


// # Following the reader

/** How far below the view the end of the latest message may be and still
 *  count as being at it: about a line, so a small scroll keeps following. */
const AT_END_PX = 24;
/** How close to the start asks for older messages. */
const NEAR_START_PX = 200;
/** How long after a wheel, a finger or a key the list leaves the scroll to the
 *  reader. */
const HANDS_OFF_MS = 300;
/** How long after a message is drawn anew a scroll up can come from that. */
const REDRAWN_MS = 100;

/** Where an element of the conversation stood in the scroller. */
interface Place {
	scroller: Element;
	scrollTop: number;
	element: Element;
	offset: number;
}

/** Whether it is a message there is something to read of: not someone typing. */
const isReadable = (el: Element): boolean => isMessage(el) && !el.busy && !el.hidden;


// # Incoming messages

/** How long after one step of an answer a screen reader hears the next. */
const STATUS_EVERY_MS = 3000;


// # Grouping

/** A message within this time of the one before, by the same author, continues it. */
const CONTINUE_WITHIN_MS = 5 * 60 * 1000;


// # Typing

/** How long a message of someone who is typing takes to grow in or out. */
const RESIZE_MS = 200;
/** What the room above a message is multiplied by: 0 to 1 as it grows in. */
const GAP_SCALE_PROPERTY = '--_message-list-item-gap-scale';

// Registered once for the document, so the room can grow with the height.
try {
	CSS.registerProperty({ name: GAP_SCALE_PROPERTY, syntax: '<number>', inherits: false, initialValue: '1' });
} catch {
	// Already registered by another copy of this module.
}


// # nldd-message-list

@customElement('nldd-message-list')
export class NLDDMessageList extends withTranslations(LitElement, nlddMessageListTranslations) {
	static override styles = messageListStyles;

	@property({ type: String, reflect: true })
	variant: MessageVariant = 'bubble';

	@property({ type: Boolean, reflect: true })
	scrollable = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true, attribute: 'hide-authors' })
	hideAuthors = false;

	@property({ type: Boolean, reflect: true, attribute: 'no-avatars' })
	noAvatars = false;

	@property({ type: Boolean, reflect: true, attribute: 'loading-older' })
	loadingOlder = false;

	/** @internal Whether the end of the latest message is in view, so the list
	 *  follows what comes in. Only the reader scrolls away from it. */
	@state()
	_atEnd = true;

	/** @internal Whether some of the latest message is in view, as the browser
	 *  tells: then there is no button to it. */
	@state()
	_latestInView = true;

	/** @internal Whether the list scrolls by itself, with a height of its own. */
	@state()
	_scrollsItself = false;

	/** @internal The nldd-messenger the list is in, also through a slot of an
	 *  element of the app: there it scrolls, whatever its attributes say. */
	@state()
	_messenger: NLDDMessenger | null = null;

	/** @internal Whether the list scrolls its messages, or grows with them. */
	get _scrolls(): boolean {
		return this.scrollable || Boolean(this._messenger);
	}

	/** @internal Whether the list stands on the surface a bubble has itself. */
	@state()
	_onTinted = false;

	/** @internal The pane of its own, which scrolls once the list has a height. */
	@query('.message-list__scroller')
	_scroller!: HTMLElement;

	/** @internal */
	@query('.message-list__items')
	_items!: HTMLElement;


	// # Lifecycle

	constructor() {
		super();
		this.addEventListener('click', this._handleClick);
		this.addEventListener('wheel', this._handleReaderScroll, { passive: true });
		this.addEventListener('touchstart', this._handleReaderScroll, { passive: true });
		this.addEventListener('touchmove', this._handleReaderScroll, { passive: true });
		// Such as on the scrollbar, which scrolls without a wheel or a key.
		this.addEventListener('pointerdown', this._handleReaderScroll);
		this.addEventListener('keydown', this._handleKeydown);
		this.addEventListener('focusin', this._handleFocusIn);
		this.addEventListener('focusout', this._handleFocusOut);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// In a messenger it scrolls from its first update on, so it opens at the
		// latest message or the new ones. Its slot may not have the list yet: the
		// messenger asks it to look again when it does.
		this._findMessenger();
		if (!this.hasUpdated) return;
		// What it said before the move still empties.
		if (this._announcements.length) this._emptyLater();
		// Moved with the messenger, it keeps the pane it was lent, also through a
		// slot of an element of the app; moved out, it scrolls in its own. The
		// messenger is moved first, and lends nothing again.
		if (this._lent && this._inLent(this._lent)) this._listenTo(this._lent, true);
		else this._lent = null;
		// Moved in the DOM: `firstUpdated` does not come again. Out of the page
		// the scroller lost its scroll, so the place of the reader is put back.
		this._reattached = true;
		this._watch();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._mutations?.disconnect();
		this._mutations = null;
		this._resize?.disconnect();
		this._resize = null;
		this._intersection?.disconnect();
		this._intersection = null;
		this._listenTo(this._lent, false);
		clearTimeout(this._askTimer);
		clearTimeout(this._handsOffTimer);
		clearTimeout(this._upTimer);
		clearTimeout(this._statusTimer);
		this._statusTimer = 0;
		clearTimeout(this._emptyTimer);
		this._statusOf = null;
		this._stopGoing();
	}

	override willUpdate(changed: PropertyValues): void {
		// Into a messenger after it grew with the page: there it opens as it
		// would have, at the new messages or the latest, unless the app went
		// somewhere already. Only `scrollable` keeps the place it is at.
		if (this.hasUpdated && changed.has('_messenger') && !changed.get('_messenger') && this._messenger && !this.scrollable) {
			if (this._latestAsked) this._goToEnd();
			else this._opening = !this._seeking && !this._going;
			this._latestAsked = false;
		}
		this._latestHadFocus = Boolean(this.shadowRoot?.activeElement?.closest('.message-list__go-to-latest-button'));
		if (changed.has('_atEnd') && this._atEnd) this._clearNew();
		// The button to the latest hides once it is there: the focus it holds
		// stays in the list instead of falling to the page.
		const hides = changed.has('_atEnd') || changed.has('_latestInView');
		if (hides && (this._atEnd || this._latestInView) && this._latestHadFocus) {
			// The latest is where the reader is now.
			this._current = this._stops().at(-1) ?? null;
			this._rove();
			this._focusStop();
		}
	}

	override firstUpdated(): void {
		// Unless the app already went to a message in it, or to the latest.
		this._opening = !this._seeking && !this._toLatest;
		// Without a scroller of its own the page goes there, a frame later: a
		// messenger it comes in through a slot finds it in the meantime.
		if (this._toLatest && !this._scrolls) {
			this._latestAsked = true;
			requestAnimationFrame(() => {
				if (this._latestAsked && !this._scrolls) this._lastShown()?.scrollIntoView({ block: 'end' });
				this._latestAsked = false;
			});
		}
		this._toLatest = false;
		this._fresh = true;
		this._watch();
	}

	override updated(changed: PropertyValues): void {
		// A count turns the button into another one: the focus goes along.
		if (changed.has('_newCount') && this._latestHadFocus && !this._atEnd && !this._latestInView) {
			this.renderRoot.querySelector<HTMLElement>('.message-list__go-to-latest-button > *')?.focus();
		}
		if (changed.has('variant') || changed.has('hideAuthors') || changed.has('noAvatars') || changed.has('_onTinted')) this._group();
		// The indicator above the messages moves them once it has drawn itself,
		// and neither of the elements the list observes changes size.
		if (changed.get('loadingOlder') !== undefined) requestAnimationFrame(this._handleResize);
		if (changed.get('loadingOlder') && !this.loadingOlder) {
			// The batch it asked for brought nothing older: the message is not there.
			if (this._seeking && this._firstItem === this._seekFrom && !this._messageById(this._seeking)) this._stopSeeking();
			this._askForOlder();
		}
		if (changed.has('scrollable') || changed.has('_messenger')) this._handleResize();
	}

	override render() {
		return messageListTemplate(this);
	}


	// # Public methods

	/** Scrolls to the message with this id, puts the focus on it and rings it
	 *  for a moment. Asks for older messages until it is there. */
	goToMessage(id: string): void {
		// Another conversation the app just put in opens first: where it opens
		// gives way to this message, and not the other way around.
		const records = this._mutations?.takeRecords() ?? [];
		if (records.length) this._handleMutations(records);
		this._stopGoing();
		this._toLatest = false;
		this._latestAsked = false;
		// The app chose where to go: no longer the new messages.
		this._opening = false;
		const message = this._messageById(id);
		if (!message) {
			this._seekLater(id);
			this._asked = true;
			this.dispatchEvent(new CustomEvent('load-more', { bubbles: true, composed: true, detail: { id } }));
			return;
		}
		// The list itself is not there to scroll, or not in view: it goes once it is.
		if (!this.isConnected || !this.hasUpdated || !this._isShown()) {
			this._seekLater(id);
			return;
		}
		// Folded, it opens first: where it goes depends on its whole height.
		if (message._long && message._collapses) message._expanded = true;
		// Just put in and not drawn yet, such as in another conversation the app
		// opens at it: it has no place to scroll to until it has drawn itself, and
		// no end to be away from until the others have.
		if (!message.hasUpdated || message.isUpdatePending || [...this.children].some((child) => isMessage(child) && child.hasUpdated === false)) {
			this._seekLater(id);
			this._goNextFrame(id);
			return;
		}
		this._stopSeeking();
		if (!this._scrolls) {
			message.scrollIntoView({ block: 'center', behavior: this._behavior() });
			this._current = message;
			this._rove();
			message._point();
			return;
		}
		const scroller = this._activeScroller();
		const top = this._topFor(message, scroller);
		// Away from the end, which the messages that still draw would pull it back to.
		if (top < scroller.scrollHeight - scroller.clientHeight - AT_END_PX) this._atEnd = false;
		// The place there was still says how far older messages moved the view.
		if (!this._place) this._rememberPlace();
		this._scrollToMessage(message, scroller, this._fresh ? 'auto' : this._behavior());
		this._current = message;
		this._rove();
		message._point();
	}

	/** Scrolls to the latest message. */
	scrollToLatest(): void {
		this._stopSeeking();
		this._stopGoing();
		this._opening = false;
		this._readerAt = -Infinity;
		// Before it has rendered it opens there, also when a messenger it goes in
		// makes it scrollable. Not in view it is there at once.
		if (!this.hasUpdated) {
			this._toLatest = true;
			return;
		}
		if (!this._scrolls) {
			this._lastShown()?.scrollIntoView({ block: 'end', behavior: this._behavior() });
			return;
		}
		const scroller = this._activeScroller();
		if (!scroller.clientHeight) {
			this._atEnd = true;
			this._toLatest = false;
			return;
		}
		this._toLatest = scroller.scrollTop < scroller.scrollHeight - scroller.clientHeight - 1;
		scroller.scrollTo({ top: scroller.scrollHeight, behavior: this._behavior() });
	}


	// # Tab order and focus

	/** The message the user was at last, where Tab comes back into the list. */
	private _current: NLDDMessage | null = null;
	/** The message with the focus, still as it goes: no focusout says so then. */
	private _focused: NLDDMessage | null = null;
	/** The messages Tab goes to, in order, as they were before a change: where
	 *  the one with the focus stood, when it goes. */
	private _order: NLDDMessage[] = [];
	/** The message the focus left to nothing, in this task, and what in it had
	 *  the focus. */
	private _leftFrom: NLDDMessage | null = null;
	private _leftFromElement: Element | null = null;
	private _leftFromChild: Element | null = null;
	private _latestHadFocus = false;

	/** The messages that Tab and the arrows go to. */
	private _stops(): NLDDMessage[] {
		return [...this.children].filter((child): child is NLDDMessage => isMessage(child) && !child.hidden);
	}

	/** The stops that are messages to read: not someone who is typing, which
	 *  goes as soon as the message comes. */
	private _readable(): NLDDMessage[] {
		return this._stops().filter((message) => !isTyping(message));
	}

	/** The message of the list that an event in `path` happened in. */
	private _messageIn(path: EventTarget[]): NLDDMessage | undefined {
		return path.find((node): node is NLDDMessage => isMessage(node as Element) && (node as Element).parentElement === this);
	}

	/** Makes the list one stop for Tab: the message the user was at last, or
	 *  else the newest. The others are left out of the Tab order whole, with
	 *  what is in them; the arrows go there. */
	private _rove(): void {
		if (this._current?.parentElement !== this) this._current = null;
		const stops = this._stops();
		const stop = this._current && stops.includes(this._current) ? this._current : stops.at(-1);
		const active = deepActiveElement();
		for (const child of this.children) {
			if (!isMessage(child)) continue;
			child._tabStop = child === stop;
			if (child === stop) child.removeAttribute('tabindex');
			else child.tabIndex = -1;
		}
		this._hasTabStop = Boolean(stop);
		// Chromium drops the focus in a host that loses its tabindex.
		if (active instanceof HTMLElement && active.isConnected && !active.matches(':focus')) focusAsLastInput(active, { preventScroll: true });
	}

	/** Makes `message` the stop and puts the focus on it, in view. */
	private _moveFocusTo(message: NLDDMessage): void {
		this._current = message;
		this._rove();
		message.focus({ preventScroll: true });
		message.scrollIntoView({ block: 'nearest' });
	}

	private _handleFocusIn = (event: FocusEvent): void => {
		const message = this._messageIn(event.composedPath());
		this._focused = message ?? null;
		// Now, not later: the app may take it out in the same go.
		if (message) this._order = this._readable();
		if (!message || message === this._current) return;
		this._current = message;
		// Not in the middle of handing the focus over.
		queueMicrotask(() => this._rove());
	};

	private _handleFocusOut = (event: FocusEvent): void => {
		if (event.relatedTarget instanceof Node) {
			if (!isWithin(event.relatedTarget, this)) this._focused = null;
			return;
		}
		// A move takes the focus too. Within this task the message that had it is
		// known, for the mutations to give it back.
		this._leftFrom = this._focused;
		const path = event.composedPath();
		this._leftFromElement = path[0] as Element;
		// The element of the message in its own light DOM it was in.
		this._leftFromChild = (path.find((node) => node instanceof Element && node.parentElement === this._focused) as Element | undefined) ?? null;
		setTimeout(() => {
			this._leftFrom = null;
			this._leftFromElement = null;
			this._leftFromChild = null;
		});
		// To nothing, such as a click on text beside the list: let go once it is
		// clear the focus left. A message taken out keeps it, for the focus to go
		// on; a window left behind keeps the focus where it was.
		queueMicrotask(() => {
			const focused = this._focused;
			if (!focused || focused.parentNode !== this) return;
			const active = deepActiveElement();
			if (!active || !isWithin(active, this)) this._focused = null;
		});
	};

	/** @internal Puts the focus where Tab comes into the list: for an
	 *  nldd-messenger with nothing else to focus. Out of view, the stop gives
	 *  way to the first message the reader sees, so the focus stays where they
	 *  read. */
	_focusStop(): boolean {
		let stop = this._stops().find((message) => message._tabStop);
		if (stop && !this._inView(stop)) {
			const seen = this._stops().find((message) => this._inView(message));
			if (seen) {
				this._current = seen;
				this._rove();
				stop = seen;
			}
		}
		if (stop) {
			stop.focus({ preventScroll: true });
			return true;
		}
		// Without a message, a scroller is the stop, also before it renders so.
		if (!this._scrolls || !this._scroller) return false;
		this._scroller.tabIndex = 0;
		focusAsLastInput(this._scroller, { preventScroll: true });
		return true;
	}

	/** Whether some of `message` shows, in the scroller and in the window. */
	private _inView(message: NLDDMessage): boolean {
		const rect = message.getBoundingClientRect();
		const area = this._scrolls ? this._scroller.getBoundingClientRect() : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
		return rect.height > 0 && rect.bottom > Math.max(area.top, 0) && rect.top < Math.min(area.bottom, window.innerHeight);
	}

	/** The focus was on a message that went: it goes to a message with its id,
	 *  as when the app draws them all anew, or else to the message that now
	 *  stands in its place, or the one before it if it was the last, or else
	 *  into the list. Someone who is typing does not count: the focus goes past
	 *  it to the message before. A message the app asked the focus for, which
	 *  waits to render, gets it. */
	private _focusAfterGone(place: number, id: string): void {
		if (focusWaits()) return;
		const stops = this._readable();
		const same = id ? stops.find((message) => message.id === id) : undefined;
		const to: NLDDMessage | undefined = same ?? stops[place < 0 ? stops.length - 1 : Math.min(place, stops.length - 1)];
		if (to) this._moveFocusTo(to);
		else if (!this._focusStop()) {
			// Nothing in it takes the focus: the list itself does, until it leaves.
			focusUntilBlur(this, { preventScroll: true });
		}
	}

	/** @internal Whether a message is where Tab comes in, so the scroller needs
	 *  no stop of its own. */
	@state()
	_hasTabStop = false;

	/** @internal Whether the scroller has the focus: it keeps its stop, so the
	 *  focus stays where it is when a message comes in. */
	@state()
	_scrollerFocused = false;

	/** @internal */
	_handleScrollerFocus = (): void => {
		this._scrollerFocused = true;
	};

	/** @internal */
	_handleScrollerBlur = (): void => {
		// The window lost the focus, not the scroller: it keeps its tabindex.
		if (this.shadowRoot?.activeElement === this._scroller) return;
		this._scrollerFocused = false;
	};


	// # Keys and clicks

	/** When the reader pressed a key to go up. */
	private _upAt = -Infinity;
	private _upTimer = 0;

	/** A scroll key the reader presses, unless what has focus takes it: a
	 *  field, a menu that moves through its items, a button that Space presses,
	 *  or a popover of a message, which stands above the list. */
	private _handleKeydown = (event: KeyboardEvent): void => {
		if (event.defaultPrevented) return;
		if (event.key === 'Escape') {
			this._backToMessage(event);
			return;
		}
		if (this._goByKey(event)) event.preventDefault();
		else {
			if (!SCROLL_KEYS.includes(event.key)) return;
			const path = event.composedPath();
			if (this._takenElsewhere(path)) return;
			const target = path[0];
			if (event.key === ' ' && target instanceof HTMLElement && target.matches('button, [role="button"]')) return;
		}
		this._handleReaderScroll();
		// Safari drops the scroll of a key when what is in view changes meanwhile,
		// as it does with every part of an answer: the key says it all. Only when
		// there is anything above to go to.
		const up = UP_KEYS.includes(event.key) || (event.key === ' ' && event.shiftKey);
		if (up && this._activeScroller().scrollTop > 0) {
			this._upAt = performance.now();
			this._atEnd = false;
			// The end may still be in view once the key is done, as in a list that
			// is less than a line too long.
			clearTimeout(this._upTimer);
			this._upTimer = window.setTimeout(() => {
				// The clock can be a little coarse: the key is past when this runs.
				this._upAt = -Infinity;
				this._handleScroll();
			}, HANDS_OFF_MS);
		}
	};

	/** Whether another control takes the key of an event in `path`: a popover
	 *  that is open, or a field. */
	private _takenElsewhere(path: EventTarget[]): boolean {
		if (path.some((node) => node instanceof Element && node.matches(':popover-open'))) return true;
		const target = path[0];
		return target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'));
	}

	/** Whether the reader just pressed a key to go up, though they may still be
	 *  at the end. */
	private _goesUp(): boolean {
		return performance.now() - this._upAt < HANDS_OFF_MS;
	}

	/** The arrows, Home and End on a message go to another one. At the first or
	 *  the last, an arrow scrolls as it would. */
	private _goByKey(event: KeyboardEvent): boolean {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
		if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return false;
		const target = event.composedPath()[0];
		if (!(target instanceof HTMLElement) || !target.classList.contains('message')) return false;
		const from = (target.getRootNode() as ShadowRoot).host;
		const stops = this._stops();
		const at = stops.indexOf(from as NLDDMessage);
		if (at < 0) return false;
		const to = { ArrowUp: stops[at - 1], ArrowDown: stops[at + 1], Home: stops[0], End: stops.at(-1) }[event.key];
		if (!to || to === from) return false;
		this._moveFocusTo(to);
		return true;
	}

	/** Escape on what is in a message puts the focus back on the message, for
	 *  the arrows. Not while it is edited, nor from a menu or a popover. */
	private _backToMessage(event: KeyboardEvent): void {
		const path = event.composedPath();
		const message = this._messageIn(path);
		if (!message || message.editing || message._menuOpen || message._reactionsOpen) return;
		if (this._takenElsewhere(path)) return;
		const target = path[0];
		if (!(target instanceof HTMLElement) || target.classList.contains('message')) return;
		event.preventDefault();
		message.focus();
	}

	/** A quote that links to a message in the list. Any other link, and a click
	 *  that opens one elsewhere, goes as the browser takes it. */
	private _handleClick = (event: MouseEvent): void => {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const path = event.composedPath();
		const link = path.find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
		if (!link || !path.some((node) => node instanceof Element && node.localName === 'nldd-message-quote')) return;
		const href = link.getAttribute('href') ?? '';
		if (!href.startsWith('#') || href.length < 2) return;
		event.preventDefault();
		this.goToMessage(href.slice(1));
	};


	// # Going to a message

	/** The message a quote links to that has not loaded yet, and the first
	 *  message there was when it was asked for. */
	private _seeking: string | null = null;
	private _seekFrom: Element | null = null;
	private _seekFrame = 0;
	/** The message it scrolls to, until it is there. */
	private _going: Going | null = null;
	private _goingTimer = 0;
	/** Whether the messages are of a conversation that just opened: a scroll in
	 *  it has nothing to start from. */
	private _fresh = false;

	private _messageById(id: string): NLDDMessage | null {
		return this.querySelector<NLDDMessage>(`:scope > nldd-message#${CSS.escape(id)}`);
	}

	/** Goes to the message with this id later: once older messages came, or
	 *  once the list or the message can be scrolled to. */
	private _seekLater(id: string): void {
		this._seeking = id;
		this._seekFrom = this._firstItem;
	}

	/** The first message or marker: older ones come before it. Not the first
	 *  child, as a framework such as Alpine keeps a `<template>` in front. */
	private get _firstItem(): Element | null {
		return [...this.children].find((child) => isMessage(child) || child.localName === 'nldd-message-list-marker') ?? null;
	}

	private _stopSeeking(): void {
		this._seeking = null;
		this._seekFrom = null;
	}

	/** Once in the next frame, however often it is asked before that. */
	private _goNextFrame(id: string): void {
		cancelAnimationFrame(this._seekFrame);
		this._seekFrame = requestAnimationFrame(() => {
			if (this._seeking === id) this.goToMessage(id);
		});
	}

	/** Older messages came while it looks for one: there now, or ask again. */
	private _seek(): void {
		const id = this._seeking;
		if (!id || this._firstItem === this._seekFrom) return;
		// Once the place of the reader is kept, so the scroll starts from there.
		this._goNextFrame(id);
	}

	/** Where `scroller` has the message in the middle, or its start in view when
	 *  it is taller, as far as it can scroll. */
	private _topFor(message: NLDDMessage, scroller: HTMLElement, start = false): number {
		const room = scroller.clientHeight - message.getBoundingClientRect().height;
		// At the start with the room above it that the first message has.
		const top = start
			? this._startTopOf(message, scroller)
			: this._offsetOf(message, scroller) - Math.max(0, room) / 2;
		return Math.max(0, Math.min(top, scroller.scrollHeight - scroller.clientHeight));
	}

	private _scrollToMessage(message: NLDDMessage, scroller: HTMLElement, behavior: ScrollBehavior, start = false): void {
		const top = this._topFor(message, scroller, start);
		this._going = { message, scroller, top, start };
		scroller.scrollTo({ top, behavior });
		if (this._hasArrived(this._going)) this._arrive();
		else this._watchGoing();
	}

	private _hasArrived({ scroller, top }: Going): boolean {
		return Math.abs(scroller.scrollTop - top) <= 1;
	}

	/** At the message: from here the place of the reader is kept again. */
	private _arrive(): void {
		const scroller = this._activeScroller();
		this._stopGoing();
		// Hidden, nothing has a size to tell where the reader is.
		if (!scroller.clientHeight) return;
		this._atEnd = this._atLatestEnd(scroller);
		this._range = scroller.scrollHeight - scroller.clientHeight;
		this._rememberPlace();
	}

	private _stopGoing(): void {
		clearTimeout(this._goingTimer);
		this._going = null;
	}

	/** A scroll that stopped on its way, or never started, as in WebKit when the
	 *  messages just changed: it jumps the rest. The reader who scrolls has
	 *  ended it already. */
	private _watchGoing(): void {
		clearTimeout(this._goingTimer);
		const going = this._going;
		if (!going) return;
		const from = going.scroller.scrollTop;
		this._goingTimer = window.setTimeout(() => {
			if (going.scroller.scrollTop !== from) {
				this._watchGoing();
				return;
			}
			going.scroller.scrollTop = going.top;
			this._arrive();
		}, STOPPED_MS);
	}

	private _behavior(): ScrollBehavior {
		return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
	}


	// # The pane

	private _fade = new ScrollFadeController(this, () => this._scroller);
	private _mutations: MutationObserver | null = null;
	private _resize: ResizeObserver | null = null;
	private _intersection: IntersectionObserver | null = null;
	/** The pane an nldd-messenger lends on a low screen, where the messages and
	 *  the field scroll as one. */
	private _lent: HTMLElement | null = null;
	/** Put back in the page, which starts its scroller at the top again. */
	private _reattached = false;

	/** Whether it has a size to scroll in: not in a pane that is not shown. */
	private _isShown(): boolean {
		return this._scrolls ? this._activeScroller().clientHeight > 0 : this._items.getClientRects().length > 0;
	}

	/** What scrolls the messages: the pane of the list, or the one it was lent. */
	private _activeScroller(): HTMLElement {
		return this._lent ?? this._scroller;
	}

	/** Whether the list is in the pane, straight or through the slots it is
	 *  passed along. */
	private _inLent(pane: HTMLElement): boolean {
		for (let slot = this.assignedSlot; slot; slot = slot.assignedSlot) {
			if (pane.contains(slot)) return true;
		}
		return false;
	}

	/** @internal Looks again for the nldd-messenger it is in: its parent, or
	 *  the one whose slot it ends up in through the slots of the app. Asked, not
	 *  remembered, so a list that moves on never keeps the one it left. */
	_findMessenger(): void {
		let slot = this.assignedSlot;
		while (slot?.assignedSlot) slot = slot.assignedSlot;
		const host = slot ? (slot.getRootNode() as ShadowRoot).host : this.parentElement;
		this._messenger = host?.localName === 'nldd-messenger' ? host as NLDDMessenger : null;
	}

	/** @internal The messenger that lends its pane was moved in the DOM, and its
	 *  pane started at the top again: the place of the reader goes back. */
	_paneMoved(): void {
		this._reattached = true;
		this._handleResize();
	}

	/** @internal Scrolls the messages in `scroller` instead of its own pane, or
	 *  in its own again with null. The nldd-messenger lends its pane on a low
	 *  screen. */
	_scrollIn(scroller: HTMLElement | null): void {
		if (scroller === this._lent) return;
		this._listenTo(this._lent, false);
		this._lent = scroller;
		this._listenTo(scroller, true);
		this._handleResize();
	}

	/** Follows the scroll of a lent pane, and the reader who scrolls it: its
	 *  scrollbar and the field in it are not in the list. */
	private _listenTo(pane: HTMLElement | null, listen: boolean): void {
		if (!pane) return;
		const method = listen ? 'addEventListener' : 'removeEventListener';
		pane[method]('scroll', this._handleScroll, { passive: true });
		for (const type of ['wheel', 'touchstart', 'touchmove', 'pointerdown']) pane[method](type, this._handleReaderScroll, { passive: true });
	}

	private _watch(): void {
		this._mutations?.disconnect();
		this._mutations = new MutationObserver(this._handleMutations);
		this._mutations.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: WATCHED_ATTRIBUTES, attributeOldValue: true });
		this._resize?.disconnect();
		this._resize = new ResizeObserver(this._handleResize);
		this._resize.observe(this._items);
		this._resize.observe(this._scroller);
		this._intersection?.disconnect();
		this._intersection = new IntersectionObserver(this._handleIntersection);
		this._latest = null;
		this._readSurface();
		this._group();
		// The message the app went to before the list was in the page.
		const id = this._seeking;
		this._follow();
		if (id && this._messageById(id)) this._goNextFrame(id);
	}

	/** @internal Looks which surface the list stands on. Called again by an
	 *  nldd-messenger that gets another one. */
	_readSurface(): void {
		const style = getComputedStyle(this);
		const surface = style.getPropertyValue('--context-background-color').trim();
		this._onTinted = surface !== '' && surface === style.getPropertyValue('--semantics-surfaces-tinted-background-color').trim();
	}

	private _overflows(): boolean {
		return overflowsBlock(this._scroller);
	}

	/** @internal Also called by an nldd-messenger as its height or its field changes. */
	_handleResize = (): void => {
		if (!this._items) return;
		this._follow();
		// The message the app went to while the list was not in view.
		if (this._seeking && this._isShown() && this._messageById(this._seeking)) this._goNextFrame(this._seeking);
		this._fade.release();
		clearTimeout(this._askTimer);
		this._askTimer = window.setTimeout(() => this._askForOlder(), AT_REST_MS);
	};


	// # Following the reader

	/** The reader scrolls themselves: a message that loads late no longer moves
	 *  the view, and neither does the way to the latest. */
	private _handleReaderScroll = (): void => {
		this._readerAt = performance.now();
		this._stopSeeking();
		this._stopGoing();
		this._toLatest = false;
		this._opening = false;
	};

	/** Asked for the latest before it rendered, without a scroller yet: a
	 *  messenger it comes in through a slot may still make it scroll. */
	private _latestAsked = false;
	/** Until it first has messages to show: it opens at the new ones. */
	private _opening = false;
	/** Whether it scrolls to the latest message as asked, which an answer that
	 *  grows meanwhile moves further on. */
	private _toLatest = false;
	/** When the reader last scrolled themselves, and when a message was last
	 *  drawn anew. */
	private _readerAt = -Infinity;
	private _redrawnAt = -Infinity;
	/** Where the scroller was when it was last at the end. */
	private _endTop = 0;
	private _handsOffTimer = 0;
	/** The latest message or marker that takes up room, which the button follows. */
	private _latest: Element | null = null;
	/** How far the scroller could scroll when it was last looked at. */
	private _range = 0;
	/** What a reader who scrolled back has at the top of the view. */
	private _place: Place | null = null;
	/** The latest message that came in of someone else: one that is too long to
	 *  fit is read from its start. One of a conversation that opens is not. */
	private _readFrom: NLDDMessage | null = null;
	/** The first of the messages that `_newCount` counts. */
	private _firstNew: NLDDMessage | null = null;
	/** Whether the older messages were asked for, and have not come yet. */
	private _asked = false;
	private _askTimer = 0;

	/** Puts the view where the reader is: at the latest message, or on what they
	 *  read, whatever came in or grew above it. */
	private _follow(): void {
		if (!this._scrolls) {
			this._atEnd = true;
			this._scrollsItself = false;
			this._opening = false;
			return;
		}
		const scroller = this._activeScroller();
		// Hidden, as in a tab or a pane that is not shown: nothing has a size,
		// and the place of the reader waits until it shows again.
		if (!scroller.clientHeight) return;
		const reattached = this._reattached;
		this._reattached = false;
		this._watchLatest();
		// Someone who is typing is no conversation to open yet.
		if (this._opening && [...this.children].some(isReadable)) this._openAtNew(scroller);
		if (!this._seeking) this._fresh = false;
		const going = this._going?.message.parentElement === this ? this._going : null;
		if (going) {
			// What changed size above the view stays out of it, and the scroll jumps
			// to where the message is now. Unless something moved it is left alone:
			// every scroll ends the one before.
			const held = this._holdPlace(scroller, reattached);
			if (held || going.scroller !== scroller || Math.abs(this._topFor(going.message, scroller, going.start) - going.top) >= 1) {
				this._scrollToMessage(going.message, scroller, 'auto', going.start);
			}
		} else if (this._toLatest && !this._atEnd) {
			// The end moved on while it scrolled there: it jumps the rest, as a
			// scroll that starts anew with every line would not get there.
			if (scroller.scrollHeight - scroller.clientHeight !== this._range) this._pin(scroller);
		} else if (this._atEnd) this._pin(scroller, true);
		else this._holdPlace(scroller, reattached);
		if (this._going && !going) this._stopGoing();
		this._range = scroller.scrollHeight - scroller.clientHeight;
		// The end can come into view without a scroll: the view grows, what is
		// under it goes, or another element scrolls the messages now.
		if (!this._going && !this._atEnd && !this._goesUp() && this._atLatestEnd(scroller)) {
			this._atEnd = true;
			this._toLatest = false;
		}
		this._scrollsItself = this._overflows();
		this._rememberPlace();
	}

	/** Where `element` stands in what `scroller` scrolls, wherever that is now. */
	private _offsetOf(element: Element, scroller: Element): number {
		return element.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
	}

	/** Where `scroller` has the start of `element` at the top of the view, with
	 *  the room above it that the first message has: the padding of the list's
	 *  own pane, which stays around the messages in a lent one too. */
	private _startTopOf(element: Element, scroller: Element): number {
		return this._offsetOf(element, scroller) - parseFloat(getComputedStyle(this._scroller).paddingTop);
	}

	/** Remembers the first message in view, for a reader who scrolled back. */
	private _rememberPlace(): void {
		const from = this._place?.element;
		this._place = null;
		if (this._atEnd) return;
		const scroller = this._activeScroller();
		const element = this._firstInView(scroller.getBoundingClientRect().top, from);
		if (!element) return;
		this._place = { scroller, scrollTop: scroller.scrollTop, element, offset: this._offsetOf(element, scroller) };
	}

	/** The first message that reaches below `top`. The search starts at `from`,
	 *  the one found the time before, or else at the newest, where a reader mostly
	 *  is: a long conversation is not measured from its start on every scroll. One
	 *  that is hidden has no place to keep. */
	private _firstInView(top: number, from?: Element): Element | undefined {
		const children = [...this.children];
		const rect = (index: number) => children[index].getBoundingClientRect();
		let index = from?.parentElement === this ? children.indexOf(from) : children.length - 1;
		while (index > 0 && rect(index).height === 0) index--;
		if (index < 0) return undefined;
		const start = rect(index);
		if (start.height > 0 && start.bottom > top) {
			for (let before = index - 1; before >= 0; before--) {
				const { height, bottom } = rect(before);
				if (height === 0) continue;
				if (bottom <= top) break;
				index = before;
			}
			return children[index];
		}
		for (let after = index + 1; after < children.length; after++) {
			const { height, bottom } = rect(after);
			if (height > 0 && bottom > top) return children[after];
		}
		return undefined;
	}

	/** Moves the view along with what the reader has at the top of it. Returns
	 *  whether it had to. */
	private _holdPlace(scroller: HTMLElement, reattached: boolean): boolean {
		const place = this._place;
		if (place?.element.parentElement !== this) return false;
		const shift = this._offsetOf(place.element, scroller) - place.offset;
		// On a low screen another element scrolls, from its start.
		if (place.scroller !== scroller || reattached) scroller.scrollTop = place.scrollTop + shift;
		// Only when needed: it ends a scroll that is still rolling on.
		else if (Math.abs(shift) >= 1) scroller.scrollTop += shift;
		else return false;
		return true;
	}

	/** @internal Called by a message that opens its text: the view keeps it
	 *  where it is, also at the end, which would otherwise follow the text down. */
	_holdAt(message: NLDDMessage): void {
		if (!this._scrolls) return;
		this._stopGoing();
		this._atEnd = false;
		this._toLatest = false;
		const scroller = this._activeScroller();
		this._place = { scroller, scrollTop: scroller.scrollTop, element: message, offset: this._offsetOf(message, scroller) };
	}

	/** @internal Whether the view is held on a message after this one, which a
	 *  change in its height does not move. */
	_holdsAfter(message: NLDDMessage): boolean {
		const element = this._place?.element;
		return Boolean(this._scrolls && element && element.parentElement === this && message.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
	}

	/** Puts a marker for the new messages at the top of the view, when they do
	 *  not all fit under it: the reader starts where they left off. */
	private _openAtNew(scroller: HTMLElement): void {
		// By its property: a framework sets that, and the attribute follows only
		// once the marker has drawn itself.
		const marker = [...this.children].find((child): child is NLDDMessageListMarker => child.localName === 'nldd-message-list-marker'
			&& (child as NLDDMessageListMarker).variant === 'new');
		// The messages draw themselves after the list: it opens once they did.
		if (marker && !marker.hasUpdated) return;
		this._opening = false;
		// A hidden marker is not there: shown later, it moves nothing.
		if (!marker?.checkVisibility()) return;
		const top = this._startTopOf(marker, scroller);
		if (top >= scroller.scrollHeight - scroller.clientHeight) return;
		scroller.scrollTop = top;
		this._atEnd = false;
		this._rememberPlace();
	}

	/** Puts the view at the end, once the reader leaves the scroll alone: they may
	 *  be on their way up. With `fromStart`, a message of someone else that no
	 *  longer fits stops it at its start. */
	private _pin(scroller: HTMLElement, fromStart = false): void {
		clearTimeout(this._handsOffTimer);
		const wait = this._readerAt + HANDS_OFF_MS - performance.now();
		if (wait > 0) {
			this._handsOffTimer = window.setTimeout(this._handleResize, wait);
			return;
		}
		if (fromStart && this._stopAtStart(scroller)) return;
		scroller.scrollTop = scroller.scrollHeight;
		this._endTop = scroller.scrollTop;
	}

	/** Puts the start of the latest message at the top of the view, when it came
	 *  in of someone else and the end would take its start out of view: a long
	 *  answer is read from its first line. It stays there as the message grows.
	 *  Returns whether it did. */
	private _stopAtStart(scroller: HTMLElement): boolean {
		const latest = this._lastShown();
		if (!latest || latest !== this._readFrom) return false;
		const top = this._startTopOf(latest, scroller);
		// Its start went out of view before, or the end still shows it.
		if (top < scroller.scrollTop - 1 || top >= scroller.scrollHeight - scroller.clientHeight) return false;
		scroller.scrollTop = top;
		this._atEnd = false;
		this._rememberPlace();
		return true;
	}

	/** The latest message or marker that takes up room: one that is hidden, such
	 *  as someone who stopped typing, is not there to read. */
	private _lastShown(): Element | null {
		let latest = this.lastElementChild;
		while (latest && !latest.getBoundingClientRect().height) latest = latest.previousElementSibling;
		return latest;
	}

	/** Whether the end of the latest message is in view, or within a line of it.
	 *  A long one, such as an answer that is still coming, you can read from
	 *  its start without the list following it. */
	private _atLatestEnd(scroller: HTMLElement): boolean {
		const latest = this._lastShown();
		if (!latest) return true;
		return latest.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom < AT_END_PX;
	}

	/** Has the browser tell whether the latest message is in view. Until it has
	 *  told about a new one, what it said about the one before stands. */
	private _watchLatest(): void {
		const latest = this._lastShown();
		if (latest === this._latest) return;
		if (this._latest) this._intersection?.unobserve(this._latest);
		this._latest = latest;
		if (latest) this._intersection?.observe(latest);
		else this._latestInView = true;
	}

	private _handleIntersection = (entries: IntersectionObserverEntry[]): void => {
		const entry = entries.findLast(({ target }) => target === this._latest);
		if (!entry) return;
		this._latestInView = entry.isIntersecting;
		if (entry.isIntersecting) this._clearNew();
	};

	/** Whether a scroll is one someone chose, also with the keyboard elsewhere or
	 *  a screen reader. The browser scrolls by itself when messages come in, or
	 *  when one is drawn anew, as an app does with every part of an answer. */
	private _isChosen(settled: boolean): boolean {
		const now = performance.now();
		return now - this._readerAt < HANDS_OFF_MS || (settled && now - this._redrawnAt > REDRAWN_MS);
	}

	/** @internal */
	_handleScroll = (): void => {
		const scroller = this._activeScroller();
		// With a message or a line more than last time it is the content that
		// moved, and `_handleResize` follows it later in this frame.
		const settled = scroller.scrollHeight - scroller.clientHeight === this._range;
		if (this._going) {
			// Until it is there the end says nothing: it may start from it.
			if (this._hasArrived(this._going)) this._arrive();
			else this._watchGoing();
		} else if (!this._goesUp() && this._atLatestEnd(scroller)) {
			this._atEnd = true;
			this._toLatest = false;
			this._endTop = Math.max(this._endTop, scroller.scrollTop);
		} else if (this._atEnd) {
			// By how far the reader went, not by how far the end moved on meanwhile.
			if (scroller.scrollTop < this._endTop - AT_END_PX && this._isChosen(settled)) this._atEnd = false;
			else this._pin(scroller, true);
		}
		if (settled) this._rememberPlace();
		if (!this._atEnd) this._askForOlder();
	};

	private _goToEnd(): void {
		this._stopSeeking();
		this._stopGoing();
		this._readerAt = -Infinity;
		this._atEnd = true;
	}

	/** @internal Goes to the first of the new messages that the button counts,
	 *  with its start at the top, so the reader reads on from there. */
	_goToNew(): void {
		const first = this._firstNew;
		const scroller = this._activeScroller();
		if (!this._scrolls || first?.parentElement !== this || !first.checkVisibility() || !scroller.clientHeight) {
			this.scrollToLatest();
			return;
		}
		this._stopSeeking();
		this._stopGoing();
		this._toLatest = false;
		this._opening = false;
		this._readerAt = -Infinity;
		// Counted: what comes after it is the latest, which the button goes to next.
		this._clearNew();
		this._scrollToMessage(first, scroller, this._behavior(), true);
	}

	/** @internal Keeps a press on the button to the latest from moving focus. For
	 *  someone who is typing, it would close the keyboard of a phone. */
	_handleLatestPress(event: MouseEvent): void {
		event.preventDefault();
	}

	private _clearNew(): void {
		this._newCount = 0;
		this._firstNew = null;
	}

	/** Fires `load-more` near the first message, or when they all fit: once,
	 *  until older ones came or the reader went away and back. */
	private _askForOlder(): void {
		const scroller = this._activeScroller();
		// One that takes up room: a hidden one has no place.
		const shown = [...this.children].some((child) => child.getBoundingClientRect().height);
		if (!this._scrolls || this.loadingOlder || !shown || !scroller.clientHeight) return;
		const start = this._items.getBoundingClientRect().top;
		// All in view: there is nothing to scroll that could ask for them.
		const near = !overflowsBlock(scroller) || scroller.getBoundingClientRect().top - start < NEAR_START_PX;
		if (near && !this._asked) this.dispatchEvent(new CustomEvent('load-more', { bubbles: true, composed: true, detail: { id: '' } }));
		this._asked = near;
	}


	// # Incoming messages

	/** @internal The messages of others that came in while the reader was
	 *  further up, for the button to the latest. */
	@state()
	_newCount = 0;

	/** @internal What the live region says: the new messages of someone else. */
	@state()
	_announcements: string[] = [];

	private _toAnnounce: NLDDMessage[] = [];
	/** The answer whose step is to be said next, and the wait before it may. */
	private _statusOf: NLDDMessage | null = null;
	private _statusTimer = 0;

	private _handleMutations = (records: MutationRecord[]): void => {
		if (records.some(({ target, removedNodes }) => target !== this && removedNodes.length)) this._redrawnAt = performance.now();
		const added = new Set<Node>();
		// Taken out before it was put in: it was there already, and is moved.
		const moved = new Set<Node>();
		const finished: NLDDMessage[] = [];
		const arrivedAfterAll: NLDDMessage[] = [];
		let regroup = false;
		// Whether the message with the focus went.
		const active = deepActiveElement();
		const lost = focusIsNowhere() || !active!.isConnected;
		let gone = false;
		// Whether it was moved, which takes the focus away too.
		let back = false;
		for (const { type, target, addedNodes, removedNodes, attributeName, oldValue } of records) {
			if (type === 'childList') {
				if (target !== this) continue;
				regroup = true;
				for (const node of removedNodes) if (!added.has(node)) moved.add(node);
				for (const node of addedNodes) added.add(node);
				if (this._focused && [...removedNodes].includes(this._focused) && this._focused.parentNode !== this && lost) gone = true;
				const left = this._focused ?? this._leftFrom;
				if (left && [...removedNodes].includes(left) && left.parentNode === this && lost) back = true;
			} else if (isMessage(target as Element) && target.parentNode === this) {
				const message = target as NLDDMessage;
				if (attributeName === 'hidden' && message === this._focused && message.hidden && (lost || isWithin(active!, message))) gone = true;
				if (attributeName === 'unsent') {
					if (oldValue !== null && !message.hasAttribute('unsent')) arrivedAfterAll.push(message);
				} else if (attributeName === 'busy-text') this._announceStatus(message);
				else if (attributeName !== 'busy') regroup = true;
				else if (oldValue !== null && !message.hasAttribute('busy')) finished.push(message);
			} else if (attributeName === 'hidden' && target.parentNode === this) regroup = true;
		}
		const arrived = new Set([...added].filter((node) => !moved.has(node)));
		const complete = finished.filter((message) => !arrived.has(message));
		const received = arrived.size ? this._receive(arrived) : [];
		complete.push(...received);
		// Sent again, it arrived as the latest: the reader goes along, as with a new
		// one. Moved alone it is no news.
		const last = [...this.children].findLast((child) => !isTyping(child));
		if (arrivedAfterAll.includes(last as NLDDMessage) && (last as NLDDMessage).outgoing) {
			this._goToEnd();
			requestAnimationFrame(this._handleResize);
		}
		// While the messages do not fill the list, nothing changes size.
		if (added.size) requestAnimationFrame(this._handleResize);
		this._announce(complete, received);
		for (const node of arrived) if (isMessage(node as Element)) this._announceStatus(node as NLDDMessage);
		if (regroup) this._group();
		if (gone) this._focusAfterGone(this._order.indexOf(this._focused!), this._focused!.id);
		else if (back) {
			// Back where it was in the message, such as in the field of an edit.
			const message = (this._focused ?? this._leftFrom)!;
			const element = this._leftFromElement;
			if (!message.hidden && !focusWaits()) {
				// What drew itself anew, as the text of an editor, gives the focus to
				// what it is in, as that editor.
				const to = element && !element.isConnected ? this._leftFromChild : element;
				if (to instanceof HTMLElement && to !== message && to.isConnected && isWithin(to, message)) to.focus({ preventScroll: true });
				// The message itself knows where its own focus goes.
				const active = deepActiveElement();
				if (!active || active === message || !isWithin(active, to ?? message)) message.focus({ preventScroll: true });
			}
		}
		this._order = this._readable();
		if (arrived.size) this._seek();
	};

	/** Sorts what came in: what has only new elements after it is new itself, and
	 *  the rest is older. Someone who is typing stays last, so what comes in
	 *  before a `busy` message without text there is new too. Returns the
	 *  messages that are complete as they come. */
	private _receive(added: Set<Node>): NLDDMessage[] {
		const children = [...this.children];
		// Nothing was there to read, or only someone who is typing: a conversation
		// opens, and what comes in is no news.
		if (!children.some((child) => !added.has(child) && isMessage(child) && !isTyping(child))) {
			// What was counted came in the conversation before, and so did the message
			// it still scrolled to.
			this._clearNew();
			this._fresh = true;
			this._stopGoing();
			this._asked = false;
			// The message a quote linked to in the conversation before is not in this
			// one. One the app goes to in this one places the view.
			if (this._seekFrom && this._seekFrom.parentElement !== this) this._stopSeeking();
			this._readFrom = null;
			if (this._seeking) return [];
			this._goToEnd();
			this._opening = true;
			return [];
		}
		const known = children.findLastIndex((child) => !added.has(child) && !isTyping(child));
		const fresh = children.slice(known + 1).filter((child): child is NLDDMessage => added.has(child) && isMessage(child));
		if (children.slice(0, known + 1).some((child) => added.has(child))) this._asked = false;
		// The reader wrote it, so that is where they are now.
		if (fresh.some((message) => message.outgoing)) this._goToEnd();
		const last = fresh.at(-1);
		if (last) this._readFrom = last.outgoing ? null : last;
		return fresh.filter((message) => !message.busy);
	}

	private _announce(messages: NLDDMessage[], received: NLDDMessage[]): void {
		const others = messages.filter((message) => !message.outgoing && !message.hidden);
		if (!others.length) return;
		if (!this._atEnd) {
			// One that starts in view was seen, such as an answer the view stopped
			// at. Not one that just came while a key scrolls up: that takes it out of
			// view. An answer that was there and is now done, the reader may be reading.
			const bottom = this._activeScroller().getBoundingClientRect().bottom;
			const unseen = others.filter((message) => (this._goesUp() && received.includes(message)) || message.getBoundingClientRect().top >= bottom);
			if (unseen.length && !this._newCount) this._firstNew = unseen[0];
			this._newCount += unseen.length;
		}
		// Emptied first, so what comes is new to the region even with a text it had.
		this._announcements = [];
		this._toAnnounce.push(...others);
		if (this._toAnnounce.length > others.length) return;
		// Read a frame later, once the elements in the message have drawn their text.
		requestAnimationFrame(() => {
			this._say(this._toAnnounce
				.map((message) => [message._spokenAuthor, message._spokenText].filter(Boolean).join(': '))
				.filter(Boolean));
			this._toAnnounce = [];
		});
	}

	/** The timer of `_emptyLater`. */
	private _emptyTimer = 0;

	/** What the live region said last, and whether it went with a no-break space. */
	private _lastSaid = { said: '', again: false };

	/** Puts `texts` in the live region. The same as the last gets a no-break
	 *  space on its last text, or loses it: two messages that say "Oké" are two
	 *  messages. See `sayAgain`. */
	private _say(texts: string[]): void {
		if (!texts.length) return;
		const said = texts.join('\n');
		const space = sayAgain(said, this._lastSaid).slice(said.length);
		this._announcements = [...texts.slice(0, -1), `${texts.at(-1)}${space}`];
		// Said once: the message itself stands above it, and stays news no longer.
		this._emptyLater();
	}

	/** Empties the live region once its text was said. */
	private _emptyLater(): void {
		clearTimeout(this._emptyTimer);
		this._emptyTimer = window.setTimeout(() => (this._announcements = []), SAID_FOR_MS);
	}

	/** Says what an answer of someone else does while it comes in, its
	 *  `busy-text`: the latest step, and the next not within a few seconds, as
	 *  steps can follow each other fast. */
	private _announceStatus(message: NLDDMessage): void {
		if (message.outgoing || message.hidden || !message.busy || !message.busyText) return;
		this._statusOf = message;
		if (!this._statusTimer) this._sayStatus();
	}

	private _sayStatus = (): void => {
		const message = this._statusOf;
		this._statusOf = null;
		this._statusTimer = 0;
		if (!message?.isConnected || message.hidden || !message.busy || !message.busyText) return;
		const said = [message._spokenAuthor, message.busyText].filter(Boolean).join(': ');
		this._announcements = [];
		requestAnimationFrame(() => this._say([said]));
		this._statusTimer = window.setTimeout(this._sayStatus, STATUS_EVERY_MS);
	};


	// # Grouping

	/** Sets `continued` on a message that follows one of the same author, and
	 *  tells each how to look and whether to show its author. */
	private _group(): void {
		let previous: NLDDMessage | null = null;
		for (const child of this.children) {
			if (!isMessage(child)) {
				if (!(child as HTMLElement).hidden) previous = null;
				continue;
			}
			child._listVariant = this.variant;
			child._hidesAuthor = this.hideAuthors;
			child._hidesAvatar = this.noAvatars;
			child._listOnTinted = this._onTinted;
			// One that is hidden, such as someone who stopped typing, is not there
			// to follow, and keeps how it looked while it closes.
			if (child.hidden) continue;
			const continued = previous !== null && this._continues(previous, child);
			child.continued = continued;
			previous = child;
		}
		this._rove();
	}

	private _continues(previous: NLDDMessage, message: NLDDMessage): boolean {
		if (!message.author || previous.author !== message.author) return false;
		// A person who takes over from an assistant under the same name shows it.
		if (previous.ai !== message.ai || (previous.authorRole || '') !== (message.authorRole || '')) return false;
		if (previous.outgoing !== message.outgoing || previous._shownVariant !== message._shownVariant) return false;
		const before = parseDateTime(previous.datetime)?.getTime() ?? NaN;
		const now = parseDateTime(message.datetime)?.getTime() ?? NaN;
		if (Number.isNaN(before) || Number.isNaN(now)) return true;
		return now - before >= 0 && now - before <= CONTINUE_WITHIN_MS;
	}


	// # Typing

	/** @internal Grows a message of someone who is typing in from nothing, or
	 *  out to nothing, with the room above it. The message asks for it; with
	 *  reduced motion it gets nothing, and comes and goes at once. */
	_resizeTyping(message: NLDDMessage, growing: boolean): Animation | null {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
		const open = { height: `${message.getBoundingClientRect().height}px`, overflow: 'clip', [GAP_SCALE_PROPERTY]: '1' };
		const shut = { height: '0px', overflow: 'clip', [GAP_SCALE_PROPERTY]: '0' };
		return message.animate(growing ? [shut, open] : [open, shut], { duration: RESIZE_MS, easing: growing ? 'ease-out' : 'ease-in', fill: growing ? 'none' : 'forwards' });
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-list': NLDDMessageList;
	}
}
