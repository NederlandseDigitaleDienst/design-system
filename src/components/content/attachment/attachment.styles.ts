import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const attachmentStyles = css`


	/* # Host */

	:host {
		--_attachment-background-color: var(--_attachment-tinted-background-color);
		--_attachment-tinted-background-color: var(--semantics-surfaces-tinted-background-color);
		--_attachment-base-background-color: var(--semantics-surfaces-base-background-color);
		--_attachment-is-invalid-background-color: var(--semantics-surfaces-critical-tinted-background-color);
		--_attachment-corner-radius: var(--semantics-controls-md-corner-radius);
		--_attachment-size: var(--primitives-space-64);
		--_attachment-file-name-color: var(--semantics-content-color);
		--_attachment-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_attachment-highlight-border-color: var(--_attachment-tinted-highlight-border-color);
		--_attachment-tinted-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_attachment-base-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
		--_attachment-is-invalid-highlight-border-color: var(--semantics-content-critical-color);
		--_attachment-file-width: var(--primitives-area-240);
		--_attachment-file-padding-inline: var(--primitives-space-12);
		--_attachment-file-gap: var(--primitives-space-6);
		--_attachment-preview-image-lg-max-width: var(--primitives-area-320);
		--_attachment-preview-image-lg-max-height: var(--primitives-area-240);
		--_attachment-is-loading-image-opacity: var(--primitives-opacity-40);
		--_attachment-icon-size: var(--primitives-space-32);
		--_attachment-file-name-font: var(--primitives-font-body-sm-medium-tight);
		--_attachment-dismiss-button-size: var(--semantics-controls-xs-min-size);
		--_attachment-button-inset: var(--primitives-space-4);
		--_attachment-supporting-text-color: var(--semantics-content-secondary-color);
		--_attachment-supporting-text-font: var(--primitives-font-body-xs-regular-tight);
		--_attachment-error-text-color: var(--semantics-content-critical-color);
		--_attachment-error-text-font: var(--primitives-font-body-xs-regular-tight);
		--_attachment-error-gap: var(--primitives-space-4);
		--_attachment-retry-button-corner-radius: var(--primitives-corner-radius-xs);
		--_attachment-retry-button-content-color: var(--semantics-content-critical-color);
		--_attachment-retry-button-target-inset: calc(-1 * var(--primitives-space-4));
		--_attachment-retry-button-is-hovered-content-color: var(--semantics-buttons-critical-transparent-is-hovered-content-color);
		--_attachment-main-link-cursor: var(--semantics-controls-link-cursor);
		--_attachment-is-hovered-background-color: var(--_attachment-tinted-is-hovered-background-color);
		--_attachment-tinted-is-hovered-background-color: var(--semantics-surfaces-tinted-is-hovered-background-color);
		--_attachment-base-is-hovered-background-color: var(--semantics-surfaces-base-is-hovered-background-color);
		--_attachment-is-hovered-highlight-border-color: var(--_attachment-tinted-is-hovered-highlight-border-color);
		--_attachment-tinted-is-hovered-highlight-border-color: var(--semantics-surfaces-tinted-is-hovered-highlight-border-color);
		--_attachment-base-is-hovered-highlight-border-color: var(--semantics-surfaces-base-is-hovered-highlight-border-color);

		${inheritedTextReset}
		display: block;
		width: fit-content;
		max-width: 100%;
		-webkit-tap-highlight-color: transparent;
	}

	:host([background="base"]) {
		--_attachment-background-color: var(--_attachment-base-background-color);
		--_attachment-highlight-border-color: var(--_attachment-base-highlight-border-color);
		--_attachment-is-hovered-background-color: var(--_attachment-base-is-hovered-background-color);
		--_attachment-is-hovered-highlight-border-color: var(--_attachment-base-is-hovered-highlight-border-color);
	}

	:host([invalid]) {
		--_attachment-background-color: var(--_attachment-is-invalid-background-color);
		--_attachment-highlight-border-color: var(--_attachment-is-invalid-highlight-border-color);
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
		color: var(--_attachment-file-name-color);
		--context-content-color: var(--_attachment-file-name-color);
		text-decoration: none;
	}

	.attachment__main::after {
		content: '';
		position: absolute;
		inset: 0;
		border: var(--_attachment-highlight-border-width) solid var(--_attachment-highlight-border-color);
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

	.attachment__preview-image {
		display: block;
		border-radius: inherit;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.attachment--lg .attachment__preview-image {
		width: auto;
		max-width: min(var(--_attachment-preview-image-lg-max-width), 100%);
		height: auto;
		max-height: var(--_attachment-preview-image-lg-max-height);
	}

	.attachment.is-loading .attachment__preview-image {
		opacity: var(--_attachment-is-loading-image-opacity);
	}


	/* # Icon and progress circle */

	.attachment__file-icon,
	.attachment__upload-progress-circle {
		display: flex;
		width: var(--_attachment-icon-size);
		height: var(--_attachment-icon-size);
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	.attachment--image .attachment__upload-progress-circle {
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

	.attachment__accessible-file-name,
	.attachment__link-hint,
	.attachment__status {
		${visuallyHidden}
	}

	.attachment__file-name {
		display: flex;
		overflow: hidden;
		font: var(--_attachment-file-name-font);
		white-space: pre;
	}

	.attachment--file.is-dismissible .attachment__file-name {
		margin-inline-end: calc(var(--_attachment-dismiss-button-size) + 2 * var(--_attachment-button-inset) - var(--_attachment-file-padding-inline));
	}

	.attachment__file-name-start {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.attachment__file-name-end {
		max-width: 100%;
		overflow: hidden;
		flex-shrink: 0;
		text-overflow: ellipsis;
	}

	.attachment__supporting-text,
	.attachment__error-text {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.attachment__supporting-text {
		color: var(--_attachment-supporting-text-color);
		--context-content-color: var(--_attachment-supporting-text-color);
		font: var(--_attachment-supporting-text-font);
	}

	.attachment__error-text {
		color: var(--_attachment-error-text-color);
		--context-content-color: var(--_attachment-error-text-color);
		font: var(--_attachment-error-text-font);
	}

	.attachment__error {
		display: flex;
		gap: var(--_attachment-error-gap);
		align-items: baseline;
		font: var(--_attachment-error-text-font);
	}

	.attachment__retry-button {
		position: relative;
		margin: 0;
		border: none;
		border-radius: var(--_attachment-retry-button-corner-radius);
		background: none;
		padding: 0;
		flex-shrink: 0;
		color: var(--_attachment-retry-button-content-color);
		--context-content-color: var(--_attachment-retry-button-content-color);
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
			color: var(--_attachment-retry-button-is-hovered-content-color);
			--context-content-color: var(--_attachment-retry-button-is-hovered-content-color);
		}
	}

	.attachment__retry-button:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	a.attachment__main {
		cursor: var(--_attachment-main-link-cursor);
	}

	@media (any-hover: hover) {
		a.attachment__main:hover {
			--context-background-color: var(--_attachment-is-hovered-background-color);
			background-color: var(--_attachment-is-hovered-background-color);
		}

		a.attachment__main:hover::after {
			border-color: var(--_attachment-is-hovered-highlight-border-color);
		}
	}


	/* # Dismiss button */

	.attachment__dismiss-button {
		display: flex;
		position: absolute;
		inset-block-start: var(--_attachment-button-inset);
		inset-inline-end: var(--_attachment-button-inset);
	}

	.attachment__alt-button {
		display: flex;
		position: absolute;
		inset-block-end: var(--_attachment-button-inset);
		inset-inline-start: var(--_attachment-button-inset);
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.attachment__main::after {
			border-color: CanvasText;
		}

		a.attachment__main::after,
		a.attachment__main:hover::after {
			border-color: LinkText;
		}

		.attachment__retry-button:focus-visible {
			outline: 2px solid CanvasText;
		}
	}
`;
