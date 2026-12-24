/**
 * Nederlandse Digitale Dienst Messenger Component (Lit + TypeScript)
 *
 * A conversation and the field under it, in one frame: an nldd-message-list
 * that scrolls, and an nldd-message-composer in `footer` that stays in view.
 * Only the messages scroll. The page around them stays where it is when the
 * conversation opens and when a message comes in, and the field stands still
 * while Safari lets the messages bounce past their end.
 *
 * Where it stands says how it behaves. Straight in an nldd-page it is what the
 * page is about: it takes the room the page has left and shows no frame. While
 * it is in view, an nldd-shell around it keeps the document from bouncing: it
 * has nothing to scroll then, and Safari would move the field along with it.
 * The nldd-top-title-bar goes in the header of that page, which keeps the
 * title, the back button and the landmarks. Anywhere else, such as a section
 * of a contact page, it is a block with a border, 640px high and never more
 * than 80% of the screen, so there is page left to scroll by on a phone.
 * `height` and `appearance` change either of the two: `height="full"` for an
 * element of your own between the page and the messenger, `appearance="simple"`
 * in an nldd-card, which has a frame already.
 *
 * On a low screen, such as a phone in landscape or a page zoomed in far, there is
 * no room for both. The messages and the field then scroll as one, so you can
 * see what you type. So does a block lower than 240px.
 *
 * The messages and the field always stand 16px from its sides, in line with an
 * nldd-top-title-bar above it, and the scrollbar at the edge. So it needs no
 * container around it: not in a page, and not in a card, a sheet or a window.
 * It opens at the latest message and follows new ones; see nldd-message-list.
 * With `footer` empty it is a conversation you can only read, and nothing stands
 * under the messages. One that could be answered and no longer can is `closed`.
 *
 * How the messages travel is up to the app; it says what state the conversation
 * is in. While `reconnecting`, a line above the field says so, and sending keeps
 * the text in the field: the `send` of the composer does not reach anything,
 * not even a listener on the composer itself, such as `hx-trigger="send"`. The
 * line then says in red that it was not sent, until the text changes or the
 * connection is back. After 10 seconds the line says it cannot connect, with
 * `reconnecting-failed-text` if the app has a way around it, such as a phone
 * number. Once the connection is back, the line says so for 3 seconds in the
 * color of success, and the user sends it again. "Probeer opnieuw"
 * under a message that did not arrive is not there meanwhile, and comes back
 * with the connection; a click right as it goes is held as sending is, and its
 * `action` with `retry` does not reach anything. Editing and deleting it go on,
 * as they need no connection: a saved edit keeps its new text and waits for
 * "Probeer opnieuw", so send it only while the messenger is not
 * `reconnecting` or `closed`. A `retry` on any other message, such as to
 * regenerate an answer, reaches the app as it always does.
 *
 * A `closed` conversation goes on elsewhere or has ended, such as in another
 * tab or by the other side: the field makes way for the reason in
 * `closed-text`, and a button in `closed` can take it up again here. Focus in
 * the field goes to that button, or to the messages without one. The field
 * keeps what it held, and comes back with it when `closed` goes, with the
 * focus if it was on that button. "Probeer opnieuw" is not there meanwhile
 * either, and comes back when `closed` goes. A screen reader hears either
 * line once, and again when the user sends or tries again while it holds.
 *
 * With `attachable` on the composer, a file can be dropped anywhere on the
 * messenger: the composer takes it. Not while it is `closed`, as the field
 * is not there to show it.
 *
 * @element nldd-messenger
 * @keywords chat, chatvenster, gesprek, conversation, berichten, messaging
 * @related nldd-message-list, nldd-message, nldd-message-composer, nldd-message-list-marker, nldd-message-quote
 *
 * @attr {'simple'|'box-base'|'box-tinted'} appearance - Visual style. `simple` has no frame and stands on the surface it is on. The two `box` values have a border, rounded corners and a fill, and differ in which surface they fill with. Unset it is `simple` where it fills the page, and `box-base` as a block.
 * @attr {string} height - 'full' takes the room that is left around it, and any CSS length (e.g. '480px') is the height of a block, up to 80% of the screen. Unset it is 'full' straight in an nldd-page, and a block of 640px anywhere else.
 * @attr {string} reconnecting-failed-text - What the line says once it has reconnected for 10 seconds, such as "Verbinden lukt niet. Bel 088 123 4567." (default: "Verbinden lukt niet. Probeer het later opnieuw.")
 * @attr {string} closed-text - Why the conversation is `closed`, such as "Je bent in een ander tabblad verdergegaan." (default: "Je kunt niet meer reageren.")
 * @attr {boolean} reconnecting - The connection is lost and the app is restoring it: a line above the field says so, and sending keeps the text in the field, with "Niet verstuurd" in red on the line
 * @attr {boolean} closed - The conversation goes on elsewhere or has ended: the field makes way for `closed-text`, and keeps its text. Also without a field, to say you can no longer reply
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - The nldd-message-list, which scrolls here: straight in it, or through a slot of an element of your own. Something about the whole conversation, such as an nldd-banner, can go before it and stays in view.
 * @slot footer - The nldd-message-composer, under the messages. Empty, it is a conversation you can only read.
 * @slot closed - Under `closed-text` while `closed`: a button that takes the conversation up again here, such as "Hier verdergaan"
 */
