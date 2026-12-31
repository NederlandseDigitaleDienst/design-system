import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { sharedResizeObserver } from './layout-pass.js';

/**
 * Takes the fade of `scrollFadeMask` or `scrollFadeGradient` away once there is
 * nothing left to scroll. A browser keeps the last state of a scroll-driven
 * animation when its timeline ends, so content that shrinks until it fits stays
 * faded at the edge it was scrolled to. An animation that starts without a
 * timeline has no effect, and takes it up by itself once there is something to
 * scroll again.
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
 * `scrollFadeGradient` that is the element with the fade, which has the animation.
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
