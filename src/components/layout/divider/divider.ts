/**
 * Nederlandse Digitale Dienst Divider Component (Lit + TypeScript)
 *
 * A rule that visually separates sections of content. With `text` the rule
 * carries a label in its middle that says what starts there, or what the two
 * sides are to each other: "Nieuw" or the day in an nldd-message-list, "of"
 * between two ways to sign in.
 *
 * The label is text and not a heading: a screen reader reads it where it
 * stands, but cannot jump to it. Use an nldd-title for the heading of a
 * section.
 *
 * @element nldd-divider
 * @keywords separator, hr, scheidingslijn, label, datum, nieuw, of
 * @related nldd-spacer, nldd-message-list
 *
 * @attr {'neutral'|'accent'} color - Color of the rule and its label: 'neutral' (the default), or 'accent' for a place that asks for attention, such as where the new messages start
 * @attr {string} text - Label in the middle of the rule
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { dividerStyles } from './divider.styles.js';
import { dividerTemplate } from './divider.template.js';

type Color = 'neutral' | 'accent';

@customElement('nldd-divider')
export class NLDDDivider extends LitElement {
	static override styles = dividerStyles;

	@property({ reflect: true, converter: reflectNonDefault<Color>('neutral') })
	color: Color = 'neutral';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	override render() {
		return dividerTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-divider': NLDDDivider;
	}
}