import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddMessengerTranslations } from './messenger.i18n.js';
import { messengerStyles } from './messenger.styles.js';
import { messengerTemplate } from './messenger.template.js';
import type { NLDDMessageList } from '../message-list/message-list.js';
import type { NLDDMessage } from '../message/message.js';
import { focusAsLastInput, focusFirstWithin, focusIsNowhere } from '../../../utilities/focus-return.js';
import { findScrollModeProvider, inOverlay, whenScrollModeProviderDefined } from '../../../utilities/scroll-mode-controller.js';
import type { ScrollModeProvider } from '../../../utilities/scroll-mode-controller.js';
import { LiveRegionController } from '../../../utilities/live-region.js';
import '../message-list/message-list.js';

export type MessengerAppearance = 'simple' | 'box-base' | 'box-tinted';


// # Constants

/** A screen this low has no room for the messages and the field apart: every phone
 *  in landscape. In rem, as the breakpoints are. */
const LOW_SCREEN_QUERY = '(max-height: 30rem)';
/** The same for a messenger that is this low on a higher screen. */
const LOW_HEIGHT_PX = 240;

/** How long it reconnects before the line says it cannot connect. */
const RECONNECTING_FAILS_AFTER_MS = 10_000;
/** How long the line says the connection is back. */
const RECONNECTED_SHOWS_FOR_MS = 3_000;


// # nldd-messenger

@customElement('nldd-messenger')
export class NLDDMessenger extends withTranslations(LitElement, nlddMessengerTranslations) {
	static override styles = messengerStyles;

	@property({ type: String, reflect: true })
	appearance?: MessengerAppearance;

	@property({ type: String, reflect: true })
	height?: string;

	@property({ type: String, attribute: 'reconnecting-failed-text' })
	reconnectingFailedText = '';

	@property({ type: String, attribute: 'closed-text' })
	closedText = '';

	@property({ type: Boolean, reflect: true })
	reconnecting = false;

	@property({ type: Boolean, reflect: true })
	closed = false;

	/** @internal Whether it stands straight in an nldd-page. */
	@state()
	_inPage = false;

	/** @internal Whether the messages and the field scroll as one. */
	@state()
	_isLow = false;

	@query('.messenger')
	private _frame!: HTMLElement;

	/** @internal What scrolls on a low screen. */
	@query('.messenger__scroller')
	_scroller!: HTMLElement;

