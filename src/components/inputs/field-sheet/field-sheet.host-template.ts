import { html, nothing, TemplateResult } from 'lit';
import type { FieldSheetController } from '../../../utilities/field-sheet-controller.js';
import './field-sheet.js';

export interface FieldSheetTexts {
	/** The name of the field. */
	title: string;
	dismiss: string;
	search: string;
	prompt: string;
	/** The option that takes the typed text as a value. */
	custom: (text: string) => string;
}

export interface FieldSheetTemplateOptions {
	texts: FieldSheetTexts;
	byTap: boolean;
	returnFocusTo: HTMLElement | null;
	maxlength?: number;
	handleSlotChange: () => void;
	handleCustomSelect: (event: Event) => void;
}

/**
 * The options of a field: in a sheet on a small screen, and else the slot with
 * the menu itself. In the shadow root of the field `sheet` belongs to.
 */
export function renderFieldSheet(sheet: FieldSheetController, options: FieldSheetTemplateOptions): TemplateResult {
	const { texts, byTap, returnFocusTo, maxlength, handleSlotChange, handleCustomSelect } = options;
	if (!sheet.isUsed) return html`<slot @slotchange=${handleSlotChange}></slot>`;
	const customLabel = sheet.customText && texts.custom(sheet.customText);
	return html`
		<nldd-field-sheet
			text=${texts.title}
			dismiss-text=${texts.dismiss}
			search-text=${texts.search}
			prompt-text=${texts.prompt}
			.maxlength=${maxlength}
			.returnFocusTo=${returnFocusTo}
			.prompts=${sheet.prompts}
			@ready=${sheet.handleReady}
			@query=${sheet.handleQuery}
			@option-key=${sheet.handleKey}
			@closed=${sheet.handleClosed}
			@mousemove=${sheet.handleHover}
		>
			${customLabel ? html`
				<nldd-menu
					variant="listbox"
					accessible-label=${customLabel}
					data-custom
					._inline=${true}
					._byTap=${byTap}
					@select=${handleCustomSelect}
				>
					<nldd-menu-item text=${customLabel}></nldd-menu-item>
				</nldd-menu>
			` : nothing}
			<slot
				?hidden=${sheet.hidesOptions}
				@slotchange=${handleSlotChange}
			></slot>
		</nldd-field-sheet>
	`;
}
