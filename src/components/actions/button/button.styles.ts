import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';
import { visuallyHidden } from '../../../utilities/visually-hidden.js';
import { wrapUiText } from '../../../utilities/text-wrap.js';

export const buttonStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		--_button-corner-radius: var(--semantics-controls-md-corner-radius);
		/* Unset outside a field, so border-radius falls back to the own corner. */
		--_button-nested-corner-radius: var(--context-control-corner-radius);
		/* A parent that stacks its buttons says so through the context variable;
		   the button's own width attribute overrides it with an inline style. */
		--_button-width: var(--context-button-width, auto);
		--_button-min-size: var(--semantics-controls-md-min-size);
		--_button-block-padding: var(--semantics-controls-md-block-padding);
		--_button-inline-padding: var(--semantics-buttons-md-inline-padding);
		--_button-text-inline-padding: var(--semantics-buttons-md-text-inline-padding);
		--_button-gap: var(--semantics-buttons-md-gap);
		--_button-font: var(--semantics-buttons-md-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-md-icon-size);
		--_button-disclosure-icon-size: var(--primitives-space-20);
		--_button-supporting-font: var(--semantics-buttons-md-supporting-text-font);
		--_button-background-color: var(--semantics-buttons-neutral-tinted-background-color);
		--_button-primary-content-color: var(--semantics-buttons-neutral-tinted-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-tinted-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-neutral-tinted-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-tinted-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-tinted-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-tinted-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-tinted-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-active-highlight-border-color);

		${inheritedTextReset}
		/* inline-flex, not inline-block: a block container puts the control on a
		   line, and the strut's descender then grows the host with the inherited
		   line-height, so the same button is taller in body text than in a form. */
		display: inline-flex;
		position: relative;
		/* A definite width, so a flex or grid parent doesn't stretch the host: an
		   inline-block shrink-wraps in normal flow, but as a flex item it would be
		   stretched to the full line while the button inside stays content-sized —
		   leaving an invisible box around the button that swallows clicks that
		   look like they land beside it. align-self would only cover flex. */
		width: fit-content;
		max-width: 100%;
		-webkit-user-select: none;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	/* iOS opens a link preview on a long press, which is ours here. A class
	   for the slotted popover, as :host(:has()) is not supported and would
	   take the whole rule down with it. */
	.button.has-interest,
	:host([interestfor]) .button {
		-webkit-touch-callout: none;
	}

	:host([size="xs"]) {
		--_button-corner-radius: var(--semantics-controls-xs-corner-radius);
		--_button-min-size: var(--semantics-controls-xs-min-size);
		--_button-block-padding: var(--semantics-controls-xs-block-padding);
		--_button-inline-padding: var(--semantics-buttons-xs-inline-padding);
		--_button-text-inline-padding: var(--semantics-buttons-xs-text-inline-padding);
		--_button-gap: var(--semantics-buttons-xs-gap);
		--_button-font: var(--semantics-buttons-xs-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-xs-icon-size);
		--_button-disclosure-icon-size: var(--primitives-space-16);
		--_button-supporting-font: var(--semantics-buttons-xs-supporting-text-font);
	}

	:host([size="sm"]) {
		--_button-corner-radius: var(--semantics-controls-sm-corner-radius);
		--_button-min-size: var(--semantics-controls-sm-min-size);
		--_button-block-padding: var(--semantics-controls-sm-block-padding);
		--_button-inline-padding: var(--semantics-buttons-sm-inline-padding);
		--_button-text-inline-padding: var(--semantics-buttons-sm-text-inline-padding);
		--_button-gap: var(--semantics-buttons-sm-gap);
		--_button-font: var(--semantics-buttons-sm-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-sm-icon-size);
		--_button-disclosure-icon-size: var(--primitives-space-18);
		--_button-supporting-font: var(--semantics-buttons-sm-supporting-text-font);
	}

	:host([size="lg"]) {
		--_button-corner-radius: var(--semantics-controls-lg-corner-radius);
		--_button-min-size: var(--semantics-controls-lg-min-size);
		--_button-block-padding: var(--semantics-controls-lg-block-padding);
		--_button-inline-padding: var(--semantics-buttons-lg-inline-padding);
		--_button-text-inline-padding: var(--semantics-buttons-lg-text-inline-padding);
		--_button-gap: var(--semantics-buttons-lg-gap);
		--_button-font: var(--semantics-buttons-lg-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-lg-icon-size);
		--_button-disclosure-icon-size: var(--primitives-space-24);
		--_button-supporting-font: var(--semantics-buttons-lg-supporting-text-font);
	}

	:host([appearance="neutral-base"]) {
		--_button-background-color: var(--semantics-buttons-neutral-base-background-color);
		--_button-primary-content-color: var(--semantics-buttons-neutral-base-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-base-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-neutral-base-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-base-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-base-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-base-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-base-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-base-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-base-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-base-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-neutral-base-is-active-highlight-border-color);
	}

	:host([appearance="neutral-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-neutral-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	:host([appearance="accent-filled"]),
	:host([appearance="primary"]) {
		--_button-background-color: var(--semantics-buttons-accent-filled-background-color);
		--_button-primary-content-color: var(--semantics-buttons-accent-filled-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-accent-filled-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-accent-filled-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-accent-filled-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-accent-filled-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-accent-filled-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-accent-filled-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-accent-filled-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-accent-filled-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-accent-filled-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-accent-filled-is-active-highlight-border-color);
	}

	:host([appearance="accent-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-accent-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-accent-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-accent-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-accent-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-accent-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-accent-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	:host([appearance="critical-tinted"]),
	:host([appearance="destructive"]) {
		--_button-background-color: var(--semantics-buttons-critical-tinted-background-color);
		--_button-primary-content-color: var(--semantics-buttons-critical-tinted-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-critical-tinted-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-critical-tinted-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-critical-tinted-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-critical-tinted-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-critical-tinted-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-critical-tinted-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-critical-tinted-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-critical-tinted-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-critical-tinted-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-critical-tinted-is-active-highlight-border-color);
	}

	:host([appearance="critical-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-critical-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-critical-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-critical-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-critical-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-critical-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-critical-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	/* The tokens derive from currentColor, which stays unresolved inside them;
	   the host sets it from the context. The filled label reads
	   --context-background-color here: inside a :root token it would freeze. */

	:host([appearance="content-tinted"]),
	:host([expanded][appearance="content-tinted"]) {
		--_button-background-color: var(--context-button-background-color, var(--semantics-buttons-content-tinted-background-color));
		--_button-primary-content-color: var(--semantics-buttons-content-tinted-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-content-tinted-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-content-tinted-highlight-border-color);
		--_button-is-hovered-background-color: var(--_button-background-color);
		--_button-is-hovered-primary-content-color: var(--_button-primary-content-color);
		--_button-is-hovered-secondary-content-color: var(--_button-secondary-content-color);
		--_button-is-hovered-highlight-border-color: var(--_button-highlight-border-color);
		--_button-is-active-background-color: var(--_button-background-color);
		--_button-is-active-primary-content-color: var(--_button-primary-content-color);
		--_button-is-active-secondary-content-color: var(--_button-secondary-content-color);
		--_button-is-active-highlight-border-color: var(--_button-highlight-border-color);

		color: var(--context-content-color);
	}

	:host([appearance="content-filled"]),
	:host([expanded][appearance="content-filled"]) {
		--_button-background-color: var(--semantics-buttons-content-filled-background-color);
		--_button-primary-content-color: var(--context-background-color);
		--_button-secondary-content-color: var(--semantics-buttons-content-filled-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-content-filled-highlight-border-color);
		--_button-is-hovered-background-color: var(--_button-background-color);
		--_button-is-hovered-primary-content-color: var(--_button-primary-content-color);
		--_button-is-hovered-secondary-content-color: var(--_button-secondary-content-color);
		--_button-is-hovered-highlight-border-color: var(--_button-highlight-border-color);
		--_button-is-active-background-color: var(--_button-background-color);
		--_button-is-active-primary-content-color: var(--_button-primary-content-color);
		--_button-is-active-secondary-content-color: var(--_button-secondary-content-color);
		--_button-is-active-highlight-border-color: var(--_button-highlight-border-color);

		color: var(--context-content-color);
	}

	/* content-filled paints its fill with currentColor, so the inner button
	   keeps the inherited color and the label color goes to the content layer.
	   The higher specificity pins it through hover, active and expanded. */
	:host([appearance="content-filled"]) .button {
		color: inherit;
	}

	:host([appearance="content-filled"]) .button > * {
		--context-content-color: var(--_button-primary-content-color);
		color: var(--_button-primary-content-color);
	}

	/* ## Expanded — default (incl. unknown variant) */

	:host([expanded]) {
		--_button-background-color: var(--semantics-buttons-neutral-tinted-is-expanded-background-color);
		--_button-primary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-expanded-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-neutral-tinted-is-expanded-is-active-highlight-border-color);
	}

	:host([expanded][appearance="neutral-base"]) {
		--_button-background-color: var(--semantics-buttons-neutral-base-is-expanded-background-color);
		--_button-primary-content-color: var(--semantics-buttons-neutral-base-is-expanded-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-base-is-expanded-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-neutral-base-is-expanded-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-base-is-expanded-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-base-is-expanded-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-base-is-expanded-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-neutral-base-is-expanded-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-base-is-expanded-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-base-is-expanded-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-base-is-expanded-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-neutral-base-is-expanded-is-active-highlight-border-color);
	}

	:host([expanded][appearance="neutral-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-neutral-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-neutral-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-neutral-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-neutral-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-neutral-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-neutral-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	:host([expanded][appearance="accent-filled"]),
	:host([expanded][appearance="primary"]) {
		--_button-background-color: var(--semantics-buttons-accent-filled-is-expanded-background-color);
		--_button-primary-content-color: var(--semantics-buttons-accent-filled-is-expanded-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-accent-filled-is-expanded-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-accent-filled-is-expanded-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-accent-filled-is-expanded-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-accent-filled-is-expanded-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-accent-filled-is-expanded-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-accent-filled-is-expanded-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-accent-filled-is-expanded-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-accent-filled-is-expanded-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-accent-filled-is-expanded-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-accent-filled-is-expanded-is-active-highlight-border-color);
	}

	:host([expanded][appearance="accent-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-accent-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-accent-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-accent-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-accent-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-accent-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-accent-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	:host([expanded][appearance="critical-tinted"]),
	:host([expanded][appearance="destructive"]) {
		--_button-background-color: var(--semantics-buttons-critical-tinted-is-expanded-background-color);
		--_button-primary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-content-secondary-color);
		--_button-highlight-border-color: var(--semantics-buttons-critical-tinted-is-expanded-highlight-border-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-critical-tinted-is-expanded-is-hovered-background-color);
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: var(--semantics-buttons-critical-tinted-is-expanded-is-hovered-highlight-border-color);
		--_button-is-active-background-color: var(--semantics-buttons-critical-tinted-is-expanded-is-active-background-color);
		--_button-is-active-primary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-critical-tinted-is-expanded-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: var(--semantics-buttons-critical-tinted-is-expanded-is-active-highlight-border-color);
	}

	:host([expanded][appearance="critical-transparent"]) {
		--_button-background-color: transparent;
		--_button-primary-content-color: var(--semantics-buttons-critical-transparent-content-color);
		--_button-secondary-content-color: var(--semantics-buttons-critical-transparent-content-secondary-color);
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-background-color: transparent;
		--_button-is-hovered-primary-content-color: var(--semantics-buttons-critical-transparent-is-hovered-content-color);
		--_button-is-hovered-secondary-content-color: var(--semantics-buttons-critical-transparent-is-hovered-content-secondary-color);
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-background-color: transparent;
		--_button-is-active-primary-content-color: var(--semantics-buttons-critical-transparent-is-active-content-color);
		--_button-is-active-secondary-content-color: var(--semantics-buttons-critical-transparent-is-active-content-secondary-color);
		--_button-is-active-highlight-border-color: transparent;
	}

	:host([width="full"]) {
		display: flex;
		width: 100%;
	}

	:host([horizontal-alignment="left"]) .button {
		justify-content: flex-start;
		text-align: left;
	}

	:host([horizontal-alignment="right"]) .button {
		justify-content: flex-end;
		text-align: right;
	}

	:host([hidden]) {
		display: none;
	}

	:host([disabled]) {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}

	:host(:state(no-highlight-border)),
	:host(:state(no-highlight-border)[expanded]) {
		--_button-highlight-border-color: transparent;
		--_button-is-hovered-highlight-border-color: transparent;
		--_button-is-active-highlight-border-color: transparent;
	}


	/* # Size inherit */

	/* In em, so the button follows the text it stands in, as a mention in
	   nldd-rich-text does. */
	:host([size="inherit"]) {
		--_button-corner-radius: var(--semantics-controls-inherit-corner-radius);
		--_button-min-size: 0;
		--_button-block-padding: 0;
		--_button-inline-padding: var(--semantics-buttons-inherit-inline-padding);
		--_button-text-inline-padding: 0px;
		--_button-gap: var(--semantics-buttons-inherit-gap);
		--_button-icon-size: var(--semantics-buttons-inherit-icon-size);
		--_button-disclosure-icon-size: var(--semantics-buttons-inherit-icon-size);
		--_button-hit-area-min-size: var(--primitives-space-24);
		--_button-font-weight: var(--primitives-font-weight-body-medium);
		--_button-supporting-text-font-weight: var(--primitives-font-weight-body-regular);
	}

	:host([size="inherit"][appearance="neutral-transparent"]),
	:host([size="inherit"][appearance="accent-transparent"]) {
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-background-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-hovered-background-color);
	}

	/* Less than a space wide, or the surface covers the word before it. */
	:host([size="inherit"][appearance$="-transparent"]) {
		--_button-inline-padding: 0.2em;
	}

	/* It reads as text, so it has the color of the text around it. */
	:host([size="inherit"][appearance="neutral-transparent"]:not([expanded])) {
		--_button-primary-content-color: var(--context-content-color);
	}

	:host([size="inherit"][appearance="critical-transparent"]) {
		--_button-is-hovered-background-color: var(--semantics-buttons-critical-tinted-background-color);
		--_button-is-active-background-color: var(--semantics-buttons-critical-tinted-is-hovered-background-color);
	}

	:host([size="inherit"][appearance="neutral-transparent"][expanded]),
	:host([size="inherit"][appearance="accent-transparent"][expanded]) {
		--_button-background-color: var(--semantics-buttons-neutral-tinted-background-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-neutral-tinted-is-hovered-background-color);
		--_button-is-active-background-color: var(--semantics-buttons-neutral-tinted-is-active-background-color);
	}

	:host([size="inherit"][appearance="critical-transparent"][expanded]) {
		--_button-background-color: var(--semantics-buttons-critical-tinted-background-color);
		--_button-is-hovered-background-color: var(--semantics-buttons-critical-tinted-is-hovered-background-color);
		--_button-is-active-background-color: var(--semantics-buttons-critical-tinted-is-active-background-color);
	}


	/* # Block */

	.button {
		box-sizing: border-box;
		display: inline-flex;
		position: relative;
		margin: 0;
		border: none;
		border-radius: var(--_button-nested-corner-radius, var(--_button-corner-radius));
		background: none;
		background-color: var(--_button-background-color);
		box-shadow: inset 0 0 0 var(--primitives-border-width-thin) var(--_button-highlight-border-color);
		width: var(--_button-width);
		min-width: var(--_button-min-size);
		max-width: 100%;
		min-height: var(--_button-min-size);
		/* A side with an icon is as far from the edge as the icon is from the top
		   and bottom. A side that ends in text gets a little more from the padding
		   of the text itself (see .button__text-area), or the label looks cramped. */
		padding-block: var(--_button-block-padding);
		padding-inline: var(--_button-inline-padding);
		gap: var(--_button-gap);
		align-items: center;
		justify-content: center;
		--context-content-color: var(--_button-primary-content-color);
		color: var(--_button-primary-content-color);
		font: var(--_button-font);
		text-align: center;
		text-decoration: none;
		text-wrap: pretty;
		${wrapUiText}
		transition:
			background-color var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default),
			color var(--primitives-transition-duration-fast) var(--primitives-transition-easing-default)
		;
		appearance: none;
	}

	:host([size="inherit"]) .button {
		font: inherit;
		text-align: start;
	}

	:host([size="inherit"]:not([appearance$="-transparent"])) .button {
		font-weight: var(--_button-font-weight);
	}

	/* The surface sticks out, so the text itself lines up with the text around it. */
	:host([size="inherit"][appearance$="-transparent"]) .button {
		margin-inline: calc(-1 * var(--_button-inline-padding));
		max-width: calc(100% + 2 * var(--_button-inline-padding));
	}

	a.button {
		cursor: var(--semantics-controls-link-cursor);
	}

	.button:hover {
		@media (hover: hover) {
			background-color: var(--_button-is-hovered-background-color);
			--context-content-color: var(--_button-is-hovered-primary-content-color);
			color: var(--_button-is-hovered-primary-content-color);
			--_button-highlight-border-color: var(--_button-is-hovered-highlight-border-color);
		}
	}

	.button:active {
		background-color: var(--_button-is-active-background-color);
		--context-content-color: var(--_button-is-active-primary-content-color);
		color: var(--_button-is-active-primary-content-color);
		--_button-highlight-border-color: var(--_button-is-active-highlight-border-color);
	}

	/* Loading keeps the control focusable (not disabled); activation is blocked in JS. */
	:host([loading]) .button {
		cursor: default;
	}

	.button:focus-visible {
		outline: var(--semantics-focus-ring-outline);
		outline-offset: var(--semantics-focus-ring-outline-offset);
		box-shadow: var(--semantics-focus-ring-box-shadow), inset 0 0 0 var(--primitives-border-width-thin) var(--_button-highlight-border-color);
	}

	.button:focus:not(:focus-visible) {
		outline: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.button,
		.button__content {
			transition: none;
		}
	}


	/* # Elements */

	.button__content {
		display: inline-flex;
		max-width: 100%;
		min-width: 0;
		align-items: center;
		/* Space between the icons and the text-area, less the padding of the text,
		   which makes it whole again: an icon stands as far from the text as ever. */
		/* Never below 0: a theme with more room for the text than the gap would
		   otherwise make it negative, and drop the declaration. */
		gap: max(0px, calc(var(--_button-gap) - var(--_button-text-inline-padding)));
		transition: opacity var(--primitives-transition-duration-slow) var(--primitives-transition-easing-default);
	}

	/* The text gives the baseline, not an icon before it. */
	:host([size="inherit"]) :is(.button__content, .button__text-area) {
		align-self: baseline;
	}

	/* At least 24 by 24px to press, also in small text or with a short name (WCAG 2.5.8). */
	:host([size="inherit"]) .button__content::before {
		content: '';
		position: absolute;
		inset-block: min(0px, calc((1lh - var(--_button-hit-area-min-size)) / 2));
		inset-inline: min(0px, calc((100% - var(--_button-hit-area-min-size)) / 2));
	}

	/* Loading crossfades the content out (opacity, not visibility, so the button
	   keeps its accessible name) while the indicator fades in. The content stays
	   laid out, so the button keeps its width. */
	:host([loading]) .button__content {
		opacity: 0;
	}

	:host([loading]) .button__disclosure-icon {
		opacity: 0;
	}

	/* Wrapper overlaid on the control, positioned against the host (which is
	   position:relative). It lives outside the <button>/<a> so the indicator's
	   role="status" live region announces loading without joining the button's
	   accessible name. The activity-indicator inside fills it and centers its
	   circle, which takes the content color from the context. */
	.button__activity-indicator {
		position: absolute;
		inset: 0;
		--context-content-color: var(--_button-primary-content-color);
		color: var(--_button-primary-content-color);
	}

	::slotted(nldd-icon) {
		display: none;
	}

	.button__text {
		min-width: 0;
	}

	/* A capped button truncates by itself: max-width is there to keep the button
	   within a bound, and a label that wrapped to three lines would defeat that. */
	:host([single-line]) .button__text,
	:host([max-width]) .button__text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The text keeps a little room of its own on both sides. Beside an icon the
	   gap gives it back; at the edge of the button it is the extra a side that
	   ends in text gets. So the button does not need to know where its icons are. */
	.button__text-area {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-inline: var(--_button-text-inline-padding);
	}

	:host([size="xs"]) .button__text-area,
	:host([size="sm"]) .button__text-area,
	:host([size="inherit"]) .button__text-area {
		flex-direction: row;
		align-items: baseline;
		gap: var(--_button-gap);
	}

	.button__supporting-text {
		min-width: 0;
		--context-content-color: var(--_button-secondary-content-color);
		color: var(--_button-secondary-content-color);
		font: var(--_button-supporting-font);
		text-wrap: pretty;
	}

	:host([size="inherit"]) .button__supporting-text {
		font: inherit;
	}

	:host([size="inherit"]:not([appearance$="-transparent"])) .button__supporting-text {
		font-weight: var(--_button-supporting-text-font-weight);
	}

	.button:hover .button__supporting-text {
		@media (hover: hover) {
			--context-content-color: var(--_button-is-hovered-secondary-content-color);
			color: var(--_button-is-hovered-secondary-content-color);
		}
	}

	.button:active .button__supporting-text {
		--context-content-color: var(--_button-is-active-secondary-content-color);
		color: var(--_button-is-active-secondary-content-color);
	}

	/* Visually-hidden link hint (another website, a new tab);
	   part of the link's accessible name but never shown. Standard recipe. */
	.button__link-hint {
		${visuallyHidden}
	}

	:host([single-line]) .button__supporting-text,
	:host([max-width]) .button__supporting-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:host(:not([size])) .button.has-supporting-text,
	:host([size="md"]) .button.has-supporting-text {
		--_button-font: var(--semantics-buttons-sm-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-md-has-supporting-text-icon-size);
		--_button-inline-padding: var(--semantics-buttons-md-has-supporting-text-inline-padding);
		--_button-block-padding: var(--primitives-space-4);
	}

	:host([size="lg"]) .button.has-supporting-text {
		--_button-font: var(--semantics-buttons-md-primary-text-font);
		--_button-icon-size: var(--semantics-buttons-lg-has-supporting-text-icon-size);
		--_button-inline-padding: var(--semantics-buttons-lg-has-supporting-text-inline-padding);
		--_button-block-padding: var(--primitives-space-4);
	}

	/* The key moves itself up a little to sit in a line of text. In the button it
	   is centered already, so this takes that back. */
	.button__shortcut {
		display: flex;
		position: relative;
		top: 0.05em;
		flex-shrink: 0;
	}

	@media (any-hover: none) {
		.button__shortcut {
			display: none;
		}
	}

	.button__start-icon,
	.button__end-icon {
		display: flex;
		width: var(--_button-icon-size);
		height: var(--_button-icon-size);
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}

	/* Those spans are only rendered for the attribute; slotted content lands in a
	   bare slot. Sizing it here rather than wrapping the slot in the same span,
	   because that span has a width and would reserve icon space on every button
	   that has no icon at all. */
	::slotted([slot="start-icon"]),
	::slotted([slot="end-icon"]) {
		flex-shrink: 0;
		width: var(--_button-icon-size);
		height: var(--_button-icon-size);
	}

	/* Room for the positioned chevron, as two spacers that grow alike: the content
	   stays centered in a stretched button, however it is stretched, and the end
	   spacer never gets narrower than the chevron and its gap. */
	:host([expandable]) .button {
		gap: 0;
	}

	:host([expandable]) .button::before,
	:host([expandable]) .button::after {
		content: '';
		flex: 1 0 0;
	}

	:host([expandable]) .button::after {
		min-width: max(0px, calc(var(--_button-gap) - var(--_button-text-inline-padding) + var(--_button-disclosure-icon-size)));
	}

	:host([expandable][horizontal-alignment="left"]) .button::before,
	:host([expandable][horizontal-alignment="right"]) .button::after {
		flex-grow: 0;
	}

	.button__disclosure-icon {
		display: block;
		position: absolute;
		top: 50%;
		inset-inline-end: var(--_button-inline-padding);
		width: var(--_button-disclosure-icon-size);
		height: var(--_button-disclosure-icon-size);
		transform: translateY(-50%);
	}
`;