	@query('.messenger__footer')
	private _footer!: HTMLElement;

	constructor() {
		super();
		// Before any listener on the composer, htmx's included: the message stays in
		// the field.
		this.addEventListener('send', this._handleSend, { capture: true });
		this.addEventListener('action', this._handleAction, { capture: true });
		this.addEventListener('focusin', this._handleFocusIn);
		this.addEventListener('focusout', this._handleFocusOut);
		this.addEventListener('click', this._handleClick, { capture: true });
		this.addEventListener('input', this._handleInput);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		this._inPage = this.parentElement?.localName === 'nldd-page';
		this._lowScreen.addEventListener('change', this._handleResize);
		document.addEventListener('pointerdown', this._handlePointerDownAnywhere, true);
		// Moved in the DOM: `firstUpdated` does not come again, and the pane it
		// lends starts at the top again.
		if (this.hasUpdated) {
			this._watch();
			if (this._toldList?.isConnected) this._toldList._paneMoved();
		}
		this._countReconnecting();
		whenScrollModeProviderDefined(this, () => this._holdOverscroll());
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._lowScreen.removeEventListener('change', this._handleResize);
		document.removeEventListener('pointerdown', this._handlePointerDownAnywhere, true);
		this._resize?.disconnect();
		this._resize = null;
		this._overscrollHolder?.holdOverscroll(this, false);
		this._overscrollHolder = null;
		clearTimeout(this._failTimer);
		this._showReconnected(false);
	}

	override willUpdate(changed: PropertyValues): void {
		if (changed.has('reconnecting') && !this.reconnecting) this._unsent = false;
		// Also on the first update: set in the task that put it in the page, it
		// was still off when `connectedCallback` counted.
		if (changed.has('reconnecting')) this._countReconnecting();
		// Back from reconnecting, not as it loads: the line says so a moment.
		if (changed.get('reconnecting') === true && !this.reconnecting && !this.closed) this._showReconnected(true);
		if (this.hasUpdated) this._updateStatus(changed);
		if (!changed.has('closed')) return;
		// Focus in what goes out of view goes to what takes its place: the button
		// that takes the conversation up again, and back to the field.
		const leaving = this.closed ? 'footer' : 'closed';
		const lost = !this.closed && this._focusWasInClosed && focusIsNowhere();
		if (lost || this._slotted(leaving)?.matches(':focus-within')) {
			this._focusTo = this.closed ? 'closed' : 'footer';
		}
	}

	override firstUpdated(): void {
		this._watch();
		// There as the page loads, which a screen reader does not announce.
		this._said = this._statusText;
		this._saidState = this._statusState;
		this._status.show(this._said);
	}

	override updated(changed: PropertyValues): void {
		if (this._focusTo) {
			void this._moveFocus(this._slotted<HTMLElement>(this._focusTo));
			this._focusTo = null;
		}
		// Derived, and never written back into `height`.
		this.toggleAttribute('data-fills', this._fills);
		if (changed.has('height') || changed.has('_inPage')) this._holdOverscroll();
		if (changed.has('reconnecting') || changed.has('closed')) {
			this._holdMessages();
		}
		// The surface under the messages can be another one now.
		if (changed.has('appearance') || changed.has('height') || changed.has('_inPage')) this._list?._readSurface();
	}

	override render() {
		return messengerTemplate(this);
	}


	// # Focus

	/** Whether focus was last on what takes the conversation up again: an app
	 *  may take that button away as `closed` goes, with the focus on it. */
	private _focusWasInClosed = false;

	/** Where the focus goes after an update that took its element out of view. */
	private _focusTo: 'closed' | 'footer' | null = null;

	/** What the app put in the slot `name`. */
	private _slotted<T extends Element = Element>(name: 'closed' | 'footer'): T | null {
		return this.querySelector<T>(`:scope > [slot="${name}"]`);
	}

