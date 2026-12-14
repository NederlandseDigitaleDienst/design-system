import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDMessage } from './message.js';
import '../../content/tag/tag.js';

function renderHeader(component: NLDDMessage, time: string): TemplateResult {
	return html`
		<div class="message__header"
			id="header"
		>
			${component.author ? html`<span class="message__author">${component.author}</span>` : nothing}
			${component.ai ? html`
				<span class="message__ai-tag">
					<nldd-tag
						size="sm"
						color="neutral"
						text=${component._t('components.message.ai-label')}
						accessible-label=${component._t('components.message.ai-accessible-label')}
					></nldd-tag>
				</span>
			` : nothing}
			${time ? html`<time class="message__time" datetime=${component.datetime}>${time}</time>` : nothing}
		</div>
	`;
}

/** Beside a bubble, or in the top corner of a plain message. */
function renderActions(component: NLDDMessage): TemplateResult {
	return html`
		<div class="message__actions">
			<slot name="actions" @slotchange=${component._handleNamedSlotChange}></slot>
			${component._canCopy ? html`
				<div class="message__copy-button">
					${component._copy.renderButton()}
				</div>
				<div class="message__copy-status"
					role="status"
				>
					${component._copy.announcement}
				</div>
			` : nothing}
		</div>
	`;
}

export function messageTemplate(component: NLDDMessage): TemplateResult {
	const time = component._time;
	const plain = component._shownVariant === 'plain';
	const modifiers = {
		'message--bubble': !plain,
		'message--plain': plain,
	};
	// Plain, nothing but the name and the avatar says who wrote it.
	const hidesAuthor = component._hidesAuthor && !plain;
	const opened = component._actionsOpen || component._tapped;
	const states = {
		'is-outgoing': component.outgoing,
		'is-continued': component.continued,
		'is-busy': component.busy,
		'has-header': Boolean(component.author || component.ai || time),
		'has-avatar': component._hasAvatar && !hidesAuthor,
		'hides-author': hidesAuthor,
		'has-actions': component._hasActions || component._canCopy,
		'has-own-actions': component._hasActions,
		'is-highlighted': opened,
		'shows-actions': opened || component._copy.state !== 'idle',
		'has-footer': component._hasFooter,
		'has-attachments': component._hasAttachments,
		'has-text': component._hasText || component.busy,
	};
	return html`
		<article class="message ${classMap({ ...modifiers, ...states })}"
			aria-labelledby="header"
			aria-busy=${component.busy ? 'true' : nothing}
		>
			<div class="message__avatar">
				<slot name="avatar" @slotchange=${component._handleNamedSlotChange}></slot>
			</div>
			<div class="message__body">
				${renderHeader(component, time)}
				<div class="message__row">
					<div class="message__content">
						<div class="message__attachments">
							<slot name="attachments" @slotchange=${component._handleNamedSlotChange}></slot>
						</div>
						<slot @slotchange=${component._handleSlotChange}></slot>
						${component.busy ? html`
							<span class="message__typing">
								<span class="message__typing-dot"></span>
								<span class="message__typing-dot"></span>
								<span class="message__typing-dot"></span>
								<span class="message__typing-text">
									${component._t('components.message.busy-text')}
								</span>
							</span>
						` : nothing}
					</div>
					${plain ? nothing : renderActions(component)}
				</div>
				<div class="message__footer">
					<slot name="footer" @slotchange=${component._handleNamedSlotChange}></slot>
				</div>
			</div>
			${plain ? renderActions(component) : nothing}
		</article>
	`;
}
