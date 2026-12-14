import { describe, it, expect, afterAll, afterEach, beforeAll, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './message.js';
import '../../content/attachment/attachment.js';
import '../../content/text/text.js';
import '../../actions/button/button.js';
import '../../content/rich-text/rich-text.js';
import '../../layout/container/container.js';
import type { NLDDMessage } from './message.js';

describe('nldd-message', () => {
	let el: NLDDMessage;
	let unload: () => void;

	// A test file before this one can leave the mouse where the message comes, and
	// under the mouse it shows its actions.
	beforeAll(async () => {
		// The icon of the button to copy has no size without them.
		unload = loadTokens();
		const corner = document.createElement('div');
		corner.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px';
		document.body.append(corner);
		await userEvent.hover(corner);
		corner.remove();
	});

	afterAll(() => unload());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const frame = (): HTMLElement => el.shadowRoot!.querySelector('.message')!;

	it('renders without errors', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
		expect(frame().classList.contains('message--bubble')).toBe(true);
	});

	it('is an article named by its author and time', async () => {
		el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32">Hallo</nldd-message>');
		const article = el.shadowRoot!.querySelector('article')!;
		const header = el.shadowRoot!.getElementById(article.getAttribute('aria-labelledby')!)!;
		expect(header.textContent!.replace(/\s+/g, ' ').trim()).toBe('Anouk 14:32');
		expect(header.querySelector('time')!.getAttribute('datetime')).toBe('2026-12-10T14:32');
	});

	it('writes the time in the language of the page', async () => {
		el = await fixture<NLDDMessage>('<div lang="en-US"><nldd-message author="Anouk" datetime="2026-12-10T14:32">Hi</nldd-message></div>').then((wrap) => wrap.querySelector('nldd-message')!);
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('time')!.textContent!.trim()).toBe('02:32 PM');
		cleanup(el.parentElement!);
	});

	it('shows no time for a date it cannot read', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" datetime="gisteren">Hallo</nldd-message>');
		expect(el.shadowRoot!.querySelector('time')).toBeNull();
	});

	it('labels a message an AI wrote', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" ai>Antwoord</nldd-message>');
		const tag = el.shadowRoot!.querySelector('nldd-tag')!;
		expect(tag.getAttribute('text')).toBe('AI');
		expect(tag.getAttribute('accessible-label')).toBe('Gemaakt met AI');
	});

	it('is busy while the answer comes in, with dots until it is done', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy></nldd-message>');
		const article = el.shadowRoot!.querySelector('article')!;
		expect(article.getAttribute('aria-busy')).toBe('true');
		expect(el.shadowRoot!.querySelector('.message__typing')).not.toBeNull();
		// Under the text, so a pause does not read as the end.
		el.innerHTML = 'Een <span>antwoord</span>';
		await waitForUpdate(el);
		const dots = el.shadowRoot!.querySelector('.message__typing')!;
		expect(dots.getBoundingClientRect().top).toBeGreaterThanOrEqual(el.querySelector('span')!.getBoundingClientRect().bottom - 1);
		el.busy = false;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('.message__typing')).toBeNull();
		expect(article.hasAttribute('aria-busy')).toBe(false);
	});

	it('hides its actions while busy', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy>Een<button slot="actions">Kopieer</button></nldd-message>');
		const actions = el.shadowRoot!.querySelector<HTMLElement>('.message__actions')!;
		expect(getComputedStyle(actions).display).toBe('none');
		el.busy = false;
		await el.updateComplete;
		expect(getComputedStyle(actions).display).toBe('flex');
	});

	it('puts an outgoing bubble on the end side, without an avatar', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing><span slot="avatar">J</span>Hallo</nldd-message>');
		const avatar = el.shadowRoot!.querySelector<HTMLElement>('.message__avatar')!;
		const body = el.shadowRoot!.querySelector<HTMLElement>('.message__body')!;
		const content = el.shadowRoot!.querySelector<HTMLElement>('.message__content')!;
		expect(getComputedStyle(avatar).display).toBe('none');
		expect(Math.round(content.getBoundingClientRect().right)).toBe(Math.round(body.getBoundingClientRect().right));
		expect(content.getBoundingClientRect().left).toBeGreaterThan(body.getBoundingClientRect().left);
	});

	it('keeps the avatar of a plain outgoing message', async () => {
		el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Jij" outgoing><span slot="avatar">J</span>Hallo</nldd-message>');
		const avatar = el.shadowRoot!.querySelector<HTMLElement>('.message__avatar')!;
		expect(getComputedStyle(avatar).display).toBe('block');
	});

	it('steps the avatar and header aside when continued, keeping the space', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" continued><span slot="avatar">A</span>Nog iets</nldd-message>');
		const avatar = el.shadowRoot!.querySelector<HTMLElement>('.message__avatar')!;
		const header = el.shadowRoot!.querySelector<HTMLElement>('.message__header')!;
		expect(getComputedStyle(avatar).visibility).toBe('hidden');
		expect(getComputedStyle(avatar).display).toBe('block');
		expect(header.getBoundingClientRect().width).toBeLessThanOrEqual(1);
	});

	it('puts the actions beside the message, in each variant', async () => {
		for (const [attributes, side] of [['', 'right'], ['variant="plain"', 'right'], ['outgoing', 'left']]) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes}>Hallo<button slot="actions">Meer</button></nldd-message>`);
			await waitForUpdate(el);
			const content = el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect();
			const action = el.querySelector('button')!.getBoundingClientRect();
			// Level with the bubble; the corner of a plain message has a test of its own.
			if (!attributes.includes('plain')) expect(action.top + action.height / 2).toBeCloseTo(content.top + content.height / 2, 0);
			if (side === 'right') expect(action.left).toBeGreaterThanOrEqual(content.right);
			else expect(action.right).toBeLessThanOrEqual(content.left);
			cleanup(el);
		}
	});

	it('puts the footer of an outgoing bubble at the end side', async () => {
		for (const [attributes, side] of [['outgoing', 'right'], ['', 'left'], ['outgoing variant="plain"', 'left']] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Jij" ${attributes}>Hallo<button slot="footer">Reacties</button></nldd-message>`);
			await waitForUpdate(el);
			const footer = el.shadowRoot!.querySelector('.message__footer')!.getBoundingClientRect();
			expect(el.querySelector('button')!.getBoundingClientRect()[side]).toBeCloseTo(footer[side], 0);
			cleanup(el);
		}
	});

	it('puts the actions of a plain message in the corner of its surface', async () => {
		const tokens = '--primitives-space-4: 4px; --primitives-space-6: 6px; --primitives-space-12: 12px; --semantics-list-items-indicator-inline-inset: 8px';
		for (const [attributes, text] of [['', 'Hallo'], ['', 'Hallo<br>daar'], ['continued', 'Hallo'], ['continued', 'Hallo<br>daar']] as const) {
			const actions = '<button slot="actions" expanded style="min-height: 10px; line-height: 24px">Meer</button>';
			const height = async (inner: string) => {
				el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk" no-copy ${attributes} style="${tokens}">${text}${inner}</nldd-message>`);
				await waitForUpdate(el);
				return el.getBoundingClientRect().height;
			};
			const without = await height('');
			cleanup(el);
			// They make no message taller, not even one of one line.
			expect(await height(actions)).toBeCloseTo(without, 0);
			const message = el.shadowRoot!.querySelector('.message')!;
			const box = message.getBoundingClientRect();
			const surface = getComputedStyle(message, '::before');
			const button = el.querySelector('button')!.getBoundingClientRect();
			// The row they are in has no height, and they keep theirs.
			expect(button.height).toBeGreaterThanOrEqual(24);
			expect(button.top - box.top - parseFloat(surface.top)).toBeCloseTo(attributes ? 0 : 4, 0);
			expect(box.right - parseFloat(surface.right) - button.right).toBeCloseTo(4, 0);
			cleanup(el);
		}
	});

	it('leaves less room beside a bubble without actions, and is no wider than a line reads well', async () => {
		const text = 'Tekst '.repeat(80);
		const actions = '<button slot="actions" style="box-sizing: border-box; width: 32px; padding: 0">R</button>';
		for (const [width, slotted, expected] of [[400, '', 352], [400, actions, 320], [1000, '', 640], [1000, actions, 640]] as const) {
			const pane = await fixture<HTMLElement>(`<div style="width: ${width}px"><nldd-message outgoing>${text}${slotted}</nldd-message></div>`);
			el = pane.querySelector('nldd-message')!;
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect().width).toBeCloseTo(expected, 0);
			cleanup(pane);
		}
	});

	it('centers the actions of a bubble on its first line', async () => {
		const unloadTokens = loadTokens();
		for (const text of ['Hallo', 'Hallo<br>daar']) {
			for (const attributes of ['', 'outgoing', 'continued']) {
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes}>${text}<span slot="actions" style="width: 34px; height: 34px"></span></nldd-message>`);
				await waitForUpdate(el);
				const content = el.shadowRoot!.querySelector('.message__content')!;
				const style = getComputedStyle(content);
				const line = content.getBoundingClientRect().top + parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2;
				const action = el.querySelector('span')!.getBoundingClientRect();
				expect(Math.abs(action.top + action.height / 2 - line)).toBeLessThan(0.1);
				cleanup(el);
			}
		}
		unloadTokens();
	});

	it('lights up a plain message while its popup is open, and no other', async () => {
		for (const [attributes, action, expected] of [
			['variant="plain"', '<button slot="actions" expanded>Meer</button>', 'block'],
			['variant="plain"', '<button slot="actions">Meer</button>', 'none'],
			['variant="plain"', '', 'none'],
			['', '<button slot="actions" expanded>Meer</button>', 'none'],
		] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes}>Hallo${action}</nldd-message>`);
			await waitForUpdate(el);
			const { content, display } = getComputedStyle(el.shadowRoot!.querySelector('.message')!, '::before');
			expect(content === 'none' ? 'none' : display).toBe(expected);
			cleanup(el);
		}
	});

	it('makes the avatar 24px on a narrow pane and 32px on a wider one', async () => {
		for (const [width, size] of [[400, 24], [800, 32]]) {
			const pane = await fixture<HTMLElement>(`<div style="container: layout-container / inline-size; width: ${width}px; --primitives-space-24: 24px; --primitives-space-32: 32px"><nldd-message author="Anouk"><span slot="avatar">A</span>Hallo</nldd-message></div>`);
			const message = pane.querySelector('nldd-message')!;
			await waitForUpdate(message);
			expect(message.shadowRoot!.querySelector('.message__avatar')!.getBoundingClientRect().width).toBe(size);
			cleanup(pane);
		}
	});

	it('gives a continued message the height of its text, not of the hidden avatar', async () => {
		el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Anouk" continued style="--primitives-space-32: 80px"><span slot="avatar">AV</span><div style="height: 20px"></div></nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect().height).toBeLessThan(80);
	});

	it('puts a button in the footer at one distance, whatever the line height around it', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" style="line-height: 3">Hallo<nldd-button slot="footer" size="xs" text="👍 2"></nldd-button></nldd-message>');
		await waitForUpdate(el);
		const footer = el.shadowRoot!.querySelector('.message__footer')!;
		const button = el.querySelector('nldd-button')!.getBoundingClientRect();
		expect(button.top - footer.getBoundingClientRect().top).toBeCloseTo(parseFloat(getComputedStyle(footer).paddingTop), 0);
		expect(button.bottom).toBeCloseTo(footer.getBoundingClientRect().bottom, 0);
	});

	it('keeps the actions in view while the menu of one is open, also in a tooltip', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo<span slot="actions"><button>Meer</button></span></nldd-message>');
		await waitForUpdate(el);
		const open = () => el.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions');
		expect(open()).toBe(false);
		el.querySelector('button')!.setAttribute('expanded', '');
		await waitForUpdate(el);
		expect(open()).toBe(true);
		el.querySelector('button')!.removeAttribute('expanded');
		await waitForUpdate(el);
		expect(open()).toBe(false);
	});

	it('makes a rich text as wide as its text in a bubble, and only there', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk"><nldd-rich-text><p>Hoi!</p></nldd-rich-text></nldd-message>');
		await waitForUpdate(el);
		const text = el.querySelector('nldd-rich-text')!;
		expect(text.getAttribute('width')).toBe('fit-content');
		el.variant = 'plain';
		await waitForUpdate(el);
		expect(text.hasAttribute('width')).toBe(false);
		el._listVariant = 'bubble';
		el.variant = undefined;
		await waitForUpdate(el);
		expect(text.getAttribute('width')).toBe('fit-content');
		cleanup(el);
		// A width of your own stays, also in a plain message.
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" variant="plain"><nldd-rich-text width="fit-content"><p>Hoi!</p></nldd-rich-text></nldd-message>');
		await waitForUpdate(el);
		expect(el.querySelector('nldd-rich-text')!.getAttribute('width')).toBe('fit-content');
	});

	describe('copying', () => {
		const button = () => el.shadowRoot!.querySelector('.message__copy-button nldd-icon-button');
		/** Presses the button, and gives what went to the clipboard. */
		async function copy(): Promise<Record<string, string>> {
			const copied: Record<string, string> = {};
			const write = vi.spyOn(navigator.clipboard, 'write').mockImplementation(async ([item]) => {
				for (const type of item.types) copied[type] = await (await item.getType(type)).text();
			});
			const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(async (text) => { copied['text/plain'] = text; });
			try {
				button()!.shadowRoot!.querySelector('button')!.click();
				await vi.waitFor(() => expect(el._copy.state).toBe('success'));
				await waitForUpdate(el);
			} finally {
				write.mockRestore();
				writeText.mockRestore();
			}
			return copied;
		}

		it('copies the text, without the author, the footer and the actions', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" datetime="2026-12-10T14:32"><nldd-text text="Kosten 2 * 3 euro"></nldd-text><button slot="actions">Meer</button><span slot="footer">Bron</span></nldd-message>');
			await waitForUpdate(el);
			expect(await copy()).toEqual({ 'text/plain': 'Kosten 2 * 3 euro' });
		});

		it('copies formatted text as Markdown and with its formatting', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent"><nldd-rich-text><p>Er <strong>mist</strong>:</p><ul><li>een foto</li></ul></nldd-rich-text></nldd-message>');
			await waitForUpdate(el);
			const copied = await copy();
			expect(copied['text/plain']).toBe('Er **mist**:\n\n- een foto');
			expect(copied['text/html']).toBe('<p>Er <strong>mist</strong>:</p><ul><li>een foto</li></ul>');
		});

		it('says that it worked, or not, and whose message it is', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
			await waitForUpdate(el);
			const status = () => el.shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
			expect([button()!.getAttribute('accessible-label'), status()]).toEqual(['Kopieer het bericht van Anouk', '']);
			await copy();
			expect([button()!.getAttribute('accessible-label'), button()!.getAttribute('icon'), status()]).toEqual(['Gekopieerd', 'check-mark', 'Gekopieerd']);
			// In view until the reader moves on.
			expect(frame().classList.contains('shows-actions')).toBe(true);
			(button() as HTMLElement).blur();
			await waitForUpdate(el);
			expect([button()!.getAttribute('icon'), status(), frame().classList.contains('shows-actions')]).toEqual(['copy', '', false]);

			const write = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
			button()!.shadowRoot!.querySelector('button')!.click();
			await vi.waitFor(() => expect(status()).toBe('Kopiëren mislukt'));
			write.mockRestore();
			el.outgoing = true;
			el._copy.clear();
			await waitForUpdate(el);
			expect(button()!.getAttribute('accessible-label')).toBe('Kopieer je bericht');
		});

		it('has no button with no-copy, while busy, or where the browser does not allow it', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" no-copy>Hallo</nldd-message>');
			await waitForUpdate(el);
			expect(button()).toBeNull();
			el.noCopy = false;
			el.busy = true;
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__actions')!.checkVisibility()).toBe(false);
			cleanup(el);
			const own = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
			Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
			try {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
				await waitForUpdate(el);
				expect(button()).toBeNull();
				expect(frame().classList.contains('has-actions')).toBe(false);
			} finally {
				if (own) Object.defineProperty(navigator, 'clipboard', own);
				else delete (navigator as { clipboard?: unknown }).clipboard;
			}
		});
	});

	describe('a tap on a touch screen', () => {
		const shown = (message = el) => message.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions');
		async function press(target: Element, pointerType = 'touch'): Promise<void> {
			for (const type of ['pointerdown', 'pointerup']) target.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true, composed: true }));
			target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
			await waitForUpdate(el);
		}
		const markup = (attributes = '') => `<nldd-message author="Anouk" ${attributes}><p>Hallo <a href="#x">link</a></p><button slot="actions">Kopieer</button></nldd-message>`;

		it('shows the actions, and hides them again', async () => {
			el = await fixture<NLDDMessage>(markup());
			await waitForUpdate(el);
			const actions = el.shadowRoot!.querySelector('.message__actions')!;
			expect([getComputedStyle(actions).opacity, getComputedStyle(actions).pointerEvents]).toEqual(['0', 'none']);
			await press(el.querySelector('p')!);
			expect(shown()).toBe(true);
			expect([getComputedStyle(actions).opacity, getComputedStyle(actions).pointerEvents]).toEqual(['1', 'auto']);
			await press(el.querySelector('p')!);
			expect(shown()).toBe(false);
		});

		it('leaves a tap on a link or an action to that', async () => {
			el = await fixture<NLDDMessage>(markup());
			await waitForUpdate(el);
			await press(el.querySelector('a')!);
			expect(shown()).toBe(false);
			await press(el.querySelector('p')!);
			await press(el.querySelector('button')!);
			expect(shown()).toBe(true);
		});

		it('shows the actions of one message at a time, until a tap beside it', async () => {
			const list = await fixture<HTMLElement>(`<div>${markup()}${markup()}</div>`);
			const [first, second] = list.querySelectorAll<NLDDMessage>('nldd-message');
			el = first;
			await waitForUpdate(second);
			await press(first.querySelector('p')!);
			await press(second.querySelector('p')!);
			await waitForUpdate(second);
			expect([shown(first), shown(second)]).toEqual([false, true]);
			await press(document.body);
			await waitForUpdate(second);
			expect(shown(second)).toBe(false);
			cleanup(list);
		});

		it('does nothing for a mouse, or without actions', async () => {
			el = await fixture<NLDDMessage>(markup());
			await waitForUpdate(el);
			await press(el.querySelector('p')!, 'mouse');
			expect(shown()).toBe(false);
			cleanup(el);
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" no-copy><p>Hallo</p></nldd-message>');
			await waitForUpdate(el);
			await press(el.querySelector('p')!);
			expect(shown()).toBe(false);
		});
	});

	it('gives a container in the footer the full width, so a row of buttons has room', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing>Hallo<nldd-container slot="footer" layout="row"><button>Reacties</button></nldd-container></nldd-message>');
		await waitForUpdate(el);
		const footer = el.querySelector('nldd-container')!.getBoundingClientRect();
		const body = el.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect();
		expect(Math.round(footer.width)).toBe(Math.round(body.width));
	});

	it('puts attachments above the text, and is as wide as they are', async () => {
		await loadTokens();
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment>Hoi</nldd-message>');
		await waitForUpdate(el);
		const attachment = el.querySelector('nldd-attachment')!.getBoundingClientRect();
		const bubble = el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect();
		expect(attachment.width).toBe(240);
		expect(bubble.width).toBeCloseTo(240 + 24, 0);
		expect(bubble.bottom - attachment.bottom).toBeGreaterThan(20);
	});

	it('has nothing to copy while there is no text', async () => {
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment></nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__copy-button')).toBeNull();
		el.append('Toch tekst');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__copy-button')).not.toBeNull();
	});

	it('reads the names of the attachments with the text', async () => {
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment><nldd-attachment slot="attachments" text="dak.jpg" alt="Een dak"></nldd-attachment>Zie de bijlagen</nldd-message>');
		expect((el as unknown as { _spokenText: string })._spokenText).toBe('offerte.pdf. Een dak. Zie de bijlagen');
	});
});
