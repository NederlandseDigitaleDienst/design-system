import { css } from 'lit';
import { inheritedTextReset } from '../../../assets/styles/shadow-resets.js';

export const dividerStyles = css`


	/* # Host */

	:host {
		--_divider-gap: var(--primitives-space-12);
		--_divider-line-color: var(--semantics-dividers-color);
		--_divider-line-thickness: var(--semantics-dividers-thickness);
		--_divider-line-min-width: var(--primitives-space-12);
		--_divider-text-color: var(--context-content-secondary-color);
		--_divider-text-font: var(--primitives-font-body-sm-medium-snug);

		${inheritedTextReset}
		box-sizing: border-box;
		display: block;
		flex-shrink: 0;
	}

	:host([hidden]) {
		display: none;
	}

	:host([color="accent"]) {
		--_divider-line-color: var(--context-content-accent-color);
		--_divider-text-color: var(--context-content-accent-color);
	}


	/* # Block */

	.divider {
		display: flex;
		gap: var(--_divider-gap);
		align-items: center;
	}


	/* # Elements */

	.divider__line {
		display: block;
		margin: 0;
		border: none;
		background-color: var(--_divider-line-color);
		width: 100%;
		height: var(--_divider-line-thickness);
	}

	.divider > .divider__line {
		width: auto;
		min-width: var(--_divider-line-min-width);
		flex-grow: 1;
	}

	.divider__text {
		margin: 0;
		text-align: center;
		color: var(--_divider-text-color);
		--context-content-color: var(--_divider-text-color);
		font: var(--_divider-text-font);
		overflow-wrap: anywhere;
	}

	@media (forced-colors: active) {
		.divider__line {
			background-color: CanvasText;
		}
	}
`;
