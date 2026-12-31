import { css } from 'lit';
import { inputFieldSheetStyles } from '../../../utilities/input-field-sheet.js';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const tokenFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_token-field-width: 100%;
		--_token-field-caret-color: var(--semantics-input-fields-caret-color);
		--_token-field-background-color: var(--semantics-input-fields-background-color);
		--_token-field-corner-radius: var(--semantics-controls-md-corner-radius);
		--_token-field-min-size: var(--semantics-controls-md-min-size);
		--_token-field-inline-padding: calc(var(--semantics-controls-md-inline-padding) - var(--semantics-input-fields-border-width));
		--_token-field-text-font: var(--semantics-input-fields-md-text-font);
		--_token-field-validation-icon-size: var(--semantics-input-fields-md-validation-icon-size);
		--_token-field-validation-icon-area-size: calc(var(--_token-field-min-size) - var(--semantics-input-fields-border-width) * 2);
		--_token-field-gap: calc((var(--semantics-controls-md-min-size) - var(--semantics-controls-sm-min-size) - 2 * var(--semantics-input-fields-border-width)) / 2);
		--_token-field-nested-control-corner-radius: calc(var(--_token-field-corner-radius) - var(--_token-field-gap) - var(--semantics-input-fields-border-width));
		--_token-field-picker-button-size: var(--semantics-controls-sm-min-size);
		--_token-field-input-min-width: var(--primitives-area-200);

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		width: var(--_token-field-width);
		max-width: 100%;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}

	:host([disabled]) {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}

	:host([readonly]) .token-field {
		--_token-field-background-color: var(--semantics-input-fields-is-read-only-background-color);
		border-color: var(--semantics-input-fields-is-read-only-border-color);
		cursor: default;
	}


	/* # Block — a wrapping row of tokens and the input area, with the validation
	   icon pinned on the trailing edge. */

	.token-field {
		position: relative;
		box-sizing: border-box;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--_token-field-gap);
		border: var(--semantics-input-fields-border);
		border-radius: var(--_token-field-corner-radius);
		background-color: var(--_token-field-background-color);
		width: 100%;
		min-height: var(--_token-field-min-size);
		padding-block: var(--_token-field-gap);
		padding-inline: var(--_token-field-gap);
	}

	.token-field :is(nldd-button, nldd-icon-button, nldd-token) {
		--context-control-corner-radius: var(--_token-field-nested-control-corner-radius);
	}

	/* The role="list" wrapper carries token grouping for assistive tech without
	   affecting layout — the tokens stay flex children of .token-field. */
	.token-field__list {
		display: contents;
	}

	/* Text cursor only while the input is present — the frame forwards a padding click
	   to it (_handleFieldClick). With no input (no custom values allowed and no options
	   left) there is nothing to type into, so the frame keeps the default arrow. */
	.token-field:has(.token-field__input) {
		cursor: text;
	}

	/* :has(input:focus), not :focus-within: a focused token or picker carries its
	   own ring, so the frame's ring is scoped to the input alone. */
	.token-field:has(.token-field__input:focus) {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.token-field[data-invalid] {
		border-color: var(--semantics-input-fields-is-invalid-border-color);
	}

	.token-field[data-valid] {
		border-color: var(--semantics-input-fields-is-valid-border-color);
	}

	/* Reserve the validation icon's area so tokens/input stay clear of it. */
	.token-field[data-invalid],
	.token-field[data-valid] {
		padding-inline-end: var(--_token-field-validation-icon-area-size);
	}


	/* # Input area — the input and picker travel to a new row together. */

	.token-field__input-area {
		display: flex;
		align-items: center;
		gap: var(--_token-field-gap);
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: min(var(--_token-field-input-min-width), 100%);
		min-width: min(var(--_token-field-input-min-width), 100%);
	}


	/* # Input */

	.token-field__input {
		${inheritedTextReset}
		box-sizing: border-box;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: auto;
		min-width: 0;
		border: none;
		outline: none;
		background: transparent;
		color: inherit;
		caret-color: var(--_token-field-caret-color);
		font: var(--_token-field-text-font);
		height: var(--semantics-controls-sm-min-size);
		/* Rounds the autofill mask (below) like a token. */
		border-radius: var(--_token-field-nested-control-corner-radius);
		padding: 0;
		/* The frame already adds the leading gap, so subtract it to land on the
		   standard inline-padding. */
		padding-inline-start: calc(var(--_token-field-inline-padding) - var(--_token-field-gap));
		margin: 0;
	}

	.token-field__input::placeholder {
		--context-content-color: var(--semantics-input-fields-placeholder-color);
		color: var(--semantics-input-fields-placeholder-color);
	}

	/* Mask the browser autofill background (box-shadow inset) and its text color. */
	.token-field__input:-webkit-autofill,
	.token-field__input:autofill,
	.token-field__input:-webkit-autofill:disabled,
	.token-field__input:autofill:disabled {
		box-shadow: 0 0 0 999px var(--semantics-input-fields-is-autofill-background-color) inset;
		-webkit-text-fill-color: var(--semantics-input-fields-is-autofill-content-color);
	}


	/* # Picker */

	.token-field__picker {
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}

	.token-field__picker:focus-within {
		position: relative;
		z-index: 1;
	}

	/* Beside the validation icon on one row, and under it once the field is high
	   enough for both. The picker spans the frame here, so its button can compare
	   that height; the input area keeps the place the button has on one row. */
	.token-field:is([data-invalid], [data-valid]) .token-field__input-area:has(.token-field__picker) {
		padding-inline-end: calc(var(--_token-field-picker-button-size) + var(--_token-field-gap));
	}

	.token-field:is([data-invalid], [data-valid]) .token-field__picker {
		position: absolute;
		inset: 0;
		pointer-events: none;
		container-type: size;
	}

	.token-field:is([data-invalid], [data-valid]) .token-field__picker-button {
		position: absolute;
		inset-block-end: var(--_token-field-gap);
		inset-inline-end: clamp(var(--_token-field-gap), (var(--_token-field-validation-icon-area-size) + var(--_token-field-picker-button-size) - 100cqb) * 999, var(--_token-field-validation-icon-area-size));
	}

	:host(:not([disabled])) .token-field__picker-button {
		pointer-events: auto;
	}


	/* # Validation icon */

	/* Absolute so it doesn't change the frame height; the frame reserves its area. */
	.token-field__validation-icon-area {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--_token-field-validation-icon-area-size);
		height: var(--_token-field-validation-icon-area-size);
		pointer-events: none;
	}

	/* nldd-icon fills its parent, so pin a size. */
	.token-field__validation-icon {
		width: var(--_token-field-validation-icon-size);
		height: var(--_token-field-validation-icon-size);
	}

	:host([valid]) .token-field__validation-icon {
		--context-content-color: var(--semantics-input-fields-is-valid-icon-color);
		color: var(--semantics-input-fields-is-valid-icon-color);
	}

	:host([invalid]) .token-field__validation-icon {
		--context-content-color: var(--semantics-input-fields-is-invalid-icon-color);
		color: var(--semantics-input-fields-is-invalid-icon-color);
	}


	/* # Live region */

	.token-field__announcer {
		${visuallyHidden}
	}


	/* # Sheet */

	${inputFieldSheetStyles}
`;
