import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { linksFollowContent } from '../../../utilities/surface-content.js';
import { wrapUiText } from '../../../utilities/text-wrap.js';

export const tooltipStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_tooltip-hide-duration: var(--primitives-transition-duration-fast);
		--_tooltip-show-duration: var(--primitives-transition-duration-fast);
		--_tooltip-max-width: var(--primitives-area-280);
		--_tooltip-z-index: 10000;
		--_tooltip-show-delay: 700ms;
		--_tooltip-box-shadow: var(--semantics-tooltips-box-shadow);
		--_tooltip-background-color: var(--semantics-tooltips-background-color);
		--_tooltip-content-color: var(--semantics-tooltips-content-color);
		--_tooltip-secondary-color: var(--semantics-tooltips-content-secondary-color);
		--_tooltip-corner-radius: var(--semantics-tooltips-corner-radius);
		--_tooltip-padding-block: var(--semantics-tooltips-padding-block);
		--_tooltip-padding-inline: var(--semantics-tooltips-padding-inline);
		--_tooltip-font: var(--semantics-tooltips-font);
		--_tooltip-shortcut-gap: var(--primitives-space-4);
		--_tooltip-hide-delay: 50; /* unitless ms, read by JavaScript */
		--_tooltip-offset: 4; /* px, unitless — read by JS */
		--_tooltip-shift-padding: 8; /* px, unitless — read by JS */

		${inheritedTextReset}
		display: contents;
	}

	:host([timing="instant"]) {
		--_tooltip-hide-duration: 0s;
		--_tooltip-show-duration: 0s;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	/* A parent whose triggers sit close together sets
	   --context-tooltip-pointer-events to none, so a click on the tooltip
	   reaches the control underneath. Unset, the tooltip inherits as before. */
	.tooltip {
		pointer-events: var(--context-tooltip-pointer-events);
		position: fixed;
		white-space: normal;
		opacity: 0;
		margin: 0;
		border: none;
		background: none;
		padding: 0;
		transition:
			opacity var(--_tooltip-hide-duration) ease,
			display var(--_tooltip-hide-duration) allow-discrete,
			overlay var(--_tooltip-hide-duration) allow-discrete;
	}

	.tooltip:popover-open {
		opacity: 1;
		transition:
			opacity var(--_tooltip-show-duration) ease,
			display var(--_tooltip-show-duration) allow-discrete,
			overlay var(--_tooltip-show-duration) allow-discrete;
	}

	/* Stay invisible (no fade) until Floating UI has placed it, so the fade-in plays at
	   the final position rather than flashing at the popover's default spot. The
	   positioned attribute is set once _updatePosition writes the coordinates. */
	.tooltip:popover-open:not([positioned]) {
		/* visibility (like nldd-menu/nldd-popover) keeps the not-yet-placed tooltip out
		   of hit-testing at its stale default spot; opacity still drives the fade. */
		visibility: hidden;
		opacity: 0;
		transition: none;
	}

	.tooltip[reference-hidden] {
		visibility: hidden;
	}

	@starting-style {
		.tooltip:popover-open {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tooltip,
		.tooltip.is-visible,
		.tooltip.is-focus-visible {
			transition: none;
		}
	}


	/* ## Tooltip body */

	.tooltip__body {
		--context-background-color: var(--_tooltip-background-color);
		--context-content-color: var(--_tooltip-content-color);
		--context-content-secondary-color: var(--_tooltip-secondary-color);
		${linksFollowContent}
		--context-content-accent-color: var(--_tooltip-content-color);
		--context-content-success-color: var(--_tooltip-content-color);
		--context-content-warning-color: var(--_tooltip-content-color);
		--context-content-critical-color: var(--_tooltip-content-color);
		display: flex;
		border-radius: var(--_tooltip-corner-radius);
		box-shadow: var(--_tooltip-box-shadow);
		background-color: var(--_tooltip-background-color);
		width: max-content;
		max-width: var(--_tooltip-max-width);
		padding-block: var(--_tooltip-padding-block);
		padding-inline: var(--_tooltip-padding-inline);
		flex-wrap: wrap;
		column-gap: var(--_tooltip-shortcut-gap);
		align-items: baseline;
		color: var(--_tooltip-content-color);
		font: var(--_tooltip-font);
	}

	.tooltip__text {
		min-width: 0;
		${wrapUiText}
		text-wrap: pretty;
	}

	.tooltip__shortcut {
		white-space: nowrap;
	}

	/* The shortcut hides itself here, and its parentheses go with it. */
	@media (any-hover: none) {
		.tooltip__shortcut {
			display: none;
		}
	}

	@media (forced-colors: active) {
		.tooltip__body {
			border: 1px solid CanvasText;
		}
	}
`;
