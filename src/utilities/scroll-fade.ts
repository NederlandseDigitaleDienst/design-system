import { css, unsafeCSS, type ReactiveController, type ReactiveControllerHost } from 'lit';
import { sharedResizeObserver } from './layout-pass.js';

// Registered once for the document, so the mask stops can animate; a
// registration in a shadow root's stylesheet would not count. The names carry
// the helper's name, not a component's: every component with the fade shares them.
for (const name of ['--_scroll-fade-start', '--_scroll-fade-end']) {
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
	black var(--_scroll-fade-start),
	black calc(100% - var(--_scroll-fade-end)),
	transparent 100%
)`;

/** How far the fade reaches into `scroller`: what a caret needs to stay
 *  clear of it. The same token as the animation range below. */
export function scrollFadeSize(scroller: Element): number {
	return parseFloat(getComputedStyle(scroller).getPropertyValue('--primitives-space-24')) || 0;
}

/**
 * A fade at the edge of a scroll container where more content waits: at the
 * bottom while you can scroll down, at the top once you have scrolled. With
 * `axis: 'inline'`, for a row that scrolls sideways, at its end and its start.
 * It is a mask on the content, so it fades into whatever lies behind,
 * whatever its color. Put it on an element that scrolls and paints no surface
 * of its own: the mask would fade that surface, and its shadow, with it.
 * Driven by a scroll timeline, so no script; a browser without one shows no
 * fade.
 *
 * `scroller` is the selector of the element that scrolls, such as
 * `.menu__scroller`. `grip` is the selector of that element while it shows a
 * resize grip, as a textarea does: the mask covers the whole element, so the
 * bottom-end corner is kept out of it, or the grip would fade with the text.
 */
export function scrollFade(scroller: string, { grip, axis = 'block' }: { grip?: string; axis?: 'block' | 'inline' } = {}) {
	const s = unsafeCSS(scroller);
	const g = grip ? unsafeCSS(grip) : null;
	const inline = axis === 'inline';
	const timeline = unsafeCSS(`scroll(self ${axis})`);
	return css`
		@supports (animation-timeline: scroll()) {
			${s} {
				mask-image: ${fade(inline ? 'right' : 'bottom')};
				animation: scroll-fade-start linear both, scroll-fade-end linear both;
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

		@keyframes scroll-fade-start {
			from { --_scroll-fade-start: 0px; }
			to { --_scroll-fade-start: var(--primitives-space-24); }
		}

		@keyframes scroll-fade-end {
			from { --_scroll-fade-end: var(--primitives-space-24); }
			to { --_scroll-fade-end: 0px; }
		}
	`;
}

/**
 * Takes the fade of `scrollFade` away from a scroller that has nothing left to
 * scroll. A browser keeps the last state of a scroll-driven animation when its
 * timeline ends, so content that shrinks until it fits stays faded at the edge
 * it was scrolled to. An animation that starts without a timeline has no effect,
 * and takes it up by itself once there is something to scroll again.
 *
 * Call it when the content or the size may have changed. It looks two frames
 * later: a timeline learns of a new layout only in the frame after it.
 */
export function releaseScrollFade(scroller: HTMLElement): void {
	requestAnimationFrame(() => requestAnimationFrame(() => {
		// By the timeline and not by the sizes: it knows which way it scrolls, and
		// content that fits in height can still be too wide.
		const held = scroller.getAnimations().some((animation) => animation.currentTime !== null && animation.timeline?.currentTime === null);
		if (!held) return;
		scroller.style.animation = 'none';
		// Read, so the browser drops the animation before it gets a new one.
		void getComputedStyle(scroller).animationName;
		scroller.style.removeProperty('animation');
	}));
}

const fadeObserver = sharedResizeObserver<ScrollFadeController>((controllers) => {
	for (const controller of controllers) controller.release();
});

/**
 * Calls `releaseScrollFade` for a host with one scroller: when the scroller
 * changes size, and on `release()`, which the host calls when its content
 * changed. `scroller` returns the element, or null before it is rendered. For
 * `overlayScrollFade` that is the element with the fade, which has the animation.
 *
 * A scroller as high as its content, up to a limit, changes size when the
 * content gets to fit. One of a fixed height does not: `observeContent`
 * follows the elements in it too, called again when there are others.
 */
export class ScrollFadeController implements ReactiveController {
	private _scroller: HTMLElement | null = null;
	private _content: Element[] = [];

	constructor(host: ReactiveControllerHost, private readonly _find: () => HTMLElement | null) {
		host.addController(this);
	}

	hostConnected(): void {
		// Moved in the DOM: no update comes, so observe again here.
		if (this._scroller) fadeObserver.observe(this._scroller, this);
		for (const element of this._content) fadeObserver.observe(element, this);
	}

	hostUpdated(): void {
		const scroller = this._find();
		if (scroller === this._scroller) return;
		if (this._scroller) fadeObserver.unobserve(this._scroller, this);
		this._scroller = scroller;
		if (scroller) fadeObserver.observe(scroller, this);
	}

	hostDisconnected(): void {
		fadeObserver.unobserveAll(this);
	}

	observeContent(content: Element[]): void {
		for (const element of this._content) if (!content.includes(element)) fadeObserver.unobserve(element, this);
		for (const element of content) if (!this._content.includes(element)) fadeObserver.observe(element, this);
		this._content = content;
		this.release();
	}

	release(): void {
		if (this._scroller) releaseScrollFade(this._scroller);
	}
}
