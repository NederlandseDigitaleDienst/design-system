/**
 * Nederlandse Digitale Dienst Toggle Button Component (Lit + TypeScript)
 *
 * A selectable button that toggles between selected and unselected.
 * Available as a button (aria-pressed), a checkbox, or a radio.
 *
 * The label stays the same in both states: the state is in aria-pressed (or
 * checked) and in the border and tint, so a screen reader says "Favoriet, pressed". A label
 * that changes with the state ("Volgen", then "Ontvolgen") says what the
 * button does next; that is an nldd-button whose text you change, not a toggle.
 *
 * In radio mode the button itself is the radio: it carries the role, the state
 * and its place in the group. A native radio in a shadow root of its own would
 * be a group of one, counted as "1 of 1" and stopped at by Tab.
 *
 * @element nldd-toggle-button
 * @keywords toggle, aan-uitknop, selected
 * @related nldd-switch, nldd-button
 *
 * @attr {'text' | 'icon' | 'icon-and-text'} variant - What renders: text, icon, or both. Unset → auto-detect from text/icon attributes.
 * @attr {'neutral-tinted' | 'neutral-base' | 'neutral-transparent' | 'accent-transparent'} appearance - Visual style, color included (default: 'neutral-tinted'). Selected has a border and a light tint in each of them, which leaves the colors of an emoji or a flag as they are; the transparent ones are for a toggle among transparent buttons, and with a selected-icon they stay quiet when on.
 * @attr {'xs' | 'sm' | 'md' | 'lg'} size - Button size (default: 'md')
 * @attr {string} width - Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px')
 * @attr {string} text - Button text
 * @attr {string} icon - Icon name for nldd-icon
 * @attr {string} selected-icon - Icon shown instead of `icon` while selected, such as `check-mark` for `plus` or `heart-filled` for `heart`. The appearances with a surface get their border and tint when on, as without one. The transparent appearances stay quiet when on with a selected-icon: the change of shape says it is on. Without one, or with `variant="text"` where the icon does not render, they get the border and tint too, so the state always shows.
 * @attr {string} interestfor - ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several buttons, such as who reacted in a row of reactions. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button.
 * @attr {string} accessible-label - Accessible label; required for icon-only usage
 * @attr {string} shortcut - Keyboard shortcut hint shown in the tooltip, e.g. 'Cmd+B'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Vet Cmd B"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {boolean} no-tab - Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable.
 * @attr {boolean} selected - Selected state
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Name for form submission (checkbox/radio)
 * @attr {string} value - Value for form submission (checkbox/radio)
 * @attr {'button' | 'checkbox' | 'radio'} type - What the button is: a button with aria-pressed, a native checkbox, or a radio (default: 'button')
 * @attr {boolean} required - A checkbox has to be selected. On its own it asks for this button; in an nldd-toggle-button-group, which sets it on its buttons, for any button of the group.
 * @attr {boolean} disabled - Disabled state
 *
 *
 * @slot icon - Slot for a custom icon (e.g. custom SVG). Wins over `icon` and `selected-icon`.
 * @slot interest - A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. It takes the place of the tooltip of an icon-only button, so let it say what the button does where the icon does not. The button keeps its own click, such as a reaction that you toggle and that shows who reacted. Focus stays on the button, the popover's content is read as the button's description, and Escape closes it. Information only: put no link or button in it. The popover needs no `accessible-label` here.
 *
 * @fires change - When selection changes; detail: { selected: boolean, value: string }. With `type="button"` or `"checkbox"` it is cancelable: `preventDefault()` keeps the old state, so the app decides, for instance once a server has accepted the change. Set `selected` yourself then. A radio is always chosen, since its group has already moved on.
 */

