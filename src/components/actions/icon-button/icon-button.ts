/**
 * Nederlandse Digitale Dienst Icon Button Component (Lit + TypeScript)
 *
 * @element nldd-icon-button
 * @keywords icoonknop, knop
 * @related nldd-button
 * @attr {'primary'|'secondary'|'destructive'|'accent-filled'|'accent-transparent'|'neutral-tinted'|'neutral-base'|'neutral-transparent'|'critical-tinted'|'critical-transparent'|'content-filled'|'content-tinted'} appearance - Visual style, color included: 'primary' | 'secondary' | 'destructive' | 'accent-filled' | 'accent-transparent' | 'neutral-tinted' | 'neutral-base' | 'neutral-transparent' | 'critical-tinted' | 'critical-transparent' | 'content-filled' | 'content-tinted'. The content appearances take their colors from --context-content-color, for buttons on colored surfaces; content-filled uses the surface color (--context-background-color) for its icon.
 * @attr {'xs'|'sm'|'md'|'lg'} size - Button size: 'xs' | 'sm' | 'md' | 'lg' (default: 'md')
 * @attr {string} width - Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px')
 * @attr {string} text - Button text, used as aria-label and shown below the icon in lg size
 * @attr {string} icon - Icon name for the nldd-icon element. Defaults to a placeholder icon when neither this attribute nor the icon slot is set.
 * @attr {boolean} expandable - Whether the button opens a menu or popover and shows chevron next to the icon
 * @attr {'menu'|'listbox'|'dialog'|'tree'|'grid'} popup-type - Type of popup container this button opens: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid'. Sets aria-haspopup on the inner button and forces aria-expanded to always be present (true/false) so screen readers know the popup state. An nldd-menu or nldd-popover in the `popup` slot, or anchored to this button, sets it itself from the first render; set it only for another kind of popup.
 * @attr {string} popovertarget - ID of a popover element to toggle, looked up in the tree of this button; the inner <button> gets the element. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`.
 * @attr {string} interestfor - ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several controls, or a button in a `<p>`, where markup of your own in the button would break the paragraph. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button.
 * @attr {string} accessible-label - Accessible label for screen readers. Overrides text as aria-label and title tooltip. Use when the visible text alone lacks context for screen readers (e.g. text "Toon", accessible-label "Toon wachtwoord"). The text is still shown visually in lg size regardless.
 * @attr {boolean} hide-lg-text - In lg size, hides the text label and enlarges the icon by one step (28px)
 * @attr {string} loading-text - What the screen reader announces while `loading` is on, for a button that does more than load: "Aan het bewaren". Leave it out and the activity indicator says its translated "Laden".
 * @attr {string} shortcut - Keyboard shortcut hint shown in the tooltip after the text, e.g. 'Alt+P'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Presentatiemodus Alt P"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {boolean} no-tab - Takes the button out of the tab order (tabindex="-1"), for a control owned by a roving container (an nldd-token in nldd-token-field, a button in a row of an nldd-list) that manages focus itself. Still mouse- and script-focusable.
 * @attr {'top' | 'bottom' | 'left' | 'right'} tooltip-placement - Forwarded to the inner nldd-tooltip's `placement` (default: 'bottom'), for a button with something below it that the tooltip would cover, such as the button to the latest message above a message composer.
 * @attr {string} tooltip-timing - Forwarded to the inner nldd-tooltip's `timing`: 'delay' (the default, a 700 ms show-delay), 'instant', or 'never' (suppress the visual tooltip; screen readers still get the aria-label). Use 'never' when the surrounding context already explains the button (e.g. spin buttons in nldd-number-field, the chevron in nldd-split-button).
 * @attr {boolean} expanded - Whether the popover/menu controlled by this button is currently open. Forwarded as aria-expanded on the inner button; toggles the is-expanded visual state.
 * @attr {boolean} loading - Loading state (default: false). Shows an activity indicator over the visually hidden icon, sets aria-busy on the inner control and blocks activation, without dropping the button from the tab order (unlike disabled). Meant for an action that has to wait for the server, such as sending an application. For most actions, show the result right away and confirm in the background, as the design guidelines describe.
 * @attr {string} name - Name this button adds to the form data when it is the one that submits, as on a native `<button>`: with two submit buttons the server sees which one was pressed. Only used with `type="submit"`. In a `submit` handler, read it with `new FormData(form, event.submitter)` before the handler returns: `event.submitter` is a temporary native button with this name and value, not this element, and it is gone after the event. Enter in a field sends the name of the first submit button in the form.
 * @attr {string} value - Value sent under `name`. Without a `name` nothing is sent.
 * @attr {'button'|'submit'|'reset'} type - Button type for form submission: 'button' | 'submit' | 'reset' (ignored when href is set)
 * @attr {string} href - When set, renders an <a> element instead of <button>
 * @attr {string} target - Link target (e.g. '_blank'); only used when href is set. With '_blank' the "opens in new tab" announcement is folded into the aria-label for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off.
 * @attr {string} rel - Link rel attribute, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set
 * @attr {string} download - Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab.
 *
 * @slot icon - Slot for a custom icon (e.g. custom SVG). Wins over `icon`; falls back to a placeholder icon when neither is set.
 * @slot popup - A single `nldd-menu` or `nldd-popover` this button invokes. Slotting it auto-anchors the overlay to the button and toggles it on click (no id/anchor wiring). The overlay syncs `expanded` and `aria-haspopup` back onto the button. Add `expandable` for the disclosure chevron. Mirrors nldd-split-button; manual `popovertarget` wiring keeps working without a slotted overlay.
 * @attr {boolean} disabled - Disabled state. Avoid it: let the action run and say afterwards what is missing; the design guidelines say why.
 * @attr {object} translations - Override translation keys (e.g. the "opens in new tab" announcement); unset keys fall back to Dutch.
 * @slot interest - A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. It takes the place of the button's own tooltip, so let it say what the button does where the icon does not. The button keeps its own click. Focus stays on the button, the popover's content is read as the button's description (after `accessible-label`, which stays its name), and Escape closes it. Information only: put no link or button in it. The popover needs no `accessible-label` here.
 *
 * @example
 * ```html
 * <nldd-icon-button
 * 	href="/aanvraag-a-1042.pdf"
 * 	download
 * 	text="Download"
 * 	icon="download"
 * ></nldd-icon-button>
 * ```
 *
 * @fires click - When button is clicked (not fired when disabled)
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { iconButtonStyles } from './icon-button.styles.js';
import { template } from './icon-button.template.js';
import { submitForm } from '../../../utilities/form-submit.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddIconButtonTranslations } from './icon-button.i18n.js';
import { anchorPopoverTarget, OverlayInvoker, popoverTargetOf } from '../../../utilities/overlay-invoker.js';
import { InterestInvoker } from '../../../utilities/interest-invoker.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { ShortcutAvailabilityController } from '../../../utilities/shortcut.js';
import './../../content/icon/icon.js';
import './../../status-and-feedback/activity-indicator/activity-indicator.js';
import { internalsOf, styleState } from '../../../utilities/element-state.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

export type Size = 'xs' | 'sm' | 'md' | 'lg';
export type Appearance =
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
export type ButtonType = 'button' | 'submit' | 'reset';
export type PopupType = 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid';

@customElement('nldd-icon-button')
export class NLDDIconButton extends DescribedBy(withTranslations(LitElement, nlddIconButtonTranslations)) {
	static override styles = iconButtonStyles;

	// Form-associated so a type="submit"/"reset" icon-button can drive its
	// form. The inner <button> lives in the shadow root and has no form owner
	// across the shadow boundary, so the host element must carry the association.
	static formAssociated = true;
	private _internals = internalsOf(this);

	@property({ reflect: true, converter: reflectNonDefault<Appearance>('neutral-tinted') })
	appearance: Appearance = 'neutral-tinted';

	@property({ reflect: true, converter: reflectNonDefault<Size>('md') })
	size: Size = 'md';

	/** Width mode: 'full' (stretch to container) or any CSS length. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	width = '';

	/** Button text, used as aria-label and shown below the icon in lg size. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ type: String })
	icon = '';

	@property({ type: Boolean, reflect: true, attribute: 'expandable' })
	expandable = false;

	/** @internal Set by a group that draws one border around its controls, such as
	 *  nldd-button-bar: drops this control's own highlight border. No attribute:
	 *  the styles read it as `:state(no-highlight-border)`. */
	@property({ attribute: false })
	noHighlightBorder = false;

	/**
	 * Type of popup container this button opens. Sets `aria-haspopup` on the
	 * inner button and forces `aria-expanded` to always be present (true/false)
	 * so screen readers can announce both the popup type and its current state.
	 */
	@property({ type: String, reflect: true, attribute: 'popup-type' })
	popupType?: PopupType;

	@property({ type: String })
	popovertarget: string | undefined = undefined;

	@property({ type: String, reflect: true })
	interestfor: string | undefined = undefined;

	/** Take the button out of the tab order (`tabindex="-1"`), for a control owned by
	 *  a roving container (e.g. an `nldd-token` in `nldd-token-field`) that manages
	 *  focus itself. Still mouse- and script-focusable. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** In lg size, hides the text label and enlarges the icon by one step (28px). */
	@property({ type: Boolean, reflect: true, attribute: 'hide-lg-text' })
	hideLgText = false;

	/** What the screen reader announces while loading. Empty falls back to the activity indicator's "Laden". */
	@property({ attribute: 'loading-text' })
	loadingText = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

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

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	/** Icon name for the nldd-icon element. An icon in the icon slot wins; with
	 *  neither, a placeholder icon shows. */
	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

	/** Accessible label for screen readers. Overrides text as aria-label and title tooltip.
	 *  The text is still shown visually in lg size regardless. */
	@property({ type: Boolean, reflect: true, attribute: 'no-tab' })
	noTab = false;

	/** Forwarded to the inner nldd-tooltip's `placement`. */
	@property({ reflect: true, attribute: 'tooltip-placement', converter: reflectNonDefault<'top' | 'bottom' | 'left' | 'right'>('bottom') })
	tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'bottom';

	/** Forwarded to the inner nldd-tooltip's `timing`. Use `'never'` to
	 * suppress the visual tooltip; aria-label still describes the button. */
	@property({ reflect: true, attribute: 'tooltip-timing', converter: reflectNonDefault<'delay' | 'instant' | 'never'>('delay') })
	tooltipTiming: 'delay' | 'instant' | 'never' = 'delay';

	@property({ type: Boolean, reflect: true })
	expanded = false;

	/**
	 * Loading state. Shows an activity indicator centered over the (visually
	 * hidden) icon, marks the inner control `aria-busy="true"` and blocks
	 * activation, without dropping the control from the tab order (unlike
	 * `disabled`).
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

	/** Whether an icon is present via attribute or slot. */
	private get _hasIcon(): boolean {
		if (this.icon) return true;
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="icon"]');
		return (slot?.assignedElements().length ?? 0) > 0;
	}


	/** Shared wiring for an overlay slotted into `popup`: anchors it to this
	 * button and turns clicks into open/close. Not private: the template module
	 * binds its handlers. */
	_popup = new OverlayInvoker(this);

	/** Wiring for a popover slotted into `interest`: opens it on hover, focus
	 * and a long press, in place of the tooltip. Not private: the template
	 * module reads it. */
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
		if (changedProperties.has('interestfor')) this._interest.refresh();
		if (changedProperties.has('width')) {
			const w = this.width;
			// 'full' switches host to block + 100% via CSS attribute selector.
			// A valid CSS length is applied as inline style.width on the host.
			// In either case the inner button stretches via --_icon-button-width, so
			// a custom width on the host translates to a wide button instead
			// of leaving the size-based square. Invalid values do nothing.
			const isFull = w === 'full';
			const isValidLength = !!w && !isFull && CSS.supports('width', w);
			this.style.width = isValidLength ? w : '';
			if (isFull || isValidLength) {
				this.style.setProperty('--_icon-button-width', '100%');
			} else {
				this.style.removeProperty('--_icon-button-width');
			}
		}
	}

	protected _handleClick(e: MouseEvent): void {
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
		// A link icon-button has no form behavior. Otherwise drive the
		// associated form ourselves: the shadow <button type="submit"|"reset">
		// can't reach the light-DOM form across the shadow boundary.
		if (this.href) return;
		const form = this._internals.form;
		if (!form) return;
		if (this.type === 'submit') submitForm(form, this);
		else if (this.type === 'reset') form.reset();
	}

	/**
	 * Delegates focus to the inner `<button>` (or `<a>` when `href` is set), so
	 * consumers can call `iconButtonEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this.shadowRoot?.querySelector<HTMLElement>('.icon-button')?.focus(options);
	}

	// Stable reference (not an inline arrow) so Lit does not re-add the slot
	// listener every render; mirrors the other @slotchange handlers.
	_onIconSlotChange(): void {
		this.requestUpdate();
	}

	/** The button or link it renders, not the host around it. */
	override describedTarget(): Element | null {
		return this.shadowRoot?.querySelector('.icon-button') ?? null;
	}

	/** The popover in the `interest` slot describes the button. */
	override ownDescriptions(): readonly Element[] {
		return this._interest.overlay ? [this._interest.overlay] : [];
	}

	override render() {
		return template.call(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-icon-button': NLDDIconButton;
	}
}
