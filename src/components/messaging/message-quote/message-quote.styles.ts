import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const messageQuoteStyles = css`


	/* # Host */

	:host {
		--_message-quote-corner-radius: var(--semantics-surfaces-corner-radius);
		--_message-quote-background-color: var(--_message-quote-tinted-background-color);
		--_message-quote-tinted-background-color: var(--semantics-surfaces-tinted-background-color);
		--_message-quote-base-background-color: var(--semantics-surfaces-base-background-color);
		--_message-quote-is-hovered-background-color: var(--_message-quote-tinted-is-hovered-background-color);
		--_message-quote-tinted-is-hovered-background-color: var(--semantics-surfaces-tinted-is-hovered-background-color);
		--_message-quote-base-is-hovered-background-color: var(--semantics-surfaces-base-is-hovered-background-color);
		--_message-quote-edge-width: var(--primitives-border-width-regular);
		--_message-quote-edge-color: var(--semantics-blockquotes-border-color);
		--_message-quote-padding-block: var(--primitives-space-6);
		--_message-quote-padding-inline: var(--primitives-space-12);
		--_message-quote-author-font: var(--primitives-font-body-sm-semi-bold-tight);
		--_message-quote-author-color: var(--semantics-content-color);
		--_message-quote-text-font: var(--primitives-font-body-sm-regular-tight);
		--_message-quote-text-color: var(--semantics-content-secondary-color);
		--_message-quote-text-lines: 2;
		--_message-quote-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_message-quote-focus-ring-outline-offset: var(--semantics-focus-ring-outline-offset);
		--_message-quote-focus-ring-box-shadow: var(--semantics-focus-ring-box-shadow);
		--_message-quote-link-cursor: var(--semantics-controls-link-cursor);
		--_message-quote-dismiss-button-inset: var(--primitives-space-4);
		--_message-quote-dismiss-button-size: var(--semantics-controls-xs-min-size);

		${inheritedTextReset}
		display: block;
		position: relative;
		min-width: 0;
	}

	:host([background="base"]) {
		--_message-quote-background-color: var(--_message-quote-base-background-color);
		--_message-quote-is-hovered-background-color: var(--_message-quote-base-is-hovered-background-color);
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
		border-radius: var(--_message-quote-corner-radius);
		box-shadow: inset var(--_message-quote-edge-width) 0 0 0 var(--_message-quote-edge-color);
		background-color: var(--_message-quote-background-color);
		padding: var(--_message-quote-padding-block) var(--_message-quote-padding-inline);
		flex-direction: column;
	}

	.message-quote.is-dismissible {
		padding-inline-end: calc(var(--_message-quote-dismiss-button-size) + 2 * var(--_message-quote-dismiss-button-inset));
	}

	:host(:dir(rtl)) .message-quote {
		box-shadow: inset calc(-1 * var(--_message-quote-edge-width)) 0 0 0 var(--_message-quote-edge-color);
	}

	a.message-quote {
		cursor: var(--_message-quote-link-cursor);
		color: inherit;
		text-decoration: none;
	}

	@media (any-hover: hover) {
		a.message-quote:hover {
			--context-background-color: var(--_message-quote-is-hovered-background-color);
			background-color: var(--_message-quote-is-hovered-background-color);
		}
	}

	a.message-quote:focus-visible {
		outline: var(--_message-quote-focus-ring-outline);
		outline-offset: var(--_message-quote-focus-ring-outline-offset);
		box-shadow: var(--_message-quote-focus-ring-box-shadow), inset var(--_message-quote-edge-width) 0 0 0 var(--_message-quote-edge-color);
	}

	:host(:dir(rtl)) a.message-quote:focus-visible {
		box-shadow: var(--_message-quote-focus-ring-box-shadow), inset calc(-1 * var(--_message-quote-edge-width)) 0 0 0 var(--_message-quote-edge-color);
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


	/* # Dismiss button */

	.message-quote__dismiss-button {
		display: flex;
		position: absolute;
		inset-block-start: var(--_message-quote-dismiss-button-inset);
		inset-inline-end: var(--_message-quote-dismiss-button-inset);
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message-quote {
			border: 1px solid CanvasText;
			border-inline-start-width: var(--_message-quote-edge-width);
		}
	}
`;