	/** Whether `node` is what the app put in `closed`. */
	private _isInClosedSlot = (node: EventTarget): boolean => node instanceof Element && node.slot === 'closed' && node.parentElement === this;

	/** Safari gives a button no focus on a click: a click on a control in
	 *  `closed` counts as focus there, so the field takes it as `closed` goes.
	 *  A click on its text does not. */
	private _handleClick = (event: MouseEvent): void => {
		const path = event.composedPath();
		const at = path.findIndex(this._isInClosedSlot);
		if (at < 0 || (path[at] as Element).matches(':focus-within')) return;
		if (path.slice(0, at + 1).some((node) => node instanceof HTMLElement && node.tabIndex >= 0)) this._focusWasInClosed = true;
	};

	/** A press anywhere else, which may move no focus, ends that. */
	private _handlePointerDownAnywhere = (event: PointerEvent): void => {
		if (!event.composedPath().some(this._isInClosedSlot)) this._focusWasInClosed = false;
	};

	private _handleFocusIn = (event: FocusEvent): void => {
		this._focusWasInClosed = event.composedPath().some(this._isInClosedSlot);
	};

	/** Focus that leaves the messenger no longer comes back as `closed` goes.
	 *  Not when the window loses it, or when the app takes the button away:
	 *  Chromium fires `focusout` before it removes the element. */
	private _handleFocusOut = (event: FocusEvent): void => {
		const to = event.relatedTarget;
		const from = event.target;
		if (to instanceof Node) {
			if (!this.contains(to)) this._focusWasInClosed = false;
			return;
		}
		queueMicrotask(() => {
			if (document.hasFocus() && from instanceof Node && from.isConnected && !this.matches(':focus-within')) this._focusWasInClosed = false;
		});
	};

	private async _moveFocus(target: HTMLElement | null): Promise<void> {
		// What the app put there just now takes no focus before it has rendered.
		const elements = target ? [target, ...target.querySelectorAll<HTMLElement>('*')] : [];
		await Promise.all(elements.map((element) => (element as Partial<LitElement>).updateComplete));
		// A composer first, also after a link of the app before it.
		const composer = elements.find(({ localName }) => localName === 'nldd-message-composer');
		if (![composer, target].some((element) => element && focusFirstWithin(element))) this._focusConversation();
	}

	/** Where the focus goes when nothing takes the place of what had it, such
	 *  as `closed` without a button: the messages, or else the messenger. */
	private _focusConversation(): void {
		if (this._list?._focusStop()) return;
		// Only while it has the focus: a click in the messenger would focus it too.
		const frame = this._frame;
		frame.tabIndex = -1;
		const release = (): void => {
			// The window lost the focus, not the messenger.
			if (this.shadowRoot?.activeElement === frame) return;
			frame.removeEventListener('blur', release);
			frame.removeAttribute('tabindex');
		};
		frame.addEventListener('blur', release);
		focusAsLastInput(frame, { preventScroll: true });
	}


	// # Status line

	/** @internal It has reconnected for too long: the line says it cannot connect. */
	@state()
	_failed = false;

	private _failTimer = 0;

	/** @internal The connection came back just now: the line says so, a moment. */
	@state()
	_reconnected = false;

	private _reconnectedTimer = 0;

	/** @internal The user sent while it reconnects, and has not changed the text since. */
	@state()
	_unsent = false;

	/** What a screen reader hears of the line: said when it changes, and again
	 *  when the user sends while it cannot. Not when typing turns it gray. */
	private _status = new LiveRegionController(this, () => this.shadowRoot?.querySelector<HTMLElement>('.messenger__announcer'));

	/** The last line said, so a change that leaves it the same is not heard again. */
	private _said = '';

	private _say(text: string, again = false): void {
		if (text === this._said && !again) return;
		this._said = text;
		this._saidState = this._statusState;
		this._status.say(text);
	}

