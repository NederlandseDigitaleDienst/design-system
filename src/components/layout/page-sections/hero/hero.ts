/**
 * Nederlandse Digitale Dienst Hero Component (Lit + TypeScript)
 *
 * The section that says what a page is for: it names the main goal of what
 * you can find there, draws the eye and is the visual welcome. It has a media
 * area and a content area (the main) that can stand in eleven positions. The
 * areas are rectangular; `corner` rounds one corner of each. Use it on pages
 * where a visitor first has to know where they are, such as a home or a topic
 * page; where the title already does that, a section with a title is enough.
 * Like every section it goes in an nldd-page, never in another section, and
 * lays out by the width of that page.
 *
 * The image in a hero sets the mood and is never the main content, so the
 * content area always stands on it. Over an image the content area keeps a section gap from
 * its edges, so it reads as a content area on the image rather than a frame cut out of
 * it; with `main-width="full"` it is a strip across the whole image, the same
 * gap from the sides. On mobile the image comes first and the content area below it,
 * indented by the section gap and overlapping the image by 48px. For an
 * image beside text without that relation, use a section with an image beside
 * text instead. Without media the main fills the whole area. With
 * `main-background="base"` the content area gets the highlight border of a card, with
 * or without media, so its edge shows where it stands on the base surface.
 *
 * The hero is the head of a page and sits right under the top bar, so on md
 * and lg its top padding is half that of the other page sections: the full
 * distance is meant to separate two sections, and under the top bar it reads
 * as a gap. On sm the top keeps the full distance, as the other sections do.
 * The bottom keeps the full distance to the section below. Set `padding-top`
 * to place a hero elsewhere.
 *
 * By default the content area falls over the bottom of the image and runs on below it
 * (`main-position="overlap-left"`, `overlap-center` or `overlap-right`), so the
 * image keeps its height whatever the content. The other positions keep the
 * content area on the image, for a short content area or one that stands at the top or along
 * a side.
 *
 * The height of a hero comes from its image: `media-aspect-ratio`, or a fixed
 * `media-height`. The `height` of the other page sections is not used here: as
 * a minimum height for the whole hero it stretched the content area once that sat
 * below the image. A hero given `height` says so in development.
 *
 * The content area takes the accent color of the theme, closest to its reference
 * color in both modes, with a pure white or black content color that it
 * passes on, so the text, links and icons on it keep their contrast. `main-background="base"` gives it the base surface instead. A
 * Rijkshuisstijl color per hero is gone: the theme picks the color for the
 * whole site, and a hero given one says so in development.
 *
 * @element nldd-hero
 * @related nldd-full-bleed-section
 *
 * @attr {'inherit'|'base'|'tinted'} background - Surface behind the hero (section API)
 * @attr {'accent'|'base'} main-background - Surface color of the content area: 'accent' (default), the accent color of the theme, or 'base', the base surface
 * @attr {string} corner - Rounds one corner of the media area, in the shape language of the Rijkshuisstijl: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right', or empty (or 'auto') to let the hero choose a corner the content area leaves free. With media it applies in every position: with a content area that overlaps the image takes the corner of `bottom-left`, `bottom-center` or `bottom-right`, and the content area keeps its distance from the edge and stays square; a centered content area gets its corner on the side of the corner of the image. A content area on the image stands against its edge, so a `main-width` in percent (33.33%, 50%) is a share of the image, and gets a corner at half the radius, the one pointing into the image, with more padding along its two sides so the content keeps its distance to the curve. A content area along the same edge as the rounded corner of the image stops before the curve, at the content area's padding from it; a content area along a full side, a `main-width="full"` strip and the content area on mobile stay square. On mobile a bottom corner moves to the top, and the content area stands under the image, as wide as it, instead of overlapping it. Without media the content area is the whole hero: the corner applies in every position, at half the radius, and the hero chooses top-right, or top-left for a content area on the right. The radius comes from the ribbon width: 1.5X on sm, 2X on md and lg, and is never more than a third of the shortest side of the area it rounds, so a low hero keeps a corner rather than a drop. Says so in development when the chosen corner sits under the content area, or with `width="full"`
 * @attr {'overlap-left'|'overlap-center'|'overlap-right'|'top-left'|'top-center'|'top-right'|'left'|'right'|'bottom-left'|'bottom-center'|'bottom-right'} main-position -
 *   Where the content area stands, and how it relates to the image (default: 'overlap-left'). The 'overlap-' positions
 *   let it fall `overlap-size` over the bottom of the image and run on below as far as its content needs, so the image
 *   keeps its height whatever the content; the image then has a fixed height (320px on md, 400px on lg) unless
 *   `media-height` or `media-aspect-ratio` is set, and a content area shorter than `overlap-size` ends inside the image and
 *   says so in development. The other positions keep the content area on the image; 'left'/'right' span its full height
 * @attr {string} width - Body max-width; 'full' removes the bound (section API)
 * @attr {string} media-height - Fixed height of the media area, any CSS length (e.g. '320px', '40vh'); wins over media-aspect-ratio. An invalid value falls back to the ratio
 * @attr {string} media-aspect-ratio - Aspect ratio of the media area (CSS form, '16/9' or '16:9');
 *   default '21/9'. On md/lg it sets the height of the hero, on sm the height of the media area
 * @attr {boolean} grow - Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow.
 * @attr {string} main-width - Width of the content area (default: 'auto'). 'auto' follows the content, between 480px and 640px and never wider than the image allows: a short title gets a narrow content area, a paragraph runs on to a readable line length. 'full' makes a strip across the whole image, at the top or the bottom, and is ignored with 'left'/'right'. Any CSS width (e.g. '560px', '60%') sets it exactly on md and lg, still never wider than the image allows; an invalid value falls back to 'auto'
 * @attr {string} overlap-size - With an overlap position: how far the content area falls over the bottom of the image, any CSS length (default: 160px). The overlap stays the same whatever the height of the image; a content area shorter than this ends inside the image
 * @attr {string} padding-block - Block padding override, also per edge and responsive (section API)
 * @attr {string} media-src - Source of the media area (an alternative to the media slot);
 *   ignored as soon as the media slot is filled
 * @attr {string} media-srcset - Responsive source set for media-src
 * @attr {string} media-sizes - Source sizes hint for media-src
 * @attr {string} media-alt - Alt text for media-src; empty means decorative
 *
 * @slot media - Image or illustration (img or nldd-image); fills the area and is clipped.
 * @accepts img
 *   Takes precedence over the media-src attributes. Set `alt=""` when the image is decorative;
 *   otherwise give a describing alt text.
 * @slot - What goes in the content area (nldd-title and nldd-rich-text, for instance)
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../../utilities/custom-element.js';
import { PageSectionMixin, pageSectionBackgroundStyles } from '../../../../utilities/page-section-mixin.js';
import { reflectNonDefault } from '../../../../utilities/reflect-non-default.js';
import { heroStyles } from './hero.styles.js';
import { heroTemplate } from './hero.template.js';
import { heroCornerStyles } from './hero-corner.styles.js';
import { applyCorner, clearCornerLimits, limitCorner } from './hero-corner.js';
import { setState } from '../../../../utilities/element-state.js';

export type HeroMainPosition = 'overlap-left' | 'overlap-center' | 'overlap-right' | 'top-left' | 'top-center' | 'top-right' | 'left' | 'right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
export type HeroMainWidth = 'auto' | 'full' | (string & {});

/** The positions that keep the content area on the image; any other value overlaps, as the default does. */
const ON_IMAGE = new Set<string>(['top-left', 'top-center', 'top-right', 'left', 'right', 'bottom-left', 'bottom-center', 'bottom-right']);

