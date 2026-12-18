/**
 * Nederlandse Digitale Dienst Divider Component (Lit + TypeScript)
 *
 * A rule that visually separates sections of content. With `text` the rule
 * carries a label in its middle that says what starts there, or what the two
 * sides are to each other: "Afgerond" above what is done, "of" between two
 * ways to sign in. Between the messages of an nldd-message-list, a day or
 * "Nieuw" is an nldd-message-list-marker.
 *
 * A label that names what comes after it, such as "Afgerond", is a heading:
 * give it a `heading-level`, one below the heading above it, and a screen
 * reader can jump to it. "of" names nothing, and stays text. Use an nldd-title
 * for the heading of a section of a page.
 *
 * @element nldd-divider
 * @keywords separator, hr, scheidingslijn, label, nieuw, of
 * @related nldd-spacer, nldd-message-list-marker
 *
 * @attr {'neutral'|'accent'} color - Color of the rule and its label: 'neutral' (the default), or 'accent' for a place that asks for attention, such as where the new messages start
 * @attr {string} text - Label in the middle of the rule
 * @attr {1|2|3|4|5|6} heading-level - Renders the label as h1–h6, for a label that names what comes after it; absent renders it as text. The look stays the same.
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { dividerStyles } from './divider.styles.js';
import { dividerTemplate } from './divider.template.js';

type Color = 'neutral' | 'accent';
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

@customElement('nldd-divider')
export class NLDDDivider extends LitElement {
	static override styles = dividerStyles;

	@property({ reflect: true, converter: reflectNonDefault<Color>('neutral') })
	color: Color = 'neutral';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ type: Number, reflect: true, attribute: 'heading-level' })
	headingLevel: HeadingLevel | null = null;

	override render() {
		return dividerTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-divider': NLDDDivider;
	}
}
