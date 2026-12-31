/** Focuses the title of the page in `main`, so a screen reader says where you are. */
export function focusTitle(main: Element): void {
	const heading = main.querySelector<HTMLElement>('#pagina-titel :is(h1, h2)') ?? main.querySelector<HTMLElement>('nldd-page');
	if (!heading) return;
	heading.tabIndex = -1;
	// Focus is there to announce the page, not to show where you are: no ring.
	// nldd-title leaves it out on a heading; this is for the page.
	const noRing: FocusOptions = { preventScroll: true, focusVisible: false };
	heading.focus(noRing);
}
