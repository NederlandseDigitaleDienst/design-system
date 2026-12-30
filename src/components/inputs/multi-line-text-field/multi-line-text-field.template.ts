import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import type { NLDDMultiLineTextField } from './multi-line-text-field.js';
import './../../content/icon/icon.js';

function renderValidationIcon(component: NLDDMultiLineTextField): TemplateResult | typeof nothing {
	if (component.invalid) {
		return html`
			<div class="multi-line-text-field__validation-icon-area">
				<nldd-icon class="multi-line-text-field__validation-icon"
					icon="invalid"
					aria-hidden="true"
				></nldd-icon>
			</div>
		`;
	}
	if (component.valid) {
		return html`
			<div class="multi-line-text-field__validation-icon-area">
				<nldd-icon class="multi-line-text-field__validation-icon"
					icon="valid"
					aria-hidden="true"
				></nldd-icon>
			</div>
		`;
	}
	return nothing;
}

/** The count you see. Hidden from a screen reader, which hears the limit
 *  with the field and the count when typing pauses near it. */
function renderCounter(component: NLDDMultiLineTextField): TemplateResult {
	const states = { 'is-over': component._count.remaining < 0 };
	return html`
		<span class="multi-line-text-field__counter ${classMap(states)}"
			aria-hidden="true"
		>
			${component._count.text}
		</span>
	`;
}

export function multiLineTextFieldTemplate(component: NLDDMultiLineTextField): TemplateResult {
	return html`
		<div class="multi-line-text-field">
			<textarea class="multi-line-text-field__input"
				minlength=${component.minlength ?? nothing}
				maxlength=${component._count.counting ? nothing : component.maxlength ?? nothing}
				id=${component.inputId || nothing}
				rows=${component.rows}
				inputmode=${component.keyboard || nothing}
				enterkeyhint=${component.enterKey || nothing}
				.value=${live(component.value)}
				placeholder=${component.placeholder || nothing}
				?disabled=${component.disabled}
				?readonly=${component.readonly}
				?required=${component.required}
				autocomplete=${component.autocomplete || nothing}
				spellcheck=${component.noSpellcheck ? 'false' : 'true'}
				aria-label=${component.accessibleLabel || nothing}
				aria-invalid=${component.invalid ? 'true' : nothing}
				@input=${component._handleInput}
				@change=${component._handleChange}
			></textarea>
			${renderValidationIcon(component)}
			<div class="multi-line-text-field__end" ?hidden=${!component._button.hasButton && !component._count.counting}>
				${component._count.counting ? renderCounter(component) : nothing}
				<slot name="button"
					@slotchange=${component._button.handleSlotChange}
					@mousedown=${component._button.handlePress}
				></slot>
			</div>
		</div>
		${component._count.counting
			? html`
				<div class="multi-line-text-field__maximum">
					${component._t('components.multi-line-text-field.maximum-text', { max: component.maxlength! })}
				</div>
				<div class="multi-line-text-field__announcer"
					role="status"
					aria-live="polite"
					aria-atomic="true"
				></div>
			`
			: nothing}
	`;
}
