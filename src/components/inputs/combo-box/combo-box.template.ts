import { html, nothing, TemplateResult } from 'lit';
import type { NLDDComboBox } from './combo-box.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';
import '../field-sheet/field-sheet.js';

function renderValidationIcon(component: NLDDComboBox): TemplateResult | typeof nothing {
	if (component.invalid) {
		return html`
			<div class="combo-box__validation-icon-area">
				<nldd-icon class="combo-box__validation-icon"
					icon="invalid"
					aria-hidden="true"
				></nldd-icon>
			</div>
		`;
	}
	if (component.valid) {
		return html`
			<div class="combo-box__validation-icon-area">
				<nldd-icon class="combo-box__validation-icon"
					icon="valid"
					aria-hidden="true"
				></nldd-icon>
			</div>
		`;
	}
	return nothing;
}

/** The options: in a sheet on a small screen, and else in the menu itself. */
function renderOptions(component: NLDDComboBox): TemplateResult {
	if (!component._usesSheet) return html`<slot @slotchange=${component._onSlotChange}></slot>`;
	const custom = component._customText;
	return html`
		<nldd-field-sheet
			text=${component.accessibleLabel || component.placeholder || component._t('components.combo-box.sheet-title-text')}
			dismiss-text=${component._t('components.combo-box.sheet-dismiss-action')}
			search-text=${component._t('components.combo-box.sheet-search-text')}
			prompt-text=${component._t('components.combo-box.sheet-prompt-text')}
			.returnFocusTo=${component._input}
			.prompts=${component._sheetPrompts}
			@ready=${component._handleSheetReady}
			@query=${component._handleSheetQuery}
			@option-key=${component._sheetOptions.handleKey}
			@closed=${component._handleSheetClosed}
			@mousemove=${component._sheetOptions.handleHover}
		>
			${custom ? html`
				<nldd-menu class="combo-box__custom-menu"
					variant="listbox"
					accessible-label=${component._t('components.combo-box.use-custom-value-action', { text: custom })}
					._inline=${true}
					._byTap=${component._byTap}
					@select=${component._handleCustomSelect}
				>
					<nldd-menu-item text=${component._t('components.combo-box.use-custom-value-action', { text: custom })}></nldd-menu-item>
				</nldd-menu>
			` : nothing}
			<slot
				?hidden=${component._hidesSheetOptions}
				@slotchange=${component._onSlotChange}
			></slot>
		</nldd-field-sheet>
	`;
}

export function comboBoxTemplate(component: NLDDComboBox): TemplateResult {
	const iconButtonSize = component.size === 'sm' ? 'xs' : 'sm';
	const usesSheet = component._usesSheet;
	const isExpanded = component._isOpen || component._isSheetOpen;

	return html`
		<div class="combo-box">
			<input class="combo-box__input"
				?required=${component.required}
				pattern=${component.pattern || nothing}
				minlength=${component.minlength ?? nothing}
				maxlength=${component.maxlength ?? nothing}
				type="text"
				role=${component.readonly ? nothing : 'combobox'}
				aria-label=${component.accessibleLabel || nothing}
				aria-expanded=${component.readonly ? nothing : (isExpanded ? 'true' : 'false')}
				aria-controls=${component.readonly || usesSheet ? nothing : component._menuId}
				aria-autocomplete=${component.readonly || usesSheet ? nothing : 'list'}
				aria-haspopup=${component.readonly ? nothing : (usesSheet ? 'dialog' : 'listbox')}
				aria-invalid=${component.invalid ? 'true' : nothing}
				inputmode=${usesSheet ? 'none' : nothing}
				.value=${component.text}
				placeholder=${component.placeholder || nothing}
				?disabled=${component.disabled}
				?readonly=${component.readonly}
				name=${component.name || nothing}
				autocomplete=${component.autocomplete || nothing}
				spellcheck=${component.noSpellcheck ? 'false' : 'true'}
				@input=${component._handleInput}
				@compositionend=${component._handleCompositionEnd}
				@click=${component._handleInputClick}
				@keydown=${component._handleKeydown}
				@blur=${component._handleBlur}
			>
			<div class="combo-box__input-fade"></div>
			<div class="combo-box__end">
				${component.text && !component.readonly ? html`
					<div class="combo-box__clear-button">
						<nldd-icon-button
							appearance="neutral-transparent"
							size=${iconButtonSize}
							icon="dismiss"
							text=${component._t('components.combo-box.clear-action')}
							tooltip-timing="never"
							?disabled=${component.disabled}
							@click=${component._handleClear}
						></nldd-icon-button>
					</div>
				` : nothing}
				${renderValidationIcon(component)}
				${component.readonly ? nothing : html`
					<div class="combo-box__picker-button">
						<nldd-icon-button
							appearance="neutral-tinted"
							size=${iconButtonSize}
							icon="chevron-down"
							text=${component._t('components.combo-box.open-menu-action')}
							tooltip-timing="never"
							?disabled=${component.disabled}
							?expanded=${isExpanded}
							popup-type=${usesSheet ? 'dialog' : 'listbox'}
							@pointerdown=${component._handlePickerPointerdown}
							@click=${component._toggleMenu}
						></nldd-icon-button>
					</div>
				`}
			</div>
		</div>
		${renderOptions(component)}
	`;
}
