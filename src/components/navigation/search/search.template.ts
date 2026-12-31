/* eslint-disable lit-a11y/click-events-have-key-events -- native dialog handles keyboard via @cancel */
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDSearch } from './search.js';

export function searchTemplate(component: NLDDSearch): TemplateResult {
	const isEmpty = !component._hasOptions;
	const showLoading = component.loading && isEmpty;
	const hasQuery = component.value.trim() !== '';
	const showSuggestions = !component.loading && isEmpty && !hasQuery;
	const showsDefaultSuggestions = showSuggestions && !component._hasSuggestions;
	const showEmpty = !component.loading && isEmpty && hasQuery;

	return html`
		<slot
			name="trigger"
			@slotchange=${component._handleTriggerSlotChange}
			@click=${component._handleTriggerClick}
			@keydown=${component._handleTriggerKeydown}
			@input=${component._handleTriggerInput}
			@compositionstart=${component._handleTriggerCompositionStart}
			@compositionend=${component._handleTriggerCompositionEnd}
			@change=${component._stopEvent}
			@search=${component._stopEvent}
		></slot>
		<dialog class="search"
			aria-label=${component._resolvedAccessibleLabel}
			aria-modal="true"
			@pointerdown=${component._modalOverlay.handlePointerDown}
			@pointerup=${component._modalOverlay.handlePointerUp}
			@click=${component._modalOverlay.handleClick}
			@cancel=${component._modalOverlay.handleCancel}
			@close=${component._modalOverlay.handleClose}
			@scroll=${component._handleScroll}
		>
			<div class="search__header"
				@keydown=${{ handleEvent: component._handleKeydown, capture: true }}
			>
				<div class="search__field">
					<nldd-search-field
						placeholder=${component.placeholder || component._t('components.search.placeholder-label')}
						accessible-label=${component._resolvedAccessibleLabel}
						.value=${component.value}
						no-spellcheck
						@input=${component._handleInput}
						@change=${component._stopEvent}
						@focusin=${component._handleFieldFocus}
						@focusout=${component._handleFieldFocus}
					></nldd-search-field>
				</div>
				<nldd-button
					appearance="neutral-base"
					text=${component._t('components.search.dismiss-action')}
					@click=${component.hide}
				></nldd-button>
				<div class="search__start-fade"></div>
			</div>
			<div class="search__body ${classMap({ 'is-bare': showsDefaultSuggestions && !component._hasFilters })}"
				@click=${{ handleEvent: component._stopWhileClosing, capture: true }}
			>
				<div class="search__filters"
					?hidden=${!component._hasFilters}
				>
					<slot
						name="filters"
						@slotchange=${component._handleFiltersSlotChange}
					></slot>
				</div>
				<div class="search__results"
					?hidden=${isEmpty}
					@click=${component._handleResultsClick}
				>
					<slot></slot>
				</div>
				${showLoading ? html`
					<div class="search__loading">
						<nldd-inline-dialog
							variant="loading"
							text=${component._t('components.search.loading-text')}
						></nldd-inline-dialog>
					</div>
				` : nothing}
				<div class="search__suggestions ${classMap({ 'is-default': showsDefaultSuggestions })}"
					?hidden=${!showSuggestions}
				>
					<slot name="suggestions"></slot>
					${component._hasSuggestions ? nothing : html`<nldd-inline-dialog text=${component._t('components.search.suggestions-text')}></nldd-inline-dialog>`}
				</div>
				<div class="search__empty"
					?hidden=${!showEmpty}
				>
					<slot name="empty">
						<nldd-inline-dialog text=${component._t('components.search.empty-text')}></nldd-inline-dialog>
					</slot>
				</div>
			</div>
			<div class="search__end-fade"></div>
			<div class="search__scroll-to-top"
				?hidden=${!component._isScrolled}
			>
				<div class="search__scroll-to-top-button">
					<nldd-icon-button
						appearance="neutral-tinted"
						size="sm"
						icon="arrow-up"
						text=${component._t('components.search.scroll-to-top-action')}
						tooltip-timing="never"
						@pointerdown=${component._keepFocus}
						@click=${component._handleScrollToTop}
					></nldd-icon-button>
				</div>
			</div>
			<!-- Inside the dialog, so it escapes the inertness a modal imposes on
			     everything outside it. Plumbing, not consumer API. -->
			<slot name="notifications"></slot>
			<div class="search__announcer"
				role="status"
			></div>
		</dialog>
	`;
}
