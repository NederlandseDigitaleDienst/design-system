import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDMessageList } from './message-list.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../../status-and-feedback/activity-indicator/activity-indicator.js';

export function messageListTemplate(component: NLDDMessageList): TemplateResult {
	return html`
		<div class="message-list ${classMap({ 'is-scrolling': component._scrolls })}">
			<div class="message-list__scroller ${classMap({ 'is-scrollable': component._scrollsItself })}"
				role="log"
				aria-live="off"
				aria-label=${component.accessibleLabel || nothing}
				tabindex=${component._scrolls && (!component._hasTabStop || component._scrollerFocused) ? '0' : nothing}
				@scroll=${component._handleScroll}
				@focus=${component._handleScrollerFocus}
				@blur=${component._handleScrollerBlur}
			>
				${component.loadingOlder ? html`
					<div class="message-list__older-items-activity-indicator">
						<nldd-activity-indicator
							text=${component._t('components.message-list.loading-label')}
							timing="instant"
						></nldd-activity-indicator>
					</div>
				` : nothing}
				<div class="message-list__items">
					<slot></slot>
				</div>
			</div>
			${!component._scrolls ? nothing : html`
				<div class="message-list__go-to-latest-button-anchor">
					<div class="message-list__go-to-latest-button"
						?hidden=${component._atEnd || component._latestInView}
						@mousedown=${component._handleLatestPress}
					>
						${component._newCount ? html`
							<nldd-button
								appearance="neutral-tinted"
								size="sm"
								text=${component._t(component._newCount === 1 ? 'components.message-list.go-to-new-message-action' : 'components.message-list.go-to-new-messages-action', { count: component._newCount })}
								end-icon="arrow-down"
								@click=${() => component._goToNew()}
							></nldd-button>
						` : html`
							<nldd-icon-button
								appearance="neutral-tinted"
								size="sm"
								icon="arrow-down"
								text=${component._t('components.message-list.go-to-latest-action')}
								tooltip-placement="top"
								@click=${() => component.scrollToLatest()}
							></nldd-icon-button>
						`}
					</div>
				</div>
			`}
			<div class="message-list__announcer"
				aria-live="polite"
			>
				${component._announcements.map((text) => html`<p>${text}</p>`)}
			</div>
		</div>
	`;
}
