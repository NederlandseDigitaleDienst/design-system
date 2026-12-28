import { html, nothing, TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import type { NLDDCheckboxField } from './checkbox-field.js';
import { renderBold, stripBold } from '../../../utilities/markdown-bold.js';
import '../checkbox/checkbox.js';

// The `<label>` names the control in every browser. The name is on it as well,
// because axe does not follow a label to an element that is no native control.
export function checkboxFieldTemplate(component: NLDDCheckboxField): TemplateResult {
	return html`
		<label class="checkbox-field"
			@keydown=${component._handleKeyDown}
		>
			<span class="checkbox-field__control">
				<nldd-checkbox
					color=${component.color || nothing}
					?invalid=${component.invalid}
					?required=${component.required && !component._inGroup}
					?checked=${live(component.checked)}
					?indeterminate=${live(component.indeterminate)}
					?disabled=${component.disabled}
					name=${component.name || nothing}
					value=${component.value}
					accessible-label=${stripBold(component.label) || nothing}
					@input=${(e: Event) => e.stopPropagation()}
					@change=${component._handleChange}
				></nldd-checkbox>
			</span>
			<span class="checkbox-field__label"
				id="label"
			>
				${renderBold(component.label)}
			</span>
		</label>
		<div class="checkbox-field__children"
			role=${component._childFields.length > 0 ? 'group' : nothing}
			aria-labelledby=${component._childFields.length > 0 ? 'label' : nothing}
		>
			<slot
				name="children"
				@slotchange=${component._handleChildrenSlotChange}
			></slot>
		</div>
	`;
}
