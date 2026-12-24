import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import type { NLDDAttachment } from './attachment.js';
import '../../actions/icon-button/icon-button.js';
import '../../status-and-feedback/progress-circle/progress-circle.js';
import '../icon/icon.js';
import '../tooltip/tooltip.js';
import { fileFormatIcon, splitName } from '../../../utilities/file-name.js';
import { splitForTruncation } from '../../../utilities/truncation.js';
import { downloadLinkHintKey, markDownloadTarget } from '../../../utilities/link-hint.js';
import { linkRel } from '../../../utilities/link-rel.js';
import { sanitizeUrl } from '../../../utilities/url-sanitizer.js';

/** How far the upload is; turning while that is not known. */
function renderProgress(component: NLDDAttachment): TemplateResult {
	const progress = component._progress;
	return html`
		<span class="attachment__upload-progress-circle">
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
		<img class="attachment__preview-image"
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
			<span class="attachment__file-icon">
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
		// A cut name is whole only in the tooltip, which a keyboard opens on focus.
		// It stays a tab stop while it has the focus, also once it fits again.
		return html`
			<div class="attachment__main"
				tabindex=${(component._nameCut || component._nameFocused) && !component._showsImage ? '0' : nothing}
				@focus=${component._handleNameFocus}
				@blur=${component._handleNameBlur}
			>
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

/** The button that opens the field for the alt text, with a check once there is one. */
function renderDescribeButton(component: NLDDAttachment): TemplateResult | typeof nothing {
	if (!component._showsDescribeButton) return nothing;
	const described = component.alt.trim() !== '';
	return html`
		<div class="attachment__alt-button">
			<nldd-button
				appearance="neutral-base"
				size="xs"
				text=${component._t('components.attachment.describe-image-action')}
				start-icon=${described ? 'check-mark-small' : nothing}
				accessible-label=${component._t(described ? 'components.attachment.change-description-accessible-label' : 'components.attachment.describe-image-accessible-label', { name: component.text })}
				@click=${component._handleDescribe}
			></nldd-button>
		</div>
	`;
}

/** On an image with alt text that is not describable: a button that shows it. */
function renderAltButton(component: NLDDAttachment): TemplateResult | typeof nothing {
	if (!component._showsAltButton) return nothing;
	return html`
		<div class="attachment__alt-button">
			<nldd-button
				appearance="neutral-base"
				size="xs"
				text=${component._t('components.attachment.describe-image-action')}
				accessible-label=${component._t('components.attachment.show-description-accessible-label', { name: component.text })}
			>
				<nldd-popover
					slot="popup"
					accessible-label=${component._t('components.attachment.description-label')}
				>
					<nldd-container padding="16">
						<nldd-text text=${component.alt}></nldd-text>
					</nldd-container>
				</nldd-popover>
			</nldd-button>
		</div>
	`;
}

/** The sheet with the image, its name, and the field for its alt text. The
 *  attachment renders it in `<body>`, as a sheet asks, and keeps it there while
 *  it is describable, so it opens and closes animated. */
export function describeSheetTemplate(component: NLDDAttachment): TemplateResult {
	const title = component._t('components.attachment.describe-image-title');
	return html`
		<nldd-sheet
			?open=${component._describeSheetOpen}
			@open=${component._handleDescribeOpen}
			@close=${component._handleDescribeClose}
		>
			<nldd-page sticky-header>
				<nldd-top-title-bar
					slot="header"
					text=${title}
					dismiss-text=${component._t('components.attachment.cancel-description-action')}
					collapse-anchor=${component._describeTitleId}
				></nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-title
						id=${component._describeTitleId}
						size="display-2"
						text=${title}
						heading-level="1"
					></nldd-title>
					<nldd-spacer size="16"></nldd-spacer>
					<nldd-image
						src=${component.src}
						caption=${component.text}
						decorative
					></nldd-image>
					<nldd-spacer size="24"></nldd-spacer>
					<nldd-form>
						<form @submit=${component._handleSaveDescription}>
							<nldd-form-field
								label=${component._t('components.attachment.description-label')}
								help-text=${component._t('components.attachment.description-help-text')}
							>
								<nldd-multi-line-text-field rows="3"></nldd-multi-line-text-field>
							</nldd-form-field>
							<nldd-form-actions>
								<nldd-button-group>
									<nldd-button
										appearance="primary"
										type="submit"
										text=${component._t('components.attachment.save-description-action')}
									></nldd-button>
								</nldd-button-group>
							</nldd-form-actions>
						</form>
					</nldd-form>
				</nldd-simple-section>
			</nldd-page>
		</nldd-sheet>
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
			${renderDescribeButton(component)}
			${renderAltButton(component)}
			<div class="attachment__status"
				role="status"
			>
				${component.invalid ? `${component.text}: ${component._shownError}` : nothing}
			</div>
		</div>
	`;
}
