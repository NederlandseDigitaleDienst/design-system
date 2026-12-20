import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDAttachment } from './attachment.js';
import '../../actions/icon-button/icon-button.js';
import '../../status-and-feedback/progress-circle/progress-circle.js';
import '../icon/icon.js';
import '../tooltip/tooltip.js';
import { fileFormatIcon, splitName } from '../../../utilities/file-name.js';
import { splitForTruncation } from '../../../utilities/truncate-middle.js';
import { downloadLinkHintKey, markDownloadTarget } from '../../../utilities/link-hint.js';
import { linkRel } from '../../../utilities/link-rel.js';
import { sanitizeUrl } from '../../../utilities/sanitize-url.js';

/** How far the upload is; turning while that is not known. */
function renderProgress(component: NLDDAttachment): TemplateResult {
	const progress = component._progress;
	return html`
		<span class="attachment__progress-circle">
			<nldd-progress-circle
				size="32"
				thickness="sm"
				icon-aligned
				text=${component._t('components.attachment.loading-label', { name: component.text })}
				hide-text
				value-display="none"
				?indeterminate=${progress === null}
				.value=${progress}
			></nldd-progress-circle>
		</span>
	`;
}

/** The name of an image, with its supporting text after it, as its tooltip shows them. */
function imageLabel(component: NLDDAttachment): string {
	return [component.text, component.supportingText].filter(Boolean).join(', ');
}

/** The name and the supporting text are read from the hidden text, so the image
 *  itself only says what it shows, with `alt`. The tooltip is for the eye. */
function renderImage(component: NLDDAttachment): TemplateResult {
	return html`
		<span class="attachment__accessible-file-name">${imageLabel(component)}</span>
		<img class="attachment__image"
			src=${component.src}
			alt=${component.alt}
			loading="lazy"
			decoding="async"
			draggable="false"
			@error=${component._handleImageError}
		>
		${component.loading ? renderProgress(component) : nothing}
	`;
}

/** Why it failed, and the button to try again, as one line: "Mislukt. Probeer opnieuw". */
function renderError(component: NLDDAttachment): TemplateResult {
	const error = component._shownError;
	if (!component.retryable) return html`<span class="attachment__error-text">${error}</span>`;
	return html`
		<span class="attachment__error">
			<span class="attachment__error-text">${/[.!?…]$/.test(error) ? error : `${error}.`}</span>
			<button class="attachment__retry-button"
				type="button"
				aria-label=${component._t('components.attachment.retry-accessible-label', { name: component.text })}
				@click=${component._handleRetry}
			>
				${component._t('components.attachment.retry-action')}
			</button>
		</span>
	`;
}

function renderFile(component: NLDDAttachment): TemplateResult {
	const [start, end] = splitForTruncation(component.text, splitName(component.text)[1]);
	return html`
		${component.loading ? renderProgress(component) : html`
			<span class="attachment__icon">
				<nldd-icon
					icon=${fileFormatIcon(component.text)}
					aria-hidden="true"
				></nldd-icon>
			</span>
		`}
		<span class="attachment__text">
			<span class="attachment__accessible-file-name">${component.text}</span>
			<span class="attachment__file-name"
				aria-hidden="true"
			>
				<span class="attachment__file-name-start">${start}</span><span class="attachment__file-name-end">${end}</span>
			</span>
			${component.invalid ? renderError(component) : component.supportingText ? html`<span class="attachment__supporting-text">${component.supportingText}</span>` : nothing}
		</span>
	`;
}

/** The tile itself: a link to the file, or only the file. */
function renderMain(component: NLDDAttachment): TemplateResult {
	const content = component._showsImage ? renderImage(component) : renderFile(component);
	// A file that is not there cannot be opened, and a link holds no button.
	const href = component.invalid ? null : sanitizeUrl(component.href, { allowData: typeof component.download === 'string' });
	if (!href) {
		return html`
			<div class="attachment__main">
				${content}
			</div>
		`;
	}
	// A link to another website, a new tab or a download says so (WCAG 2.1 SC 3.2.2).
	const hintKey = downloadLinkHintKey(component.href, component.target, component.download);
	return html`
		<a class="attachment__main"
			href=${href}
			target=${component.target || nothing}
			rel=${linkRel(null, component.target) || nothing}
			download=${component.download ?? nothing}
		>
			${content}
			${hintKey ? html`<span class="attachment__link-hint">, ${component._t(`components.attachment.${hintKey}`)}</span>` : nothing}
		</a>
	`;
}

function renderDismissButton(component: NLDDAttachment): TemplateResult | typeof nothing {
	if (!component.dismissible) return nothing;
	return html`
		<div class="attachment__dismiss-button">
			<nldd-icon-button
				appearance="neutral-base"
				size="xs"
				text=${component._t('components.attachment.dismiss-action', { name: component.text })}
				icon="dismiss-small"
				tooltip-timing="never"
				@click=${component._handleDismiss}
			></nldd-icon-button>
		</div>
	`;
}

export function attachmentTemplate(component: NLDDAttachment): TemplateResult {
	markDownloadTarget(component, component.href ? component.download : null, component.target);
	const image = component._showsImage;
	const modifiers = {
		'attachment--image': image,
		'attachment--file': !image,
		'attachment--lg': image && component.size === 'lg',
	};
	const states = {
		'is-loading': component.loading,
		'is-dismissible': component.dismissible,
	};
	return html`
		<div class="attachment ${classMap({ ...modifiers, ...states })}">
			<nldd-tooltip
				text=${image ? imageLabel(component) : component.text}
				timing=${image || component._nameCut ? 'delay' : 'never'}
			>
				${renderMain(component)}
			</nldd-tooltip>
			${renderDismissButton(component)}
			<div class="attachment__status"
				role="status"
			>
				${component.invalid ? `${component.text}: ${component._shownError}` : nothing}
			</div>
		</div>
	`;
}
