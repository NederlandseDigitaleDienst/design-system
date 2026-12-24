/**
 * Nederlandse Digitale Dienst Attachment Component (Lit + TypeScript)
 *
 * A file or an image that goes with something else, such as a message: a small
 * tile, beside others like it. With `src` it is a square with a preview of the
 * image, cropped to fill it, and the file name in a tooltip, with
 * `supporting-text` after it. A screen reader hears the two from a hidden text,
 * and `alt` after them. Without `src`, it is a wide tile with the icon of the
 * format, the name and `supporting-text`. An image the browser cannot show,
 * such as HEIC outside Safari, gets that tile too, so you can set `src` for
 * every image. A name that does not fit is cut before its last characters, so
 * its end and the extension stay in view, and shows whole in a tooltip.
 *
 * In nldd-message-composer it is a file the user added: put the attachments
 * in its `attachments` slot, with `dismissible`. In nldd-message it is a file
 * that was sent: put them in its `attachments` slot, with `href` so a click
 * opens the file. One image on its own can be `size="lg"` there, which shows
 * all of it.
 *
 * Without `alt` a screen reader hears only the file name, and `IMG_2041.jpg`
 * says nothing about the photo. Set `describable` on an image the user adds:
 * it gets an ALT button, which opens a sheet with the image, its name and a
 * field for what is on it. Save sets `alt` and fires `describe`; the button
 * then has a check. Send the `alt` along with the image, and leave
 * `describable` off once it is sent. An image with `alt` that is not
 * describable has an ALT button too, which shows the text in a popover, so
 * whoever sees the image can read what the sender wrote.
 *
 * While a file uploads, set `loading`: a circle turns on the tile, and a
 * screen reader hears which file. Set `progress` to how far it is, from 0 to
 * 100, as it comes in, and the circle fills; an app that sends the file with
 * `XMLHttpRequest` knows it from `upload.onprogress`. The cross of such a tile
 * fires `dismiss` as always: stop the upload there. When it fails, set
 * `invalid`: the tile is then always the wide one, so the reason in
 * `error-text` can be read, and no link. With `retryable` it gets a button to
 * try again after the reason.
 *
 * Not for a list of documents to read or download: that is nldd-list, with the
 * name in the row. And not for an image that is content of the page: that is
 * nldd-image.
 *
 * @element nldd-attachment
 * @keywords bijlage, bestand, file, image, afbeelding, upload, thumbnail, chat
 * @related nldd-message-composer, nldd-message, nldd-file-field, nldd-image
 *
 * @attr {'base'|'tinted'} background - Surface of the tile, with the border that goes with it: `tinted` (default) on a base surface, `base` on a tinted one. In an nldd-message the message sets it, after the surface the tile stands on.
 * @attr {'md'|'lg'} size - Size of an image: 'md' is a square tile (default), 'lg' shows the whole image, up to 320 by 240 pixels. No effect on a file.
 * @attr {string} text - The file name, with its extension: the icon of the format follows from it
 * @attr {string} supporting-text - A second line under the name of a file, such as its size; for an image it follows the name in the tooltip, and for a screen reader
 * @attr {string} error-text - Why it failed, with `invalid`: a few words, since it stands on one line, also with the button of `retryable` after it, which gets a full stop before it when the text has none (default: "Uploaden mislukt", and "Mislukt" with that button)
 * @attr {string} src - The image to preview. Leave it out for a file that is no image.
 * @attr {string} alt - What the preview shows, for a screen reader, which hears it after the file name and `supporting-text`. Without it, it hears only those. On an image that is not `describable` it also adds an ALT button, which shows it in a popover.
 * @attr {boolean} dismissible - Adds a cross that fires `dismiss`. It stays in view, also without hover.
 * @attr {boolean} describable - Adds an ALT button to an image, which opens a sheet to write its `alt` in. It shows once the image has uploaded, not with `loading`. No effect on a file.
 * @attr {boolean} retryable - Adds "Probeer opnieuw" after the reason, a button that fires `retry`, with `invalid` only
 * @attr {boolean} loading - The file is uploading
 * @attr {number} progress - How far the upload is, from 0 to 100, with `loading`. Without it the circle turns.
 * @attr {boolean} invalid - The upload failed, or the file is not accepted
 * @attr {string} href - Where a click on the tile goes: the file itself
 * @attr {string} target - Link target, e.g. '_blank'; only with `href`. The link then says that it opens a new tab, as every link to another website says so.
 * @attr {string} download - Saves the file instead of opening it; only with `href`. The value is the file name it gets, and without one the browser takes it from the URL. Needed for a `blob:` URL, which is not opened.
 * @attr {object} translations - Override the texts of the buttons, the states and the link hints. Unset keys fall back to Dutch.
 *
 * @method focus() - Focuses the link to the file, or else the cross, or else the ALT button, or else the button to try again, or else a name that is cut short
 *
 * @fires dismiss - When the user presses the cross. It bubbles, so the composer around it can keep focus near. Remove the attachment yourself.
 * @fires retry - When the user presses the button to try again. It bubbles.
 * @fires describe - When the user saves the alt text of an image, which the attachment has set as `alt` (detail: { alt }). It bubbles.
 */
