import { css, unsafeCSS } from 'lit';

// Registered once for the document, so the mask stops can animate; a
// registration in a shadow root's stylesheet would not count. The names carry
// the helper's name, not a component's: every component with the fade shares them.
for (const name of ['--_scroll-fade-mask-start', '--_scroll-fade-mask-end']) {
	try {
		CSS.registerProperty({ name, syntax: '<length>', inherits: false, initialValue: '0px' });
	} catch {
		// Already registered by another copy of this module.
	}
}

/** The mask itself: opaque, with a transparent band at each edge as wide as the
 *  animation makes it. */
const fade = (to: string) => css`linear-gradient(
	to ${unsafeCSS(to)},
	transparent 0,
	black var(--_scroll-fade-mask-start),
	black calc(100% - var(--_scroll-fade-mask-end)),
	transparent 100%
)`;

/** How far the fade reaches into `scroller`: what a caret needs to stay
 *  clear of it. The same token as the animation range below. */
export function scrollFadeMaskSize(scroller: Element): number {
	return parseFloat(getComputedStyle(scroller).getPropertyValue('--primitives-space-24')) || 0;
}

/**
 * A fade at the edge of a scroll container where more content waits: at the
 * bottom while you can scroll down, at the top once you have scrolled. With
 * `axis: 'inline'`, for a row that scrolls sideways, at its end and its start.
 * It is a mask on the content, so it fades into whatever lies behind,
 * whatever its color. Put it on an element that scrolls and paints no surface
 * of its own: the mask would fade that surface, and its shadow, with it. For
 * one that does, there is `scrollFadeGradient`.
 *
 * Driven by a scroll timeline; a browser without one shows no fade. A
 * `ScrollFadeController` takes the fade away once everything fits.
 *
 * `scroller` is the selector of the element that scrolls, such as
 * `.menu__scroller`. `grip` is the selector of that element while it shows a
 * resize grip, as a textarea does: the mask covers the whole element, so the
 * bottom-end corner is kept out of it, or the grip would fade with the text.
 */
export function scrollFadeMask(scroller: string, { grip, axis = 'block' }: { grip?: string; axis?: 'block' | 'inline' } = {}) {
	const s = unsafeCSS(scroller);
	const g = grip ? unsafeCSS(grip) : null;
	const inline = axis === 'inline';
	const timeline = unsafeCSS(`scroll(self ${axis})`);
	return css`
		@supports (animation-timeline: scroll()) {
			${s} {
				mask-image: ${fade(inline ? 'right' : 'bottom')};
				animation: scroll-fade-mask-start linear both, scroll-fade-mask-end linear both;
				animation-timeline: ${timeline}, ${timeline};
				animation-range: 0 var(--primitives-space-24), calc(100% - var(--primitives-space-24)) 100%;
			}

			${inline ? css`
				${s}:dir(rtl) {
					mask-image: ${fade('left')};
				}
			` : css``}

			${g ? css`
				${g} {
					mask-image: ${fade('bottom')}, linear-gradient(black, black);
					mask-size: 100% 100%, var(--primitives-space-16) var(--primitives-space-16);
					mask-position: 0 0, 100% 100%;
					mask-repeat: no-repeat;
				}

				${g}:dir(rtl) {
					mask-position: 0 0, 0 100%;
				}
			` : css``}
		}

		@keyframes scroll-fade-mask-start {
			from { --_scroll-fade-mask-start: 0px; }
			to { --_scroll-fade-mask-start: var(--primitives-space-24); }
		}

		@keyframes scroll-fade-mask-end {
			from { --_scroll-fade-mask-end: var(--primitives-space-24); }
			to { --_scroll-fade-mask-end: 0px; }
		}
	`;
}
