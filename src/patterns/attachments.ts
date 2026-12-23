/** The size of a file in words, such as "240 kB". */
export function fileSize(bytes: number): string {
	const large = bytes >= 1_000_000;
	return new Intl.NumberFormat('nl-NL', {
		style: 'unit',
		unit: large ? 'megabyte' : 'kilobyte',
		maximumFractionDigits: large ? 1 : 0,
	}).format(Math.max(bytes / (large ? 1_000_000 : 1000), 1));
}

/** A file the user picked, as it stands in the composer. */
export function fromFile(file: File): HTMLElement {
	const attachment = document.createElement('nldd-attachment');
	attachment.setAttribute('text', file.name);
	attachment.setAttribute('supporting-text', fileSize(file.size));
	attachment.toggleAttribute('dismissible', true);
	// Until the app has uploaded it, the browser itself has the address.
	const url = URL.createObjectURL(file);
	attachment.setAttribute('href', url);
	attachment.setAttribute('download', file.name);
	if (file.type.startsWith('image/')) {
		attachment.setAttribute('src', url);
		// Its ALT button sets `alt`, which goes along with the image.
		attachment.toggleAttribute('describable', true);
	}
	return attachment;
}

/**
 * What an app does with the files that `attachable` gives: show them above the
 * text, and take them out again with their cross. Returns what puts them in the
 * message once it is sent.
 */
export function wireAttachments(composer: HTMLElement): (message: Element) => void {
	const added = (): HTMLElement[] => [...composer.querySelectorAll<HTMLElement>(':scope > nldd-attachment')];

	composer.addEventListener('attach', (event) => {
		const { files, alts } = (event as CustomEvent<{ files: File[]; alts: string[] }>).detail;
		files.forEach((file, index) => {
			const attachment = fromFile(file);
			if (alts[index]) attachment.setAttribute('alt', alts[index]);
			attachment.setAttribute('slot', 'attachments');
			composer.append(attachment);
		});
	});
	composer.addEventListener('dismiss', (event) => {
		const attachment = event.target as HTMLElement;
		if (!added().includes(attachment)) return;
		URL.revokeObjectURL(attachment.getAttribute('href')!);
		attachment.remove();
	});

	return (message) => {
		const attachments = added();
		for (const attachment of attachments) {
			attachment.removeAttribute('dismissible');
			attachment.removeAttribute('describable');
			// One photo on its own shows whole.
			if (attachments.length === 1) attachment.setAttribute('size', 'lg');
		}
		// The message has a slot of the same name.
		message.append(...attachments);
	};
}
