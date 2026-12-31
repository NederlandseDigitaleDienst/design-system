/**
 * Nederlandse Digitale Dienst Button Component (Lit + TypeScript)
 *
 * @element nldd-button
 * @keywords knop
 * @related nldd-icon-button, nldd-link, nldd-split-button, nldd-toggle-button
 * @attr {'primary'|'secondary'|'destructive'|'accent-filled'|'accent-transparent'|'neutral-tinted'|'neutral-base'|'neutral-transparent'|'critical-tinted'|'critical-transparent'|'content-filled'|'content-tinted'} appearance - Visual style, color included: 'primary' | 'secondary' | 'destructive' | 'accent-filled' | 'accent-transparent' | 'neutral-tinted' | 'neutral-base' | 'neutral-transparent' | 'critical-tinted' | 'critical-transparent' | 'content-filled' | 'content-tinted'. The content appearances take their colors from --context-content-color, for buttons on colored surfaces; content-filled uses the surface color (--context-background-color) as the label color, so a colored surface of your own sets that variable.
 * @attr {'inherit'|'xs'|'sm'|'md'|'lg'} size - Button size: 'inherit' | 'xs' | 'sm' | 'md' | 'lg' (default: 'md'). 'lg' uses larger text and 24px start/end icons. 'inherit' takes the font and line height of the text around it, for a button in a sentence or a name that opens something. It is as high as the line, so the lines stay where they are. A transparent appearance then stands in the text as text does, in its weight, and shows a surface on hover, on press and while `expanded`. The others keep the weight of a button. It is too low for a button on its own.
 * @attr {string} width - Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px')
 * @attr {string} max-width - Caps the width at this CSS length (e.g. '320px'). Combines with `width="full"`: the button follows its container up to the cap. A label that doesn't fit is truncated with an ellipsis, because a cap only means something if the content respects it.
 * @attr {'left'|'center'|'right'} horizontal-alignment - Horizontal alignment of the button content: 'left' | 'center' | 'right' (default: unset, centered). Most visible with width="full" or a fixed width.
 * @attr {string} text - Button text
 * @attr {string} supporting-text - Supporting text shown below the text (md/lg) or after it (sm/xs), in a secondary color. Part of the accessible name (unless `accessible-label` is set, which replaces the whole accessible name).
 * @attr {string} start-icon - Icon name for the start icon (before text)
 * @attr {string} end-icon - Icon name for the end icon (after text)
 * @attr {boolean} expandable - Whether the button has a icon to indicate it opens a menu or popover
 * @attr {'menu'|'listbox'|'dialog'|'tree'|'grid'} popup-type - Type of popup container this button opens: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid'. Sets aria-haspopup on the inner button and forces aria-expanded to always be present (true/false) so screen readers know the popup state. An nldd-menu or nldd-popover in the `popup` slot, or anchored to this button, sets it itself from the first render; set it only for another kind of popup.
 * @attr {string} popovertarget - ID of a popover element this button invokes, looked up in the tree of this button; the inner button gets the element. Use the popoverTargetElement property instead when the popover lives in another tree. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`.
 * @attr {string} interestfor - ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several controls, or a button in a `<p>`, where markup of your own in the button would break the paragraph. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button.
 * @attr {string} accessible-label - Accessible label for the button, overrides text for screen readers
 * @attr {string} loading-text - What the screen reader announces while `loading` is on, for a button that does more than load: "Aan het bewaren". Leave it out and the activity indicator says its translated "Laden".
 * @attr {string} shortcut - Keyboard shortcut hint shown as keycaps right after the text, e.g. 'Cmd+S'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name, as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable. Keep it for the few main actions of a screen (save, search); a hint on every button is noise.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {boolean} no-tab - Takes the button out of the tab order (tabindex="-1"), for a control owned by a roving container (e.g. a button in a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable.
 * @attr {boolean} single-line - When true, truncates overflowing text with an ellipsis instead of letting it wrap. Requires the button (or an ancestor) to constrain the width.
 * @attr {boolean} expanded - Whether the popover/menu controlled by this button is currently open. Forwarded as aria-expanded on the inner button; toggles the is-expanded visual state.
 * @attr {boolean} loading - Loading state (default: false). Shows an activity indicator over the visually hidden content, sets aria-busy on the inner control and blocks activation, without dropping the button from the tab order (unlike disabled). The content stays laid out, so the button keeps its width. Meant for an action that has to wait for the server, such as sending an application. For most actions, show the result right away and confirm in the background, as the design guidelines describe.
 * @attr {string} form - Id of the form this button submits or resets, for a button that sits outside it. Takes an `nldd-form` as well as a plain `<form>`. Without it the button acts on the form it stands in. The id is looked up in the button's own root, as the platform does it: a button inside a shadow tree does not reach a form in the document around it. An id that finds nothing, or an `nldd-form` that has not rendered its form yet, says so in development rather than letting the click do nothing.
 * @attr {string} name - Name this button adds to the form data when it is the one that submits, as on a native `<button>`: with two submit buttons the server sees which one was pressed. Only used with `type="submit"`. In a `submit` handler, read it with `new FormData(form, event.submitter)` before the handler returns: `event.submitter` is a temporary native button with this name and value, not this element, and it is gone after the event. Enter in a field sends the name of the first submit button in the form.
 * @attr {string} value - Value sent under `name`. Without a `name` nothing is sent.
 * @attr {'button'|'submit'|'reset'} type - Button type for form submission: 'button' | 'submit' | 'reset' (ignored when href is set)
 * @attr {string} href - When set, renders an <a> element instead of <button>
 * @attr {string} target - Link target (e.g. '_blank'); only used when href is set. With '_blank' the button adds a visually hidden "opens in new tab" announcement for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off.
 * @attr {string} rel - Link rel attribute, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set
 * @attr {string} download - Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab.
 *
 * @slot text - Slot for custom button content (e.g. text with inline markup). Wins over `text`. Provide accessible-label when the slotted content isn't plain text.
 * @slot start-icon - Slot for a custom start icon (e.g. custom SVG). Wins over `start-icon`.
 * @slot end-icon - Slot for a custom end icon (e.g. custom SVG). Wins over `end-icon`.
 * @slot popup - A single `nldd-menu` or `nldd-popover` this button invokes. Slotting it auto-anchors the overlay to the button and toggles it on click (no id/anchor wiring). The overlay syncs `expanded` and `aria-haspopup` back onto the button. Add `expandable` for the disclosure chevron. Mirrors nldd-split-button; the manual `anchor`/`popovertarget` wiring keeps working when you don't slot an overlay.
 * @attr {boolean} disabled - Disabled state. Avoid it: let the action run and say afterwards what is missing; the design guidelines say why.
 * @attr {object} translations - Override translation keys (e.g. the "opens in new tab" announcement); unset keys fall back to Dutch.
 * @slot interest - A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. The button keeps its own click, such as a share button that shows who already has access. A reaction you toggle is an nldd-toggle-button, which has this slot too. Focus stays on the button, the popover's content is read as the button's description, and Escape closes it. The pointer can move onto the popover without closing it. Information only: what hover opens cannot be reached with the keyboard, so put no link or button in it, and use the `popup` slot for content you act on. The popover needs no `accessible-label` here: its content is what is read.
 *
 * @fires click - When button is clicked (not fired when disabled)
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { buttonStyles } from './button.styles.js';
import { emojiText } from '../../../utilities/emoji-text.js';
import { template } from './button.template.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { nlddButtonTranslations } from './button.i18n.js';
import { anchorPopoverTarget, OverlayInvoker, popoverTargetOf } from '../../../utilities/overlay-invoker.js';
import { InterestInvoker } from '../../../utilities/interest-invoker.js';
import './../../content/icon/icon.js';
import './../../status-and-feedback/activity-indicator/activity-indicator.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { ShortcutAvailabilityController } from '../../../utilities/shortcut.js';
import { internalsOf, styleState } from '../../../utilities/element-state.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { ownerForm } from '../../../utilities/form-owner.js';
import { submitForm } from '../../../utilities/form-submit.js';

type Appearance =
	| 'primary'
	| 'secondary'
	| 'destructive'
	| 'accent-filled'
	| 'accent-transparent'
	| 'neutral-tinted'
	| 'neutral-base'
	| 'neutral-transparent'
	| 'critical-tinted'
	| 'critical-transparent'
	| 'content-filled'
	| 'content-tinted';
type Size = 'inherit' | 'xs' | 'sm' | 'md' | 'lg';
type ButtonType = 'button' | 'submit' | 'reset';
type PopupType = 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid';

@customElement('nldd-button')
export class NLDDButton extends DescribedBy(withTranslations(LitElement, nlddButtonTranslations)) {
	static override styles = [buttonStyles, emojiText];

	// Form-associated so a type="submit"/"reset" button can drive its form.
	// The inner <button> lives in the shadow root and has no form owner across
	// the shadow boundary, so the host element must carry the association.
	static formAssociated = true;
	private _internals = internalsOf(this);

	@property({ reflect: true, converter: reflectNonDefault<Appearance>('neutral-tinted') })
	appearance: Appearance = 'neutral-tinted';

	@property({ reflect: true, converter: reflectNonDefault<Size>('md') })
	size: Size = 'md';

	/** Width mode: 'full' (stretch to container) or any CSS length. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	width = '';

	@property({ reflect: true, attribute: 'max-width', converter: reflectNonDefault<string>('') })
	maxWidth = '';

	/** Caps the button's width. Combines with `width="full"`: the button follows
	 *  its container until it hits this length. A label that doesn't fit is
	 *  truncated with an ellipsis, as with `single-line`. */
	/** Horizontal alignment of the button content. Most visible with width="full" or a fixed width. */
	@property({ reflect: true, attribute: 'horizontal-alignment', converter: reflectNonDefault<'left' | 'center' | 'right' | ''>('') })
	horizontalAlignment: 'left' | 'center' | 'right' | '' = '';

	/** Take the button out of the tab order (`tabindex="-1"`), for a control owned
	 *  by a roving container (an `nldd-list` sets it on the rows that are not the
	 *  current one) that manages focus itself. Still mouse- and script-focusable. */
	/** Button text. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	/** Supporting text: below the text (md/lg) or after it (sm/xs), in a secondary color. Part of the accessible name (unless `accessible-label` is set, which replaces the whole accessible name). */
	@property({ reflect: true, attribute: 'supporting-text', converter: reflectNonDefault<string>('') })
	supportingText = '';

	/** Icon name for the start icon (before text). An icon in the start-icon slot wins. */
	@property({ type: String, attribute: 'start-icon' })
	startIcon = '';

	/** Icon name for the end icon (after text). An icon in the end-icon slot wins. */
	@property({ type: String, attribute: 'end-icon' })
	endIcon = '';

	@property({ type: Boolean, reflect: true, attribute: 'expandable' })
	expandable = false;

	/**
	 * Type of popup container this button opens. Sets `aria-haspopup` on the
	 * inner button and forces `aria-expanded` to always be present (true/false)
	 * so screen readers can announce both the popup type and its current state.
	 */
	@property({ type: String, reflect: true, attribute: 'popup-type' })
	popupType?: PopupType;

	@property({ type: String })
	popovertarget: string | undefined = undefined;

	/**
	 * Direct element reference to the popover this button invokes: the IDL-only
	 * counterpart to `popovertarget` that works across shadow boundaries.
	 * Use this when the popover lives in a different tree (e.g. an
	 * `nldd-menu` reparented to `<body>`) so the browser still recognizes
	 * this button as the popover's invoker and excludes it from the popover
	 * light-dismiss algorithm. Set programmatically; not reflected to an
	 * HTML attribute (the attribute form is `popovertarget`, ID-based).
	 */
	@property({ attribute: false })
	popoverTargetElement: Element | null = null;

	/**
	 * Action the browser performs when the button is clicked, mirroring the
	 * standard `popovertargetaction` attribute. Defaults to `'toggle'`. Use
	 * `'show'` when a separate handler owns the close path (e.g. the
	 * consumer toggles the popover programmatically) so the browser's
	 * default action doesn't double-fire.
	 */
	@property({ attribute: false })
	popoverTargetAction: 'toggle' | 'show' | 'hide' = 'toggle';

	@property({ type: String, reflect: true })
	interestfor: string | undefined = undefined;

	/** @internal The popover of `interestfor` as an element, for a component
	 *  that has this button in its shadow root, where an id does not reach. */
	@property({ attribute: false })
	interestForElement: Element | null = null;

	/** Accessible label forwarded to the inner <button> or <a>. Use when visible text alone lacks context. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** What the screen reader announces while loading. Empty falls back to the activity indicator's "Laden". */
	@property({ attribute: 'loading-text' })
	loadingText = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	/** @internal Set by a group that draws one border around its controls, such as
	 *  nldd-button-bar: drops this control's own highlight border. No attribute:
	 *  the styles read it as `:state(no-highlight-border)`. */
	@property({ attribute: false })
	noHighlightBorder = false;

	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-tab' })
	noTab = false;

	@property({ type: Boolean, reflect: true, attribute: 'single-line' })
	singleLine = false;

	@property({ type: Boolean, reflect: true })
	expanded = false;

	/**
	 * Loading state. Shows an activity indicator centered over the (visually
	 * hidden) content, marks the inner control `aria-busy="true"` and blocks
	 * activation, without dropping the control from the tab order (unlike
	 * `disabled`). The content stays laid out so the button keeps its width.
	 *
	 * Activation is blocked by stopping the click (as `disabled` does), so a
	 * `click` listener delegated on an ancestor receives nothing while loading.
	 */
	@property({ type: Boolean, reflect: true })
	loading = false;

	/** Sent with the form when this button submits it. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	name = '';

	/** The value sent under `name`. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	value = '';

	@property({ reflect: true, converter: reflectNonDefault<ButtonType>('button') })
	type: ButtonType = 'button';

	/** When set, renders an <a> element instead of <button>. */
	@property({ type: String, reflect: true })
	href: string | undefined = undefined;

	/** Link target (e.g. '_blank'). Only used when href is set. */
	@property({ type: String })
	target: string | undefined = undefined;

	/** Saves the file instead of opening it; only used when href is set. Empty
	 *  for the name from the URL, a name to save it under. */
	/**
	 * Link rel attribute. Only used when href is set.
	 * With target '_blank', 'noopener noreferrer' is added to it.
	 */
	@property({ type: String })
	rel: string | undefined = undefined;

	@property({ type: String })
	download: string | undefined = undefined;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** Shared wiring for an overlay slotted into `popup`: anchors it to this
	 * button and turns clicks into open/close. Not private: the template module
	 * binds its handlers. */
	_popup = new OverlayInvoker(this);

	/** Wiring for a popover slotted into `interest`: opens it on hover, focus
	 * and a long press. Not private: the template module binds its handler. */
	_interest = new InterestInvoker(this);

	/** Renders again when shortcuts become available or unavailable, for the shortcut in the accessible name. */
	private _shortcutAvailability = new ShortcutAvailabilityController(this);

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the disconnect let go of the overlay, and nothing
		// renders again to take it back.
		if (this.hasUpdated) anchorPopoverTarget(this, popoverTargetOf(this, this.popovertarget, this.popoverTargetElement));
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		anchorPopoverTarget(this, null);
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('noHighlightBorder')) styleState(this, 'no-highlight-border', this.noHighlightBorder);
		anchorPopoverTarget(this, popoverTargetOf(this, this.popovertarget, this.popoverTargetElement));
		if (changedProperties.has('interestfor') || changedProperties.has('interestForElement')) this._interest.refresh();
		if (changedProperties.has('maxWidth')) {
			// The cap lands on the host; the inner button is already max-width: 100%
			// of it, so it follows without a variable of its own. Invalid values do
			// nothing, as with width.
			const isValidLength = !!this.maxWidth && CSS.supports('max-width', this.maxWidth);
			this.style.maxWidth = isValidLength ? this.maxWidth : '';
		}
		if (changedProperties.has('width')) {
			const w = this.width;
			// 'full' switches host to block + 100% via CSS attribute selector.
			// A valid CSS length is applied as inline style.width on the host.
			// In either case the inner button stretches via --_button-width, so
			// a custom width on the host translates to a wide button instead of
			// leaving the inner shrink-to-fit. Invalid values do nothing.
			const isFull = w === 'full';
			const isValidLength = !!w && !isFull && CSS.supports('width', w);
			this.style.width = isValidLength ? w : '';
			if (isFull || isValidLength) {
				this.style.setProperty('--_button-width', '100%');
			} else {
				this.style.removeProperty('--_button-width');
			}
		}
	}

	private _handleClick(e: MouseEvent): void {
		if (this.disabled || this.loading) {
			e.preventDefault();
			e.stopPropagation();
			return;
		}
		// Before the browser's own toggle, which runs after this listener: a
		// popover rendered after the button was not there on its last render.
		if (e.currentTarget instanceof HTMLButtonElement) {
			e.currentTarget.popoverTargetElement = popoverTargetOf(this, this.popovertarget, this.popoverTargetElement);
			anchorPopoverTarget(this, e.currentTarget.popoverTargetElement);
		}
		// A slotted overlay makes this button its invoker: toggle it and stop —
		// a popup button neither submits a form nor navigates.
		if (this._popup.handleClick(e)) {
			e.preventDefault();
			return;
		}
		// A link button has no form behavior. Otherwise drive the associated
		// form ourselves: the shadow <button type="submit"|"reset"> can't reach
		// the light-DOM form across the shadow boundary.
		if (this.href) return;
		const form = this._ownerForm();
		if (!form) return;
		if (this.type === 'submit') submitForm(form, this);
		else if (this.type === 'reset') form.reset();
	}

	private _ownerForm(): HTMLFormElement | null {
		return ownerForm(this, this._internals);
	}

	/**
	 * Delegates focus to the inner `<button>` (or `<a>` when `href` is set), so
	 * consumers can call `buttonEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this.shadowRoot?.querySelector<HTMLElement>('.button')?.focus(options);
	}

	/** The button or link it renders, not the host around it. */
	override describedTarget(): Element | null {
		return this.shadowRoot?.querySelector('button, a') ?? null;
	}

	/** The popover in the `interest` slot describes the button. */
	override ownDescriptions(): readonly Element[] {
		return this._interest.overlay ? [this._interest.overlay] : [];
	}

	override render() {
		return template.call(this, {
			handleClick: this._handleClick.bind(this),
		});
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-button': NLDDButton;
	}
}
