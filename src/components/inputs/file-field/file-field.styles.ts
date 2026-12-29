import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { wrapFileName, wrapUiText } from '../../../utilities/text-wrap.js';

export const fileFieldStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_file-field-width: 100%;
		--_file-field-corner-radius: var(--semantics-controls-md-corner-radius);
		--_file-field-min-size: var(--semantics-controls-md-min-size);
		--_file-field-inline-padding: var(--semantics-controls-md-inline-padding);
		--_file-field-value-color: var(--semantics-content-color);
		--_file-field-text-font: var(--primitives-font-body-md-regular-flat);
		--_file-field-nested-control-inset: calc((var(--_file-field-min-size) - var(--semantics-controls-sm-min-size)) / 2);
		--_file-field-nested-control-corner-radius: calc(var(--_file-field-corner-radius) - var(--_file-field-nested-control-inset));
		--_file-field-edit-button-group-is-narrow-padding-right: var(--_file-field-nested-control-inset);
		--_file-field-validation-icon-area-padding-right: var(--_file-field-inline-padding);
		--_file-field-validation-icon-size: var(--semantics-input-fields-md-validation-icon-size);
		--_file-field-highlight-border-width: var(--semantics-surfaces-highlight-border-width);
		--_file-field-highlight-border-color: var(--semantics-surfaces-tinted-highlight-border-color);
		--_file-field-background-color: var(--semantics-surfaces-tinted-background-color);
		--_file-field-drop-border-width: var(--semantics-drop-targets-border-width);
		--_file-field-page-drag-border-color: var(--semantics-drop-targets-is-available-border-color);
		--_file-field-drop-border-color: var(--semantics-drop-targets-is-over-border-color);
		--_file-field-drop-background-color: var(--semantics-drop-targets-is-over-background-color);
		--_file-field-rejected-color: var(--semantics-content-critical-color);
		--_file-field-rejected-border-color: var(--semantics-drop-targets-is-rejected-border-color);
		--_file-field-rejected-background-color: var(--semantics-drop-targets-is-rejected-background-color);
		--_file-field-file-icon-size: var(--primitives-space-24);
		--_file-field-file-icon-gap: var(--primitives-space-8);
		--_file-field-button-group-gap: var(--primitives-space-6);
		--_file-field-text-block-padding: var(--primitives-space-10);
		--_file-field-choose-text-color: var(--semantics-controls-is-selected-filled-background-color);
		--_file-field-choose-button-is-hovered-highlight-border-color: light-dark(var(--primitives-color-neutral-100), var(--primitives-color-neutral-250));
		--_file-field-choose-button-is-active-highlight-border-color: light-dark(var(--primitives-color-neutral-150), var(--primitives-color-neutral-300));
		--_file-field-choose-button-is-hovered-background-color: light-dark(var(--primitives-color-neutral-50), var(--primitives-color-neutral-100));
		--_file-field-choose-button-is-active-background-color: light-dark(var(--primitives-color-neutral-75), var(--primitives-color-neutral-150));
		--_file-field-choose-text-font: var(--primitives-font-body-md-medium-flat);
		--_file-field-area-min-height: var(--primitives-area-160);
		--_file-field-area-padding: var(--primitives-space-16);
		--_file-field-area-gap: var(--primitives-space-2);
		--_file-field-area-icon-size: var(--primitives-space-40);
		--_file-field-area-edit-button-group-padding-top: var(--primitives-space-8);
		--_file-field-area-choose-button-group-margin-top: var(--primitives-space-4);
		--_file-field-area-choose-button-group-margin-bottom: var(--primitives-space-8);
		--_file-field-drop-area-drop-hint-text-color: var(--semantics-content-color);
		--_file-field-accepted-types-color: var(--semantics-content-secondary-color);
		--_file-field-accepted-types-font: var(--primitives-font-body-sm-regular-tight);

		${inheritedTextReset}
		display: block;
		isolation: isolate;
		width: var(--_file-field-width);
		max-width: 100%;
		min-width: 0;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}

	:host([size="sm"]) {
		--_file-field-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_file-field-min-size: var(--semantics-controls-sm-min-size);
		--_file-field-inline-padding: var(--semantics-controls-sm-inline-padding);
		--_file-field-text-font: var(--primitives-font-body-sm-regular-flat);
		--_file-field-nested-control-inset: calc((var(--_file-field-min-size) - var(--semantics-controls-xs-min-size)) / 2);
		--_file-field-edit-button-group-is-narrow-padding-right: var(--primitives-space-6);
		--_file-field-validation-icon-size: var(--semantics-input-fields-sm-validation-icon-size);
		--_file-field-file-icon-size: var(--primitives-space-20);
		--_file-field-file-icon-gap: var(--primitives-space-6);
		--_file-field-text-block-padding: var(--primitives-space-6);
		--_file-field-choose-text-font: var(--primitives-font-body-sm-medium-flat);
		--_file-field-area-icon-size: var(--primitives-space-32);
		--_file-field-area-min-height: var(--primitives-area-120);
		--_file-field-area-padding: var(--primitives-space-12);
		--_file-field-area-edit-button-group-padding-top: var(--primitives-space-2);
		--_file-field-accepted-types-font: var(--primitives-font-body-xs-regular-tight);
	}

	:host([variant="area"]:not([size="sm"])) {
		--_file-field-button-group-gap: var(--primitives-space-8);
	}

	:host([directory]) {
		--_file-field-area-min-height: var(--primitives-area-200);
		--_file-field-area-stacked-min-height: var(--primitives-area-240);
	}

	:host([directory][size="sm"]) {
		--_file-field-area-min-height: var(--primitives-area-160);
		--_file-field-area-stacked-min-height: var(--primitives-area-200);
	}

	:host([disabled]) {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}


	/* # Block */

	.file-field {
		box-sizing: border-box;
		display: flex;
		position: relative;
		border-radius: var(--_file-field-corner-radius);
		background-color: var(--_file-field-background-color);
		width: 100%;
		min-width: 0;
		min-height: var(--_file-field-min-size);
		align-items: center;
	}

	.file-field::before {
		box-sizing: border-box;
		position: absolute;
		inset: 0;
		border: var(--_file-field-highlight-border-width) solid var(--_file-field-highlight-border-color);
		border-radius: inherit;
		content: "";
		pointer-events: none;
	}

	.file-field:not([class*="is-drag-"]):has(> .file-field__choose-button:hover) {
		--_file-field-highlight-border-color: var(--_file-field-choose-button-is-hovered-highlight-border-color);
	}

	.file-field:not([class*="is-drag-"]):has(> .file-field__choose-button:active) {
		--_file-field-highlight-border-color: var(--_file-field-choose-button-is-active-highlight-border-color);
	}

	.file-field.is-refused {
		cursor: default;
		-webkit-user-select: none;
		user-select: none;
	}

	.file-field.is-refused:hover {
		--_file-field-highlight-border-color: var(--_file-field-choose-button-is-hovered-highlight-border-color);
		--_file-field-background-color: var(--_file-field-choose-button-is-hovered-background-color);
	}

	.file-field.is-refused:active {
		--_file-field-highlight-border-color: var(--_file-field-choose-button-is-active-highlight-border-color);
		--_file-field-background-color: var(--_file-field-choose-button-is-active-background-color);
	}

	.file-field.is-drag-page {
		--_file-field-highlight-border-width: var(--_file-field-drop-border-width);
		--_file-field-highlight-border-color: var(--_file-field-page-drag-border-color);
	}

	.file-field.is-drag-over {
		--_file-field-highlight-border-width: var(--_file-field-drop-border-width);
		--_file-field-highlight-border-color: var(--_file-field-drop-border-color);
		--_file-field-background-color: var(--_file-field-drop-background-color);
	}

	.file-field.is-drag-rejected {
		--_file-field-highlight-border-width: var(--_file-field-drop-border-width);
		--_file-field-highlight-border-color: var(--_file-field-rejected-border-color);
		--_file-field-background-color: var(--_file-field-rejected-background-color);
	}


	/* # Elements */

	.file-field__input,
	.file-field__folder-input {
		display: none;
	}

	.file-field__menu-anchor {
		position: absolute;
		pointer-events: none;
		width: 0;
		height: 0;
	}

	.file-field__choose-button,
	.file-field__drop-area,
	.file-field__replace-area {
		box-sizing: border-box;
		display: flex;
		margin: 0;
		border: none;
		border-radius: inherit;
		padding: 0;
		background: none;
		min-width: 0;
		min-height: var(--_file-field-min-size);
		flex-grow: 1;
		align-self: stretch;
		align-items: center;
		justify-content: flex-start;
		color: inherit;
		font: inherit;
		text-align: start;
	}

	.file-field:not([class*="is-drag-"]) > .file-field__choose-button:hover {
		background-color: var(--_file-field-choose-button-is-hovered-background-color);
	}

	.file-field:not([class*="is-drag-"]) > .file-field__choose-button:active {
		background-color: var(--_file-field-choose-button-is-active-background-color);
	}

	.file-field__dismiss-button {
		position: absolute;
		inset: 0;
		z-index: 1;
		margin: 0;
		border: none;
		border-radius: inherit;
		padding: 0;
		background: none;
		cursor: default;
	}

	.file-field__dismiss-button:focus-visible,
	.file-field__choose-button:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	.file-field__dismiss-button:focus:not(:focus-visible),
	.file-field__choose-button:focus:not(:focus-visible) {
		outline: none;
	}

	.file-field__text,
	.file-field__value {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
	}

	.file-field__text {
		padding-block: var(--_file-field-text-block-padding);
		white-space: normal;
		${wrapUiText}
		text-wrap: balance;
	}

	.file-field__chosen-area {
		container: file-field-chosen-area / inline-size;
		display: grid;
		min-width: 0;
		flex-grow: 1;
		align-self: stretch;
		grid-template-columns: minmax(0, 1fr);
	}

	.file-field__chosen-file {
		display: flex;
		min-width: 0;
		align-items: center;
	}

	.file-field__chosen-file,
	.file-field__replace-area {
		grid-area: 1 / 1;
	}

	.file-field__chosen-file:not(.is-active),
	.file-field__replace-area:not(.is-active) {
		visibility: hidden;
	}

	:is(.file-field__text, .file-field__value) > * {
		grid-area: 1 / 1;
		min-width: 0;
	}

	:is(.file-field__text, .file-field__value) > :not(.is-active) {
		visibility: hidden;
	}

	.file-field__choose-text {
		--context-content-color: var(--_file-field-choose-text-color);
		color: var(--_file-field-choose-text-color);
		font: var(--_file-field-choose-text-font);
	}

	.file-field__file-icon,
	.file-field__upload-icon {
		flex-shrink: 0;
		margin-left: var(--_file-field-inline-padding);
		width: var(--_file-field-file-icon-size);
		height: var(--_file-field-file-icon-size);
		--context-content-color: var(--semantics-content-color);
		color: var(--semantics-content-color);
	}

	.file-field__upload-icon {
		--context-content-color: var(--_file-field-accepted-types-color);
		color: var(--_file-field-accepted-types-color);
	}

	.file-field:not(.file-field--area) .file-field__upload-icon + .file-field__text {
		padding-left: var(--_file-field-file-icon-gap);
	}

	.file-field:not(.file-field--area) .file-field__chosen-file {
		@container file-field-chosen-area (max-width: 14.9375rem) {
			.file-field__file-icon {
				display: none;
			}

			.file-field__value {
				padding-left: var(--_file-field-inline-padding);
			}
		}

		@container file-field-chosen-area (max-width: 19.9375rem) {
			:is(.file-field__change-button, .file-field__clear-button) {
				display: none;
			}

			.file-field__edit-button-group:last-child {
				padding-right: var(--_file-field-edit-button-group-is-narrow-padding-right);
			}
		}

		@container file-field-chosen-area (min-width: 20rem) {
			.file-field__more-button {
				display: none;
			}
		}
	}

	.file-field__chosen-file {
		@container file-field-chosen-area (max-width: 19.9375rem) {
			.file-field__folder.file-field__folder--full {
				display: none;
			}
		}

		@container file-field-chosen-area (min-width: 20rem) {
			.file-field__folder.file-field__folder--short {
				display: none;
			}
		}
	}

	.file-field__value,
	.file-field__text {
		box-sizing: border-box;
		min-width: 0;
		padding-right: var(--_file-field-inline-padding);
		padding-left: var(--_file-field-inline-padding);
		flex-grow: 1;
		--context-content-color: var(--_file-field-value-color);
		color: var(--_file-field-value-color);
		font: var(--_file-field-text-font);
	}

	.file-field__value {
		padding-left: var(--_file-field-file-icon-gap);
		white-space: nowrap;
		overflow: hidden;
	}

	.file-field__value > * {
		text-overflow: ellipsis;
		overflow: hidden;
	}

	:is(.file-field__drag-text, .file-field__drop-text, .file-field__rejected-text) {
		font: var(--_file-field-choose-text-font);
	}

	.file-field__drop-text {
		--context-content-color: var(--_file-field-choose-text-color);
		color: var(--_file-field-choose-text-color);
	}

	.file-field__rejected-text {
		--context-content-color: var(--_file-field-rejected-color);
		color: var(--_file-field-rejected-color);
	}

	.file-field__reading-text {
		display: flex;
		height: 1lh;
		align-items: center;
		justify-content: flex-start;
	}

	.file-field__drop-hint-text {
		--context-content-color: var(--semantics-content-secondary-color);
		color: var(--semantics-content-secondary-color);
	}

	.file-field__drop-area .file-field__drop-hint-text {
		--context-content-color: var(--_file-field-drop-area-drop-hint-text-color);
		color: var(--_file-field-drop-area-drop-hint-text-color);
	}

	@media (hover: none) {
		:is(.file-field__drag-text, .file-field__drop-text, .file-field__rejected-text, .file-field__drop-hint-text),
		.file-field__drop-area .file-field__text {
			display: none;
		}
	}

	.file-field__choose-button-group {
		display: flex;
		margin-top: var(--_file-field-area-choose-button-group-margin-top);
		margin-bottom: var(--_file-field-area-choose-button-group-margin-bottom);
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--_file-field-button-group-gap);
	}

	.file-field__name {
		display: flex;
		min-width: 0;
		overflow: hidden;
	}

	.file-field__folder {
		display: flex;
		min-width: 0;
	}

	:is(.file-field__name, .file-field__folder).is-wrapped {
		display: block;
		white-space: normal;
		${wrapFileName}
		text-wrap: balance;
	}

	.file-field__name.is-wrapped .file-field__name-start {
		white-space: normal;
	}

	.file-field__folder-name {
		min-width: 0;
		white-space: pre;
		text-overflow: ellipsis;
		overflow: hidden;
	}

	.file-field__folder-rest {
		flex-shrink: 0;
		white-space: pre;
	}

	.file-field__full-name,
	.file-field__announcer {
		${visuallyHidden}
	}

	.file-field__name-start {
		min-width: 0;
		white-space: pre;
		text-overflow: ellipsis;
		overflow: hidden;
	}

	.file-field__name-end {
		max-width: 100%;
		flex-shrink: 0;
		white-space: pre;
		text-overflow: ellipsis;
		overflow: hidden;
	}

	.file-field__edit-button-group {
		display: flex;
		position: relative;
		flex-shrink: 0;
		gap: var(--_file-field-button-group-gap);
		padding-right: var(--_file-field-nested-control-inset);
		align-items: center;
	}

	.file-field__edit-button-group :is(nldd-button, nldd-icon-button, nldd-token) {
		--context-control-corner-radius: var(--_file-field-nested-control-corner-radius);
	}

	.file-field__edit-button-group:not(:last-child) {
		padding-right: var(--primitives-space-0);
	}

	.file-field__validation-icon-area {
		display: flex;
		height: 100%;
		flex-shrink: 0;
		padding-right: var(--_file-field-validation-icon-area-padding-right);
		align-items: center;
		justify-content: center;
	}

	:host([valid]) .file-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-valid-icon-color);
		color: var(--semantics-input-fields-is-valid-icon-color);
	}

	:host([invalid]) .file-field__validation-icon-area {
		--context-content-color: var(--semantics-input-fields-is-invalid-icon-color);
		color: var(--semantics-input-fields-is-invalid-icon-color);
	}

	.file-field__validation-icon {
		width: var(--_file-field-validation-icon-size);
		height: var(--_file-field-validation-icon-size);
	}


	/* # Area */

	.file-field--area {
		min-height: var(--_file-field-area-min-height);
		container: file-field-area / inline-size;
	}

	@container file-field-area (max-width: 22.4375rem) {
		:host([directory]:not([size="sm"])) .file-field--area > :is(.file-field__choose-button, .file-field__drop-area, .file-field__chosen-area) {
			min-height: var(--_file-field-area-stacked-min-height);
		}
	}

	@container file-field-area (max-width: 18.6875rem) {
		:host([directory][size="sm"]) .file-field--area > :is(.file-field__choose-button, .file-field__drop-area, .file-field__chosen-area) {
			min-height: var(--_file-field-area-stacked-min-height);
		}
	}

	.file-field--area :is(.file-field__choose-button, .file-field__drop-area, .file-field__replace-area, .file-field__chosen-file) {
		padding: var(--_file-field-area-padding);
		flex-direction: column;
		gap: var(--_file-field-area-gap);
		align-items: center;
		justify-content: center;
	}

	.file-field--area :is(.file-field__upload-icon, .file-field__file-icon) {
		flex-shrink: 0;
		margin: 0;
		width: var(--_file-field-area-icon-size);
		height: var(--_file-field-area-icon-size);
	}

	.file-field.is-drag-over :is(.file-field__upload-icon, .file-field__accepted-types) {
		--context-content-color: var(--_file-field-choose-text-color);
		color: var(--_file-field-choose-text-color);
	}

	.file-field.is-drag-rejected :is(.file-field__upload-icon, .file-field__accepted-types),
	.file-field.is-refused .file-field__upload-icon {
		--context-content-color: var(--_file-field-rejected-color);
		color: var(--_file-field-rejected-color);
	}

	.file-field--area :is(.file-field__text, .file-field__value) {
		padding-block: 0;
		width: 100%;
		flex-grow: 0;
		text-align: center;
	}

	/* The surface has a fixed height and centers its content, so only the
	   shown text takes room; a hidden one that wraps would push the rest apart. */
	.file-field--area :is(.file-field__text, .file-field__value) > :not(.is-active) {
		display: none;
	}

	.file-field--area :is(.file-field__name, .file-field__folder, .file-field__reading-text) {
		justify-content: center;
	}

	.file-field--area .file-field__accepted-types {
		--context-content-color: var(--_file-field-accepted-types-color);
		color: var(--_file-field-accepted-types-color);
		font: var(--_file-field-accepted-types-font);
	}

	.file-field--area .file-field__edit-button-group {
		flex-wrap: wrap;
		justify-content: center;
		padding-top: var(--_file-field-area-edit-button-group-padding-top);
		padding-right: var(--primitives-space-0);
	}

	.file-field--area .file-field__validation-icon-area {
		position: absolute;
		top: var(--_file-field-area-padding);
		right: var(--_file-field-area-padding);
		height: auto;
		padding-right: var(--primitives-space-0);
	}


	/* # High contrast */

	@media (forced-colors: active) {
		.file-field::before {
			border-color: CanvasText;
		}

		.file-field.is-drag-over::before {
			border-color: Highlight;
		}

		.file-field.is-drag-rejected::before {
			border-style: dashed;
		}
	}
`;
