import { html, TemplateResult } from 'lit';
import type { NLDDPopover } from './popover.js';

export function popoverTemplate(component: NLDDPopover): TemplateResult {
	return html`
		<div class="popover__scroller">
			<slot @slotchange=${component._handleSlotChange}></slot>
		</div>
	`;
}
