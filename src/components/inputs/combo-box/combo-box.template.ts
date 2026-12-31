import { html, nothing, TemplateResult } from 'lit';
import type { NLDDComboBox } from './combo-box.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';
import { renderInputFieldSheet } from '../../../utilities/input-field-sheet.js';
import '../../actions/menu/menu.js';
import '../../navigation/top-title-bar/top-title-bar.js';
import '../../status-and-feedback/inline-dialog/inline-dialog.js';
import '../search-field/search-field.js';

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

function renderOptions(component: NLDDComboBox): TemplateResult {
	return renderInputFieldSheet(component._sheet, {
		texts: {
			title: component.accessibleLabel || component.placeholder || component._t('components.combo-box.sheet-title'),
			dismiss: component._t('components.combo-box.sheet-dismiss-action'),
			search: component._t('components.combo-box.sheet-search-placeholder-label'),
			prompt: component._t('components.combo-box.sheet-prompt-text'),
			custom: (text) => component._t('components.combo-box.use-custom-value-action', { text }),
		},
		maxlength: component.allowCustom ? component.maxlength : undefined,
		handleSlotChange: () => component._onSlotChange(),
		handleCustomSelect: component._handleCustomSelect,
	});
}

export function comboBoxTemplate(component: NLDDComboBox): TemplateResult {
	const iconButtonSize = component.size === 'sm' ? 'xs' : 'sm';
	const usesSheet = component._sheet.isUsed;
	const isExpanded = component._isOpen || component._sheet.isOpen;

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
				@compositionend=${component._sheet.handleCompositionEnd}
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
