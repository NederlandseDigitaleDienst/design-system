import { css } from 'lit';
import { inheritedTextReset, surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';

export const attachmentStyles = css`


	/* # Host */

	:host {
		--_attachment-corner-radius: var(--semantics-controls-md-corner-radius);
		--_attachment-background-color: var(--context-attachment-background-color, var(--semantics-surfaces-tinted-background-color));
		--_attachment-size: var(--primitives-space-64);
		--_attachment-border-width: var(--semantics-surfaces-highlight-border-width);
		--_attachment-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_attachment-file-width: var(--primitives-area-240);
		--_attachment-file-padding-inline: var(--primitives-space-12);
		--_attachment-file-gap: var(--primitives-space-6);
		--_attachment-image-lg-max-width: var(--primitives-area-320);
		--_attachment-image-lg-max-height: var(--primitives-area-240);
		--_attachment-loading-opacity: var(--primitives-opacity-40);
		--_attachment-icon-size: var(--primitives-space-32);
		--_attachment-name-font: var(--primitives-font-body-sm-medium-tight);
		--_attachment-name-color: var(--semantics-content-color);
		--_attachment-supporting-text-font: var(--primitives-font-body-xs-regular-tight);
		--_attachment-supporting-text-color: var(--semantics-content-secondary-color);
		--_attachment-retry-button-corner-radius: var(--primitives-corner-radius-xs);
		--_attachment-retry-button-color: var(--semantics-content-critical-color);
		--_attachment-retry-button-target-inset: calc(-1 * var(--primitives-space-4));
		--_attachment-retry-button-is-hovered-color: var(--semantics-buttons-critical-transparent-is-hovered-content-color);
		--_attachment-dismiss-button-inset: var(--primitives-space-4);
		--_attachment-dismiss-button-size: var(--semantics-controls-xs-min-size);

		${inheritedTextReset}
		display: block;
		width: fit-content;
		max-width: 100%;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.attachment {
		--context-background-color: var(--_attachment-background-color);
		${surfaceContent}
		display: grid;
		position: relative;
		max-width: 100%;
		grid-template-columns: minmax(0, auto);
	}

	.attachment.is-invalid {
		--_attachment-background-color: var(--semantics-surfaces-critical-tinted-background-color);
		--_attachment-border-color: var(--semantics-content-critical-color);
		--_attachment-supporting-text-color: var(--semantics-content-critical-color);
	}


	/* # Main */

	.attachment__main {
		box-sizing: border-box;
		display: flex;
		position: relative;
		border-radius: var(--_attachment-corner-radius);
		background-color: var(--_attachment-background-color);
		max-width: 100%;
		height: var(--_attachment-size);
		align-items: center;
		color: var(--_attachment-name-color);
		--context-content-color: var(--_attachment-name-color);
		text-decoration: none;
	}

	/* Over the image, which would cover a border under it. */
	.attachment__main::after {
		content: '';
		position: absolute;
		inset: 0;
		border: var(--_attachment-border-width) solid var(--_attachment-border-color);
		border-radius: inherit;
		pointer-events: none;
	}

	.attachment__main:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.attachment--file .attachment__main {
		width: var(--_attachment-file-width);
		padding-inline: var(--_attachment-file-padding-inline);
		gap: var(--_attachment-file-gap);
	}

	.attachment--image .attachment__main {
		width: var(--_attachment-size);
		justify-content: center;
	}

	.attachment--lg .attachment__main {
		width: fit-content;
		min-width: var(--_attachment-size);
		height: auto;
		min-height: var(--_attachment-size);
	}


	/* # Image */

	.attachment__image {
		display: block;
		border-radius: inherit;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.attachment--lg .attachment__image {
		width: auto;
		max-width: min(var(--_attachment-image-lg-max-width), 100%);
		height: auto;
		max-height: var(--_attachment-image-lg-max-height);
	}

	.attachment.is-loading .attachment__image {
		opacity: var(--_attachment-loading-opacity);
	}


	/* # Icon and activity indicator */

	.attachment__icon,
	.attachment__activity-indicator {
		display: flex;
		width: var(--_attachment-icon-size);
		height: var(--_attachment-icon-size);
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	.attachment--image .attachment__activity-indicator {
		position: absolute;
		inset: 0;
		margin: auto;
	}


	/* # Text */

	.attachment__text {
		display: flex;
		min-width: 0;
		flex-direction: column;
		flex-grow: 1;
	}

	.attachment__accessible-name,
	.attachment__link-hint,
	.attachment__status {
		${visuallyHidden}
	}

	.attachment__name {
		display: flex;
		overflow: hidden;
		font: var(--_attachment-name-font);
		white-space: pre;
	}

	/* Only the name stands beside the cross; the line under it passes below. */
	.attachment--file.is-dismissible .attachment__name {
		margin-inline-end: calc(var(--_attachment-dismiss-button-size) + 2 * var(--_attachment-dismiss-button-inset) - var(--_attachment-file-padding-inline));
	}

	.attachment__name-start {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.attachment__name-end {
		flex-shrink: 0;
	}

	.attachment__supporting-text {
		overflow: hidden;
		color: var(--_attachment-supporting-text-color);
		--context-content-color: var(--_attachment-supporting-text-color);
		font: var(--_attachment-supporting-text-font);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.attachment__error {
		display: flex;
		gap: 0.25em;
		align-items: baseline;
		font: var(--_attachment-supporting-text-font);
	}

	.attachment__error .attachment__supporting-text {
		min-width: 0;
	}

	.attachment__retry-button {
		position: relative;
		margin: 0;
		border: none;
		border-radius: var(--_attachment-retry-button-corner-radius);
		background: none;
		padding: 0;
		flex-shrink: 0;
		color: var(--_attachment-retry-button-color);
		--context-content-color: var(--_attachment-retry-button-color);
		font: inherit;
		text-decoration: underline;
		text-underline-offset: 0.15em;
		white-space: nowrap;
		appearance: none;
	}

	/* A line of text is too low to press; this makes the target 24 pixels. */
	.attachment__retry-button::before {
		content: '';
		position: absolute;
		inset: var(--_attachment-retry-button-target-inset);
	}

	@media (any-hover: hover) {
		.attachment__retry-button:hover {
			color: var(--_attachment-retry-button-is-hovered-color);
			--context-content-color: var(--_attachment-retry-button-is-hovered-color);
		}
	}

	.attachment__retry-button:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	a.attachment__main .attachment__name {
		text-decoration: underline;
		text-decoration-color: transparent;
	}

	@media (any-hover: hover) {
		a.attachment__main:hover .attachment__name {
			text-decoration-color: currentColor;
		}
	}


	/* # Dismiss button */

	.attachment__dismiss-button {
		display: flex;
		position: absolute;
		inset-block-start: var(--_attachment-dismiss-button-inset);
		inset-inline-end: var(--_attachment-dismiss-button-inset);
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.attachment__main::after {
			border-color: CanvasText;
		}

		a.attachment__main::after {
			border-color: LinkText;
		}

		.attachment__retry-button:focus-visible {
			outline: 2px solid CanvasText;
		}
	}
`;
