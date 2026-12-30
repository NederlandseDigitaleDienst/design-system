import { css } from 'lit';
import { wrapUiText } from '../../../utilities/text-wrap.js';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { boldText } from '../../../utilities/markdown-bold.js';

export const switchFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.switch-field {
		display: flex;
		min-height: var(--semantics-controls-md-min-size);
		flex-direction: row;
		gap: var(--primitives-space-8);
		align-items: flex-start;
		-webkit-user-select: none;
		user-select: none;
	}


	/* ## Colors */

	:host([color="content"]) .switch-field__label {
		--context-content-color: inherit;
		color: var(--context-content-color);
	}


	/* # Elements */

	.switch-field__control {
		display: flex;
		min-height: var(--semantics-controls-md-min-size);
		flex-shrink: 0;
		align-items: center;
	}

	.switch-field__label {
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

	:host([disabled]) .switch-field__label {
		opacity: var(--primitives-opacity-disabled);
	}


	/* # Bold */

	${boldText}
`;