import { LitElement, nothing, render, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddAttachmentTranslations } from './attachment.i18n.js';
import { attachmentStyles } from './attachment.styles.js';
import { attachmentTemplate, describeSheetTemplate } from './attachment.template.js';
import { carryContext } from '../../../utilities/context-carry.js';
import { isTouchMode } from '../../../utilities/input-modality.js';
import { focusAsLastInput, ignoreHeldKey } from '../../../utilities/focus-return.js';
import type { NLDDMultiLineTextField } from '../../inputs/multi-line-text-field/multi-line-text-field.js';

export type AttachmentSize = 'md' | 'lg';
export type AttachmentBackground = 'base' | 'tinted';

/** The ALT button and its sheet, loaded once an attachment is describable. */
let describeParts: Promise<unknown> | undefined;
/** Numbers the title in each attachment's sheet: they share the document. */
let describeTitles = 0;

function loadDescribe(): Promise<unknown> {
	return describeParts ??= import('./attachment.describe.js');
}

/** The ALT button that shows the alt text, loaded once an image shows it. */
let altParts: Promise<unknown> | undefined;
function loadAlt(): Promise<unknown> {
	return altParts ??= import('./attachment.alt.js');
}

/** Every name that may be cut short, in one pass: a message can have many. */
const nameObserver = sharedResizeObserver<NLDDAttachment>((attachments) => {
	const cut = attachments.map((attachment) => attachment._measureCut());
	attachments.forEach((attachment, i) => {
		attachment._nameCut = cut[i];
	});
});

@customElement('nldd-attachment')
export class NLDDAttachment extends withTranslations(LitElement, nlddAttachmentTranslations) {

	static override styles = attachmentStyles;

	@property({ type: String, converter: reflectNonDefault('tinted'), reflect: true })
	background: AttachmentBackground = 'tinted';

	@property({ type: String, converter: reflectNonDefault('md'), reflect: true })
	size: AttachmentSize = 'md';

	@property({ type: String })
	text = '';

	@property({ type: String, attribute: 'supporting-text' })
	supportingText = '';

	@property({ type: String, attribute: 'error-text' })
	errorText = '';

	@property({ type: String })
	src = '';

	@property({ type: String })
	alt = '';

	@property({ type: Boolean, reflect: true })
	dismissible = false;

	@property({ type: Boolean, reflect: true })
	describable = false;

	@property({ type: Boolean, reflect: true })
	retryable = false;

	@property({ type: Boolean, reflect: true })
	loading = false;

