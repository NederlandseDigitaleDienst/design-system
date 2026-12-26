import { css, unsafeCSS } from 'lit';
import { queryBreakpoints } from '../../../../utilities/breakpoints.js';
import { inheritedTextReset, slottedReset } from '../../../../utilities/shadow-resets.js';
import { linksFollowContent, surfaceContent } from '../../../../utilities/surface-content.js';

const smMax = unsafeCSS(queryBreakpoints.smMax);
const mdMin = unsafeCSS(queryBreakpoints.mdMin);
const mdMax = unsafeCSS(queryBreakpoints.mdMax);
const lgMin = unsafeCSS(queryBreakpoints.lgMin);

export const heroStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		/* Block-padding overrides from PageSectionMixin; 'initial' makes the
		   var() in .hero fall back to the responsive default until the mixin
		   sets a value inline on the host. */
		--_hero-padding-top: initial;
		--_hero-padding-bottom: initial;
		--_hero-sm-padding-top: initial;
		--_hero-sm-padding-bottom: initial;
		--_hero-md-padding-top: initial;
		--_hero-md-padding-bottom: initial;
		--_hero-lg-padding-top: initial;
		--_hero-lg-padding-bottom: initial;
		--_hero-max-width: var(--semantics-page-sections-body-max-width);
		--_hero-media-aspect-ratio: 21 / 9;
		--_hero-media-height: auto;
		--_hero-main-min-width: var(--primitives-area-480);
		--_hero-main-max-width: var(--primitives-area-640);
		--_hero-main-width: auto;
		--_hero-main-background-color: var(--semantics-surfaces-accent-filled-background-color);
		--_hero-main-content-color: var(--semantics-content-on-accent-filled-color);
		--_hero-main-secondary-color: var(--semantics-content-on-accent-filled-secondary-color);
		--_hero-main-padding: var(--primitives-space-16);
		--_hero-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_hero-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
		--_hero-main-inset: var(--primitives-space-0);
		--_hero-sm-main-inset: var(--semantics-page-sections-sm-margin-inline);
		--_hero-sm-main-overlap: var(--primitives-space-48);
		--_hero-overlap-size: initial;
		--_hero-default-overlap-size: var(--primitives-space-0);
		--_hero-default-media-height: auto;

		${inheritedTextReset}
		display: flex;
		width: 100%;
		flex-direction: column;
		align-items: center;
	}

	:host([hidden]) {
		display: none;
	}

	:host([data-growing]),
	:host([grow]) {
		flex-grow: 1;
	}

	:host([width="full"]) {
		--_hero-max-width: none;
	}

	:host([main-background="base"]) {
		--_hero-main-background-color: var(--semantics-surfaces-base-background-color);
		--_hero-main-content-color: var(--semantics-content-color);
	}

	:host([main-background="base"]) .hero__main {
		${surfaceContent}
	}


	/* # Block */

	.hero {
		box-sizing: border-box;
		display: flex;
		width: 100%;
		flex-direction: column;
		flex-grow: 1;
		align-items: center;
		--_hero-main-inline-inset: var(--_hero-main-inset);

		/* The responsive overrides query the page the hero is in. */

		@container page-container (max-width: ${smMax}) {
			padding-inline: var(--semantics-page-sections-sm-margin-inline);
			padding-top: var(--_hero-sm-padding-top, var(--_hero-padding-top, calc(var(--semantics-page-sections-sm-margin-block) / 2)));
			padding-bottom: var(--_hero-sm-padding-bottom, var(--_hero-padding-bottom, var(--semantics-page-sections-sm-margin-block)));
		}

		@container page-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			--_hero-main-padding: var(--primitives-space-24);
			--_hero-main-inset: var(--semantics-page-sections-md-gap);
			--_hero-main-inline-inset: var(--semantics-page-sections-md-margin-inline);
			--_hero-default-overlap-size: var(--primitives-area-160);
			--_hero-default-media-height: var(--primitives-area-320);
			padding-inline: var(--semantics-page-sections-md-margin-inline);
			padding-top: var(--_hero-md-padding-top, var(--_hero-padding-top, calc(var(--semantics-page-sections-md-margin-block) / 2)));
			padding-bottom: var(--_hero-md-padding-bottom, var(--_hero-padding-bottom, var(--semantics-page-sections-md-margin-block)));
		}

		@container page-container (min-width: ${lgMin}) {
			--_hero-main-padding: var(--primitives-space-32);
			--_hero-main-inset: var(--semantics-page-sections-lg-gap);
			--_hero-default-overlap-size: var(--primitives-area-160);
			--_hero-default-media-height: var(--primitives-area-400);
			padding-inline: var(--semantics-page-sections-lg-margin-inline);
			padding-top: var(--_hero-lg-padding-top, var(--_hero-padding-top, calc(var(--semantics-page-sections-lg-margin-block) / 2)));
			padding-bottom: var(--_hero-lg-padding-bottom, var(--_hero-padding-bottom, var(--semantics-page-sections-lg-margin-block)));
		}
	}


	:host([data-has-media]) .hero {
		@container page-container (max-width: ${mdMax}) {
			padding-inline: 0;
		}
	}


	/* # Body
	   No overflow clipping here: it would zero the grid's automatic content
	   minimum and stop the hero from growing with the content area. The background
	   is painted in the color of the content area so subpixel seams between the media and
	   the content area (fractional aspect-ratio heights) never show as a light
	   hairline. */

	.hero__body {
		display: grid;
		position: relative;
		width: 100%;
		max-width: var(--_hero-max-width);
		flex-grow: 1;
		grid-template-columns: 100%;
	}

	:host(:not([data-has-media])) .hero__body {
		background-color: var(--_hero-main-background-color);
	}

	:host([main-background="base"]) .hero__main {
		outline: var(--_hero-highlight-border-width) solid var(--_hero-highlight-border-color);
		outline-offset: calc(-1 * var(--_hero-highlight-border-width));
	}

	/* A ghost cell sets the body's minimum height from the aspect ratio
	   without forcing it: the content area shares the same grid cell, so a taller
	   content area grows the row past this floor. Putting the ratio on a ghost
	   (instead of aspect-ratio on the body) keeps growth content-driven
	   rather than rigidly tied to the width. align-self: start stops the
	   stretch fit from cancelling the ratio. */
	:host([data-has-media]) .hero__body::before {
		@container page-container (min-width: ${mdMin}) {
			content: '';
			height: var(--_hero-media-height);
			aspect-ratio: var(--_hero-media-aspect-ratio);
			grid-area: 1 / 1;
			align-self: start;
		}
	}

	@media (forced-colors: active) {
		.hero__body {
			border: var(--primitives-border-width-thin) solid CanvasText;
		}
	}


	/* # Media */

	.hero__media {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}

	.hero__media[hidden] {
		display: none;
	}

	.hero__media ::slotted(img) {
		${slottedReset}
		display: block !important;
		width: 100% !important;
		height: 100% !important;
		object-fit: cover !important;
	}

	/* Two heights: the host fills the media area, and the variable makes the
	   image inside the host fill the host. Without either one it collapses. */
	.hero__media ::slotted(nldd-image) {
		--context-image-height: 100%;

		display: block !important;
		width: 100% !important;
		height: 100% !important;
	}

	.hero__media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}


	/* # Main */

	.hero__main {
		--context-background-color: var(--_hero-main-background-color);
		--context-content-color: var(--_hero-main-content-color);
		--context-content-secondary-color: var(--_hero-main-secondary-color);
		${linksFollowContent}
		--context-content-accent-color: var(--_hero-main-content-color);
		--context-content-success-color: var(--_hero-main-content-color);
		--context-content-warning-color: var(--_hero-main-content-color);
		--context-content-critical-color: var(--_hero-main-content-color);

		box-sizing: border-box;
		display: flex;
		position: relative;
		grid-area: 1 / 1;
		align-self: end;
		justify-self: start;
		background-color: var(--_hero-main-background-color);
		width: fit-content;
		min-width: min(var(--_hero-main-min-width), 100% - 2 * var(--_hero-main-inline-inset));
		max-width: min(var(--_hero-main-max-width), 100% - 2 * var(--_hero-main-inline-inset));
		padding: var(--_hero-main-padding);
		flex-direction: column;
		color: var(--_hero-main-content-color);
	}

	:host(:not([data-has-media])) .hero__main {
		width: 100%;
		min-width: 0;
		max-width: none;
	}

	:host([data-has-media]) .hero__main {
		margin: var(--_hero-main-inset) var(--_hero-main-inline-inset);
	}

	:host([data-has-media][data-main-width-length]) .hero__main {
		@container page-container (min-width: ${mdMin}) {
			width: var(--_hero-main-width);
			min-width: 0;
			max-width: calc(100% - 2 * var(--_hero-main-inline-inset));
		}
	}

	:host([data-has-media][main-width="full"]) .hero__main {
		width: auto;
		max-width: none;
		justify-self: stretch;
	}

	:host([main-position="top-left"]) .hero__main {
		align-self: start;
	}

	:host([main-position="top-right"]) .hero__main {
		align-self: start;
		justify-self: end;
	}

	:host(:is([main-position="bottom-right"], [main-position="overlap-right"])) .hero__main {
		justify-self: end;
	}

	:host(:is([main-position="bottom-center"], [main-position="overlap-center"])) .hero__main {
		justify-self: center;
	}

	:host([main-position="top-center"]) .hero__main {
		align-self: start;
		justify-self: center;
	}

	:host([main-position="left"]) .hero__main {
		align-self: stretch;
	}

	:host([main-position="right"]) .hero__main {
		align-self: stretch;
		justify-self: end;
	}

	/* On md a content area on the image stands in its corner, and takes the page margin
	   as padding on the side of the edge, so its text lines up with the page. */
	:host([data-has-media]:not([data-overlap])) .hero {
		@container page-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			--_hero-main-inset: var(--primitives-space-0);
			--_hero-main-inline-inset: var(--primitives-space-0);
		}
	}

	:host([data-has-media]:not([data-overlap]):is([main-position$="left"], [main-position$="center"][main-width="full"])) .hero__main {
		@container page-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			padding-left: var(--semantics-page-sections-md-margin-inline);
		}
	}

	:host([data-has-media]:not([data-overlap]):is([main-position$="right"], [main-position$="center"][main-width="full"])) .hero__main {
		@container page-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			padding-right: var(--semantics-page-sections-md-margin-inline);
		}
	}

	:host([data-has-media]:not([data-overlap])[main-width="full"]:is([main-position$="-left"], [main-position$="-right"])) .hero__main {
		@container page-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			padding-inline: var(--semantics-page-sections-md-margin-inline);
		}
	}

	@media (forced-colors: active) {
		.hero__main {
			border: var(--primitives-border-width-thin) solid CanvasText;
		}
	}


	/* # Overlap (md+) — the media keeps a fixed height; the content area sits in the
	   row below it, pulled up over it by the overlap size. Overlap is the
	   default position. */

	@container page-container (min-width: ${mdMin}) {
		:host([data-has-media][data-overlap]) .hero__body::before {
			content: none;
		}

		:host([data-has-media][data-overlap]) .hero__media {
			position: relative;
			width: 100%;
			height: var(--_hero-media-height);
			aspect-ratio: var(--_hero-media-aspect-ratio);
			grid-area: 1 / 1;
			align-self: start;
		}

		:host([data-has-media][data-overlap]:not([media-height], [media-aspect-ratio])) .hero__media {
			height: var(--_hero-default-media-height);
		}

		:host([data-has-media][data-overlap]) .hero__main {
			margin-top: calc(-1 * var(--_hero-overlap-size, var(--_hero-default-overlap-size)));
			margin-bottom: 0;
			grid-area: 2 / 1;
			align-self: start;
		}
	}


	/* # Mobile — the media on top, the content area below it, indented and overlapping
	   it a little. */

	@container page-container (max-width: ${smMax}) {
		.hero__body {
			display: flex;
			flex-direction: column;
		}

		.hero__media {
			position: static;
			width: 100%;
			height: var(--_hero-media-height);
			overflow: hidden;
			aspect-ratio: var(--_hero-media-aspect-ratio);
		}

		.hero__main {
			width: 100%;
			min-width: 0;
			max-width: none;
		}

		:host([data-has-media]) .hero__main {
			margin: calc(-1 * var(--_hero-sm-main-overlap)) var(--_hero-sm-main-inset) 0;
			width: auto;
			align-self: stretch;
		}
	}
`;
