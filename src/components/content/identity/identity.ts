/**
 * Nederlandse Digitale Dienst Identity Component (Lit + TypeScript)
 *
 * An editorial line that shows authors or editors: optional avatar or avatars,
 * a name line and supporting text (a role or a date, for instance). Every part
 * is optional.
 *
 * The name line and the supporting text come in as an attribute, which the
 * component draws as a `<p>`, or as a `<p>` of your own in the slot. Use the
 * slot for richer content and put it in that `<p>`: a `<time datetime="…">`
 * for a machine-readable date, or an `nldd-link` to the author's profile. Text
 * with a plain link, bold or code in it goes in the slot as an `nldd-text`
 * with the `<p>` in it, which brings the inline styles of nldd-text. Slotted
 * content replaces the matching attribute. Each of the two chooses for itself,
 * so a `<p>` with a link in `text` can go with plain `supporting-text`.
 * The element in a slot takes the text style of the identity, an nldd-text
 * too: a font, margin or other style the page sets on it does not apply, and
 * nor does a `size`, `color` or `weight` on the nldd-text.
 *
 * The name line, the supporting text and the links in them take their colors
 * from the surface the identity stands on, such as the accent content area of
 * `nldd-hero`. On such a colored surface, slot the avatar and give it
 * `color="content"`: the neutral fill hardly stands out there in the dark
 * scheme. An avatar from `avatar-src` is always neutral.
 *
 * One avatar you slot as it is, and identity gives it its size. For more than
 * one, slot an `nldd-avatar-group`: that overlaps them and draws the ring in the
 * surface color. Identity does not build that group itself, because the avatars
 * are the consumer's light DOM and a group can only style what arrives as its
 * own child. On a colored surface, pass that color on through
 * `--context-background-color` so the ring follows it. Set the avatars to decorative (or an `img` to `alt=""`) when the
 * names already stand in the text.
 *
 * To show whether someone is online, slot the avatar with an `nldd-badge` in its
 * `badge` slot. The avatar stays decorative: only the badge is then heard, before
 * the name.
 *
 * On narrow widths (an sm container, 640px and under) with more than one avatar
 * the row of avatars moves above the names, so the text keeps the full width.
 * With one avatar the identity stays on a single line.
 *
 * For a single avatar you can also hand over `avatar-src` (with an optional
 * `avatar-srcset`) as an attribute instead of slotting; its size is fixed at
 * 40px. Slotted avatars take precedence over `avatar-src`.
 *
 * @element nldd-identity
 * @keywords avatar, auteur, afzender
 * @related nldd-avatar, nldd-avatar-group, nldd-badge
 *
 * @attr {string} text - Name line (e.g. "Jan Jansen and Piet Pietersen"); the fallback when the text slot is empty
 * @attr {string} supporting-text - Supporting text under the name line (a role or a date, for instance); the fallback when the supporting-text slot is empty
 * @attr {string} avatar-src - Source of a single avatar (an alternative to the avatars slot); ignored as soon as the avatars slot is filled
 * @attr {string} avatar-srcset - Responsive source set for the avatar-src image
 * @attr {string} avatar-alt - Alt text for the avatar-src image; empty means decorative
 *
 * @slot avatars - One avatar (`nldd-avatar` or `img`), or an `nldd-avatar-group` for more
 * @accepts img, p
 * @slot text - A `<p>` of your own for a name line that is more than text (with a link to the author's profile, for instance), or an nldd-text with a `<p>` in it for text with a link, bold or code
 * @slot supporting-text - A `<p>` of your own for supporting text that is more than text (with a time element, for instance), or an nldd-text with a `<p>` in it for text with a link, bold or code
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { slottedNodes } from '../../../utilities/slot-content.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { identityStyles } from './identity.styles.js';
import { identityTemplate } from './identity.template.js';
import '../avatar/avatar.js';
import '../avatar-group/avatar-group.js';

@customElement('nldd-identity')
export class NLDDIdentity extends LitElement {
	static override styles = identityStyles;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ reflect: true, attribute: 'supporting-text', converter: reflectNonDefault<string>('') })
	supportingText = '';

	@property({ type: String, attribute: 'avatar-src' })
	avatarSrc = '';

	@property({ type: String, attribute: 'avatar-srcset' })
	avatarSrcset = '';

	@property({ type: String, attribute: 'avatar-alt' })
	avatarAlt = '';

	@state()
	_hasSlottedAvatars = false;

	/** Number of slotted avatars. Drives the responsive layout: with two or
	 *  more avatars, a small-container identity stacks the avatars above the
	 *  names (see the `data-multiple-avatars` hook in the template/styles).
	 *  A slotted group counts as the avatars it holds, not as one element. */
	@state()
	_avatarCount = 0;

	@state()
	_hasSlottedText = false;

	@state()
	_hasSlottedSupportingText = false;

	/** Tracks slot content so the text / supporting-text attribute fallbacks
	 *  only render when their slot is empty. Bound per slot in the template via
	 *  @slotchange, so Lit owns the listener lifecycle (it survives a
	 *  move-and-reinsert). */
	_onSlotChange = (e: Event): void => {
		const slot = e.target as HTMLSlotElement;
		this._readSlot(slot.name, slot.assignedElements());
	};

	/** Reads the children as the host connects, so the first render already
	 *  draws the box that fits them instead of swapping it on slotchange. */
	override connectedCallback(): void {
		super.connectedCallback();
		for (const name of ['avatars', 'text', 'supporting-text']) {
			this._readSlot(name, slottedNodes(this, name).filter((node): node is Element => node instanceof Element));
		}
	}

	private _readSlot(name: string, assigned: Element[]): void {
		if (name === 'avatars') {
			this._avatarCount = assigned
				.reduce((total, el) => total + (el.localName === 'nldd-avatar-group' ? el.children.length : 1), 0);
			this._hasSlottedAvatars = assigned.length > 0;
		}
		else if (name === 'text') this._hasSlottedText = assigned.length > 0;
		else if (name === 'supporting-text') this._hasSlottedSupportingText = assigned.length > 0;
	}

	override render() {
		return identityTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-identity': NLDDIdentity;
	}
}