import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, uncheckedValidity, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import type { RadioPosition } from '../../../utilities/radio-position.js';
import { setOwnedAttribute } from '../../../utilities/attribute-owned.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { toggleButtonStyles } from './toggle-button.styles.js';
import { emojiText } from '../../../utilities/emoji-text.js';
import { toggleButtonTemplate } from './toggle-button.template.js';
import './../../content/icon/icon.js';
import type { NLDDTooltip } from '../../content/tooltip/tooltip.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { ShortcutAvailabilityController, shortcutLabel } from '../../../utilities/shortcut.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { InterestInvoker } from '../../../utilities/interest-invoker.js';
import { ChoiceGroup } from '../../../utilities/choice-group.js';

export type ToggleButtonType = 'button' | 'checkbox' | 'radio';
export type ToggleButtonAppearance = 'neutral-tinted' | 'neutral-base' | 'neutral-transparent' | 'accent-transparent';
export type ToggleButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type ToggleButtonVariant = 'text' | 'icon' | 'icon-and-text';

@customElement('nldd-toggle-button')
export class NLDDToggleButton extends DescribedBy(FormAssociated(LitElement)) {

	static override styles = [toggleButtonStyles, emojiText];

	static formProperties = ['selected'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;



	@property({ reflect: true, converter: reflectNonDefault<ToggleButtonVariant | ''>('') })
	variant: ToggleButtonVariant | '' = '';

	@property({ reflect: true, converter: reflectNonDefault<ToggleButtonAppearance>('neutral-tinted') })
	appearance: ToggleButtonAppearance = 'neutral-tinted';

	@property({ reflect: true, converter: reflectNonDefault<ToggleButtonSize>('md') })
	size: ToggleButtonSize = 'md';

	/** Width mode: 'full' (stretch to container) or any CSS length. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	width = '';

	/** Button text. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	/** Icon name for the nldd-icon element. An icon in the icon slot wins; the
	 *  icon and icon-and-text variants show a placeholder icon when neither is provided. */
	@property({ type: String })
	icon = '';

	/** Icon shown instead of `icon` while selected. On the transparent
	 *  appearances it replaces the fill, so it is reflected for the styles. */
	@property({ reflect: true, attribute: 'selected-icon', converter: reflectNonDefault<string>('') })
	selectedIcon = '';

	@property({ type: String, reflect: true })
	interestfor: string | undefined = undefined;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

	/** Take the control out of the tab order (`tabindex="-1"`), for a control
	 *  owned by a roving container (an `nldd-list` sets it on the rows that are
	 *  not the current one) that manages focus itself. Still mouse- and
	 *  script-focusable. */
	@property({ type: Boolean, reflect: true, attribute: 'no-tab' })
	noTab = false;

	@property({ type: Boolean, reflect: true })
	selected = false;

	/**
	 * Marks the control as invalid.
	 *
	 * Announced and not drawn. What is wrong belongs in an
	 * nldd-validation-list, in words: a red ring around a single
	 * checkbox or radio would say the option is wrong, while it is the question
	 * that is unanswered. `aria-invalid` still goes on the control, because
	 * choosing not to show something is not a reason to keep quiet about it.
	 */
	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	@property({ type: String })
	value = 'on';

	@property({ reflect: true, converter: reflectNonDefault<ToggleButtonType>('button') })
	type: ToggleButtonType = 'button';

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** Wiring for a popover slotted into `interest`: opens it on hover, focus
	 * and a long press, in place of the tooltip. Not private: the template
	 * module reads it. */
	_interest = new InterestInvoker(this);

	/** `width` as a CSS length, or '' for 'full' and for a value that is none. */
	private get _widthLength(): string {
		return this.width !== 'full' && CSS.supports('width', this.width) ? this.width : '';
	}

	/** Whether the button fills the host, rather than taking the width of its content. */
	get _fillsHost(): boolean {
		return this.width === 'full' || this._widthLength !== '';
	}

	/** Whether an icon is present via attribute or slot. */
	get _hasIcon(): boolean {
		if (this.icon) return true;
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="icon"]');
		if (slot && slot.assignedElements().length > 0) return true;
		/* On the first render the shadow slot doesn't exist yet, so fall
		 * back to a light-DOM check so the initial render can see slotted
		 * content. The slotchange handler triggers re-renders for later
		 * changes. */
		return this.querySelector(':scope > [slot="icon"]') !== null;
	}


