import { css } from 'lit';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';

export const listStyles = css`
	:host {
		box-sizing: border-box;
	}

	/* Nothing in it, nothing said about it and no controls of its own: not a
	   thing on the page, so a parent that spaces its children keeps no room for
	   it either. The surface is already gone with .list__main; this takes the
	   box out of the flow. */
	:host(.is-blank) {
		display: none;
	}


	/* # Host */

	:host {
		--_list-drag-clone-top: 0px;
		--_list-drag-clone-left: 0px;
		--_list-drag-clone-opacity: 0.95;
		--_list-drag-clone-z-index: 100;
		--_list-drag-clone-width: 0px;
		--_list-drag-clone-height: 0px;
		--_list-background-color: transparent;
		--_list-highlight-border-color: transparent;
		--_list-box-padding: var(--primitives-space-4);
		--_list-box-corner-radius: var(--primitives-corner-radius-lg);
		--context-list-item-corner-radius: var(--semantics-list-items-indicator-corner-radius);
		--context-list-item-inline-inset: var(--semantics-list-items-indicator-inline-inset);
		--_list-gap: var(--primitives-space-8);
		--_list-toolbar-gap: var(--primitives-space-8);
		--_list-empty-padding: var(--primitives-space-16);
		--_list-drag-placeholder-background-color: light-dark(var(--primitives-color-neutral-50), var(--primitives-color-neutral-150));

		display: block;
		position: relative;
		width: 100%;
		isolation: isolate;
	}

	:host([hidden]) {
		display: none;
	}

	:host([dividers="never"]),
	:host([dividers="on-touch"]) {
		--context-list-divider-display: none;
	}

	@media (pointer: coarse) {
		:host([dividers="on-touch"]) {
			--context-list-divider-display: block;
		}
	}

	:host([appearance^="box"]) {
		--context-list-item-corner-radius: calc(var(--_list-box-corner-radius) - var(--_list-box-padding));
		--context-list-item-inline-inset: max(var(--semantics-list-items-indicator-inline-inset), var(--context-list-item-corner-radius));
		--_list-background-color: var(--semantics-surfaces-tinted-background-color);
		--_list-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
	}

	:host([appearance="box-base"]) {
		--_list-background-color: var(--semantics-surfaces-base-background-color);
		--_list-highlight-border-color: var(--semantics-surfaces-base-highlight-border-color);
	}


	/* # Block */

	.list {
		display: flex;
		flex-direction: column;
		gap: var(--_list-gap);
	}


	/* # Elements */

	.list__header {
		display: contents;
	}

	.list__toolbar {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--_list-toolbar-gap);
	}

	.list__toolbar[hidden] {
		display: none;
	}

	.list__main {
		--context-list-background-color: var(--context-background-color);
		display: flex;
		flex-direction: column;
	}

	/* No overflow clip: the rows sit 4px inside the frame, so their fills never
	   reach its corners and have nothing to be clipped against. Without it a
	   focus ring inside the box paints outward, like every other control in the
	   system, instead of being cut off by the frame. */
	:host([appearance^="box"]) .list__main {
		position: relative;
		border-radius: var(--_list-box-corner-radius);
		--context-background-color: var(--_list-background-color);
		${surfaceContent}
		background-color: var(--_list-background-color);
		box-shadow: inset 0 0 0 1px var(--_list-highlight-border-color);
	}

	.list__main[hidden] {
		display: none;
	}

	.list__items {
		display: flex;
		flex-direction: column;
	}

	.list__items[hidden] {
		display: none;
	}

	:host([appearance^="box"]) .list__items {
		padding-inline: calc(var(--context-list-item-inline-inset) + var(--_list-box-padding));
		padding-block: var(--_list-box-padding);
	}

	.list__empty {
		padding: var(--_list-empty-padding);
	}

	.list__empty[hidden] {
		display: none;
	}

	::slotted(.nldd-list-drag-placeholder) {
		box-sizing: border-box;
		border-radius: var(--context-list-item-corner-radius);
		background-color: var(--_list-drag-placeholder-background-color);
		pointer-events: none;
	}

	.list__drag-clone {
		display: flex;
		position: absolute;
		top: var(--_list-drag-clone-top);
		left: var(--_list-drag-clone-left);
		opacity: var(--_list-drag-clone-opacity);
		z-index: var(--_list-drag-clone-z-index);
		border-radius: var(--context-list-item-corner-radius);
		--context-background-color: var(--semantics-surfaces-base-background-color);
		${surfaceContent}
		background: var(--semantics-surfaces-base-background-color);
		pointer-events: none;
		width: var(--_list-drag-clone-width);
		height: var(--_list-drag-clone-height);
		overflow: hidden;
		flex-direction: row;
		align-items: stretch;
	}

	.list__polite-announcer,
	.list__assertive-announcer {
		${visuallyHidden}
	}


	/* # High Contrast */

	@media (forced-colors: active) {
		:host([appearance^="box"]) .list__main {
			border: 1px solid CanvasText;
		}
	}
`;
