/**
 * Nederlandse Digitale Dienst Segmented Control Component (Lit + TypeScript)
 *
 * A horizontal group of mutually exclusive (radio) or multi-select (checkbox) options.
 * Exports both NLDDSegmentedControl and NLDDSegmentedControlItem.
 *
 * @element nldd-segmented-control
 * @keywords selected
 * @related nldd-radio-button-group, nldd-toggle-button-group, nldd-tab-bar
 * @prop {string[]} values - Selected values for checkbox type (property binding only, not an attribute)
 * @attr {'text'|'icon'|'icon-and-text'} variant - Content type for all items: 'text' | 'icon' | 'icon-and-text' (default: 'text')
 * @attr {'neutral-tinted'|'neutral-base'} appearance - Visual style, color included: 'neutral-tinted' | 'neutral-base' (default: 'neutral-tinted'). neutral-base is for a tinted surface. For a quiet row without a track, use nldd-toggle-button-group with type="radio" and a transparent appearance.
 * @attr {'sm'|'md'|'lg'} size - Control size: 'sm' | 'md' | 'lg' (default: 'md')
 * @attr {string} width - Width mode: 'full' (stretches to container), 'fit-content' (per-item content size), or any CSS length (e.g. '240px')
 * @attr {string} accessible-label - Accessible name for the group, set as aria-label
 * @attr {string} accessible-labeled-by - Id of an external label element, set as aria-labelledby on the group
 * @attr {boolean} invalid - Marks the group as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Name for form submission
 * @attr {string} value - Selected value for radio type
 * @attr {'radio'|'checkbox'} type - Selection mode: 'radio' | 'checkbox' (default: 'radio').
 * @attr {boolean} required - Marks the group as required. Enforced in radio mode; in checkbox mode only announced.
 * @attr {boolean} disabled - Disabled state for all items
 *
 * @fires input - Right before `change`, with the same detail
 * @fires change - When selection changes; detail: { value: string } for radio, detail: { values: string[] } for checkbox
 *
 * @slot - nldd-segmented-control-item elements
 *
 * ---
 *
 * @element nldd-segmented-control-item
 * @attr {string} text - Text label (shown for variant "text" and "icon-and-text"; used as aria-label and tooltip for variant "icon")
 * @attr {string} icon - Icon name for nldd-icon
 * @attr {string} shortcut - Keyboard shortcut hint shown in the tooltip, e.g. 'Cmd+B'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Vet Cmd B"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {boolean} selected - Whether this item is selected (set by parent)
 * @attr {string} value - Value for this item
 * @attr {boolean} required - Required state of the native checkbox. In radio mode the group carries the constraint.
 * @attr {boolean} disabled - Disabled state
 *
 * @slot icon - Slot for a custom icon (e.g. custom SVG). Wins over `icon`.
 *
 * @fires item-change - When item is activated; detail: { value: string, checked: boolean }
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { announceGroupState, setGroupDisabled } from '../../../utilities/choice-group.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { radioPositions, type RadioPosition } from '../../../utilities/radio-position.js';
import {
	segmentedControlStyles,
	segmentedControlItemStyles,
} from './segmented-control.styles.js';
import {
	segmentedControlTemplate,
	segmentedControlItemTemplate,
} from './segmented-control.template.js';
import './../../content/icon/icon.js';
import type { NLDDTooltip } from '../../content/tooltip/tooltip.js';
import { setOwnedAttribute } from '../../../utilities/attribute-owned.js';
import { ShortcutAvailabilityController, shortcutLabel } from '../../../utilities/shortcut.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { styleValueState } from '../../../utilities/element-state.js';

export type SegmentedControlAppearance = 'neutral-tinted' | 'neutral-base';
export type SegmentedControlSize = 'sm' | 'md' | 'lg';
export type SegmentedControlType = 'radio' | 'checkbox';
export type SegmentedControlVariant = 'text' | 'icon' | 'icon-and-text';

const VARIANTS: readonly SegmentedControlVariant[] = ['text', 'icon', 'icon-and-text'];
const APPEARANCES: readonly SegmentedControlAppearance[] = ['neutral-tinted', 'neutral-base'];
const SIZES: readonly SegmentedControlSize[] = ['sm', 'md', 'lg'];


// # nldd-segmented-control-item

@customElement('nldd-segmented-control-item')
export class NLDDSegmentedControlItem extends LitElement {

	static override styles = segmentedControlItemStyles;

	/** @internal Set by nldd-segmented-control: the content type of every item.
	 *  The styles read it as `:state(variant-text)` and so on. */
	@property({ attribute: false })
	variant: SegmentedControlVariant = 'text';

	/** @internal Set by nldd-segmented-control, read as `:state(appearance-…)`. */
	@property({ attribute: false })
	appearance: SegmentedControlAppearance = 'neutral-tinted';

	/** @internal Set by nldd-segmented-control, read as `:state(size-…)`. */
	@property({ attribute: false })
	size: SegmentedControlSize = 'md';

	/** Text label for the item. Used as visible text and as aria-label/tooltip for icon variant. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	/** Icon name for nldd-icon. An icon in the icon slot wins; the icon and
	 *  icon-and-text variants show a placeholder icon when neither is provided. */
	@property({ type: String })
	icon = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

	@property({ type: Boolean, reflect: true })
	selected = false;

	/** @internal Set by nldd-segmented-control: the name of the group, put on
	 *  the native checkbox. */
	@property({ attribute: false })
	groupName = '';

	@property({ type: String })
	value = '';

	/** @internal Set by nldd-segmented-control: in radio mode the item is the
	 *  radio itself, in checkbox mode it renders a native checkbox. */
	@property({ attribute: false })
	inputType: SegmentedControlType = 'radio';

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** Set by nldd-segmented-control in radio mode: this item's place in the
	 *  group, which it cannot count by itself. */
	@state()
	_groupPosition: RadioPosition | null = null;

	/** The aria-label this item wrote on itself, so it only takes back its own. */
	private _appliedRadioLabel: string | null = null;

	/** Renders again when shortcuts become available or unavailable, for the shortcut in the accessible name. */
	private _shortcutAvailability = new ShortcutAvailabilityController(this);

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
	 * The tooltip of the icon variant, which shows itself when focus moves into
	 * it. In radio mode the focus is on this element, outside it, so it hears
	 * about focus from here. Escape it hears by itself, from the document.
	 */
	private get _tooltip(): NLDDTooltip | null {
		return this.inputType === 'radio'
			? this.shadowRoot?.querySelector('nldd-tooltip') ?? null
			: null;
	}

	private _onRadioFocus = (): void => {
		this._tooltip?._handleFocusIn();
	};

	private _onRadioBlur = (): void => {
		this._tooltip?._handleTriggerLeave();
	};

	override willUpdate(changedProperties: Map<string, unknown>): void {
		super.willUpdate(changedProperties);
		if (changedProperties.has('variant') || !this.hasUpdated) styleValueState(this, 'variant', this.variant, VARIANTS);
		if (changedProperties.has('appearance') || !this.hasUpdated) styleValueState(this, 'appearance', this.appearance, APPEARANCES);
		if (changedProperties.has('size') || !this.hasUpdated) styleValueState(this, 'size', this.size, SIZES);
	}

	override updated(): void {
		this._syncRadioAria();
	}

	/**
	 * In radio mode this element is the radio.
	 *
	 * A native radio in a shadow root of its own is a group of one: a screen
	 * reader counts it as "1 of 1" and Tab stops at every option. The role on the
	 * element itself puts the whole group back in one tree, under the radiogroup
	 * the control carries. Checkbox mode keeps its native input.
	 */
	private _syncRadioAria(): void {
		if (this.inputType !== 'radio') {
			for (const name of ['role', 'aria-checked', 'aria-disabled', 'aria-posinset', 'aria-setsize', 'tabindex']) {
				this.removeAttribute(name);
			}
			this._appliedRadioLabel = setOwnedAttribute(this, 'aria-label', '', this._appliedRadioLabel);
			return;
		}
		this.setAttribute('role', 'radio');
		this.setAttribute('aria-checked', String(this.selected));
		const radioLabel = [this.text, shortcutLabel(this)].filter(Boolean).join(' ');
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
		// A disabled option is not in the tab order, as a native one is not.
		const tabbable = !this.disabled && position?.tabbable !== false;
		this.setAttribute('tabindex', tabbable ? '0' : '-1');
	}

	/** Checked, the way a click, the space bar or an arrow key in the group does
	 *  it. A radio never unchecks itself, so an option that is already selected
	 *  says nothing.
	 *
	 *  @internal */
	public _select(): void {
		if (this.disabled || this.selected) return;
		this.dispatchEvent(new CustomEvent('item-change', {
			detail: { value: this.value, checked: true },
			bubbles: true,
			composed: true,
		}));
	}

	private _onRadioClick = (): void => {
		if (this.inputType !== 'radio') return;
		this._select();
	};

	private _onRadioKeyDown = (e: KeyboardEvent): void => {
		if (this.inputType !== 'radio' || this.disabled) return;
		// Space is the key a radio answers to itself. The arrow keys and Enter
		// belong to the group: it knows the form.
		if (e.key === ' ') {
			e.preventDefault();
			this._select();
			return;
		}
	};

	/** @internal The native event crosses the shadow root, before the value is
	 *  set; the component fires its own. */
	public _stopNativeInput = (e: Event): void => e.stopPropagation();

	public _handleChange(e: Event): void {
		const input = e.target as HTMLInputElement;
		this.dispatchEvent(new CustomEvent('item-change', {
			detail: { value: this.value, checked: input.checked },
			bubbles: true,
			composed: true,
		}));
	}

	/**
	 * Delegates focus to whichever control this mode renders: the element itself
	 * in radio mode, the native `<input>` in checkbox mode. Lets consumers call
	 * `itemEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		if (this.inputType === 'radio') {
			super.focus(options);
			return;
		}
		this.shadowRoot
			?.querySelector<HTMLInputElement>('.segmented-control__item-input')
			?.focus(options);
	}

	override render() {
		return segmentedControlItemTemplate(this);
	}
}


// # nldd-segmented-control

@customElement('nldd-segmented-control')
export class NLDDSegmentedControl extends FormAssociated(LitElement) {

	static override styles = segmentedControlStyles;

	static formProperties = ['value', 'values'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;


	/**
	 * Selected values for checkbox type.
	 * Use property binding: .values=${['New York', 'Amsterdam']}
	 * Does not reflect to an attribute, so it is safe for values containing spaces or special characters.
	 */
	@property({ type: Array, attribute: false })
	values: string[] = [];

	/** Content type applied to all items: text, icon, or icon-and-text. Per-item mixing is not supported. */
	@property({ reflect: true, attribute: 'variant', converter: reflectNonDefault<SegmentedControlVariant>('text') })
	variant: SegmentedControlVariant = 'text';

	@property({ reflect: true, converter: reflectNonDefault<SegmentedControlAppearance>('neutral-tinted') })
	appearance: SegmentedControlAppearance = 'neutral-tinted';

	@property({ reflect: true, converter: reflectNonDefault<SegmentedControlSize>('md') })
	size: SegmentedControlSize = 'md';

	/**
	 * Width mode: 'full' (stretch to container, equal-width items),
	 * 'fit-content' (per-item content size), or any CSS length (e.g. '240px',
	 * '50%') which sets the host width with equal-width items. Default is
	 * content-based outer with equal-width items.
	 */
	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	/** Accessible name for the group (aria-label). */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** ID of an external label element (aria-labelledby). */
	@property({ type: String, attribute: 'accessible-labeled-by' })
	accessibleLabeledBy = '';

	/**
	 * Marks the group as invalid.
	 *
	 * Announced and not drawn, and on the group and not on an item: a red ring
	 * around one option would say that option is wrong, while it is the question
	 * that is unanswered. What is wrong belongs in an
	 * nldd-validation-list, in words.
	 */
	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	/** Selected value for radio type. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	value = '';

	@property({ reflect: true, converter: reflectNonDefault<SegmentedControlType>('radio') })
	type: SegmentedControlType = 'radio';

	/**
	 * Marks the group as required: something has to be selected.
	 *
	 * The group carries the constraint, on a radio of its own that is checked as
	 * soon as anything is selected. The items are the radios the user meets, and
	 * they have no input left to read it from. The browser writes the message in
	 * the user's language.
	 *
	 * Only in radio mode. The same attribute on a checkbox means that box has to
	 * be ticked, so a required checkbox group would demand all of them instead of
	 * one. HTML has no way to say "at least one of these", and neither do we:
	 * `aria-required` still goes on the group so assistive software says it, but
	 * nothing enforces it.
	 */
	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** The name this group wrote onto its host, so it only takes back its own. */
	private _appliedLabel: string | null = null;

	// — Lifecycle ——————————————————————————————————————————————————————————————

	override connectedCallback(): void {
		super.connectedCallback();
		this.setAttribute('role', this.type === 'checkbox' ? 'group' : 'radiogroup');
		if (this.accessibleLabel) this.setAttribute('aria-label', this.accessibleLabel);
		if (this.accessibleLabeledBy) this.setAttribute('aria-labelledby', this.accessibleLabeledBy);
		this.addEventListener('item-change', this._handleItemChange as EventListener);
		this.addEventListener('keydown', this._handleKeydown);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('item-change', this._handleItemChange as EventListener);
		this.removeEventListener('keydown', this._handleKeydown);
	}

	override firstUpdated(): void {
		this._syncItems();
	}

	override formValue(): FormValue {
		if (this.type !== 'checkbox') return this.value || null;
		if (this.values.length === 0 || !this.name) return null;
		// Submit each selected value under the same name (FormData.getAll)
		const data = new FormData();
		for (const v of this.values) data.append(this.name, v);
		return data;
	}

	/** The group has no focus of its own, so an invalid submit lands where Tab
	 *  would: on the chosen option, or the first one that is enabled. */
	override validationAnchor(): HTMLElement | undefined {
		const items = this._getItems().filter((item) => !item.disabled);
		return items.find((item) => item.selected) ?? items[0];
	}


	override formStateRestoreCallback(state: FormData | string | null): void {
		if (state === null) return;
		if (this.type === 'checkbox' && state instanceof FormData && this.name) {
			this.values = state.getAll(this.name).map(String);
		} else if (typeof state === 'string') {
			this.value = state;
		}
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('width')) {
			// Keyword 'full' is handled by CSS ([width="full"] sets
			// --_segmented-control-width: 100% and switches display to grid), and so
			// is 'fit-content' (the content width, with auto-sized columns). A valid
			// CSS length feeds --_segmented-control-width here.
			// Invalid values do nothing.
			const w = this.width;
			const isKeyword = w === 'full' || w === 'fit-content';
			if (w && !isKeyword && CSS.supports('width', w)) {
				this.style.setProperty('--_segmented-control-width', w);
			} else {
				this.style.removeProperty('--_segmented-control-width');
			}
		}
		if (
			changedProperties.has('value') ||
			changedProperties.has('values') ||
			changedProperties.has('appearance') ||
			changedProperties.has('size') ||
			changedProperties.has('disabled') ||
			changedProperties.has('type') ||
			changedProperties.has('variant') ||
			changedProperties.has('name')
		) {
			this._syncItems();
		}
		if (
			changedProperties.has('value') ||
			changedProperties.has('values') ||
			changedProperties.has('type') ||
			changedProperties.has('name')
		) {
			this.commitFormValue();
		}
		if (changedProperties.has('type')) {
			this.setAttribute('role', this.type === 'checkbox' ? 'group' : 'radiogroup');
		}
		if (changedProperties.has('accessibleLabel')) {
			this._appliedLabel = setOwnedAttribute(this, 'aria-label', this.accessibleLabel, this._appliedLabel);
		}
		if (changedProperties.has('accessibleLabeledBy')) {
			if (this.accessibleLabeledBy) {
				this.setAttribute('aria-labelledby', this.accessibleLabeledBy);
			} else {
				this.removeAttribute('aria-labelledby');
			}
		}
	}

	// — Items ——————————————————————————————————————————————————————————————————

	private _getItems(): NLDDSegmentedControlItem[] {
		const slot = this.shadowRoot?.querySelector('slot');
		if (!slot) return [];
		return slot
			.assignedElements()
			.filter((el): el is NLDDSegmentedControlItem =>
				el.tagName.toLowerCase() === 'nldd-segmented-control-item'
			);
	}

	private _getSelectedValues(): string[] {
		return this.type === 'checkbox' ? this.values : (this.value ? [this.value] : []);
	}

	private _syncItems(): void {
		const items = this._getItems();
		// Announced, not drawn. See the note on `invalid`.
		announceGroupState(this, { required: this.required, invalid: this.invalid });

		const selectedValues = this._getSelectedValues();

		items.forEach(item => {
			setGroupDisabled(item, this.disabled);
			item.appearance = this.appearance;
			item.size = this.size;
			item.inputType = this.type;
			item.variant = this.variant;
			item.groupName = this.name || this._autoName;
			item.selected = this.type === 'checkbox'
				? selectedValues.includes(item.value)
				: item.value === this.value;
		});

		// Radio mode only: each item its place in the group, and the group one stop
		// for Tab. Every item renders its input in a shadow root of its own, so the
		// browser would count each as a group of one.
		const positions = this.type === 'radio'
			? radioPositions(items, (item) => item.selected, (item) => item.disabled)
			: [];
		items.forEach((item, index) => {
			item._groupPosition = positions[index] ?? null;
		});
	}

	private static _idCounter = 0;

	private get _autoName(): string {
		if (!this._generatedName) {
			this._generatedName = `nldd-segmented-${NLDDSegmentedControl._idCounter++}`;
		}
		return this._generatedName;
	}

	private _generatedName = '';

	// — Handlers ———————————————————————————————————————————————————————————————

	private _handleItemChange = (e: CustomEvent<{ value: string; checked: boolean }>): void => {
		e.stopPropagation();
		if (this.disabled) return;

		if (this.type === 'checkbox') {
			const current = this.values;
			const updated = e.detail.checked
				? [...current, e.detail.value]
				: current.filter(v => v !== e.detail.value);
			this.values = updated;
			this._syncItems();
			this.emitFormEvent('input', { values: updated });
			this.emitFormEvent('change', { values: updated });
		} else {
			if (e.detail.value === this.value) return;
			this.value = e.detail.value;
			this._syncItems();
			this.emitFormEvent('input', { value: this.value });
			this.emitFormEvent('change', { value: this.value });
		}
	};

	/**
	 * Handles arrow key navigation for radio type.
	 * For checkbox type, keyboard navigation is intentionally omitted.
	 * Each native checkbox input is individually Tab-focusable and
	 * Space-toggleable per the native checkbox interaction pattern.
	 */
	private _handleKeydown = (e: KeyboardEvent): void => {
		if (this.disabled || this.type === 'checkbox') return;

		// Enter on a radio submits the form it belongs to, and the group is what
		// the form knows.
		if (e.key === 'Enter') {
			submitOnEnter(this, e);
			return;
		}

		const items = this._getItems().filter(item => !item.disabled);
		if (items.length === 0) return;

		const currentIndex = items.findIndex(item => item.selected);

		let nextIndex: number;

		switch (e.key) {
			case 'ArrowLeft':
			case 'ArrowUp':
				e.preventDefault();
				nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
				break;
			case 'ArrowRight':
			case 'ArrowDown':
				e.preventDefault();
				nextIndex = currentIndex >= items.length - 1 ? 0 : currentIndex + 1;
				break;
			case 'Home':
				e.preventDefault();
				nextIndex = 0;
				break;
			case 'End':
				e.preventDefault();
				nextIndex = items.length - 1;
				break;
			default:
				return;
		}

		if (nextIndex !== currentIndex && items[nextIndex]) {
			items[nextIndex].focus();
			// Through the item, as a click: it fires item-change, and the group
			// answers with change, so every way of choosing sends both.
			items[nextIndex]._select();
		}
	};

	public _onSlotChange(): void {
		this._syncItems();
	}

	/**
	 * Delegates focus to the selected item, or to the first enabled one when
	 * nothing is selected. Mirrors where the keyboard lands when tabbing into
	 * the control.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		const items = this._getItems().filter(item => !item.disabled);
		(items.find(item => item.selected) ?? items[0])?.focus(options);
	}

	override render() {
		return segmentedControlTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-segmented-control': NLDDSegmentedControl;
		'nldd-segmented-control-item': NLDDSegmentedControlItem;
	}
}