	// Not reflected: it changes many times a second, and a value that is not a
	// number would be written back.
	@property({ type: Number })
	progress: number | null = null;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ type: String })
	href = '';

	@property({ type: String })
	target = '';

	@property({ type: String })
	download?: string;

	/** @internal Whether the name is cut short, and so shows whole in a tooltip. */
	@state()
	_nameCut = false;

	/** @internal Whether the cut name has the focus, which keeps it a tab stop. */
	@state()
	_nameFocused = false;

	/** The `src` the browser could not show. */
	@state()
	private _failedSrc = '';

	/** @internal Whether the sheet with the field for the alt text is open. */
	@state()
	_describeSheetOpen = false;

	private _observedName: Element | null = null;

	/** Where the sheet for the alt text is rendered: in `<body>`, as a sheet
	 *  asks. In the shadow root, its modal dialog left the notifications of the
	 *  page behind it, inert. */
	private _describeSheetRoot: HTMLElement | null = null;

	/** Whether the sheet is made: on the first press of the describe button, and
	 *  from then on, so it closes with its animation. Not before: a tile of each
	 *  image would hold a whole sheet with its field and observers. */
	private _describeSheetMade = false;

	/** @internal The id of the title in the sheet, which the title bar follows. */
	readonly _describeTitleId = `attachment-describe-title-${++describeTitles}`;

	/** @internal Whether it shows the image itself, and not the tile of a file. */
	get _showsImage(): boolean {
		return this.src !== '' && this.src !== this._failedSrc && !this.invalid;
	}

	/** @internal Whether it shows the button for the alt text: on an image
	 *  only, once it has uploaded. */
	get _showsDescribeButton(): boolean {
		return this.describable && this._showsImage && !this.loading;
	}

	/** @internal Whether it shows the button that shows the alt text: on an
	 *  image that has one and is not describable. */
	get _showsAltButton(): boolean {
		return !this.describable && this._showsImage && this.alt.trim() !== '';
	}

	/** @internal `progress` from 0 to 100, or null while it is not known. */
	get _progress(): number | null {
		if (this.progress === null || this.progress === undefined) return null;
		const progress = Number(this.progress);
		return Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : null;
	}

	/** @internal */
	get _shownError(): string {
		return this.errorText || this._t(this.retryable ? 'components.attachment.upload-failed-short-error-text' : 'components.attachment.upload-failed-error-text');
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: no update comes, and the sheet went with the disconnect.
		if (!this.hasUpdated) return;
		this._watchName();
		this._renderSheet();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		nameObserver.unobserveAll(this);
		this._observedName = null;
		this._describeSheetOpen = false;
		this._describeSheetMade = false;
		this._renderSheet();
		// WebKit sends the name no blur as it leaves the page.
		this._nameFocused = false;
	}

	/** What had the focus before an update that can take it away. */
	private _focused: Element | null = null;

	override willUpdate(changed: PropertyValues): void {
		// Null, which a framework passes on for an image without alt text, is none.
		this.text ??= '';
		this.src ??= '';
		this.alt ??= '';
		super.willUpdate(changed);
		// A name that lost the focus without a blur, as WebKit removes it, is no tab stop.
		if (this._nameFocused && !this.shadowRoot?.activeElement?.classList.contains('attachment__main')) this._nameFocused = false;
		// Its sheet goes with it, and would open again by itself when it comes back.
		if (changed.has('describable') && !this.describable) {
			this._describeSheetOpen = false;
			this._describeSheetMade = false;
		}
		if (changed.has('describable') && this.describable) void loadDescribe();
		if (this._showsAltButton) void loadAlt();
		this._focused = this.shadowRoot?.activeElement ?? null;
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		this._watchName(changed.has('text'));
		this._renderSheet();
		if (this._focused && this.isConnected && (!this._focused.isConnected || this._lostTabStop(this._focused))) this._handOnFocus();
	}

	/** Renders the sheet in `<body>` once it is made, while the attachment is
	 *  describable and on the page, and takes it away otherwise. */
	private _renderSheet(): void {
		if (!this._describeSheetMade || !this.describable || !this.isConnected) {
			if (!this._describeSheetRoot) return;
			render(nothing, this._describeSheetRoot);
			this._describeSheetRoot.remove();
			this._describeSheetRoot = null;
			return;
		}
		if (!this._describeSheetRoot) {
			this._describeSheetRoot = document.createElement('div');
			this._describeSheetRoot.style.display = 'contents';
			document.body.append(this._describeSheetRoot);
		}
		render(describeSheetTemplate(this), this._describeSheetRoot);
	}

	/** @internal Keeps the name a tab stop while it has the focus. */
	_handleNameFocus = (): void => {
		this._nameFocused = true;
	};

	/** @internal Not when the window lost the focus: the name still has it. */
	_handleNameBlur = (event: FocusEvent): void => {
		if (this.shadowRoot?.activeElement === event.target) return;
		this._nameFocused = false;
	};

	/** A name that had the focus and takes none now, as the tile became an image. */
	private _lostTabStop(element: Element): boolean {
		return element.localName === 'div' && element.classList.contains('attachment__main') && !element.hasAttribute('tabindex');
	}

	override focus(options?: FocusOptions): void {
		this._focusTarget()?.focus(options);
	}

	/** What had the focus is gone: it goes to what the tile has left, or to the
	 *  field of the composer around it. A tap leaves it, as a field would open
	 *  the keyboard. */
	private _handOnFocus(): void {
		const target = this._focusTarget() ?? (isTouchMode() ? null : this.closest<HTMLElement>('nldd-message-composer'));
		if (!target) return;
		focusAsLastInput(target);
		ignoreHeldKey();
	}

	private _focusTarget(): HTMLElement | undefined {
		// The cut name last: it shows the name whole, and does nothing.
		return ['a.attachment__main', '.attachment__dismiss-button nldd-icon-button', '.attachment__alt-button nldd-button', '.attachment__retry-button', '.attachment__main[tabindex]']
			.map((selector) => this.shadowRoot?.querySelector<HTMLElement>(selector))
			.find((target): target is HTMLElement => Boolean(target));
	}

	/** Follows the start of the name, which gives way first. It is only there for
	 *  a file. Observing reports once, so a new name is measured by it as well. */
	private _watchName(again = false): void {
		// An update after the removal would hold it in the shared observer.
		if (!this.isConnected) return;
		const name = this.shadowRoot?.querySelector('.attachment__file-name-start') ?? null;
		if (name === this._observedName && !again) return;
		if (this._observedName) nameObserver.unobserve(this._observedName, this);
		this._observedName = name;
		if (name) nameObserver.observe(name, this);
	}

	/** @internal */
	_measureCut(): boolean {
		const parts = this.shadowRoot?.querySelector('.attachment__file-name')?.children ?? [];
		return Array.from(parts).some((part) => part.scrollWidth > part.clientWidth);
	}

	/** @internal */
	_handleImageError = (): void => {
		this._failedSrc = this.src;
	};

	/** @internal */
	_handleDismiss = (): void => {
		this.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
	};

	/** @internal */
	_handleRetry = (): void => {
		this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
	};

	/** @internal Opens the sheet, with the alt text there is in the field. Set
	 *  once here, and not on every render: what someone types stays. */
	_handleDescribe = async (): Promise<void> => {
		await loadDescribe();
		// Made closed and opened after its first render: a sheet that is open as
		// it comes into the page skips its animation.
		if (!this._describeSheetMade) {
			this._describeSheetMade = true;
			this._renderSheet();
			await this._describeSheetRoot?.querySelector<LitElement>('nldd-sheet')?.updateComplete;
		}
		await this.updateComplete;
		if (this._field) this._field.value = this.alt;
		if (this._describeSheetRoot) carryContext(this._describeSheetRoot, this);
		this._describeSheetOpen = true;
		// Held a moment longer, Enter would type line breaks in the field.
		ignoreHeldKey();
	};

	/** @internal Focuses the field, with the caret after the text, and leaves
	 *  the sheet at its top: a tall image stays in view from its top edge.
	 *  After the sheet's first layout: Safari scrolls a field focused before
	 *  it into view, `preventScroll` or not. */
	_handleDescribeOpen = (): void => {
		requestAnimationFrame(() => requestAnimationFrame(() => {
			if (this._describeSheetOpen) this._field?.focusAtEnd({ preventScroll: true });
		}));
	};

	/** @internal When the button that opened the sheet is gone, because the
	 *  image failed while it was open, focus goes to what the tile has left. */
	_handleDescribeClose = (): void => {
		this._describeSheetOpen = false;
		const target = this._showsDescribeButton ? undefined : this._focusTarget();
		if (target) focusAsLastInput(target);
	};

	/** @internal */
	_handleSaveDescription = (event: SubmitEvent): void => {
		event.preventDefault();
		const alt = (this._field?.value ?? '').trim();
		this.alt = alt;
		this._describeSheetOpen = false;
		this.dispatchEvent(new CustomEvent('describe', { bubbles: true, composed: true, detail: { alt } }));
	};

	private get _field(): NLDDMultiLineTextField | null {
		return this._describeSheetRoot?.querySelector('nldd-multi-line-text-field') ?? null;
	}

	override render() {
		return attachmentTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-attachment': NLDDAttachment;
	}
}
