/**
 * Call from `beforetoggle` when a popover with `position: absolute` closes, and
 * `clearClosedPopover` when it opens or has closed.
 *
 * WebKit keeps counting a closed popover in the scroll height of the scroller
 * it stands in, unless it was laid out as fixed last.
 */
export function settleClosedPopover(popover: HTMLElement): void {
	popover.style.position = 'fixed';
	void popover.offsetHeight;
}

export function clearClosedPopover(popover: HTMLElement): void {
	popover.style.removeProperty('position');
}
