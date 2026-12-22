import { describe, it, expect, afterAll, afterEach, beforeAll, vi } from 'vitest';
import { fixture, cleanup } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './message.js';
import type { NLDDMessage } from './message.js';

// Only the message itself: a list or a test file loads more than it does.
describe('nldd-message on its own', () => {
	let el: NLDDMessage;
	let unload: () => void;

	beforeAll(() => {
		unload = loadTokens();
	});

	afterAll(() => unload());

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('shows "Toon meer" under a long text, without a list around it', async () => {
		const lines = Array.from({ length: 30 }, (_, i) => `<p style="margin: 0">Regel ${i}</p>`).join('');
		el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk">${lines}</nldd-message>`);
		const button = () => el.shadowRoot!.querySelector<HTMLElement>('.message__expand-button nldd-button');
		await vi.waitFor(() => expect(button()).not.toBeNull());
		await vi.waitFor(() => expect(button()!.getBoundingClientRect().height).toBeGreaterThan(0));
		expect(button()!.shadowRoot).not.toBeNull();
	});
});
