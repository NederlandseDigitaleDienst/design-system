import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDToggleButton } from './toggle-button.js';
import { hasShortcut, shortcutLabel } from '../../../utilities/shortcut.js';
import { withEmoji } from '../../../utilities/emoji-text.js';
import '../../content/tooltip/tooltip.js';


export function toggleButtonTemplate(component: NLDDToggleButton): TemplateResult {
	/* `variant` forces what's rendered (not just styling):
	 * - 'icon'          → suppress text even if provided
	 * - 'text'          → suppress icon even if provided
	 * - 'icon-and-text' → same as unset: render whatever is there
	 *
	 * Styling (square vs auto, icon size) is driven entirely by what's
	 * in the DOM via :has(.toggle-button__text) in the stylesheet. */
	const showText = component.variant !== 'icon' && !!component.text;
	const showIcon = component.variant !== 'text' && component._hasIcon;

	/* The icon and icon-and-text variants reserve an icon area; show a placeholder
	 * whenever the consumer provided no icon (attribute or slot). */
	const showPlaceholder = component.variant === 'icon'
		|| component.variant === 'icon-and-text';

	/* When variant="icon" hides a provided text, fall the text back to
	 * aria-label so screen readers still announce the button. Explicit
	 * accessible-label always wins. */
	const shortcutWords = shortcutLabel(component);
	const name = component.accessibleLabel
		|| ((component.variant === 'icon' || shortcutWords) && component.text ? component.text : '');
	/* The shortcut joins the name the way nldd-menu-item announces it; a visible
	 * text then has to move into the aria-label, since that replaces the content. */
	const ariaLabel = name ? [name, shortcutWords].filter(Boolean).join(' ') : nothing;

	/* Tooltip surfaces the off-screen label when an icon is visible but
	 * no text is, the placeholder of variant="icon" included. accessible-label takes precedence; text is the fallback
	 * (e.g. variant="icon" + text="Bold" → tooltip shows "Bold"). */
	const isIconOnlyDisplay = (showIcon || component.variant === 'icon') && !showText;
	const tooltipText = isIconOnlyDisplay ? (component.accessibleLabel || component.text || '') : '';

	/* Always render the icon area so the slot stays in shadow DOM for
	 * assignment + slotchange detection — even when variant="text" hides
	 * it visually (CSS handles that via :host([variant="text"]) below).
	 * Without the slot present, slotted content can't be projected and a
	 * subsequent variant change couldn't pick it up because no slotchange
	 * would have fired. An empty slot collapses to 0×0 via display:contents,
	 * so it costs nothing visually. */
	const iconName = component.selected && component.selectedIcon ? component.selectedIcon : component.icon;
	const fallbackIcon = iconName || (showPlaceholder ? 'icon-placeholder' : '');
	const icon = html`<slot
			name="icon"
			@slotchange=${component.requestUpdate}
		>${fallbackIcon ? html`<nldd-icon class="toggle-button__icon"
				icon=${fallbackIcon}
			></nldd-icon>` : nothing}</slot>`;

	/* What the stylesheet can't see for itself: a slotted icon lives in the
	 * light DOM. On lg the icon then stands above the text. */
	const states = {
		'has-icon': component.variant !== 'text' && (component._hasIcon || showPlaceholder),
		'has-width': component._fillsHost,
	};

	const textContent = showText
		? html`<span class="toggle-button__text">${withEmoji(component.text)}</span>`
		: nothing;

	let result: TemplateResult;

	if (component.type === 'radio') {
		// The radio is this element: the role, the state and the place in the
		// group sit on it, and nothing here is announced or focused. The input
		// only answers `required` for the form, and what a radio asks there is
		// whether anything in its group is selected. The name is for the platform:
		// a radio without one is in no group, and a radio in no group never reports
		// a missing value. It is hidden, since rendered it would be a radio inside the
		// element that is the radio, and hidden it still reports.
		result = html`
			<div class="toggle-button ${classMap(states)}">
				<input class="toggle-button__validation-input"
					type="radio"
					name="nldd-validation"
					hidden
					?required=${component.required}
					?disabled=${component.disabled}
					.checked=${component._groupHasSelection}
				>
				${icon}
				${textContent}
			</div>
		`;
	} else if (component.type === 'checkbox') {
		result = html`
			<label class="toggle-button ${classMap(states)}">
				<input class="toggle-button__input"
					type="checkbox"
					.checked=${component.selected}
					?disabled=${component.disabled}
					name=${component.name || nothing}
					value=${component.value}
					aria-label=${ariaLabel}
					tabindex=${component.noTab ? '-1' : nothing}
					@change=${component._handleInputChange}
				>
				${icon}
				${textContent}
			</label>
		`;
	} else {
		result = html`
			<button class="toggle-button ${classMap(states)}"
				type="button"
				aria-pressed=${component.selected}
				?disabled=${component.disabled}
				aria-label=${ariaLabel}
				tabindex=${component.noTab ? '-1' : nothing}
				@click=${component._handleButtonClick}
			>
				${icon}
				${textContent}
			</button>
		`;
	}

	/* A popover in the interest slot opens on the same hover and focus, and
	 * takes the tooltip's place. */
	const interestSlot = html`<slot name="interest" @slotchange=${component._interest.handleSlotChange}></slot>`;

	if ((tooltipText || hasShortcut(component)) && !component._interest.overlay) {
		return html`
			<nldd-tooltip
				text=${tooltipText || nothing}
				shortcut=${component.shortcut || nothing}
				shortcut-mac=${component.shortcutMac || nothing}
				shortcut-windows=${component.shortcutWindows || nothing}
				shortcut-linux=${component.shortcutLinux || nothing}
			>
				${result}
			</nldd-tooltip>
			${interestSlot}
		`;
	}
	return html`${result}${interestSlot}`;
}
