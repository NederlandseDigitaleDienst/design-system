/* eslint-disable lit-a11y/click-events-have-key-events -- a tap on the frame focuses the text, which Tab reaches itself */
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import type { NLDDMessageComposer } from './message-composer.js';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';

function renderPrimaryButton(component: NLDDMessageComposer): TemplateResult {
	if (component._showsStop) {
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
			width="full"
			icon="send"
			text=${component._t('components.message-composer.send-action')}
			shortcut=${component.sendKey === 'mod-enter' ? 'Ctrl+Enter' : 'Enter'}
			shortcut-mac=${component.sendKey === 'mod-enter' ? 'Cmd+Enter' : nothing}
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
					icon="paperclip"
					text=${component._t('components.message-composer.to-add-file-action')}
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

/**
 * Under the field: what is wrong with the text, under that the count near the
 * limit, an error once past it, and last the help text. The count is hidden
 * from a screen reader, which hears the limit with the field and the count
 * when typing pauses near it. A press on the first two goes to the field, as
 * they are about its text; the help text can be selected.
 */
function renderFooter(component: NLDDMessageComposer): TemplateResult {
	const error = component.invalid && component.errorText;
	const over = component._count.tooLong;
	const states = { 'is-over': over };
	return html`
		<div class="message-composer__footer"
			?hidden=${!error && !component._count.nearLimit && !component._helpText}
		>
			${error ? html`
				<div class="message-composer__error-text"
					id="error"
					@pointerdown=${component._handleFramePointerDown}
					@click=${component._handleFrameClick}
				>
					${component.errorText}
				</div>
			` : nothing}
			${component._count.nearLimit ? html`
				<div class="message-composer__counter ${classMap(states)}"
					aria-hidden="true"
					@pointerdown=${component._handleFramePointerDown}
					@click=${component._handleFrameClick}
				>
					${component._count.text}
				</div>
			` : nothing}
			<div class="message-composer__help-text"
				id="help-text"
				?hidden=${!component._helpText}
			>
				<slot name="help-text" @slotchange=${component._handleHelpTextSlotChange}>
					${component.helpText}
				</slot>
			</div>
		</div>
		${component._count.counting ? html`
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
		'is-stacked': component._stacked,
		'has-end': component._hasEnd,
		'is-text-focused': component._editorTextFocused,
		'is-empty': !component._canSend && !component.waiting,
		'is-invalid': component._showsInvalid,
	};
	return html`
		<div class="message-composer ${classMap(states)}"
			@pointerdown=${component._handleFramePointerDown}
			@click=${component._handleFrameClick}
		>
			<div class="message-composer__top"
				?hidden=${!component._hasTop}
				?inert=${component.disabled}
			>
				<slot name="top" @slotchange=${component._handleTopSlotChange}></slot>
			</div>
			<div class="message-composer__attachments"
				role="list"
				?hidden=${!component._hasAttachments}
				?inert=${component.disabled}
			>
				<slot name="attachments" @slotchange=${component._handleAttachmentsSlotChange}></slot>
			</div>
			<div class="message-composer__main">
				<div class="message-composer__total-room-measure">
					<span class="message-composer__enough-room-measure"></span>
					<span class="message-composer__single-line-text-measure">${component._editor || !component._mightFitOneLine ? '' : component.value.trimEnd()}</span>
					<span class="message-composer__beside-controls-text-measure">${component._editor || !component._stacksOnScroll || !component._scrolled || !component._mightFitBeside ? '' : `${component.value}\u200b`}</span>
				</div>
				<div class="message-composer__start"
					?hidden=${!hasStart}
				>
					${component.attachable ? renderAttachButton(component) : nothing}
					<slot name="start" @slotchange=${component._handleStartSlotChange}></slot>
				</div>
				<div class="message-composer__input-area">
					<slot @slotchange=${component._takeEditor}></slot>
					${component._editor
						? nothing
						: html`
							<textarea class="message-composer__input"
								rows="1"
								placeholder=${component.placeholder || nothing}
								enterkeyhint=${shortcutsAvailable() && component.sendKey !== 'mod-enter' ? 'send' : nothing}
								aria-label=${component.accessibleLabel || nothing}
								aria-invalid=${component._showsInvalid ? 'true' : nothing}
								aria-describedby=${component._describedBy || nothing}
								.value=${live(component.value)}
								?disabled=${component.disabled}
								@input=${component._handleInput}
								@paste=${component._handleTextPaste}
								@keydown=${component._handleKeydown}
								@pointerdown=${component._handleTextPress}
								@pointercancel=${component._handleTextPressCancel}
								@focus=${component._handleTextFocus}
								@blur=${component._handleTextBlur}
							></textarea>
						`}
				</div>
				<!-- After the text: Tab reaches it once the text showed it. -->
				<div class="message-composer__formatting-toolbar"
					?hidden=${!component._showsToolbar}
				>
					<slot name="formatting-toolbar" @slotchange=${component._handleFormattingToolbarSlotChange}></slot>
				</div>
				<div class="message-composer__end">
					<slot name="end" @slotchange=${component._handleEndSlotChange}></slot>
					<span class="message-composer__primary-button ${classMap({ 'has-stop-button': component._showsStop })}">
						${renderPrimaryButton(component)}
					</span>
				</div>
			</div>
			${component._dropZone === component ? dropArea : nothing}
		</div>
		${renderFooter(component)}
		${component._dropZone === component ? nothing : dropArea}
		<div class="message-composer__announcer"
			role="status"
			aria-live="polite"
			aria-atomic="true"
		></div>
	`;
}
