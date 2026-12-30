import { css } from 'lit';

export const checkboxStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_checkbox-border-width: var(--primitives-border-width-regular);
		--_checkbox-border-color: light-dark(var(--primitives-color-neutral-550), var(--primitives-color-neutral-650));
		--_checkbox-background-color: var(--semantics-surfaces-base-background-color);
		--_checkbox-is-selected-border-color: var(--semantics-controls-is-selected-filled-background-color);
		--_checkbox-is-selected-background-color: var(--semantics-controls-is-selected-filled-background-color);
		--_checkbox-is-selected-icon-color: var(--semantics-controls-is-selected-filled-mark-color);
		--_checkbox-is-hovered-border-color: light-dark(var(--primitives-color-neutral-600), var(--primitives-color-neutral-700));
		--_checkbox-is-selected-is-hovered-border-color: var(--semantics-controls-is-selected-filled-is-hovered-background-color);
		--_checkbox-is-selected-is-hovered-background-color: var(--semantics-controls-is-selected-filled-is-hovered-background-color);
		--_checkbox-is-selected-is-hovered-icon-color: var(--semantics-controls-is-selected-filled-mark-color);
		--_checkbox-is-active-border-color: light-dark(var(--primitives-color-neutral-650), var(--primitives-color-neutral-750));
		--_checkbox-is-selected-is-active-border-color: var(--semantics-controls-is-selected-filled-is-active-background-color);
		--_checkbox-is-selected-is-active-background-color: var(--semantics-controls-is-selected-filled-is-active-background-color);
		--_checkbox-is-selected-is-active-icon-color: var(--semantics-controls-is-selected-filled-mark-color);

		display: inline-flex;
		isolation: isolate;
		position: relative;
		width: var(--semantics-controls-xs-min-size);
		height: var(--semantics-controls-xs-min-size);
		align-items: center;
		justify-content: center;
		-webkit-user-select: none;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	:host([hidden]) {
		display: none;
	}


	/* ## Colors */

	:host([color="content"]) {
		--_checkbox-border-color: var(--context-content-color);
		--_checkbox-background-color: transparent;
		--_checkbox-is-hovered-border-color: var(--context-content-color);
		--_checkbox-is-active-border-color: var(--context-content-color);
		--_checkbox-is-selected-border-color: var(--context-content-color);
		--_checkbox-is-selected-background-color: var(--context-content-color);
		--_checkbox-is-selected-icon-color: var(--context-content-color);
		--_checkbox-is-selected-is-hovered-border-color: var(--context-content-color);
		--_checkbox-is-selected-is-hovered-background-color: var(--context-content-color);
		--_checkbox-is-selected-is-hovered-icon-color: var(--context-content-color);
		--_checkbox-is-selected-is-active-border-color: var(--context-content-color);
		--_checkbox-is-selected-is-active-background-color: var(--context-content-color);
		--_checkbox-is-selected-is-active-icon-color: var(--context-content-color);
	}

	:host([color="content"]) .checkbox__box {
		color: inherit;
	}

	:host([color="content"]) :is(.checkbox__check-icon, .checkbox__indeterminate-icon) {
		--context-content-color: var(--context-background-color);
		color: var(--context-background-color);
	}


	/* # Elements */

	.checkbox__box {
		box-sizing: border-box;
		position: relative;
		border: var(--_checkbox-border-width) solid var(--_checkbox-border-color);
		border-radius: var(--semantics-controls-xs-corner-radius);
		background-color: var(--_checkbox-background-color);
		width: var(--semantics-controls-xs-min-size);
		height: var(--semantics-controls-xs-min-size);
		color: transparent;
		transition:
			background-color var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default),
			border-color var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default)
		;
	}

	@media (prefers-reduced-motion: reduce) {
		.checkbox__box {
			transition: none;
		}
	}

	:host(:is([checked], [indeterminate])) .checkbox__box {
		border-color: var(--_checkbox-is-selected-border-color);
		background-color: var(--_checkbox-is-selected-background-color);
		--context-content-color: var(--_checkbox-is-selected-icon-color);
		color: var(--_checkbox-is-selected-icon-color);
	}

	@media (hover: hover) {
		:host(:hover:not([disabled], [decorative])) .checkbox__box {
			border-color: var(--_checkbox-is-hovered-border-color);
		}

		:host(:is([checked], [indeterminate]):hover:not([disabled], [decorative])) .checkbox__box {
			border-color: var(--_checkbox-is-selected-is-hovered-border-color);
			background-color: var(--_checkbox-is-selected-is-hovered-background-color);
			--context-content-color: var(--_checkbox-is-selected-is-hovered-icon-color);
			color: var(--_checkbox-is-selected-is-hovered-icon-color);
		}
	}

	:host(:active:not([disabled], [decorative])) .checkbox__box {
		border-color: var(--_checkbox-is-active-border-color);
	}

	:host(:is([checked], [indeterminate]):active:not([disabled], [decorative])) .checkbox__box {
		border-color: var(--_checkbox-is-selected-is-active-border-color);
		background-color: var(--_checkbox-is-selected-is-active-background-color);
		--context-content-color: var(--_checkbox-is-selected-is-active-icon-color);
		color: var(--_checkbox-is-selected-is-active-icon-color);
	}

	:host(:focus-visible) {
		outline: none;
	}

	:host(:focus-visible) .checkbox__box {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow);
	}

	:host([disabled]:not([decorative])) .checkbox__box {
		opacity: var(--primitives-opacity-disabled);
	}

	.checkbox__check-icon,
	.checkbox__indeterminate-icon {
		display: none;
		position: absolute;
		top: 50%;
		left: 50%;
		width: var(--primitives-space-24);
		height: var(--primitives-space-24);
		transform: translate(-50%, -50%);
	}

	:host([checked]:not([indeterminate])) .checkbox__check-icon,
	:host([indeterminate]) .checkbox__indeterminate-icon {
		display: block;
	}
`;
