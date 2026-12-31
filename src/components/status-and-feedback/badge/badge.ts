/**
 * Nederlandse Digitale Dienst Badge Component (Lit + TypeScript)
 *
 * Shows the state of something, or how much of it there is: a status, a number
 * of unread messages, a dot saying something is new. What it says is decided by
 * the system, and it changes without anyone touching it. A badge is never
 * interactive.
 *
 * It shows text, a number and/or an icon; with no content it becomes a dot. Put
 * it in a corner of another element (an icon, for instance) or on its own.
 *
 * An open dot (`outline`) beside a filled one gives two states that also differ
 * without color, such as offline and online.
 *
 * For a property someone assigns to something, such as a category, a role or a
 * certification, use `nldd-tag`. For standalone data the user works with, such
 * as a chosen person or an active filter, use `nldd-token`.
 *
 * @element nldd-badge
 * @keywords count, dot, indicator, teller
 * @related nldd-token, nldd-tag
 * @attr {'critical'|'accent'|'neutral'|'warning'|'success'|'content'} color - The meaning of the badge, the same set as nldd-status-bar, or 'content' to fill in the content color around it: the `--context-content-color` a surface, a button or a selected row sets. Default: 'critical'. A badge is a signal, not a category, so it has no Rijkshuisstijl colors: the theme picks the accent, and `custom-color` takes any other. Another value falls back to 'accent' and says so in development.
 * @attr {string} custom-color - A color of its own, as any CSS color value ('#a90061', 'oklch(0.6 0.2 20)', 'var(--brand-cable-blue)'). For a color the design system cannot know: the jacket of a cable, a color someone picked. It wins over `color`. Whatever it paints, the text and icon on top become white or black, whichever contrasts. The text on it is black or white, picked on the relative luminance of the fill, so it clears 4.5:1 whatever color you hand it.
 * @attr {'sm'|'md'} size - Size: 'sm' | 'md' (default: 'md')
 * @attr {boolean} pulse - Grows a ring out of the badge and fades it, for something happening right now (a live connection, an outage). Respects `prefers-reduced-motion`.
 * @attr {boolean} outline - Shows a dot as an open ring in its color, filled with the surface color. For the counterpart of a filled dot, such as offline beside online: the two then differ in more than color. Only for a dot; with text, a number or an icon it does nothing.
 * @attr {string} text - Text (takes precedence over number)
 * @attr {number} number - Numeric value. Shortened when it is over max
 * @attr {number} max - Value above which number is shown as "{max}+" (default: 99)
 * @attr {string} icon - Icon name. Icon-only renders as a square; with text or number the icon goes on the left.
 * @attr {string} accessible-label - What a screen reader hears instead of the text or number, such as '10 taken' for `number="10"`. Without it a screen reader hears what the badge shows, and a dot or a lone icon is the i18n default ("Notificatie").
 * @attr {boolean} decorative - Hides the badge from assistive software (use when the text beside it says the same, such as a dot next to a status word)
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { badgeStyles } from './badge.styles.js';
import { template } from './badge.template.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddBadgeTranslations } from './badge.i18n.js';
import './../../content/icon/icon.js';

type Color = 'critical' | 'accent' | 'neutral' | 'warning' | 'success' | 'content';
const COLORS: ReadonlySet<string> = new Set<Color>(['critical', 'accent', 'neutral', 'warning', 'success', 'content']);
type Size = 'sm' | 'md';

@customElement('nldd-badge')
export class NLDDBadge extends withTranslations(LitElement, nlddBadgeTranslations) {
	static override styles = badgeStyles;

	@property({ reflect: true, converter: reflectNonDefault<Color>('critical') })
	color: Color = 'critical';

	/** Handed to the styles as a custom property rather than read from the
	 *  attribute in CSS: `attr()` with a type is not available everywhere yet,
	 *  and this keeps one code path. */
	@property({ reflect: true, attribute: 'custom-color', converter: reflectNonDefault<string>('') })
	customColor = '';

	@property({ reflect: true, converter: reflectNonDefault<Size>('md') })
	size: Size = 'md';

	@property({ type: Boolean, reflect: true })
	pulse = false;

	@property({ type: Boolean, reflect: true })
	outline = false;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ type: Number, reflect: true })
	number: number | undefined = undefined;

	@property({ reflect: true, converter: reflectNonDefault<number>(99) })
	max = 99;

	// Reflected with the label, so an nldd-avatar can place the badge and take
	// it into its name when a framework sets properties.
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	icon = '';

	@property({ reflect: true, attribute: 'accessible-label', converter: reflectNonDefault<string>('') })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	decorative = false;

	// Before the render, so an unknown color paints as the accent from the
	// first frame rather than as critical first.
	override willUpdate(changed: Map<string, unknown>): void {
		if (!changed.has('color')) return;
		this.toggleAttribute('data-color-fallback', !COLORS.has(this.color));
	}

	override updated(changed: Map<string, unknown>): void {
		if (!changed.has('customColor')) return;
		if (this.customColor) this.style.setProperty('--_badge-custom-color', this.customColor);
		else this.style.removeProperty('--_badge-custom-color');
	}

	get _hasText(): boolean {
		return !!this.text || typeof this.number === 'number';
	}

	get _isDot(): boolean {
		return !this._hasText && !this.icon;
	}

	get _isIconOnly(): boolean {
		return !!this.icon && !this._hasText;
	}

	get _displayValue(): string {
		if (this.text) return this.text;
		if (typeof this.number === 'number') {
			return this.number > this.max ? `${this.max}+` : String(this.number);
		}
		return '';
	}

	get _ariaLabel(): string {
		if (this.accessibleLabel) return this.accessibleLabel;
		if (this._hasText) return this._displayValue;
		return this._t('components.badge.notification-label');
	}

	override render() {
		return template(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-badge': NLDDBadge;
	}
}
