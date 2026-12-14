import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDMessageComposer } from './message-composer.js';
import '../../actions/icon-button/icon-button.js';

function renderAction(component: NLDDMessageComposer): TemplateResult {
	if (component.busy) {
		return html`
			<nldd-icon-button
				appearance="primary"
				size="sm"
				icon="stop-filled"
				text=${component._t('components.message-composer.stop-action')}
				?disabled=${component.disabled}
				@click=${component._handleStopClick}
			></nldd-icon-button>
		`;
	}
	return html`
		<nldd-icon-button
			appearance="primary"
			size="sm"
			icon="send"
			text=${component._t('components.message-composer.send-action')}
			shortcut="Enter"
			?disabled=${component.disabled}
			@click=${component._handleSendClick}
		></nldd-icon-button>
	`;
}

export function messageComposerTemplate(component: NLDDMessageComposer): TemplateResult {
	const states = {
		'has-editor': component._editor !== null,
		'is-stacked': component._editor !== null || (component._wraps && (component._hasStart || component._hasEnd)),
		'has-toolbar': component._hasToolbar,
		'has-end': component._hasEnd,
		'is-text-focused': component._editorTextFocused,
		'is-empty': !component._hasText && !component.busy,
	};
	return html`
		<div class="message-composer ${classMap(states)}"
			@pointerdown=${component._handleFramePointerDown}
		>
			<div class="message-composer__top"
				?hidden=${!component._hasTop}
			>
				<slot name="top" @slotchange=${component._handleTopSlotChange}></slot>
			</div>
			<div class="message-composer__row">
				<div class="message-composer__measure">
					<span class="message-composer__measure-text">${component._editor ? '' : component.value.trimEnd()}</span>
				</div>
				<div class="message-composer__start"
					?hidden=${!component._hasStart}
				>
					<slot name="start" @slotchange=${component._handleStartSlotChange}></slot>
				</div>
				<div class="message-composer__input-area">
					<slot @slotchange=${component._handleDefaultSlotChange}></slot>
					${component._editor
						? nothing
						: html`
							<textarea class="message-composer__input"
								rows="1"
								.value=${component.value}
								placeholder=${component.placeholder || nothing}
								?disabled=${component.disabled}
								aria-label=${component.accessibleLabel || nothing}
								@input=${component._handleInput}
								@keydown=${component._handleKeydown}
							></textarea>
						`}
				</div>
				<div class="message-composer__end">
					<slot name="end" @slotchange=${component._handleEndSlotChange}></slot>
					<span class="message-composer__action-button">
						${renderAction(component)}
					</span>
				</div>
			</div>
		</div>
	`;
}
