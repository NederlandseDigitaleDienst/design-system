import { html, TemplateResult } from 'lit';
import type { NLDDDivider } from './divider.js';

export function dividerTemplate(component: NLDDDivider): TemplateResult {
	if (!component.text) return html`<hr class="divider__line">`;

	// No separator role here: its children are presentational, so a screen
	// reader would lose the label.
	return html`
		<div class="divider">
			<span class="divider__line"></span>
			<span class="divider__text">
				${component.text}
			</span>
			<span class="divider__line"></span>
		</div>
	`;
}