	/** Says the line when the state changed, and when the same state has other
	 *  words, such as after `setTranslations()`, which changes no property.
	 *  Not when only `_unsent` went: changed text is not sent yet, and the line
	 *  that said so was heard. */
	private _updateStatus(changed: PropertyValues): void {
		const text = this._statusText;
		if (['reconnecting', '_failed', '_reconnected', 'reconnectingFailedText', 'closed', 'closedText'].some((key) => changed.has(key))) this._say(text);
		else if (text !== this._said && this._statusState === this._saidState) this._say(text);
	}

	/** What picks the line, as `_statusText` does, without its words. */
	private get _statusState(): string {
		return [this.closed, this._reconnected, this.reconnecting, this._failed, this._unsent].join();
	}

	/** `_statusState` when the line was said last. */
	private _saidState = '';

	/** The user sent while it cannot: the line was heard once already, and is
	 *  heard again. */
	private _repeatStatus(): void {
		if (this.reconnecting && !this.closed) this._unsent = true;
		this._say(this._statusText, true);
	}

	/** @internal The line a screen reader hears: why it cannot send, or nothing. */
	get _statusText(): string {
		if (this.closed) return this.closedText || this._t('components.messenger.closed-text');
		if (this._reconnected && !this.reconnecting) return this._t('components.messenger.reconnected-text');
		if (this.reconnecting && this._failed) {
			const text = this.reconnectingFailedText || this._t('components.messenger.reconnecting-failed-text');
			return this._unsent ? this._t('components.messenger.unsent-failed-text', { text }) : text;
		}
		if (this.reconnecting) return this._t(this._unsent ? 'components.messenger.unsent-text' : 'components.messenger.reconnecting-text');
		return '';
	}

	/** Counts from the moment it reconnects; it starts again once it is back. */
	private _countReconnecting(): void {
		clearTimeout(this._failTimer);
		if (!this.reconnecting) {
			this._failed = false;
			return;
		}
		this._showReconnected(false);
		if (this._failed || !this.isConnected) return;
		this._failTimer = window.setTimeout(() => {
			this._failed = true;
		}, RECONNECTING_FAILS_AFTER_MS);
	}

	/** The line says the connection is back, and goes after a moment. */
	private _showReconnected(show: boolean): void {
		clearTimeout(this._reconnectedTimer);
		this._reconnected = show;
		if (show) this._reconnectedTimer = window.setTimeout(() => this._showReconnected(false), RECONNECTED_SHOWS_FOR_MS);
	}

	/** Changed text is a message the user has not tried to send yet. */
	private _handleInput = (event: Event): void => {
		const footer = this._slotted('footer');
		if (footer && event.target instanceof Node && footer.contains(event.target)) this._unsent = false;
	};


	// # Holding sends

	/** @internal Whether it cannot send, as it reconnects or is closed: what is
	 *  sent is held, and a message offers no trying again. */
	get _holds(): boolean {
		return this.reconnecting || this.closed;
	}

	private _handleSend = (event: Event): void => {
		if (!this._holds) return;
		// Only the composer's own: the `send` of an editor in it is a request the
		// composer may still turn down, as empty, invalid or too long.
		// It can stand in the shadow root of an element of the app.
		const path = event.composedPath();
		if ((path[0] as Element).localName !== 'nldd-message-composer') return;
		const footer = this._slotted('footer');
		if (!footer || !path.includes(footer)) return;
		event.preventDefault();
		event.stopPropagation();
		this._repeatStatus();
	};

	/** Trying a message that did not arrive again is sending it: held as `send`
	 *  is, before any listener on the message. */
	private _handleAction = (event: Event): void => {
		if (!this._holds) return;
		if ((event as CustomEvent<{ action?: string }>).detail?.action !== 'retry') return;
		const message = event.target instanceof Element ? event.target.closest<NLDDMessage>('nldd-message') : null;
		if (!message?.unsent || !this._messages.includes(message)) return;
		event.preventDefault();
		event.stopPropagation();
		this._repeatStatus();
	};

