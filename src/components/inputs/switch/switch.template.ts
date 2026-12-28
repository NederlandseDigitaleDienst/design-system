import { html, TemplateResult } from 'lit';
import type { NLDDSwitch } from './switch.js';
import './../../content/icon/icon.js';

export function switchTemplate(component: NLDDSwitch): TemplateResult {
	// The switch itself is the host element. The input is only there to answer
	// `required` for the form, and hidden: rendered it would be a control inside
	// the element that is the control.
	return html`
		<input class="switch__validation-input"
			type="checkbox"
			hidden
			?required=${component.required}
			?disabled=${component.disabled}
			.checked=${component.checked}
		>
		<div class="switch__track"
			aria-hidden="true"
		>
			<div class="switch__thumb">
				<div class="switch__check">
					<nldd-icon icon="check-mark-small"></nldd-icon>
				</div>
			</div>
		</div>
	`;
}
