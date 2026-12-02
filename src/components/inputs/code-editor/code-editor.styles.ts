import { css } from 'lit';
import { inheritedTextReset } from '../../../assets/styles/shadow-resets.js';

export const codeEditorStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_code-editor-caret-width: var(--semantics-input-fields-caret-width);
		--_code-editor-caret-color: var(--semantics-input-fields-caret-color);
		--_code-editor-corner-radius: var(--primitives-corner-radius-lg);
		--_code-editor-background-color: var(--semantics-input-fields-background-color);
		--_code-editor-gutter-background-color: var(--_code-editor-background-color);
		--_code-editor-gutter-border-width: var(--semantics-dividers-thickness);
		--_code-editor-gutter-border-color: var(--semantics-dividers-color);
		--_code-editor-line-number-padding-left: var(--_code-editor-padding-inline);
		--_code-editor-line-number-padding-right: var(--primitives-space-8);
		--_code-editor-line-numbers-content-padding-left: var(--primitives-space-8);
		--_code-editor-input-field-border-z-index: 1;
		--_code-editor-input-field-border-color: var(--semantics-input-fields-border-color);
		--_code-editor-input-field-border-shadow: inset 0 0 0 var(--semantics-input-fields-border-width) var(--_code-editor-input-field-border-color);
		--_code-editor-padding-block: var(--semantics-controls-md-inline-padding);
		--_code-editor-padding-inline: var(--semantics-controls-md-inline-padding);
		--_code-editor-content-color: var(--semantics-content-color);
		--_code-editor-font: var(--primitives-font-monospace-sm-regular-snug);
		--_code-editor-rows: 6;
		--_code-editor-min-height: calc(var(--_code-editor-rows) * 1lh + 2 * var(--_code-editor-padding-block));

		/* iOS Safari auto-zooms a focused field rendered under 16px (sm is ~14px).
		   Bump to the 16px md size on touch to prevent it; non-touch keeps the
		   compact size, and pinch-zoom stays available (no maximum-scale hack). */
		@media (pointer: coarse) {
			--_code-editor-font: var(--primitives-font-monospace-md-regular-snug);
		}

		${inheritedTextReset}
		display: flex;
		isolation: isolate;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: auto;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}


	/* ## Read-only */

	/* As a read-only text field: the tint and border of a field you cannot
	   change. Embedded, the editor has no surface of its own to tint. */
	:host([readonly]:not([embedded])) {
		--_code-editor-background-color: var(--semantics-input-fields-is-read-only-background-color);
		--_code-editor-input-field-border-color: var(--semantics-input-fields-is-read-only-border-color);
	}


	/* ## Embedded */

	:host([embedded]) {
		--_code-editor-corner-radius: 0;
		--_code-editor-background-color: transparent;
		--_code-editor-gutter-background-color: var(--context-background-color);
		--_code-editor-line-number-padding-left: var(--primitives-space-8);
		--_code-editor-input-field-border-color: transparent;
		--_code-editor-input-field-border-shadow: none;
		--_code-editor-padding-block: 0px;
		/* Room for the caret's own ink at the first and last position of a line.
		   Without it the edge carets are clipped. */
		--_code-editor-padding-inline: var(--_code-editor-caret-width);
	}


	/* # Block — the frame only; CodeMirror fills it, padding lives on the content */

	.code-editor {
		box-sizing: border-box;
		display: flex;
		position: relative;
		border-radius: var(--_code-editor-corner-radius);
		background-color: var(--_code-editor-background-color);
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: auto;
		--context-content-color: var(--_code-editor-content-color);
		color: var(--_code-editor-content-color);
		font: var(--_code-editor-font);
	}

	/* The border ring lies over the content, so the sticky gutter cannot cover
	   it. Inset, it takes no layout space. */
	.code-editor::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: var(--_code-editor-input-field-border-z-index);
		border-radius: inherit;
		box-shadow: var(--_code-editor-input-field-border-shadow);
		pointer-events: none;
	}

	.code-editor .cm-editor {
		isolation: isolate;
		border-radius: inherit;
	}

	/* The scroller clips the gutter to the rounded frame. */
	:host .cm-scroller {
		border-radius: inherit;
	}

	:host([disabled]) .code-editor {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
		-webkit-user-select: none;
		user-select: none;
	}

	/* Embedded has no focus ring: it relies on a prominent caret and lets the
	   wrapping composition own its focus treatment. */
	:host(:not([embedded])) .code-editor:focus-within {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}


	/* # CodeMirror surface */

	/* Padding lives on the content so the whole padded area is clickable and a
	   click maps to the nearest line — no dead zone around the text. */
	/* Inline padding sits on the scroller, block + right padding on the content,
	   so the padded area is clickable and horizontal scrolling keeps its end
	   padding. :host beats the shared theme's .cm-content reset. */
	:host .cm-scroller {
		padding-left: var(--_code-editor-padding-inline);
	}

	:host .cm-content {
		padding-block: var(--_code-editor-padding-block);
		padding-right: var(--_code-editor-padding-inline);
		min-height: var(--_code-editor-min-height);
		tab-size: 2;
	}

	/* The gutter stays put while the code scrolls sideways under it. */
	:host .cm-gutters.cm-gutters {
		background-color: var(--_code-editor-gutter-background-color);
	}

	/* CodeMirror sizes the gutter to the document, so below the last line of a
	   short one the gutter ends. The divider runs on to the rows floor. */
	:host .cm-gutters::after {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		width: var(--_code-editor-gutter-border-width);
		height: max(100%, var(--_code-editor-min-height));
		background-color: var(--_code-editor-gutter-border-color);
	}

	:host([line-numbers]) .cm-scroller {
		padding-left: 0;
	}

	:host([line-numbers]) .cm-content {
		padding-left: var(--_code-editor-line-numbers-content-padding-left);
	}

	:host .cm-lineNumbers .cm-gutterElement {
		padding: 0 var(--_code-editor-line-number-padding-right) 0 var(--_code-editor-line-number-padding-left);
	}

	/* Read-only, like a native read-only field: select and copy, but no caret. */
	:host([readonly]) .cm-cursorLayer {
		visibility: hidden;
	}

	/* Accent caret. The doubled class is purely for specificity — it outweighs
	   CodeMirror's theme cursor color without depending on an attribute. */
	:host .cm-cursor.cm-cursor {
		border-left-color: var(--_code-editor-caret-color);
		border-left-width: var(--_code-editor-caret-width);
		/* CodeMirror centers its own 1.2px caret with a -0.6px margin. Ours is wider,
		   so recenter it on the insertion point from its own width. */
		margin-left: calc(var(--_code-editor-caret-width) / -2);
	}

	/* Resize model — rows is the floor in every mode:
	   auto (default) = grow, vertical = drag up from the floor, none = fixed. */
	:host .cm-scroller {
		resize: none;
		min-height: var(--_code-editor-min-height);
	}

	:host([resize="vertical"]) .cm-scroller {
		resize: vertical;
	}

	:host([resize="none"]) .cm-editor {
		height: var(--_code-editor-min-height);
	}
`;
