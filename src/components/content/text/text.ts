/**
 * Nederlandse Digitale Dienst Text Component (Lit + TypeScript)
 *
 * One run of body text at a size from the type scale. It is what you reach for
 * where an app would otherwise write a bare `<p>` and inherit whatever the page
 * happens to set: a line under a title, a sentence on a surface, a caption.
 *
 * Every combination it offers exists as a token, so it cannot invent typography:
 * it only names what the scale already has. The three axes are the same three
 * the tokens carry: size, weight and line height.
 *
 * Plain text goes in `text`, and the component draws a `<p>` for it. Text with
 * a link, a `<strong>` or a tag goes in the slot, in a `<p>` of your own, or a
 * `<span>` where the text is no paragraph, such as a label or a number. What
 * is in the slot is in the HTML before any script runs; `text` is drawn in the
 * browser. On a page of a website that has to read without script, use the
 * slot. The element in the slot takes the text style of the component: a font,
 * margin or other style the page sets on it does not apply.
 *
 * Not for headings, which is `nldd-title`, and not for a block of prose with its
 * own rhythm, spacing and media widths, which is `nldd-rich-text`. This is one
 * run of text and nothing around it.
 *
 * For large letters that are not a heading, such as a number or a statement on
 * a landing page, take a display size: `display-6` to `display-1` are the sizes
 * of `nldd-title`, with its weight, typeface and line height, and they follow
 * the breakpoint as a title does. `weight` and `line-height` belong to the body
 * sizes and do nothing at a display size. For a statement larger than
 * `display-1`, give each breakpoint a size of its own with `sm-custom-size`,
 * `md-custom-size` and `lg-custom-size`.
 *
 * Color follows the context channel a list item, menu or table sets on its
 * content, so text inside a row travels with that row as it is hovered or
 * selected. Standalone that channel is unset and the semantic color answers.
 *
 * A line stops at `--semantics-text-max-width`, 40em, so it holds the same
 * number of characters at every size and a wide column does not turn one
 * sentence into a ruler. Override that variable, or `max-width` on the element,
 * where a line is meant to run the full width: a label in a table cell, a value
 * beside its own heading.
 *
 * Text breaks at spaces and hyphens. A word wider than the line, such as a long
 * compound, a URL or a code, breaks between two letters, so no text runs out of
 * a narrow box. Set `hyphens` to break long words by syllable instead, with a
 * hyphen. A display size always does that for a word of at least 12 letters.
 * A soft hyphen (`&shy;`) in the text marks a break of your own at any size.
 * Inline `<code>` breaks as the text does, at its own hyphens, and is never
 * hyphenated by syllable: a hyphen the browser adds would read as code.
 *
 * @element nldd-text
 * @keywords tekst
 * @related nldd-title, nldd-rich-text
 * @attr {'content'|'secondary'|'accent'|'success'|'warning'|'critical'} color - Text color: 'content' (the default) | 'secondary' | 'accent' | 'success' | 'warning' | 'critical'. Each follows the surface the text sits on, through the `--context-content-*` it passes on; an area of your own that sets `color` sets `--context-content-color` too.
 * @attr {'xxs'|'xs'|'sm'|'md'|'lg'|'display-6'|'display-5'|'display-4'|'display-3'|'display-2'|'display-1'} size - Text size: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' on the body scale (default: 'md'), or 'display-6' to 'display-1' for large letters that are not a heading, from small to large
 * @attr {string} sm-custom-size - A size of your own at sm, any CSS length (e.g. '56px', '3.5rem', 'clamp(3rem, 8vw, 7rem)'), for a statement larger than `display-1`. A var() works when the variable holds a length; one that is not defined leaves the text without its size, the floor included. Set per breakpoint on purpose: a breakpoint without one keeps the size from `size`, so text made large for a wide screen never breaks a narrow one. Never smaller than `display-1` at the same breakpoint: a smaller value shows as `display-1`, and a fixed length that is smaller says so in development (a relative value, such as vw, em or a percentage, is not checked there; the floor still holds). Takes the weight, typeface and line height of `display-1`. An invalid value falls back to `size`
 * @attr {string} md-custom-size - The same, at md
 * @attr {string} lg-custom-size - The same, at lg
 * @attr {'regular'|'medium'|'bold'} weight - Font weight: 'regular' | 'medium' | 'bold' (default: 'regular'). With 'bold' a slotted `<strong>` no longer stands out: there is nothing bolder in the scale.
 * @attr {'flat'|'tight'|'snug'|'loose'} line-height - Line height: 'flat' | 'tight' | 'snug' | 'loose' (default: 'snug')
 * @attr {'left'|'center'|'right'} horizontal-alignment - Where the text stands in the width it gets: 'left' | 'center' | 'right' (default: 'left'). Moves the block, which is no wider than 40em, and aligns the lines in it the same way unless `text-align` says otherwise.
 * @attr {'left'|'center'|'right'} text-align - How the lines stand in the block: 'left' | 'center' | 'right'. Unset it follows `horizontal-alignment`. Set `left` on a block in the center with more than two or three lines: they read better from one edge.
 *
 * @attr {string} text - The text, when it is plain text. The component draws it as a `<p>`. Content in the slot wins.
 * @attr {boolean} hyphens - Breaks a word of at least 6 letters by syllable, with a hyphen, as `hyphens` on nldd-rich-text does. Needs a `lang` on the page (`lang="nl"` on `<html>`): without one the browser does not hyphenate, and a long word still breaks between two letters. A display size hyphenates regardless of this attribute.
 * @slot - Text that is more than plain text, in a `<p>` of your own, or a `<span>` for text that is no paragraph (a label, a number). Inline elements in it look as they do in nldd-rich-text: `<strong>` and `<b>` take the bold weight from the scale, `<em>` and `<i>` are italic, `<a>` is an underlined link, `<code>` sits on a tinted surface in the monospace font, `<mark>` is highlighted, `<q>` is quoted in italics, and an element with `data-mention` is a mention (`<a href="…" data-mention>` as the tinted token, `<span data-mention>` without the tint; write the name without the `@`). Components such as `nldd-tag` are left alone. That styling comes from a global stylesheet, `dist/css/text.css` or `global.css`, which includes it: a shadow root cannot reach inside a slotted element.
 * @accepts p, span, strong, b, em, i, a, code, mark, q
 */

import { LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { SlotContent } from '../../../utilities/slot-content.js';
import { customElement } from '../../../utilities/custom-element.js';
import { applyCustomFontSizes, checkCustomFontSizeFloor, DISPLAY_1_FONT_SIZE, type Breakpoint } from '../../../utilities/custom-font-size.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { textStyles } from './text.styles.js';
import { template } from './text.template.js';

type Size = 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'display-6' | 'display-5' | 'display-4' | 'display-3' | 'display-2' | 'display-1';
type Weight = 'regular' | 'medium' | 'bold';
type LineHeight = 'flat' | 'tight' | 'snug' | 'loose';
type Color = 'content' | 'secondary' | 'accent' | 'success' | 'warning' | 'critical';
type HorizontalAlignment = 'left' | 'center' | 'right';
type TextAlign = 'left' | 'center' | 'right';

@customElement('nldd-text')
export class NLDDText extends LitElement {
	static override styles = textStyles;

	@property({ reflect: true, converter: reflectNonDefault<Color>('content') })
	color: Color = 'content';

	@property({ reflect: true, converter: reflectNonDefault<Size>('md') })
	size: Size = 'md';

	/** @internal Whether the slot holds something, which wins over `text`. */
	_textSlot = new SlotContent(this);

	@property({ reflect: true, attribute: 'sm-custom-size', converter: reflectNonDefault<string>('') })
	smCustomSize = '';

	@property({ reflect: true, attribute: 'md-custom-size', converter: reflectNonDefault<string>('') })
	mdCustomSize = '';

	@property({ reflect: true, attribute: 'lg-custom-size', converter: reflectNonDefault<string>('') })
	lgCustomSize = '';

	@property({ reflect: true, converter: reflectNonDefault<Weight>('regular') })
	weight: Weight = 'regular';

	@property({
		reflect: true,
		attribute: 'line-height',
		converter: reflectNonDefault<LineHeight>('snug'),
	})
	lineHeight: LineHeight = 'snug';

	@property({
		reflect: true,
		attribute: 'horizontal-alignment',
		converter: reflectNonDefault<HorizontalAlignment>('left'),
	})
	horizontalAlignment: HorizontalAlignment = 'left';

	@property({ type: String, reflect: true, attribute: 'text-align' })
	textAlign?: TextAlign;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ type: Boolean, reflect: true })
	hyphens = false;

	/** The valid custom size per breakpoint, worked out before the first paint. */
	private _customSizes: Partial<Record<Breakpoint, string>> = {};

	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		if (!changed.has('smCustomSize') && !changed.has('mdCustomSize') && !changed.has('lgCustomSize')) return;
		this._customSizes = applyCustomFontSizes(this, 'text', { sm: this.smCustomSize, md: this.mdCustomSize, lg: this.lgCustomSize });
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (!import.meta.env?.DEV) return;
		if (changed.has('smCustomSize') || changed.has('mdCustomSize') || changed.has('lgCustomSize')) {
			checkCustomFontSizeFloor(this, this._customSizes, DISPLAY_1_FONT_SIZE);
		}
	}

	override render() {
		return template.call(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-text': NLDDText;
	}
}
