import { html, nothing, TemplateResult } from 'lit';
import type { NLDDSearchField } from './search-field.js';
import './../../actions/icon-button/icon-button.js';
import './../../actions/button/button.js';
import './../../content/icon/icon.js';
import { hasShortcut } from '../../../utilities/shortcut.js';

export function searchFieldTemplate(component: NLDDSearchField): TemplateResult {
	const buttonSize = component.size === 'sm' ? 'xs' : 'sm';
	// Only render the fade + end (clear / search buttons) when at least one is
	// shown; an empty end would otherwise reserve its padding as a dead click
	// zone on the right, shrinking the input's focus-on-click area.
	const hasSearchButton = component.searchButton !== null;
	// A combobox is not allowed on an input of type search, so this one says the
	// same with the hints for the on-screen keyboard.
	const suggests = component._hasSuggestions && !component._opensDialog;
	const hasEnd = Boolean(component.value) || hasSearchButton;

	return html`
		<div class="search-field">
			<label class="search-field__label">
				<div class="search-field__search-icon"
					aria-hidden="true"
				>
					<nldd-icon icon="search"></nldd-icon>
				</div>
				<input class="search-field__input"
					?required=${component.required}
					pattern=${component.pattern || nothing}
					minlength=${component.minlength ?? nothing}
					maxlength=${component.maxlength ?? nothing}
					type=${suggests ? 'text' : 'search'}
					role=${suggests ? 'combobox' : nothing}
					aria-expanded=${suggests ? String(component._suggestionsOpen) : nothing}
					aria-controls=${suggests ? component._menuId : nothing}
					aria-autocomplete=${suggests ? 'list' : nothing}
					enterkeyhint=${suggests ? 'search' : nothing}
					autocomplete=${suggests ? 'off' : nothing}
					.value=${component.value}
					placeholder=${component.placeholder}
					aria-label=${component.accessibleLabel || component.placeholder || nothing}
					aria-haspopup=${component._opensDialog ? 'dialog' : suggests ? 'listbox' : nothing}
					inputmode=${component._opensDialog ? 'none' : suggests ? 'search' : nothing}
					?disabled=${component.disabled}
					name=${component.name || nothing}
					spellcheck=${component.noSpellcheck ? 'false' : 'true'}
					@input=${component._handleInput}
					@change=${component._handleChange}
					@keydown=${component._handleKeydown}
					@blur=${component._handleBlur}
				>
				${hasShortcut(component) && !component.value ? html`
					<span class="search-field__shortcut">
						<nldd-keyboard-shortcut
							size="sm"
							keys=${component.shortcut || nothing}
							mac-keys=${component.shortcutMac || nothing}
							windows-keys=${component.shortcutWindows || nothing}
							linux-keys=${component.shortcutLinux || nothing}
						></nldd-keyboard-shortcut>
					</span>
				` : nothing}
			</label>
			${hasEnd ? html`
				<div class="search-field__input-fade"></div>
				<div class="search-field__end">
					${component.value ? html`
						<div class="search-field__clear-button">
							<nldd-icon-button
								appearance="neutral-transparent"
								size=${buttonSize}
								icon="dismiss"
								text=${component._t('components.search-field.clear-action')}
								@click=${component._handleClear}
							></nldd-icon-button>
						</div>
					` : nothing}
					${hasSearchButton ? html`
						<div class="search-field__search-button">
							<nldd-button
								appearance=${component.searchButton === 'primary' ? 'primary' : 'secondary'}
								size=${buttonSize}
								text=${component._t('components.search-field.search-action')}
								@click=${component._handleSearch}
							></nldd-button>
						</div>
					` : nothing}
				</div>
			` : nothing}
		</div>
		<slot name="suggestions" @slotchange=${component._onSuggestionsSlotChange}></slot>
	`;
}
