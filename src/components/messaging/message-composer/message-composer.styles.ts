import { css } from 'lit';
import { inheritedTextReset, surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';
import { scrollFade } from '../../../assets/styles/scroll-fade.js';

export const messageComposerStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_message-composer-background-color: var(--semantics-input-fields-background-color);
		--_message-composer-corner-radius: var(--semantics-controls-md-corner-radius);
		--_message-composer-min-height: var(--semantics-controls-md-min-size);
		--_message-composer-inset: calc((var(--_message-composer-min-height) - var(--semantics-controls-sm-min-size)) / 2 - var(--semantics-input-fields-border-width));
		--_message-composer-attachments-scroll-padding: var(--primitives-space-24);
		--_message-composer-nested-control-corner-radius: calc(var(--_message-composer-corner-radius) - var(--_message-composer-inset) - var(--semantics-input-fields-border-width));
		--_message-composer-button-focus-z-index: 1;
		--_message-composer-text-controls-gap: var(--primitives-space-8);
		--_message-composer-inline-padding: calc(var(--semantics-controls-md-inline-padding) - var(--semantics-input-fields-border-width));
		--_message-composer-text-padding-block: calc((var(--_message-composer-min-height) - var(--semantics-input-fields-border-width) * 2 - 1lh) / 2);
		--_message-composer-text-font: var(--semantics-input-fields-md-text-font);
		--_message-composer-max-lines: 10;
		--_message-composer-text-max-height: var(--context-messenger-text-max-height, 40cqh);
		--_message-composer-caret-color: var(--semantics-input-fields-caret-color);
		--_message-composer-drop-area-z-index: 2;
		--_message-composer-drop-area-border-width: var(--semantics-drop-targets-border-width);
		--_message-composer-drop-area-border-color: var(--semantics-drop-targets-is-over-border-color);
		--_message-composer-drop-area-background-color: color-mix(in oklab, var(--semantics-drop-targets-is-over-background-color) calc(var(--primitives-opacity-90) * 100%), transparent);
		--_message-composer-drop-area-gap: var(--primitives-space-8);
		--_message-composer-drop-area-content-color: var(--semantics-content-color);
		--_message-composer-drop-icon-size: var(--primitives-space-24);
		--_message-composer-is-invalid-border-color: var(--semantics-input-fields-is-invalid-border-color);
		--_message-composer-validation-padding-block-start: var(--primitives-space-4);
		--_message-composer-validation-gap: var(--primitives-space-4);
		--_message-composer-validation-font: var(--primitives-font-body-sm-regular-tight);
		--_message-composer-validation-line-gap: var(--primitives-space-4);
		--_message-composer-validation-icon-size: var(--primitives-space-16);
		--_message-composer-error-text-color: var(--semantics-content-critical-color);
		--_message-composer-counter-color: var(--semantics-content-secondary-color);
		--_message-composer-counter-is-over-color: var(--semantics-content-critical-color);

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		width: 100%;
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
		border: var(--semantics-input-fields-border);
		border-radius: var(--_message-composer-corner-radius);
		background-color: var(--_message-composer-background-color);
	}

	.message-composer.is-invalid {
		border-color: var(--_message-composer-is-invalid-border-color);
	}

	:host([disabled]) .message-composer {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}

	.message-composer:has(.message-composer__input:focus-visible),
	.message-composer.has-editor.is-text-focused {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}


	/* # Elements */

	.message-composer__top {
		padding: var(--_message-composer-inset) var(--_message-composer-inset) 0;
	}

	.message-composer__top[hidden] {
		display: none;
	}

	/* As high as its tiles plus the padding, which the ring of a tile needs: the
	   scroller cuts off what is outside it. */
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

	${scrollFade('.message-composer__attachments', { axis: 'inline' })}

	.message-composer__main {
		display: grid;
		position: relative;
		grid-template-areas: "start input end";
		grid-template-columns: auto minmax(0, 1fr) auto;
		/* Safari keeps the height of an auto row when a wider text area needs fewer lines. */
		grid-auto-rows: max-content;
		align-items: end;
	}

	.message-composer.is-stacked .message-composer__main {
		grid-template-areas:
			"input input input"
			"start . end";
	}

	/* The text on one line, with the padding it has between the controls, to see
	   whether it fits there. */
	.message-composer__single-line-total-room-measure {
		position: absolute;
		inset-inline: 0;
		visibility: hidden;
		height: 0;
		overflow: hidden;
		font: var(--_message-composer-text-font);
		white-space: pre;
	}

	.message-composer__single-line-text-measure {
		display: inline-block;
		padding-inline: var(--_message-composer-inline-padding) var(--_message-composer-text-controls-gap);
	}

	.message-composer__start,
	.message-composer__end {
		display: flex;
		padding: var(--_message-composer-inset);
		gap: var(--primitives-space-4);
		align-items: center;
	}

	.message-composer__start {
		grid-area: start;
		padding-inline-end: 0;
	}

	.message-composer__start[hidden] {
		display: none;
	}

	.message-composer__end {
		grid-area: end;
		padding-inline-start: 0;
	}

	.message-composer.is-empty:not(.has-end, .has-editor) .message-composer__end {
		display: none;
	}

	.message-composer.is-stacked .message-composer__end {
		box-sizing: border-box;
		min-height: calc(var(--_message-composer-min-height) - var(--semantics-input-fields-border-width) * 2);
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
		transition: opacity var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default), display var(--primitives-transition-duration-fast);
		transition-behavior: allow-discrete;
	}

	.message-composer.is-empty .message-composer__primary-button {
		display: none;
	}

	@starting-style {
		.message-composer__primary-button {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.message-composer__primary-button {
			transition: none;
		}
	}

	.message-composer__input-area {
		grid-area: input;
		min-height: calc(var(--_message-composer-min-height) - var(--semantics-input-fields-border-width) * 2);
		font: var(--_message-composer-text-font);
	}

	.message-composer.has-editor .message-composer__input-area {
		--context-inset-top: 0px;
		--context-rich-text-editor-inline-padding: calc(var(--_message-composer-inline-padding) - var(--_message-composer-inset));
		--context-rich-text-editor-stuck-gap: 0px;
		--context-rich-text-editor-toolbar-gap: var(--_message-composer-inset);
		--context-rich-text-editor-toolbar-text-gap: 0px;
		--context-rich-text-editor-padding-block: var(--_message-composer-text-padding-block);
		--context-rich-text-editor-max-height: var(--_message-composer-text-max-height);
		padding: 0 var(--_message-composer-inset);
	}

	.message-composer.has-toolbar .message-composer__input-area {
		padding-block-start: var(--_message-composer-inset);
	}

	.message-composer__input {
		box-sizing: border-box;
		display: block;
		margin: 0;
		outline: none;
		border: none;
		background: transparent;
		width: 100%;
		min-height: calc(var(--_message-composer-min-height) - var(--semantics-input-fields-border-width) * 2);
		max-height: min(calc(var(--_message-composer-max-lines) * 1lh + var(--_message-composer-min-height)), var(--_message-composer-text-max-height));
		padding-block: var(--_message-composer-text-padding-block);
		padding-inline: var(--_message-composer-inline-padding);
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		caret-color: var(--_message-composer-caret-color);
		font: var(--_message-composer-text-font);
		appearance: none;
		resize: none;
		field-sizing: content;
	}

	${scrollFade('.message-composer__input')}

	.message-composer__input::placeholder {
		--context-content-color: var(--semantics-input-fields-placeholder-color);
		color: var(--semantics-input-fields-placeholder-color);
	}

	.message-composer:not(.is-stacked, .is-empty) .message-composer__input,
	.message-composer.has-end:not(.is-stacked) .message-composer__input {
		padding-inline-end: var(--_message-composer-text-controls-gap);
	}

	.message-composer__main:has(.message-composer__start:not([hidden])) .message-composer__single-line-text-measure,
	.message-composer:not(.is-stacked) .message-composer__main:has(.message-composer__start:not([hidden])) .message-composer__input {
		padding-inline-start: var(--_message-composer-inset);
	}


	/* # Drop area */

	/* Covers what it is positioned in: the messenger around the composer, or else
	   the composer. The drag goes through it. */
	.message-composer__drop-area {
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
		color: var(--_message-composer-drop-area-content-color);
		--context-content-color: var(--_message-composer-drop-area-content-color);
		font: var(--_message-composer-text-font);
	}

	.message-composer__drop-icon {
		display: flex;
		width: var(--_message-composer-drop-icon-size);
		height: var(--_message-composer-drop-icon-size);
		flex-shrink: 0;
	}


	/* # Validation */

	.message-composer__validation {
		display: flex;
		padding-block-start: var(--_message-composer-validation-padding-block-start);
		flex-direction: column;
		gap: var(--_message-composer-validation-gap);
		align-items: flex-start;
		font: var(--_message-composer-validation-font);
	}

	.message-composer__validation[hidden] {
		display: none;
	}

	.message-composer__error,
	.message-composer__counter {
		display: flex;
		max-width: 100%;
		gap: var(--_message-composer-validation-line-gap);
		align-items: center;
	}

	.message-composer__validation-icon {
		display: flex;
		width: var(--_message-composer-validation-icon-size);
		height: var(--_message-composer-validation-icon-size);
		flex-shrink: 0;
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
