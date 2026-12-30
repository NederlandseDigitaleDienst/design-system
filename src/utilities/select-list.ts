import { css, unsafeCSS, type CSSResult } from 'lit';

const CHECK_MARK_URL = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 96 96\'%3E%3Cpath fill=\'black\' d=\'M76.8 30.8 38 69.7 19.2 50.8l5.6-5.6L38 58.3l33.2-33.1z\'/%3E%3C/svg%3E';

/**
 * The open list of a `<select>` in a shadow root, in the look of nldd-menu.
 * Only for a mouse or trackpad: touch keeps the picker of the device, and so
 * does a browser without `appearance: base-select`.
 *
 * dropdown.css says the same for the `<select>` an app puts in nldd-dropdown,
 * which no shadow root reaches. A test in select-list.test.ts compares the two.
 */
export function selectList(selector: string): CSSResult {
	const select = unsafeCSS(selector);
	return css`
		${select} option {
			background-color: var(--semantics-surfaces-base-background-color);
			--context-content-color: var(--semantics-content-color);
			color: var(--semantics-content-color);
		}

		@supports (appearance: base-select) {
			@media (pointer: fine) {
				${select} {
					min-width: 0;
					min-height: 0;
					align-items: center;
					appearance: base-select;
				}

				${select}::picker(select) {
					box-sizing: border-box;
					margin: 0;
					border: none;
					border-radius: var(--semantics-overlays-corner-radius);
					box-shadow: var(--semantics-overlays-box-shadow);
					background-color: var(--semantics-surfaces-base-background-color);
					max-width: min(100vw - 2 * var(--primitives-space-16), var(--primitives-area-640));
					/* Safari lays a taller list over the button; half the window always fits
					   above or below it. */
					max-height: calc(50vh - var(--primitives-space-24));
					padding: var(--primitives-space-6);
					appearance: base-select;
				}

				${select}::picker-icon {
					display: none;
				}

				${select} option {
					box-sizing: border-box;
					display: flex;
					outline: none;
					border-radius: var(--semantics-controls-sm-corner-radius);
					min-height: var(--semantics-controls-sm-min-size);
					padding: var(--primitives-space-4) var(--primitives-space-8);
					gap: var(--primitives-space-4);
					align-items: center;
					font: var(--primitives-font-body-md-regular-tight);
					white-space: normal;
				}

				${select} option:focus {
					background-color: var(--semantics-list-items-is-highlighted-background-color);
					--context-content-color: var(--semantics-list-items-is-highlighted-content-color);
					color: var(--semantics-list-items-is-highlighted-content-color);
				}

				${select} option::checkmark {
					content: '';
					background-color: currentColor;
					width: var(--primitives-space-24);
					height: var(--primitives-space-24);
					flex-shrink: 0;
					mask: url("${unsafeCSS(CHECK_MARK_URL)}") center / contain no-repeat;
				}

				@media (forced-colors: active) {
					${select}::picker(select) {
						border: var(--primitives-border-width-thin) solid CanvasText;
					}

					${select} option:focus {
						background-color: Highlight;
						color: HighlightText;
						forced-color-adjust: none;
					}
				}
			}
		}
	`;
}

/** The text of every option, one per line. As the content of a hidden box it
 *  gives the width of the longest: a select with a list the page draws is only
 *  as wide as the chosen option. */
export function optionTexts(select: HTMLSelectElement | null): string {
	return Array.from(select?.options ?? [], (option) => option.label).join('\n');
}

/** Moves the one highlight of a list the page draws along with the pointer, as
 *  in nldd-menu. A list the browser draws sends no pointer events. */
export function focusOptionUnderPointer(event: PointerEvent): void {
	const option = (event.target as Element).closest('option');
	if (option && !option.disabled && !option.matches(':focus')) option.focus({ preventScroll: true });
}

/** Whether a blur, caught on the select in the capture phase, moves focus to an
 *  option. A list the page draws has no `toggle` event, but it is open for as
 *  long as focus is on one of its options. */
export function movesToOption(event: FocusEvent): boolean {
	return event.relatedTarget instanceof HTMLOptionElement
		&& (event.currentTarget as Element).contains(event.relatedTarget);
}
