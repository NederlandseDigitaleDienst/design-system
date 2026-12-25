import type { NLDDAttachment } from '../components/content/attachment/attachment.js';

/**
 * The nldd-attachment elements in the `attachments` slot of `host`: in the slot
 * itself, or in an element there that holds them, such as an nldd-collection.
 * Without loading nldd-attachment: an element that is not defined yet counts.
 */
export function slottedAttachments(host: Element): HTMLElement[] {
	return [...host.querySelectorAll<HTMLElement>(':scope > nldd-attachment[slot="attachments"], :scope > [slot="attachments"] nldd-attachment')];
}

/** The name of an attachment, from its `text`, also before it is defined. */
export function attachmentName(attachment: Element): string {
	return (attachment as Partial<NLDDAttachment>).text || attachment.getAttribute('text') || '';
}
