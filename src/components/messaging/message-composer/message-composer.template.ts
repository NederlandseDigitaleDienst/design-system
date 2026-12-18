import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDMessageComposer } from './message-composer.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';

function renderPrimaryButton(component: NLDDMessageComposer): TemplateResult {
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

/** Opens the file picker. The input is only there for its dialog. */
function renderAttachButton(component: NLDDMessageComposer): TemplateResult {
	return html`
		<input class="message-composer__file-input"
			type="file"
			accept=${component.accept || nothing}
			multiple
			hidden
			@input=${component._stopNativeEvent}
			@change=${component._handleFilesPicked}
		>
		<span class="message-composer__attach-button">
			<slot name="attachment-action" @slotchange=${component._handleAttachmentActionSlotChange}>
				<nldd-icon-button
					appearance="neutral-transparent"
					size="sm"
					icon="paperclip"
					text=${component._t('components.message-composer.to-add-file-action')}
					?disabled=${component.disabled}
					@click=${component.showAttachmentPicker}
				></nldd-icon-button>
			</slot>
		</span>
	`;
}

/** Over what takes the file. Only a pointer drags, so a screen reader skips it. */
function renderDropArea(component: NLDDMessageComposer): TemplateResult {
	return html`
		<div class="message-composer__drop-area"
			aria-hidden="true"
		>
			<span class="message-composer__drop-icon">
				<nldd-icon icon="paperclip"></nldd-icon>
			</span>
			<span class="message-composer__drop-text">
				${component._t('components.message-composer.drop-here-text')}
			</span>
		</div>
	`;
}

/** The icon before a line under the field: an error, or the count before the
 *  limit, so the text stays where it is when the count becomes an error. */
function renderValidationIcon(error = true): TemplateResult {
	return html`
		<span class="message-composer__validation-icon">
			<nldd-icon
				icon=${error ? 'error' : 'info'}
				color=${error ? 'critical' : 'secondary'}
			></nldd-icon>
		</span>
	`;
}

/**
 * Under the field: what is wrong with the text, and under that the count near
 * the limit, an error once past it. The count is hidden from
 * a screen reader, which hears the limit with the field and the count when
 * typing pauses near it.
 */
function renderValidation(component: NLDDMessageComposer): TemplateResult {
	const error = component.invalid && component.errorText;
	const over = component._tooLong;
	const states = { 'is-over': over };
	return html`
		<div class="message-composer__validation"
			?hidden=${!error && !component._showsCount}
		>
			${error ? html`
				<div class="message-composer__error">
					${renderValidationIcon()}
					<span class="message-composer__error-text"
						id="error"
					>
						${component.errorText}
					</span>
				</div>
			` : nothing}
			${component._showsCount ? html`
				<div class="message-composer__counter ${classMap(states)}"
					aria-hidden="true"
				>
					${renderValidationIcon(over)}
					<span class="message-composer__counter-text">
						${component._counterText}
					</span>
				</div>
			` : nothing}
		</div>
		${component._counting ? html`
			<span class="message-composer__maximum"
				id="maximum"
			>
				${component._t('components.message-composer.maximum-text', { max: component.maxlength! })}
			</span>
		` : nothing}
	`;
}

export function messageComposerTemplate(component: NLDDMessageComposer): TemplateResult {
	const hasStart = component._hasStart || component.attachable;
	// Without a messenger around it, only the composer itself takes the file.
	const dropArea = component._dropping ? renderDropArea(component) : nothing;
	const states = {
		'has-editor': component._editor !== null,
		'is-stacked': component._editor !== null || (component._wraps && (hasStart || component._hasEnd || component._scrolled)),
		'has-toolbar': component._hasToolbar,
		'has-end': component._hasEnd,
		'is-text-focused': component._editorTextFocused,
		'is-empty': !component._canSend && !component.busy,
		'is-invalid': component.invalid || component._tooLong,
	};
	const described = [component._counting ? 'maximum' : '', component.invalid && component.errorText ? 'error' : ''].filter(Boolean).join(' ');
	return html`
		<div class="message-composer ${classMap(states)}"
			@pointerdown=${component._handleFramePointerDown}
		>
			<div class="message-composer__top"
				?hidden=${!component._hasTop}
			>
				<slot name="top" @slotchange=${component._handleTopSlotChange}></slot>
			</div>
			<div class="message-composer__attachments"
				role="list"
				?hidden=${!component._hasAttachments}
			>
				<slot name="attachments" @slotchange=${component._handleAttachmentsSlotChange}></slot>
			</div>
			<div class="message-composer__announcer"
				role="status"
				aria-live="polite"
				aria-atomic="true"
			></div>
			<div class="message-composer__main">
				<div class="message-composer__single-line-total-room-measure">
					<span class="message-composer__single-line-text-measure">${component._editor ? '' : component.value.trimEnd()}</span>
				</div>
				<div class="message-composer__start"
					?hidden=${!hasStart}
				>
					${component.attachable ? renderAttachButton(component) : nothing}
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
								aria-invalid=${component.invalid || component._tooLong ? 'true' : nothing}
								aria-describedby=${described || nothing}
								@input=${component._handleInput}
								@keydown=${component._handleKeydown}
							></textarea>
						`}
				</div>
				<div class="message-composer__end">
					<slot name="end" @slotchange=${component._handleEndSlotChange}></slot>
					<span class="message-composer__primary-button">
						${renderPrimaryButton(component)}
					</span>
				</div>
			</div>
			${component._dropZone === component ? dropArea : nothing}
		</div>
		${renderValidation(component)}
		${component._dropZone === component ? nothing : dropArea}
	`;
}
