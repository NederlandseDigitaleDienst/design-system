/** Not in the DOM types: only Chromium has it. */
type PolicyDocument = Document & { featurePolicy?: { allowsFeature: (feature: string) => boolean } };

/**
 * Whether this page can write to the clipboard. A copy button that cannot would
 * only ever say that it failed, so it is left out. Off https there is no
 * `navigator.clipboard`. In an iframe of another site Chromium has it and then
 * refuses, unless the iframe has `allow="clipboard-write"`. Safari and Firefox
 * do not say what an iframe may do, so only a plain no counts.
 */
export function isClipboardAvailable(): boolean {
	return typeof window !== 'undefined'
		&& window.isSecureContext === true
		&& typeof navigator !== 'undefined'
		&& typeof navigator.clipboard?.writeText === 'function'
		&& (document as PolicyDocument).featurePolicy?.allowsFeature('clipboard-write') !== false;
}

/**
 * Copies `text`, and with `html` the same content with its formatting: an app
 * like Word takes that, and a plain field takes the text. Call it right in the
 * event handler, since a browser allows it only right after the press.
 */
export async function copyToClipboard(text: string, html = ''): Promise<void> {
	if (!isClipboardAvailable()) throw new Error('Clipboard API unavailable');
	if (html && typeof ClipboardItem === 'function' && typeof navigator.clipboard.write === 'function') {
		const blob = (type: string, content: string) => new Blob([content], { type });
		try {
			await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob('text/plain', text), 'text/html': blob('text/html', html) })]);
			return;
		} catch {
			// Not both, so the text alone.
		}
	}
	await navigator.clipboard.writeText(text);
}