	/** A message offers no trying again while it cannot send. */
	private _holdMessages(): void {
		for (const message of this._messages) message._held = this._holds;
	}


	// # List

	/** The list in the default slot, also one that comes in through a slot of
	 *  an element of the app. */
	private get _list(): NLDDMessageList | null {
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
		const assigned = slot?.assignedElements({ flatten: true }) ?? [];
		return (assigned.find((element) => element.localName === 'nldd-message-list') as NLDDMessageList | undefined)
			?? this.querySelector<NLDDMessageList>(':scope > nldd-message-list');
	}

	/** The list it told it is in this messenger. */
	private _toldList: NLDDMessageList | null = null;

	/** The messages in it, also in a list that comes in through a slot. */
	private get _messages(): NLDDMessage[] {
		const list = this._list;
		const messages = new Set(this.querySelectorAll<NLDDMessage>('nldd-message'));
		if (list) for (const message of list.querySelectorAll<NLDDMessage>('nldd-message')) messages.add(message);
		return [...messages];
	}

	/** @internal A list that comes in scrolls, and where the others did; one
	 *  that goes is a list on its own again. */
	_handleSlotChange = (): void => {
		const list = this._list;
		if (list !== this._toldList) {
			// The one that went looks where it is now, and holds as that says.
			const gone = this._toldList;
			this._toldList = list;
			if (gone) {
				gone._findMessenger();
				for (const message of gone.querySelectorAll<NLDDMessage>('nldd-message')) message._held = Boolean(gone._messenger?._holds);
			}
			list?._findMessenger();
			this._holdMessages();
		}
		this._lend();
	};


	// # Layout

	private _resize: ResizeObserver | null = null;

	private _lowScreen = matchMedia(LOW_SCREEN_QUERY);

	/** The shell it keeps from bouncing the document while it fills the screen. */
	private _overscrollHolder: ScrollModeProvider | null = null;

	/** @internal Whether it takes the room that is left, or is a block. */
	get _fills(): boolean {
		return this.height ? this.height === 'full' : this._inPage;
	}

	/** @internal */
	get _shownAppearance(): MessengerAppearance {
		return this.appearance || (this._fills ? 'simple' : 'box-base');
	}

	private _watch(): void {
		this._resize?.disconnect();
		this._resize = new ResizeObserver(this._handleResize);
		this._resize.observe(this._frame);
		this._resize.observe(this._footer);
	}

	private _handleResize = async (): Promise<void> => {
		this._holdOverscroll();
		const height = this._frame.offsetHeight;
		// Hidden, or not in the page yet.
		if (!height) return;
		const low = this._lowScreen.matches || height < LOW_HEIGHT_PX;
		if (low !== this._isLow) {
			this._isLow = low;
			await this.updateComplete;
			this._lend();
		}
		// The list follows its own messages, and here the field under them too.
		// A field higher than the view is left to the browser, which follows the caret.
		else if (low && this._footer.offsetHeight < height) this._list?._handleResize();
	};

	/** Lends the list the pane that scrolls on a low screen, with the field:
	 *  the list follows its messages there. Elsewhere it scrolls in its own. */
	private _lend(): void {
		this._list?._scrollIn(this._isLow ? this._scroller : null);
	}

	/** Keeps the document from bouncing while it fills the screen and is in
	 *  view: the document has nothing to scroll then, and Safari would move the
	 *  field along with it. Not in an overlay, which has a page behind it. */
	private _holdOverscroll(): void {
		const fills = this._fills && this._frame?.offsetHeight && !inOverlay(this);
		const provider = fills ? findScrollModeProvider(this) : null;
		if (provider === this._overscrollHolder) return;
		this._overscrollHolder?.holdOverscroll(this, false);
		this._overscrollHolder = provider;
		provider?.holdOverscroll(this, true);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-messenger': NLDDMessenger;
	}
}
