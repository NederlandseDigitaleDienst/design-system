import { css } from 'lit';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const messengerStyles = css`


	/* # Host */

	:host {
		--_messenger-padding-inline: var(--primitives-space-16);
		--_messenger-height: var(--primitives-area-640);
		--_messenger-max-height: 80svh;
		--_messenger-background-color: var(--semantics-surfaces-base-background-color);
		--_messenger-corner-radius: var(--semantics-surfaces-corner-radius);
		--_messenger-highlight-border-z-index: 1;
		--_messenger-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_messenger-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
		--_messenger-footer-padding-bottom: var(--primitives-space-16);
		--_messenger-status-padding-bottom: var(--primitives-space-8);

		box-sizing: border-box;
		display: flex;
		width: 100%;
		flex-direction: column;
	}

	:host([appearance="box-tinted"]) {
		--_messenger-background-color: var(--semantics-surfaces-tinted-background-color);
		--_messenger-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
	}

	:host([hidden]) {
		display: none;
	}

	/* The basis of 0 keeps the messages out of the height the page gives itself,
	   so what is left is what this gets. The height is for a parent that is no
	   flex container. */
	:host([data-fills]) {
		height: 100%;
		min-height: 0;
		flex-grow: 1;
		flex-shrink: 1;
		flex-basis: 0;
	}


	/* # Block */

	.messenger {
		--context-inset-top: 0px;
		--context-inset-bottom: 0px;
		--context-messenger-padding-inline: var(--_messenger-padding-inline);
		box-sizing: border-box;
		display: flex;
		position: relative;
		height: var(--_messenger-height);
		max-height: var(--_messenger-max-height);
		overflow: hidden;
		flex-direction: column;
		isolation: isolate;
		container-type: size;
	}

	.messenger--box {
		--context-background-color: var(--_messenger-background-color);
		${surfaceContent}
		border-radius: var(--_messenger-corner-radius);
		background-color: var(--_messenger-background-color);
	}

	.messenger--box::after {
		position: absolute;
		inset: 0;
		z-index: var(--_messenger-highlight-border-z-index);
		border-radius: inherit;
		outline: var(--_messenger-highlight-border-width) solid var(--_messenger-highlight-border-color);
		outline-offset: calc(-1 * var(--_messenger-highlight-border-width));
		pointer-events: none;
		content: '';
	}

	@media (forced-colors: active) {
		.messenger--box::after {
			outline-color: CanvasText;
		}
	}

	:host([data-fills]) .messenger {
		height: auto;
		min-height: 0;
		max-height: none;
		flex-grow: 1;
	}


	/* # Elements */

	.messenger__scroller {
		display: flex;
		min-height: 0;
		flex-direction: column;
		flex-grow: 1;
	}

	.messenger__scroller.is-scrollable {
		--context-messenger-text-max-height: calc(infinity * 1px);
		overflow-y: auto;
		overflow-anchor: none;
	}

	/* !important: any style of the app on a slotted element beats a ::slotted rule without it. */
	.messenger__scroller.is-scrollable ::slotted(nldd-message-list) {
		flex-shrink: 0 !important;
		flex-basis: auto !important;
	}

	/* !important: any style of the app on a slotted element beats a ::slotted rule without it. */
	::slotted(nldd-message-list) {
		min-height: 0 !important;
		padding-inline: var(--_messenger-padding-inline) !important;
		flex-grow: 1 !important;
		flex-shrink: 1 !important;
		flex-basis: 0 !important;
	}

	.messenger__footer {
		display: flex;
		padding: 0 var(--_messenger-padding-inline) var(--_messenger-footer-padding-bottom);
		flex-direction: column;
		flex-shrink: 0;
	}

	.messenger__status.has-text {
		padding-bottom: var(--_messenger-status-padding-bottom);
	}

	.messenger__announcer {
		${visuallyHidden}
	}

	.messenger__closed-notice {
		display: flex;
		justify-content: center;
	}

	.messenger__closed-notice[hidden],
	.messenger__field[hidden] {
		display: none;
	}
`;
