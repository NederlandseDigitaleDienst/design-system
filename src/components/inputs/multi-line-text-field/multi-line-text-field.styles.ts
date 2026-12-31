import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { scrollFadeMask } from '../../../utilities/scroll-fade-mask.js';

export const multiLineTextFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_multi-line-text-field-width: 100%;
		--_multi-line-text-field-caret-color: var(--semantics-input-fields-caret-color);
		--_multi-line-text-field-background-color: var(--semantics-input-fields-background-color);
		--_multi-line-text-field-corner-radius: var(--semantics-controls-md-corner-radius);
		--_multi-line-text-field-inline-padding: calc(var(--semantics-controls-md-inline-padding) - var(--semantics-input-fields-border-width));
		--_multi-line-text-field-min-height: var(--semantics-controls-md-min-size);
		--_multi-line-text-field-text-font: var(--semantics-input-fields-md-text-font);
		--_multi-line-text-field-icon-area-size: calc(var(--_multi-line-text-field-min-height) - var(--semantics-input-fields-border-width) * 2);
		--_multi-line-text-field-validation-icon-size: var(--semantics-input-fields-md-validation-icon-size);
		--_multi-line-text-field-rows: 3;
		--_multi-line-text-field-max-rows: 0;
		--_multi-line-text-field-min-rows: var(--_multi-line-text-field-rows);
		--_multi-line-text-field-end-padding: calc((var(--_multi-line-text-field-min-height) - var(--semantics-controls-sm-min-size)) / 2 - var(--semantics-input-fields-border-width));
		--_multi-line-text-field-counter-min-height: var(--semantics-controls-sm-min-size);
		--_multi-line-text-field-counter-inline-padding: calc(var(--_multi-line-text-field-inline-padding) - var(--_multi-line-text-field-end-padding));
		--_multi-line-text-field-counter-font: var(--semantics-input-fields-sm-text-font);
		--_multi-line-text-field-nested-control-corner-radius: calc(var(--_multi-line-text-field-corner-radius) - var(--_multi-line-text-field-end-padding) - var(--semantics-input-fields-border-width));
		--_multi-line-text-field-button-focus-z-index: 1;

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		width: var(--_multi-line-text-field-width);
		max-width: 100%;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}

	:host(:state(max-rows)) {
		--_multi-line-text-field-min-rows: min(var(--_multi-line-text-field-rows), var(--_multi-line-text-field-max-rows));
	}

	:host([size="sm"]) {
		--_multi-line-text-field-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_multi-line-text-field-inline-padding: calc(var(--semantics-controls-sm-inline-padding) - var(--semantics-input-fields-border-width));
		--_multi-line-text-field-min-height: var(--semantics-controls-sm-min-size);
		--_multi-line-text-field-text-font: var(--semantics-input-fields-sm-text-font);
		--_multi-line-text-field-validation-icon-size: var(--semantics-input-fields-sm-validation-icon-size);
		--_multi-line-text-field-end-padding: calc((var(--_multi-line-text-field-min-height) - var(--semantics-controls-xs-min-size)) / 2 - var(--semantics-input-fields-border-width));
		--_multi-line-text-field-counter-min-height: var(--semantics-controls-xs-min-size);
		--_multi-line-text-field-counter-font: var(--semantics-input-fields-xs-text-font);
	}


	/* # Block */

	.multi-line-text-field {
		box-sizing: border-box;
		display: block;
		position: relative;
		border: var(--semantics-input-fields-border);
		border-radius: var(--_multi-line-text-field-corner-radius);
		background-color: var(--_multi-line-text-field-background-color);
	}

	:host([valid]) .multi-line-text-field {
		border-color: var(--semantics-input-fields-is-valid-border-color);
	}

	:host([invalid]) .multi-line-text-field {
		border-color: var(--semantics-input-fields-is-invalid-border-color);
	}

	:host([readonly]) .multi-line-text-field {
		--_multi-line-text-field-background-color: var(--semantics-input-fields-is-read-only-background-color);
		border-color: var(--semantics-input-fields-is-read-only-border-color);
	}

	:host([disabled]) .multi-line-text-field {
		opacity: var(--primitives-opacity-disabled);
	}

	.multi-line-text-field:has(textarea:-webkit-autofill),
	.multi-line-text-field:has(textarea:autofill) {
		--_multi-line-text-field-background-color: var(--semantics-input-fields-is-autofill-background-color);
	}

	.multi-line-text-field:has(.multi-line-text-field__input:focus-visible) {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}


	/* # Elements */

	.multi-line-text-field__input {
		border-radius: calc(var(--_multi-line-text-field-corner-radius) - var(--semantics-input-fields-border-width));
		box-sizing: border-box;
		display: block;
		margin: 0;
		outline: none;
		border: none;
		background: transparent;
		width: 100%;
		/* rows, capped at max-rows, is the floor in every resize mode: one row
		   fits in the min-height, each extra row adds one line height. */
		min-height: calc(var(--_multi-line-text-field-min-height) - var(--semantics-input-fields-border-width) * 2 + (var(--_multi-line-text-field-min-rows) - 1) * 1lh);
		padding-block: calc((var(--_multi-line-text-field-min-height) - var(--semantics-input-fields-border-width) * 2 - 1lh) / 2);
		padding-inline: var(--_multi-line-text-field-inline-padding);
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		caret-color: var(--_multi-line-text-field-caret-color);
		font: var(--_multi-line-text-field-text-font);
		appearance: none;
		resize: none;
		field-sizing: content;
	}

	:host([resize="vertical"]) .multi-line-text-field__input {
		resize: vertical;
		field-sizing: fixed;
	}

	:host([resize="none"]) .multi-line-text-field__input {
		resize: none;
		field-sizing: fixed;
	}

	:host(:state(max-rows)) .multi-line-text-field__input {
		overflow-y: auto;
		max-height: calc(var(--_multi-line-text-field-min-height) - var(--semantics-input-fields-border-width) * 2 + (var(--_multi-line-text-field-max-rows) - 1) * 1lh);
	}

	${scrollFadeMask('.multi-line-text-field__input', { grip: ':host([resize="vertical"]) .multi-line-text-field__input' })}

	:host([valid]) .multi-line-text-field__input,
	:host([invalid]) .multi-line-text-field__input {
		padding-inline-end: var(--_multi-line-text-field-icon-area-size);
	}

	:host([disabled]) .multi-line-text-field__input {
		pointer-events: none;
	}

	.multi-line-text-field__input::placeholder {
		--context-content-color: var(--semantics-input-fields-placeholder-color);
		color: var(--semantics-input-fields-placeholder-color);
	}

	.multi-line-text-field__input:-webkit-autofill,
	.multi-line-text-field__input:autofill,
	.multi-line-text-field__input:-webkit-autofill:disabled,
	.multi-line-text-field__input:autofill:disabled {
		box-shadow: 0 0 0 999px var(--_multi-line-text-field-background-color) inset;
		-webkit-text-fill-color: var(--semantics-input-fields-is-autofill-content-color);
	}

	.multi-line-text-field__validation-icon-area {
		display: flex;
		position: absolute;
		top: 0;
		right: 0;
		pointer-events: none;
		width: var(--_multi-line-text-field-icon-area-size);
		height: var(--_multi-line-text-field-icon-area-size);
		align-items: center;
		justify-content: center;
	}

	:host([valid]) .multi-line-text-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-valid-icon-color);
		color: var(--semantics-input-fields-is-valid-icon-color);
	}

	:host([invalid]) .multi-line-text-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-invalid-icon-color);
		color: var(--semantics-input-fields-is-invalid-icon-color);
	}

	.multi-line-text-field__validation-icon {
		width: var(--_multi-line-text-field-validation-icon-size);
		height: var(--_multi-line-text-field-validation-icon-size);
	}

	.multi-line-text-field__end {
		display: flex;
		padding: 0 var(--_multi-line-text-field-end-padding) var(--_multi-line-text-field-end-padding);
		align-items: center;
		justify-content: flex-end;
	}

	.multi-line-text-field__end[hidden] {
		display: none;
	}

	.multi-line-text-field__end slot::slotted(*) {
		--context-control-corner-radius: var(--_multi-line-text-field-nested-control-corner-radius);
	}

	.multi-line-text-field__end:focus-within {
		position: relative;
		z-index: var(--_multi-line-text-field-button-focus-z-index);
	}

	.multi-line-text-field__counter {
		display: flex;
		min-height: var(--_multi-line-text-field-counter-min-height);
		padding-inline: var(--_multi-line-text-field-counter-inline-padding);
		align-items: center;
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		font: var(--_multi-line-text-field-counter-font);
		font-variant-numeric: tabular-nums;
	}

	.multi-line-text-field__counter.is-over {
		--context-content-color: var(--semantics-content-critical-color);
		color: var(--semantics-content-critical-color);
	}

	.multi-line-text-field__maximum,
	.multi-line-text-field__announcer {
		${visuallyHidden}
	}
`;
