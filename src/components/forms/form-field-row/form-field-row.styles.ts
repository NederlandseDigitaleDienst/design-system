import { css, unsafeCSS } from 'lit';
import { important, wrapBodyText, wrapUiText } from '../../../utilities/text-wrap.js';
import { queryBreakpoints } from '../../../utilities/breakpoints.js';
import { inheritedTextReset, slottedText } from '../../../utilities/shadow-resets.js';
import { boldText } from '../../../utilities/markdown-bold.js';

const mdMin = unsafeCSS(queryBreakpoints.mdMin);

export const formFieldRowStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_form-field-row-gap: var(--primitives-space-4);
		--_form-field-row-fields-column-gap: var(--primitives-space-12);
		--_form-field-row-fields-row-gap: var(--semantics-forms-fields-gap);
		--_form-field-row-description-gap: var(--primitives-space-4);

		${inheritedTextReset}
		display: block;
		width: 100%;
		container-type: inline-size;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.form-field-row {
		display: flex;
		flex-direction: column;
		gap: var(--_form-field-row-gap);
	}

	:host([label-alignment="left"]) .form-field-row,
	:host([label-alignment="right"]) .form-field-row,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row {
		@container (min-width: ${mdMin}) {
			flex-direction: row;
			gap: var(--semantics-forms-columns-gap);
			align-items: start;
		}
	}


	/* # Header */

	.form-field-row__header {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	:host([label-alignment="left"]) .form-field-row__header,
	:host([label-alignment="right"]) .form-field-row__header,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row__header,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row__header {
		@container (min-width: ${mdMin}) {
			width: var(--semantics-forms-label-column-width);
			min-height: var(--semantics-controls-md-min-size);
			flex-grow: 0;
			flex-shrink: 0;
			justify-content: center;
		}
	}

	:host([label-alignment="right"]) .form-field-row__header,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row__header {
		@container (min-width: ${mdMin}) {
			align-items: end;
			text-align: right;
		}
	}

	:host([label-alignment="left"]) .form-field-row__header,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row__header {
		@container (min-width: ${mdMin}) {
			align-items: start;
			text-align: left;
		}
	}

	.form-field-row__header.is-empty {
		display: none;
	}

	:host([label-alignment="left"]) .form-field-row__header.is-empty,
	:host([label-alignment="right"]) .form-field-row__header.is-empty,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row__header.is-empty,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row__header.is-empty {
		@container (min-width: ${mdMin}) {
			display: flex;
		}
	}


	/* # Label */

	.form-field-row__label {
		display: inline-flex;
		gap: var(--primitives-space-4);
		align-items: baseline;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--primitives-font-body-md-regular-flat);
		${wrapUiText}
		text-wrap: pretty;
	}

	.form-field-row__label-text {
		min-width: 0;
	}

	:host([label-alignment="left"]) .form-field-row__label,
	:host([label-alignment="right"]) .form-field-row__label,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row__label,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row__label {
		@container (min-width: ${mdMin}) {
			display: flex;
			flex-direction: column;
			gap: var(--primitives-space-0);
		}
	}

	:host([label-alignment="right"]) .form-field-row__label,
	:host(:not([label-alignment]):state(form-label-right)) .form-field-row__label {
		@container (min-width: ${mdMin}) {
			align-items: end;
		}
	}

	:host([label-alignment="left"]) .form-field-row__label,
	:host(:not([label-alignment]):state(form-label-left)) .form-field-row__label {
		@container (min-width: ${mdMin}) {
			align-items: start;
		}
	}


	/* # Optional indicator */

	.form-field-row__optional {
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		font: var(--primitives-font-body-xs-regular-tight);
	}


	/* # Supporting label */

	.form-field-row__supporting-label {
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		font: var(--primitives-font-body-xs-regular-tight);
		${wrapUiText}
		text-wrap: pretty;
	}


	/* # Main */

	.form-field-row__main {
		display: flex;
		min-width: 0;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: 0;
	}


	/* # Fields */

	/* The boxes line up along the bottom, so a label that runs to two lines
	   lifts only its own field. */
	.form-field-row__fields {
		display: flex;
		flex-wrap: wrap;
		row-gap: var(--_form-field-row-fields-row-gap);
		column-gap: var(--_form-field-row-fields-column-gap);
		align-items: end;
	}

	/* A field is as wide as its label and its box. Its own container would
	   measure it as empty, so a row takes that away. */
	::slotted(nldd-form-field) {
		width: auto;
		max-width: 100%;
		container-type: normal;
		flex-grow: 0;
		flex-shrink: 0;
	}


	/* # Messages */

	::slotted(nldd-validation-list) {
		margin-block-start: var(--_form-field-row-description-gap);
	}


	/* # Help text */

	/* The nldd-text in the slot takes the look of help text, as the <p> the row
	   draws for the attribute does. !important for the reason slottedText gives. */
	${slottedText('[slot="help-text"]')}

	::slotted([slot="help-text"]) {
		margin-block-start: var(--_form-field-row-description-gap) !important;
		--context-content-color: var(--semantics-content-color) !important;
		color: var(--semantics-content-color) !important;
		font: var(--primitives-font-body-sm-regular-snug) !important;
		${important(wrapBodyText)}
	}

	.form-field-row__help-text {
		margin: var(--_form-field-row-description-gap) 0 0;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--primitives-font-body-sm-regular-snug);
		${wrapBodyText}
	}


	/* # Bold */

	${boldText}
`;