	/** Set by nldd-toggle-button-group in radio mode: this button's place in the
	 *  group, which it cannot count by itself. */
	@state()
	_groupPosition: RadioPosition | null = null;

	/** Set by nldd-toggle-button-group. What `required` asks of a radio is
	 *  whether anything in the group is selected, not this one. */
	@state()
	_groupHasSelection = false;

	/** The aria-label this button wrote on itself, so it only takes back its own. */
	private _appliedRadioLabel: string | null = null;

	/** Renders again when shortcuts become available or unavailable, for the shortcut in the accessible name. */
	private _shortcutAvailability = new ShortcutAvailabilityController(this);

	/** Also when the app sets `selected` or a form resets it: the group moves
	 *  the stop for Tab along, which it cannot see by itself. */
	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		if (this.hasUpdated && (changed.has('selected') || changed.has('disabled'))) {
			ChoiceGroup.of(this)?.optionChanged(this);
		}
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('interestfor')) this._interest.refresh();
		// Only once it has a width: an inline width of the app stays until then.
		if (changed.has('width') && (this.width || changed.get('width'))) this.style.width = this._widthLength;
		if (changed.has('selected') || changed.has('value') || changed.has('type')) {
			this.commitFormValue();
		}
		this._syncRadioAria();
	}

	/**
	 * In radio mode this element is the radio.
	 *
	 * A native radio in a shadow root of its own is a group of one: a screen
	 * reader counts it as "1 of 1" and Tab stops at every option. The role on the
	 * element itself puts the group back in one tree. The other two types keep
	 * the control they render: a checkbox input, or a button with aria-pressed.
	 */
	private _syncRadioAria(): void {
		if (this.type !== 'radio') {
			for (const name of ['role', 'aria-checked', 'aria-disabled', 'aria-posinset', 'aria-setsize', 'tabindex']) {
				this.removeAttribute(name);
			}
			this._appliedRadioLabel = setOwnedAttribute(this, 'aria-label', '', this._appliedRadioLabel);
			return;
		}
		this.setAttribute('role', 'radio');
		this.setAttribute('aria-checked', String(this.selected));
		const radioLabel = [this.accessibleLabel || this.text, shortcutLabel(this)].filter(Boolean).join(' ');
		this._appliedRadioLabel = setOwnedAttribute(this, 'aria-label', radioLabel, this._appliedRadioLabel);
		if (this.disabled) this.setAttribute('aria-disabled', 'true');
		else this.removeAttribute('aria-disabled');

		const position = this._groupPosition;
		if (position) {
			this.setAttribute('aria-posinset', String(position.posInSet));
			this.setAttribute('aria-setsize', String(position.setSize));
		} else {
			this.removeAttribute('aria-posinset');
			this.removeAttribute('aria-setsize');
		}
		const tabbable = !this.disabled && !this.noTab && position?.tabbable !== false;
		this.setAttribute('tabindex', tabbable ? '0' : '-1');
	}

	private _onRadioClick = (event: MouseEvent): void => {
		if (this.type !== 'radio') return;
		// The popover in the interest slot is a child of this element.
		const overlay = this._interest.overlay;
		if (overlay && event.composedPath().includes(overlay)) return;
		this.toggle();
	};

	private _onRadioKeyDown = (e: KeyboardEvent): void => {
		if (this.type !== 'radio' || this.disabled) return;
		// The keys a native radio answers to. The arrow keys belong to the group.
		if (e.key === ' ') {
			e.preventDefault();
			this.toggle();
			return;
		}
		if (e.key === 'Enter') {
			submitOnEnter(this, e);
			return;
		}
	};

	override formValue(): FormValue {
		// Only checkbox/radio variants participate in form submission.
		const submits = this.type === 'checkbox' || this.type === 'radio';
		return submits && this.selected ? this.value : null;
	}

	/** A checkbox answers `required` itself, group-aware: it is satisfied when it,
	 *  or any sibling in the group, is selected (`_groupHasSelection`). So a
	 *  required group asks for at least one, not for every box. Radio answers it
	 *  through its hidden validation input; a plain button is no form control. */
	override ownValidity(): OwnValidity | null {
		if (this.type !== 'checkbox') return null;
		return uncheckedValidity({ required: this.required, checked: this.selected || this._groupHasSelection, disabled: this.disabled });
	}

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('click', this._onRadioClick);
		this.addEventListener('keydown', this._onRadioKeyDown);
		this.addEventListener('focus', this._onRadioFocus);
		this.addEventListener('blur', this._onRadioBlur);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('click', this._onRadioClick);
		this.removeEventListener('keydown', this._onRadioKeyDown);
		this.removeEventListener('focus', this._onRadioFocus);
		this.removeEventListener('blur', this._onRadioBlur);
	}

	/**
	 * The tooltip of an icon-only button, which shows itself when focus moves
	 * into it. In radio mode the focus is on this element, outside it, so it
	 * hears about focus from here. Escape it hears by itself, from the document.
	 */
	private get _tooltip(): NLDDTooltip | null {
		return this.type === 'radio'
			? this.shadowRoot?.querySelector('nldd-tooltip') ?? null
			: null;
	}

	private _onRadioFocus = (): void => {
		this._tooltip?._handleFocusIn();
	};

	private _onRadioBlur = (): void => {
		this._tooltip?._handleTriggerLeave();
	};

	_handleButtonClick(): void {
		if (this.disabled) return;
		this._toggle();
	}

	_handleInputChange(e: Event): void {
		const input = e.target as HTMLInputElement;
		this.selected = input.checked;
		if (this._dispatchChange()) return;
		this.selected = !input.checked;
		input.checked = this.selected;
		this.commitFormValue();
	}

	private _toggle(): void {
		this.selected = !this.selected;
		if (this._dispatchChange()) return;
		this.selected = !this.selected;
		this.commitFormValue();
	}

	/**
	 * Tells the app, which may say no. The state is already set, so a listener
	 * reads the new one; turned back before the next render, so a refusal never
	 * shows. Returns whether the change stands.
	 */
	private _dispatchChange(): boolean {
		return this.emitFormEvent('change', { selected: this.selected, value: this.value }, { cancelable: this.type !== 'radio' });
	}

	/**
	 * Toggle selected state programmatically.
	 * For type="radio", the button can only be selected, never deselected (native behavior).
	 */
	toggle(): void {
		if (this.disabled) return;
		if (this.type === 'radio' && this.selected) return;
		this._toggle();
	}

	/**
	 * Delegates focus to whichever control this type renders: the `<input>` for
	 * `checkbox` and `radio`, the `<button>` for `button`. Only one of the two
	 * exists at a time. Lets consumers call `toggleButtonEl.focus()` without
	 * reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		// In radio mode this element is the control, and it is focusable itself.
		if (this.type === 'radio') {
			super.focus(options);
			return;
		}
		this.shadowRoot
			?.querySelector<HTMLElement>('.toggle-button__input, button.toggle-button')
			?.focus(options);
	}

	/** The element with the role: the button, the checkbox input, or in radio
	 *  mode this element itself. */
	override describedTarget(): Element | null {
		if (this.type === 'radio') return this;
		return this.shadowRoot?.querySelector('button.toggle-button, .toggle-button__input') ?? null;
	}

	/** The popover in the `interest` slot describes the button. */
	override ownDescriptions(): readonly Element[] {
		return this._interest.overlay ? [this._interest.overlay] : [];
	}

	override render() {
		return toggleButtonTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-toggle-button': NLDDToggleButton;
	}
}
