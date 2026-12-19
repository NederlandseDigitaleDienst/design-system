import { css } from 'lit';
import { inheritedTextReset } from '../../../assets/styles/shadow-resets.js';

export const messageListMarkerStyles = css`


	/* # Host */

	:host {
		--_message-list-marker-padding-block-start: var(--primitives-space-12);
		--_message-list-marker-gap: var(--primitives-space-12);
		--_message-list-marker-line-color: var(--semantics-dividers-color);
		--_message-list-marker-line-thickness: var(--semantics-dividers-thickness);
		--_message-list-marker-line-min-width: var(--primitives-space-12);
		--_message-list-marker-text-color: var(--context-content-secondary-color);
		--_message-list-marker-text-font: var(--primitives-font-body-sm-medium-snug);
		--_message-list-marker-event-column-gap: var(--primitives-space-6);
		--_message-list-marker-event-font: var(--primitives-font-body-sm-regular-snug);

		${inheritedTextReset}
		box-sizing: border-box;
		display: block;
		flex-shrink: 0;
	}

	:host([hidden]) {
		display: none;
	}

	:host([variant="new"]) {
		--_message-list-marker-line-color: var(--context-content-accent-color);
		--_message-list-marker-text-color: var(--context-content-accent-color);
	}


	/* # Block */

	.message-list-marker {
		display: flex;
		margin: 0;
		padding-block-start: var(--_message-list-marker-padding-block-start);
		gap: var(--_message-list-marker-gap);
		align-items: center;
	}

	.message-list-marker:not(.has-line) {
		justify-content: center;
	}

	.message-list-marker--event {
		flex-wrap: wrap;
		column-gap: var(--_message-list-marker-event-column-gap);
		row-gap: 0;
		justify-content: center;
		text-align: center;
		color: var(--_message-list-marker-text-color);
		--context-content-color: var(--_message-list-marker-text-color);
		font: var(--_message-list-marker-event-font);
	}


	/* # Elements */

	.message-list-marker__line {
		display: block;
		background-color: var(--_message-list-marker-line-color);
		min-width: var(--_message-list-marker-line-min-width);
		height: var(--_message-list-marker-line-thickness);
		flex-grow: 1;
	}

	@media (forced-colors: active) {
		.message-list-marker__line {
			background-color: CanvasText;
		}
	}

	.message-list-marker__text {
		margin: 0;
		text-align: center;
		color: var(--_message-list-marker-text-color);
		--context-content-color: var(--_message-list-marker-text-color);
		font: var(--_message-list-marker-text-font);
		overflow-wrap: anywhere;
	}

	.message-list-marker--event .message-list-marker__text {
		font: inherit;
	}

	.message-list-marker__time {
		white-space: nowrap;
	}
`;
