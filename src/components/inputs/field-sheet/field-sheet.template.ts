/* eslint-disable lit-a11y/click-events-have-key-events -- native dialog handles keyboard via @cancel */
import { html, nothing, TemplateResult } from 'lit';
import type { NLDDFieldSheet } from './field-sheet.js';

export function fieldSheetTemplate(component: NLDDFieldSheet): TemplateResult {
	return html`
		<dialog class="field-sheet"
			aria-label=${component.text}
			aria-modal="true"
			@pointerdown=${component._modalOverlay.handlePointerDown}
			@pointerup=${component._modalOverlay.handlePointerUp}
			@click=${component._modalOverlay.handleClick}
			@cancel=${component._modalOverlay.handleCancel}
			@close=${component._modalOverlay.handleClose}
		>
			${component._hasOpened ? html`
				<div class="field-sheet__header">
					<nldd-top-title-bar
						text=${component.text}
						heading-level="2"
						dismiss-text=${component.dismissText}
					></nldd-top-title-bar>
					<div class="field-sheet__search-field"
						@keydown=${{ handleEvent: component._handleKeydown, capture: true }}
					>
						<nldd-search-field
							placeholder=${component.searchText}
							accessible-label=${component.text}
							.value=${component.value}
							maxlength=${component.maxlength ?? nothing}
							no-spellcheck
							@input=${component._handleInput}
							@change=${component._stopEvent}
							@search=${component._stopEvent}
						></nldd-search-field>
					</div>
					<div class="field-sheet__start-fade"></div>
				</div>
			` : nothing}
			<div class="field-sheet__options"
				@mousedown=${component._keepFocus}
			>
				${component.prompts ? html`
					<div class="field-sheet__prompt">
						<nldd-inline-dialog text=${component.promptText}></nldd-inline-dialog>
					</div>
				` : nothing}
				<slot ?hidden=${component.prompts}></slot>
			</div>
			<div class="field-sheet__end-fade"></div>
		</dialog>
	`;
}
