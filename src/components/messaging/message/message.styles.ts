import { css } from 'lit';
import { inheritedTextReset, surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';

export const messageStyles = css`


	/* # Host */

	:host {
		--_message-group-gap: var(--primitives-space-12);
		--_message-continued-gap: var(--primitives-space-4);
		--_message-bubble-continued-gap: var(--primitives-space-2);
		--_message-column-gap: var(--primitives-space-8);
		--_message-plain-indicator-block-inset: var(--primitives-space-6);
		--_message-plain-indicator-continued-block-inset: var(--primitives-space-4);
		--_message-plain-indicator-inline-inset: var(--semantics-list-items-indicator-inline-inset);
		--_message-plain-indicator-corner-radius: var(--primitives-corner-radius-md);
		--_message-plain-indicator-background-color: var(--semantics-list-items-is-hovered-background-color);
		--_message-plain-indicator-actions-inset: var(--primitives-space-4);
		--_message-plain-actions-z-index: 1;
		--_message-plain-actions-fade-size: var(--primitives-space-16);
		--_message-plain-actions-fade-spread: var(--primitives-space-4);
		--_message-editor-gap: var(--primitives-space-8);
		--_message-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_message-focus-ring-outline-offset: var(--semantics-focus-ring-outline-offset);
		--_message-focus-ring-box-shadow: var(--semantics-focus-ring-box-shadow);
		--_message-avatar-size: var(--primitives-space-32);
		--_message-avatar-z-index: 1;
		--_message-gutter-time-font: var(--primitives-font-body-xs-regular-tight);
		--_message-body-gap: var(--primitives-space-2);
		--_message-header-gap: var(--primitives-space-8);
		--_message-author-font: var(--primitives-font-body-sm-semi-bold-tight);
		--_message-author-color: var(--semantics-content-color);
		--_message-time-font: var(--primitives-font-body-sm-regular-tight);
		--_message-time-color: var(--semantics-content-secondary-color);
		--_message-deleted-color: var(--semantics-content-secondary-color);
		--_message-main-gap: var(--primitives-space-4);
		--_message-content-font: var(--primitives-font-body-md-regular-snug);
		--_message-content-color: var(--semantics-content-color);
		--_message-bubble-max-width: var(--primitives-area-640);
		--_message-bubble-free-width: var(--primitives-space-48);
		--_message-bubble-actions-free-width: 20%;
		--_message-bubble-corner-radius: var(--primitives-corner-radius-xl);
		--_message-bubble-background-color: var(--context-message-bubble-background-color, var(--semantics-surfaces-tinted-background-color));
		--_message-bubble-outgoing-background-color: light-dark(var(--primitives-color-accent-75), var(--primitives-color-accent-150));
		--_message-bubble-padding-block: var(--primitives-space-6);
		--_message-bubble-padding-inline: var(--primitives-space-12);
		--_message-quote-margin-block-end: var(--primitives-space-8);
		--_message-bubble-quote-margin-block-end: var(--primitives-space-4);
		--_message-bubble-time-room: 0px;
		--_message-bubble-time-gap: var(--primitives-space-8);
		--_message-bubble-time-column-gap: var(--primitives-space-4);
		--_message-bubble-time-margin-block-start: calc(-1 * var(--primitives-space-2));
		--_message-bubble-time-margin-block-end: calc(-1 * var(--primitives-space-2));
		--_message-bubble-time-margin-inline-end: calc(-1 * var(--primitives-space-4));
		--_message-bubble-time-media-margin-block-start: var(--primitives-space-4);
		--_message-bubble-time-font: var(--primitives-font-body-xs-regular-tight);
		--_message-attachments-gap: var(--primitives-space-8);
		--_message-typing-indicator-dot-size: var(--primitives-space-6);
		--_message-typing-indicator-gap: var(--primitives-space-3);
		--_message-typing-indicator-dot-color: var(--semantics-content-secondary-color);
		--_message-action-row-padding-block-start: var(--primitives-space-4);
		--_message-reactions-overlap: var(--primitives-space-4);
		--_message-reactions-inset: var(--primitives-space-8);
		--_message-reactions-gap: var(--primitives-space-4);
		--_message-add-reaction-button-width: calc(var(--primitives-space-32) + var(--primitives-space-2));
		--_message-footer-padding-block-start: var(--primitives-space-2);
		--_message-error-bubble-padding-block-start: var(--primitives-space-4);
		--_message-error-gap: var(--primitives-space-8);
		--_message-error-content-gap: var(--primitives-space-4);
		--_message-error-actions-gap: var(--primitives-space-8);
		--_message-error-icon-size: var(--primitives-space-16);
		--_message-error-text-font: var(--primitives-font-body-sm-regular-tight);
		--_message-error-text-color: var(--semantics-content-critical-color);

		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}

	:host([hidden]:state(lingering)) {
		display: block;
	}

	/* Its ring lies over the hover surface of the message after it. */
	:host(:focus-within),
	:host(:state(pointed)) {
		position: relative;
		z-index: 1;
	}


	/* # Message */

	.message {
		display: grid;
		padding-block-start: var(--_message-group-gap);
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--_message-column-gap);
		-webkit-tap-highlight-color: transparent;
	}

	.message.is-continued {
		padding-block-start: var(--_message-continued-gap);
	}

	.message--bubble.is-continued {
		padding-block-start: var(--_message-bubble-continued-gap);
	}

	/* ## Highlight */

	/* A plain message has no surface, so one shows which message the buttons at
	   its end belong to. It runs past the text, as a row of nldd-list does. */
	.message--plain.has-actions:not(.is-busy) {
		position: relative;
		isolation: isolate;
	}

	.message--plain.has-actions:not(.is-busy)::before {
		content: '';
		display: none;
		position: absolute;
		inset-block: calc(var(--_message-group-gap) - var(--_message-plain-indicator-block-inset)) calc(-1 * var(--_message-plain-indicator-block-inset));
		inset-inline: calc(-1 * var(--_message-plain-indicator-inline-inset));
		z-index: -1;
		border-radius: var(--_message-plain-indicator-corner-radius);
		background-color: var(--_message-plain-indicator-background-color);
	}

	.message--plain.has-actions.is-continued:not(.is-busy)::before {
		inset-block: calc(var(--_message-continued-gap) - var(--_message-plain-indicator-continued-block-inset)) calc(-1 * var(--_message-plain-indicator-continued-block-inset));
	}

	.message--plain.has-actions.is-highlighted:not(.is-busy) {
		--context-background-color: var(--_message-plain-indicator-background-color);
	}

	.message--plain.has-actions.is-highlighted:not(.is-busy)::before {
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

	.message--bubble.is-outgoing {
		--_message-bubble-background-color: var(--_message-bubble-outgoing-background-color);
	}

	.message.has-avatar {
		grid-template-columns: var(--_message-avatar-size) minmax(0, 1fr);
	}


	/* # Pointed at */

	.message:focus {
		outline: none;
	}

	.message--bubble:is(.is-pointed, :focus-visible) .message__content {
		outline: var(--_message-focus-ring-outline);
		outline-offset: var(--_message-focus-ring-outline-offset);
		box-shadow: var(--_message-focus-ring-box-shadow);
	}

	.message--plain:is(.is-pointed, :focus-visible) {
		position: relative;
	}

	.message--plain:is(.is-pointed, :focus-visible)::after {
		content: '';
		position: absolute;
		inset-block: calc(var(--_message-group-gap) - var(--_message-plain-indicator-block-inset)) calc(-1 * var(--_message-plain-indicator-block-inset));
		inset-inline: calc(-1 * var(--_message-plain-indicator-inline-inset));
		outline: var(--_message-focus-ring-outline);
		outline-offset: var(--_message-focus-ring-outline-offset);
		border-radius: var(--_message-plain-indicator-corner-radius);
		box-shadow: var(--_message-focus-ring-box-shadow);
		pointer-events: none;
	}

	.message--plain.is-continued:is(.is-pointed, :focus-visible)::after {
		inset-block: calc(var(--_message-continued-gap) - var(--_message-plain-indicator-continued-block-inset)) calc(-1 * var(--_message-plain-indicator-continued-block-inset));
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

	/* The bubble tucks under it. */
	.message--bubble.has-avatar .message__avatar {
		position: relative;
		z-index: var(--_message-avatar-z-index);
	}

	.message.is-continued .message__avatar {
		position: relative;
		visibility: hidden;
		height: 0;
	}

	/* The header with the time is hidden in a run, so the time shows here with
	   the actions; a screen reader still hears it from the header. */
	.message__gutter-time {
		display: none;
	}

	.message--plain.is-continued .message__gutter-time {
		display: flex;
		position: absolute;
		inset-block-start: 0;
		inset-inline: 0;
		visibility: visible;
		opacity: 0;
		height: 1lh;
		justify-content: center;
		align-items: center;
		font: var(--_message-content-font);
	}

	.message--plain.is-continued:is(.has-focus, .shows-actions) .message__gutter-time {
		opacity: 1;
	}

	@media (any-hover: hover) {
		.message--plain.is-continued:hover .message__gutter-time {
			opacity: 1;
		}
	}

	.message__gutter-time-text {
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-gutter-time-font);
		white-space: nowrap;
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

	.message--bubble.is-outgoing .message__author,
	.message.hides-author .message__author {
		${visuallyHidden}
	}

	.message__tag {
		display: inline-flex;
		align-self: center;
	}

	.message__time,
	.message__edited {
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-time-font);
	}

	/* In the bubble instead; here they still name the message. */
	.message--bubble :is(.message__time, .message__edited) {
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

	.message--bubble .message__content {
		--context-background-color: var(--_message-bubble-background-color);
		${surfaceContent}
		max-width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-free-width));
		border-radius: var(--_message-bubble-corner-radius);
		background-color: var(--_message-bubble-background-color);
		padding: var(--_message-bubble-padding-block) var(--_message-bubble-padding-inline);
	}

	.message--bubble.has-wide-actions .message__content {
		max-width: min(var(--_message-bubble-max-width), 100% - var(--_message-bubble-actions-free-width));
	}

	/* Wide enough for the last line and the time beside it. */
	.message--bubble.has-inline-time .message__content {
		min-width: calc(var(--_message-bubble-time-room) + 2 * var(--_message-bubble-padding-inline));
	}


	/* ## Time in a bubble */

	/* As wide as a bubble can be, for the message to measure whether the time
	   fits on its last line. */
	.message--bubble.has-time .message__main {
		position: relative;
	}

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

	.message__bubble-time {
		display: none;
	}

	.message--bubble.has-time:not(.is-busy, .is-editing) .message__bubble-time {
		display: flex;
		margin-inline: auto var(--_message-bubble-time-margin-inline-end);
		width: fit-content;
		padding-inline-start: var(--_message-bubble-time-gap);
		column-gap: var(--_message-bubble-time-column-gap);
		color: var(--_message-time-color);
		--context-content-color: var(--_message-time-color);
		font: var(--_message-bubble-time-font);
		white-space: nowrap;
	}

	/* Under the text, close to it, and to the bottom of the bubble: the space
	   under its last line and under its own small line is enough. */
	.message--bubble.has-text .message__bubble-time {
		margin-block: var(--_message-bubble-time-margin-block-start) var(--_message-bubble-time-margin-block-end);
	}

	/* Under a quote or the tiles, at a distance from them, and as close to the
	   bottom of the bubble as under text. */
	.message--bubble:is(.has-quote, .has-attachments):not(.has-text) .message__bubble-time {
		margin-block: var(--_message-bubble-time-media-margin-block-start) var(--_message-bubble-time-margin-block-end);
	}

	/* On the last line where it fits, as near the bottom of the bubble as on a
	   line of its own, without making the bubble any lower. */
	.message--bubble.has-inline-time .message__bubble-time {
		margin-block: calc(-1lh - var(--_message-bubble-time-margin-block-end)) var(--_message-bubble-time-margin-block-end);
	}

	/* Its text lines up with the name, and the bubble runs under the avatar. */
	.message--bubble.has-avatar .message__content,
	.message--bubble.has-avatar .message__reactions {
		margin-inline-start: calc(-1 * var(--_message-bubble-padding-inline));
	}


	/* # Deleted */

	.message.is-deleted .message__text {
		display: none;
	}

	.message__deleted {
		color: var(--_message-deleted-color);
		--context-content-color: var(--_message-deleted-color);
	}


	/* # Editor */

	.message.is-editing .message__text {
		display: none;
	}

	/* The field is the surface now, at the width it can get. */
	.message--bubble.is-editing .message__content {
		--context-background-color: inherit;
		margin-inline-start: 0;
		background-color: transparent;
		width: 100%;
		max-width: none;
		padding: 0;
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


	/* # Attachments */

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

	.message--bubble.has-quote:is(.has-attachments, .has-text) .message__quote {
		margin-block-end: var(--_message-bubble-quote-margin-block-end);
	}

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

	/* Evenly round a quote or the tiles: without text there is no line to make room for. */
	.message--bubble:is(.has-quote, .has-attachments) .message__content {
		padding-block: var(--_message-bubble-padding-inline) var(--_message-bubble-padding-block);
	}

	.message--bubble:is(.has-quote, .has-attachments):not(.has-text) .message__content {
		padding-block-end: var(--_message-bubble-padding-inline);
	}

	/* Under them the time ends the bubble, as under a line of text. */
	.message--bubble.has-time:is(.has-quote, .has-attachments):not(.has-text, .is-busy, .is-editing) .message__content {
		padding-block-end: var(--_message-bubble-padding-block);
	}


	/* # Typing indicator */

	.message__typing-indicator {
		display: flex;
		min-height: 1lh;
		gap: var(--_message-typing-indicator-gap);
		align-items: center;
	}

	.message__typing-indicator-dot {
		width: var(--_message-typing-indicator-dot-size);
		height: var(--_message-typing-indicator-dot-size);
		border-radius: var(--primitives-corner-radius-full);
		background-color: var(--_message-typing-indicator-dot-color);
		animation: message-typing-indicator 1.2s ease-in-out infinite;
	}

	.message__typing-indicator-dot:nth-child(2) {
		animation-delay: 0.2s;
	}

	.message__typing-indicator-dot:nth-child(3) {
		animation-delay: 0.4s;
	}

	@media (prefers-reduced-motion: reduce) {
		.message__typing-indicator-dot {
			animation: none;
		}
	}

	.message__typing-indicator-text {
		${visuallyHidden}
	}

	@keyframes message-typing-indicator {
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
		gap: var(--_message-main-gap);
	}

	.message.has-actions:not(.is-busy) .message__actions,
	.message.has-action-row:not(.is-busy) .message__actions {
		display: flex;
	}

	.message__copy-status {
		${visuallyHidden}
	}

	/* As high as a bubble of one line, so they stand on the first line of any. */
	.message--bubble.has-actions .message__actions {
		min-height: calc(1lh + 2 * var(--_message-bubble-padding-block));
		align-items: center;
		font: var(--_message-content-font);
	}

	/* In the corner of the surface behind the message, on the first line of a
	   continued one. Over the text, not beside it: the text keeps its width,
	   and the buttons are there only while you act on the message. */
	.message--plain.has-actions .message__actions {
		position: absolute;
		inset-block-start: calc(var(--_message-group-gap) - var(--_message-plain-indicator-block-inset) + var(--_message-plain-indicator-actions-inset));
		inset-inline-end: calc(var(--_message-plain-indicator-actions-inset) - var(--_message-plain-indicator-inline-inset));
		z-index: var(--_message-plain-actions-z-index);
	}

	.message--plain.has-actions.is-continued .message__actions {
		inset-block-start: calc(var(--_message-continued-gap) - var(--_message-plain-indicator-continued-block-inset));
	}

	/* The surface lies behind the buttons and fades out around them, so a line
	   runs out under the row instead of into it. Cut off at the edges of the
	   surface, so it does not spill over the message above. */
	.message--plain.has-actions .message__actions::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		box-shadow: 0 0 var(--_message-plain-actions-fade-size) var(--_message-plain-actions-fade-spread) var(--context-background-color);
		background-color: var(--context-background-color);
		pointer-events: none;
		clip-path: inset(calc(-1 * var(--_message-plain-indicator-actions-inset)) calc(-1 * var(--_message-plain-indicator-actions-inset)) calc(-2 * var(--_message-plain-actions-fade-size)) calc(-2 * var(--_message-plain-actions-fade-size)));
	}

	.message--plain.has-actions .message__actions:dir(rtl)::before {
		clip-path: inset(calc(-1 * var(--_message-plain-indicator-actions-inset)) calc(-2 * var(--_message-plain-actions-fade-size)) calc(-2 * var(--_message-plain-actions-fade-size)) calc(-1 * var(--_message-plain-indicator-actions-inset)));
	}

	/* No pointer events either: the first tap shows them, and must not press one
	   that was not in view. Focus shows them only from the keyboard (has-focus). */
	.message.has-actions:not(:hover, .has-focus, .shows-actions) .message__actions {
		opacity: 0;
		pointer-events: none;
	}

	/* A finger leaves :hover behind where it tapped. */
	@media (any-hover: none) {
		.message.has-actions:hover:not(.has-focus, .shows-actions) .message__actions {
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

	/* Lined up with the bubble, which runs under the avatar. */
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


	/* # Footer */

	.message__error {
		display: none;
	}

	.message.is-invalid .message__error {
		display: flex;
		max-width: 100%;
		flex-direction: column;
		gap: var(--_message-error-gap);
		align-items: flex-start;
	}

	.message.is-editing .message__error {
		display: none;
	}

	.message--bubble.is-invalid .message__error {
		padding-block-start: var(--_message-error-bubble-padding-block-start);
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
		--context-content-color: var(--_message-error-text-color);
		color: var(--_message-error-text-color);
		font: var(--_message-error-text-font);
	}

	.message__error-announcer {
		${visuallyHidden}
	}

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
	   !important: any style of the app on a slotted element beats a ::slotted rule without it. */
	::slotted(nldd-container[slot="footer"]) {
		justify-self: stretch !important;
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message--bubble .message__content {
			border: 1px solid CanvasText;
		}

		.message__typing-indicator-dot {
			background-color: CanvasText;
		}
	}
`;
