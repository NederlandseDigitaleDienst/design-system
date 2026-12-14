import { css } from 'lit';
import { inheritedTextReset, surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';

export const messageStyles = css`


	/* # Host */

	:host {
		--_message-group-gap: var(--primitives-space-12);
		--_message-continued-gap: var(--primitives-space-4);
		--_message-column-gap: var(--primitives-space-8);
		--_message-avatar-size: var(--primitives-space-32);
		--_message-body-gap: var(--primitives-space-2);
		--_message-header-gap: var(--primitives-space-8);
		--_message-author-font: var(--primitives-font-body-sm-semi-bold-tight);
		--_message-author-color: var(--semantics-content-color);
		--_message-time-font: var(--primitives-font-body-sm-regular-tight);
		--_message-time-color: var(--semantics-content-secondary-color);
		--_message-row-gap: var(--primitives-space-4);
		--_message-content-font: var(--primitives-font-body-md-regular-snug);
		--_message-content-color: var(--semantics-content-color);
		--_message-bubble-max-width: 80%;
		--_message-bubble-corner-radius: var(--primitives-corner-radius-xl);
		--_message-bubble-background-color: var(--semantics-surfaces-tinted-background-color);
		--_message-bubble-padding-block: var(--primitives-space-6);
		--_message-bubble-padding-inline: var(--primitives-space-12);
		--_message-typing-dot-size: var(--primitives-space-8);
		--_message-typing-dot-gap: var(--primitives-space-4);
		--_message-typing-dot-color: var(--semantics-content-secondary-color);
		--_message-footer-padding-block-start: var(--primitives-space-2);

		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}

	:host([outgoing]:not([variant="plain"])) {
		--_message-bubble-background-color: var(--semantics-surfaces-accent-tinted-background-color);
	}


	/* # Message */

	.message {
		display: grid;
		padding-block-start: var(--_message-group-gap);
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--_message-column-gap);
	}

	.message.is-continued {
		padding-block-start: var(--_message-continued-gap);
	}

	.message.has-avatar:not(.message--bubble.is-outgoing) {
		grid-template-columns: var(--_message-avatar-size) minmax(0, 1fr);
	}


	/* # Avatar */

	.message__avatar {
		display: none;
		width: var(--_message-avatar-size);
		height: var(--_message-avatar-size);
	}

	.message.has-avatar:not(.message--bubble.is-outgoing) .message__avatar {
		display: block;
	}

	.message.is-continued .message__avatar {
		visibility: hidden;
	}


	/* # Body */

	.message__body {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: var(--_message-body-gap);
		align-items: flex-start;
	}

	.message--bubble.is-outgoing .message__body {
		align-items: flex-end;
	}


	/* # Header */

	.message__header {
		display: flex;
		max-width: 100%;
		flex-wrap: wrap;
		column-gap: var(--_message-header-gap);
		align-items: baseline;
	}

	.message:not(.has-header) .message__header {
		display: none;
	}

	.message.is-continued .message__header {
		${visuallyHidden}
	}

	.message__author {
		color: var(--_message-author-color);
		--context-content-color: var(--_message-author-color);
		font: var(--_message-author-font);
	}

	.message--bubble.is-outgoing .message__author {
		${visuallyHidden}
	}

	.message__ai-badge {
		display: inline-flex;
		align-self: center;
	}

	.message__time {
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-time-font);
	}


	/* # Row */

	.message__row {
		display: flex;
		width: 100%;
		gap: var(--_message-row-gap);
		align-items: flex-start;
	}

	.message--bubble.is-outgoing .message__row {
		flex-direction: row-reverse;
	}


	/* # Content */

	.message__content {
		min-width: 0;
		color: var(--_message-content-color);
		--context-content-color: var(--_message-content-color);
		font: var(--_message-content-font);
		overflow-wrap: anywhere;
	}

	.message--plain .message__content {
		flex-grow: 1;
	}

	.message--bubble .message__content {
		--context-background-color: var(--_message-bubble-background-color);
		${surfaceContent}
		max-width: var(--_message-bubble-max-width);
		border-radius: var(--_message-bubble-corner-radius);
		background-color: var(--_message-bubble-background-color);
		padding: var(--_message-bubble-padding-block) var(--_message-bubble-padding-inline);
	}


	/* # Typing */

	.message__typing {
		display: inline-flex;
		min-height: 1lh;
		gap: var(--_message-typing-dot-gap);
		align-items: center;
	}

	.message__typing-dot {
		width: var(--_message-typing-dot-size);
		height: var(--_message-typing-dot-size);
		border-radius: var(--primitives-corner-radius-full);
		background-color: var(--_message-typing-dot-color);
		animation: message-typing 1.2s ease-in-out infinite;
	}

	.message__typing-dot:nth-child(2) {
		animation-delay: 0.2s;
	}

	.message__typing-dot:nth-child(3) {
		animation-delay: 0.4s;
	}

	@media (prefers-reduced-motion: reduce) {
		.message__typing-dot {
			animation: none;
		}
	}

	.message__typing-text {
		${visuallyHidden}
	}

	@keyframes message-typing {
		0%, 60%, 100% {
			opacity: 0.3;
		}

		30% {
			opacity: 1;
		}
	}


	/* # Actions */

	.message__actions {
		display: none;
		flex-shrink: 0;
		gap: var(--_message-row-gap);
	}

	.message.has-actions:not(.is-busy) .message__actions {
		display: flex;
	}

	@media (any-hover: hover) {
		.message:not(:hover, :focus-within, .has-open-actions) .message__actions {
			opacity: 0;
		}
	}


	/* # Footer */

	.message__footer {
		display: none;
	}

	.message.has-footer .message__footer {
		display: grid;
		width: 100%;
		padding-block-start: var(--_message-footer-padding-block-start);
		grid-template-columns: minmax(0, 1fr);
	}

	.message--bubble.is-outgoing .message__footer {
		justify-items: end;
	}

	/* A container measures itself, so it has no width of its own to shrink to. */
	::slotted(nldd-container[slot="footer"]) {
		justify-self: stretch !important;
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message--bubble .message__content {
			border: 1px solid CanvasText;
		}

		.message__typing-dot {
			background-color: CanvasText;
		}
	}
`;
