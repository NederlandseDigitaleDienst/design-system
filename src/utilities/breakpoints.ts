export const breakpoints = {
	smMin: '320px',
	smMax: '640px',
	mdMin: '641px',
	mdMax: '1007px',
	lgMin: '1008px',
} as const;

/**
 * The same breakpoints in rem, for `@container` and `@media` conditions. With
 * page zoom, Safari compares the width of a container that takes its size from
 * the layout in zoomed pixels, so a px condition sees a narrow container as
 * wide; a rem condition scales with the zoom. At the default font size of
 * 16px they switch at the same whole pixels as the px values: `mdMin` and
 * `mdMax` sit just past `smMax` and just before `lgMin`.
 */
export const queryBreakpoints = {
	smMin: '20rem',
	smMax: '40rem',
	mdMin: '40.01rem',
	mdMax: '62.99rem',
	lgMin: '63rem',
} as const;

/**
 * Where a page section with two columns side by side (1/2-1/2, 1/3-2/3,
 * 2/3-1/3) stacks them, measured on the section. From 50rem the wide column of
 * 1/3-2/3 gets about 400px next to 280px, enough for the content it carries;
 * one width for all three, so sections on one page stack together.
 */
export const splitSectionBreakpoints = {
	stackedMax: '50rem',
} as const;

/**
 * The root font size in CSS pixels: what 1rem is in an `@container` condition.
 * An `@media` condition and `matchMedia` take the browser's initial font size
 * instead, which differs only when a site sets `font-size` on `<html>`; pass
 * them a `queryBreakpoints` string. It reads the computed style of the page,
 * so call it in the browser (in connectedCallback, a resize observer or an
 * event handler), not during SSR.
 */
export function rootFontSize(): number {
	return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

/**
 * A breakpoint in CSS pixels at the root font size, for the width of a
 * container that script compares itself. It matches what an `@container`
 * condition in the styles sees, also when someone has set a larger default
 * font size. Comparing against more than
 * one breakpoint, read `rootFontSize()` once and pass it in. Browser only, like
 * `rootFontSize()`.
 */
export function breakpointPx(name: keyof typeof queryBreakpoints, fontSize = rootFontSize()): number {
	return parseFloat(queryBreakpoints[name]) * fontSize;
}
