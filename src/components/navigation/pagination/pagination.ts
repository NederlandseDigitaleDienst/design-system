/**
 * Nederlandse Digitale Dienst Pagination Component (Lit + TypeScript)
 *
 * A pagination control for navigating between pages of content. Where there is
 * no room for the page buttons it shows a `<select>`, with the same open list as
 * nldd-dropdown.
 *
 * @element nldd-pagination
 * @keywords paginering, current
 * @attr {boolean} centered - Centers the pagination in the container (host fills row, items grouped in the middle)
 * @attr {string} href-pattern - URL pattern with a {page} placeholder, renders links instead of buttons
 * @attr {number} current - Currently active page (1-based)
 * @attr {number} total - Total number of pages (recommended max: 200 for compact select performance)
 * @attr {boolean} disabled - Disabled state. Avoid it where you can; the design guidelines say why.
 * @attr {object} translations - Translations; unspecified keys fall back to Dutch
 *
 * @fires page-change - On a page change (detail: { page: number, href?: string }). Only cancelable in href mode: preventDefault() blocks navigation (SPA).
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { paginationStyles } from './pagination.styles.js';
import { paginationTemplate } from './pagination.template.js';
import { nlddPaginationTranslations } from './pagination.i18n.js';
import { isPointerMode } from '../../../utilities/input-modality.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { movesToOption } from '../../../utilities/select-list.js';

@customElement('nldd-pagination')
export class NLDDPagination extends withTranslations(LitElement, nlddPaginationTranslations) {
	static override styles = paginationStyles;

	/** Centers the pagination in the container (host fills the row, items group in the middle). */
	@property({ type: Boolean, reflect: true })
	centered = false;

	@property({ type: String, attribute: 'href-pattern' })
	hrefPattern = '';

	@property({ reflect: true, converter: reflectNonDefault<number>(1) })
	current = 1;

	@property({ reflect: true, converter: reflectNonDefault<number>(1) })
	total = 1;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	_getVisiblePages(): (number | 'ellipsis')[] {
		if (this.total <= 7) {
			return Array.from({ length: this.total }, (_, i) => i + 1);
		}

		// Always show exactly 7 slots for consistent width
		if (this.current <= 3) {
			return [1, 2, 3, 4, 'ellipsis', this.total - 1, this.total];
		}

		if (this.current === 4) {
			return [1, 2, 3, 4, 5, 'ellipsis', this.total];
		}

		if (this.current >= this.total - 3) {
			return [1, 'ellipsis', this.total - 4, this.total - 3, this.total - 2, this.total - 1, this.total];
		}

		return [1, 'ellipsis', this.current - 1, this.current, this.current + 1, 'ellipsis', this.total];
	}

	_hrefForPage(page: number): string {
		const href = this.hrefPattern.replace('{page}', String(page));
		if (/^(https?:\/\/|[^:]+$)/.test(href)) return href;
		return '';
	}

	_goToPage(page: number): void {
		if (this.disabled || page < 1 || page > this.total || page === this.current) {
			return;
		}

		const detail: { page: number; href?: string } = { page };
		if (this.hrefPattern) {
			detail.href = this._hrefForPage(page);
		}

		const cancelable = !!this.hrefPattern;
		const event = new CustomEvent('page-change', {
			detail,
			bubbles: true,
			composed: true,
			cancelable,
		});

		const proceeded = this.dispatchEvent(event);
		this.current = page;

		// In href mode, navigate unless consumer called preventDefault()
		if (this.hrefPattern && proceeded && detail.href) {
			window.location.href = detail.href;
		}
	}

	/**
	 * Suppress the native `:focus-visible` ring on the select when focus
	 * came from a pointer. We can't rely on `:focus-visible` alone for
	 * native <select> because Chrome matches it even on mouse click. The
	 * inverted "set when known-to-be-pointer" form is failure-safe: if
	 * input-modality never reports, the attribute stays off and the
	 * default focus ring shows on every focus (keyboard a11y intact).
	 */
	_handleSelectFocus = (): void => {
		this.toggleAttribute('is-pointer-focus', isPointerMode());
		this.toggleAttribute('select-expanded', false);
	};

	_onSelectBlur(event?: FocusEvent): void {
		if (event && movesToOption(event)) {
			this.toggleAttribute('select-expanded', true);
			return;
		}
		this.toggleAttribute('is-pointer-focus', false);
		this.toggleAttribute('select-expanded', false);
	}

	/** In the capture phase, to hear the blur of an option as well. */
	_handleSelectBlur = {
		handleEvent: (event: FocusEvent): void => this._onSelectBlur(event),
		capture: true,
	};

	/** Any key press while focused promotes to keyboard mode, so drop the marker. */
	_handleSelectKeydown = (): void => {
		this.toggleAttribute('is-pointer-focus', false);
	};

	/**
	 * Native <select> dispatches a `toggle` event with `newState` of 'open' or
	 * 'closed' (Chrome 131+, Firefox 134+, Safari 18+). Older browsers silently
	 * skip this, and the visual expanded state is then a no-op. Drives the
	 * `select-expanded` host attribute that switches the wrapper to its
	 * is-expanded surface tokens.
	 */
	_handleSelectToggle = (e: Event): void => {
		this.toggleAttribute('select-expanded', (e as ToggleEvent).newState === 'open');
	};

	override render() {
		return paginationTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-pagination': NLDDPagination;
	}
}
