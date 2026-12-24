/** Whether `element` has more content in the block direction than it shows.
 *  A pixel of rounding, as a zoomed page gives, does not count. */
export function overflowsBlock(element: Element | null | undefined): boolean {
	return Boolean(element) && element!.scrollHeight > element!.clientHeight + 1;
}
