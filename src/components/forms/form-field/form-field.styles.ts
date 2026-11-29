import { css, unsafeCSS } from 'lit';
import { important, wrapBodyText, wrapUiText } from '../../../assets/styles/text-wrap.js';
import { queryBreakpoints } from '../../../assets/styles/breakpoints.js';
import { inheritedTextReset, slottedBlockReset } from '../../../assets/styles/shadow-resets.js';

const mdMin = unsafeCSS(queryBreakpoints.mdMin);

export const formFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_form-field-gap: var(--primitives-space-4);
		--_form-field-description-gap: var(--primitives-space-4);

		${inheritedTextReset}
		display: block;
		width: 100%;
		container-type: inline-size;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.form-field {
		display: flex;
		flex-direction: column;
		gap: var(--_form-field-gap);
		isolation: isolate;
	}

	:host([label-alignment="left"]) .form-field,
	:host([label-alignment="right"]) .form-field,
	:host(:not([label-alignment]):state(form-label-left)) .form-field,
	:host(:not([label-alignment]):state(form-label-right)) .form-field {
		@container (min-width: ${mdMin}) {
			flex-direction: row;
			gap: var(--semantics-forms-columns-gap);
			align-items: start;
		}
	}


	/* # Header */

	.form-field__header {
		box-sizing: border-box;
		display: flex;
		/* Paints above .form-field__main so a label descender stays readable where it
		   overlaps the input focus ring — this is what lets the top-aligned --_form-field-gap stay
		   tight. Reset to auto in the side-by-side layout below (no vertical overlap there). */
		z-index: 1;
		flex-direction: column;
	}

	:host([label-alignment="left"]) .form-field__header,
	:host([label-alignment="right"]) .form-field__header,
	:host(:not([label-alignment]):state(form-label-left)) .form-field__header,
	:host(:not([label-alignment]):state(form-label-right)) .form-field__header {
		@container (min-width: ${mdMin}) {
			z-index: auto;
			width: var(--semantics-forms-label-column-width);
			min-height: var(--semantics-controls-md-min-size);
			flex-grow: 0;
			flex-shrink: 0;
			justify-content: center;
		}
	}

	:host([label-alignment="right"]) .form-field__header,
	:host(:not([label-alignment]):state(form-label-right)) .form-field__header {
		@container (min-width: ${mdMin}) {
			align-items: end;
			text-align: right;
		}
	}

	:host([label-alignment="left"]) .form-field__header,
	:host(:not([label-alignment]):state(form-label-left)) .form-field__header {
		@container (min-width: ${mdMin}) {
			align-items: start;
			text-align: left;
		}
	}

	.form-field__header.is-empty {
		display: none;
	}

	:host([label-alignment="left"]) .form-field__header.is-empty,
	:host([label-alignment="right"]) .form-field__header.is-empty,
	:host(:not([label-alignment]):state(form-label-left)) .form-field__header.is-empty,
	:host(:not([label-alignment]):state(form-label-right)) .form-field__header.is-empty {
		@container (min-width: ${mdMin}) {
			display: flex;
		}
	}


	/* # Label */

	.form-field__label {
		display: inline-flex;
		gap: var(--primitives-space-4);
		align-items: baseline;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--primitives-font-body-md-regular-flat);
		${wrapUiText}
		text-wrap: pretty;
	}

	.form-field__label-text {
		min-width: 0;
	}

	:host([label-alignment="left"]) .form-field__label,
	:host([label-alignment="right"]) .form-field__label,
	:host(:not([label-alignment]):state(form-label-left)) .form-field__label,
	:host(:not([label-alignment]):state(form-label-right)) .form-field__label {
		@container (min-width: ${mdMin}) {
			display: flex;
			flex-direction: column;
			gap: var(--primitives-space-0);
		}
	}

	:host([label-alignment="right"]) .form-field__label,
	:host(:not([label-alignment]):state(form-label-right)) .form-field__label {
		@container (min-width: ${mdMin}) {
			align-items: end;
		}
	}

	:host([label-alignment="left"]) .form-field__label,
	:host(:not([label-alignment]):state(form-label-left)) .form-field__label {
		@container (min-width: ${mdMin}) {
			align-items: start;
		}
	}


	/* # Optional indicator */

	.form-field__optional {
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		font: var(--primitives-font-body-xs-regular-tight);
	}


	/* # Supporting label */

	.form-field__supporting-label {
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		font: var(--primitives-font-body-xs-regular-tight);
		${wrapUiText}
		text-wrap: pretty;
	}


	/* # Main */

	.form-field__main {
		display: flex;
		min-width: 0;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: 0;
	}

	::slotted(nldd-validation-list) {
		margin-block-start: var(--_form-field-description-gap);
	}


	/* # Help text */

	/* The nldd-text in the slot takes the look of help text, as the <p> the
	   field draws for the attribute does: all: revert drops its own size, color
	   and measure, and it keeps the inline styles of nldd-text (a link, bold,
	   code). Set here and not as properties on it, so it holds before nldd-text
	   is defined and no framework writes them back. !important because a rule
	   of the page beats a normal ::slotted() declaration whatever its
	   specificity, as slottedBlockReset says. */
	::slotted([slot="help-text"]) {
		${slottedBlockReset}
		margin-block-start: var(--_form-field-description-gap) !important;
		--context-content-color: var(--semantics-content-color) !important;
		color: var(--semantics-content-color) !important;
		font: var(--primitives-font-body-sm-regular-snug) !important;
		${important(wrapBodyText)}
	}

	::slotted([slot="help-text"]:not([hidden])) {
		display: block !important;
	}

	/* all: revert also drops what hides an element with hidden. */
	::slotted([slot="help-text"][hidden]) {
		display: none !important;
	}

	/* Snug and not tight: help text can run to a paragraph, and body text takes
	   a line height of 1.5. */
	.form-field__help-text {
		margin: var(--_form-field-description-gap) 0 0;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--primitives-font-body-sm-regular-snug);
		${wrapBodyText}
	}


`;
