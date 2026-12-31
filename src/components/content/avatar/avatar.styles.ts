import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';

export const avatarStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_avatar-size: 100%;
		--_avatar-corner-radius: var(--primitives-corner-radius-full);
		--_avatar-background-color: light-dark(var(--primitives-color-neutral-100), var(--primitives-color-neutral-300));
		--_avatar-content-color: var(--primitives-color-neutral-800);
		--_avatar-icon-scale: 0.6;
		--_avatar-initials-scale: 0.52;
		--_avatar-initials-font-weight: 500;
		--_avatar-initials-fit: 1;
		--_avatar-initials-optical-shift: 0.02em;
		--_avatar-shape-scale: 1;
		/* The side of the shape, and where the diagonal crosses the circle: half
		   of 1 - cos(45deg) further in. An organization has the same place, so
		   badges in a row line up. */
		--_avatar-badge-min-inset: calc(100% * (1 - var(--_avatar-shape-scale)) / 2);
		--_avatar-badge-edge-inset: calc(var(--_avatar-badge-min-inset) + 100% * var(--_avatar-shape-scale) * 0.1465);

		${inheritedTextReset}
		display: inline-flex;
		position: relative;
		width: var(--_avatar-size);
		aspect-ratio: 1;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	:host([hidden]) {
		display: none;
	}

	:host([variant="organization"]) {
		--_avatar-corner-radius: calc(100% * var(--semantics-tiles-corner-ratio));
	}

	/* The fill (not the text) color must resolve here, so .avatar keeps its
	   inherited color and the contrast text lives on the child elements. */
	/* color on the host: the contrast token reads currentColor, so the flip has to
	   be computed against the same value the fill uses. */
	:host([color="content"]) {
		color: var(--context-content-color);

		--_avatar-background-color: var(--context-content-color);
		--_avatar-content-color: var(--semantics-content-contrast-color);
	}

	/* Shrink the visible shape to 5/6 of the host (centered), so the avatar lines
	   up optically with an icon on the same grid (an icon glyph has built-in
	   padding). The host keeps the grid cell size. */
	:host([icon-aligned]) {
		--_avatar-shape-scale: calc(5 / 6);
	}


	/* # Size — spacer-aligned, mirrors nldd-icon */

	:host([size="full"]) { --_avatar-size: 100%; }
	:host([size="16"]) { --_avatar-size: var(--primitives-space-16); }
	:host([size="20"]) { --_avatar-size: var(--primitives-space-20); }
	:host([size="24"]) { --_avatar-size: var(--primitives-space-24); }
	:host([size="28"]) { --_avatar-size: var(--primitives-space-28); }
	:host([size="32"]) { --_avatar-size: var(--primitives-space-32); }
	:host([size="40"]) { --_avatar-size: var(--primitives-space-40); }
	:host([size="44"]) { --_avatar-size: var(--primitives-space-44); }
	:host([size="48"]) { --_avatar-size: var(--primitives-space-48); }
	:host([size="56"]) { --_avatar-size: var(--primitives-space-56); }
	:host([size="64"]) { --_avatar-size: var(--primitives-space-64); }
	:host([size="80"]) { --_avatar-size: var(--primitives-space-80); }
	:host([size="96"]) { --_avatar-size: var(--primitives-space-96); }

	:host([size]:not([size="full"])) {
		height: var(--_avatar-size);
	}


	/* # Avatar */

	/* container-type: inline-size lets the initials and icon scale (cqi) with the
	   avatar's rendered width, so a fixed size and a filled (100%) size both work.
	   inline-size (not size) leaves the block axis free, so aspect-ratio can drive
	   the height without the box collapsing in flex/grid. */
	.avatar {
		container-type: inline-size;
		box-sizing: border-box;
		display: flex;
		width: calc(100% * var(--_avatar-shape-scale));
		height: calc(100% * var(--_avatar-shape-scale));
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: var(--_avatar-corner-radius);
		background-color: var(--_avatar-background-color);
		-webkit-user-select: none;
		user-select: none;
	}

	/* # Interactive — the shape itself is the link or button */

	.avatar--interactive {
		padding: 0;
		border: none;
		cursor: var(--semantics-controls-link-cursor);
		color: inherit;
		font: inherit;
		text-decoration: none;
	}

	.avatar--interactive:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
	}

	/* Darkening the image or fill reads as "this reacts" on a shape too small
	   for a border or shadow to register. */
	.avatar--interactive:hover .avatar__image,
	.avatar--interactive:active .avatar__image {
		opacity: 0.85;
	}

	.avatar--interactive:hover {
		filter: brightness(0.95);
	}

	.avatar--interactive:active {
		filter: brightness(0.9);
	}


	/* # Content */

	.avatar__image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar__initials {
		font-family: var(--primitives-font-family-body);
		font-weight: var(--_avatar-initials-font-weight);
		font-size: calc(var(--_avatar-initials-scale) * 100cqi);
		line-height: 1;
		--context-content-color: var(--_avatar-content-color);
		color: var(--_avatar-content-color);
		/* fit-initials shrinks wide initials via this factor (measured in JS);
		   transform (not font-size) so scrollWidth stays the natural width. The
		   optical shift rides along in the same transform — scale is applied
		   first, so the translate stays in unscaled em. */
		transform: translateY(var(--_avatar-initials-optical-shift)) scale(var(--_avatar-initials-fit));
	}

	.avatar__icon {
		width: calc(var(--_avatar-icon-scale) * 100cqi);
		--context-content-color: var(--_avatar-content-color);
		color: var(--_avatar-content-color);
	}


	/* # Badge */

	.avatar__badge {
		display: contents;
	}

	/* The middle of the rounded end stands on the edge of the circle, or further
	   in where the badge would stick out to the right or below. A longer count
	   grows to the left. The press and the hover are for the avatar. */
	::slotted([slot="badge"]) {
		--_avatar-badge-reach: var(--primitives-space-10);

		position: absolute;
		right: max(var(--_avatar-badge-min-inset), var(--_avatar-badge-edge-inset) - var(--_avatar-badge-reach));
		bottom: max(var(--_avatar-badge-min-inset), var(--_avatar-badge-edge-inset) - var(--_avatar-badge-reach));
		pointer-events: none;
	}

	::slotted([slot="badge"][size="sm"]) {
		--_avatar-badge-reach: var(--primitives-space-8);
	}

	::slotted([slot="badge"]:not([number], [text], [icon])) {
		--_avatar-badge-reach: var(--primitives-space-6);
	}

	::slotted([slot="badge"][size="sm"]:not([number], [text], [icon])) {
		--_avatar-badge-reach: var(--primitives-space-4);
	}

	@media (forced-colors: active) {
		.avatar {
			border: var(--primitives-border-width-regular) solid CanvasText;
		}
	}
`;
