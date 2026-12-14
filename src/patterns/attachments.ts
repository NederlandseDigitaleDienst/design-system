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
	if (file.type.startsWith('image/')) attachment.setAttribute('src', url);
	return attachment;
}

/**
 * What an app does with the button that adds a file: pick files, show them above
 * the text, and take them out again with their cross. Returns what puts them in
 * the message once it is sent.
 */
export function wireAttachments(composer: HTMLElement): (message: Element) => void {
	const picker = document.createElement('input');
	picker.type = 'file';
	picker.multiple = true;
	let box: HTMLElement | null = null;

	const add = (files: Iterable<File>): void => {
		if (!box) {
			box = document.createElement('nldd-container');
			for (const [name, value] of [['slot', 'top'], ['layout', 'wrap'], ['gap', '8'], ['list', '']]) box.setAttribute(name, value);
			composer.prepend(box);
		}
		box.append(...Array.from(files, fromFile));
	};

	const clear = (): void => {
		box?.remove();
		box = null;
	};

	picker.addEventListener('change', () => {
		add(picker.files ?? []);
		// The same file can be picked again after it was taken out.
		picker.value = '';
		composer.focus();
	});
	composer.querySelector('[icon="paperclip"]')?.addEventListener('click', () => picker.click());
	composer.addEventListener('dismiss', (event) => {
		const attachment = event.target as HTMLElement;
		if (!box?.contains(attachment)) return;
		URL.revokeObjectURL(attachment.getAttribute('href')!);
		attachment.remove();
		if (!box.childElementCount) clear();
	});

	return (message) => {
		const attachments = [...(box?.children ?? [])] as HTMLElement[];
		for (const attachment of attachments) {
			attachment.setAttribute('slot', 'attachments');
			attachment.removeAttribute('dismissible');
			// One photo on its own shows whole.
			if (attachments.length === 1) attachment.setAttribute('size', 'lg');
		}
		message.append(...attachments);
		clear();
	};
}
