import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const keyboardShortcutStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_keyboard-shortcut-size: var(--primitives-space-24);
		--_keyboard-shortcut-inline-padding: var(--primitives-space-4);
		--_keyboard-shortcut-font-family: var(--primitives-font-family-monospace);
		--_keyboard-shortcut-symbol-font-family: var(--primitives-font-family-body);
		--_keyboard-shortcut-font-size: var(--primitives-font-size-90);
		--_keyboard-shortcut-font-weight: var(--primitives-font-weight-body-regular);
		--_keyboard-shortcut-line-height: var(--primitives-line-height-flat);
		--_keyboard-shortcut-content-color: var(--semantics-content-color);
		--_keyboard-shortcut-separator-color: var(--semantics-content-secondary-color);
		--_keyboard-shortcut-highlight-border-color: light-dark(var(--primitives-color-neutral-150), var(--primitives-color-neutral-250));
		--_keyboard-shortcut-background-color: var(--semantics-surfaces-tinted-background-color);
		--_keyboard-shortcut-border-width: var(--primitives-border-width-thin);
		--_keyboard-shortcut-gap: var(--primitives-space-2);
		--_keyboard-shortcut-corner-radius: calc(var(--_keyboard-shortcut-size) * var(--semantics-tiles-corner-ratio));

		${inheritedTextReset}
		display: inline-flex;
		vertical-align: middle;
	}

	:host([color="content"]) {
		--_keyboard-shortcut-content-color: var(--context-content-color);
		--_keyboard-shortcut-separator-color: var(--context-content-color);
		--_keyboard-shortcut-highlight-border-color: color-mix(in oklab, var(--context-content-color) 25%, transparent);
		--_keyboard-shortcut-background-color: color-mix(in oklab, var(--semantics-content-contrast-color) 20%, transparent);
	}

	:host([size="sm"]) {
		--_keyboard-shortcut-size: var(--primitives-space-20);
		--_keyboard-shortcut-font-size: var(--primitives-font-size-80);
	}

	:host([size="inherit"]) {
		/* An em on the key is its own font size, so this is 1.125 times the text around it. */
		--_keyboard-shortcut-size: calc(1.125em / 0.8125);
		--_keyboard-shortcut-inline-padding: 0.3em;
		--_keyboard-shortcut-font-size: 0.8125em;
	}

	:host([appearance="text"]) {
		--_keyboard-shortcut-gap: 0;
		--_keyboard-shortcut-font-family: var(--primitives-font-family-body);
		--_keyboard-shortcut-font-size: var(--primitives-font-size-100);

		vertical-align: baseline;
	}

	:host([appearance="text"][size="sm"]) {
		--_keyboard-shortcut-font-size: var(--primitives-font-size-90);
	}

	:host([appearance="text"][size="inherit"]) {
		--_keyboard-shortcut-font-size: inherit;
	}

	:host([hidden]) {
		display: none;
	}

	/* Same query as shortcutsAvailable() in utilities/shortcut.ts. */
	@media (any-hover: none) {
		:host(:not([always-visible])) {
			display: none;
		}
	}


	/* # Block */

	.keyboard-shortcut {
		display: inline-flex;
		gap: var(--_keyboard-shortcut-gap);
		align-items: center;
	}

	:host([size="inherit"]) .keyboard-shortcut {
		position: relative;
		top: -0.05em;
	}

	:host([size="inherit"][appearance="text"]) .keyboard-shortcut {
		position: static;
	}


	/* # Elements */

	.keyboard-shortcut__key {
		box-sizing: border-box;
		position: relative;
		display: inline-flex;
		box-shadow: inset 0 0 0 var(--_keyboard-shortcut-border-width) var(--_keyboard-shortcut-highlight-border-color);
		border-radius: var(--_keyboard-shortcut-corner-radius);
		background-color: var(--_keyboard-shortcut-background-color);
		min-width: var(--_keyboard-shortcut-size);
		height: var(--_keyboard-shortcut-size);
		padding: 0 var(--_keyboard-shortcut-inline-padding);
		align-items: center;
		justify-content: center;
		--context-content-color: var(--_keyboard-shortcut-content-color);
		color: var(--_keyboard-shortcut-content-color);
		font-family: var(--_keyboard-shortcut-font-family);
		font-size: var(--_keyboard-shortcut-font-size);
		font-weight: var(--_keyboard-shortcut-font-weight);
		line-height: var(--_keyboard-shortcut-line-height);
		white-space: nowrap;
	}

	:host([appearance="text"]) .keyboard-shortcut__key {
		box-shadow: none;
		background-color: transparent;
		border-radius: 0;
		min-width: 0;
		height: auto;
		padding: 0;
	}

	@media (forced-colors: active) {
		.keyboard-shortcut__key {
			color: CanvasText;
		}

		:host(:not([appearance="text"])) .keyboard-shortcut__key {
			border: var(--_keyboard-shortcut-border-width) solid CanvasText;
			background-color: Canvas;
		}
	}

	/* Centers the capital instead of its line box: browsers round the line box
	   to whole pixels, which leaves a small letter up to 1px too high. */
	:host(:not([appearance="text"])) .keyboard-shortcut__label {
		text-box: trim-both cap alphabetic;
	}

	.keyboard-shortcut__symbol {
		font-family: var(--_keyboard-shortcut-symbol-font-family);
	}

	/* A wide symbol, such as ⌦, takes room from the padding and keeps the keycap square. */
	:host(:not([appearance="text"])) .keyboard-shortcut__symbol {
		margin-inline: calc(-1 * var(--primitives-space-2));
	}

	/* Standard visually-hidden recipe. */
	.keyboard-shortcut__key-name {
		${visuallyHidden}
	}

	.keyboard-shortcut__separator {
		--context-content-color: var(--_keyboard-shortcut-separator-color);
		color: var(--_keyboard-shortcut-separator-color);
		font-family: var(--_keyboard-shortcut-font-family);
		font-size: var(--_keyboard-shortcut-font-size);
		font-weight: var(--_keyboard-shortcut-font-weight);
		line-height: var(--_keyboard-shortcut-line-height);
	}
`;
