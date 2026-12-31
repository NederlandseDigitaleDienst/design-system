import { css } from 'lit';
import { wrapUiText } from '../../../utilities/text-wrap.js';
import { scrollFadeMask } from '../../../utilities/scroll-fade-mask.js';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { surfaceContent } from '../../../utilities/surface-content.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { boldText } from '../../../utilities/markdown-bold.js';

export const menuStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_menu-viewport-margin: var(--primitives-space-16);
		--_menu-width: initial;
		--_menu-min-width: var(--primitives-area-280);
		--_menu-max-width: min(100vw - 2 * var(--_menu-viewport-margin), var(--primitives-area-640));
		--_menu-max-height: calc(infinity * 1px);
		--_menu-max-items: 9999;
		--_menu-padding: var(--primitives-space-8);
		--_menu-item-size: var(--semantics-controls-md-min-size);
		--_menu-item-background-color: transparent;
		--_menu-item-is-highlighted-background-color: var(--semantics-list-items-is-highlighted-background-color);
		--_menu-item-is-highlighted-content-color: var(--semantics-list-items-is-highlighted-content-color);
		--_menu-item-is-active-background-color: var(--_menu-item-is-highlighted-background-color);
		--_menu-item-is-active-content-color: var(--_menu-item-is-highlighted-content-color);

		@media (pointer: fine) {
			--_menu-padding: var(--primitives-space-6);
			--_menu-item-size: var(--semantics-controls-sm-min-size);
		}

		/* A menu is an overlay: context from where it happens to be ANCHORED must
		   not style its items. Inside an nldd-list-item the row's cell padding
		   would cascade into the text-cells of the items and stretch every row. */
		--context-cell-padding-block: 0px;

		${inheritedTextReset}
		display: block;
		position: absolute;
		margin: 0;
		border: none;
		background: transparent;
		overflow: visible;
		padding: 0;
		-webkit-user-select: none;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	:host(:not(:popover-open)) {
		display: none;
	}

	/* A tap chooses at once, so it only shows the press. */
	:host([data-by-tap]) {
		--_menu-item-is-active-background-color: var(--semantics-list-items-is-active-background-color);
		--_menu-item-is-active-content-color: var(--semantics-list-items-is-active-content-color);
	}

	/* In the sheet of a field: the sheet is the surface, and it scrolls. */
	:host([data-inline]) {
		--_menu-width: 100%;
		--_menu-min-width: 0;
		--_menu-max-width: none;
		--_menu-padding: 0px;

		display: flex;
		position: static;
		flex-direction: column;
	}

	:host([hidden]) {
		display: none;
	}

	/* Hide the menu between opening and being placed by Floating UI, so it never
	   flashes at the popover's default position. visibility (not display) keeps it laid
	   out so its size can be measured for positioning. The positioned attribute is set
	   once reposition() finishes; cleared again on every re-open. */
	:host(:popover-open:not([positioned])) {
		visibility: hidden;
	}


	/* # Block */

	.menu {
		--context-background-color: var(--semantics-surfaces-base-background-color);
		${surfaceContent}
		display: flex;
		box-sizing: border-box;
		border-radius: var(--semantics-overlays-corner-radius);
		box-shadow: var(--semantics-overlays-box-shadow);
		background: var(--semantics-surfaces-base-background-color);
		width: var(--_menu-width, max-content);
		min-width: var(--_menu-min-width);
		max-width: var(--_menu-max-width);
		flex-direction: column;
		max-height: min(var(--_menu-max-height), calc(var(--_menu-max-items) * var(--_menu-item-size) + var(--_menu-padding) * 2));
		outline: none;
	}

	:host([data-inline]) .menu {
		border-radius: 0;
		box-shadow: none;
		max-height: none;
		flex-grow: 1;
	}

	.menu:focus-visible:not(.is-pointer-focus) {
		box-shadow: var(--semantics-focus-ring-box-shadow), var(--semantics-overlays-box-shadow);
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
	}


	/* # Elements */

	.menu__scroller {
		display: flex;
		border-radius: inherit;
		min-height: 0;
		flex-direction: column;
		overflow-x: hidden;
		overflow-y: auto;
		scroll-padding-block: var(--_menu-padding);
	}

	:host([data-inline]) .menu__scroller {
		overflow: visible;
		flex-grow: 1;
	}

	:host([data-inline]) .menu__main {
		flex-grow: 1;
	}

	:host([data-inline]) .menu__empty {
		margin-block: auto;
	}

	.menu__main {
		display: flex;
		flex-direction: column;
		padding: var(--_menu-padding);
	}

	.menu__list {
		display: flex;
		flex-direction: column;
	}

	.menu__header {
		box-sizing: border-box;
		border-bottom: var(--semantics-dividers-thickness) solid var(--semantics-dividers-color);
		flex-shrink: 0;
	}

	.menu__header[hidden] {
		display: none;
	}

	.menu__footer {
		box-sizing: border-box;
		border-top: var(--semantics-dividers-thickness) solid var(--semantics-dividers-color);
		flex-shrink: 0;
	}

	.menu__footer[hidden] {
		display: none;
	}

	.menu__empty {
		padding: var(--primitives-space-8);
	}

	.menu__back-button {
		display: flex;
		box-sizing: border-box;
		border: none;
		border-radius: var(--semantics-controls-md-corner-radius);
		background: transparent;
		width: 100%;
		min-height: var(--_menu-item-size);
		padding: var(--primitives-space-8);
		flex-direction: row;
		align-items: center;
		text-align: start;
		appearance: none;
		--context-content-color: var(--semantics-content-secondary-color);

		@media (pointer: fine) {
			border-radius: var(--semantics-controls-sm-corner-radius);
			padding: var(--primitives-space-4) var(--primitives-space-8);
		}
	}

	/* Hover gated to hover-capable pointers: touch's sticky :hover would
	 * otherwise leave the back button highlighted after opening a submenu. */

	@media (hover: hover) {
		.menu__back-button:hover {
			background-color: var(--_menu-item-is-highlighted-background-color);
			--context-content-color: var(--_menu-item-is-highlighted-content-color);
		}
	}

	.menu__back-button:active:hover {
		background-color: var(--_menu-item-is-highlighted-background-color);
		--context-content-color: var(--_menu-item-is-highlighted-content-color);
	}

	.menu__back-button:focus-visible {
		position: relative;
		z-index: 1;
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.menu__back-button-icon {
		display: flex;
		margin-inline-end: var(--primitives-space-6);
		width: var(--primitives-space-20);
		height: var(--primitives-space-20);
		flex-shrink: 0;
	}

	.menu__back-button-text {
		min-width: 0;
		/* No context: the text reads the color the button sets. */
		color: var(--context-content-color);
		font: var(--primitives-font-body-md-regular-tight);
		${wrapUiText}
		text-wrap: pretty;
		flex: 1 1 0;
	}

	.menu__back-button-divider {
		margin: var(--primitives-space-4) 0;
		background-color: var(--semantics-dividers-color);
		height: var(--semantics-dividers-thickness);
	}


	/* Sibling of .menu so role="status" stays outside menu's required-owned
	   children (WCAG 4.1.3); visually hidden, kept in the a11y tree. */
	.menu__announcer {
		${visuallyHidden}
	}

	${scrollFadeMask('.menu__scroller')}

	:host([data-inline]) .menu__scroller {
		mask-image: none;
		animation: none;
	}


	/* # Bold */

	${boldText}
`;

export const menuItemStyles = css`


	/* # Host */

	/* --_menu-item-size, --_menu-item-background-color and
	   --_menu-item-is-highlighted-* come from the nldd-menu around the item. */
	:host {
		--_menu-item-is-expanded-content-color: var(--primitives-color-neutral-1000);
		--_menu-item-is-destructive-content-color: var(--semantics-content-critical-color);
		--_menu-item-content-color: var(--context-content-color);
		--_menu-item-content-secondary-color: var(--context-content-secondary-color);
		--_menu-item-confirm-duration: var(--primitives-transition-duration-fast);
		--_menu-item-confirm-hold-duration: var(--primitives-transition-duration-fast);

		${inheritedTextReset}
		display: block;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}

	/* ## Open submenu opener
	 *
	 * Lighter neutral bg while the cursor is in the submenu — the active
	 * item is in the submenu, the opener just marks the branch. The
	 * highlighted/hover rule below upgrades back to the bold accent when
	 * the cursor returns to the opener. */

	.menu__item[aria-expanded="true"] {
		--_menu-item-background-color: light-dark(var(--primitives-color-neutral-100), var(--primitives-color-neutral-250));
		--context-content-color: var(--_menu-item-is-expanded-content-color);
		--context-content-secondary-color: var(--_menu-item-is-expanded-content-color);
	}

	/* ## Highlighted or pressed
	 *
	 * :hover on [aria-expanded="true"] covers the cursor-on-open-opener
	 * case where [highlighted] has been cleared by submenu-open.
	 * :active:hover is the press flash on touch (neutralised during
	 * scroll, see Scrolling below). */

	:host([highlighted]) .menu__item,
	.menu__item[aria-expanded="true"]:hover {
		--_menu-item-background-color: var(--_menu-item-is-highlighted-background-color);
		--context-content-color: var(--_menu-item-is-highlighted-content-color);
		--context-content-secondary-color: var(--_menu-item-is-highlighted-content-color);
	}

	.menu__item:active:hover {
		--_menu-item-background-color: var(--_menu-item-is-active-background-color);
		--context-content-color: var(--_menu-item-is-active-content-color);
		--context-content-secondary-color: var(--_menu-item-is-active-content-color);
	}

	/* ## Destructive */

	:host([destructive]) {
		--_menu-item-is-highlighted-background-color: light-dark(var(--primitives-color-critical-550), var(--primitives-color-critical-650));
		--_menu-item-is-highlighted-content-color: var(--primitives-color-neutral-0);
		--_menu-item-is-active-background-color: var(--_menu-item-is-highlighted-background-color);
		--_menu-item-is-active-content-color: var(--_menu-item-is-highlighted-content-color);
		--context-content-color: var(--_menu-item-is-destructive-content-color);
		--context-content-secondary-color: var(--_menu-item-is-destructive-content-color);
	}

	/* ## Scrolling
	 *
	 * A finger that scrolls the menu presses no item: the press flash goes, and
	 * the item keeps its own colors, a destructive one too. */

	:host([scroll-active]) {
		--_menu-item-is-highlighted-background-color: transparent;
		--_menu-item-is-highlighted-content-color: var(--_menu-item-content-color);
		--_menu-item-is-active-background-color: transparent;
		--_menu-item-is-active-content-color: var(--_menu-item-content-color);
	}


	/* # Elements */

	.menu__item {
		display: flex;
		box-sizing: border-box;
		border: none;
		border-radius: var(--semantics-controls-md-corner-radius);
		background: var(--_menu-item-background-color);
		width: 100%;
		min-height: var(--_menu-item-size);
		padding: var(--primitives-space-8);
		flex-direction: row;
		align-items: center;
		text-align: start;
		appearance: none;
		@media (pointer: fine) {
			border-radius: var(--semantics-controls-sm-corner-radius);
			padding: var(--primitives-space-4) var(--primitives-space-8);
		}
	}

	.menu__item-check-mark-icon {
		display: flex;
		margin-inline-end: var(--primitives-space-4);
		width: var(--primitives-space-24);
		flex-shrink: 0;
		justify-content: center;
	}

	.menu__item-icon {
		display: flex;
		margin-inline-end: var(--primitives-space-8);
		width: var(--primitives-space-20);
		flex-shrink: 0;
		flex-direction: column;
		align-items: center;
	}

	.menu__item-icon[hidden] {
		display: none;
	}

	.menu__item-icon slot {
		display: contents;
	}

	::slotted([slot="icon"]) {
		display: block;
		flex-shrink: 0;
	}

	.menu__item-text {
		/* The longest word is the floor, up to half of the item: an automatic
		   minimum is capped by the width. The size itself comes from flex. */
		width: 50%;
		min-width: auto;
		/* No context: the text reads the color the item sets. */
		color: var(--context-content-color);
		font: var(--primitives-font-body-md-regular-tight);
		${wrapUiText}
		text-wrap: pretty;
		flex: 1 1 0;
	}

	.menu__item-details,
	.menu__item-shortcut {
		margin-inline-start: var(--primitives-space-8);
		min-width: min-content;
		--context-content-color: var(--context-content-secondary-color);
		color: var(--context-content-secondary-color);
		font: var(--primitives-font-body-md-regular-tight);
		text-align: end;
		${wrapUiText}
		text-wrap: pretty;
		flex: 0 1 auto;
	}

	.menu__item-submenu-icon {
		display: flex;
		margin-inline-start: var(--primitives-space-6);
		width: var(--primitives-space-20);
		flex-shrink: 0;
	}

	/* A link item (href) renders as <a>; strip the UA link color/underline so
	   it is visually identical to the button variant. The text color is owned
	   by .menu__item-text. The control cursor token (default, like the
	   other controls) replaces the UA link pointer and stays overridable. */
	a.menu__item {
		position: relative;
		color: inherit;
		text-decoration: none;
		cursor: var(--semantics-controls-link-cursor);
	}

	/* Visually hidden: part of the link's accessible name, never shown. */
	.menu__link-hint {
		${visuallyHidden}
	}

	.menu__item:focus-visible {
		position: relative;
		z-index: 1;
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	:host([disabled]) .menu__item {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}


	/* ## Confirmed
	 *
	 * The chosen item blinks once before the menu closes, as on macOS: the
	 * highlight goes off for a third of the duration and comes back. A tap
	 * has no hover to blink from, so it holds the highlight instead. */

	:host([confirming]) .menu__item {
		animation: menu-item-confirm var(--_menu-item-confirm-duration) step-end;
	}

	:host([confirming="touch"]) .menu__item {
		animation: menu-item-confirm-hold var(--_menu-item-confirm-hold-duration) step-end;
	}

	@keyframes menu-item-confirm {
		0% {
			--_menu-item-background-color: transparent;
			--context-content-color: var(--_menu-item-content-color);
			--context-content-secondary-color: var(--_menu-item-content-secondary-color);
		}
		33.333% {
			--_menu-item-background-color: var(--_menu-item-is-highlighted-background-color);
			--context-content-color: var(--_menu-item-is-highlighted-content-color);
			--context-content-secondary-color: var(--_menu-item-is-highlighted-content-color);
		}
	}


	@keyframes menu-item-confirm-hold {
		0%, 100% {
			--_menu-item-background-color: var(--_menu-item-is-highlighted-background-color);
			--context-content-color: var(--_menu-item-is-highlighted-content-color);
			--context-content-secondary-color: var(--_menu-item-is-highlighted-content-color);
		}
	}


	@media (prefers-reduced-motion: reduce) {
		.menu__item {
			transition: none;
			animation: none;
		}
	}


	@media (forced-colors: active) {
		:host([highlighted]) .menu__item,
		.menu__item:hover,
		.menu__item:focus-visible {
			background-color: Highlight;
			color: HighlightText;
		}

		.menu__item-text,
		.menu__item-details,
		.menu__item-shortcut {
			color: inherit;
		}
	}


	/* # Bold */

	${boldText}
`;

export const menuDividerStyles = css`


	/* # Host */

	:host {
		display: flow-root;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Divider */

	.menu__divider {
		margin: var(--primitives-space-4) 0;
		background-color: var(--semantics-dividers-color);
		height: var(--semantics-dividers-thickness);
	}
`;

export const menuGroupStyles = css`


	/* # Host
	 *
	 * Auto top/bottom dividers via border-top/-bottom; suppressed for the
	 * first item (top) and when followed by another group or last item
	 * (bottom). Both flags are set by the parent menu (data-no-top-divider /
	 * data-no-bottom-divider): CSS :first-child / :last-child can't see hidden
	 * siblings, nor the header slot's div that becomes the first light-DOM
	 * child (which would leave a first group no longer :first-child). */

	:host {
		${inheritedTextReset}
		display: flow-root;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.menu__group {
		margin-top: var(--primitives-space-4);
		margin-bottom: var(--primitives-space-4);
		border-top: var(--semantics-dividers-thickness) solid var(--semantics-dividers-color);
		border-bottom: var(--semantics-dividers-thickness) solid var(--semantics-dividers-color);
		padding-top: var(--primitives-space-6);
		padding-bottom: var(--primitives-space-4);
	}

	:host(:first-child) .menu__group,
	:host([data-no-top-divider]) .menu__group {
		border-top: none;
		padding-top: var(--primitives-space-2);
	}

	:host([data-no-bottom-divider]) .menu__group {
		margin-bottom: 0;
		border-bottom: none;
		padding-bottom: var(--primitives-space-2);
	}


	/* # Title */

	.menu__group-title {
		margin: 0;
		padding-top: 0;
		padding-right: var(--primitives-space-8);
		padding-bottom: var(--primitives-space-1);
		padding-left: var(--primitives-space-4);
		font: var(--primitives-font-body-sm-regular-tight);
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
		text-wrap: balance;
	}


	/* # Items wrapper
	 *
	 * display: block keeps the role="group" wrapper as a real box so the
	 * a11y tree exposes role + aria-labelledby reliably (display: contents
	 * has historical a11y-tree bugs in older WebKit/Chromium). */

	.menu__group-items {
		display: flex;
		flex-direction: column;
	}
`;
