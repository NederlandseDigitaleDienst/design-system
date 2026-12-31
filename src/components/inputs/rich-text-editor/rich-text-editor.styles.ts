import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { scrollFadeMask } from '../../../utilities/scroll-fade-mask.js';

export const richTextEditorStyles = css`


	/* # Host */

	:host {
		--_rich-text-editor-caret-width: var(--semantics-input-fields-caret-width);
		--_rich-text-editor-caret-color: var(--semantics-input-fields-caret-color);
		--_rich-text-editor-drop-cursor-color: var(--components-rich-text-editor-drop-cursor-color);
		--_rich-text-editor-drag-ghost-background-color: var(--components-rich-text-editor-drag-ghost-background-color);
		--_rich-text-editor-drop-cursor-ring-color: var(--semantics-surfaces-base-background-color);
		--_rich-text-editor-corner-radius: var(--primitives-corner-radius-lg);
		--_rich-text-editor-background-color: var(--semantics-input-fields-background-color);
		--_rich-text-editor-toolbar-background-color: var(--_rich-text-editor-background-color);
		--_rich-text-editor-toolbar-padding: var(--primitives-space-8);
		--_rich-text-editor-toolbar-gap: var(--primitives-space-8);
		--_rich-text-editor-toolbar-text-gap: var(--primitives-space-12);
		--_rich-text-editor-stuck-gap: 0px;
		--_rich-text-editor-stuck-fade-size: var(--primitives-space-24);
		--_rich-text-editor-input-field-border-color: var(--semantics-input-fields-border-color);
		--_rich-text-editor-input-field-border-shadow: inset 0 0 0 var(--semantics-input-fields-border-width) var(--_rich-text-editor-input-field-border-color);
		--_rich-text-editor-toolbar-z-index: 1;
		--_rich-text-editor-input-field-border-z-index: 2;
		--_rich-text-editor-padding-block: var(--semantics-controls-md-inline-padding);
		--_rich-text-editor-padding-inline: var(--semantics-controls-md-inline-padding);
		--_rich-text-editor-content-color: var(--semantics-content-color);
		--_rich-text-editor-text-highlight-background-color: var(--semantics-content-mark-background-color);
		--_rich-text-editor-text-highlight-color: var(--semantics-content-mark-color);
		--_rich-text-editor-text-highlight-bare-inline-padding: var(--primitives-space-2);
		--_rich-text-editor-text-highlight-is-selected-background-color: light-dark(var(--primitives-color-mark-200), var(--primitives-color-mark-400));
		--_rich-text-editor-text-highlight-is-selected-color: var(--primitives-color-neutral-950);
		--_rich-text-editor-mark-color: var(--semantics-content-secondary-color);
		--_rich-text-editor-link-color: var(--semantics-links-color);
		--_rich-text-editor-strong-font-weight: var(--primitives-font-weight-body-bold);
		--_rich-text-editor-heading-1-font: var(--primitives-font-display-1-sm);
		--_rich-text-editor-heading-2-font: var(--primitives-font-display-2-sm);
		--_rich-text-editor-heading-3-font: var(--primitives-font-display-3-sm);
		--_rich-text-editor-heading-4-font: var(--primitives-font-display-4-sm);
		--_rich-text-editor-heading-5-font: var(--primitives-font-display-5-sm);
		--_rich-text-editor-heading-6-font: var(--primitives-font-display-6-sm);
		--_rich-text-editor-quote-font-size: var(--primitives-font-size-200);
		--_rich-text-editor-font: var(--primitives-font-body-md-regular-snug);
		--_rich-text-editor-code-font: var(--primitives-font-monospace-sm-regular-snug);
		--_rich-text-editor-code-font-size: var(--semantics-code-inline-font-size);
		--_rich-text-editor-code-font-family: var(--primitives-font-family-monospace);
		--_rich-text-editor-code-font-weight: var(--primitives-font-weight-body-regular);
		/* The scale of --semantics-code-inline-font-size, and the JetBrains Mono box
		   (ascent 1020 + descent 300 per 1000), to size inline code like a token. */
		--_rich-text-editor-code-scale: 0.85;
		--_rich-text-editor-code-content-height: 1.32em;
		--_rich-text-editor-marker-font-size: var(--primitives-font-size-90);
		--_rich-text-editor-task-box-size: 1.7em;
		--_rich-text-editor-code-copy-gap: var(--primitives-space-4);
		--_rich-text-editor-code-copy-font: var(--semantics-buttons-sm-primary-text-font);
		--_rich-text-editor-code-copy-content-color: var(--semantics-buttons-accent-transparent-content-color);
		--_rich-text-editor-code-copy-is-hovered-content-color: var(--semantics-buttons-accent-transparent-is-hovered-content-color);
		--_rich-text-editor-code-copy-is-active-content-color: var(--semantics-buttons-accent-transparent-is-active-content-color);
		--_rich-text-editor-task-box-shift: -0.11em;
		/* JetBrains Mono advance (600/1000 em) at the marker size; leading
		   list/quote markers are mono so the hanging indent equals their width. */
		--_rich-text-editor-marker-advance: calc(0.6 * var(--_rich-text-editor-marker-font-size));
		--_rich-text-editor-bullet-size: 0.45em;
		--_rich-text-editor-bullet-color: var(--semantics-content-color);
		--_rich-text-editor-rule-thickness: var(--semantics-dividers-thickness);
		--_rich-text-editor-quote-border-width: var(--primitives-border-width-regular);
		--_rich-text-editor-quote-border-color: var(--semantics-blockquotes-border-color);
		--_rich-text-editor-quote-rule: linear-gradient(var(--_rich-text-editor-quote-border-color), var(--_rich-text-editor-quote-border-color));
		--_rich-text-editor-rule-color: var(--semantics-dividers-color);
		--_rich-text-editor-heading-marker-scale: 75%;
		--_rich-text-editor-token-corner-radius: var(--primitives-corner-radius-sm);
		--_rich-text-editor-token-inline-padding: 0.3em;
		/* Vertical padding for an inline token that inherits the block font (tint,
		   mention): fills the line up to its line-height, never past it, so tokens on
		   adjacent lines never overlap. 1lh and em resolve on the token, so it adapts
		   to a heading's tighter line. (~1.2em is the text's own box.) */
		--_rich-text-editor-token-block-padding-fit: max(0em, (1lh - 1.2em) / 2);
		--_rich-text-editor-code-token-background-color: var(--semantics-surfaces-tinted-background-color);
		--_rich-text-editor-code-token-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_rich-text-editor-token-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_rich-text-editor-code-token-is-selected-background-color: light-dark(var(--primitives-color-neutral-200), var(--primitives-color-neutral-300));
		--_rich-text-editor-code-block-inline-padding: var(--primitives-space-16);
		--_rich-text-editor-code-block-block-padding: var(--primitives-space-16);
		--_rich-text-editor-code-block-corner-radius: var(--semantics-surfaces-corner-radius);
		--_rich-text-editor-annotation-token-background-color: light-dark(var(--primitives-color-mark-75), var(--primitives-color-mark-150));
		--_rich-text-editor-annotation-token-is-selected-background-color: light-dark(var(--primitives-color-mark-200), var(--primitives-color-mark-400));
		--_rich-text-editor-annotation-token-badge-content-color: var(--primitives-color-mark-1000);
		--_rich-text-editor-annotation-token-badge-background-color: light-dark(var(--primitives-color-mark-250), var(--primitives-color-mark-300));
		--_rich-text-editor-annotation-token-badge-highlight-border-color: light-dark(var(--primitives-color-mark-300), var(--primitives-color-mark-350));
		--_rich-text-editor-annotation-token-badge-is-hovered-background-color: light-dark(var(--primitives-color-mark-300), var(--primitives-color-mark-350));
		--_rich-text-editor-annotation-token-badge-is-hovered-highlight-border-color: light-dark(var(--primitives-color-mark-350), var(--primitives-color-mark-400));
		--_rich-text-editor-annotation-token-badge-is-active-background-color: light-dark(var(--primitives-color-mark-350), var(--primitives-color-mark-400));
		--_rich-text-editor-annotation-token-badge-is-active-highlight-border-color: light-dark(var(--primitives-color-mark-400), var(--primitives-color-mark-450));
		/* Same step in both themes: mark-450 keeps light mode as-is and, in dark
		   mode, stays a readable amber instead of jumping to a near-white fill
		   that swallows the white (mark-1000) badge number. */
		--_rich-text-editor-annotation-token-is-selected-badge-background-color: var(--primitives-color-mark-450);
		--_rich-text-editor-annotation-token-is-selected-badge-highlight-border-color: var(--primitives-color-mark-500);
		--_rich-text-editor-annotation-token-is-selected-content-color: var(--primitives-color-neutral-950);
		--_rich-text-editor-annotation-badge-font-family: var(--primitives-font-family-body);
		--_rich-text-editor-annotation-badge-size: 1.5em;
		--_rich-text-editor-annotation-badge-font-scale: 0.62;
		--_rich-text-editor-link-badge-size: calc(1em + 2 * var(--_rich-text-editor-token-block-padding-fit));
		--_rich-text-editor-link-badge-gap: 0.1em;
		--_rich-text-editor-link-badge-content-color: var(--components-rich-text-editor-link-badge-content-color);
		--_rich-text-editor-link-badge-background-color: var(--components-rich-text-editor-link-badge-background-color);
		--_rich-text-editor-link-badge-highlight-border-color: var(--components-rich-text-editor-link-badge-highlight-border-color);
		--_rich-text-editor-link-badge-is-hovered-background-color: var(--components-rich-text-editor-link-badge-is-hovered-background-color);
		--_rich-text-editor-link-badge-is-active-background-color: var(--components-rich-text-editor-link-badge-is-active-background-color);
		--_rich-text-editor-link-badge-is-hovered-highlight-border-color: var(--components-rich-text-editor-link-badge-is-hovered-highlight-border-color);
		--_rich-text-editor-link-badge-is-active-highlight-border-color: var(--components-rich-text-editor-link-badge-is-active-highlight-border-color);
		--_rich-text-editor-mention-icon-size: var(--semantics-buttons-inherit-icon-size);
		--_rich-text-editor-mention-token-inline-padding: var(--semantics-buttons-inherit-inline-padding);
		--_rich-text-editor-mention-token-corner-radius: var(--semantics-controls-inherit-corner-radius);
		--_rich-text-editor-mention-token-background-color: var(--semantics-mentions-background-color);
		--_rich-text-editor-selection-color: var(--semantics-text-selection-background-color);
		--_rich-text-editor-selection-content-color: var(--primitives-color-neutral-1000);
		--_rich-text-editor-mention-token-highlight-border-color: var(--semantics-mentions-highlight-border-color);
		--_rich-text-editor-mention-token-content-color: var(--semantics-mentions-content-color);
		--_rich-text-editor-mention-token-is-selected-background-color: var(--semantics-mentions-is-selected-background-color);
		--_rich-text-editor-mention-token-is-selected-content-color: var(--semantics-mentions-is-selected-content-color);
		--_rich-text-editor-variable-token-background-color: var(--semantics-surfaces-tinted-background-color);
		--_rich-text-editor-variable-token-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_rich-text-editor-variable-token-content-color: var(--semantics-content-color);
		--_rich-text-editor-variable-token-empty-content-color: var(--semantics-content-secondary-color);
		--_rich-text-editor-variable-token-is-selected-background-color: var(--_rich-text-editor-code-token-is-selected-background-color);
		--_rich-text-editor-rows: 6;
		--_rich-text-editor-max-rows: 0;
		--_rich-text-editor-min-rows: var(--_rich-text-editor-rows);
		--_rich-text-editor-max-height: var(--context-rich-text-editor-max-height, calc(infinity * 1px));
		--_rich-text-editor-text-gap: 0px;
		--_rich-text-editor-popup-corner-radius: var(--semantics-overlays-corner-radius);
		--_rich-text-editor-popup-background-color: var(--semantics-surfaces-base-background-color);
		--_rich-text-editor-popup-box-shadow: var(--semantics-overlays-box-shadow);
		--_rich-text-editor-popup-font-family: var(--primitives-font-family-body);
		--_rich-text-editor-popup-font-size: var(--primitives-font-size-100);
		--_rich-text-editor-popup-min-width: var(--primitives-area-280);
		--_rich-text-editor-popup-max-width: var(--primitives-area-400);
		--_rich-text-editor-popup-max-height: 14em;
		--_rich-text-editor-popup-padding: var(--primitives-space-8);
		--_rich-text-editor-popup-row-min-height: var(--semantics-controls-sm-min-size);
		--_rich-text-editor-popup-row-gap: var(--primitives-space-8);
		--_rich-text-editor-popup-row-padding-block: var(--primitives-space-4);
		--_rich-text-editor-popup-row-padding-inline: var(--primitives-space-8);
		--_rich-text-editor-popup-row-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_rich-text-editor-popup-row-content-color: var(--semantics-content-color);
		--_rich-text-editor-popup-row-is-highlighted-background-color: var(--semantics-list-items-is-highlighted-background-color);
		--_rich-text-editor-popup-row-is-highlighted-content-color: var(--semantics-list-items-is-highlighted-content-color);
		--_rich-text-editor-popup-row-is-hovered-background-color: var(--semantics-list-items-is-hovered-background-color);
		--_rich-text-editor-popup-row-is-hovered-content-color: var(--semantics-list-items-is-hovered-content-color);
		--_rich-text-editor-popup-avatar-row-min-height: var(--semantics-controls-md-min-size);
		--_rich-text-editor-popup-text-font: var(--primitives-font-body-md-regular-tight);
		--_rich-text-editor-popup-supporting-text-font: var(--primitives-font-body-sm-regular-tight);
		--_rich-text-editor-popup-supporting-text-color: var(--semantics-content-secondary-color);
		--_rich-text-editor-popup-symbol-size: var(--primitives-space-20);
		--_rich-text-editor-popup-message-max-width: var(--primitives-area-400);
		--_rich-text-editor-popup-message-padding-block: var(--primitives-space-12);
		--_rich-text-editor-popup-message-padding-inline: var(--primitives-space-16);
		--_rich-text-editor-popup-message-color: var(--semantics-content-secondary-color);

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

	:host(:state(max-rows)) {
		--_rich-text-editor-min-rows: min(var(--_rich-text-editor-rows), var(--_rich-text-editor-max-rows));
	}

	@media (pointer: coarse) {
		:host {
			--_rich-text-editor-popup-row-min-height: var(--semantics-controls-md-min-size);
		}
	}

	/* ## Read-only */

	/* As a read-only text field: the tint and border of a field you cannot
	   change. Embedded, the editor has no surface of its own to tint. */
	:host([readonly]:not([embedded])) {
		--_rich-text-editor-background-color: var(--semantics-input-fields-is-read-only-background-color);
		--_rich-text-editor-input-field-border-color: var(--semantics-input-fields-is-read-only-border-color);
	}

	/* ## Embedded */

	:host([embedded]) {
		--_rich-text-editor-corner-radius: 0;
		--_rich-text-editor-background-color: transparent;
		--_rich-text-editor-input-field-border-color: transparent;
		--_rich-text-editor-input-field-border-shadow: none;
		--_rich-text-editor-toolbar-background-color: var(--context-background-color);
		--_rich-text-editor-toolbar-padding: 0px;
		--_rich-text-editor-stuck-gap: var(--_rich-text-editor-toolbar-gap);
		--_rich-text-editor-padding-block: var(--context-rich-text-editor-padding-block, 0px);
		/* Room for the caret's own ink at the first and last position of a line.
		   Without it the edge carets are clipped. nldd-message-composer insets the
		   text further than its toolbar. */
		--_rich-text-editor-padding-inline: max(var(--_rich-text-editor-caret-width), var(--context-rich-text-editor-padding-inline, 0px));
	}


	/* # Block — the frame only; CodeMirror fills it */

	.rich-text-editor {
		box-sizing: border-box;
		display: flex;
		position: relative;
		border-radius: var(--_rich-text-editor-corner-radius);
		background-color: var(--_rich-text-editor-background-color);
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: auto;
		--context-content-color: var(--_rich-text-editor-content-color);
		color: var(--_rich-text-editor-content-color);
		font: var(--_rich-text-editor-font);
	}

	/* The border ring lies over the content, so a selection or a block that runs
	   to the edge cannot cover it. Inset, it takes no layout space. */
	.rich-text-editor::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: var(--_rich-text-editor-input-field-border-z-index);
		border-radius: inherit;
		box-shadow: var(--_rich-text-editor-input-field-border-shadow);
		pointer-events: none;
	}

	.rich-text-editor .cm-editor {
		isolation: isolate;
	}


	/* # Toolbar */

	slot[name="toolbar"] {
		display: block;
		order: -1;
		position: sticky;
		top: var(--context-inset-top, 0px);
		z-index: var(--_rich-text-editor-toolbar-z-index);
		border-radius: inherit;
		background-color: var(--_rich-text-editor-toolbar-background-color);
		padding: var(--_rich-text-editor-toolbar-padding);
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}

	slot[name="toolbar"][hidden] {
		display: none;
	}

	:host([embedded]) slot[name="toolbar"] {
		padding-block-end: var(--_rich-text-editor-toolbar-gap);
	}

	/* Stuck, the bar keeps a gap to the edge it sticks to, filled with its own
	   background so the text scrolls under it. Offset and shadow, not padding:
	   the text does not move when it starts to stick. */
	slot[name="toolbar"].is-stuck {
		top: calc(var(--context-inset-top, 0px) + var(--_rich-text-editor-stuck-gap));
		box-shadow: 0 calc(-1 * var(--_rich-text-editor-stuck-gap)) 0 0 var(--_rich-text-editor-toolbar-background-color);
	}

	slot[name="toolbar"].is-stuck::after {
		content: '';
		position: absolute;
		top: 100%;
		inset-inline: 0;
		background-image: linear-gradient(to bottom, var(--_rich-text-editor-toolbar-background-color), transparent);
		pointer-events: none;
		height: var(--_rich-text-editor-stuck-fade-size);
	}

	:host([embedded]) .rich-text-editor:has(> slot[name="toolbar"]:not([hidden])) {
		--_rich-text-editor-text-gap: var(--_rich-text-editor-toolbar-text-gap);
	}

	:host([disabled]) .rich-text-editor {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
		-webkit-user-select: none;
		user-select: none;
	}

	/* Embedded has no focus ring: it relies on the accent caret and lets the
	   wrapping composition own its focus treatment. */
	:host(:not([embedded])) .rich-text-editor:focus-within {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}


	/* # CodeMirror surface */

	/* Inline padding on the scroller (left of any future gutter), block + right
	   on the content for click mapping + scroll-end padding. :host beats the
	   shared theme's .cm-content reset. */
	:host .cm-scroller {
		padding-left: var(--_rich-text-editor-padding-inline);
	}

	:host .cm-content {
		padding-block: calc(var(--_rich-text-editor-padding-block) + var(--_rich-text-editor-text-gap)) var(--_rich-text-editor-padding-block);
		padding-right: var(--_rich-text-editor-padding-inline);
		min-height: calc(var(--_rich-text-editor-min-rows) * 1lh);
	}

	/* The placeholder takes the lines the field has, and never makes it taller. */
	:host .cm-placeholder {
		display: -webkit-inline-box;
		overflow: hidden;
		vertical-align: top;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: var(--_rich-text-editor-min-rows);
	}

	/* drawSelection() keeps drawing its own cursors; .cm-nldd-cursorLayer takes
	   over, with the blink CodeMirror gives its own layer. */
	:host .cm-cursorLayer {
		display: none;
	}

	:host .cm-nldd-cursorLayer {
		pointer-events: none;
	}

	:host .cm-editor.cm-focused > .cm-scroller > .cm-nldd-cursorLayer {
		animation: steps(1) cm-blink 1.2s infinite;
	}

	:host .cm-editor.cm-focused > .cm-scroller > .cm-nldd-cursorLayer .cm-cursor {
		display: block;
	}

	/* Read-only, like a native read-only field: select and copy, but no caret. */
	:host([readonly]) .cm-nldd-cursorLayer {
		visibility: hidden;
	}

	/* Prominent accent caret in both variants (the input-field variant
	   additionally has the focus ring). The doubled class is purely for
	   specificity — it outweighs CodeMirror's theme cursor color without depending
	   on an attribute. */
	:host .cm-cursor.cm-cursor {
		/* accent-700: it keeps a >=525 lightness gap from both the base and tinted
		   surfaces in light and dark (accent-600 fell just short on white), so the
		   caret stays clearly visible without washing out. */
		border-left-color: var(--_rich-text-editor-caret-color);
		border-left-width: var(--_rich-text-editor-caret-width);
		/* CodeMirror centers its own 1.2px caret with a -0.6px margin. Ours is wider,
		   so recenter it on the insertion point from its own width. */
		margin-left: calc(var(--_rich-text-editor-caret-width) / -2);
	}

	:host .cm-scroller {
		resize: none;
		min-height: calc(var(--_rich-text-editor-min-rows) * 1lh + 2 * var(--_rich-text-editor-padding-block));
	}

	:host([resize="vertical"]) .cm-scroller {
		resize: vertical;
	}

	:host(:state(max-rows)) .cm-scroller {
		max-height: min(calc(var(--_rich-text-editor-max-rows) * 1lh + 2 * var(--_rich-text-editor-padding-block) + var(--_rich-text-editor-text-gap)), var(--_rich-text-editor-max-height));
		overflow-y: auto;
	}

	${scrollFadeMask(':host(:state(max-rows)) .cm-scroller', { grip: ':host(:state(max-rows)[resize="vertical"]) .cm-scroller' })}

	:host([resize="none"]) .cm-editor {
		height: calc(var(--_rich-text-editor-min-rows) * 1lh + 2 * var(--_rich-text-editor-padding-block));
	}


	/* # Hybrid markdown decorations
	   Headings follow rich-text's display scale at its sm step. Markers are kept
	   visible but dimmed in monospace, which also gives the leading list/quote
	   prefix a predictable width for the hanging indent (see --_rich-text-editor-marker-advance). */

	.cm-md-h1 {
		font: var(--_rich-text-editor-heading-1-font);
	}

	.cm-md-h2 {
		font: var(--_rich-text-editor-heading-2-font);
	}

	.cm-md-h3 {
		font: var(--_rich-text-editor-heading-3-font);
	}

	.cm-md-h4 {
		font: var(--_rich-text-editor-heading-4-font);
	}

	.cm-md-h5 {
		font: var(--_rich-text-editor-heading-5-font);
	}

	.cm-md-h6 {
		font: var(--_rich-text-editor-heading-6-font);
	}

	:is(.cm-md-h1, .cm-md-h2, .cm-md-h3, .cm-md-h4, .cm-md-h5, .cm-md-h6) .cm-md-mark {
		font-size: var(--_rich-text-editor-heading-marker-scale);
	}
	.cm-md-strong {
		font-weight: var(--_rich-text-editor-strong-font-weight);
	}
	.cm-md-emphasis {
		font-style: italic;
	}
	.cm-md-strike {
		text-decoration: line-through;
	}

	.cm-md-text-highlight {
		padding-block: var(--_rich-text-editor-token-block-padding-fit);
		background-color: var(--_rich-text-editor-text-highlight-background-color);
		--context-content-color: var(--_rich-text-editor-text-highlight-color);
		color: var(--_rich-text-editor-text-highlight-color);
		border-radius: var(--_rich-text-editor-token-corner-radius);
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}

	.cm-md-text-highlight-bare {
		padding-inline: var(--_rich-text-editor-text-highlight-bare-inline-padding);
	}

	.cm-md-text-highlight-selected {
		padding-block: var(--_rich-text-editor-token-block-padding-fit);
		background-color: var(--_rich-text-editor-text-highlight-is-selected-background-color);
		--context-content-color: var(--_rich-text-editor-text-highlight-is-selected-color);
		color: var(--_rich-text-editor-text-highlight-is-selected-color);
	}

	.cm-md-text-highlight-selected .cm-md-text-highlight {
		background-color: transparent;
	}

	.cm-md-text-highlight-selected-start {
		border-start-start-radius: var(--_rich-text-editor-token-corner-radius);
		border-end-start-radius: var(--_rich-text-editor-token-corner-radius);
	}

	.cm-md-text-highlight-selected-end {
		border-start-end-radius: var(--_rich-text-editor-token-corner-radius);
		border-end-end-radius: var(--_rich-text-editor-token-corner-radius);
	}

	:host .cm-md-text-highlight-selected ::selection,
	:host .cm-md-text-highlight-selected::selection {
		--context-content-color: var(--_rich-text-editor-text-highlight-is-selected-color);
		color: var(--_rich-text-editor-text-highlight-is-selected-color);
	}

	/* The selected run is darkened with a decoration (see cm-md-code-selected
	   below), since drawSelection hides the native selection. */
	.cm-md-code {
		padding-block: max(0em, (1lh / var(--_rich-text-editor-code-scale) - var(--_rich-text-editor-code-content-height)) / 2);
		/* No inline padding: the tint hugs the backticks, which are the visible bounds
		   anyway. A padded mark has no coordsAt hook, so the caret at its edge would
		   otherwise jump by the padding depending on the direction it arrives from. */
		/* line-height is left to inherit from the block, so a fixed snug line-height
		   won't make the chip overflow inside a tight heading. */
		font-family: var(--_rich-text-editor-code-font-family);
		font-size: var(--_rich-text-editor-code-font-size);
		font-weight: var(--_rich-text-editor-code-font-weight);
		box-shadow: inset 0 0 0 var(--_rich-text-editor-token-highlight-border-width) var(--_rich-text-editor-code-token-highlight-border-color);
		background-color: var(--_rich-text-editor-code-token-background-color);
		border-radius: var(--_rich-text-editor-token-corner-radius);
	}

	.cm-md-code-bare {
		padding-inline: var(--_rich-text-editor-token-inline-padding);
	}

	.cm-md-rule {
		display: inline-block;
		border-top: var(--_rich-text-editor-rule-thickness) solid var(--_rich-text-editor-rule-color);
		width: 100%;
		vertical-align: middle;
	}

	/* :host beats the shared theme's ".cm-line { padding: 0 }" reset (equal
	   specificity otherwise wins on source order), same as .cm-content above —
	   without it the block padding never lands and the surface reads cramped. */
	/* The block is drawn line by line, so its edge is too: the sides on every
	   line, the top on the first and the bottom on the last. */
	:host .cm-md-codeblock {
		--_rich-text-editor-code-block-edge: var(--_rich-text-editor-token-highlight-border-width);

		padding-inline: var(--_rich-text-editor-code-block-inline-padding);
		box-shadow:
			inset var(--_rich-text-editor-code-block-edge) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset calc(-1 * var(--_rich-text-editor-code-block-edge)) 0 0 var(--_rich-text-editor-code-token-highlight-border-color);
		font: var(--_rich-text-editor-code-font);
		background-color: var(--_rich-text-editor-code-token-background-color);
	}

	:host .cm-md-codeblock-first {
		padding-top: var(--_rich-text-editor-code-block-block-padding);
		box-shadow:
			inset var(--_rich-text-editor-code-block-edge) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset calc(-1 * var(--_rich-text-editor-code-block-edge)) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset 0 var(--_rich-text-editor-code-block-edge) 0 var(--_rich-text-editor-code-token-highlight-border-color);
		border-start-start-radius: var(--_rich-text-editor-code-block-corner-radius);
		border-start-end-radius: var(--_rich-text-editor-code-block-corner-radius);
	}

	:host .cm-md-codeblock-last {
		padding-bottom: var(--_rich-text-editor-code-block-block-padding);
		box-shadow:
			inset var(--_rich-text-editor-code-block-edge) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset calc(-1 * var(--_rich-text-editor-code-block-edge)) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset 0 calc(-1 * var(--_rich-text-editor-code-block-edge)) 0 var(--_rich-text-editor-code-token-highlight-border-color);
		border-end-start-radius: var(--_rich-text-editor-code-block-corner-radius);
		border-end-end-radius: var(--_rich-text-editor-code-block-corner-radius);
	}

	:host .cm-md-codeblock-first.cm-md-codeblock-last {
		box-shadow: inset 0 0 0 var(--_rich-text-editor-code-block-edge) var(--_rich-text-editor-code-token-highlight-border-color);
	}

	/* Selected slice of a code span — drawSelection hides the native ::selection,
	   so a decoration (cm-md-code-selected / cm-md-codeblock-selected) paints the
	   darker tint over the part that's selected. */
	.cm-md-code-selected,
	.cm-md-codeblock-selected {
		background-color: var(--_rich-text-editor-code-token-is-selected-background-color);
	}
	/* CM nests the base code mark inside the selected one, so the inner base tint
	   would paint over the darker selected tint (leaving the token light, or split
	   on a partial overlap). Clear it so the whole selected run reads as one block. */
	.cm-md-code-selected .cm-md-code {
		background-color: transparent;
	}

	.cm-md-code .cm-md-code-selected {
		--_rich-text-editor-code-slice-start: 0px;
		--_rich-text-editor-code-slice-end: 0px;
		padding-block: max(0em, (1lh / var(--_rich-text-editor-code-scale) - var(--_rich-text-editor-code-content-height)) / 2);
		box-shadow:
			inset 0 var(--_rich-text-editor-token-highlight-border-width) 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset 0 calc(-1 * var(--_rich-text-editor-token-highlight-border-width)) 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset var(--_rich-text-editor-code-slice-start) 0 0 var(--_rich-text-editor-code-token-highlight-border-color),
			inset calc(-1 * var(--_rich-text-editor-code-slice-end)) 0 0 var(--_rich-text-editor-code-token-highlight-border-color);
	}

	.cm-md-code .cm-md-code-selected-start {
		--_rich-text-editor-code-slice-start: var(--_rich-text-editor-token-highlight-border-width);
		border-start-start-radius: var(--_rich-text-editor-token-corner-radius);
		border-end-start-radius: var(--_rich-text-editor-token-corner-radius);
	}

	.cm-md-code .cm-md-code-selected-end {
		--_rich-text-editor-code-slice-end: var(--_rich-text-editor-token-highlight-border-width);
		border-start-end-radius: var(--_rich-text-editor-token-corner-radius);
		border-end-end-radius: var(--_rich-text-editor-token-corner-radius);
	}

	/* Whole code block selected: the line background (its padding-inline, the
	   first/last line's block padding, and the rounded corners) takes the selected
	   tint, so the block lights up edge to edge — the padding included, like a
	   fully selected token. :host to beat the base ".cm-md-codeblock" background. */
	:host .cm-md-codeblock-line-selected {
		background-color: var(--_rich-text-editor-code-token-is-selected-background-color);
	}

	.cm-md-mention-token {
		position: relative;
		padding-block: var(--_rich-text-editor-token-block-padding-fit);
		/* Left space equals the @ icon's vertical inset (token height minus the icon,
		   halved), so the icon sits equally clear left, top and bottom; the right keeps
		   the normal token inset around the name. */
		padding-inline: max(0em, (max(1.2em, 1lh) - var(--_rich-text-editor-mention-icon-size)) / 2) var(--_rich-text-editor-mention-token-inline-padding);
		box-shadow: inset 0 0 0 var(--_rich-text-editor-token-highlight-border-width) var(--_rich-text-editor-mention-token-highlight-border-color);
		--context-content-color: var(--_rich-text-editor-mention-token-content-color);
		color: var(--_rich-text-editor-mention-token-content-color);
		background-color: var(--_rich-text-editor-mention-token-background-color);
		border-radius: var(--_rich-text-editor-mention-token-corner-radius);
		font-weight: 600;
		white-space: nowrap;
		cursor: default;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		/* List/quote lines carry a negative text-indent (the hanging indent), which
		   is inherited; Safari applies it to the token and shoves the @ over the
		   name. Reset it so the token lays out the same everywhere. */
		text-indent: 0;
	}

	.cm-md-mention-token-icon {
		width: var(--_rich-text-editor-mention-icon-size);
		height: var(--_rich-text-editor-mention-icon-size);
		margin-inline-end: 0.1em;
		vertical-align: calc(0.5cap - var(--_rich-text-editor-mention-icon-size) / 2);
	}

	/* Generated content, not a text node: Safari spellchecks a name in the
	   editor despite spellcheck="false", and it cannot see this. */
	.cm-md-mention-token-name::after {
		content: attr(data-label);
	}

	/* CodeMirror draws no selection under a token, so its rounded corners showed
	   white. A selected token puts the selection color behind itself, in the
	   selection layer's stacking (the scroller), so the corners take it. */
	.cm-md-mention-token[data-selected="within"]::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background-color: var(--_rich-text-editor-selection-color);
	}

	/* A mention selected on its own keeps its rounded corners: the selection is the token. */
	:host .cm-editor:has(.cm-md-mention-token[data-selected="alone"]) .cm-selectionLayer {
		visibility: hidden;
	}

	.cm-md-mention-token[data-selected] {
		box-shadow: none;
		--context-content-color: var(--_rich-text-editor-mention-token-is-selected-content-color);
		color: var(--_rich-text-editor-mention-token-is-selected-content-color);
		background-color: var(--_rich-text-editor-mention-token-is-selected-background-color);
	}

	.cm-md-variable-token {
		position: relative;
		padding-block: var(--_rich-text-editor-token-block-padding-fit);
		padding-inline: var(--_rich-text-editor-token-inline-padding);
		box-shadow: inset 0 0 0 var(--_rich-text-editor-token-highlight-border-width) var(--_rich-text-editor-variable-token-highlight-border-color);
		--context-content-color: var(--_rich-text-editor-variable-token-content-color);
		color: var(--_rich-text-editor-variable-token-content-color);
		background-color: var(--_rich-text-editor-variable-token-background-color);
		border-radius: var(--_rich-text-editor-token-corner-radius);
		white-space: nowrap;
		cursor: text;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		text-indent: 0;
	}

	.cm-md-variable-token[data-empty] {
		--context-content-color: var(--_rich-text-editor-variable-token-empty-content-color);
		color: var(--_rich-text-editor-variable-token-empty-content-color);
	}

	.cm-md-variable-token-text::after {
		content: attr(data-text);
	}

	.cm-md-token-spoken {
		position: absolute;
		margin: -1px;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}

	.cm-md-variable-token[data-selected] {
		box-shadow: none;
		background-color: var(--_rich-text-editor-variable-token-is-selected-background-color);
	}

	/* A native selection over a mention keeps its text light on the filled accent.
	   :host bumps specificity so it wins over .cm-content ::selection wherever it
	   sits. */
	:host .cm-md-mention-token ::selection {
		--context-content-color: var(--_rich-text-editor-mention-token-is-selected-content-color);
		color: var(--_rich-text-editor-mention-token-is-selected-content-color);
	}

	.cm-md-link {
		--context-content-color: var(--_rich-text-editor-link-color);
		color: var(--_rich-text-editor-link-color);
	}

	.cm-md-url {
		--context-content-color: var(--_rich-text-editor-mark-color);
		color: var(--_rich-text-editor-mark-color);
	}

	/* The markdown highlight style tints the URL token (teal); make its span
	   inherit the dimmed color so the address reads as secondary, like the
	   surrounding marks. */
	.cm-md-url span {
		color: inherit;
	}

	/* A bare / autolinked URL reads as the link itself: color it like link text,
	   and override the highlight-style URL tint (teal) on its token span so the
	   whole address is the link color, not just the mark wrapper. */
	.cm-md-autolink {
		--context-content-color: var(--_rich-text-editor-link-color);
		color: var(--_rich-text-editor-link-color);
	}

	.cm-md-autolink span {
		color: inherit;
	}

	.cm-md-quote {
		--context-content-color: var(--_rich-text-editor-content-color);
		color: var(--_rich-text-editor-content-color);
		font-style: italic;
		font-size: var(--_rich-text-editor-quote-font-size);
	}

	.cm-md-quote-row {
		font-size: var(--_rich-text-editor-quote-font-size);
	}

		/* Markers: dimmed (secondary color, not opacity, so contrast holds) and
	   monospace at the 16px marker size — tidy, and a fixed-width leading prefix. */
	.cm-md-mark {
		--context-content-color: var(--_rich-text-editor-mark-color);
		color: var(--_rich-text-editor-mark-color);
		font-family: var(--_rich-text-editor-code-font-family);
		font-size: var(--_rich-text-editor-marker-font-size);
	}

	.cm-md-code .cm-md-mark {
		font-size: 1em;
	}

	/* A shadow, not a border, so the line takes no room and the text stays put
	   when the quote shows its marks instead. */
	/* A gradient, not an inset shadow with an offset: iOS Safari leaves a hairline
	   of such a shadow along the bottom of a line with a fractional height. */
	.cm-md-quote-line {
		background-repeat: no-repeat;
		background-size: var(--_rich-text-editor-quote-border-width) 100%;
	}

	.cm-md-quote-gap {
		padding-inline-end: var(--_rich-text-editor-marker-advance);
	}

	:host .cm-md-quote-mark-hidden,
	:host .cm-md-quote-mark-hidden * {
		color: transparent;
	}

	/* A task's box, in a width the hanging indent counts on (TASK_BOX_WIDTH_ADVANCES in
	   rich-text-editor.hidden-syntax.ts), so wrapped lines line up under the text. */
	/* No height of its own, so a box a little taller than the text does not
	   make its line taller than the others; the icon is centered on it. */
	.cm-md-listprefix:has(> .cm-md-task-box) {
		cursor: default;
	}

	.cm-md-task-box {
		position: relative;
		display: inline-flex;
		width: 2.5ch;
		height: 0;
		vertical-align: middle;
		justify-content: flex-start;
		align-items: center;
		--context-content-color: var(--_rich-text-editor-content-color);
		color: var(--_rich-text-editor-content-color);
	}

	/* What a press hits: one line high, from the edge of the text to where the
	   text starts, so the space around the box counts as well. */
	.cm-md-task-box::before {
		content: '';
		position: absolute;
		top: 50%;
		left: calc(-1 * var(--_rich-text-editor-padding-inline));
		right: 0;
		height: 1lh;
		translate: 0 -50%;
	}

	/* Up from the middle of the x-height to the middle of the capitals: next to
	   a line with capitals and ascenders, that is where the eye puts its middle. */
	.cm-md-task-box-icon {
		flex-shrink: 0;
		width: var(--_rich-text-editor-task-box-size);
		translate: 0 var(--_rich-text-editor-task-box-shift);
	}

	.cm-md-task-box-label {
		${visuallyHidden}
	}

	/* The opening line of a code block is its head: the language on the left,
	   the copy button on the right edge of the block. */
	.cm-md-code-head {
		position: relative;
	}

	.cm-md-code-copy-wrap {
		position: absolute;
		top: 50%;
		right: 0;
		translate: 0 -50%;
	}

	.cm-md-code-copy {
		display: inline-flex;
		gap: var(--_rich-text-editor-code-copy-gap);
		align-items: center;
		border: none;
		border-radius: var(--_rich-text-editor-token-corner-radius);
		background: none;
		padding: 0;
		--context-content-color: var(--_rich-text-editor-code-copy-content-color);
		color: var(--_rich-text-editor-code-copy-content-color);
		font: var(--_rich-text-editor-code-copy-font);
	}

	.cm-md-code-copy:hover {
		--context-content-color: var(--_rich-text-editor-code-copy-is-hovered-content-color);
		color: var(--_rich-text-editor-code-copy-is-hovered-content-color);
	}

	.cm-md-code-copy:active {
		--context-content-color: var(--_rich-text-editor-code-copy-is-active-content-color);
		color: var(--_rich-text-editor-code-copy-is-active-content-color);
	}

	.cm-md-code-copy:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.cm-md-code-copy-icon {
		width: 1.1em;
	}

	.cm-md-code-copy-status {
		${visuallyHidden}
	}

	.cm-md-code-language {
		--context-content-color: var(--_rich-text-editor-mark-color);
		color: var(--_rich-text-editor-mark-color);
		font-family: var(--_rich-text-editor-code-font-family);
		font-size: var(--_rich-text-editor-marker-font-size);
	}

	.cm-md-ordinal,
	.cm-md-ordinal .cm-md-mark,
	.cm-md-mark .cm-md-ordinal {
		--context-content-color: var(--_rich-text-editor-content-color);
		color: var(--_rich-text-editor-content-color);
	}

	/* A bullet with syntax="hidden": the character keeps its mono advance, so a
	   wrapped line still aligns under the text, and a dot is drawn over it. */
	.cm-md-bullet {
		position: relative;
		color: transparent;
	}

	.cm-md-bullet::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		width: var(--_rich-text-editor-bullet-size);
		height: var(--_rich-text-editor-bullet-size);
		transform: translate(-50%, -50%);
		border-radius: var(--primitives-corner-radius-full);
		background-color: var(--_rich-text-editor-bullet-color);
	}

	/* The leading prefix (and anything nested in it, e.g. a blockquote's own
	   span) renders at the marker size, so its width stays prefixLength × the
	   mono advance and the hanging indent lines up exactly. */
	.cm-md-listprefix,
	.cm-md-listprefix * {
		font-family: var(--_rich-text-editor-code-font-family);
		font-size: var(--_rich-text-editor-marker-font-size);
	}


	/* # Typeahead popup */

	/* Only a frame in the top layer for CodeMirror's tooltips, which place
	   themselves against the window: no surface that would swallow a click. */
	:host .cm-nldd-popups {
		position: fixed;
		inset: 0;
		width: auto;
		height: auto;
		margin: 0;
		border: none;
		padding: 0;
		background: none;
		overflow: visible;
		pointer-events: none;
	}

	:host .cm-nldd-popups .cm-tooltip {
		pointer-events: auto;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete,
	:host .cm-tooltip.cm-nldd-typeahead-empty {
		box-sizing: border-box;
		border: none;
		border-radius: var(--_rich-text-editor-popup-corner-radius);
		box-shadow: var(--_rich-text-editor-popup-box-shadow);
		background-color: var(--_rich-text-editor-popup-background-color);
	}

	/* The .cm-tooltip prefix matches CodeMirror's specificity, so these beat its
	   monospace font and cramped rows. */
	:host .cm-tooltip.cm-tooltip-autocomplete > ul {
		box-sizing: border-box;
		margin: 0;
		padding: var(--_rich-text-editor-popup-padding);
		min-width: var(--_rich-text-editor-popup-min-width);
		max-width: var(--_rich-text-editor-popup-max-width);
		max-height: var(--_rich-text-editor-popup-max-height);
		font-family: var(--_rich-text-editor-popup-font-family);
		font-size: var(--_rich-text-editor-popup-font-size);
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li {
		box-sizing: border-box;
		display: flex;
		border-radius: var(--_rich-text-editor-popup-row-corner-radius);
		min-height: var(--_rich-text-editor-popup-row-min-height);
		padding: var(--_rich-text-editor-popup-row-padding-block) var(--_rich-text-editor-popup-row-padding-inline);
		align-items: center;
		gap: var(--_rich-text-editor-popup-row-gap);
		--context-content-color: var(--_rich-text-editor-popup-row-content-color);
		color: var(--_rich-text-editor-popup-row-content-color);
		cursor: default;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li > :is(nldd-avatar, nldd-icon, .cm-nldd-symbol) {
		flex: none;
	}

	/* A long supporting text gives way first: the text is what you choose. */
	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li > :is(.cm-completionLabel, .cm-completionDetail) {
		overflow: hidden;
		min-width: 0;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li > .cm-completionLabel {
		flex: 0 1 auto;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li > .cm-completionDetail {
		flex: 0 10000 auto;
	}

	:host .cm-nldd-symbol {
		display: inline-flex;
		inline-size: var(--_rich-text-editor-popup-symbol-size);
		justify-content: center;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li.cm-nldd-row-avatar {
		display: grid;
		min-height: var(--_rich-text-editor-popup-avatar-row-min-height);
		grid-template-columns: auto minmax(0, 1fr);
		align-content: center;
		row-gap: 0;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li.cm-nldd-row-avatar > nldd-avatar {
		grid-row: span 2;
		align-self: center;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li.cm-nldd-row-avatar > .cm-completionLabel {
		grid-column: 2;
		font: var(--_rich-text-editor-popup-text-font);
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li.cm-nldd-row-avatar > .cm-completionDetail {
		grid-column: 2;
		margin-left: 0;
		font: var(--_rich-text-editor-popup-supporting-text-font);
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected] {
		background-color: var(--_rich-text-editor-popup-row-is-highlighted-background-color);
		--context-content-color: var(--_rich-text-editor-popup-row-is-highlighted-content-color);
		color: var(--_rich-text-editor-popup-row-is-highlighted-content-color);
	}

	/* CodeMirror keeps the keyboard choice selected under the pointer, so hover
	   gets a quieter look and only on the other rows. */
	@media (hover: hover) {
		:host .cm-tooltip.cm-tooltip-autocomplete > ul > li:not([aria-selected]):hover {
			background-color: var(--_rich-text-editor-popup-row-is-hovered-background-color);
			--context-content-color: var(--_rich-text-editor-popup-row-is-hovered-content-color);
			color: var(--_rich-text-editor-popup-row-is-hovered-content-color);
		}
	}

	:host .cm-completionDetail {
		margin-left: auto;
		--context-content-color: var(--_rich-text-editor-popup-supporting-text-color);
		color: var(--_rich-text-editor-popup-supporting-text-color);
		font-style: normal;
	}

	:host .cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionDetail {
		color: inherit;
	}

	:host .cm-nldd-typeahead-status {
		${visuallyHidden}
	}

	:host .cm-tooltip.cm-nldd-typeahead-empty {
		min-width: var(--_rich-text-editor-popup-min-width);
		max-width: var(--_rich-text-editor-popup-message-max-width);
		padding: var(--_rich-text-editor-popup-message-padding-block) var(--_rich-text-editor-popup-message-padding-inline);
		--context-content-color: var(--_rich-text-editor-popup-message-color);
		color: var(--_rich-text-editor-popup-message-color);
		font-family: var(--_rich-text-editor-popup-font-family);
		font-size: var(--_rich-text-editor-popup-font-size);
	}


	/* # Annotation overlay
	   A light body tint marks the annotated text; a solid badge (the nub) sits at
	   the end carrying the count, the cue that does not rest on color. One role
	   for all annotations — the type is communicated by the consumer's pane. */

	/* One cohesive yellow block: the light tint with rounded corners and a reserved
	   space on the right for the solid nub (which lives inside this run, so it
	   shares the tint and wraps with the text). box-decoration-break keeps the
	   tint + rounding on every wrapped fragment; padding-block extends the tint
	   without growing the line (vertical padding on an inline box is visual only). */
	.cm-annotation {
		background-color: var(--_rich-text-editor-annotation-token-background-color);
		border-radius: var(--_rich-text-editor-token-corner-radius);
		padding-block: var(--_rich-text-editor-token-block-padding-fit);
		/* Right space mirrors the badge's vertical inset (token height minus the badge,
		   halved), so the badge sits equally clear of the top, bottom and right edges.
		   Token height is max(1.2em text box, 1lh); the badge height in token units is
		   its box × its font scale. */
		padding-inline: var(--_rich-text-editor-token-inline-padding)
			max(0em, (max(1.2em, 1lh) - var(--_rich-text-editor-annotation-badge-size) * var(--_rich-text-editor-annotation-badge-font-scale)) / 2);
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}

	/* The annotated text's last word plus the badge, kept on one line so the badge
	   never wraps onto a line by itself. Only this tail is nowrap; earlier words in a
	   long annotation still wrap normally. :host to beat CM's own white-space rule. */
	:host .cm-annotation-tail {
		white-space: nowrap;
	}

	/* Selected annotation text in a darker yellow: the whole annotation
	   (.cm-annotation.is-selected) or a slice of a partly-selected one (nested,
	   .cm-annotation .is-selected). drawSelection's layer sits behind the tint, so
	   this stands in for the hidden selection; the text takes the strongest
	   content color. */
	.cm-annotation.is-selected,
	.cm-annotation .is-selected {
		background-color: var(--_rich-text-editor-annotation-token-is-selected-background-color);
		--context-content-color: var(--_rich-text-editor-annotation-token-is-selected-content-color);
		color: var(--_rich-text-editor-annotation-token-is-selected-content-color);
	}

	.cm-content ::selection {
		--context-content-color: var(--_rich-text-editor-selection-content-color);
		color: var(--_rich-text-editor-selection-content-color);
	}

	.cm-annotation ::selection {
		--context-content-color: var(--_rich-text-editor-annotation-token-is-selected-content-color);
		color: var(--_rich-text-editor-annotation-token-is-selected-content-color);
	}

	.cm-annotation-badge {
		box-sizing: border-box;
		display: inline-flex;
		position: relative;
		align-items: center;
		justify-content: center;
		min-width: var(--_rich-text-editor-annotation-badge-size);
		height: var(--_rich-text-editor-annotation-badge-size);
		margin-inline: 0.4em 0;
		padding-inline: 0.3em;
		border: 0;
		border-radius: var(--primitives-corner-radius-full);
		background-color: var(--_rich-text-editor-annotation-token-badge-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-annotation-token-badge-highlight-border-color);
		--context-content-color: var(--_rich-text-editor-annotation-token-badge-content-color);
		color: var(--_rich-text-editor-annotation-token-badge-content-color);
		/* vertical-align: middle lands the nub ~1px below the text's em-box center, and
		   the optical middle of the ink sits higher again, so it reads low; nudge up onto
		   it. The em is the badge's own (scaled-down) font size, so the value is larger
		   than it looks and scales with the token in headings. */
		vertical-align: middle;
		transform: translateY(-0.11em);
		font-family: var(--_rich-text-editor-annotation-badge-font-family);
		font-size: calc(var(--_rich-text-editor-annotation-badge-font-scale) * 1em);
		font-weight: 700;
		line-height: 1;
		cursor: default;
	}

	/* Enlarges the badge's hit area into the reserved space around it. */
	.cm-annotation-badge::before {
		content: '';
		position: absolute;
		inset-block: -0.3em;
		inset-inline: -0.55em -0.45em;
	}

	@media (hover: hover) {
		.cm-annotation-badge:hover {
			background-color: var(--_rich-text-editor-annotation-token-badge-is-hovered-background-color);
			box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-annotation-token-badge-is-hovered-highlight-border-color);
		}
	}

	.cm-annotation-badge:active {
		background-color: var(--_rich-text-editor-annotation-token-badge-is-active-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-annotation-token-badge-is-active-highlight-border-color);
	}

	/* The nub darkens with the block only when the whole annotation is selected (full
	   mark) or the slice covering it is (a selection running through the badge). */
	.cm-annotation.is-selected .cm-annotation-badge,
	.cm-annotation .is-selected .cm-annotation-badge {
		background-color: var(--_rich-text-editor-annotation-token-is-selected-badge-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-annotation-token-is-selected-badge-highlight-border-color);
	}

	.cm-annotation-badge:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.cm-annotation-badge:focus:not(:focus-visible) {
		outline: none;
	}

	@media (forced-colors: active) {
		.cm-annotation,
		.cm-md-mention-token {
			outline: 1px solid currentColor;
		}
	}

	/* Drop cursor shown while dragging selected text to a new spot. An absolutely
	   positioned overlay (not an inline widget), so it never splits an annotation it
	   lands inside. A thin surface-colored halo keeps the accent bar clearly visible
	   over tinted tokens too. Left/top/height are set by the drop-cursor plugin. */
	.cm-drag-and-drop-cursor {
		position: absolute;
		width: var(--primitives-border-width-regular);
		border-radius: var(--primitives-border-width-thin);
		background-color: var(--_rich-text-editor-drop-cursor-color);
		box-shadow: 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-drop-cursor-ring-color);
		pointer-events: none;
		z-index: 4;
	}

	.cm-drag-ghost {
		position: fixed;
		inset: auto;
		margin: 0;
		border: none;
		max-width: 24ch;
		padding: 0 var(--primitives-space-4);
		border-radius: var(--_rich-text-editor-token-corner-radius);
		background-color: var(--_rich-text-editor-drag-ghost-background-color);
		--context-content-color: var(--_rich-text-editor-content-color);
		color: var(--_rich-text-editor-content-color);
		font: var(--_rich-text-editor-font);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		opacity: 0.65;
		pointer-events: none;
	}

	.cm-link-badge {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-inline: var(--_rich-text-editor-link-badge-gap);
		min-width: var(--_rich-text-editor-link-badge-size);
		height: var(--_rich-text-editor-link-badge-size);
		border-radius: var(--primitives-corner-radius-full);
		background-color: var(--_rich-text-editor-link-badge-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-link-badge-highlight-border-color);
		--context-content-color: var(--_rich-text-editor-link-badge-content-color);
		color: var(--_rich-text-editor-link-badge-content-color);
		/* Match the annotation nub's optical centering next to the ink. */
		vertical-align: middle;
		transform: translateY(-0.05em);
		text-decoration: none;
		cursor: pointer;
	}

	@media (hover: hover) {
		.cm-link-badge:hover {
			background-color: var(--_rich-text-editor-link-badge-is-hovered-background-color);
			box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-link-badge-is-hovered-highlight-border-color);
		}
	}

	.cm-link-badge:active {
		background-color: var(--_rich-text-editor-link-badge-is-active-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_rich-text-editor-link-badge-is-active-highlight-border-color);
	}

	.cm-link-badge__icon {
		display: flex;
		flex: none;
		width: calc(0.65 * var(--_rich-text-editor-link-badge-size));
		height: calc(0.65 * var(--_rich-text-editor-link-badge-size));
	}

	.cm-link-badge:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.cm-link-badge:focus:not(:focus-visible) {
		outline: none;
	}
`;
