import { html, nothing } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDBlockquote } from './blockquote.js';

export function template(component: NLDDBlockquote) {
	return html`
		<blockquote class="blockquote"
			cite=${component.cite || nothing}
		>
			<div class="blockquote__quote">
				<slot></slot>
			</div>
			<slot class="blockquote__attribution ${classMap({ 'is-identity': component._hasIdentityAttribution })}"
				name="attribution"
				?hidden=${!component._hasAttribution}
				@slotchange=${component._handleAttributionSlotChange}
			></slot>
		</blockquote>
	`;
}
