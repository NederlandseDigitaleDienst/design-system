import { html, TemplateResult } from 'lit';
import type { NLDDMessageListDivider } from './message-list-divider.js';

export function messageListDividerTemplate(component: NLDDMessageListDivider): TemplateResult {
	return html`
		<div class="message-list__divider">
			<span class="message-list__divider-line"></span>
			<span class="message-list__divider-text">
				${component.text}
			</span>
			<span class="message-list__divider-line"></span>
		</div>
	`;
}
