import { css, unsafeCSS, type CSSResult } from 'lit';

/**
 * Reset for slotted (light-DOM) content in shadow-DOM components.
 *
 * Slotted nodes live in the consumer's document, so document-level CSS —
 * Tailwind Preflight, Bootstrap Reboot, a bespoke host reset — beats a
 * component's `::slotted()` rules for any *normal* declaration, regardless of
 * specificity. That bleeds host styling into our components and breaks visual
 * consistency across consumers.
 *
 * `all: revert !important` closes that gap: an *important* declaration from the
 * shadow tree beats document declarations (even important ones), and `revert`
 * rolls each property back to its user-agent default — a stable, host-independent
 * baseline. Properties a host might weaponise (`display: none`,
 * `pointer-events: none`, stray margins/decoration) fall back to UA defaults.
 *
 * Usage — place at the START of a `::slotted()` rule, then declare the
 * properties the component owns, each `!important` so it wins over the revert:
 *
 * ```ts
 * css`
 *   ::slotted(:not([slot])) {
 *     ${slottedReset}
 *     ${inheritedTextReset}
 *     color: var(--semantics-content-color) !important;
 *     font: var(--_title-font) !important;
 *   }
 * `
 * ```
 *
 * NOTE: `revert` does NOT isolate *inherited* properties — they still flow in
 * from the host via the chain `body → host → :host → slot`. For slotted text,
 * add {@link inheritedTextReset} to seal the inherited typography that `font`
 * does not cover.
 */
export const slottedReset = css`
	all: revert !important;
`;

/**
 * A `<p>`, `<span>` or heading of the consumer in a slot whose box the
 * component draws: it takes the text style of that box. Only for
 * `::slotted()` rules on those elements. `all: revert` drops what the page sets
 * on its own paragraphs and headings; the margin and the heading size of the
 * browser go with the two lines after it. Each is `!important`, because a rule
 * of the page beats a normal `::slotted()` declaration whatever its specificity.
 */
export const slottedBlockReset = css`
	all: revert !important;
	margin: 0 !important;
	font: inherit !important;
`;

/**
 * The rules for an nldd-text in a slot whose region the component draws, such
 * as the text of a cell or the help text of a field: it takes the text style
 * of that region, as a `<p>` does, and keeps the inline styles of nldd-text (a
 * link, code, bold). `all: revert` drops its own size, color and measure; the
 * region's font, color and hyphenation reach it by inheritance, also before
 * nldd-text is defined. `all: revert` drops what hides an element with
 * `hidden` too, so a rule gives that back. Each is `!important`, because a
 * rule of the page (`nldd-text { display: … }`) beats a normal `::slotted()`
 * declaration whatever its specificity.
 *
 * `selector` is what goes in `::slotted()`: `nldd-text`, or `[slot="help-text"]`.
 */
export const slottedText = (selector: string): CSSResult => {
	const slotted = unsafeCSS(selector);
	return css`
		::slotted(${slotted}) {
			${slottedBlockReset}
		}

		::slotted(${slotted}:not([hidden])) {
			display: block !important;
		}

		::slotted(${slotted}[hidden]) {
			display: none !important;
		}
	`;
};

/**
 * Inherited typography that the `font` shorthand does NOT cover and that a host
 * can otherwise leak into our text — directly (`a { text-decoration }`) or via
 * inheritance (`body { letter-spacing }`). Used in two places:
 *
 * - inside `::slotted(…)` to lock the consumer's slotted text (pair with
 *   {@link slottedReset}), and
 * - inside `:host`, as a guard block right after the `--_*` vars, to lock the
 *   component's OWN shadow text against host inheritance (no `all: revert` there).
 *
 * `text-align` is locked to `start` (logical, RTL-safe) — a host cannot center or
 * justify our text. A component that needs a different alignment sets it
 * explicitly on its own element, which overrides this inherited default.
 */
export const inheritedTextReset = css`
	text-align: start !important;
	letter-spacing: normal !important;
	word-spacing: normal !important;
	text-transform: none !important;
`;
