/**
 * Nederlandse Digitale Dienst Message Component (Lit + TypeScript)
 *
 * One message in a conversation: who wrote it, when, and what. Put the text
 * in it as an nldd-rich-text with `spacing="tight"`, also when it is one line:
 * what someone writes can have line breaks, a link or a list, and an nldd-text
 * with `text` draws it all as one line. An nldd-text is for a line the app
 * writes itself, such as "We hebben je vraag ontvangen".
 *
 * Two variants. `bubble` (the default) puts the text on a surface of its own,
 * as in the messaging apps: a message from someone else on the start side,
 * one you sent (`outgoing`) on the end side in a background color of its own,
 * which a theme sets (`--components-message-outgoing-background-color`),
 * without an avatar. `plain` puts every message on the start side without a
 * surface, under a line with the name and the time, as in Slack and
 * Mattermost, and for the answer of an assistant. An nldd-message-list sets
 * one for all its messages, and a message with a `variant` of its own wins
 * from it: the question you ask an assistant as a bubble, its answer plain.
 * A bubble is no wider than a line reads well, and leaves some room free on
 * the other side, so you see whose it is: more for a message with `actions`,
 * which stand there. It is as wide as its text, so an nldd-rich-text straight
 * in it gets `width="fit-content"`, unless you set a `width`.
 *
 * In an nldd-message-list a message that follows one of the same author is
 * `continued`: the list sets it, and the avatar and the line with the name
 * and the time step aside, though a screen reader still hears them.
 *
 * A message has no room around itself: the list puts it between them, 12px,
 * and 2px before a `continued` bubble or 4px before a `continued` plain one.
 * In a list of your own, set that room there.
 *
 * `busy` is for an answer that is still coming in, or a person who is typing.
 * The message says so to assistive software, which then waits for the text,
 * and shows three dots, under the text once there is some, so a pause does
 * not read as the end. Actions are hidden until it is done. While an
 * assistant works on its answer, `busy-text` says what it does beside the
 * dots, such as "Leest je vraag…" and then the source it consults: dots
 * alone say nothing about a wait that takes long.
 *
 * A text of more than twenty lines folds, with the last lines fading out, and
 * "Toon meer" under it shows the rest; "Toon minder" folds it again. It does
 * not fold while it comes in, nor once an answer that came in `busy` is done,
 * as it was read as it grew. It opens when the focus goes into the text, such
 * as to a link in it, and when an nldd-message-list goes to it. The view stays
 * where the reader is as it opens, also at the end of a list, and "Toon minder"
 * stays where it was as it folds. `no-collapse` shows a message whole.
 *
 * For a person who is typing, put a message with `busy`, their `author` and
 * no text where their message will come, and set `hidden` on it when they
 * stop. In an nldd-message-list it grows in as it comes and out again, so the
 * conversation slides instead of jumping. It stays three seconds before it
 * goes, so a pause to think does not make it come and go; typing again in that
 * time keeps it.
 * When the message comes, put the text in it and take `busy` away: it becomes
 * the message, and nothing moves. Taken out of the page, it goes at once.
 *
 * `unsent` is for a message of the user that did not arrive. It stays where
 * it is, with a line under it in the color of an error, `error-text` (by
 * default "Niet verstuurd"), and buttons under it: "Probeer opnieuw" fires
 * `action` with `retry` (not while an nldd-messenger around it reconnects or
 * is `closed`), "Bewerken" with `edit` and "Verwijder" with `delete`. Handle
 * all three: send it again and take `unsent` away when it arrives, set
 * `editing` on it, or take the message away. A saved edit can be sent at
 * once; without a connection it keeps its new text and stays `unsent`, for
 * "Probeer opnieuw" once the connection is back. Editing is there whatever its
 * `actions` say, as nobody read it yet, and deleting and typing it again
 * would come to the same. Its other actions and its reactions are hidden
 * while it is `unsent`, and a screen reader hears the line once. Trying
 * again by itself, and how often, is up to the app.
 *
 * `ai` labels a message an AI wrote, so nobody has to guess whether a person
 * answered.
 *
 * `editing` turns the message into a field with its text, in its own place, as
 * in Slack and Mattermost: you see what you edit among what was said around it,
 * and what you were writing in the composer stays there. Set it on `edit`. The
 * field grows with the text up to ten lines, with "Bewaar" and "Annuleer" under
 * it. Enter saves and Shift+Enter starts a new line, as in the composer, with
 * the same `send-key`, and Escape cancels. Saving fires `edit-save` with the text in `detail.value`, as
 * the user typed it: put the new text in the message there. The message then
 * takes `editing` away itself, unless you cancel the event, for instance when
 * saving failed. Canceling fires `edit-cancel`, as does saving the same text.
 * Empty text is not saved: delete the message instead. If your composer writes
 * with an nldd-rich-text-editor, put one in `editor` as the message turns
 * `editing`, and take it away on an `edit-save` you do not cancel and on
 * `edit-cancel`: an editor in every message makes a long conversation slow to
 * draw. Give it the toolbar of the composer, in its own `toolbar` slot: the
 * message fills it with the text, as markdown, sets its toolbar to `sm` as the
 * composer does, and uses it in place of its plain field, so a message is
 * edited as it was written. A web address comes back between angle brackets,
 * `<https://…>`, with `http://` before one that starts with `www.`. The text
 * comes from what the message shows: a mention you render as a link or as text
 * comes back as that, not as a mention. While it is `editing`, its actions, its
 * reactions, its footer and the line of `unsent` step aside, and a bubble gives
 * up its surface, so the field has the width it can get. Focus goes back to the
 * message afterwards, so Tab goes on from there.
 *
 * What you can do with a message is a fixed set, each with its icon and its
 * text, so it looks and reads the same in every app. List the ones that apply
 * in `actions`, the most important first: the message draws them in that
 * order, and the first ones stay in view as buttons. `react` always does, as
 * people react most.
 * `react` adds an emoji, `reply`, `copy`, `rate` says whether an answer was
 * good or bad, `retry`, `read-aloud`, `share`, `forward`, `edit` and `delete`.
 * Unset it is `copy`; empty there are none. Each fires `action` with its name
 * in `detail.action`, and what follows is up to the app. Copying, adding an
 * emoji and reading aloud the message does itself. It reads with the voice of
 * the browser, in the language of the message, one message at a time; the
 * item then stops it. Cancel `action` to read with a voice of your own.
 *
 * Beside a bubble there are two places, and in the top corner of a `plain`
 * message four. `react`, `reply`, `copy` and `retry` can be a button there.
 * What does not fit goes in a menu, which takes the last place: with
 * `reply copy edit` a bubble shows `reply` and the menu. `react` keeps a place
 * for itself wherever it is listed, so beside a bubble it leaves room for the
 * menu alone. They show while the pointer is
 * over the message or focus is in it, while the menu or popover of one is
 * open, and on a touch screen after a tap on the message, until a tap on it
 * again or beside it. A screen reader finds them at any time. Beside a bubble
 * their room is kept, so nothing shifts. In a `plain` message they stand over
 * the end of its first line, on its surface, which fades out around them: its
 * text keeps its width. The message lights up with them, as a row of an
 * nldd-list does, so you see which message they are for.
 *
 * With `show-actions` they stand in a row under the message instead, always
 * in view, as under the answer of an assistant: four buttons, and the menu
 * for the rest. `rate` is two buttons there, a thumb up and a thumb down that
 * stay pressed, kept in `rating`; beside the message it is two choices in the
 * menu. `read-aloud`, `share`, `forward`, `edit` and `delete` always go in
 * the menu, and `delete` last, in red, under a divider. Actions of your own
 * are nldd-menu-items in the `menu` slot: they go in the menu after the fixed
 * ones, above `delete`. Choosing one fires its own `select`.
 *
 * `react` opens six emoji beside its button: an nldd-menu with
 * `variant="popover"`. Choosing one adds it to `reactions`, or takes it out,
 * and fires `action` with `reaction` and `selected` in its detail. For a
 * popover of your own, such as one with more emoji, put its id in
 * `reaction-popover`: the buttons to react open that one instead, and your
 * app sets `reactions` when one is chosen.
 *
 * `copy` copies the text, without the author and the time. Formatted text goes
 * along twice, with its formatting for an app like Word and as Markdown for a
 * plain field: the `markdown` of the app, or else what the message makes of
 * its text. The button says whether it worked, as that of nldd-code-viewer
 * does; from the menu, the button of the menu says so. Leave `copy` out where
 * copying makes no sense, such as on a fixed line of the app itself in an
 * nldd-text. There is no button where there is no text, and none where the
 * browser does not allow it: without https, and in an iframe of another site
 * without `allow="clipboard-write"`.
 *
 * A reply shows the message it replies to in `quote`, above everything else
 * in it: an nldd-message-quote with the author and the text of that message.
 *
 * Files and images that came with the message go in `attachments`, above the
 * text, each an nldd-attachment with `href` to open it. Several stand side by
 * side and wrap. One image on its own can have `size="lg"`. The text can be
 * left out: there is then no button to copy either.
 *
 * The reactions others and the user gave are in `reactions`, a list of
 * `{ emoji, count, mine, names }` in the order they were first given. The
 * message shows them in a row under it, each emoji with how many gave it. Under
 * a bubble the row overlaps its bottom edge, so the two read as one, and the
 * number shows from two: in a conversation between two people a 1 says nothing.
 * A `plain` message always has it. A screen reader hears it in both. With
 * `react` each is a toggle button, on when `mine` is set: pressing it joins in
 * or takes the reaction back, with the same `action` as an emoji of `react`. A
 * button at the end of the row opens the six emoji, so there is one place to
 * react where reactions are. An `outgoing` bubble leaves it out: people seldom
 * react to themselves, and `react` beside the bubble does it. Without `react`
 * each is a button that opens who gave it, with a line that says reacting is
 * off. With it, who gave an emoji, from `names` and with "Jij" first,
 * opens on interest: when the pointer rests on it, on keyboard focus, and on a
 * long press on touch, and always adds up to the count, in one sentence: "Jij,
 * Bram Jansen en nog 1 persoon" for one that `names` leaves out.
 *
 * What else belongs under the message and stays in view, such as the sources
 * of an answer, goes in `footer`.
 *
 * @element nldd-message
 * @keywords chat, bericht, chatbericht, bubble, ballon, conversation, gesprek, typing, typt
 * @related nldd-messenger, nldd-message-list, nldd-message-composer, nldd-message-list-marker, nldd-message-quote, nldd-attachment
 *
 * @attr {'bubble'|'plain'} variant - `bubble`: the text on a surface of its own, on the end side when `outgoing`. `plain`: on the start side without a surface, under the name and the time. Unset it follows the `variant` of the nldd-message-list around it, and is a bubble outside one.
 * @attr {boolean} outgoing - A message the user sent. As a `bubble` it goes on the end side in a background color of its own, which a theme sets, without an avatar.
 * @attr {boolean} continued - Follows a message of the same author. Set by nldd-message-list: the avatar and the line with the name and the time step aside. A `plain` one shows its time, and "Bewerkt" when it was `edited`, over its top corner on hover and focus, with its actions, also when it has none.
 * @attr {string} author - Who wrote the message. Shown above it, and the start of what a screen reader hears for it.
 * @attr {string} author-href - Makes the name a link to this URL, such as the profile of the author. Only where the name shows: not on a `continued` message, an `outgoing` bubble or in a list with `hide-authors`. An `href` to another origin than the page adds "andere website" for a screen reader.
 * @attr {boolean} author-button - Makes the name a button that fires `author-click`, to open a popover, a sheet or a window with who it is. Ignored when `author-href` is set.
 * @attr {string} author-interestfor - Id of an nldd-popover with who the author is, looked up in the tree of the message. It opens when the pointer rests on the name, on keyboard focus and on a long press; a click still does what the name does. For a name with `author-href` or `author-button`: plain text cannot be reached with the keyboard. It shows information only, no links or buttons. One popover can serve every message of the same author.
 * @attr {string} author-role - The role of the author, such as `Beheerder` or `Medewerker`. Shown as a tag beside the name, before the one of `ai`, and read with it.
 * @attr {string} datetime - When the message was sent, as an ISO date and time (`2026-12-10T14:32`), or as a `Date` in the property. Shown as the time in the language of the page, and not shown without one: in a bubble at its bottom, on the last line where it fits and on a line of its own where it does not; in a `plain` message in the header, after the author.
 * @attr {boolean} ai - The message was written by an AI. Shows a label beside the author.
 * @attr {string} markdown - The text of the message as the app keeps it, in Markdown. Editing starts from it, and copying writes it. Without it the message makes Markdown of the text in its slot, which can lose what Markdown cannot say, such as italic that starts inside a word.
 * @attr {object} reactions - The reactions to the message, in the order they were first given: a list of `{ emoji, count, mine, names }`, as JSON in the attribute. `mine` marks one the user gave: its button is on. `names` lists the others who gave it, shown on interest in that button, with how many more there are than it names; leave it out to show only how many. Set by the message when the user reacts.
 * @attr {string} error-text - What the line under an `unsent` message says, such as why it did not arrive (default: "Niet verstuurd")
 * @attr {string} actions - What you can do with the message, separated by spaces, the most important first: `react`, `reply`, `copy`, `rate`, `retry`, `read-aloud`, `share`, `forward`, `edit`, `delete` (default: `copy`). The first ones stand as buttons, `react` always; the rest goes in a menu, in the same order, with `delete` last. Empty for none. Hidden while `busy`.
 * @attr {string} reaction-popover - Id of an nldd-popover of your own that the buttons to react open, beside the message and at the end of its reactions, instead of the six emoji of the message. Looked up in the tree of the message, and opened at the button that was pressed.
 * @attr {boolean} show-actions - Puts the actions in a row under the message, always in view: four buttons and a menu for the rest. Without it they stand beside the message on hover and focus: two places beside a bubble and four in a `plain` message, the last a menu when there are more.
 * @attr {string} busy-text - While `busy`, what the answer is doing, beside the three dots, such as "Leest je vraag…" or the source it consults. In an nldd-message-list a screen reader hears it, at most once every few seconds. Reflected, so the list sees it also when the property is set
 * @attr {boolean} no-collapse - Shows a long text whole, without "Toon meer": for a message that should be read in full, such as an answer to a question the user just asked
 * @attr {'enter'|'mod-enter'} send-key - The key that sends the text while `editing`: `enter` (the default) for Enter and Cmd/Ctrl+Enter, or `mod-enter` for Cmd/Ctrl+Enter alone, and Enter starts a new line. For an app where people write long messages. Set what your nldd-message-composer has.
 * @attr {'good'|'bad'} rating - How the answer was rated with `rate`. Set by the message when one of the two is pressed, and pressed again to clear it.
 * @attr {boolean} busy - The text is still coming in. Assistive software waits for it, and three dots show under what there is. Actions stay hidden.
 * @attr {boolean} unsent - The message did not arrive. A line under it says so, with buttons that fire `action` with `retry`, `edit` and `delete`. Its other actions and its reactions are hidden.
 * @attr {boolean} editing - The message is a field with its text, with "Bewaar" and "Annuleer" under it. Turning it on moves the focus into the field; a message that loads with it takes none, so the page does not jump to it. Saving fires `edit-save`, canceling `edit-cancel`; both take it away.
 * @attr {boolean} edited - The message was changed after it was sent. Shows "Bewerkt" before the time, where the time stands: in a bubble at its bottom, in a `plain` message in the header, or over its top corner when it is `continued`. A screen reader hears it with the author and the time.
 * @attr {boolean} deleted - The message was deleted. It says "Dit bericht is verwijderd" in place of its text, keeps its author and time, and shows nothing else: no actions, reactions, quote, attachments, footer or "Bewerkt", and it is not `unsent` or `editing`. Take the text out as well: what is in its slots stays in the DOM, where anyone can read it.
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - The text of the message: an nldd-rich-text with `spacing="tight"`, or an nldd-text for a fixed line of the app itself
 * @slot avatar - An nldd-avatar of the author, beside the message. Leave its `size` off: the message makes it 32px, on every screen. Not shown for an `outgoing` bubble. A `plain` message without one shows the initials of `author`, so every text starts in the same column. `no-avatars` on the list shows none.
 * @slot quote - The message this one replies to, above its attachments and text: an nldd-message-quote. The message sets its `background`.
 * @slot attachments - The files and images of the message, above its text: one or more nldd-attachments
 * @slot menu - Actions of your own, as nldd-menu-items: in the menu of the message, after those of `actions` and above `delete`. Each fires its own `select`.
 * @slot editor - The field to edit the message in while `editing`, in place of the plain one: an nldd-rich-text-editor, as in your nldd-message-composer. The message fills it with the text, sets its toolbar to `sm` as the composer does, and makes Enter save. Hidden while not editing
 * @slot footer - What stands under the message and is always in view, such as the sources of an answer. Each element gets a row of its own; put buttons that stand side by side in an nldd-container. At the end side under an `outgoing` bubble
 *
 * @method showReactions(anchor) - Opens the popover of `react` at `anchor`. Without an anchor at the button of `react`.
 * @method focus(options) - Puts the focus on the message itself, so Tab goes on to its actions. For when what had the focus went with an action, such as the button that opened the menu after deleting the message.
 *
 * @fires action - An action of `actions` was chosen; detail: { action }, with `rating` for `rate` and `reaction` and `selected` for an emoji of `react`. Cancelable for those two: `preventDefault()` keeps `rating` and `reactions` as they were. Cancelable for `read-aloud` too, before the message reads its text with the voice of the browser: `preventDefault()` leaves it to your app. Not for `copy`, which the message does itself, nor for stopping a reading.
 * @fires author-click - The name was pressed, with `author-button`; detail: { anchor }, the button, to give as `anchorElement` to the nldd-popover you open
 * @fires edit-save - While `editing`, the user saved changed text, by Enter or "Bewaar" (detail: { value }). Put the new text in the message. Cancelable: cancel it to stay `editing`. Saving without text, on a message without attachments, fires no `edit-save` but `action` with `delete` when the message offers it (in `actions`, and always when `unsent`), so your app asks whether the message goes, as for that button; otherwise nothing happens. With attachments it saves the empty text.
 * @fires edit-cancel - While `editing`, the user canceled, by Escape or "Annuleer", or saved the text unchanged. `editing` goes away.
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { createRef } from 'lit/directives/ref.js';
import { getOverflowAncestors } from '@floating-ui/dom';
import { customElement } from '../../../utilities/custom-element.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { langOf } from '../../../utilities/context-carry.js';
import { dateTimeValue, timeText } from '../../../utilities/language-format.js';
import { copyToClipboard, isClipboardAvailable, COPY_TOUCH_DURATION_MS, CopyButtonController } from '../../../utilities/clipboard.js';
import { OverflowMenu } from '../../../utilities/overflow-menu.js';
import { focusAsLastInput, focusIsFree, focusIsNowhere, focusUntilBlur } from '../../../utilities/focus-return.js';
import { ancestorsAcross } from '../../../utilities/ancestor-walk.js';
import { deepActiveElement } from '../../../utilities/focus-deep-active-element.js';
import { isPointerMode } from '../../../utilities/input-modality.js';
import { EmbeddedEditorController, sendsOnEnter } from '../../../utilities/embedded-editor.js';
import { slottedNodes } from '../../../utilities/slot-content.js';
import { interestTargetOf } from '../../../utilities/interest-invoker.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { setState, styleState } from '../../../utilities/element-state.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { hasMarkup, toMarkdown } from '../../../utilities/markdown-from-html.js';
import { toPlainHtml, toPlainText } from '../../../utilities/plain-html-from-nodes.js';
import { attachmentName, slottedAttachments } from '../../../utilities/attachment-slot.js';
import { nlddMessageTranslations } from './message.i18n.js';
import { BUTTON_ACTIONS, MESSAGE_ACTIONS, PLACES, RATINGS, REACTION_EMOJI, type MessageAction, type MessageActionDetail, type MessageActionLayout, type MessageRating, type MessageReaction, type TranslationKey, reactionsConverter, toggleReaction } from './message.actions.js';
import { messageStyles } from './message.styles.js';
import type { NLDDPopover } from '../../layout/popover/popover.js';
import type { NLDDButton } from '../../actions/button/button.js';
import type { NLDDMenu } from '../../actions/menu/menu.js';
import type { NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.js';
import type { NLDDMultiLineTextField } from '../../inputs/multi-line-text-field/multi-line-text-field.js';
import type { NLDDMessenger } from '../messenger/messenger.js';
import type { NLDDMessageList } from '../message-list/message-list.js';
import type { NLDDAttachment } from '../../content/attachment/attachment.js';
import { messageTemplate } from './message.template.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/tag/tag.js';
import '../../content/tooltip/tooltip.js';

export type MessageVariant = 'bubble' | 'plain';
export type { MessageAction, MessageActionDetail, MessageActionLayout, MessageRating, MessageReaction } from './message.actions.js';


// # Loading on demand

/**
 * The menu, the reactions and their popover load once a message asks for them:
 * a conversation with only copy draws none of them. The tags stand in the
 * template before that and upgrade when the module comes in, which is before
 * the actions show on hover or focus.
 */
