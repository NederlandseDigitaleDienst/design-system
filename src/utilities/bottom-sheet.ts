import { css, unsafeCSS, type CSSResult } from 'lit';
import { surfaceContent } from './surface-content.js';
import { queryBreakpoints } from './breakpoints.js';

const smMax = unsafeCSS(queryBreakpoints.smMax);

/**
 * The dialog of an overlay that slides up from the bottom of a small screen: its
 * surface, the backdrop, and on sm the place at the bottom with the animation.
 * What it is on a wider screen, its height and what scrolls stay with the
 * component.
 *
 * `block` is the class of the `<dialog>`, which needs the local variable
 * `-background-color`. Put it before the component's own rules for that class.
 */
export function bottomSheet(block: string): CSSResult {
	const b = unsafeCSS(block);
	return css`
	@keyframes bottom-sheet-slide-in {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}

	@keyframes bottom-sheet-slide-out {
		from { transform: translateY(0); }
		to { transform: translateY(100%); }
	}

	/* Where the layout context of the app ends: the overlay scrolls itself and
	   starts at its own top edge. See findScrollModeProvider for the other half. */
	.${b} {
		--context-scroll-mode: nested;
		--context-inset-top: 0px;
		--context-inset-bottom: 0px;
		--context-background-color: var(--_${b}-background-color);
		${surfaceContent}
		box-sizing: border-box;
		display: flex;
		position: fixed;
		margin: 0;
		outline: none;
		border: none;
		box-shadow: var(--semantics-overlays-box-shadow);
		background-color: var(--_${b}-background-color);
		padding: 0;
		flex-direction: column;

		@media (max-width: ${smMax}) {
			inset: auto 0 0 0;
			border-radius: var(--semantics-overlays-corner-radius) var(--semantics-overlays-corner-radius) 0 0;
			width: 100%;
			max-width: 100%;

			&[open] {
				animation: bottom-sheet-slide-in var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) backwards;
			}

			&.is-closing {
				animation: bottom-sheet-slide-out var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) both;
			}
		}
	}

	.${b}:not([open]) {
		display: none;
	}

	.${b}::backdrop {
		background-color: var(--semantics-overlays-backdrop-color);
	}

	/* Important, to win from every animation the component adds for a wider screen. */
	@media (prefers-reduced-motion: reduce) {
		.${b}[open],
		.${b}.is-closing {
			animation: none !important;
		}
	}`;
}
