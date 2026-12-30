import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { NLDDJustInTimeEducation } from './just-in-time-education.js';

export function justInTimeEducationTemplate(component: NLDDJustInTimeEducation): TemplateResult {
	return html`
		<slot
			@slotchange=${component._handleSlotChange}
			@focusin=${component._handleAdvisedInteraction}
			@pointerdown=${component._handleAdvisedInteraction}
		></slot>
		<div class="just-in-time-education__announcer"
			aria-live="polite"
			aria-atomic="true"
		></div>
		<div class="just-in-time-education"
			popover="manual"
			role=${component.dismissable ? 'dialog' : 'region'}
			tabindex=${component.dismissable ? '-1' : nothing}
			aria-label=${component.text || component._t('components.just-in-time-education.accessible-label')}
			@keydown=${component._handleCalloutKeydown}
		>
			<div class="just-in-time-education__main">
				<div class="just-in-time-education__text-area">
					${component.text ? html`
						<p class="just-in-time-education__text">
							${component.text}
						</p>
					` : nothing}
					${component.supportingText ? html`
						<p class="just-in-time-education__supporting-text">
							${component.supportingText}
						</p>
					` : nothing}
				</div>
				${component.dismissable ? html`
					<div class="just-in-time-education__dismiss-button">
						<nldd-icon-button
							icon="dismiss"
							appearance="neutral-transparent"
							size="md"
							accessible-label=${component._t('components.just-in-time-education.dismiss-action')}
							@click=${component._handleDismiss}
						></nldd-icon-button>
					</div>
				` : nothing}
			</div>
			${component.noArrow ? nothing : html`
				<svg class="just-in-time-education__arrow"
					aria-hidden="true"
				>
					<defs>
						<marker
							id=${component._arrowMarkerId}
							viewBox="40 14 42 68"
							markerWidth="10.5"
							markerHeight="17"
							refX="70"
							refY="48"
							orient="auto"
							markerUnits="userSpaceOnUse"
						>
							<path class="just-in-time-education__arrow-head"
								d="m48 16 32 32-32 32-5.7-5.7L68.6 48 42.3 21.7z"
							></path>
						</marker>
					</defs>
					<path class="just-in-time-education__arrow-path"
						marker-end=${`url(#${component._arrowMarkerId})`}
					></path>
				</svg>
			`}
		</div>
	`;
}
