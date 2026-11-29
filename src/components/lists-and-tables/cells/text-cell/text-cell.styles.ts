import { css } from 'lit';
import { hyphenateBodyText, wrapBodyText } from '../../../../assets/styles/text-wrap.js';
import { inheritedTextReset, slottedBlockReset } from '../../../../assets/styles/shadow-resets.js';

export const textCellStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_text-cell-width: auto;
		--_text-cell-min-width: 0;
		--_text-cell-max-width: none;
		--_text-cell-min-height: 0;
		--_text-cell-secondary-color: var(--context-content-secondary-color);
		--_text-cell-secondary-font: var(--primitives-font-body-xs-regular-tight);
		--_text-cell-align: start;
		--_text-cell-color: var(--context-content-color);
		--_text-cell-font: var(--primitives-font-body-md-regular-tight);

		${inheritedTextReset}
		${wrapBodyText}
		/* !important: shields the row padding from consumer universal resets, which beat normal :host declarations per CSS Scoping. */
		padding-block: var(--context-cell-padding-block, 0px) !important;
		display: flex;
		width: var(--_text-cell-width);
		min-width: var(--_text-cell-min-width);
		max-width: var(--_text-cell-max-width);
		min-height: var(--_text-cell-min-height);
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
		--_text-cell-min-width: var(--context-cell-min-width, var(--semantics-cells-min-width));

		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: 0;
	}

	:host([width="fit-content"]) {
		/* min-content rather than 0 as the floor: the cell gives way as soon as
		   the row is too narrow, but never past the width of its longest word,
		   so the text stays readable instead of breaking mid-word. */
		--_text-cell-min-width: min-content;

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
		flex-basis: var(--_text-cell-max-width);
	}

	:host([max-width][width="full"]),
	:host([max-width]:not([width])),
	:host([max-width][width=""]) {
		--_text-cell-min-width: min(var(--context-cell-min-width, var(--semantics-cells-min-width)), var(--_text-cell-max-width));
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
		--_text-cell-align: center;
		align-items: center;
	}

	:host([horizontal-alignment="right"]) {
		--_text-cell-align: right;
		align-items: flex-end;
	}


	/* # Size */

	:host([size="sm"]) {
		--_text-cell-secondary-font: var(--primitives-font-body-xxs-regular-tight);
		--_text-cell-font: var(--primitives-font-body-sm-regular-tight);
	}


	/* # Color */

	:host([color="secondary"]) {
		--_text-cell-color: var(--context-content-secondary-color);
	}

	:host([color="accent"]) {
		--_text-cell-secondary-color: var(--context-content-accent-color);
		--_text-cell-color: var(--context-content-accent-color);
	}

	:host([color="success"]) {
		--_text-cell-secondary-color: var(--context-content-success-color);
		--_text-cell-color: var(--context-content-success-color);
	}

	:host([color="warning"]) {
		--_text-cell-secondary-color: var(--context-content-warning-color);
		--_text-cell-color: var(--context-content-warning-color);
	}

	:host([color="critical"]) {
		--_text-cell-secondary-color: var(--context-content-critical-color);
		--_text-cell-color: var(--context-content-critical-color);
	}


	/* # Elements */

	.text-cell__overline {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_text-cell-align);
		--context-content-color: var(--_text-cell-secondary-color);
		color: var(--_text-cell-secondary-color);
		font: var(--_text-cell-secondary-font);
		text-wrap: pretty;
	}

	.text-cell__text {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_text-cell-align);
		--context-content-color: var(--_text-cell-color);
		color: var(--_text-cell-color);
		font: var(--_text-cell-font);
		text-wrap: pretty;
	}

	@media (forced-colors: active) {
		.text-cell__text {
			forced-color-adjust: none;
		}
	}

	.text-cell__supporting-text {
		margin: 0;
		min-width: 0;
		align-self: stretch;
		text-align: var(--_text-cell-align);
		--context-content-color: var(--_text-cell-secondary-color);
		color: var(--_text-cell-secondary-color);
		font: var(--_text-cell-secondary-font);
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
