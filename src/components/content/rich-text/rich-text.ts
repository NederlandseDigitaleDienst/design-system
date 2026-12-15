/**
 * Nederlandse Digitale Dienst Rich Text Component (Lit + TypeScript)
 *
 * A container for rich text content that automatically applies responsive
 * typography. Uses no shadow DOM so styles apply to all nested elements.
 * Import nldd-rich-text.css globally in your application.
 *
 * ## Direct children
 * The rich text lays out its direct children in a grid: the vertical rhythm
 * between headings, paragraphs and lists, and the width zones below, apply to
 * those children only. A single wrapper `div` without `class`, `style`, `role`
 * or `data-rich-text-width`, as a markdown renderer or a component root produces it, is
 * passed through with `display: contents`, so its children count as direct.
 * Any other wrapper becomes a single grid item, and the paragraphs inside it
 * lose their spacing.
 *
 * The content is HTML made of block elements, so whoever produces it, a
 * server, a CMS or a markdown renderer, wraps text in a `p`. Bare text or an
 * inline element such as `strong` or `a` as a direct child lands in a column
 * of 0px, one word per line. Plain text, where a component has no attribute
 * for it, goes in nldd-text.
 *
 * ## Headings
 * The headings keep one size on every width, the one they have on a phone. A
 * heading in running text sits in a column as wide as a line of reading, on
 * any screen, so its relation to the text beside it does not change and it has
 * no reason to grow. Growing, an h2 on a wide screen was more than twice the
 * size of the text, and an article broke into blocks at every heading. Page
 * and section titles do grow: use nldd-title for those.
 *
 * ## Width zones
 * Children are placed in three zones. A child belongs to the text unless it is
 * listed, so it reads at the `main` size and is never wider than a line: text
 * (headings, paragraphs, lists, blockquote, div/section) and every component
 * that is not named below, such as nldd-box, nldd-card, nldd-banner,
 * nldd-list and a button, and code (pre, nldd-code-viewer), which scrolls
 * inside its block when a line is longer. Media, tables and a step bar (img, figure, video, iframe,
 * table, nldd-table, nldd-image, nldd-step-bar) get the `wide` accent. What
 * needs the room gets the `full` span: hr, nldd-collection and nldd-container. A child takes the room it needs inside its zone
 * (`justify-self: start`), so the room is available without being forced.
 * Overridable per child with `data-rich-text-width="main" | "wide" | "full"`. In the
 * left-aligned layout, wide and full read as a bleed to the right; with
 * `centered` they are symmetrical.
 *
 * ## Mentions
 * An element with `data-mention` reads as a mention: the name in the mention
 * color with the @ icon in front of it. Use `<a href="…" data-mention>` when the
 * person has a page to go to: it becomes the tinted token nldd-rich-text-editor shows,
 * and the tint is what says you can follow it. Use `<span data-mention>` when
 * not: it keeps the color and the icon, without the tint. Write the name without
 * the `@`: the rich text draws it. A mention in the editor's value, `[@Name](user:id)`, comes out
 * of a markdown renderer as a link to `user:id`, which goes nowhere, so turn it
 * into one of these yourself.
 *
 * ## Details
 * A `details` is a bordered block with rounded corners. Its `summary` is a
 * tinted bar as high as an md control, with a chevron at the end that points
 * down while it is closed and up once it is open, and the whole bar shows
 * hover and press. Open, the content sits on the base surface below a line,
 * where the browser supports `::details-content`; elsewhere it stays on the
 * tinted surface. Details that follow each other join into one block; give
 * them the same `name` and only one opens at a time. They stay native, so the keyboard, a screen reader and
 * find in page work as they do anywhere, and find in page opens the one it
 * finds in. When printed they are open, where the browser supports
 * `::details-content`; elsewhere a closed one prints closed. Keep what you fold
 * away short and additional: see the design guidelines on expand/collapse.
 *
 * @element nldd-rich-text
 * @keywords prose, markdown, typography, opgemaakte tekst, disclosure, details
 * @related nldd-text, nldd-title, nldd-accordion, nldd-admonition
 *
 * @attr {'full'|'fit-content'} width - 'full' (default, fills the parent) | 'fit-content', as wide as the text in it and no wider than the parent, for a surface that follows its text: an nldd-message sets it in a bubble. There are no width zones then, and a definition list has each value under its name. A component that measures itself has no width to give (an nldd-table, nldd-list, nldd-container, nldd-card and the like): with one in it the width stays full.
 * @attr {'flat'|'tight'|'snug'|'loose'} spacing - Spacing between elements: 'flat' | 'tight' | 'snug' (default) | 'loose'
 * @attr {boolean} centered - Centers the main column inside the container; without it, content is left-aligned
 * @attr {boolean} hyphens - Opt-in automatic hyphenation for running text (p,
 *   li, dd, td). Needs a correct `lang` on the page (`lang="nl"` on `<html>`,
 *   for instance): without language information the browser does not
 *   hyphenate. Without this attribute, a word wider than the column still
 *   breaks between two letters, in p, li, dt and dd, so no text runs out of
 *   it. In a table a column is never narrower than 120px, about 15 characters,
 *   or its longest word: the table scrolls instead. Inline `code` breaks as the
 *   text around it does, at its own hyphens and never by syllable, so a column
 *   with code in it is as wide as its longest piece, and a long URL makes the
 *   table scroll as a URL outside code does. Headings are hyphenated regardless
 *   of this attribute, but only a word of at least 12 letters, as in
 *   `nldd-title`, so a short word moves to the next line whole. A soft hyphen
 *   (`&shy;`) adds a place to break of your own.
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 * @accepts p, h1, h2, h3, h4, h5, h6, a, strong, b, em, i, u, s, del, ins, code, kbd, samp, var, small, mark, q, cite, abbr, sub, sup, br, span, ul, ol, li, dl, dt, dd, blockquote, pre, figure, figcaption, img, picture, source, table, thead, tbody, tfoot, tr, th, td, caption, hr, div, section, details, summary, video, iframe
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { nlddRichTextTranslations } from './rich-text.i18n.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { setState } from '../../../utilities/element-state.js';

type Spacing = 'flat' | 'tight' | 'snug' | 'loose';
type Width = 'full' | 'fit-content';

const MANAGED_LABEL_ATTR = 'data-nldd-managed-label';

/** Phrasing elements: as a direct child each becomes a grid item of its own. */
const INLINE = new Set([
	'A', 'ABBR', 'B', 'BDI', 'BDO', 'BR', 'CITE', 'CODE', 'DATA', 'DEL', 'DFN', 'EM',
	'I', 'INS', 'KBD', 'LABEL', 'MARK', 'Q', 'RUBY', 'S', 'SAMP', 'SMALL', 'SPAN',
	'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'VAR', 'WBR', 'NLDD-ICON',
]);

