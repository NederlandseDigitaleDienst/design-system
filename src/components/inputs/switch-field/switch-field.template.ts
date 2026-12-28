import { html, nothing, TemplateResult } from 'lit';
import type { NLDDSwitchField } from './switch-field.js';
import { renderBold, stripBold } from '../../../utilities/markdown-bold.js';
import '../switch/switch.js';

// The `<label>` names the control in every browser. The name is on it as well,
// because axe does not follow a label to an element that is no native control.
export function switchFieldTemplate(component: NLDDSwitchField): TemplateResult {
	return html`
		<label class="switch-field"
			@keydown=${component._handleKeyDown}
		>
			<span class="switch-field__control">
				<nldd-switch
					color=${component.color || nothing}
					?invalid=${component.invalid}
					?required=${component.required}
					size="sm"
					name=${component.name || nothing}
					value=${component.value}
					?checked=${component.checked}
					?disabled=${component.disabled}
					accessible-label=${stripBold(component.label) || nothing}
					@input=${(e: Event) => e.stopPropagation()}
					@change=${component._handleChange}
				></nldd-switch>
			</span>
			<span class="switch-field__label">${renderBold(component.label)}</span>
		</label>
	`;
}
