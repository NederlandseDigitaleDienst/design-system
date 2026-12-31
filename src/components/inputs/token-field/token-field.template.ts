/* eslint-disable lit-a11y/click-events-have-key-events -- the field wrapper only
   forwards a padding click to focus the inner input; keyboard users tab straight
   to that input, so it needs no key handler of its own. */
import { html, nothing, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { NLDDTokenField } from './token-field.js';
import '../../content/token/token.js';
import '../../content/icon/icon.js';
import '../../actions/icon-button/icon-button.js';
import '../../actions/menu/menu.js';
import '../field-sheet/field-sheet.js';

function renderValidationIcon(component: NLDDTokenField): TemplateResult | typeof nothing {
	const name = component.invalid ? 'invalid' : component.valid ? 'valid' : null;
	if (!name) return nothing;
	return html`
		<div class="token-field__validation-icon-area">
			<nldd-icon class="token-field__validation-icon"
				icon=${name}
				aria-hidden="true"
			></nldd-icon>
		</div>
	`;
}

function renderInput(component: NLDDTokenField): TemplateResult {
	const usesSheet = component._usesSheet;
	const isExpanded = component._isOpen || component._isSheetOpen;
	return html`
		<input class="token-field__input"
			type=${component.type || 'text'}
			autocomplete=${component.autocomplete || nothing}
			spellcheck=${component.noSpellcheck ? 'false' : nothing}
			role=${component._hasMenu ? 'combobox' : nothing}
			aria-label=${component.accessibleLabel || nothing}
			aria-haspopup=${component._hasMenu ? (usesSheet ? 'dialog' : 'listbox') : nothing}
			aria-autocomplete=${component._hasMenu && !usesSheet ? 'list' : nothing}
			aria-controls=${component._hasMenu && !usesSheet ? component._menuId : nothing}
			aria-expanded=${component._hasMenu ? (isExpanded ? 'true' : 'false') : nothing}
			inputmode=${usesSheet ? 'none' : nothing}
			aria-invalid=${component.invalid ? 'true' : nothing}
			.value=${component._text}
			placeholder=${component.placeholder || nothing}
			?disabled=${component.disabled}
			@input=${component._handleInput}
			@compositionend=${component._handleCompositionEnd}
			@blur=${component._handleBlur}
			@keydown=${component._handleKeydown}
		>
	`;
}

function renderPicker(component: NLDDTokenField): TemplateResult {
	return html`
		<div class="token-field__picker">
			<div class="token-field__picker-button">
				<nldd-icon-button
					appearance="neutral-tinted"
					size="sm"
					icon="chevron-down"
					text=${component._t('components.token-field.open-menu-action')}
					tooltip-timing="never"
					?disabled=${component.disabled}
					?expanded=${component._isOpen || component._isSheetOpen}
					popup-type=${component._usesSheet ? 'dialog' : 'listbox'}
					@pointerdown=${component._handlePickerPointerdown}
					@click=${component._togglePicker}
				></nldd-icon-button>
			</div>
		</div>
	`;
}

/** One token in the row. `token-control="menu"` renders a ⌄ that opens a per-token
 *  action menu — a clone of the matching `nldd-token[slot="template"]` prototype's
 *  menu — which the token wires itself; a selection bubbles to `token-action`.
 *  Otherwise it is a ✕ that removes the value. Readonly tokens carry no control. */
function renderToken(component: NLDDTokenField, value: string, index: number): TemplateResult {
	const tabindex = component.readonly || component.disabled
		? nothing
		: (!component._showInput && index === component._rovingIndex ? '0' : '-1');
	const label = component._labelFor(value);
	// A removable token announces that it can be removed (its ✕, or Backspace while it
	// holds the roving focus); the plain label alone gives a screen reader no hint.
	const ariaLabel = component.readonly
		? nothing
		: `${label}, ${component._t('components.token-field.removable-lowercase-label')}`;

	if (!component.readonly && component.tokenControl === 'menu') {
		return html`
			<nldd-token
				role="listitem"
				aria-label=${ariaLabel}
				text=${label}
				control="menu"
				tabindex=${tabindex}
				?roving=${!component.readonly}
				menu-text=${`${component._t('components.token-field.open-token-menu-action')} "${label}"`}
				?disabled=${component.disabled}
				data-value=${value}
				@keydown=${(e: KeyboardEvent) => component._handleTokenKeydown(e, index)}
				@select=${(e: Event) => component._handleTokenAction(e, value)}
			>
				${component._tokenMenuFor(value)}
			</nldd-token>
		`;
	}

	return html`
		<nldd-token
			role="listitem"
			aria-label=${ariaLabel}
			text=${label}
			control=${component.readonly ? nothing : 'dismiss'}
			tabindex=${tabindex}
			?roving=${!component.readonly}
			dismiss-text=${`${component._t('components.token-field.dismiss-action')} "${label}"`}
			?disabled=${component.disabled}
			data-value=${value}
			@dismiss=${() => component._handleTokenDismiss(value, index)}
			@keydown=${(e: KeyboardEvent) => component._handleTokenKeydown(e, index)}
		></nldd-token>
	`;
}

/** The options: in a sheet on a small screen, and else in the menu itself. */
function renderOptions(component: NLDDTokenField): TemplateResult {
	if (!component._usesSheet) return html`<slot @slotchange=${component._onSlotChange}></slot>`;
	const custom = component._customText;
	const customLabel = custom ? component._t('components.token-field.add-custom-value-action', { text: custom }) : '';
	return html`
		<nldd-field-sheet
			text=${component.accessibleLabel || component.placeholder || component._t('components.token-field.sheet-title-text')}
			dismiss-text=${component._t('components.token-field.sheet-dismiss-action')}
			search-text=${component._t('components.token-field.sheet-search-text')}
			prompt-text=${component._t('components.token-field.sheet-prompt-text')}
			.returnFocusTo=${component._input}
			.prompts=${component._sheetPrompts}
			@ready=${component._handleSheetReady}
			@query=${component._handleSheetQuery}
			@option-key=${component._sheetOptions.handleKey}
			@closed=${component._handleSheetClosed}
			@mousemove=${component._sheetOptions.handleHover}
		>
			${custom ? html`
				<nldd-menu class="token-field__custom-menu"
					variant="listbox"
					accessible-label=${customLabel}
					._inline=${true}
					._byTap=${component._byTap}
					@select=${component._handleCustomSelect}
				>
					<nldd-menu-item text=${customLabel}></nldd-menu-item>
				</nldd-menu>
			` : nothing}
			<slot
				?hidden=${component._hidesSheetOptions}
				@slotchange=${component._onSlotChange}
			></slot>
		</nldd-field-sheet>
	`;
}

export function tokenFieldTemplate(component: NLDDTokenField): TemplateResult {
	return html`
		<div class="token-field"
			data-invalid=${component.invalid ? '' : nothing}
			data-valid=${component.valid && !component.invalid ? '' : nothing}
			@click=${component._handleFieldClick}
		>
			<div class="token-field__list"
				role="list"
			>
				${repeat(
					component.values,
					(value) => value,
					(value, index) => renderToken(component, value, index),
				)}
			</div>
			${component._showInput || component._showPicker
				? html`
					<div class="token-field__input-area">
						${component._showInput ? renderInput(component) : nothing}
						${component._showPicker ? renderPicker(component) : nothing}
					</div>
				`
				: nothing}
			${renderValidationIcon(component)}
		</div>
		<div class="token-field__announcer"
			role="status"
			aria-live="polite"
			aria-atomic="true"
		></div>
		${renderOptions(component)}
	`;
}