/** A non-blank text node or an inline element among these nodes. */
function hasInlineContent(nodes: NodeListOf<ChildNode>): boolean {
	for (const node of nodes) {
		if (node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) return true;
		if (node.nodeType === Node.ELEMENT_NODE && INLINE.has((node as Element).tagName)) return true;
	}
	return false;
}

@customElement('nldd-rich-text')
export class NLDDRichText extends withTranslations(LitElement, nlddRichTextTranslations) {

	@property({ reflect: true, converter: reflectNonDefault<Width>('full') })
	width: Width = 'full';

	@property({ reflect: true, converter: reflectNonDefault<Spacing>('snug') })
	spacing: Spacing = 'snug';

	@property({ type: Boolean, reflect: true })
	centered = false;

	@property({ type: Boolean, reflect: true })
	hyphens = false;

	private _mutationObserver?: MutationObserver;
	private _resizeObserver?: ResizeObserver;

	override createRenderRoot() {
		return this;
	}

	override connectedCallback(): void {
		super.connectedCallback();
		/* A table scrolls horizontally once its columns no longer fit. Keyboard
		 * users need it focusable to scroll (WCAG 2.1.1). Observe the host's
		 * size (catches container and viewport resizes) and the light-DOM
		 * subtree (catches added and removed tables). Both trigger a
		 * re-evaluation of every table's overflow. */
		this._resizeObserver = new ResizeObserver(() => this._syncTables());
		this._resizeObserver.observe(this);
		this._mutationObserver = new MutationObserver((records) => {
			if (records.some(r => r.type === 'childList')) this._syncTables();
			this._syncInlineContent();
		});
		// Text edits matter only to the dev check on bare text; in production they
		// would wake the observer on every keystroke in an editable child for nothing.
		this._mutationObserver.observe(this, { childList: true, subtree: true, characterData: !!import.meta.env?.DEV });
		this._syncTables();
		this._syncInlineContent();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._mutationObserver?.disconnect();
		this._mutationObserver = undefined;
		this._resizeObserver?.disconnect();
		this._resizeObserver = undefined;
	}

	/** The labels this component set itself follow a language switch. */
	override updated(): void {
		for (const table of this.querySelectorAll(`table[${MANAGED_LABEL_ATTR}]`)) {
			table.setAttribute('aria-label', this._t('components.rich-text.table-scroll-label'));
		}
	}

	/** Dev only, for nldd lint: bare text or an inline element as a direct
	 *  child, also inside the wrapper div that passes its children through. */
	private _syncInlineContent(): void {
		if (!import.meta.env?.DEV) return;
		const wrapper = this.querySelector(':scope > div:only-child:not([class], [style], [role], [data-rich-text-width])');
		setState(this, 'inline-content', hasInlineContent(this.childNodes) || (!!wrapper && hasInlineContent(wrapper.childNodes)));
	}

	private _syncTables(): void {
		for (const table of this.querySelectorAll('table')) {
			if (table.scrollWidth > table.clientWidth) {
				if (table.getAttribute('tabindex') !== '0') {
					table.setAttribute('tabindex', '0');
					// Focusable region needs an accessible name. A <caption>
					// already names the table natively, so only fall back to
					// a generic translated label when neither caption nor
					// existing aria-label/labelledby is present. Mark managed
					// labels so we can clean them up later without touching
					// consumer-set ones. (aria-label takes precedence over
					// caption, so adding it when caption exists would risk
					// silent divergence if the caption updates.)
					if (
						!table.hasAttribute('aria-label')
						&& !table.hasAttribute('aria-labelledby')
						&& !table.querySelector('caption')
					) {
						table.setAttribute('aria-label', this._t('components.rich-text.table-scroll-label'));
						table.setAttribute(MANAGED_LABEL_ATTR, '');
					}
				}
			} else if (table.getAttribute('tabindex') === '0') {
				table.removeAttribute('tabindex');
				if (table.hasAttribute(MANAGED_LABEL_ATTR)) {
					table.removeAttribute('aria-label');
					table.removeAttribute(MANAGED_LABEL_ATTR);
				}
			}
		}
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-rich-text': NLDDRichText;
	}
}
