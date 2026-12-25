import { css } from 'lit';
import { inheritedTextReset } from '../../../assets/styles/shadow-resets.js';
import { wrapUiText } from '../../../assets/styles/text-wrap.js';

export const progressCircleStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_progress-circle-size: var(--primitives-space-28);
		--_progress-circle-shape-scale: 1;
		/* SVG viewBox is 100×100 user units. To get a visual {N}px stroke at any
		   rendered size, the user-unit stroke-width must scale up by 100/size.
		   Per-size overrides below set the appropriate value. Stroke width
		   grows with circle size — must match getStrokeWidthPx() in the
		   template file. */
		--_progress-circle-stroke-width: calc(4px * 100 / 28);
		--_progress-circle-line-cap: var(--semantics-tracks-line-cap);
		--_progress-circle-track-background-color: light-dark(var(--primitives-color-neutral-50), var(--primitives-color-neutral-150));
		--_progress-circle-track-border-color: light-dark(var(--primitives-color-neutral-100), var(--primitives-color-neutral-200));
		--_progress-circle-caption-gap: var(--primitives-space-8);
		--_progress-circle-text-color: var(--semantics-content-color);
		--_progress-circle-text-font: var(--primitives-font-body-md-regular-tight);
		--_progress-circle-supporting-text-color: var(--semantics-content-secondary-color);
		--_progress-circle-supporting-text-font: var(--primitives-font-body-sm-regular-tight);

		${inheritedTextReset}
		box-sizing: border-box;
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: var(--_progress-circle-caption-gap);
	}

	:host([hidden]) {
		display: none;
	}

	:host([size="16"]) { --_progress-circle-size: var(--primitives-space-16); --_progress-circle-stroke-width: calc(3px * 100 / 16); }
	:host([size="20"]) { --_progress-circle-size: var(--primitives-space-20); --_progress-circle-stroke-width: calc(4px * 100 / 20); }
	:host([size="24"]) { --_progress-circle-size: var(--primitives-space-24); --_progress-circle-stroke-width: calc(4px * 100 / 24); }
	:host([size="32"]) { --_progress-circle-size: var(--primitives-space-32); --_progress-circle-stroke-width: calc(5px * 100 / 32); }
	:host([size="40"]) { --_progress-circle-size: var(--primitives-space-40); --_progress-circle-stroke-width: calc(5px * 100 / 40); }
	:host([size="44"]) { --_progress-circle-size: var(--primitives-space-44); --_progress-circle-stroke-width: calc(6px * 100 / 44); }
	:host([size="48"]) { --_progress-circle-size: var(--primitives-space-48); --_progress-circle-stroke-width: calc(6px * 100 / 48); }
	:host([size="56"]) { --_progress-circle-size: var(--primitives-space-56); --_progress-circle-stroke-width: calc(7px * 100 / 56); }
	:host([size="64"]) { --_progress-circle-size: var(--primitives-space-64); --_progress-circle-stroke-width: calc(7px * 100 / 64); }
	:host([size="80"]) { --_progress-circle-size: var(--primitives-space-80); --_progress-circle-stroke-width: calc(8px * 100 / 80); }
	:host([size="96"]) { --_progress-circle-size: var(--primitives-space-96); --_progress-circle-stroke-width: calc(8px * 100 / 96); }
	:host([thickness="sm"]) { --_progress-circle-stroke-width: calc(100px / 12); }

	:host([icon-aligned]) {
		--_progress-circle-shape-scale: calc(5 / 6);
	}


	/* # SVG wrapper */

	.progress-circle__circle {
		display: flex;
		position: relative;
		width: var(--_progress-circle-size);
		height: var(--_progress-circle-size);
		align-items: center;
		justify-content: center;
	}

	.progress-circle__svg {
		display: block;
		width: calc(100% * var(--_progress-circle-shape-scale));
		height: calc(100% * var(--_progress-circle-shape-scale));
		/* Start segments at 12 o'clock instead of the default 3 o'clock. */
		transform: rotate(-90deg);
	}


	/* # Track ring (background)
	   vector-effect: non-scaling-stroke keeps the stroke at its specified
	   CSS pixel width regardless of the viewBox-to-rendered-size ratio,
	   so a 4px stroke is always 4 actual pixels at any circle size. */

	.progress-circle__track {
		stroke: var(--_progress-circle-track-background-color);
		stroke-width: calc(var(--_progress-circle-stroke-width) / var(--_progress-circle-shape-scale));
	}


	/* # Arc segments
	   Animate value changes smoothly via stroke-dasharray transition.
	   Crossfade with the indeterminate indicator uses opacity on the SVG group. */

	.progress-circle__segment-indicator {
		stroke-width: calc(var(--_progress-circle-stroke-width) / var(--_progress-circle-shape-scale));
		opacity: 1;
		transition: stroke-dasharray var(--primitives-transition-duration-slow) ease-out, stroke-dashoffset var(--primitives-transition-duration-slow) ease-out, opacity var(--primitives-transition-duration-slow) ease-out;
	}

	.progress-circle__segment-indicator[data-shrink] {
		opacity: 0;
	}

	/* The JS gap calculation reads the cap, since a round one extends past
	   the path end. Distribution keeps butt caps for crisp boundaries. */

	.progress-circle__segment-indicator,
	.progress-circle__indeterminate-indicator {
		stroke-linecap: var(--_progress-circle-line-cap);
	}

	:host([variant="distribution"]) .progress-circle__segment-indicator {
		stroke-linecap: butt;
	}


	/* ## Arc color per variant */

	.progress-circle__segment-indicator--neutral { stroke: var(--semantics-categories-neutral-filled-background-color); }
	.progress-circle__segment-indicator--accent { stroke: var(--components-progress-circle-accent-background-color); }
	.progress-circle__segment-indicator--success { stroke: var(--semantics-categories-success-filled-background-color); }
	.progress-circle__segment-indicator--warning { stroke: var(--semantics-categories-warning-filled-background-color); }
	.progress-circle__segment-indicator--critical { stroke: var(--semantics-categories-critical-filled-background-color); }
	.progress-circle__segment-indicator--lintblauw { stroke: var(--semantics-categories-lintblauw-filled-background-color); }
	.progress-circle__segment-indicator--donkerblauw { stroke: var(--semantics-categories-donkerblauw-filled-background-color); }
	.progress-circle__segment-indicator--hemelblauw { stroke: var(--semantics-categories-hemelblauw-filled-background-color); }
	.progress-circle__segment-indicator--lichtblauw { stroke: var(--semantics-categories-lichtblauw-filled-background-color); }
	.progress-circle__segment-indicator--paars { stroke: var(--semantics-categories-paars-filled-background-color); }
	.progress-circle__segment-indicator--violet { stroke: var(--semantics-categories-violet-filled-background-color); }
	.progress-circle__segment-indicator--robijnrood { stroke: var(--semantics-categories-robijnrood-filled-background-color); }
	.progress-circle__segment-indicator--roze { stroke: var(--semantics-categories-roze-filled-background-color); }
	.progress-circle__segment-indicator--rood { stroke: var(--semantics-categories-rood-filled-background-color); }
	.progress-circle__segment-indicator--oranje { stroke: var(--semantics-categories-oranje-filled-background-color); }
	.progress-circle__segment-indicator--donkergeel { stroke: var(--semantics-categories-donkergeel-filled-background-color); }
	.progress-circle__segment-indicator--geel { stroke: var(--semantics-categories-geel-filled-background-color); }
	.progress-circle__segment-indicator--donkerbruin { stroke: var(--semantics-categories-donkerbruin-filled-background-color); }
	.progress-circle__segment-indicator--bruin { stroke: var(--semantics-categories-bruin-filled-background-color); }
	.progress-circle__segment-indicator--donkergroen { stroke: var(--semantics-categories-donkergroen-filled-background-color); }
	.progress-circle__segment-indicator--groen { stroke: var(--semantics-categories-groen-filled-background-color); }
	.progress-circle__segment-indicator--mosgroen { stroke: var(--semantics-categories-mosgroen-filled-background-color); }
	.progress-circle__segment-indicator--mintgroen { stroke: var(--semantics-categories-mintgroen-filled-background-color); }


	/* ## Filter flood color

	   Here rather than in a style attribute, which a strict style-src drops.
	   The color of an arc varies per segment, so that one is set through the
	   CSSOM instead. */

	.progress-circle__flood--track {
		flood-color: var(--_progress-circle-track-border-color);
	}

	.progress-circle__flood--indeterminate {
		flood-color: var(--_progress-circle-indeterminate-border-color);
	}


	/* # Spinner (indeterminate)
	   GitHub-style: a fixed-width arc (25 / 100 = quarter turn, 90°) that
	   simply rotates around the circle. Calmer than Material's elastic
	   grow + shrink, which at small sizes (default 28 px) reads as visually
	   busy. pathLength="100" on the indicator normalizes the dash pattern
	   to percentages of the circumference so the same numbers stay correct
	   at every size. transform-origin centers the rotation. */

	.progress-circle__indeterminate-indicator {
		stroke-width: calc(var(--_progress-circle-stroke-width) / var(--_progress-circle-shape-scale));
		stroke-dasharray: 25 100;
		stroke-dashoffset: 0;
		stroke: var(--_progress-circle-indeterminate-background-color);
		opacity: 1;
		transform-origin: 50% 50%;
		transition: opacity var(--primitives-transition-duration-slow) ease-out;
		animation: progress-circle-indeterminate-indicator-rotate 1s linear infinite;
	}

	.progress-circle__indeterminate-indicator[data-fade="out"] {
		opacity: 0;
	}

	@keyframes progress-circle-indeterminate-indicator-rotate {
		100% { transform: rotate(360deg); }
	}


	/* # Indeterminate fill + border color follow the color variant; default accent (blue) */

	:host {
		--_progress-circle-indeterminate-background-color: var(--components-progress-circle-accent-background-color);
		--_progress-circle-indeterminate-border-color: var(--components-progress-circle-accent-highlight-border-color);
	}

	:host([color="neutral"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-neutral-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-neutral-filled-highlight-border-color); }
	:host([color="success"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-success-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-success-filled-highlight-border-color); }
	:host([color="warning"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-warning-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-warning-filled-highlight-border-color); }
	:host([color="critical"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-critical-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-critical-filled-highlight-border-color); }
	:host([color="lintblauw"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-lintblauw-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-lintblauw-filled-highlight-border-color); }
	:host([color="donkerblauw"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-donkerblauw-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-donkerblauw-filled-highlight-border-color); }
	:host([color="hemelblauw"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-hemelblauw-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-hemelblauw-filled-highlight-border-color); }
	:host([color="lichtblauw"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-lichtblauw-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-lichtblauw-filled-highlight-border-color); }
	:host([color="paars"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-paars-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-paars-filled-highlight-border-color); }
	:host([color="violet"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-violet-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-violet-filled-highlight-border-color); }
	:host([color="robijnrood"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-robijnrood-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-robijnrood-filled-highlight-border-color); }
	:host([color="roze"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-roze-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-roze-filled-highlight-border-color); }
	:host([color="rood"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-rood-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-rood-filled-highlight-border-color); }
	:host([color="oranje"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-oranje-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-oranje-filled-highlight-border-color); }
	:host([color="donkergeel"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-donkergeel-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-donkergeel-filled-highlight-border-color); }
	:host([color="geel"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-geel-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-geel-filled-highlight-border-color); }
	:host([color="donkerbruin"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-donkerbruin-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-donkerbruin-filled-highlight-border-color); }
	:host([color="bruin"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-bruin-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-bruin-filled-highlight-border-color); }
	:host([color="donkergroen"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-donkergroen-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-donkergroen-filled-highlight-border-color); }
	:host([color="groen"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-groen-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-groen-filled-highlight-border-color); }
	:host([color="mosgroen"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-mosgroen-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-mosgroen-filled-highlight-border-color); }
	:host([color="mintgroen"]) { --_progress-circle-indeterminate-background-color: var(--semantics-categories-mintgroen-filled-background-color); --_progress-circle-indeterminate-border-color: var(--semantics-categories-mintgroen-filled-highlight-border-color); }


	/* # Caption (label + value) */

	.progress-circle__caption {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.progress-circle__text {
		--context-content-color: var(--_progress-circle-text-color);
		color: var(--_progress-circle-text-color);
		font: var(--_progress-circle-text-font);
		text-align: center;
		${wrapUiText}
		text-wrap: balance;
	}

	.progress-circle__supporting-text {
		--context-content-color: var(--_progress-circle-supporting-text-color);
		color: var(--_progress-circle-supporting-text-color);
		font: var(--_progress-circle-supporting-text-font);
		text-align: center;
	}


	/* # Slot
	   Segment children are data-only; hide them visually but keep them in
	   the DOM so consumers can mutate values. */

	slot {
		display: none;
	}


	/* # Reduced Motion */

	@media (prefers-reduced-motion: reduce) {
		.progress-circle__indeterminate-indicator {
			/* Static arc with the same 25 / 100 dash pattern as the full-motion
			   spinner — only the rotation is removed and an opacity pulse
			   takes its place. Keeping the dasharray identical means the
			   placeholder shape doesn't visibly jump when a user toggles
			   reduce-motion at runtime. */
			animation: progress-circle-indeterminate-indicator-pulse 2s ease-in-out infinite;
		}

		@keyframes progress-circle-indeterminate-indicator-pulse {
			0%, 100% { opacity: 0.3; }
			50% { opacity: 0.7; }
		}

		.progress-circle__segment-indicator {
			transition: none;
			animation: none;
		}
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		.progress-circle__track,
		.progress-circle__segment-indicator,
		.progress-circle__indeterminate-indicator {
			stroke: CanvasText;
		}
	}
`;


export const progressCircleSegmentIndicatorStyles = css`
	:host {
		display: none;
	}
`;