let parts: Promise<unknown> | undefined;
let partsLoaded = false;
function loadParts(): Promise<unknown> {
	return parts ??= import('./message.parts.js').then(() => { partsLoaded = true; });
}

/** The avatar with initials, for a plain message without one of its own. */
let avatar: Promise<unknown> | undefined;
function loadAvatar(): Promise<unknown> {
	return avatar ??= import('../../content/avatar/avatar.js');
}


// # In a list

/** How long a message shows a ring after an nldd-message-list went to it. */
const POINT_MS = 2000;


// # Focus

/** What has the focus in a message, and whether that is its retry or a
 *  button of its reactions, which hand it on to a button nearby. */
interface FocusInMessage {
	element: Element;
	on: 'retry' | 'reaction' | null;
}

/**
 * Where the focus goes after an update: into the edit field, once it is there,
 * or back into the message from what had it, if the update took that away or
 * hid it.
 */
type FocusIntent = { to: 'field' } | { to: 'back'; from: FocusInMessage };

/** The message whose focus() waits for it to render, of the last one asked:
 *  the focus goes where it was asked last. */
let waitingForFocus: NLDDMessage | null = null;

/** Whether the app asked the focus for a message that waits to render, in any
 *  list: a list whose message with the focus went leaves the focus to it. */
