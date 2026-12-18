import { css } from 'lit';
import { inheritedTextReset, surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';

export const messageQuoteStyles = css`


	/* # Host */

	:host {
		--_message-quote-corner-radius: var(--semantics-surfaces-corner-radius);
		--_message-quote-background-color: var(--_message-quote-tinted-background-color);
		--_message-quote-tinted-background-color: var(--semantics-surfaces-tinted-background-color);
		--_message-quote-base-background-color: var(--semantics-surfaces-base-background-color);
		--_message-quote-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_message-quote-highlight-border-color: var(--_message-quote-tinted-highlight-border-color);
		--_message-quote-tinted-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_message-quote-base-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
		--_message-quote-padding-block: var(--primitives-space-8);
		--_message-quote-padding-inline: var(--primitives-space-12);
		--_message-quote-author-font: var(--primitives-font-body-sm-semi-bold-tight);
		--_message-quote-author-color: var(--semantics-content-color);
		--_message-quote-text-font: var(--primitives-font-body-sm-regular-tight);
		--_message-quote-text-color: var(--semantics-content-secondary-color);
		--_message-quote-text-lines: 2;

		${inheritedTextReset}
		display: block;
		min-width: 0;
	}

	:host([background="base"]) {
		--_message-quote-background-color: var(--_message-quote-base-background-color);
		--_message-quote-highlight-border-color: var(--_message-quote-base-highlight-border-color);
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.message-quote {
		--context-background-color: var(--_message-quote-background-color);
		${surfaceContent}
		display: flex;
		margin: 0;
		border: var(--_message-quote-highlight-border-width) solid var(--_message-quote-highlight-border-color);
		border-radius: var(--_message-quote-corner-radius);
		background-color: var(--_message-quote-background-color);
		padding: var(--_message-quote-padding-block) var(--_message-quote-padding-inline);
		flex-direction: column;
	}


	/* # Elements */

	.message-quote__accessible-name {
		${visuallyHidden}
	}

	.message-quote__author {
		--context-content-color: var(--_message-quote-author-color);
		overflow: hidden;
		color: var(--_message-quote-author-color);
		font: var(--_message-quote-author-font);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.message-quote__text {
		--context-content-color: var(--_message-quote-text-color);
		display: -webkit-box;
		overflow: hidden;
		-webkit-line-clamp: var(--_message-quote-text-lines);
		-webkit-box-orient: vertical;
		color: var(--_message-quote-text-color);
		font: var(--_message-quote-text-font);
		overflow-wrap: anywhere;
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message-quote {
			border-color: CanvasText;
		}
	}
`;
