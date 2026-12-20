/**
 * Nederlandse Digitale Dienst Message Quote Component (Lit + TypeScript)
 *
 * The message a reply is to: its author and the start of its text, on a small
 * surface of its own with an edge on the start side, as a blockquote has. It
 * stands above the reply in the `quote` slot of an nldd-message, and above the
 * text while you write it, in the `top` slot of an nldd-message-composer, so
 * what you see while writing is what the reply shows.
 *
 * The text is plain text, without the formatting of the message: a quote is
 * there to recognize the message, not to read it again. It is cut off after
 * two lines; a screen reader hears it whole, after "Antwoord op" and the name,
 * or after "Antwoord" without `author`, so it is not taken for part of the
 * message around it.
 *
 * In an nldd-message, the message sets `background` after the surface the
 * quote stands on, as it does for its attachments.
 *
 * With `href` it is a link to that message. Give each nldd-message an `id`,
 * and the quote an `href` of `#` followed by the id of the message it quotes,
 * such as `href="#message-42"`: in an nldd-message-list a click goes to the
 * message there, also when it still has to load. See nldd-message-list. Above
 * the field of a composer it needs none.
 *
 * Above the field it has `dismissible`: a cross in the quote, that fires
 * `dismiss`. Remove the quote then, and with it the reply: the cross stands
 * in what it stops.
 *
 * @element nldd-message-quote
 * @keywords citaat, antwoord, reply
 * @related nldd-messenger, nldd-message-list, nldd-message, nldd-message-composer, nldd-message-list-marker, nldd-blockquote
 *
 * @attr {'base'|'tinted'} background - Surface of the quote: `tinted` (default) on a base surface, `base` on a tinted one. In an nldd-message the message sets it.
 * @attr {string} text - The text of the message that is quoted, as plain text: cut off after two lines
 * @attr {string} author - Who wrote that message
 * @attr {boolean} dismissible - Adds a cross that fires `dismiss`, for the quote above the field of an nldd-message-composer: it stops the reply
 * @attr {string} href - Link to the message that is quoted, such as `#message-42`: an nldd-message-list goes to it
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @fires dismiss - When the user presses the cross. It bubbles. Remove the quote yourself, and stop the reply.
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { nlddMessageQuoteTranslations } from './message-quote.i18n.js';
import { messageQuoteStyles } from './message-quote.styles.js';
import { messageQuoteTemplate } from './message-quote.template.js';

export type MessageQuoteBackground = 'base' | 'tinted';

@customElement('nldd-message-quote')
export class NLDDMessageQuote extends withTranslations(LitElement, nlddMessageQuoteTranslations) {
	static override styles = messageQuoteStyles;

	@property({ type: String, converter: reflectNonDefault('tinted'), reflect: true })
	background: MessageQuoteBackground = 'tinted';

	@property({ type: String })
	text = '';

	@property({ type: String })
	author = '';

	@property({ type: Boolean, reflect: true })
	dismissible = false;

	@property({ type: String })
	href?: string;

	/** @internal */
	_handleDismiss = (): void => {
		this.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
	};

	override render() {
		return messageQuoteTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-quote': NLDDMessageQuote;
	}
}
