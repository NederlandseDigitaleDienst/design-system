import { css } from 'lit';
import { surfaceContent } from '../../../utilities/surface-content.js';

export const pageStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_page-background-color: var(--context-background-color);
		--_page-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_page-focus-ring-outline-offset: calc(-2 * var(--primitives-border-width-regular));
		/* The insets this page arrived with, parked before it adds its own:
		   republishing --context-inset-top on the element it reads from would be
		   a cycle. */
		--_page-outer-inset-top: var(--context-inset-top, 0px);
		--_page-outer-inset-bottom: var(--context-inset-bottom, 0px);
		--_page-header-height: 0px;
		--_page-header-scrolled-height: 0px;
		--_page-footer-height: 0px;
		--_page-fade-size: var(--primitives-space-24);
		--_page-scroll-padding-top: 0px;
		--_page-scroll-padding-bottom: 0px;
		--_page-header-full-height: 0px;
		--_page-header-growth: 0px;
		/* Set from JS while the page owns the scroller. initial, not a length, so
		   the fallback stands when the document scrolls instead. */
		--_page-scroll-height: initial;

		display: flex;
		background-color: var(--_page-background-color);
		width: 100%;
		height: 100%;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;
		flex-direction: column;
		/* New stacking context so descendant z-index (e.g. list-item
		 * sticky/elevated layers) can't paint over the page's scrollbar. */
		isolation: isolate;
	}

	:host([hidden]) {
		display: none;
	}

	:host([background="base"]) {
		--context-background-color: var(--semantics-surfaces-base-background-color);
		${surfaceContent}
		--_page-background-color: var(--context-background-color);
	}

	:host([background="tinted"]) {
		--context-background-color: var(--semantics-surfaces-tinted-background-color);
		${surfaceContent}
		--_page-background-color: var(--context-background-color);
	}

	/* Overflow hidden prevents content from escaping the scroll wrapper.
	   Overlays inside slotted content should use popover, dialog, or
	   position: fixed to render in the top layer. */
	:host([sticky-header]),
	:host([sticky-footer]) {
		position: relative;
		overflow: hidden;
	}

	/* Root-scroll mode: the DOCUMENT scrolls (see nldd-shell), not the page.
	   The page stops owning an inner scroll container and its sticky-header/footer
	   stick against the document, offset by the insets above and below
	   (--context-inset-top/bottom, published by any bars outside the page). The mode is derived upstream and
	   delivered as --context-scroll-mode; nldd-page reflects it to [data-scroll]
	   so these (higher-specificity, later) rules win over the nested ones. */
	:host([data-scroll="root"]) {
		height: auto;
		overflow: visible;
		overscroll-behavior: auto;
	}

	/* Undo the nested-mode clip — the document is the scroller now. */
	:host([data-scroll="root"][sticky-header]),
	:host([data-scroll="root"][sticky-footer]) {
		overflow: visible;
	}


	/* # Block */

	.page {
		display: flex;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
	}

	/* Root-scroll mode: no inner scroller; content-sized (flex-shrink:0) so the
	   sticky header/footer's containing block spans the whole document rather
	   than being squeezed to a definite ancestor height.

	   Content-sized costs the page its floor, though: nested mode inherits one
	   from the pane it stretches inside, and here there is nothing to stretch in.
	   A short page would end where its content ends and leave anything after it
	   (an nldd-page-footer, say) stranded mid-viewport. The minimum restores that
	   floor without pinning: longer content still pushes past it. */
	:host([data-scroll="root"]) .page {
		overflow: visible;
		flex-shrink: 0;
		min-height: calc(100dvh - var(--context-inset-top, 0px) - var(--context-inset-bottom, 0px));
	}


	/* # Elements */

	.page__header {
		position: relative;
		flex-shrink: 0;
	}

	/* A split view hides the back button of a pane whose previous pane is in view; a step goes back to a page in the same pane. */
	:host([parent]) .page__header {
		--context-back-button-display: flex;
	}

	:host([sticky-header]) .page__header {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 1;
		background-color: color-mix(in srgb, var(--_page-background-color) 95%, transparent);
	}

	:host([sticky-header]) .page__header::after {
		content: '';
		position: absolute;
		/* Behind the header's own content, not over it: the header has z-index 1
		   and so its own stacking context, which keeps this inside it — above the
		   header's background, below whatever is slotted in. Without it the fade
		   paints last and covers anything that reaches past the header's bottom
		   edge, such as the focus ring of a field sitting flush against it. */
		z-index: -1;
		top: 100%;
		left: 0;
		right: 0;
		opacity: 0;
		background: linear-gradient(to bottom, color-mix(in srgb, var(--_page-background-color) 95%, transparent), transparent);
		pointer-events: none;
		height: var(--_page-fade-size);
		transition: opacity var(--primitives-transition-duration-medium) var(--primitives-transition-easing-default);
	}

	:host([sticky-header]) .page__header.is-scrolled::after {
		opacity: 1;
	}

	/* Root-scroll mode: sticky against the document instead of absolute-over-a-
	   nested-scroller. Being in normal flow it reserves its own space, so no
	   ResizeObserver padding is needed. What a title bar grows by lies over the
	   content. left/right revert to auto: those insets
	   only mattered for the absolute overlay. */
	:host([data-scroll="root"][sticky-header]) .page__header {
		position: sticky;
		top: var(--context-inset-top, 0px);
		left: auto;
		right: auto;
		margin-bottom: calc(-1 * var(--_page-header-growth));
	}

	/* The page adds its own bars to the insets it inherited, so sticky content
	   inside clears them without knowing a number. The header sits outside this
	   element and keeps the value without itself in it. */
	.page__scroll {
		--context-inset-top: calc(var(--_page-outer-inset-top) + var(--_page-header-height));
		--context-inset-bottom: calc(var(--_page-outer-inset-bottom) + var(--_page-footer-height));
		/* The height sticky content can cap itself on: the page's own scroller,
		   or the viewport while the document scrolls. */
		--context-scroller-height: var(--_page-scroll-height, 100dvh);

		display: flex;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
	}

	:host(:focus-visible),
	.page__scroll:focus-visible {
		outline: var(--_page-focus-ring-outline);
		outline-offset: var(--_page-focus-ring-outline-offset);
	}

	/* Nested scrolling: a sticky child is measured against this element, so the
	   bars above the page fall outside it and only its own header counts. A
	   sticky footer stands below it. */
	:host([sticky-header]) {
		--_page-scroll-padding-top: calc(var(--_page-header-scrolled-height) + var(--_page-fade-size));
	}

	:host([sticky-footer]) {
		--_page-scroll-padding-bottom: var(--_page-fade-size);
	}

	/* Focus scrolled into view clears the sticky bars and their fades (WCAG 2.4.11). */
	:host(:not([data-scroll="root"])),
	:host(:not([data-scroll="root"])) .page__scroll {
		scroll-padding-top: var(--_page-scroll-padding-top);
		scroll-padding-bottom: var(--_page-scroll-padding-bottom);
	}

	:host(:not([data-scroll="root"])) .page__scroll {
		--context-inset-top: var(--_page-header-height);
		--context-inset-bottom: 0px;
		padding-top: var(--_page-header-full-height);
	}

	:host([sticky-header]) .page__scroll,
	:host([sticky-footer]) .page__scroll {
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;
	}

	/* Root-scroll mode: content-sized, no inner scroller (see the .page rule). */
	:host([data-scroll="root"]) .page__scroll {
		overflow: visible;
		flex-shrink: 0;
	}

	.page__main {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
	}

	/* Measured, not seen: the height is the scroll padding the document needs at
	   the top, the width the one at the bottom. */
	.page__scroll-padding {
		display: none;
		position: absolute;
		visibility: hidden;
		pointer-events: none;
		width: calc(var(--_page-outer-inset-bottom) + var(--_page-footer-height) + var(--_page-scroll-padding-bottom));
		height: calc(var(--_page-outer-inset-top) + var(--_page-scroll-padding-top));
	}

	:host([data-scroll="root"]) .page__scroll-padding {
		display: block;
	}

	.page__footer {
		position: relative;
		flex-shrink: 0;
	}

	:host([sticky-footer]) .page__footer {
		z-index: 1;
		background-color: color-mix(in srgb, var(--_page-background-color) 95%, transparent);
	}

	:host([sticky-footer]) .page__footer::before {
		content: '';
		position: absolute;
		bottom: 100%;
		left: 0;
		right: 0;
		background: linear-gradient(to top, color-mix(in srgb, var(--_page-background-color) 95%, transparent), transparent);
		pointer-events: none;
		height: var(--_page-fade-size);
		transition: opacity var(--primitives-transition-duration-medium) var(--primitives-transition-easing-default);
	}

	:host([sticky-footer]) .page__footer.is-at-end::before {
		opacity: 0;
	}

	:host([data-scroll="root"][sticky-footer]) .page__footer {
		position: sticky;
		bottom: var(--_page-outer-inset-bottom);
	}
`;