export function focusWaits(): boolean {
	return Boolean(waitingForFocus?.isConnected);
}


// # Text

/** What shows without text of its own: an element with a `text`, such as an
 *  nldd-text, and media. */
const SHOWN_SELECTOR = '[text]:not([text=""]), img, picture, svg, video, canvas';

/**
 * Whether the text of a message has something to read or see. An element alone
 * is not enough: an empty nldd-rich-text, as a framework renders it before the
 * text comes in, would get a button to copy nothing.
 */
function holdsText(nodes: readonly Node[]): boolean {
	return nodes.some((node) => (node.textContent ?? '').trim() !== ''
		|| (node instanceof Element && (node.matches(SHOWN_SELECTOR) || node.querySelector(SHOWN_SELECTOR) !== null)));
}


// # Measuring the metadata

/** What fills a box of its own, over which nothing can stand. */
const SOLID_SELECTOR = 'img, picture, svg, video, canvas, iframe, object, pre, table, details, nldd-code-viewer, nldd-table';

/**
 * The boxes of the last line of text in these nodes, also of text an element
 * keeps in its shadow root, such as an nldd-text with `text`. Only the text
 * counts, not the box it is in: that grows with the bubble. None when the text
 * does not end at that line, as with an image or a block of code under it.
 */
function lastLineRects(nodes: Node[]): DOMRect[] {
	const rects: DOMRect[] = [];
	const solid: DOMRect[] = [];
	const range = document.createRange();
	const collect = (root: Node): void => {
		if (root.nodeType === Node.TEXT_NODE) {
			// For a screen reader only, such as that a link opens in a new tab: the
			// text is cut off at a pixel, and has its full width all the same.
			const width = root.parentElement?.getBoundingClientRect().width ?? 0;
			if (width > 0 && width <= 1) return;
			range.selectNodeContents(root);
			for (const rect of range.getClientRects()) if (rect.width > 0 && rect.height > 0) rects.push(rect);
			return;
		}
		if (root instanceof Element && root.matches(SOLID_SELECTOR)) {
			const rect = root.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) solid.push(rect);
			return;
		}
		if (root instanceof Element && root.shadowRoot) collect(root.shadowRoot);
		for (const child of root.childNodes) collect(child);
	};
	for (const node of nodes) collect(node);
	if (!rects.length) return [];
	const bottom = Math.max(...rects.map((rect) => rect.bottom));
	const line = rects.filter((rect) => rect.bottom > bottom - rect.height / 2);
	const height = Math.max(...line.map((rect) => rect.height));
	const beside = solid.filter((rect) => rect.bottom > bottom - height / 2);
	// An icon in the line is part of it.
	if (beside.some((rect) => rect.height > 1.5 * height)) return [];
	const boxes = nodes.filter((node) => node instanceof Element).map((element) => element.getBoundingClientRect().bottom);
	if (Math.max(...boxes, bottom) - bottom > height / 2) return [];
	return [...line, ...beside];
}

/** Where the metadata of a bubble stands, as a message measured it. */
interface MetadataFit {
	/** Beside the last line, and not on a line of its own. */
	fits: boolean;
	/** How wide the last line is with the metadata beside it, in px. */
	room: number;
	/** How wide the bubble could be, which the line was measured against, in px. */
	width: number;
	/** The text is longer than a message shows folded. */
	long: boolean;
	/** How high the text inside the clip was, in px. */
	textHeight: number;
}

/**
 * What the metadata of a bubble and the line it stands on depend on, besides the
 * text and the width, which a message watches itself. An update of anything
 * else, such as the focus in it, measures nothing.
 */
const MEASURED_PROPERTIES = new Set<PropertyKey>([
	'variant', '_listVariant', 'outgoing', 'author', 'authorRole', 'ai', 'datetime', 'edited', 'deleted',
	'busy', 'editing', 'unsent', 'continued', 'actions', 'showActions', 'translations',
	'_hidesAuthor', '_hidesAvatar', '_hasAvatar', '_hasText', '_hasQuote', '_hasAttachments', '_menuItems',
	'noCollapse', '_expanded',
]);

/**
 * Measures the metadata of every message that asks in the same tick, reading for
 * all of them before writing for any: a conversation that opens renders all
 * its messages, and one that measured as it rendered would lay out the page
 * again for each of them.
 */
const metadataPass = new LayoutPass<NLDDMessage>((messages) => {
	const fits = messages.map((message) => message._measureMetadata());
	messages.forEach((message, index) => message._fitMetadata(fits[index]));
	measureWhenFontsLoad();
});

/** How wide a bubble can be changes with the width of the conversation. */
const widthObserver = sharedResizeObserver<NLDDMessage>((messages, entriesOf) => {
	for (const message of messages) {
		// The first report of a probe is of the width it was just measured at.
		const width = entriesOf(message).at(-1)?.contentRect.width;
		if (width !== message._measuredWidth) metadataPass.schedule(message, message.ownerDocument);
	}
});

/** A text that wraps to more lines or fewer, as the view gets narrower or an
 *  image in it loads, can turn long or short: the text inside the clip tells. */
const textObserver = sharedResizeObserver<NLDDMessage>((messages, entriesOf) => {
	for (const message of messages) {
		// Only its height tells, also where the fold cuts it off. The first report
		// is of the height it was just measured at.
		const height = entriesOf(message).at(-1)?.contentRect.height;
		if (height !== undefined && Math.abs(height - message._measuredTextHeight) > 0.5) metadataPass.schedule(message, message.ownerDocument);
	}
});

/** The messages in the page, measured again when a font comes in: the text
 *  takes another width then. */
const connectedMessages = new Set<NLDDMessage>();

const measureAfterFonts = (): void => {
	for (const message of connectedMessages) metadataPass.schedule(message, message.ownerDocument);
};

let waitingForFonts = false;

/** Measured while a font still loads, the text had another width: measured
 *  again once the fonts are there. Safari does not always say so with
 *  `loadingdone`. */
function measureWhenFontsLoad(): void {
	if (waitingForFonts || document.fonts?.status !== 'loading') return;
	waitingForFonts = true;
	void document.fonts.ready.then(() => {
		waitingForFonts = false;
		measureAfterFonts();
	});
}


// # Typing

/** How long a `busy` message stays after it gets `hidden`. */
const LINGER_MS = 3000;


// # Showing the actions

/** What a tap in the message is for itself, and not to show the actions. */
const CONTROL_SELECTOR = 'a[href], button, input, select, textarea, summary, label, audio, video, [role="button"], nldd-menu, nldd-popover';


// # nldd-message

@customElement('nldd-message')
export class NLDDMessage extends withTranslations(LitElement, nlddMessageTranslations) {

	static override styles = messageStyles;

	@property({ type: String, reflect: true })
	variant?: MessageVariant;

	@property({ type: Boolean, reflect: true })
	outgoing = false;

	@property({ type: Boolean, reflect: true })
	continued = false;

	@property({ type: String, reflect: true })
	author = '';

	@property({ type: String, reflect: true, attribute: 'author-href' })
	authorHref = '';

	@property({ type: Boolean, reflect: true, attribute: 'author-button' })
	authorButton = false;

	@property({ type: String, reflect: true, attribute: 'author-interestfor' })
	authorInterestfor = '';

	@property({ type: String, reflect: true, attribute: 'author-role' })
	authorRole = '';

	// A `Date` shows in the attribute as the value it stands for.
	@property({ type: String, reflect: true, converter: { toAttribute: (value: unknown) => (value === null || value === undefined ? undefined : dateTimeValue(value)) } })
	datetime: string | Date = '';

	@property({ type: Boolean, reflect: true })
	ai = false;

	@property({ type: String })
	markdown = '';

	@property({ attribute: 'reactions', converter: reactionsConverter })
	reactions: MessageReaction[] = [];

	@property({ type: String, attribute: 'error-text' })
	errorText = '';

	@property({ type: String, reflect: true })
	actions = 'copy';

	@property({ type: String, reflect: true, attribute: 'reaction-popover' })
	reactionPopover = '';

	@property({ type: Boolean, reflect: true, attribute: 'show-actions' })
	showActions = false;

	@property({ attribute: 'busy-text', reflect: true, converter: reflectNonDefault('') })
	busyText = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-collapse' })
	noCollapse = false;

	@property({ reflect: true, attribute: 'send-key', converter: reflectNonDefault<'enter' | 'mod-enter'>('enter') })
	sendKey: 'enter' | 'mod-enter' = 'enter';

	@property({ type: String, reflect: true })
	rating?: MessageRating | '';

	@property({ type: Boolean, reflect: true })
	busy = false;

	@property({ type: Boolean, reflect: true })
	unsent = false;

	@property({ type: Boolean, reflect: true })
	editing = false;

	@property({ type: Boolean, reflect: true })
	edited = false;

	@property({ type: Boolean, reflect: true })
	deleted = false;


	// # Lifecycle

