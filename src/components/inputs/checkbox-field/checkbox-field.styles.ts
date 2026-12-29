import { css } from 'lit';
import { wrapUiText } from '../../../utilities/text-wrap.js';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { boldText } from '../../../utilities/markdown-bold.js';

export const checkboxFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_checkbox-field-children-padding-inline-start: calc(var(--semantics-controls-xs-min-size) + var(--primitives-space-8));

		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.checkbox-field {
		display: flex;
		min-height: var(--semantics-controls-md-min-size);
		flex-direction: row;
		gap: var(--primitives-space-8);
		align-items: flex-start;
		-webkit-user-select: none;
		user-select: none;
	}


	/* ## Colors */

	:host([color="content"]) .checkbox-field__label {
		--context-content-color: inherit;
		color: var(--context-content-color);
	}


	/* # Elements */

	.checkbox-field__control {
		display: flex;
		min-height: var(--semantics-controls-md-min-size);
		flex-shrink: 0;
		align-items: center;
	}

	.checkbox-field__label {
		display: block;
		min-width: 0;
		cursor: default;
		padding-top: calc((var(--semantics-controls-md-min-size) - 1em * var(--primitives-line-height-snug)) / 2);
		flex-grow: 1;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--primitives-font-body-md-regular-snug);
		${wrapUiText}
		text-wrap: pretty;
	}

	:host([disabled]) .checkbox-field__label {
		opacity: var(--primitives-opacity-disabled);
	}

	.checkbox-field__children {
		padding-inline-start: var(--_checkbox-field-children-padding-inline-start);
	}


	/* # Bold */

	${boldText}
`;
