import { css, unsafeCSS } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { queryBreakpoints } from '../../../utilities/breakpoints.js';

const smMax = unsafeCSS(queryBreakpoints.smMax);
const mdMin = unsafeCSS(queryBreakpoints.mdMin);

export const searchStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_search-background-color: var(--semantics-surfaces-base-background-color);
		--_search-width: var(--primitives-area-640);
		--_search-max-height: var(--primitives-area-640);
		--_search-viewport-inset: var(--primitives-space-44);
		--_search-top: max(12dvh, var(--_search-viewport-inset));
		--_search-keyboard-height: 0px;
		--_search-header-padding: var(--primitives-space-16);
		--_search-header-height: calc(var(--semantics-controls-md-min-size) + var(--_search-header-padding));
		--_search-header-gap: var(--primitives-space-8);
		--_search-header-z-index: 2;
		--_search-body-padding: var(--primitives-space-16);
		--_search-body-gap: var(--primitives-space-16);
		--_search-message-min-height: var(--primitives-area-160);
		--_search-fade-size: var(--primitives-space-24);
		--_search-end-fade-z-index: 1;
		--_search-scroll-to-top-z-index: 1;
		--_search-scroll-to-top-corner-radius: var(--semantics-controls-sm-corner-radius);

		/* On sm the keyboard covers the end of the sheet, from md the window is
		   shorter instead. */
		@media (max-width: ${smMax}) {
			--_search-covered-height: var(--_search-keyboard-height);
		}

		@media (min-width: ${mdMin}) {
			--_search-covered-height: 0px;
		}

		${inheritedTextReset}
		/* contents, not block: the dialog is position:fixed, and the trigger stands
		   where the search stands, as the flex or toolbar item it would be. */
		display: contents;
	}

	:host([hidden]) {
		display: none;
	}

	:host([placement="top"]) {
		--_search-top: 0px;
	}


	/* # Keyframes */

	@keyframes search-slide-in {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}

	@keyframes search-fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes search-slide-out {
		from { transform: translateY(0); }
		to { transform: translateY(100%); }
	}


	/* # Block */

	/* The dialog itself scrolls, so the scrollbar is at the edge of the overlay. */
	.search {
		--context-scroll-mode: nested;
		--context-inset-top: 0px;
		--context-inset-bottom: 0px;
		--context-background-color: var(--_search-background-color);
		${surfaceContent}
		box-sizing: border-box;
		display: flex;
		position: fixed;
		margin: 0;
		outline: none;
		border: none;
		box-shadow: var(--semantics-overlays-box-shadow);
		background-color: var(--_search-background-color);
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		scroll-padding-block: calc(var(--_search-header-height) + var(--_search-fade-size)) calc(var(--_search-covered-height) + var(--_search-fade-size));
		padding: 0;
		flex-direction: column;

		@media (max-width: ${smMax}) {
			inset: auto 0 0 0;
			border-radius: var(--semantics-overlays-corner-radius) var(--semantics-overlays-corner-radius) 0 0;
			width: 100%;
			max-width: 100%;
			height: calc(100dvh - var(--semantics-sheets-bottom-top-inset));
			max-height: none;

			&[open] {
				animation: search-slide-in var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) backwards;
			}

			&.is-closing {
				animation: search-slide-out var(--semantics-sheets-bottom-animation-duration) var(--primitives-transition-easing-default) both;
			}
		}

		@media (min-width: ${mdMin}) {
			inset: var(--_search-top) 0 auto 0;
			margin-inline: auto;
			border-radius: var(--semantics-overlays-corner-radius);
			width: var(--_search-width);
			max-width: calc(100vw - var(--_search-viewport-inset) * 2);
			height: auto;
			max-height: min(var(--_search-max-height), calc(100dvh - var(--_search-top) - var(--_search-viewport-inset) - var(--_search-keyboard-height)));
		}
	}

	:host([placement="top"]) .search {
		@media (min-width: ${mdMin}) {
			border-radius: 0 0 var(--semantics-overlays-corner-radius) var(--semantics-overlays-corner-radius);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.search[open],
		.search.is-closing {
			animation: none;
		}
	}

	.search:not([open]) {
		display: none;
	}

	.search::backdrop {
		background-color: var(--semantics-overlays-backdrop-color);
	}


	/* # Elements */

	.search__header {
		box-sizing: border-box;
		display: flex;
		position: sticky;
		top: 0;
		z-index: var(--_search-header-z-index);
		background-color: var(--_search-background-color);
		height: var(--_search-header-height);
		padding: var(--_search-header-padding) var(--_search-header-padding) 0;
		flex-shrink: 0;
		gap: var(--_search-header-gap);
		align-items: center;
	}

	/* Behind what is in the header, so the focus ring of the field, which reaches
	   past the header, stays on top. */
	.search__start-fade {
		position: absolute;
		top: 100%;
		right: 0;
		left: 0;
		z-index: -1;
		opacity: 0;
		background: linear-gradient(to bottom, var(--_search-background-color), transparent);
		pointer-events: none;
		height: var(--_search-fade-size);
	}

	/* No height of its own, so it does not make the content longer. */
	.search__end-fade {
		position: sticky;
		bottom: var(--_search-covered-height);
		z-index: var(--_search-end-fade-z-index);
		opacity: 0;
		pointer-events: none;
		height: 0;
		flex-shrink: 0;
	}

	.search__end-fade::before {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		background: linear-gradient(to top, var(--_search-background-color), transparent);
		height: var(--_search-fade-size);
	}

	/* As the mask in scroll-fade.ts, but in the color of the surface: the overlay
	   scrolls and paints itself, and a mask would take its surface along. */
	@supports (animation-timeline: scroll()) {
		.search__start-fade {
			animation: search-fade-in linear both;
			animation-timeline: scroll(nearest block);
			animation-range: 0 var(--_search-fade-size);
		}

		.search__end-fade {
			animation: search-fade-in linear both reverse;
			animation-timeline: scroll(nearest block);
			animation-range: calc(100% - var(--_search-fade-size)) 100%;
		}
	}

	.search__field {
		min-width: 0;
		flex-grow: 1;
	}

	.search__body {
		container-name: layout-container;
		container-type: inline-size;
		display: flex;
		padding: var(--_search-body-padding) var(--_search-body-padding) calc(var(--_search-body-padding) + var(--_search-covered-height));
		flex-grow: 1;
		flex-shrink: 0;
		flex-direction: column;
		gap: var(--_search-body-gap);
	}

	/* In the middle of what the sheet has left above the keyboard. */
	.search__loading,
	.search__suggestions.is-default,
	.search__empty {
		display: flex;
		flex-grow: 1;
		flex-direction: column;
		justify-content: center;
	}

	/* The window is as high as what is in it, and a line on its own looks lost.
	   The same for both, so it does not jump when loading ends in no results. */
	.search__loading,
	.search__empty {
		@media (min-width: ${mdMin}) {
			min-height: var(--_search-message-min-height);
		}
	}

	.search__filters[hidden],
	.search__results[hidden],
	.search__suggestions[hidden],
	.search__empty[hidden] {
		display: none;
	}

	/* The window is as high as what is in it, so without suggestions it is only
	   the field. The sheet has the room anyway, and there it says what to do. */
	.search__suggestions.is-default {
		@media (min-width: ${mdMin}) {
			display: none;
		}
	}

	.search__body.is-bare {
		@media (min-width: ${mdMin}) {
			padding-bottom: 0;
		}
	}

	.search__results {
		display: flex;
		flex-direction: column;
		gap: var(--_search-body-gap);
	}

	/* No height of its own, so it does not make the content longer. */
	.search__scroll-to-top {
		display: flex;
		position: sticky;
		bottom: calc(var(--_search-body-padding) + var(--_search-covered-height));
		z-index: var(--_search-scroll-to-top-z-index);
		pointer-events: none;
		height: 0;
		padding-inline: var(--_search-body-padding);
		flex-shrink: 0;
		align-items: flex-end;
		justify-content: flex-end;
	}

	.search__scroll-to-top[hidden] {
		display: none;
	}

	.search__scroll-to-top-button {
		border-radius: var(--_search-scroll-to-top-corner-radius);
		box-shadow: var(--semantics-overlays-box-shadow);
		background-color: var(--_search-background-color);
		pointer-events: auto;
	}

	.search__announcer {
		${visuallyHidden}
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		.search {
			border: 1px solid CanvasText;
		}
	}
`;
