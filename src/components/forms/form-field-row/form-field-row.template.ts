import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { renderBold } from '../../../utilities/render-marked.js';
import type { NLDDFormFieldRow } from './form-field-row.js';

/* ============================================================
   nldd-form-field-row
   ============================================================ */

/**
 * The label of a row is the name of a group, which the row gives itself: it
 * has no single control to label or to focus, so it is no `<label>`.
 */
export function formFieldRowTemplate(component: NLDDFormFieldRow): TemplateResult {
	const hasLabel = Boolean(component.label);
	const hasSupportingLabel = Boolean(component.supportingLabel);
	return html`
		<div class="form-field-row">
			<div class="form-field-row__header ${classMap({ 'is-empty': !hasLabel && !hasSupportingLabel })}">
				${hasLabel ? html`
					<span class="form-field-row__label">
						<span class="form-field-row__label-text">${renderBold(component.label)}</span>
						${component.optional ? html`<span class="form-field-row__optional">${component._t('components.form-field.optional-label')}</span>` : nothing}
					</span>
				` : nothing}
				${hasSupportingLabel ? html`
					<span class="form-field-row__supporting-label">${renderBold(component.supportingLabel)}</span>
				` : nothing}
			</div>
			<div class="form-field-row__main">
				<div class="form-field-row__fields">
					<slot name="fields"></slot>
				</div>
				<slot name="messages"></slot>
				<slot name="help-text">
					${component.helpText ? html`
						<p class="form-field-row__help-text">
							${renderBold(component.helpText)}
						</p>
					` : nothing}
				</slot>
			</div>
		</div>
	`;
}
