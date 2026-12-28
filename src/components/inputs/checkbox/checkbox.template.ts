import { html, nothing, TemplateResult } from 'lit';
import type { NLDDCheckbox } from './checkbox.js';
import './../../content/icon/icon.js';

export function checkboxTemplate(component: NLDDCheckbox): TemplateResult {
	// The checkbox itself is the host element. The input is only there to answer
	// `required` for the form, and hidden: rendered it would be a checkbox inside
	// the element that is the checkbox. Decorative has nothing to answer.
	return html`
		${component.decorative ? nothing : html`
			<input class="checkbox__validation-input"
				type="checkbox"
				hidden
				?required=${component.required}
				?disabled=${component.disabled}
				.checked=${component.checked}
			>
		`}
		<div class="checkbox__box"
			aria-hidden="true"
		>
			<nldd-icon class="checkbox__check-icon"
				icon="check-mark-small"
			></nldd-icon>
			<nldd-icon class="checkbox__indeterminate-icon"
				icon="minus-extra-small"
			></nldd-icon>
		</div>
	`;
}
