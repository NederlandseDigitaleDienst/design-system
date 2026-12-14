import { css, unsafeCSS } from 'lit';
import { scrollFade } from '../../../assets/styles/scroll-fade.js';
import { surfaceContent } from '../../../assets/styles/shadow-resets.js';
import { queryBreakpoints } from '../../../assets/styles/breakpoints.js';

const smMax = unsafeCSS(queryBreakpoints.smMax);
const mdMin = unsafeCSS(queryBreakpoints.mdMin);

/* Beside its anchor: on md and up, and on sm with `sm-anchored`. */
const anchored = css`
	--context-title-bar-display: none;

	position: absolute;
	inset: unset;
	border-radius: var(--semantics-overlays-corner-radius);
	width: var(--_popover-default-width);
	max-width: calc(100vw - var(--semantics-overlays-inset) * 2);
	max-height: var(--_popover-max-height);
`;

export const popoverStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_popover-background-color: var(--semantics-surfaces-base-background-color);
		--_popover-max-height: calc(100vh - var(--semantics-overlays-inset) * 2);
		--_popover-default-width: var(--primitives-area-320);
		--context-background-color: var(--_popover-background-color);
		${surfaceContent}

		margin: 0;
		outline: none;
		border: none;
		box-shadow: var(--semantics-overlays-box-shadow);
		background-color: var(--_popover-background-color);
		overflow: hidden;
		padding: 0;
		isolation: isolate;
		/* Selectable again under a trigger that switches selection off for itself
		   and everything in it, as nldd-button and nldd-menu-bar-item do. */
		-webkit-user-select: text;
		user-select: text;

		@media (max-width: ${smMax}) {
			position: fixed;
			inset: auto 0 0 0;
			border-radius: var(--semantics-overlays-corner-radius) var(--semantics-overlays-corner-radius) 0 0;
			width: 100%;
			max-width: 100%;
			max-height: calc(100dvh - var(--semantics-sheets-bottom-top-inset));
			transform: translateY(100%);
			transition:
				transform var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default),
				display var(--semantics-sheets-bottom-animation-duration) allow-discrete,
				overlay var(--semantics-sheets-bottom-animation-duration) allow-discrete;
		}

		@media (min-width: ${mdMin}) {
			${anchored}
		}
	}

	:host([sm-anchored]) {
		@media (max-width: ${smMax}) {
			${anchored}
			transform: none;
			transition: none;
		}
	}

	/* A column, as in nldd-sheet, so a page inside shrinks to the height limit
	   and scrolls itself, keeping a sticky header in view. Only while open:
	   closed, the popover API hides it with display. */
	:host(:popover-open) {
		display: flex;
		flex-direction: column;
	}

	:host([hidden]) {
		display: none;
	}

	:host([md-title-bar]) {
		--context-title-bar-display: initial;
	}

	/* # Elements */

	.popover__scroller {
		display: flex;
		border-radius: inherit;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
		overflow: auto;
	}

	::slotted(nldd-page) {
		min-height: 0;
		flex-shrink: 1;
	}

	:host(:not(:popover-open)) {
		display: none;
	}

	/* Beside its anchor: hide the popover between opening and being placed by Floating UI,
	   so it never flashes at the popover's default position. visibility (not display)
	   keeps it laid out so its size can be measured. The bottom sheet is CSS-animated
	   and positioned, so it is excluded. The positioned attribute is set once
	   reposition() finishes and cleared on every re-open. */
	@media (min-width: ${mdMin}) {
		:host(:popover-open:not([positioned])) {
			visibility: hidden;
		}
	}

	:host([sm-anchored]:popover-open:not([positioned])) {
		visibility: hidden;
	}

	:host(:focus-visible:not(.is-pointer-focus)) {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow), var(--semantics-overlays-box-shadow);
	}

	:host(:popover-open:not([sm-anchored])) {
		@media (max-width: ${smMax}) {
			transform: translateY(0);

			@starting-style {
				transform: translateY(100%);
			}
		}
	}

	:host(:popover-open[data-closing]:not([sm-anchored])) {
		@media (max-width: ${smMax}) {
			transform: translateY(100%);
		}
	}

	:host(:not([sm-anchored]))::backdrop {
		@media (max-width: ${smMax}) {
			background-color: var(--semantics-overlays-backdrop-color);
		}
	}

	:host([sm-full-height]:not([sm-anchored])) {
		@media (max-width: ${smMax}) {
			height: calc(100dvh - var(--semantics-sheets-bottom-top-inset));
		}
	}

	/* Top-level safety net: transitions currently only exist in the sm
	   bottom-sheet rule, but this guard also disables any future
	   desktop-viewport animation for prefers-reduced-motion users. */
	@media (prefers-reduced-motion: reduce) {
		:host {
			transition: none;
		}
	}

	${scrollFade('.popover__scroller')}
`;
