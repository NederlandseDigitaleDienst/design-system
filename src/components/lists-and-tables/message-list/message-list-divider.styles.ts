import { css } from 'lit';
import { inheritedTextReset } from '../../../assets/styles/shadow-resets.js';

export const messageListDividerStyles = css`


	/* # Host */

	:host {
		--_message-list-divider-padding-block-start: var(--primitives-space-12);
		--_message-list-divider-gap: var(--primitives-space-12);
		--_message-list-divider-line-thickness: var(--semantics-dividers-thickness);
		--_message-list-divider-line-color: var(--semantics-dividers-color);
		--_message-list-divider-text-color: var(--semantics-content-secondary-color);
		--_message-list-divider-text-font: var(--primitives-font-body-sm-medium-snug);

		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}

	:host([color="accent"]) {
		--_message-list-divider-line-color: var(--semantics-content-accent-color);
		--_message-list-divider-text-color: var(--semantics-content-accent-color);
	}


	/* # Divider */

	.message-list__divider {
		display: flex;
		padding-block-start: var(--_message-list-divider-padding-block-start);
		gap: var(--_message-list-divider-gap);
		align-items: center;
	}

	.message-list__divider-line {
		height: var(--_message-list-divider-line-thickness);
		background-color: var(--_message-list-divider-line-color);
		flex-grow: 1;
	}

	.message-list__divider-text {
		color: var(--_message-list-divider-text-color);
		--context-content-color: var(--_message-list-divider-text-color);
		font: var(--_message-list-divider-text-font);
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message-list__divider-line {
			background-color: CanvasText;
		}
	}
`;
