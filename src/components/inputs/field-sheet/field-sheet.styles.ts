import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { overlayScrollFade } from '../../../utilities/overlay-scroll-fade.js';

export const fieldSheetStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_field-sheet-background-color: var(--semantics-surfaces-base-background-color);
		--_field-sheet-covered-height: 0px;
		--_field-sheet-header-height: 0px;
		--_field-sheet-header-z-index: 2;
		--_field-sheet-padding: var(--primitives-space-16);
		--_field-sheet-fade-size: var(--primitives-space-24);
		--_field-sheet-end-fade-z-index: 1;

		${inheritedTextReset}
		/* The dialog is position:fixed: the element takes no place in the field. */
		display: contents;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Keyframes */

	@keyframes field-sheet-slide-in {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}

	@keyframes field-sheet-slide-out {
		from { transform: translateY(0); }
		to { transform: translateY(100%); }
	}


	/* # Block */

	/* The dialog itself scrolls, so the scrollbar is at the edge of the sheet. */
	.field-sheet {
		--context-scroll-mode: nested;
		--context-inset-top: 0px;
		--context-inset-bottom: 0px;
		--context-background-color: var(--_field-sheet-background-color);
		${surfaceContent}
		box-sizing: border-box;
		display: flex;
		position: fixed;
		inset: auto 0 0 0;
		margin: 0;
		outline: none;
		border: none;
		border-radius: var(--semantics-overlays-corner-radius) var(--semantics-overlays-corner-radius) 0 0;
		box-shadow: var(--semantics-overlays-box-shadow);
		background-color: var(--_field-sheet-background-color);
		width: 100%;
		max-width: 100%;
		height: calc(100dvh - var(--semantics-sheets-bottom-top-inset));
		max-height: none;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		scroll-padding-block: calc(var(--_field-sheet-header-height) + var(--_field-sheet-fade-size)) calc(var(--_field-sheet-covered-height) + var(--_field-sheet-fade-size));
		padding: 0;
		flex-direction: column;
	}

	.field-sheet[open] {
		animation: field-sheet-slide-in var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) backwards;
	}

	.field-sheet.is-closing {
		animation: field-sheet-slide-out var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.field-sheet[open],
		.field-sheet.is-closing {
			animation: none;
		}
	}

	.field-sheet:not([open]) {
		display: none;
	}

	.field-sheet::backdrop {
		background-color: var(--semantics-overlays-backdrop-color);
	}


	/* # Elements */

	.field-sheet__header {
		position: sticky;
		top: 0;
		z-index: var(--_field-sheet-header-z-index);
		background-color: var(--_field-sheet-background-color);
		flex-shrink: 0;
	}

	.field-sheet__search-field {
		padding-inline: var(--_field-sheet-padding);
	}

	${overlayScrollFade('field-sheet')}

	.field-sheet__options {
		display: flex;
		padding: var(--_field-sheet-padding) var(--_field-sheet-padding) calc(var(--_field-sheet-padding) + var(--_field-sheet-covered-height));
		flex-grow: 1;
		flex-shrink: 0;
		flex-direction: column;
	}

	.field-sheet__options slot[hidden] {
		display: none;
	}

	/* In the middle of what the sheet has left above the keyboard. */
	.field-sheet__prompt {
		display: flex;
		flex-grow: 1;
		flex-direction: column;
		justify-content: center;
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		.field-sheet {
			border: 1px solid CanvasText;
		}
	}
`;