	constructor() {
		super();
		this.addEventListener('pointerdown', this._handlePointerDown);
		this.addEventListener('click', this._handleClick);
		this.addEventListener('focusin', (event) => {
			this._focusIn = !isPointerMode();
			// A link in the part that is cut off is not in view. Only the text: not
			// a quote, a file or a source, nor its own buttons, "Toon meer" too.
			const path = event.composedPath();
			if (!this._long || this._expanded || !this._collapses || !path.includes(this.renderRoot.querySelector('.message__text')!)) return;
			this._unfold();
			void this.updateComplete.then(() => (path[0] as Element).scrollIntoView?.({ block: 'nearest' }));
		});
		this.addEventListener('focusout', () => {
			queueMicrotask(() => {
				if (!this.matches(':focus-within')) this._focusIn = false;
			});
		});
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Out of a list, it is in the Tab order as anywhere: a list leaves out
		// all but one of its messages.
		const listed = this.parentElement?.localName === 'nldd-message-list';
		if (!listed) {
			this._tabStop = false;
			if (this.getAttribute('tabindex') === '-1') this.removeAttribute('tabindex');
			// Out of the list that set them, its grouping and its choices say
			// nothing. A message that was never in a list keeps a `continued` of
			// the app.
			if (this._listed) {
				this.continued = false;
				this._listVariant = undefined;
				this._hidesAuthor = false;
				this._hidesAvatar = false;
				this._listOnTinted = false;
			}
		}
		this._listed = listed;
		// Only as it comes in: a move does not grow it from nothing again.
		if (this.busy && !this.hidden && !this.hasUpdated) void this._growIn();
		this._held = Boolean((this.closest<NLDDMessenger>('nldd-messenger') ?? this._list?._messenger)?._holds);
		this._hiddenObserver = new MutationObserver(this._handleHidden);
		this._hiddenObserver.observe(this, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
		// Before the first slotchange, so the button to copy does not come in later.
		this._readText();
		this._textObserver = new MutationObserver(this._readText);
		// What the app changes on the text that can move its last line.
		this._textObserver.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['text', 'style', 'class', 'lang', 'dir', 'hidden'] });
		if (this.hasUpdated) {
			// Moved: the menu is a new one, which the button has to open.
			this.requestUpdate();
			// `moveBefore()` keeps the focus, without a focusin, that the disconnect forgot.
			this._focusIn = this.matches(':focus-within') && !isPointerMode();
		}
		if (!connectedMessages.size) document.fonts?.addEventListener('loadingdone', measureAfterFonts);
		connectedMessages.add(this);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._hiddenObserver?.disconnect();
		this._hiddenObserver = null;
		clearTimeout(this._pointTimer);
		this._pointed = false;
		// A removed element gets no toggle of its menu, and in WebKit and Gecko
		// its focus no focusout: moved, it would stay lit.
		this._focusIn = false;
		this._menuOpen = false;
		clearTimeout(this._lingerTimer);
		this._resizing?.cancel();
		if (this._lingering) this._setLingering(false);
		this._textObserver?.disconnect();
		this._textObserver = null;
		metadataPass.cancel(this);
		widthObserver.unobserveAll(this);
		this._observedWidth = null;
		textObserver.unobserveAll(this);
		this._observedTextContent = null;
		this._measuredWidth = -1;
		this._measuredTextHeight = -1;
		connectedMessages.delete(this);
		if (!connectedMessages.size) document.fonts?.removeEventListener('loadingdone', measureAfterFonts);
		this._setTapped(false);
		this._watchPopover(null);
		clearTimeout(this._copiedTimer);
		this._copiedFromMenu = false;
		if (this._speaking) this._stopReading();
	}

	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		// Nothing is left to edit.
		if (this.deleted && this.editing) this.editing = false;
		// Nor to read aloud, and the button to stop it is gone.
		if (this._speaking && (this.busy || this.editing || !this._actionList.includes('read-aloud'))) this._stopReading();
		this._readFocus();
		if (changed.has('editing') && this.editing) this._startEditor();
		else if (changed.has('editing')) this._embedded.adopt(null);
		// The render takes its own emoji away with `react`, and a popover taken
		// out fires no `toggle`.
		const emoji = this._emojiMenu.value;
		if (emoji?.matches(':popover-open') && (this.reactionPopover || !this._canReact)) {
			emoji.hidePopover();
			this._reactionsOpen = false;
			this._reactionsFromRow = false;
		}
		if (!partsLoaded && this._needsParts) void loadParts().then(() => this.requestUpdate());
		if (this._shownVariant === 'plain' && !this._hidesAvatar && !customElements.get('nldd-avatar')) void loadAvatar();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		// An answer that came in `busy` was read as it grew: it does not fold
		// away once it is done.
		if (changed.get('busy') === true && !this.busy) this._expanded = true;
		this._watchWidth();
		this._watchText();
		// A bare requestUpdate, such as from the translations or a move, too.
		if (!changed.size || [...changed.keys()].some((key) => MEASURED_PROPERTIES.has(key))) this._scheduleMeasure();
		if (changed.has('variant') || changed.has('_listVariant')) this._fitRichText();
		if (changed.has('_pointed')) styleState(this, 'pointed', this._pointed);
		// Read by the list, which raises it as long as its actions show: a browser
		// can stop matching :focus-within in a window in the background.
		if (changed.has('_focusIn')) styleState(this, 'focused', this._focusIn);
		// The list raises it over its neighbors, whose surface its own overlaps.
		if (['_menuOpen', '_reactionsOpen', '_tapped'].some((key) => changed.has(key))) styleState(this, 'highlighted', this._menuOpen || this._reactionsOpen || this._tapped);
		// Only when it turns on: one that loads editing takes no focus from the page.
		if (changed.get('editing') === false && this.editing) this._focusField();
		if (['variant', '_listVariant', '_listOnTinted', 'outgoing'].some((key) => changed.has(key))) this._paintTiles();
		this._findAuthorPopover();
		this._overflow?.anchorTo(this._moreButton);
		for (const react of this.renderRoot.querySelectorAll<HTMLElement & { popoverTargetElement: Element | null }>('.message__react-button nldd-icon-button, .message__add-reaction-button nldd-icon-button')) {
			react.popoverTargetElement = this._emojiTarget;
		}
		this._closeOrphans();
		this._restoreFocus();
	}

	override render() {
		return messageTemplate(this);
	}


	// # Public methods

	/** Puts the focus on the message itself, so Tab goes on to its actions. */
	override focus(options?: FocusOptions): void {
		// Not in the page: nothing takes the focus, as with any element.
		if (!this.isConnected) return;
		waitingForFocus = null;
		this._focusSelf(options);
	}

	async showReactions(anchor?: Element): Promise<void> {
		this._reactionsFromRow = false;
		await this._showAt(anchor ?? this._reactButton ?? undefined);
	}


	// # In a list

	/** @internal The `variant` of the nldd-message-list around it, which sets this. */
	@state()
	_listVariant?: MessageVariant;

	/** @internal Set by an nldd-message-list with `hide-authors`. */
	@state()
	_hidesAuthor = false;

	/** @internal Set by an nldd-message-list with `no-avatars`. */
	@state()
	_hidesAvatar = false;

	/** @internal Set by an nldd-message-list that stands on the tinted surface. */
	@state()
	_listOnTinted = false;

	/** Whether it was in a list when it was last put in the page. */
	private _listed = false;

	/** @internal Set by an nldd-message-list: Tab comes into the list at this
	 *  message. The list leaves its other messages out of the Tab order whole. */
	@state()
	_tabStop = false;

	/** @internal Ringed for a moment after an nldd-message-list went to it. */
	@state()
	_pointed = false;

	private _pointTimer = 0;

	/** @internal Called by an nldd-message-list that goes to this message from
	 *  a quote: it takes the focus, so Tab goes on to its actions, and shows a
	 *  ring for a moment, whatever the user clicked or tapped with. */
	_point(): void {
		// Gone to, it is there to read.
		this._expanded = true;
		// The list scrolls to it itself, smoothly.
		this._focusSelf({ preventScroll: true });
		this._pointed = true;
		clearTimeout(this._pointTimer);
		this._pointTimer = window.setTimeout(() => {
			this._pointed = false;
		}, POINT_MS);
	}

	/** The list it stands in, which grows it in and out with the room above it.
	 *  Its module can load after this one, such as with the autoloader. */
	private get _list(): NLDDMessageList | null {
		return this.parentElement?.localName === 'nldd-message-list' && customElements.get('nldd-message-list') ? this.parentElement as NLDDMessageList : null;
	}

	/** @internal The variant it shows: its own, or else that of the list. */
	get _shownVariant(): MessageVariant {
		return this.variant || this._listVariant || 'bubble';
	}


	// # Focus

	private _focusSelf(options?: FocusOptions): void {
		const article = this.renderRoot.querySelector<HTMLElement>('.message');
		if (!article) {
			// Not rendered yet, as one just put in: once it is, unless the focus
			// went somewhere meanwhile or was asked for elsewhere since.
			const before = deepActiveElement();
			waitingForFocus = this;
			void this.updateComplete.then(() => {
				if (waitingForFocus !== this) return;
				waitingForFocus = null;
				if (this.isConnected && (focusIsNowhere() || deepActiveElement() === before) && this.renderRoot.querySelector('.message')) this._focusSelf(options);
			});
			return;
		}
		// Only while it has the focus: a tap on the message would focus it too.
		// The stop of a list keeps its own.
		if (article.hasAttribute('tabindex')) focusAsLastInput(article, options);
		else focusUntilBlur(article, options, () => this._tabStop);
	}

	/** Where the focus goes after the update: read in willUpdate, or set as
	 *  the edit starts or ends. updated puts it back; the field takes it once
	 *  it is there, which can be some updates later. */
	private _focusIntent: FocusIntent | null = null;

	/**
	 * What has the focus, when it is in this message: in its shadow root, the
	 * popovers there and what is in them included, or in what it holds but the
	 * avatar. Read from the active element, as `:focus-within` does not reach
	 * the host from a popover in the top layer in Chromium.
	 */
	private _focusInside(): FocusInMessage | null {
		const element = deepActiveElement();
		if (!element) return null;
		for (const node of ancestorsAcross(element)) {
			if (node === this.shadowRoot) {
				const part = this.shadowRoot.activeElement as HTMLElement | null;
				return { element, on: part?.dataset.action === 'retry' ? 'retry' : part?.closest('.message__reactions') ? 'reaction' : null };
			}
			if (node.parentNode === this) return (node as Element).matches('[slot="avatar"]') ? null : { element, on: null };
		}
		return null;
	}

	/**
	 * Before the render, while what has the focus is still there: where it goes
	 * if the update takes that away. The field keeps it while it is to come.
	 */
	private _readFocus(): void {
		if (this._focusIntent?.to === 'field' && this.editing) return;
		const focused = this.hasUpdated ? this._focusInside() : null;
		const ended = this._focusIntent?.to === 'back' ? this._focusIntent : null;
		// Gone before now, with the editor or as the message moved, and nothing
		// else took it.
		const free = !focused && focusIsNowhere();
		this._focusIntent = focused?.element.checkVisibility() ? { to: 'back', from: focused } : free ? ended : null;
	}

	/**
	 * Puts the focus back in the message when the update took away or hid what
	 * had it, such as when it is `deleted` or `busy`, or `unsent` goes: on
	 * "Bewerken" for a retry that an nldd-messenger holds, on the way to react
	 * for a reaction that went, and on the message itself for the rest, so Tab
	 * goes on from there. A field that is to take it does so itself.
	 */
	private _restoreFocus(): void {
		const intent = this._focusIntent;
		if (intent?.to === 'field') return;
		this._focusIntent = null;
		if (!intent) return;
		const { element } = intent.from;
		if (element.isConnected && element.checkVisibility()) {
			// Moved with the message, which takes the focus from it.
			if (!this._focusInside() && focusIsFree(this)) focusAsLastInput(element as HTMLElement);
			return;
		}
		const edit = intent.from.on === 'retry' ? this.renderRoot.querySelector<HTMLElement>('.message__error-actions [data-action="edit"]') : null;
		if (edit) focusAsLastInput(edit);
		else if (intent.from.on !== 'reaction' || !this._handBackFocus()) this._focusSelf({ preventScroll: true });
	}

	/** What has the focus in the message while it is in view, read before
	 *  `edit-save` or `edit-cancel`: a handler can take the editor out at once,
	 *  before the update reads the focus. */
	private _shownFocus(): FocusInMessage | null {
		const focused = this._focusInside();
		return focused?.element.checkVisibility() ? focused : null;
	}


	// # Text

	/** @internal Whether there is anything in the message but attachments. */
	@state()
	_hasText = false;

	/** Text can come into an element that is there already, without a slotchange. */
	private _textObserver: MutationObserver | null = null;

	private _readText = (): void => {
		this._hasText = holdsText(slottedNodes(this));
		// Only a bubble has its time beside the last line, which a change can
		// widen at the same height. What else is measured follows the height,
		// and the text observer sees that after the layout: streamed text would
		// otherwise lay out the page for every piece.
		if (this.hasUpdated && this._shownVariant === 'bubble') this._scheduleMeasure();
	};

	private get _content(): Node[] {
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
		return slot ? slot.assignedNodes({ flatten: true }) : slottedNodes(this);
	}

	/** The rich texts whose `width` this message has set. */
	private _fitted = new WeakSet<Element>();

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

	/**
	 * @internal The text of the message as it reads, through the shadow roots
	 * of the elements in it: an nldd-text with `text` keeps its words there.
	 */
	get _spokenText(): string {
		if (this.deleted) return this._t('components.message.deleted-text');
		const attachments = slottedAttachments(this)
			.map((attachment) => (attachment as Partial<NLDDAttachment>).alt || attachment.getAttribute('alt') || attachmentName(attachment));
		return [...attachments.filter(Boolean).map((name) => `${name}.`), toPlainText(this._content)].join(' ').trim();
	}

	/** @internal */
	_handleSlotChange = (): void => {
		this._readText();
		this._fitRichText();
	};


	// # Slots

	/** @internal Whether an avatar is slotted. */
	@state()
	_hasAvatar = false;

	/** @internal Whether a footer is slotted. */
	@state()
	_hasFooter = false;

	/** @internal Whether a quote is slotted. */
	@state()
	_hasQuote = false;

	/** @internal Whether attachments are slotted. */
	@state()
	_hasAttachments = false;

	/** The nldd-attachments in `attachments`. */
	private _attachmentTiles: Element[] = [];

	/** The nldd-message-quote in `quote`. */
	private _quotes: Element[] = [];

	/** @internal */
	_handleNamedSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		const assigned = slot.assignedElements();
		if (slot.name === 'avatar') this._hasAvatar = assigned.length > 0;
		else if (slot.name === 'menu') this._menuItems = assigned.filter((item) => item.localName === 'nldd-menu-item');
		else if (slot.name === 'footer') this._hasFooter = assigned.length > 0;
		else if (slot.name === 'quote') {
			this._hasQuote = assigned.length > 0;
			this._quotes = assigned.filter((item) => item.localName === 'nldd-message-quote');
			this._paintTiles();
		} else if (slot.name === 'attachments') {
			this._hasAttachments = assigned.length > 0;
			this._attachmentTiles = assigned.filter((item) => item.localName === 'nldd-attachment');
			this._paintTiles();
		}
	};

	/** Gives the quotes and attachments the surface they stand on. A tile stands
	 *  out from the surface under it: base in a bubble, tinted on the page, and
	 *  the other way round when the list itself is tinted, which makes the
	 *  bubble of someone else base. */
	private _paintTiles(): void {
		const onBase = this._shownVariant === 'bubble' ? !this.outgoing && this._listOnTinted : !this._listOnTinted;
		for (const tile of [...this._quotes, ...this._attachmentTiles]) tile.setAttribute('background', onBase ? 'tinted' : 'base');
	}


	// # Folding

	/** @internal The text is longer than a message shows folded: "Toon meer"
	 *  shows the rest. Measured with the metadata. */
	@state()
	_long = false;

	/** @internal Shows the whole of a long text: "Toon meer" was pressed, the
	 *  focus went into it, the message was gone to, or it came in `busy`. */
	@state()
	_expanded = false;

	/** @internal Whether a long text folds: not while it comes in, is edited or
	 *  is deleted. */
	get _collapses(): boolean {
		return !this.noCollapse && !this.busy && !this.editing && !this.deleted;
	}

	/** How high the text is folded, in px: a number of its lines. */
	private _foldedHeight(clip: HTMLElement): number {
		const style = getComputedStyle(clip);
		return parseFloat(style.getPropertyValue('--_message-text-folded-lines')) * parseFloat(style.lineHeight);
	}

	/** Shows the whole text, with the view where it is: in a list at the end,
	 *  it would otherwise follow the text down to its end. */
	private _unfold(): void {
		this._list?._holdAt(this);
		this._expanded = true;
	}

	/** @internal Shows the whole text, or folds it again. Folded, the button
	 *  stays where it was in the view, as the text above it goes. */
	_toggleExpanded = (): void => {
		if (!this._expanded) {
			this._unfold();
			return;
		}
		const button = this.renderRoot.querySelector('.message__expand-button');
		this._expanded = false;
		if (!button) return;
		const before = button.getBoundingClientRect().top;
		// A list that holds the view on a message below this one keeps it.
		if (this._list?._holdsAfter(this)) return;
		void this.updateComplete.then(() => {
			const shift = button.getBoundingClientRect().top - before;
			if (!shift) return;
			const scroller = getOverflowAncestors(this).find((ancestor): ancestor is Element => ancestor instanceof Element && ancestor.scrollHeight > ancestor.clientHeight);
			(scroller ?? window).scrollBy(0, shift);
		});
	};


	// # Metadata

	/** @internal Whether it says "Bewerkt": a deleted message does not. */
	get _isEdited(): boolean {
		return this.edited && !this.deleted;
	}

	/** @internal The time of `datetime`, as the language of the page writes it. */
	get _time(): string {
		return timeText(this, this.datetime);
	}

	/** @internal Who wrote it, as the header says it: the name, the role, and
	 *  that an AI made it. */
	get _spokenAuthor(): string {
		return [this.author, this.authorRole, this.ai ? this._t('components.message.ai-accessible-label') : ''].filter(Boolean).join(', ');
	}

	/** @internal A continued plain message shows its time and whether it was
	 *  edited over its top corner, with its actions, as its line with the name
	 *  steps aside. */
	get _hasCornerMetadata(): boolean {
		return this._shownVariant === 'plain' && this.continued && !this.editing && (this._time !== '' || this._isEdited);
	}


	// # Measuring the metadata

	/** @internal Whether the metadata of a bubble fits on its last line. */
	@state()
	_metadataFits = false;

	/** @internal How wide the last line is with the metadata beside it, in px. */
	@state()
	_metadataRoom = 0;

	/** @internal How high the text was at the last measure, in px. */
	_measuredTextHeight = -1;

	/** @internal How wide the bubble could be at the last measure, in px. */
	_measuredWidth = -1;

	/** The probe whose width the shared observer watches for this message. */
	private _observedWidth: Element | null = null;

	/** The text inside the clip, whose size the shared observer watches for this message. */
	private _observedTextContent: Element | null = null;

	/** Measures the metadata in the next pass, with the other messages that ask. */
	private _scheduleMeasure(): void {
		metadataPass.schedule(this, this.ownerDocument);
	}

	/**
	 * @internal Measures whether the metadata of a bubble, its time and "edited",
	 * fits beside its last line, as in a chat app: then it stands there, at the
	 * bottom, and otherwise on a line of its own. CSS cannot tell, as the text is
	 * in the light DOM. Reads only: the pass writes with `_fitMetadata`, after
	 * reading for every message.
	 */
	_measureMetadata(): MetadataFit {
		const content = this.renderRoot.querySelector<HTMLElement>('.message__content');
		const metadata = this.renderRoot.querySelector<HTMLElement>('.message__bubble-metadata');
		const probe = this.renderRoot.querySelector<HTMLElement>('.message__bubble-width');
		const clip = this.renderRoot.querySelector<HTMLElement>('.message__text-clip');
		const long = clip !== null && this._collapses && clip.scrollHeight > this._foldedHeight(clip) + 1;
		const textHeight = clip?.firstElementChild?.getBoundingClientRect().height ?? -1;
		const fit: MetadataFit = { fits: false, room: 0, width: probe?.getBoundingClientRect().width ?? 0, long, textHeight };
		// Under its last line is the button, which takes the whole width: the
		// time goes on a line of its own, folded or not.
		if (long) return fit;
		const deleted = this.renderRoot.querySelector('.message__deleted-text');
		if (!content || !metadata || !probe || !(this._hasText || deleted) || !metadata.offsetWidth) return fit;
		const style = getComputedStyle(content);
		const rtl = style.direction === 'rtl';
		const box = content.getBoundingClientRect();
		const start = rtl ? box.right - parseFloat(style.paddingRight) : box.left + parseFloat(style.paddingLeft);
		const line = lastLineRects(deleted ? [deleted] : slottedNodes(this));
		if (!line.length) return fit;
		const reach = rtl ? start - Math.min(...line.map((rect) => rect.left)) : Math.max(...line.map((rect) => rect.right)) - start;
		// It stands out past the padding by its negative end margin.
		const width = metadata.getBoundingClientRect().width + parseFloat(getComputedStyle(metadata).marginInlineEnd);
		const free = fit.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		fit.room = Math.ceil(reach + width);
		fit.fits = fit.room <= free;
		return fit;
	}

	/** @internal Puts the metadata where `_measureMetadata` found it fits. */
	_fitMetadata({ fits, room, width, long, textHeight }: MetadataFit): void {
		this._long = long;
		this._measuredTextHeight = textHeight;
		this._measuredWidth = width;
		this._metadataFits = fits;
		this._metadataRoom = room;
	}

	private _watchWidth(): void {
		if (!this.isConnected) return;
		const probe = this.renderRoot.querySelector('.message__bubble-width');
		if (probe === this._observedWidth) return;
		if (this._observedWidth) widthObserver.unobserve(this._observedWidth, this);
		if (probe) widthObserver.observe(probe, this);
		this._observedWidth = probe;
	}

	private _watchText(): void {
		// An update after the removal would hold it in the shared observer.
		if (!this.isConnected) return;
		const text = this.renderRoot.querySelector('.message__text-content');
		if (text === this._observedTextContent) return;
		if (this._observedTextContent) textObserver.unobserve(this._observedTextContent, this);
		if (text) textObserver.observe(text, this);
		this._observedTextContent = text;
	}


	// # Typing

	/** `hidden` is no property of the message, but a `busy` one opens and
	 *  closes with it. */
	private _hiddenObserver: MutationObserver | null = null;

	private _handleHidden = (records: MutationRecord[]): void => {
		const [{ oldValue }] = records;
		if ((oldValue === null) !== this.hidden) return;
		this._toggleShown(!this.hidden);
	};

	/** Shown while it is `hidden`, before it closes. */
	private _lingering = false;
	private _lingerTimer = 0;
	private _resizing?: Animation;

	private _setLingering(on: boolean): void {
		this._lingering = on;
		styleState(this, 'lingering', on);
	}

	private _toggleShown(shown: boolean): void {
		clearTimeout(this._lingerTimer);
		if (shown) {
			// Typing again while it stays: it never went.
			if (this._lingering) {
				this._resizing?.cancel();
				this._setLingering(false);
			} else if (this.busy) {
				void this._growIn();
			}
			return;
		}
		if (!this.busy) return;
		this._setLingering(true);
		this._lingerTimer = window.setTimeout(() => this._shrinkOut(), LINGER_MS);
	}

	/** Grows in, once it has rendered. Not with text in it, such as an answer
	 *  that was coming when the conversation opened: the list looks where to
	 *  open while it would still be small. */
	private async _growIn(): Promise<void> {
		await this.updateComplete;
		if (this.hidden || this._hasText || !this.isConnected) return;
		this._resizing = this._list?._resizeTyping(this, true) ?? undefined;
	}

	private _shrinkOut(): void {
		const closing = this._list?._resizeTyping(this, false);
		this._resizing = closing ?? undefined;
		if (!closing) {
			this._setLingering(false);
			return;
		}
		closing.onfinish = () => {
			this._setLingering(false);
			closing.cancel();
		};
	}


	// # Editing

	/** @internal The text in the field while `editing`, and what it started as. */
	_draft = '';
	private _original = '';

	/** @internal The editor of the app in `editor`, used while editing in place of the plain field. */
	@state()
	_editor: NLDDRichTextEditor | null = null;

	/** The editor of the app while editing: the toolbar gets the size it has in
	 *  the composer, and its `send` saves, and goes no further. */
	private _embedded = new EmbeddedEditorController(this, { onSend: () => this._saveEdit(), sendKey: () => this.sendKey });

	private get _editField(): NLDDRichTextEditor | NLDDMultiLineTextField | null {
		return this._editor ?? this.renderRoot.querySelector('.message__editor-field nldd-multi-line-text-field');
	}

	/** Gives the focus to the edit field, once it is there. */
	private _focusField(): void {
		const intent: FocusIntent = { to: 'field' };
		this._focusIntent = intent;
		void this._putCaretAtEnd(intent);
	}

	/**
	 * Puts the caret at the end of the text, as it would be after typing it.
	 * The field is read after the update: the app can put its editor in just
	 * after `editing`, and the slotchange then intends the focus for that one.
	 */
	private async _putCaretAtEnd(intent: FocusIntent): Promise<void> {
		await this.updateComplete;
		const field = this._editField;
		if (this._focusIntent !== intent) return;
		if (field) {
			await customElements.whenDefined(field.localName);
			await field.updateComplete;
			if (this._focusIntent !== intent) return;
		}
		this._focusIntent = null;
		if (field && this.editing && field === this._editField) field.focusAtEnd();
	}

	/**
	 * Puts the text in the field as Markdown: the `markdown` of the app, or else
	 * what the message makes of its text. The editor of the app reads it as
	 * Markdown too, so there a text without markup gets its backslashes, and
	 * `2 * 3 * 4` keeps its stars; the plain field shows it as it is. Lets
	 * the key of `send-key` save in the editor.
	 */
	private _startEditor(): void {
		this._original = '';
		this._draft = '';
		this._useEditor(this.querySelector<NLDDRichTextEditor>(':scope > nldd-rich-text-editor[slot="editor"]'));
	}

	/** Edits in `editor`, or in the plain field without one. A text that was
	 *  not changed yet starts again as that field reads it; a changed one moves
	 *  with it as it is. */
	private _useEditor(editor: NLDDRichTextEditor | null): void {
		const original = this.markdown || toMarkdown(toPlainHtml(this._content, { tasks: Boolean(editor) }), { escape: Boolean(editor) });
		if (this._draft === this._original) this._draft = original;
		this._original = original;
		this._editor = editor;
		this._embedded.adopt(editor);
		if (!editor) return;
		if (!editor.hasAttribute('accessible-label')) editor.accessibleLabel = this._t('components.message.editor-accessible-label');
		editor.value = this._draft;
	}

	/** @internal An editor the app puts in or takes out while editing, such as
	 *  one it renders a moment after `editing`: the text moves along, and so does
	 *  the focus. Without one the plain field comes back. */
	_handleEditorSlotChange = (event: Event): void => {
		const editor = EmbeddedEditorController.find(event.target as HTMLSlotElement);
		if (editor === this._editor || !this.editing) return;
		const focused = this._focusIntent?.to === 'field'
			|| Boolean(this._editor?.matches(':focus-within') || this.shadowRoot!.activeElement?.closest('.message__editor-field'));
		this._draft = this._editField?.value ?? this._draft;
		this._useEditor(editor);
		if (focused) this._focusField();
	};

	private _endEditing(focused: FocusInMessage | null): void {
		this._focusIntent = focused && { to: 'back', from: focused };
		this.editing = false;
	}

	/** @internal */
	_handleEditInput = (event: Event): void => {
		this._draft = (event.currentTarget as HTMLElement & { value: string }).value;
	};

	/** @internal */
	_handleEditKeydown = (event: KeyboardEvent): void => {
		// Taken already, such as by the list of an editor's typeahead.
		if (event.defaultPrevented) return;
		// The keys of an input method that composes, such as Escape that drops a
		// candidate, are for that method.
		if (event.isComposing || event.keyCode === 229) return;
		if (event.key === 'Escape') {
			// The edit stops, not the sheet or dialog around the conversation.
			event.preventDefault();
			event.stopPropagation();
			this._cancelEdit();
			return;
		}
		// An editor of the app knows when Enter sends, and says so with `send`. On
		// a button Enter presses it.
		if (this._editor || !event.composedPath().includes(this._editField!) || !sendsOnEnter(event, this.sendKey)) return;
		event.preventDefault();
		// Held down on the item that started the edit, it saves nothing.
		if (!event.repeat) this._saveEdit();
	};

	/** @internal */
	_saveEdit = (): void => {
		// Unchanged is a cancel, also when the text the app gave holds what a send
		// would tidy: only changed text is tidied and saved.
		if ((this._editField?.value ?? this._draft) === this._original) {
			this._cancelEdit();
			return;
		}
		const value = this._embedded.settle() ?? this._editField?.value ?? this._draft;
		// What was changed can be gone once tidied, as a space at the end.
		if (value === this._original) {
			this._cancelEdit();
			return;
		}
		// No text left, and no files, is no edit: where the message offers to
		// delete it, the app asks whether it goes, as for that button. An unsent
		// message always offers it.
		if (!value.trim() && !this._hasAttachments) {
			if (this._isUnsent || this._actionList.includes('delete')) this._emit({ action: 'delete' });
			else this._focusField();
			return;
		}
		const focused = this._shownFocus();
		const saved = this.dispatchEvent(new CustomEvent('edit-save', { bubbles: true, composed: true, cancelable: true, detail: { value } }));
		if (saved) this._endEditing(focused);
	};

	/** @internal */
	_cancelEdit = (): void => {
		const focused = this._shownFocus();
		this.dispatchEvent(new CustomEvent('edit-cancel', { bubbles: true, composed: true }));
		this._endEditing(focused);
	};


	// # Unsent

	/** @internal Set by an nldd-messenger that cannot send, as it reconnects or
	 *  is closed: trying again is not offered then. Only an unsent message
	 *  shows it, so only that one draws again: a messenger sets it on each
	 *  of its messages, and a long conversation has many. */
	get _held(): boolean {
		return this._isHeld;
	}

	set _held(held: boolean) {
		if (held === this._isHeld) return;
		this._isHeld = held;
		if (this._isUnsent) this.requestUpdate();
	}

	private _isHeld = false;

	/** @internal Whether it shows that it did not arrive: a deleted message does not. */
	get _isUnsent(): boolean {
		return this.unsent && !this.deleted;
	}

	/** @internal What the line under an `unsent` message says. */
	get _errorText(): string {
		return this.errorText || this._t('components.message.not-sent-error-text');
	}


	// # Showing the actions

	/**
	 * @internal Whether the keyboard brought the focus into the message. A
	 * click on the button that copies leaves the focus on it, and the actions
	 * would then stay in view after the pointer left.
	 */
	@state()
	_focusIn = false;

	/** @internal Whether a tap on a touch screen brought the actions in view. */
	@state()
	_tapped = false;

	/** The pointer of the last press: only a finger or a pen taps. */
	private _pointerType = '';

	private _handlePointerDown = (event: PointerEvent): void => {
		this._pointerType = event.pointerType;
	};

	/** Whether the last press was a tap, of a finger or a pen. */
	private get _byTouch(): boolean {
		return ['touch', 'pen'].includes(this._pointerType);
	}

	/** For a finger: with a keyboard, focus on an action shows them. */
	private _handleClick = (event: Event): void => {
		const layout = this._actionLayout;
		if (!this._byTouch || !((!this.showActions && (layout.buttons.length || layout.more)) || this._hasCornerMetadata)) return;
		const path = event.composedPath();
		const inside = path.slice(0, path.indexOf(this));
		if (inside.some((node) => node instanceof Element && node.matches(CONTROL_SELECTOR))) return;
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


	// # Actions

	/** The button that opens the menu. */
	private get _moreButton(): HTMLElement | null {
		return this.renderRoot.querySelector<HTMLElement>('.message__more-button nldd-icon-button');
	}

	/** The button that opens the reactions. */
	private get _reactButton(): HTMLElement | null {
		return this.renderRoot.querySelector<HTMLElement>('.message__react-button nldd-icon-button');
	}

	/** @internal The actions it has, each once, in the order of `actions`. */
	get _actionList(): MessageAction[] {
		if (this._isUnsent || this.deleted) return [];
		const named = [...new Set((this.actions ?? '').split(/\s+/))] as MessageAction[];
		return named.filter((action) => Object.hasOwn(MESSAGE_ACTIONS, action) && (action !== 'copy' || this._canCopy));
	}

	/**
	 * @internal What stands as a button, and what goes in the menu. The first
	 * ones that can be a button take the places there are. When something is
	 * left, the last place is the menu. `react` has a place of its own wherever
	 * it is listed, so it never goes in the menu. `rate` is two buttons in the
	 * row, and two choices in the menu elsewhere.
	 */
	get _actionLayout(): MessageActionLayout {
		const list = this._actionList;
		const places = this.showActions ? PLACES.row : PLACES[this._shownVariant];
		const width = (action: MessageAction) => (action === 'rate' ? 2 : 1);
		let buttons = list.filter((action) => BUTTON_ACTIONS.has(action) && (this.showActions || action !== 'rate'));
		const needsMenu = () => list.length > buttons.length || this._appMenuItems.length > 0;
		const taken = buttons.reduce((sum, action) => sum + width(action), 0);
		if (taken + (needsMenu() ? 1 : 0) > places) {
			const kept = new Set<MessageAction>(list.includes('react') ? ['react'] : []);
			let used = kept.size;
			for (const action of buttons) {
				if (action === 'react') continue;
				if (used + width(action) > places - 1) break;
				kept.add(action);
				used += width(action);
			}
			buttons = buttons.filter((action) => kept.has(action));
		}
		return { buttons, menu: list.filter((action) => !buttons.includes(action)), more: needsMenu() };
	}

	/** @internal Whether it draws more than the button to copy: a menu, a reaction, a rating. */
	get _needsParts(): boolean {
		// A long text needs the button to show the rest, and a name can be one.
		return this._isUnsent || this.editing || this._long || (Boolean(this.author) && (this.authorButton || Boolean(this.authorHref))) || this._actionList.some((action) => action !== 'copy') || this._reactions.length > 0 || this._appMenuItems.length > 0;
	}

	/** @internal The name of a button, with whose message it is, as every message has it. */
	_actionLabel(text: string): string {
		if (this.outgoing) return this._t('components.message.action-on-own-message-accessible-label', { action: text });
		if (!this.author) return text;
		return this._t('components.message.action-on-message-of-accessible-label', { action: text, author: this.author });
	}

	/** Fires `action`, and says whether the app let it go ahead. */
	private _emit(detail: MessageActionDetail, cancelable = false): boolean {
		return this.dispatchEvent(new CustomEvent<MessageActionDetail>('action', {
			bubbles: true,
			composed: true,
			cancelable,
			detail,
		}));
	}

	/** @internal A button beside the message or in the row. */
	_handleAction = (event: Event): void => {
		// The app can move the message at once, as to the end for a retry,
		// which takes the focus before the update reads it.
		const focused = this._shownFocus();
		if (focused) {
			this._focusIntent = { to: 'back', from: focused };
			this.requestUpdate();
		}
		this._emit({ action: (event.currentTarget as HTMLElement).dataset.action as MessageAction });
	};


	// # Menu

	/** @internal The nldd-menu-items of the app, for the menu. */
	@state()
	_menuItems: Element[] = [];

	/** @internal The items of the app that the menu offers: none on a message
	 *  that was deleted or did not arrive, which offers nothing else either. */
	get _appMenuItems(): Element[] {
		return this.deleted || this._isUnsent ? [] : this._menuItems;
	}

	/** @internal Whether the menu is open. */
	@state()
	_menuOpen = false;

	/** @internal The menu, made the first time there is one: a long conversation
	 *  would hold one per message. */
	_overflow?: OverflowMenu;

	/** @internal Fills the menu just before the click opens it. The menu is made
	 *  on the first press, which opens it then: of a long conversation few
	 *  messages ever open theirs, and each would build one. */
	_fillMenu = (): void => {
		// The button can show while nldd-menu still loads: the menu opens once it is there.
		if (!customElements.get('nldd-menu')) {
			void customElements.whenDefined('nldd-menu').then(() => {
				if (!this._overflow && this.isConnected) this._fillMenu();
			});
			return;
		}
		const { menu } = this._actionLayout;
		const made = !this._overflow;
		this._overflow ??= new OverflowMenu(this, {
			id: 'nldd-message-menu',
			onToggle: (open) => { this._menuOpen = open; },
		});
		this._overflow.replace((copy) => {
			const entries: Element[] = [];
			for (const action of menu) {
				if (action === 'delete') continue;
				if (action === 'rate') entries.push(...RATINGS.map(({ rating, icon, text }) => this._menuItem(action, text, icon, () => this._rate(this.rating === rating ? '' : rating), this.rating === rating)));
				else if (action === 'read-aloud' && this._speaking) entries.push(this._menuItem(action, 'components.message.stop-reading-aloud-action', 'stop', () => this._stopReading()));
				else entries.push(this._menuItem(action, MESSAGE_ACTIONS[action].text, MESSAGE_ACTIONS[action].icon, () => this._runFromMenu(action)));
			}
			const items = this._appMenuItems;
			if (items.length) {
				if (entries.length) entries.push(document.createElement('nldd-menu-divider'));
				entries.push(...items.map(copy));
			}
			if (menu.includes('delete')) {
				if (entries.length) entries.push(document.createElement('nldd-menu-divider'));
				const item = this._menuItem('delete', MESSAGE_ACTIONS.delete.text, MESSAGE_ACTIONS.delete.icon, () => this._runFromMenu('delete'));
				item.setAttribute('destructive', '');
				entries.push(item);
			}
			return entries;
		});
		// The button had no menu to open yet; from now on it opens it itself.
		if (made) {
			this._overflow.anchorTo(this._moreButton);
			this._overflow.menu?.showPopover();
		}
	};

	/** An entry of the menu for `action`, which does nothing once the message no
	 *  longer offers it, such as after it was deleted. */
	private _menuItem(action: MessageAction, text: TranslationKey, icon: string, run: () => void, selected?: boolean): HTMLElement {
		const item = document.createElement('nldd-menu-item');
		item.setAttribute('text', this._t(text));
		if (selected === undefined) item.setAttribute('icon', icon);
		else {
			item.setAttribute('type', 'checkbox');
			item.toggleAttribute('selected', selected);
		}
		item.addEventListener('select', () => {
			if (!this._actionLayout.menu.includes(action)) return;
			this._overflow?.handOff();
			run();
		});
		return item;
	}

	private async _runFromMenu(action: MessageAction): Promise<void> {
		if (action === 'copy') {
			await this._copyFromMenu();
			return;
		}
		if (action === 'read-aloud') {
			this._readAloud();
			return;
		}
		this._emit({ action });
	}

	/**
	 * A popup closes with the button it hangs at, such as when the message is
	 * deleted or busy: open, it would keep the message lit up and offer what it
	 * no longer does. A button taken out lets go of its popup, which then has
	 * no anchor.
	 */
	private _closeOrphans(): void {
		for (const popup of [this._overflow?.menu, this._emojiMenu.value, this._watchedPopover]) {
			if (!popup?.matches(':popover-open') || popup.anchorElement?.checkVisibility()) continue;
			if (popup.localName === 'nldd-popover') (popup as NLDDPopover).hide();
			else popup.hidePopover();
		}
	}


	// # Rating

	/** @internal A thumb, which the toggle button presses or releases itself. */
	_handleRating = (event: CustomEvent<{ selected: boolean }>): void => {
		const rating = (event.currentTarget as HTMLElement).dataset.rating as MessageRating;
		if (!this._rate(event.detail.selected ? rating : '')) event.preventDefault();
	};

	private _rate(rating: MessageRating | ''): boolean {
		if (!this._emit({ action: 'rate', rating }, true)) return false;
		this.rating = rating;
		return true;
	}


	// # Reactions

	/** @internal Whether the popover of `react` is open. */
	@state()
	_reactionsOpen = false;

	/** @internal Whether the popover of `react` is drawn: only from the first time
	 *  it can be wanted, as a long conversation would hold one per message. */
	@state()
	_reactionsReady = false;

	/** @internal Whether the button at the end of the reactions opened the emoji, and not that of `react`. */
	@state()
	_reactionsFromRow = false;

	/** @internal Its own menu of six emoji, once it is drawn. */
	_emojiMenu = createRef<NLDDMenu>();

	/** The popover of the app that `react` opened, watched until it closes. */
	private _watchedPopover: NLDDPopover | null = null;

	/** @internal The reactions with an emoji and a count, as an app may hand over anything. */
	get _reactions(): MessageReaction[] {
		if (this.deleted) return [];
		return (Array.isArray(this.reactions) ? this.reactions : [])
			.filter((reaction) => typeof reaction?.emoji === 'string' && reaction.emoji && Number(reaction.count) > 0);
	}

	/** @internal The emoji the user gave. */
	get _ownReactions(): string[] {
		return this._reactions.filter((reaction) => reaction.mine).map((reaction) => reaction.emoji);
	}

	/** @internal Whether the user can react: the reactions are buttons then. */
	get _canReact(): boolean {
		return this._actionList.includes('react');
	}

	/**
	 * @internal Who gave a reaction, as one sentence: the user first, then
	 * `names`, then how many more there are than it names, so it always adds up
	 * to its count.
	 */
	_givenBy(reaction: MessageReaction): string {
		const names = (Array.isArray(reaction.names) ? reaction.names : []).filter((name) => typeof name === 'string' && name);
		if (reaction.mine) names.unshift(this._t('components.message.you-label'));
		const rest = Number(reaction.count) - names.length;
		if (rest > 0 && !names.length) return rest === 1 ? this._t('components.message.one-person-label') : this._t('components.message.people-label', { count: rest });
		if (rest > 0) names.push(rest === 1 ? this._t('components.message.one-more-person-lowercase-label') : this._t('components.message.more-people-lowercase-label', { count: rest }));
		const last = names.pop() ?? '';
		// "and" from the translations: the language of the page need not be theirs.
		return names.length ? this._t('components.message.names-and-label', { names: names.join(', '), last }) : last;
	}

	/** @internal The name of an emoji: that of one of the six, or the emoji itself. */
	_emojiName(emoji: string): string {
		const known = REACTION_EMOJI.find((entry) => entry.emoji === emoji);
		return known ? this._t(known.text) : emoji;
	}

	/** @internal The emoji with how many gave it. A bubble leaves out a 1: most
	 *  of those conversations are between two, where the emoji says it all. */
	_reactionText(reaction: MessageReaction): string {
		if (this._shownVariant === 'bubble' && Number(reaction.count) === 1) return reaction.emoji;
		return `${reaction.emoji} ${reaction.count}`;
	}

	/** @internal What a screen reader hears for the button of a reaction. */
	_reactionLabel(reaction: MessageReaction): string {
		const emoji = this._emojiName(reaction.emoji);
		const count = Number(reaction.count);
		return count === 1
			? this._t('components.message.one-reaction-accessible-label', { emoji })
			: this._t('components.message.reaction-count-accessible-label', { count, emoji });
	}

	/** The popover of the app, by its id in `reaction-popover`. */
	private get _appPopover(): NLDDPopover | null {
		const root = this.getRootNode() as Document | ShadowRoot;
		return (root.getElementById?.(this.reactionPopover) as NLDDPopover | null) ?? null;
	}

	/** @internal What `react` opens: the popover of the app, or its own six emoji. */
	get _emojiTarget(): NLDDPopover | NLDDMenu | null {
		if (this.reactionPopover) return this._appPopover;
		return this._emojiMenu.value ?? null;
	}

	/** The button that is the name, with `author-href` or `author-button`. */
	private get _authorButton(): NLDDButton | null {
		return this.renderRoot.querySelector<NLDDButton>('.message__author-button nldd-button');
	}

	/** @internal Looks up the popover of `author-interestfor`, also before the
	 *  name opens it: one rendered after the message is not there at first. */
	_findAuthorPopover = (): void => {
		const button = this._authorButton;
		const popover = button && interestTargetOf(this, this.authorInterestfor);
		setState(this, 'no-interest-target', Boolean(button && this.authorInterestfor) && !popover);
		if (!button || button.interestForElement === popover) return;
		button.interestForElement = popover;
		button._interest?.refresh();
	};

	/** @internal */
	_handleAuthorClick = (event: Event): void => {
		this.dispatchEvent(new CustomEvent('author-click', { bubbles: true, composed: true, detail: { anchor: event.currentTarget as HTMLElement } }));
	};

	/** Gives or takes back an emoji, unless the app cancels `action`; says whether it did. */
	private _react(event: CustomEvent<{ selected: boolean; value: string }>): boolean {
		const { selected, value } = event.detail;
		if (!this._emit({ action: 'react', reaction: value, selected }, true)) {
			event.preventDefault();
			return false;
		}
		this.reactions = toggleReaction(this._reactions, value, selected);
		return true;
	}

	/** @internal The button of a reaction under the message: joining in, or taking it back. */
	_handleGivenReaction = (event: CustomEvent<{ selected: boolean; value: string }>): void => {
		this._react(event);
	};

	/** @internal An emoji in the menu of the message. */
	_handleReaction = (event: CustomEvent<{ selected: boolean; value: string }>): void => {
		if (this._react(event)) (event.currentTarget as Element).closest<NLDDMenu>('nldd-menu')?.close();
	};

	/**
	 * @internal Draws the popover before a press on the button of `react` can
	 * open it, with what that button shows.
	 */
	_prepareReactions = (): void => {
		if (!this.reactionPopover) this._reactionsReady = true;
		else this.requestUpdate();
	};

	/**
	 * @internal Before the button opens the popover: one the app shares between
	 * its messages hangs at the button of another, which the button leaves.
	 */
	_handleReactClick = (event: Event): void => {
		this._emit({ action: 'react' });
		const button = event.currentTarget as Element;
		this._reactionsFromRow = Boolean(button.closest('.message__add-reaction-button'));
		this._openReactionsAt(button);
	};

	private _openReactionsAt(button: Element): void {
		// Its own emoji come on the first hover or focus; a click without either
		// opens them here.
		if (!this.reactionPopover && !this._reactionsReady) {
			void this._showAt(button);
			return;
		}
		const target = this._emojiTarget;
		if (!target) return;
		target.anchorElement = button;
		// The button toggles it natively, after this listener.
		if (this.reactionPopover) {
			target.addEventListener('toggle', (toggle) => {
				if ((toggle as ToggleEvent).newState === 'open') this._watchPopover(target as NLDDPopover);
			}, { once: true });
		}
	}

	/** Opens what the button opens that was pressed before the popover was drawn. */
	private async _showAt(anchor?: Element): Promise<void> {
		await loadParts();
		this._prepareReactions();
		await this.updateComplete;
		const target = this._emojiTarget;
		// Gone from the page while it drew the popover.
		if (!target?.isConnected || !anchor) return;
		target.anchorElement = anchor;
		if (target.localName === 'nldd-menu') (target as NLDDMenu).showPopover();
		else (target as NLDDPopover).show();
		if (this.reactionPopover) this._watchPopover(target as NLDDPopover);
	}

	/** @internal Its own six emoji, opened or closed. */
	_handleEmojiToggle = (event: Event): void => {
		const menu = event.currentTarget as Element;
		this._reactionsOpen = (event as ToggleEvent).newState === 'open';
		if (this._reactionsOpen) return;
		this._reactionsFromRow = false;
		// After the menu gave the focus back, to a button that may be gone.
		queueMicrotask(() => {
			if (focusIsFree(menu)) this._handBackFocus();
		});
	};

	/** Follows a popover of the app while `react` has it open. */
	private _watchPopover(popover: NLDDPopover | null): void {
		this._watchedPopover?.removeEventListener('beforetoggle', this._handleWatchedClose);
		this._watchedPopover = popover;
		popover?.addEventListener('beforetoggle', this._handleWatchedClose);
		this._reactionsOpen = popover !== null;
	}

	/** On its way closed: at once, so a button that opens it next can anchor it. */
	private _handleWatchedClose = (event: Event): void => {
		if ((event as ToggleEvent).newState !== 'closed') return;
		const popover = this._watchedPopover;
		this._watchPopover(null);
		this._reactionsFromRow = false;
		// The popover gives the focus back on close, to a button that may be gone.
		popover?.addEventListener('close', () => {
			if (focusIsFree(popover)) this._handBackFocus();
		}, { once: true });
		// Shared by the app, it hangs at the button that opens it next.
		if (popover && this.renderRoot.contains(popover.anchorElement)) popover.anchorElement = null;
	};

	/** Where the focus goes when the button that had it is gone: the way to
	 *  react again. Says whether there was one in view. */
	private _handBackFocus(): boolean {
		const button = [
			...this.renderRoot.querySelectorAll<HTMLElement>('.message__add-reaction-button nldd-icon-button'),
			...this.renderRoot.querySelectorAll<HTMLElement>('.message__react-button nldd-icon-button, .message__more-button nldd-icon-button'),
		].find((candidate) => candidate.checkVisibility());
		if (button) focusAsLastInput(button);
		return Boolean(button);
	}


	// # Copying

	/** @internal Whether the button of the menu shows the outcome of copying. */
	@state()
	_copiedFromMenu = false;

	/** @internal The button that copies the text. */
	_copy = new CopyButtonController(this, {
		// The list scrolls by itself as messages come in.
		keepWhileInView: true,
		write: () => this._write(),
		texts: () => ({
			action: this._t('components.message.copy-action'),
			label: this._copyLabel,
			success: this._t('components.message.copy-success-text'),
			failure: this._t('components.message.copy-failure-text'),
		}),
		appearance: 'neutral-transparent',
	});

	private _copiedTimer?: ReturnType<typeof setTimeout>;

	/** @internal Whether it can copy: not without text, and not where a browser refuses. */
	get _canCopy(): boolean {
		return this._hasText && isClipboardAvailable();
	}

	/** Says whose message it is, since every message has this button. */
	private get _copyLabel(): string {
		if (this.outgoing) return this._t('components.message.copy-own-message-accessible-label');
		if (!this.author) return this._t('components.message.copy-message-accessible-label');
		return this._t('components.message.copy-message-of-accessible-label', { author: this.author });
	}

	private _write(): Promise<void> {
		const content = toPlainHtml(this._content);
		const text = this.markdown || toMarkdown(content);
		if (!hasMarkup(content)) return copyToClipboard(text);
		const box = document.createElement('div');
		box.append(content.cloneNode(true));
		return copyToClipboard(text, box.innerHTML);
	}

	/** Copies from the menu: its item shows the outcome, after a tap only for a while. */
	private async _copyFromMenu(): Promise<void> {
		await this._copy.press();
		this._copiedFromMenu = this._copy.state !== 'idle';
		if (this._byTouch) {
			clearTimeout(this._copiedTimer);
			this._copiedTimer = setTimeout(this._clearCopied, COPY_TOUCH_DURATION_MS);
		}
	}

	/** @internal The button of the menu goes back to its own icon and name. */
	_clearCopied = (): void => {
		if (!this._copiedFromMenu) return;
		clearTimeout(this._copiedTimer);
		this._copiedFromMenu = false;
		this._copy.clear();
	};


	// # Reading aloud

	/** @internal Whether the browser reads this message aloud. */
	@state()
	_speaking = false;

	private _utterance: SpeechSynthesisUtterance | null = null;

	/**
	 * Reads the text with the voice of the browser, in the language of the
	 * message. One message at a time: the browser has one queue, so a new
	 * reading stops the one before. Without that voice the app does it.
	 */
	private _readAloud(): void {
		const synthesis = 'speechSynthesis' in window ? window.speechSynthesis : null;
		if (!this._emit({ action: 'read-aloud' }, true) || !synthesis) return;
		const text = toPlainText(this._content);
		if (!text) return;
		synthesis.cancel();
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = langOf(this) ?? '';
		const done = () => {
			if (this._utterance !== utterance) return;
			this._utterance = null;
			this._speaking = false;
		};
		utterance.addEventListener('end', done);
		utterance.addEventListener('error', done);
		this._utterance = utterance;
		this._speaking = true;
		synthesis.speak(utterance);
	}

	private _stopReading(): void {
		this._utterance = null;
		this._speaking = false;
		if ('speechSynthesis' in window) window.speechSynthesis.cancel();
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message': NLDDMessage;
	}
}
