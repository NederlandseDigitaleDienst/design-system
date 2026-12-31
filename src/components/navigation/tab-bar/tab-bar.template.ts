import { html, nothing, TemplateResult } from 'lit';
import type { NLDDTabBar, NLDDTabBarItem } from './tab-bar.js';
import '../../content/tooltip/tooltip.js';
import '../../content/icon/icon.js';
import { sanitizeUrl } from '../../../utilities/url-sanitizer.js';

/** Not in the bar itself: `nav` and `div` swap, and this one has to stay. */
const textProbe = html`<span class="tab-bar__text-probe" aria-hidden="true"></span>`;

export function tabBarTemplate(component: NLDDTabBar): TemplateResult {
	const ariaLabel = component.accessibleLabel || 'Tabs';
	const isNavigation = component.navigation;

	// The overflow button sits beside the tablist and not in it: a tablist may
	// only hold tabs. The box draws the border, as nldd-button-bar does.
	const itemsContainer = html`
		<div class="tab-bar__box">
			<div class="tab-bar__items"
				role=${isNavigation ? nothing : 'tablist'}
				aria-label=${isNavigation ? nothing : ariaLabel}
			>
				<slot @slotchange=${component._onSlotChange}></slot>
			</div>
			<div class="tab-bar__overflow-button"
				?hidden=${component._overflowItems.length === 0}
			>
				<nldd-icon-button
					appearance="neutral-tinted"
					.noHighlightBorder=${true}
					icon="chevron-down-small"
					text=${component._t('components.tab-bar.overflow-short-action')}
					accessible-label=${component._t('components.tab-bar.overflow-action')}
					size=${component.size}
					?hide-lg-text=${!component._stacked}
					?disabled=${component.disabled}
				>
					<nldd-menu
						slot="popup"
						placement="bottom-end"
						no-blink
						@beforetoggle=${(event: ToggleEvent) => { if (event.newState === 'open') component.requestUpdate(); }}
						@toggle=${(event: ToggleEvent) => component._overflowMenuToggled(event.newState === 'open')}
						@select=${(event: Event) => event.stopPropagation()}
					>
						${component._menuItems.map(item => html`
							<nldd-menu-item
								text=${item.text}
								details=${item._badge?._displayValue || nothing}
								accessible-label=${item._menuLabel || nothing}
								icon=${item.icon || nothing}
								href=${sanitizeUrl(item.href) || nothing}
								@select=${() => component._selectFromOverflow(item)}
							>${item._slottedIcon?.cloneNode(true) ?? nothing}</nldd-menu-item>
						`)}
					</nldd-menu>
				</nldd-icon-button>
			</div>
		</div>
	`;

	if (isNavigation) {
		return html`
			<nav class="tab-bar"
				aria-label=${ariaLabel}
			>
				${itemsContainer}
			</nav>
			${textProbe}
		`;
	}

	return html`
		<div class="tab-bar">
			${itemsContainer}
		</div>
		${textProbe}
	`;
}

export function tabBarItemTemplate(component: NLDDTabBarItem): TemplateResult {
	const safeHref = sanitizeUrl(component.href);
	const isLink = Boolean(safeHref);
	const isNavigation = component._navigation;
	const isDisabled = component._groupDisabled;
	// A disabled bar takes every tab out of the tab order; otherwise the roving
	// tabindex keeps the current (or fallback) tab as the single entry point.
	const tabindex = isDisabled
		? '-1'
		: component.current || component._isFallbackFocusable ? '0' : '-1';
	const isIconVariant = component._effectiveVariant === 'icon';
	const ariaLabel = component.accessibleLabel || nothing;
	/* The icon and icon-and-text variants reserve an icon area; fill it with a
	 * placeholder whenever the consumer provided no icon. */
	const showPlaceholder = isIconVariant || component._effectiveVariant === 'icon-and-text';

	const content = html`
		<span class="tab-bar__item-icon"
			aria-hidden="true"
		>
			<slot name="icon" @slotchange=${component._onIconSlotChange}>${component.icon
				? html`<nldd-icon icon=${component.icon}></nldd-icon>`
				: showPlaceholder ? html`<nldd-icon icon="icon-placeholder"></nldd-icon>` : nothing}</slot>
		</span>
		<span class="tab-bar__item-text">
			${component.text}
		</span>
		<span class="tab-bar__item-badge"><slot name="badge" @slotchange=${component._onBadgeSlotChange}></slot></span>
	`;

	let result: TemplateResult;

	if (isLink) {
		result = html`
			<a class="tab-bar__item"
				href=${safeHref!}
				role=${isNavigation ? nothing : 'tab'}
				aria-current=${isNavigation && component.current ? 'page' : nothing}
				aria-selected=${!isNavigation ? (component.current ? 'true' : 'false') : nothing}
				aria-disabled=${isDisabled ? 'true' : nothing}
				aria-label=${ariaLabel}
				tabindex=${tabindex}
				@click=${component._handleClick}
			>${content}</a>
		`;
	} else {
		result = html`
			<button class="tab-bar__item"
				type="button"
				role="tab"
				aria-selected=${component.current ? 'true' : 'false'}
				aria-disabled=${isDisabled ? 'true' : nothing}
				aria-label=${ariaLabel}
				tabindex=${tabindex}
				@click=${component._handleClick}
			>${content}</button>
		`;
	}

	if (isIconVariant && component.text) {
		return html`<nldd-tooltip text=${component.text}>${result}</nldd-tooltip>`;
	}
	return result;
}
