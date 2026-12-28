/**
 * Nederlandse Digitale Dienst Switch Component (Lit + TypeScript)
 *
 * A toggle control for on/off settings.
 * Prefer nldd-switch-field for labeled usage. It combines the switch with a visible label.
 * The element itself is the switch. A `<label>` names it and switches it, with
 * `for` or around it, as with a native control. Without one, set accessible-label.
 *
 * @element nldd-switch
 * @keywords toggle, toggles, schakelaar
 * @related nldd-checkbox, nldd-radio-button, nldd-toggle-button
 * @attr {'content'} color - 'content' draws the control in the color of the text around it, with the mark in the surface color (`--context-background-color`). A colored surface of your own sets that variable. For a control on a colored surface, such as the content area of nldd-hero, where the accent would not stand out. Without it the control uses the accent.
 * @attr {'xs'|'sm'} size - Switch size: 'xs' | 'sm' (default: 'sm')
 * @attr {string} accessible-label - Accessible label, set as aria-label on this element: it is the switch. Required unless a `<label>` points at it.
 * @attr {boolean} no-tab - Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable.
 * @attr {boolean} checked - Whether the switch is on/off
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Name for form submission; nothing is submitted when the switch is off
 * @attr {string} value - Value submitted with the form when the switch is on (default: 'on')
 * @attr {boolean} required - Required state
 * @attr {boolean} disabled - Disabled state
 *
 * @fires change - When the switch state changes; detail: { checked: boolean, value: string }
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { switchStyles } from './switch.styles.js';
import { switchTemplate } from './switch.template.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { CheckableHost } from '../../../utilities/checkable-host.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

export type SwitchSize = 'xs' | 'sm';

@customElement('nldd-switch')
export class NLDDSwitch extends DescribedBy(FormAssociated(LitElement)) {

	static override styles = switchStyles;

	static formProperties = ['checked'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;


	/** 'content' draws the control in the surrounding text color. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	color: '' | 'content' = '';

	@property({ reflect: true, converter: reflectNonDefault<SwitchSize>('sm') })
	size: SwitchSize = 'sm';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Take the control out of the tab order (`tabindex="-1"`), for a control
	 *  owned by a roving container (an `nldd-list` sets it on the rows that are
	 *  not the current one) that manages focus itself. Still mouse- and
	 *  script-focusable. */
	@property({ type: Boolean, reflect: true, attribute: 'no-tab' })
	noTab = false;

	@property({ type: Boolean, reflect: true })
	checked = false;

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

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	private _control = new CheckableHost(this, {
		role: 'switch',
		label: () => this.accessibleLabel,
		activate: (e) => {
			// The click that ends a swipe: the swipe has set it already.
			if (e.type === 'click' && this._swiped) return;
			this.toggle();
		},
	});

	constructor() {
		super();
		this.addEventListener('pointerdown', this._handlePointerDown);
		this.addEventListener('pointermove', this._handlePointerMove);
		this.addEventListener('pointerup', this._handlePointerUp);
		this.addEventListener('pointercancel', this._handlePointerCancel);
	}

	override formValue(): FormValue {
		return this.checked ? this.value : null;
	}

	// ## Swipe gesture

	private _pointerStartX: number | null = null;
	private _swiped = false;
	private static readonly SWIPE_THRESHOLD_PX = 10;

	private _handlePointerDown(e: PointerEvent): void {
		this._pointerStartX = e.clientX;
		this._swiped = false;
		try { this.setPointerCapture(e.pointerId); } catch { /* synthetic events in tests have no active pointer */ }
	}

	private _handlePointerMove(e: PointerEvent): void {
		if (this._pointerStartX === null) return;
		const dx = e.clientX - this._pointerStartX;
		// Once the threshold is crossed, _swiped locks in — matching iOS switch
		// behavior where intent is set by crossing the threshold, and the final
		// toggle direction is determined by the terminal dx in _handlePointerUp.
		if (Math.abs(dx) >= NLDDSwitch.SWIPE_THRESHOLD_PX) {
			this._swiped = true;
		}
	}

	private _handlePointerUp(e: PointerEvent): void {
		if (this._pointerStartX === null) return;
		const dx = e.clientX - this._pointerStartX;
		this._pointerStartX = null;

		if (!this._swiped) return;
		// The click of this swipe follows at once, and a later one, such as on a
		// label, is a click of its own.
		setTimeout(() => { this._swiped = false; });

		// Reads the dir HTML attribute from the nearest ancestor. Does not detect
		// RTL set purely via CSS `direction: rtl` (no attribute).
		const isRtl = this.closest('[dir]')?.getAttribute('dir') === 'rtl';
		const shouldCheck = isRtl ? dx < 0 : dx > 0;

		if (shouldCheck !== this.checked) {
			this.toggle();
		}
	}

	private _handlePointerCancel(): void {
		this._pointerStartX = null;
		this._swiped = false;
	}

	// ## Public API

	public toggle(): void {
		if (this.disabled) return;
		this.checked = !this.checked;
		// Both, as a native checkbox does.
		this.emitFormEvent('input');
		this.emitFormEvent('change', { checked: this.checked, value: this.value });
	}

	/** Focus before the first render waits: this is not focusable until then. */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		super.focus(options);
	}

	/** The element assistive software meets is this one, so the description and
	 *  the invalid state belong here rather than on something inside. */
	override describedTarget(): Element | null {
		return this;
	}

	override render() {
		return switchTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-switch': NLDDSwitch;
	}
}
