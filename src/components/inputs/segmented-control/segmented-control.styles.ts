import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';

export const segmentedControlStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_segmented-control-corner-radius: var(--semantics-controls-md-corner-radius);
		--_segmented-control-background-color: var(--semantics-buttons-neutral-tinted-background-color);
		--_segmented-control-highlight-border-color: var(--semantics-buttons-neutral-tinted-highlight-border-color);
		--_segmented-control-width: auto;
		--_segmented-control-gap: var(--primitives-space-1);
		--_segmented-control-selected-z-index: 1;
		--_segmented-control-focus-z-index: 2;

		${inheritedTextReset}
		display: inline-grid;
		position: relative;
		border-radius: var(--_segmented-control-corner-radius);
		background-color: var(--_segmented-control-background-color);
		width: var(--_segmented-control-width);
		max-width: 100%;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		gap: var(--_segmented-control-gap);
		isolation: isolate;
		-webkit-user-select: none;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	:host::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_segmented-control-highlight-border-color);
		pointer-events: none;
	}

	:host([appearance="neutral-base"]) {
		--_segmented-control-background-color: var(--semantics-buttons-neutral-base-background-color);
		--_segmented-control-highlight-border-color: var(--semantics-buttons-neutral-base-highlight-border-color);
	}

	:host([size="sm"]) {
		--_segmented-control-corner-radius: var(--semantics-controls-sm-corner-radius);
	}

	:host([size="lg"]) {
		--_segmented-control-corner-radius: var(--semantics-controls-lg-corner-radius);
	}

	:host([width="full"]) {
		--_segmented-control-width: 100%;

		display: grid;
	}

	/* A width of its own, not auto: a stretching parent (nldd-form-field) then
	   leaves it at its content width, and the parent's alignment still places it. */
	:host([width="fit-content"]) {
		--_segmented-control-width: fit-content;
		grid-auto-columns: auto;
	}

	:host([disabled]) {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Elements */

	::slotted(nldd-segmented-control-item[selected]) {
		position: relative;
		z-index: var(--_segmented-control-selected-z-index);
	}

	::slotted(nldd-segmented-control-item:focus-within) {
		position: relative;
		z-index: var(--_segmented-control-focus-z-index);
	}
`;

export const segmentedControlItemStyles = css`


	/* # Host */

	:host {
		--_segmented-control-item-corner-radius: var(--semantics-controls-md-corner-radius);
		--_segmented-control-item-min-size: var(--semantics-controls-md-min-size);
		--_segmented-control-item-block-padding: var(--semantics-controls-md-block-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-md-inline-padding);
		--_segmented-control-item-gap: var(--semantics-buttons-md-gap);
		--_segmented-control-item-font: var(--semantics-buttons-md-primary-text-font);
		--_segmented-control-item-icon-size: var(--semantics-buttons-md-icon-size);
		--_segmented-control-item-highlight-border-color: transparent;
		--_segmented-control-item-content-color: var(--semantics-buttons-neutral-tinted-content-color);
		--_segmented-control-item-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-is-hovered-background-color);
		--_segmented-control-item-is-hovered-content-color: var(--semantics-buttons-neutral-tinted-is-hovered-content-color);
		--_segmented-control-item-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-active-background-color);
		--_segmented-control-item-is-active-content-color: var(--semantics-buttons-neutral-tinted-is-active-content-color);
		--_segmented-control-item-is-selected-background-color: var(--semantics-buttons-neutral-tinted-is-selected-background-color);
		--_segmented-control-item-is-selected-content-color: var(--semantics-buttons-neutral-tinted-is-selected-content-color);
		--_segmented-control-item-is-selected-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-selected-highlight-border-color);
		--_segmented-control-item-is-selected-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-is-selected-is-hovered-background-color);
		--_segmented-control-item-is-selected-is-hovered-content-color: var(--semantics-buttons-neutral-tinted-is-selected-is-hovered-content-color);
		--_segmented-control-item-is-selected-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-selected-is-hovered-highlight-border-color);
		--_segmented-control-item-is-selected-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-selected-is-active-background-color);
		--_segmented-control-item-is-selected-is-active-content-color: var(--semantics-buttons-neutral-tinted-is-selected-is-active-content-color);
		--_segmented-control-item-is-selected-is-active-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-selected-is-active-highlight-border-color);

		${inheritedTextReset}
		display: flex;
		position: relative;
		min-width: 0;
		-webkit-tap-highlight-color: transparent;
	}

	:host(:state(appearance-neutral-base)) {
		--_segmented-control-item-content-color: var(--semantics-buttons-neutral-base-content-color);
		--_segmented-control-item-is-hovered-background-color: var(--semantics-buttons-neutral-base-is-hovered-background-color);
		--_segmented-control-item-is-hovered-content-color: var(--semantics-buttons-neutral-base-is-hovered-content-color);
		--_segmented-control-item-is-active-background-color: var(--semantics-buttons-neutral-base-is-active-background-color);
		--_segmented-control-item-is-active-content-color: var(--semantics-buttons-neutral-base-is-active-content-color);
		--_segmented-control-item-is-selected-background-color: var(--semantics-buttons-neutral-base-is-selected-background-color);
		--_segmented-control-item-is-selected-content-color: var(--semantics-buttons-neutral-base-is-selected-content-color);
		--_segmented-control-item-is-selected-highlight-border-color: var(--semantics-buttons-neutral-base-is-selected-highlight-border-color);
		--_segmented-control-item-is-selected-is-hovered-background-color: var(--semantics-buttons-neutral-base-is-selected-is-hovered-background-color);
		--_segmented-control-item-is-selected-is-hovered-content-color: var(--semantics-buttons-neutral-base-is-selected-is-hovered-content-color);
		--_segmented-control-item-is-selected-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-base-is-selected-is-hovered-highlight-border-color);
		--_segmented-control-item-is-selected-is-active-background-color: var(--semantics-buttons-neutral-base-is-selected-is-active-background-color);
		--_segmented-control-item-is-selected-is-active-content-color: var(--semantics-buttons-neutral-base-is-selected-is-active-content-color);
		--_segmented-control-item-is-selected-is-active-highlight-border-color: var(--semantics-buttons-neutral-base-is-selected-is-active-highlight-border-color);
	}

	:host([hidden]) {
		display: none;
	}

	:host(:state(size-sm)) {
		--_segmented-control-item-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_segmented-control-item-min-size: var(--semantics-controls-sm-min-size);
		--_segmented-control-item-block-padding: var(--semantics-controls-sm-block-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-sm-inline-padding);
		--_segmented-control-item-gap: var(--semantics-buttons-sm-gap);
		--_segmented-control-item-font: var(--semantics-buttons-sm-primary-text-font);
		--_segmented-control-item-icon-size: var(--semantics-buttons-sm-icon-size);
	}

	:host(:state(size-lg)) {
		--_segmented-control-item-corner-radius: var(--semantics-controls-lg-corner-radius);
		--_segmented-control-item-min-size: var(--semantics-controls-lg-min-size);
		--_segmented-control-item-block-padding: var(--semantics-controls-lg-block-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-lg-inline-padding);
		--_segmented-control-item-gap: var(--semantics-buttons-lg-gap);
		--_segmented-control-item-font: var(--semantics-buttons-lg-primary-text-font);
		--_segmented-control-item-icon-size: var(--semantics-buttons-lg-icon-size);
	}

	:host(:state(variant-icon)) {
		--_segmented-control-item-block-padding: var(--semantics-buttons-md-is-icon-only-inline-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-md-is-icon-only-inline-padding);
		--_segmented-control-item-icon-size: var(--semantics-buttons-md-is-icon-only-icon-size);
	}

	:host(:state(variant-icon):state(size-sm)) {
		--_segmented-control-item-block-padding: var(--semantics-buttons-sm-is-icon-only-inline-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-sm-is-icon-only-inline-padding);
		--_segmented-control-item-icon-size: var(--semantics-buttons-sm-is-icon-only-icon-size);
	}

	:host(:state(variant-icon):state(size-lg)) {
		--_segmented-control-item-block-padding: var(--semantics-buttons-lg-is-icon-only-inline-padding);
		--_segmented-control-item-inline-padding: var(--semantics-buttons-lg-is-icon-only-inline-padding);
		--_segmented-control-item-icon-size: var(--semantics-buttons-lg-is-icon-only-icon-size);
	}

	:host(:state(variant-icon-and-text):state(size-lg)) {
		--_segmented-control-item-block-padding: var(--primitives-space-8);
		--_segmented-control-item-inline-padding: var(--primitives-space-8);
		--_segmented-control-item-gap: var(--semantics-buttons-lg-is-stacked-gap);
		--_segmented-control-item-font: var(--primitives-font-body-xxs-medium-flat);
		--_segmented-control-item-icon-size: var(--semantics-buttons-md-is-icon-only-icon-size);
	}


	/* # Block */

	.segmented-control__item {
		box-sizing: border-box;
		display: flex;
		position: relative;
		cursor: default;
		border-radius: var(--_segmented-control-item-corner-radius);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_segmented-control-item-highlight-border-color);
		background: none;
		width: 100%;
		min-width: var(--_segmented-control-item-min-size);
		height: var(--_segmented-control-item-min-size);
		padding-block: var(--_segmented-control-item-block-padding);
		padding-inline: var(--_segmented-control-item-inline-padding);
		gap: var(--_segmented-control-item-gap);
		align-items: center;
		justify-content: center;
		--context-content-color: var(--_segmented-control-item-content-color);
		color: var(--_segmented-control-item-content-color);
		font: var(--_segmented-control-item-font);
	}

	:host(:state(size-lg):state(variant-icon-and-text)) .segmented-control__item {
		flex-direction: column;
	}

	@media (hover: hover) {
		:host(:not([selected])) .segmented-control__item:hover {
			background-color: var(--_segmented-control-item-is-hovered-background-color);
			--context-content-color: var(--_segmented-control-item-is-hovered-content-color);
			color: var(--_segmented-control-item-is-hovered-content-color);
		}
	}

	:host(:not([selected])) .segmented-control__item:active {
		background-color: var(--_segmented-control-item-is-active-background-color);
		--context-content-color: var(--_segmented-control-item-is-active-content-color);
		color: var(--_segmented-control-item-is-active-content-color);
	}

	:host([selected]) .segmented-control__item {
		--_segmented-control-item-highlight-border-color: var(--_segmented-control-item-is-selected-highlight-border-color);

		background-color: var(--_segmented-control-item-is-selected-background-color);
		--context-content-color: var(--_segmented-control-item-is-selected-content-color);
		color: var(--_segmented-control-item-is-selected-content-color);
	}

	@media (hover: hover) {
		:host([selected]) .segmented-control__item:hover {
			--_segmented-control-item-highlight-border-color: var(--_segmented-control-item-is-selected-is-hovered-highlight-border-color);

			background-color: var(--_segmented-control-item-is-selected-is-hovered-background-color);
			--context-content-color: var(--_segmented-control-item-is-selected-is-hovered-content-color);
			color: var(--_segmented-control-item-is-selected-is-hovered-content-color);
		}
	}

	:host([selected]) .segmented-control__item:active {
		--_segmented-control-item-highlight-border-color: var(--_segmented-control-item-is-selected-is-active-highlight-border-color);

		background-color: var(--_segmented-control-item-is-selected-is-active-background-color);
		--context-content-color: var(--_segmented-control-item-is-selected-is-active-content-color);
		color: var(--_segmented-control-item-is-selected-is-active-content-color);
	}

	@media (forced-colors: active) {
		:host([selected]) .segmented-control__item {
			background-color: Highlight;
		}
	}

	:host([disabled]) .segmented-control__item {
		opacity: var(--primitives-opacity-disabled);
	}

	:host(:focus-visible) {
		outline: none;
	}

	:host(:focus-visible) .segmented-control__item,
	.segmented-control__item:has(:focus-visible) {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	:host([selected]:focus-visible) .segmented-control__item,
	:host([selected]) .segmented-control__item:has(:focus-visible) {
		box-shadow: var(--semantics-focus-ring-box-shadow), inset 0 0 0 var(--primitives-border-width-thin) var(--_segmented-control-item-highlight-border-color);
	}


	/* # Elements */

	.segmented-control__item-input {
		position: absolute;
		inset: 0;
		opacity: 0;
		z-index: 1;
		margin: 0;
		width: 100%;
		height: 100%;
	}

	.segmented-control__item-text {
		pointer-events: none;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	:host(:state(variant-icon)) .segmented-control__item-text {
		display: none;
	}

	.segmented-control__item-icon {
		display: none;
		width: var(--_segmented-control-item-icon-size);
		height: var(--_segmented-control-item-icon-size);
		pointer-events: none;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	:host(:state(variant-icon-and-text)) .segmented-control__item-icon {
		display: flex;
	}

	:host(:state(variant-icon)) .segmented-control__item-icon {
		display: flex;
	}

	::slotted(nldd-icon) {
		display: block;
		width: 100%;
		height: 100%;
	}
`;
