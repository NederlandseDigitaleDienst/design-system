import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDPagination } from './pagination.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';
import { focusOptionUnderPointer } from '../../../utilities/select-list.js';

/** A plain left click; with a modifier the browser opens the link in a new tab or window. */
const isPlainClick = (e: MouseEvent): boolean =>
	e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function paginationTemplate(component: NLDDPagination): TemplateResult {
	const pages = component._getVisiblePages();
	const atFirst = component.current <= 1;
	const atLast = component.current >= component.total;
	const t = component._t.bind(component);
	const hasHref = !!component.hrefPattern;
	const isDisabled = component.disabled;
	const optionLabels = Array.from({ length: component.total }, (_, i) => `${i + 1} / ${component.total}`);

	const renderPageButton = (page: number) => {
		const isCurrent = page === component.current;
		const ariaLabel = t('components.pagination.go-to-page-action', { page });

		if (hasHref) {
			return html`
				<a class="pagination__page-button ${classMap({ 'is-current': isCurrent })}"
					href=${!isDisabled ? component._hrefForPage(page) : nothing}
					aria-label=${ariaLabel}
					aria-current=${isCurrent ? 'page' : nothing}
					tabindex=${isDisabled ? -1 : nothing}
					aria-disabled=${isDisabled ? 'true' : nothing}
					@click=${(e: MouseEvent) => { if (!isPlainClick(e)) return; e.preventDefault(); component._goToPage(page); }}
				>
					<span class="pagination__page-button-text">${page}</span>
				</a>
			`;
		}

		return html`
			<button class="pagination__page-button ${classMap({ 'is-current': isCurrent })}"
				type="button"
				aria-label=${ariaLabel}
				aria-current=${isCurrent ? 'page' : nothing}
				?disabled=${isDisabled}
				@click=${() => component._goToPage(page)}
			>
				<span class="pagination__page-button-text">${page}</span>
			</button>
		`;
	};

	return html`
		<nav class="pagination"
			aria-label=${t('components.pagination.accessible-label')}
		>
			<div class="pagination__previous-button">
				<nldd-icon-button
					icon="chevron-left-small"
					text=${t('components.pagination.go-to-previous-page-action')}
					appearance="neutral-tinted"
					.noHighlightBorder=${true}
					?disabled=${isDisabled || atFirst}
					href=${hasHref && !isDisabled && !atFirst ? component._hrefForPage(component.current - 1) : nothing}
					@click=${(e: MouseEvent) => { if (hasHref) { if (!isPlainClick(e)) return; e.preventDefault(); } component._goToPage(component.current - 1); }}
				></nldd-icon-button>
			</div>
			<div class="pagination__divider"
				aria-hidden="true"
			>
				<div class="pagination__divider-line"></div>
			</div>
			<div class="pagination__page-buttons">
				${pages.map((page) =>
					page === 'ellipsis'
						? html`<div class="pagination__ellipsis"
								aria-hidden="true"
							>&hellip;</div>`
						: renderPageButton(page as number)
				)}
			</div>
			<div class="pagination__compact">
				<div class="pagination__select-wrapper"
					data-option-texts=${optionLabels.join('\n')}
				>
					<select class="pagination__select"
						aria-label=${t('components.pagination.go-to-page-label')}
						?disabled=${isDisabled}
						@change=${(e: Event) => component._goToPage(Number((e.target as HTMLSelectElement).value))}
						@focus=${component._handleSelectFocusChange}
						@blur=${component._handleSelectFocusChange}
						@keydown=${component._handleSelectKeydown}
						@toggle=${component._handleSelectToggle}
						@pointermove=${focusOptionUnderPointer}
					>
						${optionLabels.map((label, i) => html`
							<option value=${i + 1} ?selected=${i + 1 === component.current}>${label}</option>
						`)}
					</select>
					<div class="pagination__select-picker-icon">
						<nldd-icon icon="chevron-up-chevron-down"></nldd-icon>
					</div>
				</div>
			</div>
			<div class="pagination__divider"
				aria-hidden="true"
			>
				<div class="pagination__divider-line"></div>
			</div>
			<div class="pagination__next-button">
				<nldd-icon-button
					icon="chevron-right-small"
					text=${t('components.pagination.go-to-next-page-action')}
					appearance="neutral-tinted"
					.noHighlightBorder=${true}
					?disabled=${isDisabled || atLast}
					href=${hasHref && !isDisabled && !atLast ? component._hrefForPage(component.current + 1) : nothing}
					@click=${(e: MouseEvent) => { if (hasHref) { if (!isPlainClick(e)) return; e.preventDefault(); } component._goToPage(component.current + 1); }}
				></nldd-icon-button>
			</div>
		</nav>
	`;
}
