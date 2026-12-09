import { html } from 'lit';

// # Item template

export function toolbarItemTemplate() {
	return html`
		<div class="toolbar__item-content">
			<slot></slot>
		</div>
		<slot name="overflow"></slot>
	`;
}
