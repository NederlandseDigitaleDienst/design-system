import { css } from 'lit';
import { surfaceContent, visuallyHidden } from '../../../assets/styles/shadow-resets.js';

export const messengerStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_messenger-inline-padding: var(--primitives-space-16);
		--_messenger-height: var(--primitives-area-640);
		--_messenger-max-height: 80svh;
		--_messenger-background-color: var(--semantics-surfaces-base-background-color);
		--_messenger-corner-radius: var(--semantics-surfaces-corner-radius);
		--_messenger-highlight-border-z-index: 1;
		--_messenger-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_messenger-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
		--_messenger-footer-padding-bottom: var(--primitives-space-16);
		--_messenger-status-padding-bottom: var(--primitives-space-8);

		display: flex;
		width: 100%;
		flex-direction: column;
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
		--context-messenger-inline-padding: var(--_messenger-inline-padding);
		box-sizing: border-box;
		display: flex;
		position: relative;
		height: var(--_messenger-height);
		max-height: var(--_messenger-max-height);
		overflow: hidden;
		flex-direction: column;
		isolation: isolate;
		/* What the field grows to is a share of this height. */
		container-type: size;
	}

	.messenger--box {
		--context-background-color: var(--_messenger-background-color);
		${surfaceContent}
		border-radius: var(--_messenger-corner-radius);
		background-color: var(--_messenger-background-color);
	}

	.messenger--box-tinted {
		--_messenger-background-color: var(--semantics-surfaces-tinted-background-color);
		--_messenger-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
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

	/* Too low to keep the field in view beside the messages: one scroll for both,
	   and a field as high as its text. */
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
		flex-grow: 1 !important;
		flex-shrink: 1 !important;
		flex-basis: 0 !important;
		padding-inline: var(--_messenger-inline-padding) !important;
	}

	.messenger__footer {
		display: flex;
		flex-shrink: 0;
		padding: 0 var(--_messenger-inline-padding) var(--_messenger-footer-padding-bottom);
		flex-direction: column;
	}

	/* Always there, so the line is heard when it comes. */
	.messenger__status.has-text {
		padding-bottom: var(--_messenger-status-padding-bottom);
	}

	.messenger__announcement {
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


	/* # High Contrast */

	@media (forced-colors: active) {
		.messenger--box::after {
			outline-color: CanvasText;
		}
	}
`;
