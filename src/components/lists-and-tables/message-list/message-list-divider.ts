/**
 * Nederlandse Digitale Dienst Message List Divider Component (Lit + TypeScript)
 *
 * A line with a label across an nldd-message-list: the day the messages
 * under it were sent, or where the new messages start (`color="accent"`). A
 * message under it starts a new group, with its avatar and its name.
 *
 * @element nldd-message-list-divider
 *
 * @attr {'neutral'|'accent'} color - `neutral` (the default), or `accent` for where the new messages start
 * @attr {string} text - The label, such as the day or "Nieuw"
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { messageListDividerStyles } from './message-list-divider.styles.js';
import { messageListDividerTemplate } from './message-list-divider.template.js';

type Color = 'neutral' | 'accent';

@customElement('nldd-message-list-divider')
export class NLDDMessageListDivider extends LitElement {

	static override styles = messageListDividerStyles;


	@property({ type: String, reflect: true })
	color: Color = 'neutral';

	@property({ type: String, reflect: true })
	text = '';

	override render() {
		return messageListDividerTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-list-divider': NLDDMessageListDivider;
	}
}
