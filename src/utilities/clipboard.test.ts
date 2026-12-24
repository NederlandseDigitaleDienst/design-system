import { describe, it, expect, afterEach } from 'vitest';
import { copyToClipboard, isClipboardAvailable } from './clipboard.js';

describe('isClipboardAvailable', () => {
	const setPolicy = (value: unknown) => Object.defineProperty(document, 'featurePolicy', { value, configurable: true });

	afterEach(() => {
		// Back to the one on the prototype.
		delete (document as { featurePolicy?: unknown }).featurePolicy;
	});

	it('is there when the policy of the page allows it, or says nothing', () => {
		setPolicy({ allowsFeature: () => true });
		expect(isClipboardAvailable()).toBe(true);
		setPolicy(undefined);
		expect(isClipboardAvailable()).toBe(true);
	});

	it('is not there in an iframe that may not write to the clipboard', async () => {
		setPolicy({ allowsFeature: (feature: string) => feature !== 'clipboard-write' });
		expect(isClipboardAvailable()).toBe(false);
		await expect(copyToClipboard('tekst')).rejects.toThrow();
	});
});
