import { css, unsafeCSS } from 'lit';
import { inheritedTextReset, slottedText } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { scrollFadeMask } from '../../../utilities/scroll-fade-mask.js';
import { MAX_ROWS } from '../../../utilities/embedded-editor.js';

export const messageComposerStyles = css`


	/* # Host */

	:host {
		--_message-composer-background-color: var(--semantics-input-fields-background-color);
		--_message-composer-border: var(--semantics-input-fields-border);
		--_message-composer-corner-radius: var(--semantics-controls-md-corner-radius);
		--_message-composer-is-invalid-border-color: var(--semantics-input-fields-is-invalid-border-color);
		--_message-composer-is-disabled-opacity: var(--primitives-opacity-disabled);
		--_message-composer-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_message-composer-focus-ring-outline-offset: var(--semantics-focus-ring-outline-offset);
		--_message-composer-focus-ring-box-shadow: var(--semantics-focus-ring-box-shadow);
		--_message-composer-min-height: var(--semantics-controls-md-min-size);
		--_message-composer-border-width: var(--semantics-input-fields-border-width);
		--_message-composer-inset: calc((var(--_message-composer-min-height) - var(--semantics-controls-sm-min-size)) / 2 - var(--_message-composer-border-width));
		--_message-composer-attachments-scroll-padding: var(--primitives-space-24);
		--_message-composer-text-font: var(--semantics-input-fields-md-text-font);
		--_message-composer-inline-padding: calc(var(--semantics-controls-md-inline-padding) - var(--_message-composer-border-width));
		--_message-composer-enough-text-width: 20rem;
		--_message-composer-text-controls-gap: var(--primitives-space-8);
		--_message-composer-controls-gap: var(--primitives-space-4);
		--_message-composer-nested-control-corner-radius: calc(var(--_message-composer-corner-radius) - var(--_message-composer-inset) - var(--_message-composer-border-width));
		--_message-composer-button-focus-z-index: 1;
		--_message-composer-primary-button-width: var(--primitives-space-48);
		--_message-composer-primary-button-transition-duration: var(--primitives-transition-duration-fast);
		--_message-composer-primary-button-transition-easing: var(--primitives-transition-easing-default);
		--_message-composer-text-padding-block: calc((var(--_message-composer-min-height) - var(--_message-composer-border-width) * 2 - 1lh) / 2);
		--_message-composer-text-max-height: var(--context-messenger-text-max-height, 40cqh);
		--_message-composer-max-lines: ${unsafeCSS(MAX_ROWS)};
		--_message-composer-input-scroll-padding: var(--primitives-space-24);
		--_message-composer-input-color: var(--semantics-content-color);
		--_message-composer-caret-color: var(--semantics-input-fields-caret-color);
		--_message-composer-input-placeholder-color: var(--semantics-input-fields-placeholder-color);
		--_message-composer-drop-area-background-color: color-mix(in oklab, var(--semantics-drop-targets-is-over-background-color) calc(var(--primitives-opacity-90) * 100%), transparent);
		--_message-composer-drop-area-z-index: 2;
		--_message-composer-drop-area-border-width: var(--semantics-drop-targets-border-width);
		--_message-composer-drop-area-border-color: var(--semantics-drop-targets-is-over-border-color);
		--_message-composer-drop-area-gap: var(--primitives-space-8);
		--_message-composer-drop-area-content-color: var(--semantics-content-color);
		--_message-composer-drop-icon-size: var(--primitives-space-24);
		--_message-composer-footer-padding-block-start: var(--primitives-space-4);
		--_message-composer-footer-gap: var(--primitives-space-2);
		--_message-composer-footer-font: var(--primitives-font-body-sm-regular-tight);
		--_message-composer-error-text-color: var(--semantics-content-critical-color);
		--_message-composer-counter-color: var(--semantics-content-secondary-color);
		--_message-composer-help-text-color: var(--semantics-content-secondary-color);
		--_message-composer-counter-is-over-color: var(--semantics-content-critical-color);

		${inheritedTextReset}
		box-sizing: border-box;
		display: block;
		width: 100%;
		isolation: isolate;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.message-composer {
		--context-background-color: var(--_message-composer-background-color);
		${surfaceContent}
		box-sizing: border-box;
		display: block;
		position: relative;
		border: var(--_message-composer-border);
		border-radius: var(--_message-composer-corner-radius);
		background-color: var(--_message-composer-background-color);
	}

	.message-composer.is-invalid {
		border-color: var(--_message-composer-is-invalid-border-color);
	}

	:host([disabled]) .message-composer {
		opacity: var(--_message-composer-is-disabled-opacity);
		pointer-events: none;
	}

	.message-composer:has(.message-composer__input:focus-visible),
	.message-composer.has-editor.is-text-focused {
		outline: var(--_message-composer-focus-ring-outline);
		outline-offset: var(--_message-composer-focus-ring-outline-offset);
		box-shadow: var(--_message-composer-focus-ring-box-shadow);
	}


	/* # Elements */

	.message-composer__top {
		padding: var(--_message-composer-inset) var(--_message-composer-inset) 0;
	}

	.message-composer__top[hidden] {
		display: none;
	}

	.message-composer__attachments {
		box-sizing: border-box;
		display: flex;
		width: 100%;
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		padding: var(--_message-composer-inset);
		gap: var(--_message-composer-inset);
		scroll-padding-inline: var(--_message-composer-attachments-scroll-padding);
		scrollbar-width: thin;
	}

	.message-composer__attachments[hidden] {
		display: none;
	}

	/* !important: any style of the app on a slotted element beats a ::slotted rule without it. */
	.message-composer__attachments slot::slotted(*) {
		flex-shrink: 0 !important;
	}

	${scrollFadeMask('.message-composer__attachments', { axis: 'inline' })}

	.message-composer__main {
		display: grid;
		position: relative;
		grid-template-areas:
			"toolbar toolbar toolbar"
			"start input end";
		grid-template-columns: auto minmax(0, 1fr) auto;
		/* Safari keeps the height of an auto row when a wider text area needs fewer lines. */
		grid-auto-rows: max-content;
		align-items: end;
	}

	.message-composer.is-stacked .message-composer__main {
		grid-template-areas:
			"toolbar toolbar toolbar"
			"input input input"
			"start . end";
	}

	.message-composer__total-room-measure {
		position: absolute;
		inset-inline: 0;
		visibility: hidden;
		height: 0;
		overflow: hidden;
		font: var(--_message-composer-text-font);
		white-space: pre;
	}

	.message-composer__enough-room-measure {
		display: inline-block;
		width: var(--_message-composer-enough-text-width);
		padding-inline: var(--_message-composer-inline-padding) var(--_message-composer-text-controls-gap);
	}

	.message-composer__single-line-text-measure {
		display: inline-block;
		padding-inline: var(--_message-composer-inline-padding) var(--_message-composer-text-controls-gap);
	}

	.message-composer__beside-controls-text-measure {
		box-sizing: border-box;
		display: block;
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		padding-block: var(--_message-composer-text-padding-block);
		padding-inline: var(--_message-composer-inline-padding) var(--_message-composer-text-controls-gap);
		white-space: pre-wrap;
		overflow-wrap: break-word;
	}

	.message-composer__start,
	.message-composer__end {
		display: flex;
		padding: var(--_message-composer-inset);
		gap: var(--_message-composer-controls-gap);
		align-items: center;
	}

	.message-composer__start {
		padding-inline-end: 0;
		grid-area: start;
	}

	.message-composer__start[hidden] {
		display: none;
	}

	.message-composer__end {
		padding-inline-start: 0;
		grid-area: end;
	}

	.message-composer.is-empty:not(.has-end) .message-composer__end {
		display: none;
	}

	.message-composer.is-stacked .message-composer__end {
		box-sizing: border-box;
		min-height: calc(var(--_message-composer-min-height) - var(--_message-composer-border-width) * 2);
	}

	.message-composer__start slot::slotted(*),
	.message-composer__end slot::slotted(*),
	.message-composer__attach-button,
	.message-composer__attach-button slot::slotted(*),
	.message-composer__primary-button {
		--context-control-corner-radius: var(--_message-composer-nested-control-corner-radius);
	}

	.message-composer__start:focus-within,
	.message-composer__end:focus-within {
		position: relative;
		z-index: var(--_message-composer-button-focus-z-index);
	}

	.message-composer__attach-button {
		display: flex;
	}

	.message-composer__primary-button {
		display: flex;
		width: var(--_message-composer-primary-button-width);
		transition: opacity var(--_message-composer-primary-button-transition-duration) var(--_message-composer-primary-button-transition-easing), display var(--_message-composer-primary-button-transition-duration);
		transition-behavior: allow-discrete;
	}

	.message-composer__primary-button.has-stop-button {
		width: auto;
	}

	.message-composer.is-empty .message-composer__primary-button {
		display: none;
	}

	@starting-style {
		.message-composer__primary-button {
			opacity: 0;
		}
	}

	.message-composer__input-area {
		box-sizing: border-box;
		min-height: calc(var(--_message-composer-min-height) - var(--_message-composer-border-width) * 2);
		grid-area: input;
		font: var(--_message-composer-text-font);
	}

	.message-composer.has-editor .message-composer__input-area {
		--context-inset-top: 0px;
		--context-rich-text-editor-padding-inline: var(--_message-composer-inset);
		--context-rich-text-editor-padding-block: var(--_message-composer-text-padding-block);
		--context-rich-text-editor-max-height: var(--_message-composer-text-max-height);
		padding-inline: calc(var(--_message-composer-inline-padding) - var(--_message-composer-inset));
	}

	.message-composer.has-editor:not(.is-stacked, .is-empty) .message-composer__input-area,
	.message-composer.has-editor.has-end:not(.is-stacked) .message-composer__input-area,
	.message-composer.has-editor .message-composer__input-area.is-measured-beside {
		padding-inline-end: calc(var(--_message-composer-text-controls-gap) - var(--_message-composer-inset));
	}

	.message-composer.has-editor:not(.is-stacked) .message-composer__main:has(.message-composer__start:not([hidden])) .message-composer__input-area,
	.message-composer.has-editor .message-composer__main:has(.message-composer__start:not([hidden])) .message-composer__input-area.is-measured-beside {
		padding-inline-start: 0;
	}

	.message-composer__input {
		box-sizing: border-box;
		display: block;
		margin: 0;
		outline: none;
		border: none;
		background: transparent;
		width: 100%;
		min-height: calc(var(--_message-composer-min-height) - var(--_message-composer-border-width) * 2);
		max-height: min(calc(var(--_message-composer-min-height) - var(--_message-composer-border-width) * 2 + (var(--_message-composer-max-lines) - 1) * 1lh), var(--_message-composer-text-max-height));
		field-sizing: content;
		padding-block: var(--_message-composer-text-padding-block);
		padding-inline: var(--_message-composer-inline-padding);
		scroll-padding-block: var(--_message-composer-input-scroll-padding);
		--context-content-color: var(--_message-composer-input-color);
		color: var(--_message-composer-input-color);
		caret-color: var(--_message-composer-caret-color);
		font: var(--_message-composer-text-font);
		/* For the placeholder: Chromium reads it here, and not on ::placeholder. */
		text-overflow: ellipsis;
		appearance: none;
		resize: none;
	}

	${scrollFadeMask('.message-composer__input')}

	/* An empty field is one line, however long the placeholder is. Not on the
	   field itself: WebKit pastes text into a field that does not wrap with the
	   line breaks and spaces of its own. */
	.message-composer__input::placeholder {
		overflow: hidden;
		--context-content-color: var(--_message-composer-input-placeholder-color);
		color: var(--_message-composer-input-placeholder-color);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.message-composer:not(.is-stacked, .is-empty) .message-composer__input,
	.message-composer.has-end:not(.is-stacked) .message-composer__input {
		padding-inline-end: var(--_message-composer-text-controls-gap);
	}

	.message-composer__main:has(.message-composer__start:not([hidden])) :is(.message-composer__enough-room-measure, .message-composer__single-line-text-measure, .message-composer__beside-controls-text-measure),
	.message-composer:not(.is-stacked) .message-composer__main:has(.message-composer__start:not([hidden])) .message-composer__input {
		padding-inline-start: var(--_message-composer-inset);
	}

	.message-composer__formatting-toolbar {
		padding: var(--_message-composer-inset);
		grid-area: toolbar;
	}

	.message-composer__formatting-toolbar[hidden] {
		display: none;
	}


	/* # Drop area */

	.message-composer__drop-area {
		--context-background-color: var(--_message-composer-drop-area-background-color);
		${surfaceContent}
		box-sizing: border-box;
		display: flex;
		position: absolute;
		inset: 0;
		z-index: var(--_message-composer-drop-area-z-index);
		border: var(--_message-composer-drop-area-border-width) solid var(--_message-composer-drop-area-border-color);
		background-color: var(--_message-composer-drop-area-background-color);
		pointer-events: none;
		gap: var(--_message-composer-drop-area-gap);
		align-items: center;
		justify-content: center;
		--context-content-color: var(--_message-composer-drop-area-content-color);
		color: var(--_message-composer-drop-area-content-color);
		font: var(--_message-composer-text-font);
	}

	.message-composer__drop-icon {
		display: flex;
		width: var(--_message-composer-drop-icon-size);
		height: var(--_message-composer-drop-icon-size);
		flex-shrink: 0;
	}


	/* # Footer */

	.message-composer__footer {
		display: flex;
		padding-block-start: var(--_message-composer-footer-padding-block-start);
		flex-direction: column;
		gap: var(--_message-composer-footer-gap);
		align-items: flex-start;
		font: var(--_message-composer-footer-font);
	}

	.message-composer__footer[hidden] {
		display: none;
	}

	.message-composer__error-text {
		--context-content-color: var(--_message-composer-error-text-color);
		color: var(--_message-composer-error-text-color);
	}

	.message-composer__counter {
		--context-content-color: var(--_message-composer-counter-color);
		color: var(--_message-composer-counter-color);
		font-variant-numeric: tabular-nums;
	}

	.message-composer__help-text {
		--context-content-color: var(--_message-composer-help-text-color);
		color: var(--_message-composer-help-text-color);
		text-wrap: pretty;
	}

	.message-composer__help-text[hidden] {
		display: none;
	}

	/* An nldd-text in the slot takes the look of the line. */
	${slottedText('nldd-text[slot="help-text"]')}

	.message-composer__counter.is-over {
		--context-content-color: var(--_message-composer-counter-is-over-color);
		color: var(--_message-composer-counter-is-over-color);
	}


	/* # Announcer */

	.message-composer__announcer,
	.message-composer__maximum {
		${visuallyHidden}
	}


	/* # Accessibility */

	@media (forced-colors: active) {
		.message-composer {
			border-color: CanvasText;
		}

		.message-composer.is-invalid {
			border-style: dashed;
		}

		.message-composer__drop-area {
			border-color: Highlight;
			background-color: Canvas;
		}
	}
`;
