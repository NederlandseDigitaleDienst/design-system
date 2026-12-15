import { css } from 'lit';
import { inheritedTextReset, visuallyHidden } from '../../../assets/styles/shadow-resets.js';
import { scrollFade } from '../../../assets/styles/scroll-fade.js';

export const messageListStyles = css`


	/* # Host */

	:host {
		--_message-list-padding-inline: var(--context-messenger-inline-padding, var(--semantics-list-items-indicator-inline-inset));
		--_message-list-padding-block: var(--primitives-space-16);
		--_message-list-focus-ring-z-index: 1;
		--_message-list-focus-ring-outline-offset: calc(-2 * var(--primitives-border-width-regular));
		--_message-list-divider-padding-block-start: var(--primitives-space-12);
		--_message-list-latest-button-inset: var(--primitives-space-24);
		--_message-list-latest-button-shadow: var(--semantics-overlays-box-shadow);

		${inheritedTextReset}
		display: flex;
		min-height: 0;
		flex-direction: column;
		overflow-anchor: none;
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

	/* A bubble has the tinted surface, and would not show on it. */
	.message-list.is-on-tinted {
		--context-message-bubble-background-color: var(--semantics-surfaces-base-background-color);
		--context-message-bubble-attachment-background-color: var(--semantics-surfaces-tinted-background-color);
	}

	/* Wider than the list by its own padding, so it does not cut off the surface
	   behind a plain message, which runs past the text. */
	.message-list__scroller {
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
		display: flex;
		flex-direction: column;
		flex-grow: 1;
	}

	/* Only when it scrolls: Chromium holds the wheel here otherwise, and the page
	   around the list would not scroll. */
	.message-list__scroller.is-scrollable {
		overscroll-behavior: contain;
	}

	${scrollFade('.message-list__scroller')}

	/* Not on the scroller: its fade would take the ring along. Inside the edge, as
	   an nldd-messenger cuts off what runs past it. */
	.message-list:has(.message-list__scroller:focus-visible)::after {
		position: absolute;
		inset-block: 0;
		inset-inline: calc(-1 * var(--_message-list-padding-inline));
		z-index: var(--_message-list-focus-ring-z-index);
		border-radius: inherit;
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--_message-list-focus-ring-outline-offset);
		pointer-events: none;
		content: '';
	}

	.message-list__items {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		justify-content: flex-end;
	}

	/* !important: any style of the app on a slotted element beats a ::slotted rule without it. */
	::slotted(nldd-divider) {
		padding-block-start: var(--_message-list-divider-padding-block-start) !important;
	}

	.message-list__loading {
		display: flex;
		justify-content: center;
	}


	/* # Latest button */

	/* Sticky for a low nldd-messenger, which scrolls the whole list. */
	.message-list__latest {
		position: sticky;
		inset-block-end: 0;
		height: 0;
		flex-shrink: 0;
	}

	.message-list__latest-button {
		position: absolute;
		inset-block-end: var(--_message-list-latest-button-inset);
		inset-inline-start: 50%;
		border-radius: var(--primitives-corner-radius-full);
		box-shadow: var(--_message-list-latest-button-shadow);
		transform: translateX(-50%);
	}

	:host(:dir(rtl)) .message-list__latest-button {
		transform: translateX(50%);
	}

	.message-list__latest-button[hidden] {
		display: none;
	}


	/* # Announcer */

	.message-list__announcer {
		${visuallyHidden}
	}
`;