const CSS_WIDE_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

/**
 * Whether `property` takes `value` as a value of its own. CSS.supports alone
 * also says yes to the CSS-wide keywords, for any property; written into a
 * custom property those would not fall back to the default but resolve to
 * something else.
 */
function takesValue(property: string, value: string): boolean {
	return !CSS_WIDE_KEYWORDS.has(value.trim().toLowerCase()) && CSS.supports(property, value);
}
export type HeroMainBackground = 'accent' | 'base';

@customElement('nldd-hero')
export class NLDDHero extends PageSectionMixin(LitElement) {
	static override styles = [pageSectionBackgroundStyles, heroStyles, heroCornerStyles];

	@property({ reflect: true, attribute: 'main-background', converter: reflectNonDefault<HeroMainBackground>('accent') })
	mainBackground: HeroMainBackground = 'accent';

	/** Rounds one corner of the media area and one of the content area, or without
	 *  media one corner of the hero. An empty value lets the hero choose the
	 *  corner from `main-position`. */
	@property({ type: String, reflect: true })
	corner: string | null = null;

	@property({ reflect: true, attribute: 'main-position', converter: reflectNonDefault<HeroMainPosition>('overlap-left') })
	mainPosition: HeroMainPosition = 'overlap-left';

	/** Width mode: 'full' (removes body max-width) or any CSS length. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	width = '';

	@property({ reflect: true, attribute: 'media-height', converter: reflectNonDefault<string>('') })
	mediaHeight = '';

	/** Media aspect-ratio in CSS form ('16/9' or '16:9'); default '21/9'. Drives
	 *  the hero height on md/lg and the media strip height on sm. */
	@property({ reflect: true, attribute: 'media-aspect-ratio', converter: reflectNonDefault<string>('') })
	mediaAspectRatio = '';

