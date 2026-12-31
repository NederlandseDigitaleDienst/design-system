import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const messageStyles = css`


	/* # Host */

	:host {
		--_message-column-gap: var(--primitives-space-8);
		--_message-bubble-on-tinted-background-color: var(--semantics-surfaces-base-background-color);
		--_message-bubble-outgoing-background-color: var(--components-message-outgoing-background-color);
		--_message-avatar-size: var(--primitives-space-32);
		--_message-plain-indicator-block-inset: var(--primitives-space-6);
		--_message-plain-indicator-inline-inset: var(--semantics-list-items-indicator-inline-inset);
		--_message-plain-indicator-corner-radius: var(--primitives-corner-radius-md);
		--_message-plain-indicator-background-color: var(--semantics-surfaces-tinted-background-color);
		--_message-plain-indicator-on-tinted-background-color: var(--semantics-surfaces-tinted-is-hovered-background-color);
		--_message-plain-indicator-continued-block-inset: var(--primitives-space-4);
		--_message-focus-ring-spacing: calc(var(--semantics-focus-ring-outline-offset) + var(--primitives-border-width-regular));
		--_message-focus-ring-z-index: 2;
		--_message-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_message-focus-ring-outline-offset: var(--semantics-focus-ring-outline-offset);
		--_message-focus-ring-box-shadow: var(--semantics-focus-ring-box-shadow);
		--_message-avatar-z-index: 1;
		--_message-content-font: var(--primitives-font-body-md-regular-snug);
		--_message-time-color: var(--semantics-content-secondary-color);
		--_message-plain-corner-metadata-padding-inline: var(--primitives-space-4);
		--_message-plain-corner-metadata-gap: var(--primitives-space-8);
		--_message-plain-corner-metadata-font: var(--primitives-font-body-xs-regular-tight);
		--_message-body-gap: var(--primitives-space-2);
		--_message-header-gap: var(--primitives-space-8);
		--_message-author-color: var(--semantics-content-color);
		--_message-author-font: var(--primitives-font-body-sm-semi-bold-tight);
		--_message-header-time-font: var(--primitives-font-body-sm-regular-tight);
		--_message-main-gap: var(--primitives-space-4);
		--_message-content-color: var(--semantics-content-color);
		--_message-bubble-background-color: var(--semantics-surfaces-tinted-background-color);
		--_message-bubble-corner-radius: var(--primitives-corner-radius-xl);
		--_message-bubble-max-width: var(--primitives-area-640);
		--_message-bubble-free-width: var(--primitives-space-48);
		--_message-bubble-padding-block: var(--primitives-space-6);
		--_message-bubble-padding-inline: var(--primitives-space-12);
		--_message-bubble-actions-free-width: max(20%, 2 * var(--semantics-controls-sm-min-size) + 2 * var(--_message-main-gap));
		--_message-bubble-metadata-room: 0px;
		--_message-text-folded-lines: 20;
		--_message-text-folded-fade-height: 3lh;
		--_message-expand-button-margin-block-start: var(--primitives-space-4);
		--_message-bubble-metadata-margin-inline-end: calc(-1 * var(--primitives-space-4));
		--_message-bubble-metadata-gap: var(--primitives-space-8);
		--_message-bubble-metadata-column-gap: var(--primitives-space-4);
		--_message-bubble-metadata-font: var(--primitives-font-body-xs-regular-tight);
		--_message-bubble-metadata-margin-block-start: calc(-1 * var(--primitives-space-2));
		--_message-bubble-metadata-margin-block-end: calc(-1 * var(--primitives-space-2));
		--_message-bubble-metadata-media-margin-block-start: var(--primitives-space-4);
		--_message-deleted-text-color: var(--semantics-content-secondary-color);
		--_message-editor-gap: var(--primitives-space-8);
		--_message-quote-margin-block-end: var(--primitives-space-4);
		--_message-plain-media-margin-block-start: var(--primitives-space-4);
		--_message-attachments-gap: var(--primitives-space-8);
		--_message-typing-indicator-gap: var(--primitives-space-3);
		--_message-typing-indicator-dot-size: var(--primitives-space-6);
		--_message-typing-indicator-dot-corner-radius: var(--primitives-corner-radius-full);
		--_message-typing-indicator-dot-color: var(--semantics-content-secondary-color);
		--_message-typing-indicator-dot-pulse-duration: 1.2s;
		--_message-typing-indicator-dot-pulse-easing: ease-in-out;
		--_message-typing-indicator-dot-pulse-delay: 0.2s;
		--_message-typing-indicator-dot-rest-opacity: var(--primitives-opacity-30);
		--_message-typing-indicator-dot-pulse-opacity: var(--primitives-opacity-100);
		--_message-typing-indicator-status-margin-inline-start: var(--primitives-space-8);
		--_message-typing-indicator-status-color: var(--semantics-content-secondary-color);
		--_message-typing-indicator-status-font: var(--primitives-font-body-sm-regular-tight);
		--_message-plain-corner-inset: var(--primitives-space-4);
		--_message-plain-corner-z-index: 1;
		--_message-plain-corner-fade-size: var(--primitives-space-20);
		--_message-plain-corner-surface-corner-radius: var(--primitives-space-12);
		--_message-plain-corner-surface-height: calc(var(--_message-plain-corner-inset) + var(--semantics-controls-sm-min-size));
		--_message-action-row-padding-block-start: var(--primitives-space-4);
		--_message-footer-padding-block-start: var(--primitives-space-2);
		--_message-reactions-gap: var(--primitives-space-4);
		--_message-reactions-overlap: var(--primitives-space-4);
		--_message-reactions-inset: var(--primitives-space-8);
		--_message-add-reaction-button-width: var(--primitives-space-44);
		--_message-error-gap: var(--primitives-space-8);
		--_message-error-bubble-padding-block-start: var(--primitives-space-4);
		--_message-error-content-gap: var(--primitives-space-4);
		--_message-error-actions-gap: var(--primitives-space-8);
		--_message-error-icon-size: var(--primitives-space-16);
		--_message-error-text-color: var(--semantics-content-critical-color);
		--_message-error-text-font: var(--primitives-font-body-sm-regular-tight);

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		contain: layout style;
	}

	:host([hidden]) {
		display: none;
	}

	:host([hidden]:state(lingering)) {
		display: block;
	}


	/* # Message */

	.message {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--_message-column-gap);
		-webkit-tap-highlight-color: transparent;
	}

	.message--bubble.is-on-tinted {
		--_message-bubble-background-color: var(--_message-bubble-on-tinted-background-color);
	}

	.message--bubble.is-outgoing {
		--_message-bubble-background-color: var(--_message-bubble-outgoing-background-color);
	}

	.message.has-avatar {
		grid-template-columns: var(--_message-avatar-size) minmax(0, 1fr);
	}

	/* ## Highlight */

	.message--plain:is(.has-actions, .has-corner):not(.is-busy) {
		position: relative;
	}

	.message--plain.has-actions:not(.is-busy)::before {
		content: '';
		display: none;
		position: absolute;
		inset-block: calc(-1 * var(--_message-plain-indicator-block-inset));
		inset-inline: calc(-1 * var(--_message-plain-indicator-inline-inset));
		z-index: -1;
		border-radius: var(--_message-plain-indicator-corner-radius);
		background-color: var(--_message-plain-indicator-background-color);
	}

	.message--plain.is-on-tinted {
		--_message-plain-indicator-background-color: var(--_message-plain-indicator-on-tinted-background-color);
	}

	.message--plain.has-actions.is-continued:not(.is-busy)::before {
		inset-block: calc(-1 * var(--_message-plain-indicator-continued-block-inset));
	}

	.message--plain.has-actions:is(.is-highlighted, .has-focus):not(.is-busy) {
		--context-background-color: var(--_message-plain-indicator-background-color);
	}

	.message--plain.has-actions:is(.is-highlighted, .has-focus):not(.is-busy)::before {
		display: block;
	}

	@media (any-hover: hover) {
		.message--plain.has-actions:not(.is-busy):hover {
			--context-background-color: var(--_message-plain-indicator-background-color);
		}

		.message--plain.has-actions:not(.is-busy):hover::before {
			display: block;
		}
	}


	/* # Pointed at */

	.message:focus {
		outline: none;
	}

	.message:is(.is-pointed, :focus-visible) {
		position: relative;
	}

	.message:is(.is-pointed, :focus-visible)::after {
		content: '';
		position: absolute;
		inset-block: calc(var(--_message-focus-ring-spacing) - var(--_message-plain-indicator-block-inset));
		inset-inline: calc(var(--_message-focus-ring-spacing) - var(--_message-plain-indicator-inline-inset));
		z-index: var(--_message-focus-ring-z-index);
		outline: var(--_message-focus-ring-outline);
		outline-offset: var(--_message-focus-ring-outline-offset);
		border-radius: var(--_message-plain-indicator-corner-radius);
		box-shadow: var(--_message-focus-ring-box-shadow);
		pointer-events: none;
	}

	.message--plain.is-continued:is(.is-pointed, :focus-visible)::after {
		inset-block: calc(var(--_message-focus-ring-spacing) - var(--_message-plain-indicator-continued-block-inset));
	}

	.message--bubble:is(.is-pointed, :focus-visible)::after {
		inset-block: 0;
	}


	/* # Avatar */

	.message__avatar {
		display: none;
		width: var(--_message-avatar-size);
		height: var(--_message-avatar-size);
	}

	.message.has-avatar .message__avatar {
		display: block;
	}

	.message--bubble.has-avatar .message__avatar {
		position: relative;
		z-index: var(--_message-avatar-z-index);
	}

	.message.is-continued .message__avatar {
		position: relative;
		visibility: hidden;
		height: 0;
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

	.message.is-continued .message__header,
	.message--bubble:is(.is-outgoing, .hides-author):not(:has(.message__author-tag)) .message__header {
		${visuallyHidden}
	}

	.message__author {
		min-width: 0;
		color: var(--_message-author-color);
		--context-content-color: var(--_message-author-color);
		font: var(--_message-author-font);
	}

	.message__author-button {
		display: flex;
	}

	.message--bubble.is-outgoing .message__author,
	.message.hides-author .message__author {
		${visuallyHidden}
	}

	.message__author-tag {
		display: inline-flex;
		align-self: center;
	}

	.message__author-tag-text {
		${visuallyHidden}
	}

	.message__header-time,
	.message__header-edited-label {
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-header-time-font);
	}

	.message--bubble :is(.message__header-time, .message__header-edited-label) {
		${visuallyHidden}
	}


	/* # Main */

	.message__main {
		display: flex;
		width: 100%;
		gap: var(--_message-main-gap);
		align-items: flex-start;
	}

	.message--bubble.is-outgoing .message__main {
		flex-direction: row-reverse;
	}


	/* # Content */

	.message__content {
		box-sizing: border-box;
		min-width: 0;
		color: var(--_message-content-color);
		--context-content-color: var(--_message-content-color);
		font: var(--_message-content-font);
		overflow-wrap: anywhere;
	}

	.message--plain .message__content {
		flex-grow: 1;
	}

	.message--plain.has-header:not(.is-continued):is(.has-quote, .has-attachments) .message__content {
		margin-block-start: var(--_message-plain-media-margin-block-start);
	}

	.message--bubble .message__content {
		--context-background-color: var(--_message-bubble-background-color);
		${surfaceContent}
		border-radius: var(--_message-bubble-corner-radius);
		background-color: var(--_message-bubble-background-color);
		max-width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-free-width));
		padding: var(--_message-bubble-padding-block) var(--_message-bubble-padding-inline);
	}

	.message--bubble.has-wide-actions .message__content {
		max-width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-actions-free-width));
	}

	.message--bubble.has-inline-metadata .message__content {
		min-width: calc(var(--_message-bubble-metadata-room) + 2 * var(--_message-bubble-padding-inline));
	}

	.message--bubble.has-avatar .message__content,
	.message--bubble.has-avatar .message__reactions {
		margin-inline-start: calc(-1 * var(--_message-bubble-padding-inline));
	}

	.message--bubble.is-editing .message__content {
		--context-background-color: inherit;
		margin-inline-start: 0;
		background-color: transparent;
		width: 100%;
		max-width: none;
		padding: 0;
	}

	.message--bubble:is(.has-quote, .has-attachments) .message__content {
		padding-block: var(--_message-bubble-padding-inline) var(--_message-bubble-padding-block);
	}

	.message--bubble:is(.has-quote, .has-attachments):not(.has-text) .message__content {
		padding-block-end: var(--_message-bubble-padding-inline);
	}

	.message--bubble.has-metadata:is(.has-quote, .has-attachments):not(.has-text, .is-busy, .is-editing) .message__content {
		padding-block-end: var(--_message-bubble-padding-block);
	}


	/* # Quote */

	.message__quote {
		display: none;
	}

	.message.has-quote .message__quote {
		display: block;
	}

	.message--plain .message__quote ::slotted(nldd-message-quote) {
		width: fit-content;
		max-width: 100%;
	}

	.message.has-quote:is(.has-attachments, .has-text) .message__quote {
		margin-block-end: var(--_message-quote-margin-block-end);
	}


	/* # Attachments */

	.message__attachments {
		display: none;
	}

	.message.has-attachments .message__attachments {
		display: flex;
		flex-wrap: wrap;
		gap: var(--_message-attachments-gap);
		align-items: flex-start;
	}

	.message.has-attachments.has-text .message__attachments {
		margin-block-end: var(--_message-attachments-gap);
	}


	/* # Folded text */

	.message.is-foldable .message__text-clip {
		max-height: calc(var(--_message-text-folded-lines) * 1lh);
		overflow: clip;
	}

	.message.is-folded .message__text-clip {
		mask-image: linear-gradient(to bottom, black calc(100% - var(--_message-text-folded-fade-height)), transparent);
	}

	.message__expand-button {
		margin-block-start: var(--_message-expand-button-margin-block-start);
	}


	/* # Deleted */

	.message.is-deleted .message__text {
		display: none;
	}

	.message__deleted-text {
		color: var(--_message-deleted-text-color);
		--context-content-color: var(--_message-deleted-text-color);
	}


	/* # Metadata in a bubble */

	.message--bubble.has-metadata .message__main {
		position: relative;
	}

	/* A probe: the message measures whether the metadata fits on the last line. */
	.message__bubble-width {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		visibility: hidden;
		pointer-events: none;
		width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-free-width));
		height: 0;
	}

	.message--bubble.has-wide-actions .message__bubble-width {
		width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-actions-free-width));
	}

	.message__bubble-metadata {
		display: none;
	}

	.message--bubble.has-metadata:not(.is-busy, .is-editing) .message__bubble-metadata {
		display: flex;
		margin-inline: auto var(--_message-bubble-metadata-margin-inline-end);
		width: fit-content;
		padding-inline-start: var(--_message-bubble-metadata-gap);
		column-gap: var(--_message-bubble-metadata-column-gap);
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-bubble-metadata-font);
		white-space: nowrap;
	}

	.message--bubble.has-text .message__bubble-metadata {
		margin-block: var(--_message-bubble-metadata-margin-block-start) var(--_message-bubble-metadata-margin-block-end);
	}

	.message--bubble:is(.has-quote, .has-attachments):not(.has-text) .message__bubble-metadata {
		margin-block: var(--_message-bubble-metadata-media-margin-block-start) var(--_message-bubble-metadata-margin-block-end);
	}

	/* Pulled up onto the last line, without making the bubble any lower. */
	.message--bubble.has-inline-metadata .message__bubble-metadata {
		margin-block: calc(-1lh - var(--_message-bubble-metadata-margin-block-end)) var(--_message-bubble-metadata-margin-block-end);
	}


	/* # Editor */

	.message.is-editing .message__text {
		display: none;
	}

	.message__editor {
		display: flex;
		flex-direction: column;
		gap: var(--_message-editor-gap);
	}

	.message__editor-actions {
		display: flex;
		gap: var(--_message-editor-gap);
	}


	/* # Typing indicator */

	/* Holds the hidden text, which would stand out of the message while the
	   list grows it in from nothing, and make the list scroll too soon. */
	.message__typing-indicator {
		display: block;
		position: relative;
		min-height: 1lh;
	}

	/* In the middle of the x-height, as the text beside them, which is smaller. */
	.message__typing-indicator-dots {
		display: inline-flex;
		gap: var(--_message-typing-indicator-gap);
		vertical-align: middle;
	}

	.message__typing-indicator-dot {
		border-radius: var(--_message-typing-indicator-dot-corner-radius);
		background-color: var(--_message-typing-indicator-dot-color);
		width: var(--_message-typing-indicator-dot-size);
		height: var(--_message-typing-indicator-dot-size);
	}

	@media (prefers-reduced-motion: no-preference) {
		.message__typing-indicator-dot {
			animation: message-typing-indicator var(--_message-typing-indicator-dot-pulse-duration) var(--_message-typing-indicator-dot-pulse-easing) infinite;
		}
	}

	.message__typing-indicator-dot:nth-child(2) {
		animation-delay: var(--_message-typing-indicator-dot-pulse-delay);
	}

	.message__typing-indicator-dot:nth-child(3) {
		animation-delay: calc(2 * var(--_message-typing-indicator-dot-pulse-delay));
	}

	.message__typing-indicator-text {
		${visuallyHidden}
	}

	.message__typing-indicator-status {
		--context-content-color: var(--_message-typing-indicator-status-color);

		margin-inline-start: var(--_message-typing-indicator-status-margin-inline-start);
		min-width: 0;
		color: var(--_message-typing-indicator-status-color);
		font: var(--_message-typing-indicator-status-font);
	}

	@keyframes message-typing-indicator {
		0%, 60%, 100% {
			opacity: var(--_message-typing-indicator-dot-rest-opacity);
		}

		30% {
			opacity: var(--_message-typing-indicator-dot-pulse-opacity);
		}
	}


	/* # Actions */

	.message__actions {
		display: none;
		flex-shrink: 0;
		gap: var(--_message-main-gap);
	}

	.message.has-actions:not(.is-busy) .message__actions,
	.message.has-action-row:not(.is-busy) .message__actions {
		display: flex;
	}

	.message__copy-status {
		${visuallyHidden}
	}

	.message--bubble.has-actions .message__actions {
		min-height: calc(1lh + 2 * var(--_message-bubble-padding-block));
		align-items: center;
		font: var(--_message-content-font);
	}

	.message__plain-corner {
		display: none;
	}

	.message--plain.has-corner:not(.is-busy) .message__plain-corner {
		display: flex;
		position: absolute;
		inset-block: calc(-1 * var(--_message-plain-indicator-block-inset));
		inset-inline-end: calc(-1 * var(--_message-plain-indicator-inline-inset));
		z-index: var(--_message-plain-corner-z-index);
		pointer-events: none;
		padding-inline: var(--_message-plain-corner-fade-size) var(--_message-plain-corner-inset);
		flex-direction: column;
		justify-content: center;
		align-items: flex-end;
	}

	/* The surface behind the actions. It clips at the edges of the indicator, so
	   that the corner does not have to: that would cut the focus ring of a button. */
	.message__plain-corner-surface {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: clip;
	}

	/* It ends where the actions do. With a spread as large as its blur, the
	   shadow starts at the full color, which is room enough around them. */
	.message__plain-corner-surface::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline: var(--_message-plain-corner-fade-size) 0;
		border-end-start-radius: var(--_message-plain-corner-surface-corner-radius);
		box-shadow: 0 0 calc(var(--_message-plain-corner-fade-size) / 2) calc(var(--_message-plain-corner-fade-size) / 2) var(--context-background-color);
		background-color: var(--context-background-color);
		height: var(--_message-plain-corner-surface-height);
	}

	.message--plain.has-corner.is-continued .message__plain-corner {
		inset-block: calc(-1 * var(--_message-plain-indicator-continued-block-inset));
	}

	/* At the top with its inset where it fits; centered where it does not,
	   as the auto margin takes no negative space. */
	.message__plain-corner-content {
		display: flex;
		margin-block-end: auto;
		pointer-events: auto;
		padding-block: var(--_message-plain-corner-inset);
		align-items: center;
		gap: var(--_message-main-gap);
	}

	.message__plain-corner-metadata {
		display: flex;
		padding-inline: var(--_message-plain-corner-metadata-padding-inline);
		gap: var(--_message-plain-corner-metadata-gap);
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-plain-corner-metadata-font);
		white-space: nowrap;
	}

	/* No pointer events either: the first tap shows them, and must not press one
	   that was not in view. Focus shows them only from the keyboard (has-focus). */
	.message.has-actions:not(:hover, .has-focus, .shows-actions) .message__actions,
	.message.has-corner:not(:hover, .has-focus, .shows-actions) .message__plain-corner,
	.message.has-corner:not(:hover, .has-focus, .shows-actions) .message__plain-corner-content {
		opacity: 0;
		pointer-events: none;
	}

	/* A finger leaves :hover behind where it tapped. */
	@media (any-hover: none) {
		.message.has-actions:hover:not(.has-focus, .shows-actions) .message__actions,
		.message.has-corner:hover:not(.has-focus, .shows-actions) .message__plain-corner,
		.message.has-corner:hover:not(.has-focus, .shows-actions) .message__plain-corner-content {
			opacity: 0;
			pointer-events: none;
		}
	}

	.message.has-action-row .message__actions {
		padding-block-start: var(--_message-action-row-padding-block-start);
	}

	.message--bubble.is-outgoing.has-action-row .message__actions {
		justify-content: flex-end;
	}

	.message--bubble.has-avatar.has-action-row .message__actions {
		margin-inline-start: calc(-1 * var(--_message-bubble-padding-inline));
	}

	.message__menu-items {
		display: none;
	}


	/* # Reactions */

	.message__reactions {
		display: flex;
		position: relative;
		width: 100%;
		padding-block-start: var(--_message-footer-padding-block-start);
		flex-wrap: wrap;
		gap: var(--_message-reactions-gap);
	}

	.message--bubble .message__reactions {
		margin-block-start: calc(-1 * var(--_message-reactions-overlap) - var(--_message-body-gap));
		padding-block-start: 0;
		padding-inline: var(--_message-reactions-inset);
	}

	.message--bubble.is-outgoing .message__reactions {
		justify-content: flex-end;
	}

	.message__add-reaction-button {
		display: grid;
		width: var(--_message-add-reaction-button-width);
	}


	/* # Error */

	.message__error {
		display: none;
	}

	.message.is-unsent .message__error {
		display: flex;
		max-width: 100%;
		flex-direction: column;
		gap: var(--_message-error-gap);
		align-items: flex-start;
	}

	.message.is-editing .message__error {
		display: none;
	}

	.message--bubble.is-unsent .message__error {
		padding-block-start: var(--_message-error-bubble-padding-block-start);
	}

	.message--bubble.has-avatar.is-unsent .message__error {
		margin-inline-start: calc(-1 * var(--_message-bubble-padding-inline));
	}

	.message--bubble.is-outgoing .message__error {
		align-items: flex-end;
	}

	.message__error-content {
		display: flex;
		max-width: 100%;
		gap: var(--_message-error-content-gap);
		align-items: center;
	}

	.message__error-actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--_message-error-actions-gap);
	}

	.message__error-icon {
		display: flex;
		width: var(--_message-error-icon-size);
		height: var(--_message-error-icon-size);
		flex-shrink: 0;
	}

	.message__error-text {
		color: var(--_message-error-text-color);
		--context-content-color: var(--_message-error-text-color);
		font: var(--_message-error-text-font);
	}

	.message__error-announcer {
		${visuallyHidden}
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

	.message.is-editing .message__footer {
		display: none;
	}

	.message--bubble.is-outgoing .message__footer {
		justify-items: end;
	}

	/* A container measures itself, so it has no width of its own to shrink to.
	   !important: any style of the app on a slotted element beats a ::slotted rule
	   without it. */
	::slotted(nldd-container[slot="footer"]) {
		justify-self: stretch !important;
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message--bubble .message__content {
			outline: 1px solid CanvasText;
			outline-offset: -1px;
		}

		.message__typing-indicator-dot {
			background-color: CanvasText;
		}
	}
`;
