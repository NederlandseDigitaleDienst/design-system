import { css, unsafeCSS, type CSSResult } from 'lit';

/**
 * The fades of an overlay that scrolls as a whole: under its sticky header once
 * you have scrolled, and at the end while there is more. As `scrollFadeMask`,
 * but in the color of the surface: such an overlay paints itself, and a mask
 * would take its surface along.
 *
 * `block` is the BEM block of the overlay. It needs `__start-fade` as the last
 * child of the sticky header and `__end-fade` as the last child of what
 * scrolls, and the local variables `-background-color`, `-fade-size`,
 * `-end-fade-z-index` and `-covered-height`: what the on-screen keyboard covers.
 * Both elements need a `ScrollFadeController`.
 */
export function scrollFadeGradient(block: string): CSSResult {
	const b = unsafeCSS(block);
	return css`
	/* Behind what is in the header, so the focus ring of a field in it, which
	   reaches past the header, stays on top. */
	.${b}__start-fade {
		position: absolute;
		top: 100%;
		right: 0;
		left: 0;
		z-index: -1;
		opacity: 0;
		background: linear-gradient(to bottom, var(--_${b}-background-color), transparent);
		pointer-events: none;
		height: var(--_${b}-fade-size);
	}

	/* No height of its own, so it does not make the content longer. */
	.${b}__end-fade {
		position: sticky;
		bottom: var(--_${b}-covered-height);
		z-index: var(--_${b}-end-fade-z-index);
		opacity: 0;
		pointer-events: none;
		height: 0;
		flex-shrink: 0;
	}

	.${b}__end-fade::before {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		background: linear-gradient(to top, var(--_${b}-background-color), transparent);
		height: var(--_${b}-fade-size);
	}

	@supports (animation-timeline: scroll()) {
		.${b}__start-fade {
			animation: scroll-fade-gradient-in linear both;
			animation-timeline: scroll(nearest block);
			animation-range: 0 var(--_${b}-fade-size);
		}

		.${b}__end-fade {
			animation: scroll-fade-gradient-in linear both reverse;
			animation-timeline: scroll(nearest block);
			animation-range: calc(100% - var(--_${b}-fade-size)) 100%;
		}
	}

	@keyframes scroll-fade-gradient-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}`;
}
