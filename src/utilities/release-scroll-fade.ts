/**
 * Takes the fade of `scrollFade` away from a scroller that has nothing left to
 * scroll. A browser keeps the last state of a scroll-driven animation when its
 * timeline ends, so content that shrinks until it fits stays faded at the edge
 * it was scrolled to. An animation that starts without a timeline has no effect,
 * and takes it up by itself once there is something to scroll again.
 *
 * Call it when the content or the size may have changed. It looks in the next
 * frame, since a timeline only learns of the change there.
 */
export function releaseScrollFade(scroller: HTMLElement): void {
	requestAnimationFrame(() => {
		if (scroller.scrollWidth > scroller.clientWidth || scroller.scrollHeight > scroller.clientHeight) return;
		const held = scroller.getAnimations().some((animation) => animation.currentTime !== null && animation.timeline?.currentTime === null);
		if (!held) return;
		scroller.style.animation = 'none';
		// Read, so the browser drops the animation before it gets a new one.
		void getComputedStyle(scroller).animationName;
		scroller.style.removeProperty('animation');
	});
}
