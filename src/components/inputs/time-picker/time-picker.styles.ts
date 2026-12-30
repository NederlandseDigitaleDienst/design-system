import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';

export const timePickerStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_time-picker-control-min-size: var(--semantics-controls-md-min-size);
		--_time-picker-glide-duration: var(--primitives-transition-duration-medium);
		--_time-picker-control-corner-radius: var(--semantics-controls-md-corner-radius);
		--_time-picker-list-item-font: var(--primitives-font-body-md-medium-flat);
		--_time-picker-list-item-is-hovered-background-color: light-dark(var(--primitives-color-neutral-100), var(--primitives-color-neutral-150));
		--_time-picker-selection-background-color: var(--semantics-controls-is-selected-outlined-background-color);
		--_time-picker-selection-content-color: var(--semantics-content-color);
		--_time-picker-selection-border-width: var(--semantics-controls-is-selected-outlined-border-width);
		--_time-picker-selection-border-color: var(--semantics-controls-is-selected-outlined-border-color);
		--_time-picker-list-width: calc(var(--_time-picker-control-min-size) * 1.5);
		--_time-picker-rows: 7;
		--_time-picker-list-height: calc(var(--_time-picker-control-min-size) * var(--_time-picker-rows));
		--_time-picker-list-edge-height: calc((var(--_time-picker-list-height) - var(--_time-picker-control-min-size)) / 2);
		--_time-picker-list-gap: var(--primitives-space-4);
		/* initial keeps it guaranteed-invalid, so width lands on auto as long as
		   the attribute sets nothing. */
		--_time-picker-width: initial;

		@media (pointer: fine) {
			--_time-picker-control-min-size: var(--semantics-controls-sm-min-size);
			--_time-picker-control-corner-radius: var(--semantics-controls-sm-corner-radius);
		}

		${inheritedTextReset}
		display: inline-block;
		isolation: isolate;
		width: var(--_time-picker-width);
		max-width: 100%;
		font: var(--_time-picker-list-item-font);
		-webkit-user-select: none;
		user-select: none;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.time-picker {
		display: flex;
		position: relative;
		height: var(--_time-picker-list-height);
		gap: var(--_time-picker-list-gap);
		align-items: stretch;
		justify-content: center;
	}


	/* # Lists */

	.time-picker__list {
		display: flex;
		width: var(--_time-picker-list-width);
		overflow-y: auto;
		flex-direction: column;
		flex-grow: 1;
		flex-shrink: 1;
		/* Without this the values of a short list stretch to the full height. */
		justify-content: flex-start;
		scrollbar-width: none;
		scroll-snap-type: none;
		mask-image: linear-gradient(to bottom, transparent 0, black var(--_time-picker-list-edge-height), black calc(100% - var(--_time-picker-list-edge-height)), transparent 100%);
	}

	/* Snaps only once the user scrolls it (see _takeOver): in WebKit, setting
	   scrollTop with many snapping scrollers on the page costs time per scroller.
	   Not mandatory: then the browser always has to land on a snap point, and a
	   short list can refuse to scroll. */
	:host([data-snap]) .time-picker__list {
		scroll-snap-type: y proximity;
	}

	/* Snapping would pull each frame of the glide to the nearest value. */
	:host([data-snap]) .time-picker__list[data-gliding] {
		scroll-snap-type: none;
	}

	/* WebKit: scrollTop written anywhere costs time per scroller on the page
	   that the user can scroll, and per layer; see goLive and placePass. */
	:host(:not([data-live])) .time-picker__list,
	.time-picker__list[data-placing] {
		overflow-y: hidden;
	}

	:host([data-snap]) .time-picker__list[data-placing] {
		scroll-snap-type: none;
	}

	.time-picker__list::-webkit-scrollbar {
		display: none;
	}

	/* Room for the first and last value to reach the middle. As empty boxes and
	   not as padding-block: Safari does not count the bottom padding of a scroll
	   container towards the scrollable overflow, and on a short list that wipes
	   out all overflow. */
	.time-picker__list::before,
	.time-picker__list::after {
		content: '';
		display: block;
		flex-shrink: 0;
		height: var(--_time-picker-list-edge-height);
	}

	.time-picker__list-item {
		box-sizing: border-box;
		display: flex;
		border-radius: var(--_time-picker-control-corner-radius);
		min-height: var(--_time-picker-control-min-size);
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
		font: var(--_time-picker-list-item-font);
		font-variant-numeric: tabular-nums;
		cursor: default;
		transition:
			background-color var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default)
		;
		scroll-snap-align: center;
	}

	@media (prefers-reduced-motion: reduce) {
		.time-picker__list-item {
			transition: none;
		}
	}

	/* Touch reports a hover after a tap and keeps it until you touch something
	   else, so a value stays lit long after you picked it, and a finger dragging
	   the list lights whatever it passes. Only pointers that can really hover. */
	@media (hover: hover) {
		.time-picker__list-item:hover {
			background-color: var(--_time-picker-list-item-is-hovered-background-color);
		}
	}

	/* While scrolling, the values slide past under a stationary cursor and a
	   different one would light up every time. A tap halfway through a swipe
	   should also stop the scroll, not pick a value.
	   Turning the background off separately: pointer-events only holds off new
	   hover, and a :hover already in place stays until the browser redoes the
	   hit test. */
	:host([data-scrolling]) .time-picker__list-item {
		pointer-events: none;
	}

	:host([data-scrolling]) .time-picker__list-item:hover {
		background-color: transparent;
	}

	.time-picker__gap {
		flex-shrink: 0;
		width: 1ch;
	}


	/* # Selection */

	/* The lists have a mask-image and therefore their own stacking context, and
	   they come after this in the DOM: without z-index their digits paint over
	   it. */
	.time-picker__selection {
		display: flex;
		z-index: 1;
		position: absolute;
		top: 50%;
		right: 0;
		left: 0;
		border-radius: var(--_time-picker-control-corner-radius);
		background-color: var(--_time-picker-selection-background-color);
		/* Otherwise this surface catches the swipe meant to scroll the list beneath
		   it, exactly where you put the mouse down. */
		pointer-events: none;
		height: var(--_time-picker-control-min-size);
		gap: var(--_time-picker-list-gap);
		align-items: center;
		--context-content-color: var(--_time-picker-selection-content-color);
		color: var(--_time-picker-selection-content-color);
		font-variant-numeric: tabular-nums;
		transform: translateY(-50%);
	}

	/* Not a border of its own: that would narrow the values and shift them off
	   their lists. */
	.time-picker__selection::after {
		content: '';
		position: absolute;
		inset: 0;
		border: var(--_time-picker-selection-border-width) solid var(--_time-picker-selection-border-color);
		border-radius: inherit;
	}

	/* iOS Safari puts the masked lists on their own layer while the sheet slides
	   in, above this one despite the z-index. A layer of its own keeps it on top.
	   Only once live: in WebKit every layer makes each placement cost more. */
	:host([data-live]) .time-picker__selection {
		will-change: transform;
	}

	.time-picker__value {
		display: flex;
		outline: none;
		border-radius: var(--_time-picker-control-corner-radius);
		width: var(--_time-picker-list-width);
		height: 100%;
		flex-grow: 1;
		flex-shrink: 1;
		align-items: center;
		justify-content: center;
	}

	.time-picker__value:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.time-picker__value-separator {
		flex-shrink: 0;
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		.time-picker__selection::after {
			border-color: Highlight;
		}
	}
`;
