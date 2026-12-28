import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';

export const textFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_text-field-width: 100%;
		--_text-field-caret-color: var(--semantics-input-fields-caret-color);
		--_text-field-corner-radius: var(--semantics-controls-md-corner-radius);
		--_text-field-background-color: var(--semantics-input-fields-background-color);
		--_text-field-min-size: var(--semantics-controls-md-min-size);
		--_text-field-inline-padding: var(--semantics-controls-md-inline-padding);
		--_text-field-font: var(--semantics-input-fields-md-text-font);
		--_text-field-validation-icon-size: var(--semantics-input-fields-md-validation-icon-size);
		--_text-field-end-padding-right: calc((var(--_text-field-min-size) - var(--semantics-controls-sm-min-size)) / 2 - var(--semantics-input-fields-border-width));
		--_text-field-nested-control-corner-radius: calc(var(--_text-field-corner-radius) - var(--_text-field-end-padding-right) - var(--semantics-input-fields-border-width));
		--_text-field-button-focus-z-index: 1;

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		width: var(--_text-field-width);
		max-width: 100%;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}

	:host([size="sm"]) {
		--_text-field-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_text-field-min-size: var(--semantics-controls-sm-min-size);
		--_text-field-inline-padding: var(--semantics-controls-sm-inline-padding);
		--_text-field-font: var(--semantics-input-fields-sm-text-font);
		--_text-field-validation-icon-size: var(--semantics-input-fields-sm-validation-icon-size);
		--_text-field-end-padding-right: calc((var(--_text-field-min-size) - var(--semantics-controls-xs-min-size)) / 2 - var(--semantics-input-fields-border-width));
	}


	/* # Block */

	.text-field {
		box-sizing: border-box;
		display: flex;
		border: var(--semantics-input-fields-border);
		border-radius: var(--_text-field-corner-radius);
		background-color: var(--_text-field-background-color);
		min-height: var(--_text-field-min-size);
		padding-left: calc(var(--_text-field-inline-padding) - var(--semantics-input-fields-border-width));
		flex-direction: row;
		align-items: center;
	}

	:host([valid]) .text-field {
		border-color: var(--semantics-input-fields-is-valid-border-color);
	}

	:host([invalid]) .text-field {
		border-color: var(--semantics-input-fields-is-invalid-border-color);
	}

	:host([readonly]) .text-field {
		--_text-field-background-color: var(--semantics-input-fields-is-read-only-background-color);
		border-color: var(--semantics-input-fields-is-read-only-border-color);
	}

	:host([disabled]) .text-field {
		opacity: var(--primitives-opacity-disabled);
	}

	.text-field:has(input:-webkit-autofill),
	.text-field:has(input:autofill) {
		--_text-field-background-color: var(--semantics-input-fields-is-autofill-background-color);
	}

	.text-field:has(.text-field__input:focus-visible) {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}


	/* # Elements */

	.text-field__input {
		border-radius: calc(var(--_text-field-corner-radius) - var(--semantics-input-fields-border-width));
		box-sizing: border-box;
		margin: 0;
		outline: none;
		border: none;
		background: transparent;
		min-width: 0;
		min-height: calc(var(--_text-field-min-size) - var(--semantics-input-fields-border-width) * 2);
		overflow: hidden;
		padding: 0;
		flex-grow: 1;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		caret-color: var(--_text-field-caret-color);
		font: var(--_text-field-font);
		appearance: none;
	}

	:host([disabled]) .text-field__input {
		pointer-events: none;
	}

	.text-field__input::placeholder {
		--context-content-color: var(--semantics-input-fields-placeholder-color);
		color: var(--semantics-input-fields-placeholder-color);
	}

	.text-field__input:-webkit-autofill,
	.text-field__input:autofill,
	.text-field__input:-webkit-autofill:disabled,
	.text-field__input:autofill:disabled {
		box-shadow: 0 0 0 999px var(--_text-field-background-color) inset;
		-webkit-text-fill-color: var(--semantics-input-fields-is-autofill-content-color);
	}

	.text-field__input-fade {
		position: relative;
		width: 0;
		flex-shrink: 0;
		align-self: stretch;
	}

	.text-field__input-fade::after {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		border-radius: 0 calc(var(--_text-field-corner-radius) - var(--semantics-input-fields-border-width)) calc(var(--_text-field-corner-radius) - var(--semantics-input-fields-border-width)) 0;
		background: linear-gradient(90deg, color-mix(in oklch, var(--_text-field-background-color) 0%, transparent) 0%, var(--_text-field-background-color) 100%);
		pointer-events: none;
		width: var(--semantics-input-fields-inline-fade-size);
	}

	.text-field__validation-icon-area {
		display: flex;
		width: calc(var(--_text-field-min-size) - var(--semantics-input-fields-border-width) * 2);
		height: 100%;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	:host([valid]) .text-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-valid-icon-color);
		color: var(--semantics-input-fields-is-valid-icon-color);
	}

	:host([invalid]) .text-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-invalid-icon-color);
		color: var(--semantics-input-fields-is-invalid-icon-color);
	}

	.text-field__validation-icon {
		width: var(--_text-field-validation-icon-size);
		height: var(--_text-field-validation-icon-size);
	}

	.text-field__end {
		display: flex;
		position: relative;
		padding-right: var(--_text-field-end-padding-right);
		flex-shrink: 0;
		align-items: center;
	}

	.text-field__button {
		display: flex;
	}

	.text-field__button slot::slotted(*) {
		--context-control-corner-radius: var(--_text-field-nested-control-corner-radius);
	}

	.text-field__end[hidden] {
		display: none;
	}

	.text-field__button:focus-within {
		position: relative;
		z-index: var(--_text-field-button-focus-z-index);
	}
`;