	@property({ reflect: true, attribute: 'main-width', converter: reflectNonDefault<HeroMainWidth>('auto') })
	mainWidth: HeroMainWidth = 'auto';

	@property({ reflect: true, attribute: 'overlap-size', converter: reflectNonDefault<string>('') })
	overlapSize = '';

	/** Hybrid media source: media-src renders an internal <img>, but a slotted
	 *  media element wins (mirrors nldd-image / nldd-identity). srcset/sizes/alt
	 *  feed that internal img. */
	@property({ type: String, attribute: 'media-src' })
	mediaSrc = '';

	@property({ type: String, attribute: 'media-srcset' })
	mediaSrcset = '';

	@property({ type: String, attribute: 'media-sizes' })
	mediaSizes = '';

	@property({ type: String, attribute: 'media-alt' })
	mediaAlt = '';

	@state()
	_slotHasMedia = false;

	/** Media is present when the slot has content or media-src is set. */
	get _hasMedia(): boolean {
		return this.mediaSrc !== '' || this._slotHasMedia;
	}

	/** Whether the content area falls over the bottom of the image instead of standing on it. */
	get _overlaps(): boolean {
		return !ON_IMAGE.has(this.mainPosition);
	}

	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		this.toggleAttribute('data-has-media', this._hasMedia);
		this.toggleAttribute('data-overlap', this._overlaps);
		applyCorner(this);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		if (import.meta.env?.DEV && this.hasUpdated) this._watchOverlap();
		if (this.hasUpdated) this._watchCorner();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._overlapObserver?.disconnect();
		this._overlapObserver = null;
		this._cornerObserver?.disconnect();
		this._cornerObserver = null;
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('width')) {
			// Same contract as the other page sections: the keyword 'full' is
			// handled by CSS; CSS lengths feed --_hero-max-width inline.
			const w = this.width;
			if (w && w !== 'full' && takesValue('max-width', w)) {
				this.style.setProperty('--_hero-max-width', w);
			} else {
				this.style.removeProperty('--_hero-max-width');
			}
		}
		if (import.meta.env?.DEV && changed.has('mainPosition')) this._watchOverlap();
		if (changed.has('corner')) this._watchCorner();
		if (changed.has('mainWidth')) {
			const width = (this.mainWidth ?? '').trim();
			const length = width !== '' && width !== 'auto' && width !== 'full';
			const valid = length && takesValue('width', width);
			if (valid) this.style.setProperty('--_hero-main-width', width);
			else this.style.removeProperty('--_hero-main-width');
			this.toggleAttribute('data-main-width-length', valid);
			setState(this, 'invalid-main-width', length && !valid);
		}
		if (changed.has('overlapSize')) {
			const size = (this.overlapSize ?? '').trim();
			if (size && takesValue('margin-top', size)) {
				this.style.setProperty('--_hero-overlap-size', size);
			} else {
				this.style.removeProperty('--_hero-overlap-size');
			}
		}
		if (changed.has('mediaHeight')) {
			const height = (this.mediaHeight ?? '').trim();
			if (height && takesValue('height', height)) {
				this.style.setProperty('--_hero-media-height', height);
			} else {
				this.style.removeProperty('--_hero-media-height');
			}
		}
		if (changed.has('height') && this.height) {
			// The section API turns `height` into the host's min-height; a hero
			// takes its height from its image instead.
			this.style.removeProperty('min-height');
		}
		if (changed.has('mediaAspectRatio')) {
			// Accept '16:9' as well as '16/9' (like nldd-image). Clearing the
			// attribute makes Lit set the property to null, so guard with ?? '';
			// the empty value falls back to the stylesheet's --_hero-media-aspect-ratio.
			const ratio = (this.mediaAspectRatio ?? '').replace(':', '/').trim();
			if (ratio && takesValue('aspect-ratio', ratio)) {
				this.style.setProperty('--_hero-media-aspect-ratio', ratio);
			} else {
				this.style.removeProperty('--_hero-media-aspect-ratio');
			}
		}
	}

	/** Measures the rounded areas, so the radius never outgrows them. */
	private _cornerObserver: ResizeObserver | null = null;

	private _watchCorner(): void {
		const watch = this.corner !== null && this.corner !== undefined && typeof ResizeObserver !== 'undefined';
		if (!watch) {
			this._cornerObserver?.disconnect();
			this._cornerObserver = null;
			clearCornerLimits(this);
			return;
		}
		if (this._cornerObserver) return;
		const media = this.shadowRoot?.querySelector('.hero__media');
		const main = this.shadowRoot?.querySelector('.hero__main');
		if (!media || !main) return;
		this._cornerObserver = new ResizeObserver((entries) => limitCorner(this, entries));
		this._cornerObserver.observe(media);
		this._cornerObserver.observe(main);
	}

	/** DEV-only: watches an overlap hero for a content area that does not reach below its image. */
	private _overlapObserver: ResizeObserver | null = null;

	private _watchOverlap(): void {
		const watch = this._overlaps && typeof ResizeObserver !== 'undefined';
		if (!watch) {
			this._overlapObserver?.disconnect();
			this._overlapObserver = null;
			setState(this, 'short-overlap-panel', false);
			return;
		}
		if (this._overlapObserver) return;
		const media = this.shadowRoot?.querySelector('.hero__media');
		const main = this.shadowRoot?.querySelector('.hero__main');
		if (!media || !main) return;
		this._overlapObserver = new ResizeObserver(() => this._checkOverlap(media, main));
		this._overlapObserver.observe(media);
		this._overlapObserver.observe(main);
	}

	/**
	 * In an overlap hero the content area is meant to run on below the image. When it
	 * ends inside it, the content is shorter than `overlap-size`; the consumer
	 * decides how far it runs on, so this is only stated, in development.
	 */
	private _checkOverlap(media: Element, main: Element): void {
		if (!this._hasMedia || getComputedStyle(media).position === 'static') return;
		setState(this, 'short-overlap-panel', main.getBoundingClientRect().bottom <= media.getBoundingClientRect().bottom);
	}

	/** @internal Tracks the media slot so the no-media mode can collapse it. */
	_onMediaSlotChange(e: Event): void {
		const slot = e.target as HTMLSlotElement;
		this._slotHasMedia = slot.assignedElements().length > 0;
	}

	override render() {
		return heroTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-hero': NLDDHero;
	}
}
