import { css } from 'lit';
import { hyphenateBodyText, wrapBodyText } from '../../../../assets/styles/text-wrap.js';
import { inheritedTextReset, slottedBlockReset } from '../../../../assets/styles/shadow-resets.js';

export const titleCellStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_title-cell-width: auto;
		--_title-cell-min-width: 0;
		--_title-cell-max-width: none;
		--_title-cell-min-height: 0;
		--_title-cell-text-align: start;
		--_title-cell-secondary-color: var(--context-content-secondary-color);
		--_title-cell-color: var(--context-content-color);
		--_title-cell-font: var(--primitives-font-display-5-sm);

		${inheritedTextReset}
		${wrapBodyText}
		/* !important: shields the row padding from consumer universal resets, which beat normal :host declarations per CSS Scoping. */
		padding-block: var(--context-cell-padding-block, 0px) !important;
		display: flex;
		width: var(--_title-cell-width);
		min-width: var(--_title-cell-min-width);
		max-width: var(--_title-cell-max-width);
		min-height: var(--_title-cell-min-height);
		flex-direction: column;
		justify-content: center;
	}

	:host([hidden]) {
		display: none;
	}

	:host([hyphens]) {
		${hyphenateBodyText}
	}


	/* # Width */

	:host([width="full"]),
	:host(:not([width])),
	:host([width=""]) {
		--_title-cell-min-width: var(--context-cell-min-width, var(--semantics-cells-min-width));

		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: 0;
	}

	:host([width="fit-content"]) {
		/* min-content rather than 0 as the floor: the cell gives way as soon as
		   the row is too narrow, but never past the width of its longest word,
		   so the text stays readable instead of breaking mid-word. */
		--_title-cell-min-width: min-content;

		width: fit-content;
		flex-grow: 0;
		/* Shrinking is allowed: with flex-shrink: 0 the cell kept the width of
		   its text and pushed everything after it out of the row. */
		flex-shrink: 1;
		flex-basis: auto;
	}

	:host([width]:not([width="full"]):not([width="fit-content"]):not([width=""])) {
		flex-shrink: 0;
	}

	:host([max-width]) {
		flex-basis: var(--_title-cell-max-width);
	}

	:host([max-width][width="full"]),
	:host([max-width]:not([width])),
	:host([max-width][width=""]) {
		--_title-cell-min-width: min(var(--context-cell-min-width, var(--semantics-cells-min-width)), var(--_title-cell-max-width));
	}


	/* # Vertical alignment */

	/* "center" (default) stretches to the full row height then centers content;
	   use vertical-alignment="top" for strict top without a minimum height */

	:host([vertical-alignment="center"]),
	:host(:not([vertical-alignment])) {
		align-self: stretch;
	}

	:host([vertical-alignment="top"]) {
		align-self: flex-start;
	}

	:host([vertical-alignment="bottom"]) {
		align-self: flex-end;
	}


	/* # Horizontal alignment */

	:host([horizontal-alignment="left"]),
	:host(:not([horizontal-alignment])) {
		align-items: flex-start;
	}

	:host([horizontal-alignment="center"]) {
		--_title-cell-text-align: center;
		align-items: center;
	}

	:host([horizontal-alignment="right"]) {
		--_title-cell-text-align: right;
		align-items: flex-end;
	}


	/* # Size */

	:host([size="display-1"]) {
		--_title-cell-font: var(--primitives-font-display-1-sm);
	}

	:host([size="display-2"]) {
		--_title-cell-font: var(--primitives-font-display-2-sm);
	}

	:host([size="display-3"]) {
		--_title-cell-font: var(--primitives-font-display-3-sm);
	}

	:host([size="display-4"]) {
		--_title-cell-font: var(--primitives-font-display-4-sm);
	}

	:host([size="display-6"]) {
		--_title-cell-font: var(--primitives-font-display-6-sm);
	}


	/* # Color */

	:host([color="secondary"]) {
		--_title-cell-color: var(--context-content-secondary-color);
	}

	:host([color="accent"]) {
		--_title-cell-secondary-color: var(--context-content-accent-color);
		--_title-cell-color: var(--context-content-accent-color);
	}

	:host([color="success"]) {
		--_title-cell-secondary-color: var(--context-content-success-color);
		--_title-cell-color: var(--context-content-success-color);
	}

	:host([color="warning"]) {
		--_title-cell-secondary-color: var(--context-content-warning-color);
		--_title-cell-color: var(--context-content-warning-color);
	}

	:host([color="critical"]) {
		--_title-cell-secondary-color: var(--context-content-critical-color);
		--_title-cell-color: var(--context-content-critical-color);
	}


	/* # Elements */

	.title-cell__overline {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_title-cell-text-align);
		--context-content-color: var(--_title-cell-secondary-color);
		color: var(--_title-cell-secondary-color);
		font: var(--primitives-font-body-xs-regular-tight);
		text-wrap: pretty;
	}

	/* Balanced, not pretty: a title is a handful of words, and evening out the
	   lines keeps a two-line one from being a full line plus one word. Running
	   text is nldd-text-cell's job, and there pretty is the right rule. */
	.title-cell__title {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_title-cell-text-align);
		--context-content-color: var(--_title-cell-color);
		color: var(--_title-cell-color);
		font: var(--_title-cell-font);
		text-wrap: balance;
	}

	@media (forced-colors: active) {
		.title-cell__title {
			forced-color-adjust: none;
		}
	}

	.title-cell__supporting-text {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_title-cell-text-align);
		--context-content-color: var(--_title-cell-secondary-color);
		color: var(--_title-cell-secondary-color);
		font: var(--primitives-font-body-sm-regular-tight);
		text-wrap: pretty;
	}

	::slotted(:is(p, h1, h2, h3, h4, h5, h6)) {
		${slottedBlockReset}
	}

	/* An nldd-text in a slot takes the text style of the region, as a <p>
	   does, and keeps its inline styles (a link, code, bold). all: revert
	   drops its own size, color and measure; the region's font, color and
	   hyphenation reach it by inheritance, before nldd-text is defined. */
	::slotted(nldd-text) {
		${slottedBlockReset}
	}

	::slotted(nldd-text:not([hidden])) {
		display: block !important;
	}

	/* all: revert also drops what hides an element with hidden. */
	::slotted(nldd-text[hidden]) {
		display: none !important;
	}
`;
