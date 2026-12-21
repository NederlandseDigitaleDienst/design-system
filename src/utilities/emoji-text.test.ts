import { describe, it, expect, afterEach } from 'vitest';
import { render } from 'lit';
import { withEmoji } from './emoji-text.js';
import { fixture, cleanup, waitForUpdate } from '../test-utils.js';
import '../components/actions/button/button.js';
import '../components/inputs/toggle-button/toggle-button.js';
import '../components/content/tag/tag.js';

const emojiOf = (root: ParentNode) => [...root.querySelectorAll('.emoji')].map((emoji) => emoji.textContent);

describe('withEmoji', () => {
	const read = (text: string) => {
		const holder = document.createElement('div');
		render(withEmoji(text), holder);
		return { emoji: emojiOf(holder), text: holder.textContent };
	};

	it('gives each emoji an element of its own and leaves the text as it is', () => {
		for (const [text, emoji] of [
			['👍', ['👍']],
			['🎉 2', ['🎉']],
			['❤️ en 👍🏽', ['❤️', '👍🏽']],
			['👩🏽‍💻👨‍👩‍👧', ['👩🏽‍💻', '👨‍👩‍👧']],
			['Taal 🇳🇱🇧🇪', ['🇳🇱', '🇧🇪']],
			['1️⃣ Eerst', ['1️⃣']],
		] as const) expect(read(text), text).toEqual({ emoji, text });
	});

	it('leaves text without an emoji alone', () => {
		for (const text of ['Vet', '12 #3 *', '© 2 ™ ↔ ❤', '']) expect(withEmoji(text)).toBe(text);
	});
});

describe('an emoji in a control', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	it('has a place of its own in the text of a button, a toggle button and a tag', async () => {
		for (const tag of ['nldd-button', 'nldd-toggle-button', 'nldd-tag']) {
			el = await fixture(`<${tag} text="🎉 2"></${tag}>`);
			expect(emojiOf(el.shadowRoot!), tag).toEqual(['🎉']);
			expect(el.shadowRoot!.querySelector('.emoji')!.parentElement!.textContent!.trim(), tag).toBe('🎉 2');
			el.setAttribute('text', '👍');
			await waitForUpdate(el);
			expect(emojiOf(el.shadowRoot!), tag).toEqual(['👍']);
			// A framework sets the property as it has it.
			for (const [value, shown] of [[5, '5'], [undefined, '']] as const) {
				(el as unknown as { text: unknown }).text = value;
				await waitForUpdate(el);
				expect(el.shadowRoot!.textContent!.trim(), `${tag} ${value}`).toBe(shown);
			}
			cleanup(el);
		}
		el = await fixture('<nldd-tag>🎉</nldd-tag>');
		expect(emojiOf(el.shadowRoot!)).toEqual([]);
	});
});
