import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { scrollFadeMask } from '../../../utilities/scroll-fade-mask.js';

export const messageListStyles = css`


	/* # Host */

	:host {
		--_message-list-padding-inline: var(--context-messenger-padding-inline, var(--semantics-list-items-indicator-inline-inset));
		--_message-list-padding-block: var(--primitives-space-16);
		--_message-list-item-gap: var(--primitives-space-12);
		--_message-list-item-gap-scale: 1;
		--_message-list-bubble-continued-gap: var(--primitives-space-2);
		--_message-list-plain-continued-gap: var(--primitives-space-4);
		--_message-list-hovered-item-z-index: 1;
		--_message-list-focused-item-z-index: 2;
		--_message-list-highlighted-item-z-index: 3;
		--_message-list-focus-ring-z-index: 1;
		--_message-list-focus-ring-outline: var(--semantics-focus-ring-outline);
		--_message-list-focus-ring-outline-offset: calc(-2 * var(--primitives-border-width-regular));
		--_message-list-go-to-latest-button-inset: var(--primitives-space-24);
		--_message-list-go-to-latest-button-border-radius: var(--semantics-controls-sm-corner-radius);
		--_message-list-go-to-latest-button-box-shadow: var(--semantics-overlays-box-shadow);

		${inheritedTextReset}
		display: flex;
		min-height: 0;
		flex-direction: column;
	}

	:host([hidden]) {
		display: none;
	}


	/* # List */

	.message-list {
		display: flex;
		position: relative;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
	}

	.message-list.is-scrolling {
		overflow-anchor: none;
	}

	.message-list__scroller {
		display: flex;
		/* Holds the hidden names of continued messages, which would otherwise add
		   their place to the height of what is around the list. */
		position: relative;
		margin-inline: calc(-1 * var(--_message-list-padding-inline));
		outline: none;
		min-height: 0;
		overflow-y: auto;
		overflow-anchor: none;
		padding-block: var(--_message-list-padding-block);
		padding-inline: var(--_message-list-padding-inline);
		flex-direction: column;
		flex-grow: 1;
		isolation: isolate;
	}

	/* No fade: it does not scroll, and the mask would cut off the hover surface
	   and focus ring of the first and last message. */
	.message-list:not(.is-scrolling) .message-list__scroller {
		overflow-anchor: auto;
		overflow-y: visible;
		padding-block: 0;
		mask-image: none;
	}

	/* Only when it scrolls: Chromium holds the wheel here otherwise, and the page
	   around the list would not scroll. */
	.message-list__scroller.is-scrollable {
		overscroll-behavior: contain;
	}

	${scrollFadeMask('.message-list__scroller')}

	/* Not on the scroller: its fade would take the ring along. */
	.message-list:has(.message-list__scroller:focus-visible)::after {
		position: absolute;
		inset-block: 0;
		inset-inline: calc(-1 * var(--_message-list-padding-inline));
		z-index: var(--_message-list-focus-ring-z-index);
		border-radius: inherit;
		outline: var(--_message-list-focus-ring-outline);
		outline-offset: var(--_message-list-focus-ring-outline-offset);
		pointer-events: none;
		content: '';
	}

	/* Every item has the room above it, so the first that shows also after a
	   hidden one: the list takes that room of the first back. */
	.message-list__items {
		display: flex;
		margin-block-start: calc(var(--_message-list-item-gap) * -1);
		flex-direction: column;
		flex-grow: 1;
		justify-content: flex-end;
	}

	.message-list__older-items-activity-indicator {
		display: flex;
		padding-block-end: var(--_message-list-item-gap);
		justify-content: center;
	}


	/* # Items */

	/* !important: any style of the app on a slotted element beats a ::slotted rule. */
	::slotted(*) {
		margin-block-start: calc(var(--_message-list-item-gap) * var(--_message-list-item-gap-scale)) !important;
	}

	@media (any-hover: hover) {
		::slotted(:hover) {
			position: relative !important;
			z-index: var(--_message-list-hovered-item-z-index) !important;
		}
	}

	/* Over a neighbor under the pointer, so nothing covers the focus ring. */
	::slotted(:focus-within),
	::slotted(:state(focused)),
	::slotted(:state(pointed)) {
		position: relative !important;
		z-index: var(--_message-list-focused-item-z-index) !important;
	}

	/* Over a neighbor, whose surface a plain message overlaps and whose corner
	   can stay, also one with focus in it. */
	::slotted(:state(highlighted)) {
		position: relative !important;
		z-index: var(--_message-list-highlighted-item-z-index) !important;
	}

	::slotted(nldd-message[continued]) {
		margin-block-start: calc(var(--_message-list-bubble-continued-gap) * var(--_message-list-item-gap-scale)) !important;
	}

	::slotted(nldd-message[continued][variant="plain"]),
	:host([variant="plain"]) ::slotted(nldd-message[continued]:not([variant="bubble"])) {
		margin-block-start: calc(var(--_message-list-plain-continued-gap) * var(--_message-list-item-gap-scale)) !important;
	}


	/* # Latest button */

	.message-list__go-to-latest-button-anchor {
		position: sticky;
		inset-block-end: 0;
		height: 0;
		flex-shrink: 0;
	}

	.message-list__go-to-latest-button {
		position: absolute;
		inset-block-end: var(--_message-list-go-to-latest-button-inset);
		inset-inline: 0;
		margin-inline: auto;
		border-radius: var(--_message-list-go-to-latest-button-border-radius);
		box-shadow: var(--_message-list-go-to-latest-button-box-shadow);
		width: fit-content;
	}

	.message-list__go-to-latest-button[hidden] {
		display: none;
	}


	/* # Announcer */

	.message-list__announcer {
		${visuallyHidden}
	}
`;
