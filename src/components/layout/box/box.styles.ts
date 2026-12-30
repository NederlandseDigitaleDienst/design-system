import { css } from 'lit';
import { surfaceContent } from '../../../utilities/surface-content.js';

export const boxStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_box-corner-radius: var(--semantics-surfaces-corner-radius);
		--_box-background-color: var(--semantics-surfaces-tinted-background-color);
		--_box-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_box-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_box-highlight-border: inset 0 0 0 var(--_box-highlight-border-width) var(--_box-highlight-border-color);

		display: flex;
		width: 100%;
		flex-direction: column;
	}

	:host([hidden]) {
		display: none;
	}


	/* ## Backgrounds */

	:host([background="base"]) {
		--_box-background-color: var(--semantics-surfaces-base-background-color);
		--_box-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
	}

	:host([background="accent-tinted"]) {
		--_box-background-color: var(--semantics-surfaces-accent-tinted-background-color);
		--_box-highlight-border-color: var(--semantics-surfaces-accent-tinted-highlight-border-color);
	}

	:host([background="critical"]) {
		--_box-background-color: var(--semantics-surfaces-critical-tinted-background-color);
		--_box-highlight-border-color: var(--semantics-surfaces-critical-tinted-highlight-border-color);
	}


	/* # Block */

	.box {
		--context-background-color: var(--_box-background-color);
		${surfaceContent}
		box-sizing: border-box;
		border-radius: var(--_box-corner-radius);
		box-shadow: var(--_box-highlight-border);
		background-color: var(--_box-background-color);
		flex-grow: 1;
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		.box {
			border: var(--_box-highlight-border-width) solid CanvasText;
		}
	}
`;
