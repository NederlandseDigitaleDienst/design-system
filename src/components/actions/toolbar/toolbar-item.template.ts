import { html } from 'lit';
import type { NLDDToolbarItem } from './toolbar-item.js';

// # Item template

export function toolbarItemTemplate(component: NLDDToolbarItem) {
	return html`
		<div class="toolbar__item-content">
			<slot></slot>
		</div>
		<slot name="overflow"></slot>
	`;
}
