import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './message.js';
import '../message-list/message-list.js';
import '../../content/attachment/attachment.js';
import '../../content/text/text.js';
import '../../actions/button/button.js';
import '../../content/rich-text/rich-text.js';
import '../message-quote/message-quote.js';
import '../../layout/container/container.js';
import '../../layout/popover/popover.js';
import '../../actions/menu/menu.js';
import '../../inputs/rich-text-editor/rich-text-editor.js';
import type { NLDDMessage } from './message.js';
import type { NLDDButton } from '../../actions/button/button.js';
import type { NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.js';

/** Whether the time stands in the last line of the text, beside it. */
const metadataInline = (message: Element) => message.shadowRoot!.querySelector('.message')!.classList.contains('has-inline-metadata');

/** The menu of "Meer" in a message, there once its button was pressed. */
const overflowMenu = (message: Element) => message.shadowRoot!.querySelector<HTMLElement>('nldd-menu[id^="nldd-message-menu"]')!;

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
	/** The buttons beside the message or in its row, the button of the menu included. */
	const buttons = (): HTMLElement[] => [...el.shadowRoot!.querySelectorAll<HTMLElement>('.message__actions nldd-icon-button, .message__actions nldd-toggle-button')];

	it('renders without errors', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
		expect(frame().classList.contains('message--bubble')).toBe(true);
	});

	describe('the name as a control', () => {
		const POPOVER = '<nldd-popover id="over-anouk"><p>Team Uitvoering</p></nldd-popover>';
		const name = (message: Element = el): HTMLElement => message.shadowRoot!.querySelector('.message__author')!;
		const button = (message: Element = el): NLDDButton | null => name(message).querySelector('nldd-button');
		const control = (message: Element = el): HTMLElement => button(message)!.shadowRoot!.querySelector('.button')!;
		let wrapper: HTMLElement | undefined;

		afterEach(() => {
			if (wrapper) cleanup(wrapper);
			wrapper = undefined;
		});

		it('is text without them, a link with `author-href` and a button with `author-button`', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
			expect(button()).toBeNull();
			expect(name().textContent).toBe('Anouk');
			el.authorButton = true;
			await waitForUpdate(el);
			expect(control().localName).toBe('button');
			el.authorHref = '/anouk';
			await waitForUpdate(el);
			expect(control().localName).toBe('a');
			expect(control().getAttribute('href')).toBe('/anouk');
			expect(button()!.text).toBe('Anouk');
		});

		it('drops an unsafe link', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" author-href="javascript:alert(1)">Hallo</nldd-message>');
			expect(button()).toBeNull();
			expect(name().textContent).toBe('Anouk');
		});

		it.each(['continued', 'outgoing'])('takes no focus where it is hidden: %s', async (attribute) => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" author-href="/anouk" ${attribute}>Hallo</nldd-message>`);
			expect(button()).toBeNull();
			expect(name().textContent).toBe('Anouk');
		});

		it('fires `author-click` with the name as anchor', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" author-button>Hallo</nldd-message>');
			const anchors: unknown[] = [];
			el.addEventListener('author-click', (event) => anchors.push((event as CustomEvent).detail.anchor));
			control().click();
			expect(anchors).toEqual([button()]);
		});

		it('opens the popover for the name, not for the rest of the message', async () => {
			wrapper = await fixture<HTMLElement>(`<div><nldd-message author="Anouk" author-href="/anouk" author-interestfor="over-anouk">Hallo</nldd-message>${POPOVER}</div>`);
			const message = wrapper.querySelector('nldd-message')!;
			const popover = wrapper.querySelector('nldd-popover')!;
			await waitForUpdate(message);
			expect(control(message).ariaDescribedByElements).toEqual([popover]);
			const enter = (target: Element) => target.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
			vi.useFakeTimers();
			try {
				enter(message);
				vi.advanceTimersByTime(1000);
				expect(popover.matches(':popover-open')).toBe(false);
				enter(button(message)!);
				vi.advanceTimersByTime(1000);
				expect(popover.matches(':popover-open')).toBe(true);
				expect(popover.anchorElement).toBe(button(message));
			} finally {
				vi.useRealTimers();
			}
		});

		it('follows the name to a new control, and lets go of the popover without one', async () => {
			wrapper = await fixture<HTMLElement>(`<div><nldd-message author="Anouk" author-href="/anouk" author-interestfor="over-anouk">Hallo</nldd-message>${POPOVER}</div>`);
			const message = wrapper.querySelector('nldd-message')!;
			const popover = wrapper.querySelector('nldd-popover')!;
			await waitForUpdate(message);
			message.authorHref = '';
			message.authorButton = true;
			await waitForUpdate(message);
			expect(control(message).localName).toBe('button');
			expect(popover.anchorElement).toBe(button(message));
			expect(control(message).ariaDescribedByElements).toEqual([popover]);
			message.authorButton = false;
			await waitForUpdate(message);
			expect(popover.anchorElement).toBeNull();
		});

		it('finds a popover that comes later, once the name is pointed at', async () => {
			wrapper = await fixture<HTMLElement>('<div><nldd-message author="Anouk" author-button author-interestfor="over-anouk">Hallo</nldd-message></div>');
			const message = wrapper.querySelector('nldd-message')!;
			await waitForUpdate(message);
			wrapper.insertAdjacentHTML('beforeend', POPOVER);
			await waitForUpdate(message);
			name(message).querySelector('.message__author-button')!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
			await waitForUpdate(message);
			expect(wrapper.querySelector('nldd-popover')!.anchorElement).toBe(button(message));
		});

		it('works again after a move', async () => {
			wrapper = await fixture<HTMLElement>(`<div><nldd-message author="Anouk" author-href="/anouk" author-interestfor="over-anouk">Hallo</nldd-message>${POPOVER}</div>`);
			const message = wrapper.querySelector('nldd-message')!;
			const popover = wrapper.querySelector('nldd-popover')!;
			await waitForUpdate(message);
			wrapper.append(message);
			await waitForUpdate(message);
			expect(popover.anchorElement).toBe(button(message));
		});
	});

	it('keeps its layout to itself, so a new message in a long list lays out only that message', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
		await waitForUpdate(el);
		expect(getComputedStyle(el).contain).toBe('layout style');
	});

	it('is an article named by its author and time', async () => {
		el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32">Hallo</nldd-message>');
		const article = el.shadowRoot!.querySelector('article')!;
		const header = el.shadowRoot!.getElementById(article.getAttribute('aria-labelledby')!)!;
		expect(header.textContent!.replace(/\s+/g, ' ').trim()).toBe('Anouk 14:32');
		expect(header.querySelector('time')!.getAttribute('datetime')).toBe('2026-12-10T14:32');
	});

	it('takes a Date as its time, as a framework can set one', async () => {
		el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk">Hallo</nldd-message>');
		const date = new Date(2026, 11, 10, 14, 32);
		el.datetime = date;
		await el.updateComplete;
		const time = el.shadowRoot!.querySelector('time')!;
		expect([time.textContent!.trim(), time.getAttribute('datetime'), el.getAttribute('datetime')]).toEqual(['14:32', date.toISOString(), date.toISOString()]);
	});

	it('shows the time of a Date at midnight, which is a moment like any other', async () => {
		el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk">Hallo</nldd-message>');
		const date = new Date(2026, 11, 10, 0, 0);
		el.datetime = date;
		await el.updateComplete;
		expect([el.shadowRoot!.querySelector('time')?.textContent!.trim(), el.getAttribute('datetime')]).toEqual(['00:00', date.toISOString()]);
		(el as unknown as { datetime: unknown }).datetime = null;
		await el.updateComplete;
		expect(el.hasAttribute('datetime')).toBe(false);
	});

	it('takes no focus and throws nothing when it is not in the page', () => {
		const loose = document.createElement('nldd-message');
		expect(() => loose.focus()).not.toThrow();
		expect(document.activeElement).not.toBe(loose);
	});

	describe('the time of a bubble', () => {
		const time = () => el.shadowRoot!.querySelector<HTMLElement>('.message__bubble-metadata')!;
		const content = () => el.shadowRoot!.querySelector<HTMLElement>('.message__content')!;
		const lastLine = () => {
			const range = document.createRange();
			range.selectNodeContents(el.querySelector('p')!.lastChild!);
			const rects = [...range.getClientRects()];
			return rects[rects.length - 1];
		};

		it('stands under an image or a block of code that ends the message, and beside an icon in its last line', async () => {
			const inline = async (content: string) => {
				el = await fixture<NLDDMessage>(`<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32">${content}</nldd-message>`);
				await waitForUpdate(el);
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
				const fits = frame().classList.contains('has-inline-metadata');
				cleanup(el);
				return fits;
			};
			const image = (size: number) => `<svg width="${size}" height="${size}" style="vertical-align: middle"></svg>`;
			expect(await inline('<p style="margin: 0">Kijk</p>')).toBe(true);
			expect(await inline(`<p style="margin: 0">Kijk ${image(16)}</p>`)).toBe(true);
			expect(await inline(`<p style="margin: 0">Kijk</p><p style="margin: 0">${image(120)}</p>`)).toBe(false);
			expect(await inline(`<p style="margin: 0">Kijk ${image(120)}</p>`)).toBe(false);
			expect(await inline('<nldd-rich-text spacing="tight"><p>Zo</p><pre><code>const a = 1;</code></pre></nldd-rich-text>')).toBe(false);
			expect(await inline('<nldd-rich-text spacing="tight"><p>Zo</p></nldd-rich-text>')).toBe(true);
			expect(await inline('<p style="margin: 0">Zo</p><details><summary>Meer</summary>Tekst</details>')).toBe(false);
		});

		it('counts the text you see, not the hint of a link in a new tab', async () => {
			const width = async (target: string) => {
				el = await fixture<NLDDMessage>(`<div style="width: 600px"><nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Zie <nldd-link href="/zaak" text="deze" ${target}></nldd-link></p></nldd-message></div>`);
				const message = el.querySelector('nldd-message') as NLDDMessage;
				await waitForUpdate(message);
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
				const room = message._metadataRoom;
				const icon = message.querySelector('nldd-link')!.getBoundingClientRect().width;
				cleanup(el);
				return room - icon;
			};
			expect(Math.abs(await width('target="_blank"') - await width(''))).toBeLessThan(2);
		});

		it('stands in the bubble, not above it, and still names the message', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>');
			await waitForUpdate(el);
			expect(time().checkVisibility()).toBe(true);
			expect(time().getAttribute('aria-hidden')).toBe('true');
			const box = content().getBoundingClientRect();
			const own = time().getBoundingClientRect();
			expect(own.top).toBeGreaterThanOrEqual(box.top);
			expect(own.bottom).toBeLessThanOrEqual(box.bottom);
			// The header still has it, for the name of the article, out of view.
			expect(el.shadowRoot!.querySelector('.message__header .message__header-time')!.getBoundingClientRect().width).toBeLessThanOrEqual(1);
		});

		it('stands on the last line, at its end, where it fits', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>');
			await waitForUpdate(el);
			const line = lastLine();
			const own = time().getBoundingClientRect();
			expect(metadataInline(el)).toBe(true);
			expect(own.left).toBeGreaterThanOrEqual(line.right);
			expect(own.top).toBeLessThan(line.bottom);
			expect(own.bottom).toBeLessThanOrEqual(content().getBoundingClientRect().bottom);
			// It makes the bubble no lower than its text alone.
			const height = content().getBoundingClientRect().height;
			el.removeAttribute('datetime');
			await waitForUpdate(el);
			expect(content().getBoundingClientRect().height).toBeCloseTo(height, 0);
		});

		it('goes on a line of its own under a last line that is full', async () => {
			// Justified to the end, the last line is full in any font.
			el = await fixture<NLDDMessage>(`<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32" style="display: block; width: 300px"><p style="margin: 0; text-align-last: justify">${'Een lange regel tekst die de bubbel vult. '.repeat(4)}</p></nldd-message>`);
			await waitForUpdate(el);
			const own = time().getBoundingClientRect();
			expect(metadataInline(el)).toBe(false);
			expect(own.top).toBeGreaterThanOrEqual(lastLine().bottom - 1);
		});

		it('measures again when the conversation gets narrower', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32" style="display: block; width: 800px"><p style="margin: 0">Ja, graag. Dan kan team Uitvoering verder.</p></nldd-message>');
			await waitForUpdate(el);
			expect(metadataInline(el)).toBe(true);
			el.style.width = '200px';
			await new Promise((resolve) => setTimeout(resolve, 100));
			await waitForUpdate(el);
			const own = time().getBoundingClientRect();
			expect(own.left).toBeGreaterThanOrEqual(lastLine().right - 1);
			expect(content().getBoundingClientRect().width).toBeLessThanOrEqual(200);
		});

		it('measures again when the app changes the style of the text', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32" style="display: block; width: 260px"><p style="margin: 0">Hallo daar</p></nldd-message>');
			await waitForUpdate(el);
			expect(metadataInline(el)).toBe(true);
			el.querySelector('p')!.style.fontSize = '40px';
			await new Promise((resolve) => setTimeout(resolve, 100));
			await waitForUpdate(el);
			const own = time().getBoundingClientRect();
			const line = lastLine();
			expect(own.left >= line.right - 1 || own.top >= line.bottom - 1).toBe(true);
		});

		it('measures again once a font that still loaded is there', async () => {
			let loaded!: () => void;
			const ready = new Promise<void>((resolve) => { loaded = resolve; });
			Object.defineProperty(document.fonts, 'status', { configurable: true, get: () => 'loading' });
			Object.defineProperty(document.fonts, 'ready', { configurable: true, get: () => ready });
			try {
				el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>');
				await waitForUpdate(el);
				for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
				const measure = vi.spyOn(el, '_measureMetadata');
				delete (document.fonts as { status?: string }).status;
				loaded();
				await vi.waitFor(() => expect(measure).toHaveBeenCalled());
			} finally {
				delete (document.fonts as { status?: string }).status;
				delete (document.fonts as { ready?: Promise<FontFaceSet> }).ready;
			}
		});

		it('shows its time with a lang that is no language tag, as from a server locale', async () => {
			for (const lang of ['nl_NL', '']) {
				el = await fixture<NLDDMessage>(`<nldd-message lang="${lang}" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>`);
				await waitForUpdate(el);
				expect(time().textContent!.trim()).toBe('14:32');
				cleanup(el);
			}
		});

		it('says "Bewerkt" before it when edited, and names the message with it', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32" edited><p style="margin: 0">Hallo</p></nldd-message>');
			await waitForUpdate(el);
			expect(time().textContent!.replace(/\s+/g, ' ').trim()).toBe('Bewerkt 14:32');
			expect(metadataInline(el)).toBe(true);
			const header = el.shadowRoot!.getElementById(el.shadowRoot!.querySelector('article')!.getAttribute('aria-labelledby')!)!;
			expect(header.textContent!.replace(/\s+/g, ' ').trim()).toBe('Anouk Bewerkt 14:32');
			// Without a time, it still says so.
			el.removeAttribute('datetime');
			await waitForUpdate(el);
			expect(time().textContent!.trim()).toBe('Bewerkt');
		});

		it('says "Bewerkt" in the header of a plain message, before the time', async () => {
			el = await fixture<NLDDMessage>('<nldd-message lang="nl" variant="plain" author="Anouk" datetime="2026-12-10T14:32" edited>Hallo</nldd-message>');
			await waitForUpdate(el);
			const edited = el.shadowRoot!.querySelector('.message__header .message__header-edited-label')!;
			expect(edited.checkVisibility()).toBe(true);
			expect(edited.compareDocumentPosition(el.shadowRoot!.querySelector('.message__header-time')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		});

		it('is not in a plain message, which has it in its header', async () => {
			el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Anouk" datetime="2026-12-10T14:32">Hallo</nldd-message>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__bubble-metadata')).toBeNull();
			expect(el.shadowRoot!.querySelector('.message__header .message__header-time')!.checkVisibility()).toBe(true);
		});

		describe('in a long conversation', () => {
			const Message = () => customElements.get('nldd-message') as unknown as typeof NLDDMessage;
			const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

			afterEach(() => vi.restoreAllMocks());

			it('measures every message once, after all of them rendered, when they come in together', async () => {
				const measure = Message().prototype._measureMetadata;
				let messages: NLDDMessage[] = [];
				const reads: { message: NLDDMessage; rendered: number }[] = [];
				vi.spyOn(Message().prototype, '_measureMetadata').mockImplementation(function (this: NLDDMessage) {
					reads.push({ message: this, rendered: messages.filter((message) => message.hasUpdated).length });
					return measure.call(this);
				});
				const host = await fixture<HTMLElement>(`<div style="width: 400px">${Array.from({ length: 100 }, (_, index) => `<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Bericht ${index}</p></nldd-message>`).join('')}</div>`);
				el = host.firstElementChild as NLDDMessage;
				messages = [...host.querySelectorAll('nldd-message')];
				await Promise.all(messages.map((message) => waitForUpdate(message)));
				await frames();
				await Promise.all(messages.map((message) => message.updateComplete));
				// Measuring as each rendered, the first would read with one rendered.
				expect(reads[0].rendered).toBe(100);
				expect(reads).toHaveLength(100);
				expect(new Set(reads.map((read) => read.message)).size).toBe(100);
				expect(messages.every(metadataInline)).toBe(true);
			});

			it('does not measure again for an update that moves nothing, such as the focus in it', async () => {
				el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>');
				await waitForUpdate(el);
				await frames();
				const measure = vi.spyOn(Message().prototype, '_measureMetadata');
				el._focusIn = true;
				await waitForUpdate(el);
				el._focusIn = false;
				await waitForUpdate(el);
				await frames();
				expect(measure).not.toHaveBeenCalled();
				// What it depends on does.
				el.toggleAttribute('edited', true);
				await waitForUpdate(el);
				expect(measure).toHaveBeenCalledTimes(1);
			});

			it('formats the time once per language, not once per render', async () => {
				el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32"><p style="margin: 0">Hallo</p></nldd-message>');
				await waitForUpdate(el);
				const format = vi.spyOn(Intl, 'DateTimeFormat');
				el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
				await waitForUpdate(el);
				el.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
				await waitForUpdate(el);
				expect(format).not.toHaveBeenCalled();
			});
		});
	});

	describe('deleted', () => {
		it('says so in place of its text, with its author and time, and shows nothing else', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message lang="nl" author="Anouk" datetime="2026-12-10T14:32" actions="react reply copy" edited unsent reactions='[{"emoji":"👍","count":2}]' deleted>
				<nldd-avatar slot="avatar" name="Anouk"></nldd-avatar>
				<span slot="quote">Een quote</span>
				<span slot="footer">Bron</span>
				<p style="margin: 0">Geheim</p>
			</nldd-message>`);
			await waitForUpdate(el);
			const shadow = el.shadowRoot!;
			expect(shadow.querySelector('.message__deleted-text')!.textContent!.trim()).toBe('Dit bericht is verwijderd');
			expect(el.querySelector('p')!.checkVisibility()).toBe(false);
			for (const part of ['.message__quote', '.message__footer', '.message__error', '.message__actions', '.message__reactions']) {
				expect(shadow.querySelector<HTMLElement>(part)?.checkVisibility() ?? false, part).toBe(false);
			}
			expect(shadow.querySelector('.message__header-edited-label')).toBeNull();
			expect(shadow.querySelector('.message__bubble-metadata')!.textContent!.trim()).toBe('14:32');
			const header = shadow.getElementById(shadow.querySelector('article')!.getAttribute('aria-labelledby')!)!;
			expect(header.textContent!.replace(/\s+/g, ' ').trim()).toBe('Anouk 14:32');
		});

		it('stops editing, and puts its time beside the line where it fits', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" datetime="2026-12-10T14:32" editing><p>Hallo</p></nldd-message>');
			await waitForUpdate(el);
			el.toggleAttribute('deleted', true);
			await waitForUpdate(el);
			expect(el.editing).toBe(false);
			expect(metadataInline(el)).toBe(true);
		});

		it('puts the focus on itself when the button of its menu goes with deleted', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="copy reply delete">Hallo</nldd-message>');
			const more = () => el.shadowRoot!.querySelector<HTMLElement>('.message__more-button nldd-icon-button');
			await vi.waitFor(() => expect(more()).not.toBeNull());
			more()!.focus();
			expect(el.shadowRoot!.activeElement).toBe(more());
			el.deleted = true;
			await waitForUpdate(el);
			expect(more()).toBeNull();
			expect(el.shadowRoot!.activeElement).toBe(frame());
		});

		it('puts the focus on itself when it is deleted while editing', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing><p>Hallo</p></nldd-message>');
			el.editing = true;
			await customElements.whenDefined('nldd-multi-line-text-field');
			await vi.waitFor(() => expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-multi-line-text-field'));
			el.deleted = true;
			await waitForUpdate(el);
			expect(el.editing).toBe(false);
			expect(el.shadowRoot!.activeElement).toBe(frame());
		});

		it('takes no focus when it is deleted while the focus is elsewhere', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="copy reply delete">Hallo</nldd-message>');
			await waitForUpdate(el);
			el.deleted = true;
			await waitForUpdate(el);
			expect(el.matches(':focus-within')).toBe(false);
		});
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
		expect(el.shadowRoot!.querySelector('.message__author-tag-text')!.textContent).toBe('Gemaakt met AI');
	});

	it('shows the role of the author as a tag before the one of ai, and reads it with the name', async () => {
		el = await fixture<NLDDMessage>('<nldd-message lang="nl" author="Bram" author-role="Beheerder" ai datetime="2026-12-10T14:32">Hallo</nldd-message>');
		const tags = [...el.shadowRoot!.querySelectorAll('nldd-tag')];
		expect(tags.map((tag) => tag.getAttribute('text'))).toEqual(['Beheerder', 'AI']);
		expect(tags[0].hasAttribute('accessible-label')).toBe(false);
		// In the header, which names the article.
		const header = el.shadowRoot!.getElementById(el.shadowRoot!.querySelector('article')!.getAttribute('aria-labelledby')!)!;
		expect(header.contains(tags[0])).toBe(true);
		expect(el._spokenAuthor).toBe('Bram, Beheerder, Gemaakt met AI');
	});

	it('shows the header of a bubble with only a role', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author-role="Beheerder">Hallo</nldd-message>');
		await waitForUpdate(el);
		const header = el.shadowRoot!.querySelector<HTMLElement>('.message__header')!;
		expect(getComputedStyle(header).display).not.toBe('none');
		expect(header.querySelector('nldd-tag')!.getAttribute('text')).toBe('Beheerder');
	});

	it('says beside the dots what the answer does, with busy-text, also set as a property', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy></nldd-message>');
		const status = () => el.shadowRoot!.querySelector('.message__typing-indicator-status');
		expect(status()).toBeNull();
		expect(el.shadowRoot!.querySelector('.message__typing-indicator-text')!.textContent!.trim()).toBe('Bezig met schrijven');
		el.busyText = 'Leest je vraag…';
		await el.updateComplete;
		expect(el.getAttribute('busy-text')).toBe('Leest je vraag…');
		expect(status()!.textContent!.trim()).toBe('Leest je vraag…');
		expect(el.shadowRoot!.querySelector('.message__typing-indicator-text')).toBeNull();
		// On the line of the dots, after them.
		const dot = el.shadowRoot!.querySelector('.message__typing-indicator-dot')!.getBoundingClientRect();
		const box = status()!.getBoundingClientRect();
		expect(box.left).toBeGreaterThan(dot.right);
		expect(box.top).toBeLessThan(dot.bottom);
		el.busy = false;
		await el.updateComplete;
		expect(status()).toBeNull();
	});

	describe('a long text', () => {
		const lines = (count: number, extra = '') => Array.from({ length: count }, (_, i) => `<p style="margin: 0">Regel ${i}</p>`).join('') + extra;
		const clip = () => el.shadowRoot!.querySelector<HTMLElement>('.message__text-clip')!;
		const button = () => el.shadowRoot!.querySelector<HTMLElement & { text: string; expanded: boolean }>('.message__expand-button nldd-button');
		const lineHeight = () => parseFloat(getComputedStyle(clip()).lineHeight);

		it('folds after twenty lines, with "Toon meer", which shows the rest and folds it again', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk">${lines(30)}</nldd-message>`);
			await vi.waitFor(() => expect(button()).not.toBeNull());
			expect(Math.round(clip().getBoundingClientRect().height)).toBe(Math.round(20 * lineHeight()));
			expect([button()!.text, button()!.expanded]).toEqual(['Toon meer', false]);
			expect(getComputedStyle(clip()).maskImage).not.toBe('none');
			button()!.click();
			await el.updateComplete;
			expect(clip().getBoundingClientRect().height).toBeGreaterThan(29 * lineHeight());
			expect([button()!.text, button()!.expanded, getComputedStyle(clip()).maskImage]).toEqual(['Toon minder', true, 'none']);
			button()!.click();
			await el.updateComplete;
			expect(Math.round(clip().getBoundingClientRect().height)).toBe(Math.round(20 * lineHeight()));
		});

		it('does not fold a short text, one with no-collapse, or one that comes in', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk">${lines(5)}</nldd-message>`);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect([button(), getComputedStyle(clip()).maskImage]).toEqual([null, 'none']);
			cleanup(el);
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" no-collapse>${lines(30)}</nldd-message>`);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(button()).toBeNull();
			expect(clip().getBoundingClientRect().height).toBeGreaterThan(29 * lineHeight());
			cleanup(el);
			// Read as it grew, it stays whole once it is done.
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Assistent" busy>${lines(30)}</nldd-message>`);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(button()).toBeNull();
			el.busy = false;
			await vi.waitFor(() => expect(button()?.text).toBe('Toon minder'));
			expect(clip().getBoundingClientRect().height).toBeGreaterThan(29 * lineHeight());
		});

		it('shows the rest when the focus goes to a link in it, and not for its own buttons', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk">${lines(30, '<p><a href="#">Onderaan</a></p>')}</nldd-message>`);
			await vi.waitFor(() => expect(button()?.expanded).toBe(false));
			button()!.shadowRoot!.querySelector('button')!.focus();
			await el.updateComplete;
			expect(button()!.expanded).toBe(false);
			el.querySelector('a')!.focus();
			await el.updateComplete;
			expect(button()!.expanded).toBe(true);
		});

		it('folds a text that gets longer than twenty lines as the view gets narrower', async () => {
			const words = Array.from({ length: 16 }, () => '<p style="margin: 0">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.</p>').join('');
			el = await fixture<NLDDMessage>(`<div style="width: 900px"><nldd-message variant="plain" author="Assistent">${words}</nldd-message></div>`).then((wrapper) => wrapper.querySelector<NLDDMessage>('nldd-message')!);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(button()).toBeNull();
			el.parentElement!.style.width = '200px';
			await vi.waitFor(() => expect(button()).not.toBeNull());
		});

		it('folds a text of twenty lines that gets longer as the view gets narrower', async () => {
			const text = Array.from({ length: 20 }, (_, i) => `Regel ${i} met wat meer tekst erbij`).join('<br>');
			el = await fixture<NLDDMessage>(`<div style="width: 900px"><nldd-message variant="plain" author="Assistent"><p style="margin: 0">${text}</p></nldd-message></div>`).then((wrapper) => wrapper.querySelector<NLDDMessage>('nldd-message')!);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(button()).toBeNull();
			el.parentElement!.style.width = '150px';
			await vi.waitFor(() => expect(button()).not.toBeNull());
		});

		it('folds a text that streams in, line by line, once it is longer than twenty lines', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Assistent">${lines(1)}</nldd-message>`);
			await new Promise((resolve) => setTimeout(resolve, 100));
			for (let i = 1; i < 30; i++) {
				el.insertAdjacentHTML('beforeend', `<p style="margin: 0">Regel ${i}</p>`);
				await new Promise((resolve) => requestAnimationFrame(resolve));
			}
			await vi.waitFor(() => expect(button()).not.toBeNull());
		});

		it('lays out a plain message for a streamed piece only when its height changes', async () => {
			el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Assistent"><p style="margin: 0">Hallo</p></nldd-message>');
			await new Promise((resolve) => setTimeout(resolve, 100));
			const measure = vi.spyOn(el, '_measureMetadata');
			const text = el.querySelector('p')!.firstChild as Text;
			for (const piece of [' en', ' welkom', ' terug']) {
				text.appendData(piece);
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
			}
			expect(measure).not.toHaveBeenCalled();
		});

		it('does not open for the focus in a source or a quote, which are not cut off', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk">${lines(40)}<a slot="footer" href="#bron">Bron</a></nldd-message>`);
			await vi.waitFor(() => expect(button()).not.toBeNull());
			el.querySelector<HTMLElement>('[slot="footer"]')!.focus();
			await el.updateComplete;
			expect(el._expanded).toBe(false);
		});

		it('keeps "Toon minder" where it was in the view as the text folds', async () => {
			el = await fixture<NLDDMessage>(`<div style="height: 300px; overflow: auto"><nldd-message variant="plain" author="Anouk">${lines(40)}</nldd-message><div style="height: 1000px"></div></div>`).then((wrapper) => wrapper.querySelector<NLDDMessage>('nldd-message')!);
			await vi.waitFor(() => expect(button()).not.toBeNull());
			button()!.click();
			await el.updateComplete;
			const box = el.parentElement!;
			// The button in the middle of the view, with room under it to scroll.
			box.scrollTop += button()!.getBoundingClientRect().top - box.getBoundingClientRect().top - 150;
			const before = Math.round(button()!.getBoundingClientRect().top);
			button()!.click();
			await el.updateComplete;
			await new Promise((resolve) => requestAnimationFrame(resolve));
			expect(Math.round(button()!.getBoundingClientRect().top)).toBe(before);
		});

		it('puts the time of a long bubble on a line of its own, under the button, folded or not', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" datetime="2026-12-10T14:32">${lines(30)}</nldd-message>`);
			await vi.waitFor(() => expect(button()).not.toBeNull());
			const under = () => {
				const time = el.shadowRoot!.querySelector('.message__bubble-metadata')!.getBoundingClientRect();
				const more = el.shadowRoot!.querySelector('.message__expand-button')!.getBoundingClientRect();
				// On a line of its own, up to its small negative margin.
				return time.top > more.bottom - 4;
			};
			expect(under()).toBe(true);
			button()!.click();
			await el.updateComplete;
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
			expect(under()).toBe(true);
		});
	});

	it('is busy while the answer comes in, with dots until it is done', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy></nldd-message>');
		const article = el.shadowRoot!.querySelector('article')!;
		expect(article.getAttribute('aria-busy')).toBe('true');
		expect(el.shadowRoot!.querySelector('.message__typing-indicator')).not.toBeNull();
		// Under the text, so a pause does not read as the end.
		el.innerHTML = 'Een <span>antwoord</span>';
		await waitForUpdate(el);
		const dots = el.shadowRoot!.querySelector('.message__typing-indicator')!;
		expect(dots.getBoundingClientRect().top).toBeGreaterThanOrEqual(el.querySelector('span')!.getBoundingClientRect().bottom - 1);
		el.busy = false;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('.message__typing-indicator')).toBeNull();
		expect(article.hasAttribute('aria-busy')).toBe(false);
	});

	it('pulses its dots only for someone who did not ask for less motion', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy></nldd-message>');
		const dot = el.shadowRoot!.querySelector('.message__typing-indicator-dot')!;
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		expect(getComputedStyle(dot).animationName).toBe(still ? 'none' : 'message-typing-indicator');
		// Asked for, there is no animation to take away: it only comes without.
		const rules = el.shadowRoot!.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules]);
		const own = rules.filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.selectorText === '.message__typing-indicator-dot');
		expect(own.map((rule) => rule.style.animationName)).toEqual(['']);
		const motion = rules.filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText.includes('prefers-reduced-motion') && [...rule.cssRules].some((inner) => inner instanceof CSSStyleRule && inner.selectorText === '.message__typing-indicator-dot'));
		expect(motion.map((rule) => rule.conditionText)).toEqual(['(prefers-reduced-motion: no-preference)']);
	});

	it('hides its actions while busy', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy actions="reply">Een</nldd-message>');
		const actions = el.shadowRoot!.querySelector<HTMLElement>('.message__actions')!;
		expect(getComputedStyle(actions).display).toBe('none');
		el.busy = false;
		await el.updateComplete;
		expect(getComputedStyle(actions).display).toBe('flex');
	});

	it('keeps its avatar, its focus and its highlight under a bar of the page that stands over it', async () => {
		const page = await fixture<HTMLElement>(`
			<div>
				<div style="position: relative; z-index: 1; height: 40px; background: white">Balk</div>
				<nldd-message author="Anouk" style="margin-block-start: -40px"><span slot="avatar">A</span><button>Bericht</button></nldd-message>
				<div style="position: relative; z-index: 1; height: 16px; background: white">Balk</div>
				<nldd-message variant="plain" author="Bram" style="margin-block-start: -16px">Bericht</nldd-message>
			</div>
		`);
		try {
			const [message, plain] = page.querySelectorAll('nldd-message');
			await message.updateComplete;
			await plain.updateComplete;
			const onTop = (element: Element) => {
				const box = element.getBoundingClientRect();
				return document.elementFromPoint(box.left + 8, box.top + 2);
			};
			const avatar = message.shadowRoot!.querySelector('.message__avatar')!;
			const bar = page.firstElementChild!;
			expect(onTop(avatar)).toBe(bar);
			message.querySelector('button')!.focus();
			expect(onTop(avatar)).toBe(bar);
			// A plain message with its menu open, or under the pointer, paints its
			// surface higher.
			const second = page.children[2];
			const frame = plain.shadowRoot!.querySelector('.message')!;
			(plain as NLDDMessage)._menuOpen = true;
			await plain.updateComplete;
			expect(frame.classList.contains('is-highlighted')).toBe(true);
			expect(onTop(frame)).toBe(second);
			(plain as NLDDMessage)._menuOpen = false;
			await plain.updateComplete;
			// Where the bar leaves it free.
			const { height } = frame.getBoundingClientRect();
			await userEvent.hover(frame, { position: { x: 8, y: height - 4 } });
			expect(frame.matches(':hover')).toBe(true);
			expect(onTop(frame)).toBe(second);
		} finally {
			cleanup(page);
		}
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

	it('draws its focus ring with the halo of the system, outside a bubble and over the corner of a plain message', async () => {
		for (const variant of ['bubble', 'plain']) {
			el = await fixture<NLDDMessage>(`<nldd-message variant="${variant}" author="Anouk" datetime="2026-12-23T10:00">Hallo</nldd-message>`);
			el._pointed = true;
			await el.updateComplete;
			const article = el.shadowRoot!.querySelector<HTMLElement>('.message')!;
			const ring = getComputedStyle(article, '::after');
			expect(ring.boxShadow).not.toBe('none');
			// A bubble's ring lies around the message, outside the bubble.
			if (variant === 'bubble') expect([ring.top, ring.bottom]).toEqual(['0px', '0px']);
			const corner = el.shadowRoot!.querySelector<HTMLElement>('.message__plain-corner')!;
			if (variant === 'plain') expect(Number(ring.zIndex)).toBeGreaterThan(Number(getComputedStyle(corner).zIndex));
			cleanup(el);
		}
	});

	it('draws the ring of a continued bubble around it too, whatever the offset of the ring', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" style="--semantics-focus-ring-outline-offset: 6px">Hallo</nldd-message>');
		el.continued = true;
		el._pointed = true;
		await el.updateComplete;
		const ring = getComputedStyle(el.shadowRoot!.querySelector<HTMLElement>('.message')!, '::after');
		expect([ring.top, ring.bottom]).toEqual(['0px', '0px']);
	});

	it('starts an outgoing bubble at its top, as its header shows nothing, and keeps a tag above it', async () => {
		const top = async (markup: string) => {
			el = await fixture<NLDDMessage>(markup);
			const article = el.shadowRoot!.querySelector<HTMLElement>('.message')!.getBoundingClientRect();
			const content = el.shadowRoot!.querySelector<HTMLElement>('.message__content')!.getBoundingClientRect();
			cleanup(el);
			return Math.round(content.top - article.top);
		};
		expect(await top('<nldd-message author="Jij" datetime="2026-12-23T10:00" outgoing>Hallo</nldd-message>')).toBe(0);
		expect(await top('<nldd-message author="Jij" author-role="Behandelaar" outgoing>Hallo</nldd-message>')).toBeGreaterThan(0);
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

	it('puts the actions beside a bubble, on the side away from its own', async () => {
		for (const [attributes, side] of [['', 'right'], ['outgoing', 'left']]) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="reply" ${attributes}>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const content = el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect();
			const action = buttons()[0].getBoundingClientRect();
			expect(action.top + action.height / 2).toBeCloseTo(content.top + content.height / 2, 0);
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
			const measure = async (actions: string) => {
				el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk" actions="${actions}" ${attributes} style="${tokens}">${text}</nldd-message>`);
				await waitForUpdate(el);
				return [el.getBoundingClientRect().height, el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect().width];
			};
			const without = await measure('');
			cleanup(el);
			// They make no message taller, not even one of one line, and its text
			// keeps its width: they stand over it, on a fade of the surface.
			const [height, width] = await measure('reply copy');
			expect(height).toBeCloseTo(without[0], 0);
			expect(width).toBeCloseTo(without[1], 0);
			// As high as the actions, not as the message: over a quote or a next line
			// it would hide what no action stands over.
			const fade = getComputedStyle(el.shadowRoot!.querySelector('.message__plain-corner-surface')!, '::before');
			expect(parseFloat(fade.height)).toBeCloseTo(4 + buttons().at(-1)!.getBoundingClientRect().height, 0);
			expect(fade.boxShadow).not.toBe('none');
			el._reactionsOpen = true;
			await waitForUpdate(el);
			const message = el.shadowRoot!.querySelector('.message')!;
			// Its surface goes over the corner of a neighbor that stays: the list
			// raises it.
			expect(el.matches(':state(highlighted)')).toBe(true);
			const box = message.getBoundingClientRect();
			const surface = getComputedStyle(message, '::before');
			const button = buttons().at(-1)!.getBoundingClientRect();
			// Over the text, they keep their own height.
			expect(button.height).toBeGreaterThanOrEqual(24);
			// At the top with an inset of 4px where that fits, else centered.
			const top = box.top + parseFloat(surface.top);
			const surfaceHeight = box.bottom - parseFloat(surface.bottom) - top;
			expect(button.top - top).toBeCloseTo(Math.min(4, (surfaceHeight - button.height) / 2), 0);
			if (attributes && !text.includes('<br>')) expect(button.top - top).toBeLessThan(4);
			expect(box.right - parseFloat(surface.right) - button.right).toBeCloseTo(4, 0);
			cleanup(el);
		}
	});

	it('leaves less room beside a bubble with two actions than with one, and is no wider than a line reads well', async () => {
		const text = 'Tekst '.repeat(80);
		for (const [width, actions, expected] of [[400, 'copy', 352], [400, 'react copy', 320], [400, 'react reply copy', 320], [400, 'reply copy', 320], [1000, 'copy', 640], [1000, 'react copy', 640]] as const) {
			const pane = await fixture<HTMLElement>(`<div style="width: ${width}px"><nldd-message outgoing actions="${actions}">${text}</nldd-message></div>`);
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
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="reply" ${attributes}>${text}</nldd-message>`);
				await waitForUpdate(el);
				const content = el.shadowRoot!.querySelector('.message__content')!;
				const style = getComputedStyle(content);
				const line = content.getBoundingClientRect().top + parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2;
				const action = buttons()[0].getBoundingClientRect();
				expect(Math.abs(action.top + action.height / 2 - line)).toBeLessThan(0.1);
				cleanup(el);
			}
		}
		unloadTokens();
	});

	it('lights up a plain message while its popup is open, and no other', async () => {
		for (const [attributes, open, expected] of [
			['variant="plain"', true, 'block'],
			['variant="plain"', false, 'none'],
			['variant="plain" actions=""', true, 'none'],
			['', true, 'none'],
		] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes}>Hallo</nldd-message>`);
			el._reactionsOpen = open;
			await waitForUpdate(el);
			const { content, display } = getComputedStyle(el.shadowRoot!.querySelector('.message')!, '::before');
			expect(content === 'none' ? 'none' : display).toBe(expected);
			cleanup(el);
		}
	});

	it('makes the avatar 32px on a narrow pane and a wide one alike', async () => {
		for (const [width, size] of [[400, 32], [800, 32]]) {
			const pane = await fixture<HTMLElement>(`<div style="container: layout-container / inline-size; width: ${width}px; --primitives-space-24: 24px; --primitives-space-32: 32px"><nldd-message author="Anouk"><span slot="avatar">A</span>Hallo</nldd-message></div>`);
			const message = pane.querySelector('nldd-message')!;
			await waitForUpdate(message);
			expect(message.shadowRoot!.querySelector('.message__avatar')!.getBoundingClientRect().width).toBe(size);
			cleanup(pane);
		}
	});

	it('has no room around itself: the list it stands in sets that', async () => {
		for (const variant of ['bubble', 'plain']) {
			el = await fixture<NLDDMessage>(`<nldd-message variant="${variant}" author="Anouk">Hallo</nldd-message>`);
			await waitForUpdate(el);
			const article = el.shadowRoot!.querySelector('article')!;
			expect([getComputedStyle(article).paddingBlockStart, getComputedStyle(el).marginBlockStart], variant).toEqual(['0px', '0px']);
			cleanup(el);
		}
	});

	it('shows the time of a continued plain message over its top corner, before its actions and only with them, and keeps it out of the accessibility tree', async () => {
		for (const actions of [' actions=""', ' actions="copy"']) {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk" datetime="2026-03-05T16:02" continued${actions} style="width: 400px"><span slot="avatar">AV</span>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const article = el.shadowRoot!.querySelector('article')!;
			const corner = el.shadowRoot!.querySelector<HTMLElement>('.message__plain-corner')!;
			const time = corner.querySelector('.message__plain-corner-metadata')!;
			expect(time.getAttribute('aria-hidden')).toBe('true');
			expect(time.textContent!.trim()).toBe(el.shadowRoot!.querySelector('.message__header-time')!.textContent!.trim());
			expect(time.querySelector('time')!.getAttribute('datetime')).toBe('2026-03-05T16:02');
			expect(corner.querySelector('.message__plain-corner-content')!.firstElementChild).toBe(time);
			expect(corner.querySelector('.message__actions') !== null).toBe(actions.includes('copy'));
			// In the corner, not in the column of the avatar.
			expect(Math.round(corner.getBoundingClientRect().right)).toBeGreaterThan(Math.round(el.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect().left) + 200);
			const content = corner.querySelector('.message__plain-corner-content')!;
			// Hidden, it takes no tap: the first one shows it, over the text below.
			expect(getComputedStyle(corner).opacity).toBe('0');
			expect(getComputedStyle(content).pointerEvents).toBe('none');
			article.classList.add('shows-actions');
			expect(getComputedStyle(corner).opacity).toBe('1');
			expect(getComputedStyle(content).pointerEvents).toBe('auto');
			// The fade stops where the surface of the message stops.
			const surface = el.shadowRoot!.querySelector('.message')!.getBoundingClientRect();
			const surfaceStyle = getComputedStyle(el.shadowRoot!.querySelector('.message')!, '::before');
			const box = corner.getBoundingClientRect();
			// The fade fills the corner; the corner does not clip the focus ring
			// of a button that is taller than the surface.
			expect(getComputedStyle(corner).overflow).toBe('visible');
			const clip = getComputedStyle(corner.querySelector('.message__plain-corner-surface')!);
			expect([clip.overflow, clip.inset]).toEqual(['clip', '0px']);
			// Without actions there is no surface: nothing to do with the message.
			if (!actions.includes('copy')) {
				expect(article.classList.contains('has-actions')).toBe(false);
				cleanup(el);
				continue;
			}
			expect(box.top).toBeCloseTo(surface.top + parseFloat(surfaceStyle.top), 0);
			expect(box.bottom).toBeCloseTo(surface.bottom - parseFloat(surfaceStyle.bottom), 0);
			expect(box.right).toBeCloseTo(surface.right - parseFloat(surfaceStyle.right), 0);
			cleanup(el);
		}
		for (const markup of ['<nldd-message variant="plain" author="Anouk" datetime="2026-03-05T16:02">Hallo</nldd-message>', '<nldd-message author="Anouk" datetime="2026-03-05T16:02" continued>Hallo</nldd-message>', '<nldd-message variant="plain" author="Anouk" continued>Hallo</nldd-message>']) {
			el = await fixture<NLDDMessage>(markup);
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__plain-corner-metadata')).toBeNull();
			cleanup(el);
		}
	});

	it('says in the corner of a continued plain message that it was edited, before the time and also without one', async () => {
		for (const [datetime, parts] of [['datetime="2026-03-05T16:02"', 2], ['', 1]] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk" ${datetime} edited continued actions="">Hallo</nldd-message>`);
			await waitForUpdate(el);
			const metadata = el.shadowRoot!.querySelector('.message__plain-corner-metadata')!;
			expect(metadata.children.length).toBe(parts);
			expect(metadata.firstElementChild!.textContent).toBe('Bewerkt');
			el.deleted = true;
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__plain-corner-metadata')?.textContent ?? '').not.toContain('Bewerkt');
			cleanup(el);
		}
	});

	it('gives a continued message the height of its text, not of the hidden avatar', async () => {
		el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Anouk" continued style="--primitives-space-32: 80px"><span slot="avatar">AV</span><div style="height: 20px"></div></nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect().height).toBeLessThan(80);
	});

	it('makes the buttons beside the message transparent, and those in the row neutral-base', async () => {
		for (const [attributes, appearance] of [['', 'neutral-transparent'], ['show-actions', 'neutral-base']] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react copy" ${attributes}>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const buttons = [...el.shadowRoot!.querySelectorAll('.message__actions nldd-icon-button')];
			expect(buttons.length).toBeGreaterThan(0);
			for (const button of buttons) expect(button.getAttribute('appearance')).toBe(appearance);
			cleanup(el);
		}
	});

	it('lays the reactions over the edge of a bubble, and under the text of a plain message', async () => {
		const tokens = '--primitives-space-2: 2px; --primitives-space-4: 4px; --primitives-space-6: 6px; --primitives-space-8: 8px; --primitives-space-12: 12px';
		for (const [attributes, overlap, side, inset] of [['', 4, 'left', 8], ['outgoing', 4, 'right', 8], ['variant="plain"', -4, 'left', 0]] as const) {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "👍", "count": 2}]' ${attributes} style="${tokens}">Hallo</nldd-message>`);
			await waitForUpdate(el);
			const content = el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect();
			// The reaction on the start side, the button to add one on the end side.
			const row = el.shadowRoot!.querySelector('.message__reactions')!;
			const button = (side === 'right' ? row.lastElementChild! : row.firstElementChild!).getBoundingClientRect();
			expect(content.bottom - button.top).toBeCloseTo(overlap, 0);
			expect(Math.abs(button[side] - content[side])).toBeCloseTo(inset, 0);
			cleanup(el);
		}
	});

	it('puts a button in the footer at one distance, whatever the line height around it', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" style="line-height: 3">Hallo<nldd-button slot="footer" size="xs" text="👍 2"></nldd-button></nldd-message>');
		await waitForUpdate(el);
		const footer = el.shadowRoot!.querySelector('.message__footer')!;
		const button = el.querySelector('nldd-button')!.getBoundingClientRect();
		expect(button.top - footer.getBoundingClientRect().top).toBeCloseTo(parseFloat(getComputedStyle(footer).paddingTop), 0);
		expect(button.bottom).toBeCloseTo(footer.getBoundingClientRect().bottom, 0);
	});

	it('keeps the actions in view while the menu is open', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react reply edit">Hallo</nldd-message>');
		await waitForUpdate(el);
		const open = () => el.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions');
		expect(open()).toBe(false);
		await userEvent.hover(el);
		await userEvent.click(buttons().at(-1)!);
		await vi.waitFor(() => expect(open()).toBe(true));
		// Also once the pointer has left, to a corner where no next message comes.
		const corner = document.createElement('div');
		corner.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px';
		document.body.append(corner);
		await userEvent.hover(corner);
		corner.remove();
		expect(open()).toBe(true);
		overflowMenu(el).hidePopover();
		(document.activeElement as HTMLElement | null)?.blur();
		await vi.waitFor(() => expect(open()).toBe(false));
	});

	it('shows the actions on focus from the keyboard, and not after a click leaves the focus on a button', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
		await waitForUpdate(el);
		const message = el.shadowRoot!.querySelector('.message')!;
		const shown = () => getComputedStyle(el.shadowRoot!.querySelector('.message__actions')!).opacity !== '0';
		const corner = document.createElement('div');
		corner.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px';
		document.body.append(corner);
		try {
			await userEvent.hover(el);
			await userEvent.click(buttons()[0]);
			await userEvent.hover(corner);
			el._copy.clear();
			await waitForUpdate(el);
			expect(el.matches(':focus-within')).toBe(true);
			expect(message.classList.contains('has-focus')).toBe(false);
			expect(shown()).toBe(false);
			(document.activeElement as HTMLElement | null)?.blur();
			await userEvent.keyboard('{Tab}');
			buttons()[0].focus();
			await waitForUpdate(el);
			expect(message.classList.contains('has-focus')).toBe(true);
			expect(shown()).toBe(true);
		} finally {
			corner.remove();
		}
	});

	it('shows no time for a datetime that is a date alone', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Anouk" datetime="2026-12-10">Hallo</nldd-message>');
		expect(el.shadowRoot!.querySelector('time')).toBeNull();
		el.datetime = '2026-12-10T14:32';
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('time')).not.toBeNull();
		// As many backends write it, with a space.
		el.datetime = '2026-12-10 14:32';
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('time')).not.toBeNull();
		for (const day of ['2026-12', '2026', ' 2026-12-10 ']) {
			el.datetime = day;
			await el.updateComplete;
			expect(el.shadowRoot!.querySelector('time'), day).toBeNull();
		}
		// Spaces around a time take nothing away.
		el.datetime = ' 2026-12-10T14:32 ';
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-10T14:32');
	});

	it('marks a plain message as a pointer does while the keyboard focus is in it, with the tooltip of its action', async () => {
		const wrapper = await fixture<HTMLElement>('<div><button>Voor</button><nldd-message variant="plain" author="Anouk">Hallo</nldd-message></div>');
		el = wrapper as unknown as NLDDMessage;
		const message = wrapper.querySelector('nldd-message')!;
		await waitForUpdate(message);
		const row = message.shadowRoot!.querySelector('.message')!;
		expect(getComputedStyle(row, '::before').display).toBe('none');
		wrapper.querySelector('button')!.focus();
		await userEvent.keyboard('{Tab}');
		await waitForUpdate(message);
		expect(getComputedStyle(row, '::before').display).toBe('block');
		const tooltip = message.shadowRoot!.querySelector('nldd-tooltip')!;
		await vi.waitFor(() => expect(tooltip.shadowRoot!.querySelector('.tooltip')!.matches(':popover-open')).toBe(true));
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

		it('has nothing to copy until there is text, also when it comes into an element that is there', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="copy"><nldd-rich-text spacing="tight"><p> </p></nldd-rich-text></nldd-message>');
			await waitForUpdate(el);
			expect(button()).toBeNull();
			el.querySelector('p')!.textContent = 'Hallo';
			await vi.waitFor(() => expect(button()).not.toBeNull());
			// A line of the app has its text in an attribute.
			el.replaceChildren(Object.assign(document.createElement('nldd-text'), { text: 'Dit bericht is verwijderd' }));
			await waitForUpdate(el);
			expect(button()).not.toBeNull();
			el.firstElementChild!.removeAttribute('text');
			await vi.waitFor(() => expect(button()).toBeNull());
		});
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
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" datetime="2026-12-10T14:32"><nldd-text text="Kosten 2 * 3 euro"></nldd-text><span slot="footer">Bron</span></nldd-message>');
			await waitForUpdate(el);
			expect(await copy()).toEqual({ 'text/plain': 'Kosten 2 * 3 euro' });
		});

		it('copies the markdown of the app as the text, beside the formatting', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent"><nldd-rich-text><p>Er <strong>m<em>is</em>t</strong></p></nldd-rich-text></nldd-message>');
			el.markdown = 'Er **m<em>is</em>t**';
			await waitForUpdate(el);
			const copied = await copy();
			expect(copied['text/plain']).toBe('Er **m<em>is</em>t**');
			expect(copied['text/html']).toBe('<p>Er <strong>m<em>is</em>t</strong></p>');
		});

		it('copies formatted text as Markdown and with its formatting', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent"><nldd-rich-text><p>Er <strong>mist</strong>:</p><ul><li>een foto</li></ul></nldd-rich-text></nldd-message>');
			await waitForUpdate(el);
			const copied = await copy();
			expect(copied['text/plain']).toBe('Er **mist**:\n\n- een foto');
			expect(copied['text/html']).toBe('<p>Er <strong>mist</strong>:</p><ul><li>een foto</li></ul>');
		});

		it('says it again on a second press, with a no-break space that makes it new', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
			await waitForUpdate(el);
			const status = () => el.shadowRoot!.querySelector('[role="status"]')!.textContent!.replace(/^\s+|[ \n\t]+$/g, '');
			await copy();
			const first = status();
			await copy();
			const second = status();
			await copy();
			expect([first, second, status()]).toEqual(['Gekopieerd', 'Gekopieerd\u00a0', 'Gekopieerd']);
		});

		it('says it again after it went back to rest, as VoiceOver remembers what it said', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk">Hallo</nldd-message>');
			await waitForUpdate(el);
			const status = () => el.shadowRoot!.querySelector('[role="status"]')!.textContent!.replace(/^\s+|[ \n\t]+$/g, '');
			await copy();
			(button() as HTMLElement).blur();
			await vi.waitFor(() => expect(status()).toBe(''));
			await copy();
			expect(status()).toBe('Gekopieerd\u00a0');
		});

		it('keeps saying that it worked while what scrolls keeps it in view, as a list that follows its newest message', async () => {
			el = await fixture<NLDDMessage>('<div data-fixture style="height: 200px; overflow: auto"><nldd-message author="Anouk">Hallo</nldd-message><div style="height: 2000px"></div></div>');
			const box = el as unknown as HTMLElement;
			el = box.querySelector('nldd-message')!;
			await waitForUpdate(el);
			const status = () => el.shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
			const scrollTo = async (top: number) => {
				box.scrollTop = top;
				await new Promise((resolve) => box.addEventListener('scroll', resolve, { once: true }));
				await waitForUpdate(el);
			};
			await copy();
			await scrollTo(4);
			expect(status()).toBe('Gekopieerd');
			await scrollTo(1500);
			expect(status()).toBe('');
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

		it('has no button without copy in actions, while busy, or where the browser does not allow it', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="">Hallo</nldd-message>');
			await waitForUpdate(el);
			expect(button()).toBeNull();
			el.actions = 'copy';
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

	describe('the actions', () => {
		const icons = () => buttons().map((button) => button.getAttribute('icon'));
		const press = (button: Element) => (button.shadowRoot!.querySelector('button') as HTMLElement).click();
		/** Presses "Meer", and gives the menu it opens. */
		const openMenu = (message: Element = el) => {
			press(message.shadowRoot!.querySelector('.message__more-button nldd-icon-button')!);
			return overflowMenu(message);
		};
		/** What the menu holds once its button is pressed; closed again after. */
		function menu(): string[] {
			const opened = openMenu();
			const entries = [...opened.children].map((entry) => entry.localName === 'nldd-menu-divider' ? '—' : `${entry.getAttribute('text')}${entry.hasAttribute('destructive') ? ' (destructive)' : ''}`);
			opened.hidePopover();
			return entries;
		}
		/** Chooses `text` in the menu, as a press on "Meer" and then on the item. */
		const choose = (message: Element, text: string) => {
			const opened = openMenu(message);
			[...opened.children].find((entry) => entry.getAttribute('text') === text)!.dispatchEvent(new CustomEvent('select'));
			opened.hidePopover();
		};
		function actions(): CustomEvent<Record<string, unknown>>[] {
			const fired: CustomEvent<Record<string, unknown>>[] = [];
			el.addEventListener('action', (event) => fired.push(event as CustomEvent<Record<string, unknown>>));
			return fired;
		}

		it('puts the first actions beside a bubble, two in all, with a menu for what is left', async () => {
			for (const [list, expected] of [
				['copy', ['copy']],
				['react', ['add-emoji']],
				['copy react', ['copy', 'add-emoji']],
				['react reply copy', ['add-emoji', 'more']],
				['reply react copy', ['add-emoji', 'more']],
				['reply copy edit', ['reply', 'more']],
				['reply onbekend reply', ['reply']],
				['delete copy react', ['add-emoji', 'more']],
				['reply copy', ['reply', 'copy']],
				['rate reply', ['reply', 'more']],
				['edit delete', ['more']],
				['', []],
			] as const) {
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="${list}">Hallo</nldd-message>`);
				await waitForUpdate(el);
				expect(icons()).toEqual(expected);
				cleanup(el);
			}
		});

		it('has four places in a plain message, and keeps the first ones in view beside the items of the app', async () => {
			const own = '<nldd-menu-item slot="menu" text="Markeer voor later"></nldd-menu-item>';
			for (const [list, items, expected] of [
				['react reply', '', ['add-emoji', 'reply']],
				['react reply copy', '', ['add-emoji', 'reply', 'copy']],
				['react reply copy', own, ['add-emoji', 'reply', 'copy', 'more']],
				['react reply copy retry', '', ['add-emoji', 'reply', 'copy', 'refresh']],
				['reply copy retry react', own, ['reply', 'copy', 'add-emoji', 'more']],
				['copy reply react', own, ['copy', 'reply', 'add-emoji', 'more']],
				['copy reply', own, ['copy', 'reply', 'more']],
				['reply edit', '', ['reply', 'more']],
			] as const) {
				el = await fixture<NLDDMessage>(`<nldd-message variant="plain" author="Anouk" actions="${list}">${items}Hallo</nldd-message>`);
				await waitForUpdate(el);
				expect(icons(), list).toEqual(expected);
				cleanup(el);
			}
		});

		it('follows the order of actions in the row too, where a long list pushes the last ones but react into the menu', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent" actions="retry copy reply rate react" show-actions>Antwoord</nldd-message>');
			await waitForUpdate(el);
			expect(icons()).toEqual(['refresh', 'copy', 'reply', 'add-emoji', 'more']);
			expect(menu()).toEqual(['Goed antwoord', 'Slecht antwoord']);
		});

		it('lines the row up with a bubble that runs under the avatar', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="copy reply" show-actions><span slot="avatar">AV</span>Hallo</nldd-message>');
			await waitForUpdate(el);
			const bubble = el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect();
			expect(buttons()[0].getBoundingClientRect().left).toBeCloseTo(bubble.left, 0);
		});

		it('puts a row of four under the message with show-actions, a rating as two', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent" actions="copy rate retry read-aloud share" show-actions>Antwoord</nldd-message>');
			await waitForUpdate(el);
			expect(icons()).toEqual(['copy', 'like', 'dislike', 'refresh', 'more']);
			expect(menu()).toEqual(['Lees voor', 'Delen']);
			const row = el.shadowRoot!.querySelector('.message__actions')!.getBoundingClientRect();
			expect(row.top).toBeGreaterThanOrEqual(el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect().bottom - 1);
		});

		it('makes its menu on the first press of "Meer", and opens it then', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react reply copy edit delete">Hallo</nldd-message>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('nldd-menu[id^="nldd-message-menu"]')).toBeNull();
			const opened = openMenu();
			expect(opened.matches(':popover-open')).toBe(true);
			opened.hidePopover();
			await waitForUpdate(el);
			// From then on the button opens it itself.
			openMenu();
			expect(opened.matches(':popover-open')).toBe(true);
			opened.hidePopover();
		});

		it('opens its menu once nldd-menu is there, when "Meer" is pressed while it still loads', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply copy edit">Hallo</nldd-message>');
			await waitForUpdate(el);
			let defined!: () => void;
			const loaded = new Promise<void>((resolve) => (defined = resolve));
			const get = customElements.get.bind(customElements);
			const whenDefined = customElements.whenDefined.bind(customElements);
			vi.spyOn(customElements, 'get').mockImplementation((name) => (name === 'nldd-menu' ? undefined : get(name)));
			vi.spyOn(customElements, 'whenDefined').mockImplementation((name) => (name === 'nldd-menu' ? loaded.then(() => get(name)!) : whenDefined(name)));
			try {
				press(el.shadowRoot!.querySelector('.message__more-button nldd-icon-button')!);
				expect(el.shadowRoot!.querySelector('nldd-menu[id^="nldd-message-menu"]')).toBeNull();
				vi.mocked(customElements.get).mockRestore();
				defined();
				await vi.waitFor(() => expect(overflowMenu(el)?.matches(':popover-open')).toBe(true));
				overflowMenu(el).hidePopover();
			} finally {
				vi.restoreAllMocks();
			}
		});

		it('ends the menu with the items of the app, and delete below everything', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="delete edit copy reply react"><nldd-menu-item slot="menu" text="Markeer voor later"></nldd-menu-item>Hallo</nldd-message>');
			await waitForUpdate(el);
			expect(icons()).toEqual(['add-emoji', 'more']);
			expect(menu()).toEqual(['Bewerken', 'Kopieer', 'Beantwoorden', '—', 'Markeer voor later', '—', 'Verwijderen (destructive)']);
			// Without a rating beside it, the rating goes in the menu as two choices.
			el.actions = 'rate';
			el.rating = 'bad';
			await waitForUpdate(el);
			const opened = openMenu();
			expect([...opened.querySelectorAll('nldd-menu-item[type="checkbox"]')].map((item) => item.hasAttribute('selected'))).toEqual([false, true]);
			opened.hidePopover();
		});

		it('says on the button of the menu that copying from it worked, until the focus leaves or the tooltip goes', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply edit copy">Hallo</nldd-message>');
			await waitForUpdate(el);
			const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
			const more = () => el.shadowRoot!.querySelector('.message__more-button nldd-icon-button')!;
			const copyFromMenu = async () => {
				choose(el, 'Kopieer');
				await vi.waitFor(() => expect(el._copiedFromMenu).toBe(true));
				await waitForUpdate(el);
			};
			try {
				expect([more().getAttribute('icon'), more().getAttribute('accessible-label')]).toEqual(['more', 'Meer acties, bericht van Anouk']);
				await copyFromMenu();
				expect(writeText).toHaveBeenCalledWith('Hallo');
				expect([more().getAttribute('icon'), more().getAttribute('accessible-label')]).toEqual(['check-mark', 'Gekopieerd']);
				more().dispatchEvent(new FocusEvent('focusout'));
				await waitForUpdate(el);
				expect([more().getAttribute('icon'), more().getAttribute('accessible-label')]).toEqual(['more', 'Meer acties, bericht van Anouk']);
				await copyFromMenu();
				more().closest('nldd-tooltip')!.dispatchEvent(new CustomEvent('dismiss'));
				await waitForUpdate(el);
				expect(more().getAttribute('icon')).toBe('more');
			} finally {
				writeText.mockRestore();
			}
		});

		it('names a button with whose message it is, and says less in its tooltip', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply">Hallo</nldd-message>');
			await waitForUpdate(el);
			const [reply] = buttons();
			expect(reply.getAttribute('accessible-label')).toBe('Beantwoorden, bericht van Anouk');
			const tooltip = reply.closest('nldd-tooltip')!;
			expect(tooltip.getAttribute('text')).toBe('Beantwoorden');
			el.outgoing = true;
			await waitForUpdate(el);
			expect(reply.getAttribute('accessible-label')).toBe('Beantwoorden, je bericht');
		});

		it('fires action with its name, and leaves what follows to the app', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply">Hallo</nldd-message>');
			await waitForUpdate(el);
			const fired = actions();
			press(buttons()[0]);
			expect(fired.map((event) => event.detail)).toEqual([{ action: 'reply' }]);
		});

		describe('reading aloud', () => {
			/** The voice of the browser, without sound: one queue, which a cancel empties. */
			let spoken: SpeechSynthesisUtterance[];
			beforeEach(() => {
				spoken = [];
				vi.spyOn(window.speechSynthesis, 'speak').mockImplementation((utterance) => {
					spoken.push(utterance);
				});
				vi.spyOn(window.speechSynthesis, 'cancel').mockImplementation(() => {
					spoken.splice(0).forEach((utterance) => utterance.dispatchEvent(new Event('end')));
				});
			});
			afterEach(() => vi.restoreAllMocks());

			it('reads the text in the language of the message, and stops when chosen again', async () => {
				el = await fixture<NLDDMessage>('<div lang="en"><nldd-message author="Assistant" actions="read-aloud">An <strong>answer</strong>\n  in two parts.</nldd-message></div>');
				const message = el.querySelector('nldd-message') as NLDDMessage;
				await waitForUpdate(message);
				choose(message, 'Lees voor');
				expect(spoken.map(({ text, lang }) => [text, lang])).toEqual([['An answer in two parts.', 'en']]);
				await waitForUpdate(message);
				expect(message.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions')).toBe(true);
				choose(message, 'Stop met voorlezen');
				await waitForUpdate(message);
				expect(spoken).toEqual([]);
				expect(message._speaking).toBe(false);
				const opened = openMenu(message);
				expect(opened.querySelector('nldd-menu-item')!.getAttribute('text')).toBe('Lees voor');
				opened.hidePopover();
			});

			it('stops when there is nothing left to read or no button to stop it', async () => {
				for (const change of [{ deleted: true }, { busy: true }, { unsent: true }, { editing: true }, { actions: 'copy' }]) {
					el = await fixture<NLDDMessage>('<nldd-message actions="read-aloud">Hallo</nldd-message>');
					choose(el, 'Lees voor');
					await waitForUpdate(el);
					expect(spoken.length).toBe(1);
					Object.assign(el, change);
					await waitForUpdate(el);
					expect([el._speaking, spoken.length], JSON.stringify(change)).toEqual([false, 0]);
					cleanup(el);
				}
			});

			it('reads one message at a time', async () => {
				el = await fixture<NLDDMessage>('<div><nldd-message actions="read-aloud">Eerste</nldd-message><nldd-message actions="read-aloud">Tweede</nldd-message></div>');
				const [first, second] = el.querySelectorAll('nldd-message');
				await waitForUpdate(second);
				choose(first, 'Lees voor');
				choose(second, 'Lees voor');
				expect(first._speaking).toBe(false);
				expect(second._speaking).toBe(true);
				expect(spoken.map(({ text }) => text)).toEqual(['Tweede']);
			});

			it('leaves it to the app when it cancels action, and stops when the message goes', async () => {
				el = await fixture<NLDDMessage>('<nldd-message actions="read-aloud">Hallo</nldd-message>');
				await waitForUpdate(el);
				const fired = actions();
				el.addEventListener('action', (event) => event.preventDefault(), { once: true });
				choose(el, 'Lees voor');
				expect(fired.map((event) => event.detail)).toEqual([{ action: 'read-aloud' }]);
				expect(spoken).toEqual([]);
				choose(el, 'Lees voor');
				expect(spoken).toHaveLength(1);
				el.remove();
				expect(spoken).toEqual([]);
			});
		});

		it('keeps the rating, unless the app cancels it', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Assistent" actions="rate" show-actions>Antwoord</nldd-message>');
			await waitForUpdate(el);
			const fired = actions();
			press(buttons()[0]);
			await waitForUpdate(el);
			expect([el.rating, fired.at(-1)!.detail]).toEqual(['good', { action: 'rate', rating: 'good' }]);
			press(buttons()[1]);
			await waitForUpdate(el);
			expect([el.rating, buttons().map((button) => button.hasAttribute('selected'))]).toEqual(['bad', [false, true]]);
			press(buttons()[1]);
			await waitForUpdate(el);
			expect([el.rating, fired.at(-1)!.detail]).toEqual(['', { action: 'rate', rating: '' }]);
			press(buttons()[1]);
			await waitForUpdate(el);
			el.addEventListener('action', (event) => event.preventDefault());
			press(buttons()[1]);
			await waitForUpdate(el);
			expect([el.rating, buttons()[1].hasAttribute('selected')]).toEqual(['bad', true]);
		});

		it('opens its own emoji at the button, and says which one was chosen', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "🎉", "count": 2, "mine": true}, {"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const fired = actions();
			press(buttons()[0]);
			await vi.waitFor(() => expect(el.shadowRoot!.querySelector('nldd-menu[accessible-label="Emoji"]')?.matches(':popover-open')).toBe(true));
			const popover = el.shadowRoot!.querySelector<HTMLElement & { anchorElement: Element | null }>('nldd-menu[accessible-label="Emoji"]')!;
			expect(popover.anchorElement).toBe(buttons()[0]);
			const emoji = [...popover.querySelectorAll('nldd-toggle-button')];
			expect(emoji.filter((button) => button.hasAttribute('selected')).map((button) => button.getAttribute('value'))).toEqual(['🎉']);
			press(emoji[1]);
			await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(false));
			expect(fired.map((event) => event.detail)).toEqual([{ action: 'react' }, { action: 'react', reaction: '❤️', selected: true }]);
			expect(el.reactions).toEqual([{ emoji: '🎉', count: 2, mine: true }, { emoji: '👍', count: 1 }, { emoji: '❤️', count: 1, mine: true }]);
			// Joining in counts one more; taking it back one less.
			for (const [emoji, selected] of [['👍', true], ['🎉', false], ['❤️', false]] as const) {
				el.showReactions();
				await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(true));
				const option = popover.querySelector<HTMLElement & { selected: boolean }>(`[value="${emoji}"]`)!;
				expect(option.selected).toBe(!selected);
				press(option);
				await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(false));
			}
			expect(el.reactions).toEqual([{ emoji: '🎉', count: 1, mine: false }, { emoji: '👍', count: 2, mine: true }]);
			el.addEventListener('action', (event) => event.preventDefault());
			el.showReactions();
			await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(true));
			press(popover.querySelector('[value="😄"]')!);
			await waitForUpdate(el);
			expect(el.reactions).toHaveLength(2);
		});

		it('shows each reaction with its count: a toggle button with react, a button that opens who without', async () => {
			const read = async (reactions: string, attributes = 'actions="react"') => {
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes} reactions='${reactions}'>Hallo</nldd-message>`);
				await waitForUpdate(el);
				const row = el.shadowRoot!.querySelector('.message__reactions');
				const result = row && [row.getAttribute('aria-label'), ...[...row.children].map((shown) => [shown.localName, shown.getAttribute('text'), shown.getAttribute('accessible-label'), shown.hasAttribute('selected')])];
				cleanup(el);
				return result;
			};
			expect(await read('[{"emoji": "🎉", "count": 2, "mine": true}, {"emoji": "👍", "count": 1}]')).toEqual([
				'Reacties',
				['nldd-toggle-button', '🎉 2', 'Feestknaller, 2 reacties', true],
				['nldd-toggle-button', '👍', 'Duim omhoog, 1 reactie', false],
				['div', null, null, false],
			]);
			// An emoji outside the six reads as itself.
			expect(await read('[{"emoji": "🚀", "count": 1}]')).toEqual(['Reacties', ['nldd-toggle-button', '🚀', '🚀, 1 reactie', false], ['div', null, null, false]]);
			// Without `react` it only shows them, with who.
			expect(await read('[{"emoji": "👍", "count": 2, "names": ["Bram"]}]', 'actions="copy"')).toEqual(['Reacties', ['nldd-button', '👍 2', 'Duim omhoog, 2 reacties', false]]);
			for (const nothing of ['[]', 'geen json', '[{"emoji": "👍", "count": 0}]', '[{"count": 2}]']) expect(await read(nothing)).toBeNull();
		});

		it('leaves out a 1 under a bubble, and always has the number in a plain message', async () => {
			const reactions = '[{"emoji": "🎉", "count": 2}, {"emoji": "👍", "count": 1}]';
			for (const [attributes, tag, expected] of [
				['actions="react"', 'nldd-toggle-button', ['🎉 2', '👍']],
				['actions="copy"', 'nldd-button', ['🎉 2', '👍']],
				['actions="react" variant="plain"', 'nldd-toggle-button', ['🎉 2', '👍 1']],
				['actions="copy" variant="plain"', 'nldd-button', ['🎉 2', '👍 1']],
			] as const) {
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" ${attributes} reactions='${reactions}'>Hallo</nldd-message>`);
				await waitForUpdate(el);
				const shown = () => [...el.shadowRoot!.querySelectorAll(`.message__reactions > ${tag}`)].map((reaction) => reaction.getAttribute('text'));
				expect(shown(), attributes).toEqual(expected);
				// The number comes with the second person.
				el.reactions = [{ emoji: '👍', count: 2, mine: true }];
				await waitForUpdate(el);
				expect(shown(), attributes).toEqual(['👍 2']);
				cleanup(el);
			}
		});

		it('opens who gave a reaction from its button without react, and says that reacting is off', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="copy" reactions='[{"emoji": "👍", "count": 2, "mine": true, "names": ["Bram"]}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const fired = actions();
			const button = el.shadowRoot!.querySelector<HTMLElement>('.message__reactions nldd-button')!;
			const popover = button.querySelector<HTMLElement>('nldd-popover')!;
			await vi.waitFor(() => expect(button.shadowRoot!.querySelector('button')!.getAttribute('aria-haspopup')).toBe('dialog'));
			expect(popover.matches(':popover-open')).toBe(false);
			button.shadowRoot!.querySelector('button')!.click();
			await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(true));
			expect(popover.getAttribute('aria-label')).toBe('Duim omhoog, 2 reacties');
			expect([...popover.querySelectorAll('nldd-text')].map((text) => text.getAttribute('text'))).toEqual(['👍 Duim omhoog', 'Reageren met emoji staat uit.', 'Jij en Bram']);
			expect(fired).toHaveLength(0);
			expect(el.reactions).toEqual([{ emoji: '👍', count: 2, mine: true, names: ['Bram'] }]);
		});

		it('has the button to add an emoji in the row, except under your own bubble', async () => {
			for (const [attributes, adds] of [
				['', true],
				['outgoing', false],
				['variant="plain"', true],
				['variant="plain" outgoing', true],
			] as const) {
				el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" ${attributes} reactions='[{"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
				await waitForUpdate(el);
				expect(Boolean(el.shadowRoot!.querySelector('.message__add-reaction-button')), attributes).toBe(adds);
				// Reacting itself stays: beside the message, and with the emoji there.
				expect(el.shadowRoot!.querySelector('.message__react-button nldd-icon-button'), attributes).not.toBeNull();
				expect(el.shadowRoot!.querySelector('.message__reactions nldd-toggle-button'), attributes).not.toBeNull();
				cleanup(el);
			}
		});

		it('gives the focus to the button beside your own bubble when its reaction goes', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Jij" outgoing actions="react" reactions='[{"emoji": "🎉", "count": 1, "mine": true}, {"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const party = el.shadowRoot!.querySelector<HTMLElement>('.message__reactions [value="🎉"]')!;
			await waitForUpdate(party);
			party.focus();
			press(party);
			await waitForUpdate(el);
			expect(party.isConnected).toBe(false);
			await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.message__react-button nldd-icon-button')));
		});

		it('joins in and takes back with the button of a reaction, unless the app says no', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "🎉", "count": 2, "mine": true}, {"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const fired = actions();
			const given = (emoji: string) => el.shadowRoot!.querySelector<HTMLElement>(`.message__reactions [value="${emoji}"]`)!;
			press(given('👍'));
			await waitForUpdate(el);
			press(given('🎉'));
			await waitForUpdate(el);
			expect(fired.map((event) => event.detail)).toEqual([{ action: 'react', reaction: '👍', selected: true }, { action: 'react', reaction: '🎉', selected: false }]);
			expect(el.reactions).toEqual([{ emoji: '🎉', count: 1, mine: false }, { emoji: '👍', count: 2, mine: true }]);
			expect([given('🎉').hasAttribute('selected'), given('👍').hasAttribute('selected')]).toEqual([false, true]);
			el.addEventListener('action', (event) => event.preventDefault());
			press(given('🎉'));
			await waitForUpdate(el);
			expect(el.reactions[0]).toEqual({ emoji: '🎉', count: 1, mine: false });
			expect(given('🎉').hasAttribute('selected')).toBe(false);
		});

		it('shows who gave it on interest, the user first, adding up to the count', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "🎉", "count": 2, "mine": true, "names": ["Bram"]}, {"emoji": "👍", "count": 1}, {"emoji": "❤️", "count": 4, "mine": true}, {"emoji": "👀", "count": 3, "names": ["Bram"]}, {"emoji": "🙏", "count": 2, "mine": true}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const lines = [...el.shadowRoot!.querySelectorAll('.message__reactions nldd-toggle-button')].map((button) => [...button.querySelectorAll('nldd-popover[slot="interest"] nldd-text')].map((text) => text.getAttribute('text')));
			expect(lines).toEqual([
				['🎉 Feestknaller', 'Jij en Bram'],
				['👍 Duim omhoog', '1 persoon'],
				['❤️ Hart', 'Jij en nog 3 personen'],
				['👀 Ogen', 'Bram en nog 2 personen'],
				['🙏 Gevouwen handen', 'Jij en nog 1 persoon'],
			]);
			el.reactions = [{ emoji: '👍', count: 4, mine: true, names: ['Anouk de Vries', 'Bram Jansen'] }];
			el.translations = { 'components.message.you-label': 'You', 'components.message.names-and-label': '{names} and {last}', 'components.message.one-more-person-lowercase-label': '1 more person' };
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message__reactions nldd-popover nldd-text:last-child')!.getAttribute('text')).toBe('You, Anouk de Vries, Bram Jansen and 1 more person');
		});

		it('opens the six emoji from the button at the end of the reactions too', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const fired = actions();
			const add = el.shadowRoot!.querySelector<HTMLElement>('.message__add-reaction-button nldd-icon-button')!;
			expect(add.getAttribute('accessible-label')).toBe('Emoji toevoegen, bericht van Anouk');
			expect(add.getBoundingClientRect().width).toBe(44);
			press(add);
			// Drawn on the first press, without a hover before it.
			await vi.waitFor(() => expect(el.shadowRoot!.querySelector('nldd-menu[accessible-label="Emoji"]')?.matches(':popover-open')).toBe(true));
			const emoji = el.shadowRoot!.querySelector<HTMLElement & { anchorElement: Element | null }>('nldd-menu[accessible-label="Emoji"]')!;
			await waitForUpdate(el);
			expect([emoji.anchorElement, add.hasAttribute('expanded'), buttons()[0].hasAttribute('expanded')]).toEqual([add, true, false]);
			press(emoji.querySelector('[value="❤️"]')!);
			await vi.waitFor(() => expect(emoji.matches(':popover-open')).toBe(false));
			expect(fired.map((event) => event.detail)).toEqual([{ action: 'react' }, { action: 'react', reaction: '❤️', selected: true }]);
			expect(el.reactions.map((reaction) => reaction.emoji)).toEqual(['👍', '❤️']);
		});

		it('gives the focus to the button at the end when its reaction goes, and beside the message when the last one does', async () => {
			el = await fixture<NLDDMessage>(`<nldd-message author="Anouk" actions="react" reactions='[{"emoji": "🎉", "count": 1, "mine": true}, {"emoji": "👍", "count": 1}]'>Hallo</nldd-message>`);
			await waitForUpdate(el);
			const party = el.shadowRoot!.querySelector<HTMLElement>('.message__reactions [value="🎉"]')!;
			await waitForUpdate(party);
			party.focus();
			press(party);
			await waitForUpdate(el);
			expect(party.isConnected).toBe(false);
			await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.message__add-reaction-button nldd-icon-button')));
			const thumbs = el.shadowRoot!.querySelector<HTMLElement>('.message__reactions [value="👍"]')!;
			thumbs.focus();
			el.reactions = [];
			await waitForUpdate(el);
			await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(buttons()[0]));
		});

		describe('when what has the focus goes', () => {
			const more = () => el.shadowRoot!.querySelector<HTMLElement>('.message__more-button nldd-icon-button')!;
			const emojiMenu = () => el.shadowRoot!.querySelector<HTMLElement>('nldd-menu[accessible-label="Emoji"]');

			it('puts the focus on itself when it is deleted with the focus on an emoji, and lights up no more', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react copy">Hallo</nldd-message>');
				await waitForUpdate(el);
				press(buttons()[0]);
				await vi.waitFor(() => expect(emojiMenu()?.matches(':popover-open')).toBe(true));
				const emoji = emojiMenu()!.querySelector<HTMLElement>('nldd-toggle-button')!;
				emoji.focus();
				expect(el.shadowRoot!.activeElement).toBe(emoji);
				await waitForUpdate(el);
				expect(frame().classList.contains('is-highlighted')).toBe(true);
				el.deleted = true;
				await waitForUpdate(el);
				expect(emojiMenu()).toBeNull();
				expect(el.shadowRoot!.activeElement).toBe(frame());
				expect([el._reactionsOpen, frame().classList.contains('is-highlighted'), frame().classList.contains('shows-actions')]).toEqual([false, false, false]);
			});

			it('closes its emoji when react goes from its actions', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react copy">Hallo</nldd-message>');
				await waitForUpdate(el);
				press(buttons()[0]);
				await vi.waitFor(() => expect(emojiMenu()?.matches(':popover-open')).toBe(true));
				const menu = emojiMenu()!;
				el.actions = 'copy';
				await waitForUpdate(el);
				expect([menu.isConnected, menu.matches(':popover-open')]).toEqual([false, false]);
				expect([el._reactionsOpen, frame().classList.contains('is-highlighted')]).toEqual([false, false]);
			});

			it('closes the menu opened by keyboard when it is deleted, and puts the focus on itself', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply delete">Hallo</nldd-message>');
				await waitForUpdate(el);
				const fired = actions();
				more().focus();
				await userEvent.keyboard('{Enter}');
				const menu = overflowMenu(el);
				await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
				await vi.waitFor(() => expect(menu.contains(el.shadowRoot!.activeElement)).toBe(true));
				const entries = [...menu.querySelectorAll<HTMLElement>('nldd-menu-item')];
				el.deleted = true;
				await waitForUpdate(el);
				expect(menu.matches(':popover-open')).toBe(false);
				await vi.waitFor(() => expect(el._menuOpen).toBe(false));
				expect(el.shadowRoot!.activeElement).toBe(frame());
				for (const entry of entries) entry.dispatchEvent(new CustomEvent('select'));
				expect(fired).toEqual([]);
			});

			it('lights up no more when it is moved with its menu open', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="reply delete">Hallo</nldd-message>');
				await waitForUpdate(el);
				more().focus();
				await userEvent.keyboard('{Enter}');
				await vi.waitFor(() => expect(overflowMenu(el).matches(':popover-open')).toBe(true));
				const parent = el.parentElement!;
				el.remove();
				parent.append(el);
				await waitForUpdate(el);
				expect([el._menuOpen, frame().classList.contains('is-highlighted'), frame().classList.contains('shows-actions')]).toEqual([false, false, false]);
				cleanup(el);

				// The emoji: their menu closed without a toggle, so the react
				// button would keep saying open and Enter on it would do nothing.
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react copy">Hallo</nldd-message>');
				await waitForUpdate(el);
				buttons()[0].focus();
				await userEvent.keyboard('{Enter}');
				await vi.waitFor(() => expect(emojiMenu()?.matches(':popover-open')).toBe(true));
				const home = el.parentElement!;
				el.remove();
				home.append(el);
				await waitForUpdate(el);
				expect([emojiMenu()!.matches(':popover-open'), el._reactionsOpen, frame().classList.contains('is-highlighted')]).toEqual([false, false, false]);
				buttons()[0].focus();
				await userEvent.keyboard('{Enter}');
				await vi.waitFor(() => expect(emojiMenu()?.matches(':popover-open')).toBe(true));
			});

			// Chromium's moveBefore() keeps the focus and fires no focusout, yet
			// disconnects and connects the message.
			it.skipIf(!('moveBefore' in Element.prototype))('keeps its actions in view when moveBefore() moves it with the focus inside', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions="react copy">Hallo</nldd-message>');
				await waitForUpdate(el);
				await userEvent.keyboard('{Tab}');
				buttons()[0].focus();
				await waitForUpdate(el);
				expect(frame().classList.contains('has-focus')).toBe(true);
				const parent = el.parentElement! as HTMLElement & { moveBefore(node: Node, child: Node | null): void };
				parent.moveBefore(el, null);
				await waitForUpdate(el);
				expect(el.shadowRoot!.activeElement).toBe(buttons()[0]);
				expect([el._focusIn, frame().classList.contains('has-focus')]).toEqual([true, true]);
			});

			it('offers no items of the app once it is unsent or deleted, and closes the menu on delete', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing actions="reply"><nldd-menu-item slot="menu" text="Markeer voor later"></nldd-menu-item>Hallo</nldd-message>');
				await waitForUpdate(el);
				expect(icons()).toEqual(['reply', 'more']);
				el.unsent = true;
				await waitForUpdate(el);
				expect(buttons()).toEqual([]);
				el.unsent = false;
				await waitForUpdate(el);
				more().focus();
				await userEvent.keyboard('{Enter}');
				const menu = overflowMenu(el);
				await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
				el.deleted = true;
				await waitForUpdate(el);
				expect(buttons()).toEqual([]);
				expect(menu.matches(':popover-open')).toBe(false);
				await vi.waitFor(() => expect(el._menuOpen).toBe(false));
				expect(el.shadowRoot!.activeElement).toBe(frame());
			});

			it('puts the focus on itself when unsent takes away the button that has it', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing actions="copy">Hallo</nldd-message>');
				await waitForUpdate(el);
				buttons()[0].focus();
				expect(el.matches(':focus-within')).toBe(true);
				el.unsent = true;
				await waitForUpdate(el);
				expect(el.shadowRoot!.activeElement).toBe(frame());
			});

			it('puts the focus on itself when busy hides the button of the menu, and closes the menu', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Assistent" actions="reply share" show-actions>Antwoord</nldd-message>');
				await waitForUpdate(el);
				more().focus();
				el.busy = true;
				await waitForUpdate(el);
				expect(more().checkVisibility()).toBe(false);
				expect(el.shadowRoot!.activeElement).toBe(frame());
				el.busy = false;
				await waitForUpdate(el);
				more().focus();
				await userEvent.keyboard('{Enter}');
				const menu = overflowMenu(el);
				await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
				el.busy = true;
				await waitForUpdate(el);
				expect(menu.matches(':popover-open')).toBe(false);
				expect(el.shadowRoot!.activeElement).toBe(frame());
			});
		});

		it('opens a popover of the app instead, at the button that was pressed', async () => {
			const page = await fixture<HTMLElement>('<div><nldd-popover id="reacties" accessible-label="Reacties"><button>Hart</button></nldd-popover><nldd-message author="Anouk" actions="react" reaction-popover="reacties">Hallo</nldd-message><nldd-message author="Bram" actions="react" reaction-popover="reacties">Hoi</nldd-message></div>');
			const [first, second] = page.querySelectorAll<NLDDMessage>('nldd-message');
			el = second;
			await waitForUpdate(second);
			const popover = page.querySelector<HTMLElement & { anchorElement: Element | null }>('#reacties')!;
			const react = (message: NLDDMessage) => message.shadowRoot!.querySelector('.message__react-button nldd-icon-button')!;
			for (const message of [first, second]) {
				press(react(message));
				await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(true));
				expect(popover.anchorElement).toBe(react(message));
				await vi.waitFor(() => expect(message.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions')).toBe(true));
				popover.hidePopover();
				await vi.waitFor(() => expect(message.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions')).toBe(false));
			}
			expect(el.shadowRoot!.querySelector('.message__reactions')).toBeNull();
			cleanup(page);
		});
	});

	it('gives a plain message without an avatar the initials of its author', async () => {
		el = await fixture<NLDDMessage>('<nldd-message variant="plain" author="Jij" outgoing>Hallo</nldd-message>');
		await waitForUpdate(el);
		const avatar = el.shadowRoot!.querySelector('.message__avatar')!;
		expect(getComputedStyle(avatar).display).toBe('block');
		expect(avatar.querySelector('nldd-avatar')!.getAttribute('name')).toBe('Jij');
		el.variant = 'bubble';
		await waitForUpdate(el);
		expect(getComputedStyle(avatar).display).toBe('none');
	});

	describe('a tap on a touch screen', () => {
		const shown = (message = el) => message.shadowRoot!.querySelector('.message')!.classList.contains('shows-actions');
		async function press(target: Element, pointerType = 'touch'): Promise<void> {
			for (const type of ['pointerdown', 'pointerup']) target.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true, composed: true }));
			target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
			await waitForUpdate(el);
		}
		const markup = (attributes = '') => `<nldd-message author="Anouk" actions="reply" ${attributes}><p>Hallo <a href="#x">link</a></p></nldd-message>`;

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
			await press(buttons()[0].shadowRoot!.querySelector('button')!);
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
			el = await fixture<NLDDMessage>('<nldd-message author="Anouk" actions=""><p>Hallo</p></nldd-message>');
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

	it('gives its tiles the other surface than the one they stand on', async () => {
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment>Hoi</nldd-message>');
		const tile = el.querySelector('nldd-attachment')!;
		const cases: [Record<string, unknown>, string][] = [
			[{}, 'base'],
			[{ outgoing: true }, 'base'],
			[{ variant: 'plain' }, 'tinted'],
			[{ _listOnTinted: true }, 'tinted'],
			[{ _listOnTinted: true, outgoing: true }, 'base'],
			[{ _listOnTinted: true, variant: 'plain' }, 'base'],
		];
		for (const [props, expected] of cases) {
			Object.assign(el, { outgoing: false, variant: undefined, _listOnTinted: false }, props);
			await waitForUpdate(el);
			expect(tile.getAttribute('background'), JSON.stringify(props)).toBe(expected);
		}
		const added = document.createElement('nldd-attachment');
		added.slot = 'attachments';
		el.append(added);
		await waitForUpdate(el);
		expect(added.getAttribute('background')).toBe('base');
	});

	it('has nothing to copy while there is no text', async () => {
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment></nldd-message>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__copy-button')).toBeNull();
		el.append('Toch tekst');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__copy-button')).not.toBeNull();
	});

	it('says once what an element draws, the alt of an image, and nothing that is hidden', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Noor"><p>Een</p><p>twee<br>drie</p><p hidden>weg</p><img alt="Een dak" src="data:,"><pre><code>const a = 1;</code></pre></nldd-message>');
		await waitForUpdate(el);
		expect(el._spokenText).toBe('Een twee drie Een dak const a = 1;');
		el.deleted = true;
		expect(el._spokenText).toBe('Dit bericht is verwijderd');
	});

	it('tells a screen reader what the AI tag stands for', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" ai variant="plain">Hallo</nldd-message>');
		await waitForUpdate(el);
		const header = el.shadowRoot!.getElementById('header')!;
		expect(header.querySelector('nldd-tag')!.closest('[aria-hidden="true"]')).not.toBeNull();
		expect(header.querySelector('.message__author-tag-text')!.textContent).toBe('Gemaakt met AI');
	});

	it('leaves the buttons beside a bubble inside a very narrow list', async () => {
		el = await fixture<NLDDMessage>('<div style="width: 240px"><nldd-message author="Noor" datetime="2026-12-10T14:32" actions="copy react reply"><p style="margin: 0">Een wat langere zin die hier over meer regels loopt</p></nldd-message></div>');
		const message = el.querySelector('nldd-message')!;
		await waitForUpdate(message);
		await waitForUpdate(message);
		const buttons = message.shadowRoot!.querySelector('.message__actions')!.getBoundingClientRect();
		expect(buttons.width).toBeGreaterThan(60);
		expect(buttons.right).toBeLessThanOrEqual(message.getBoundingClientRect().right + 0.5);
	});

	it('reads the names of the attachments with the text', async () => {
		el = await fixture('<nldd-message author="Anouk"><nldd-attachment slot="attachments" text="offerte.pdf"></nldd-attachment><nldd-attachment slot="attachments" text="dak.jpg" alt="Een dak"></nldd-attachment>Zie de bijlagen</nldd-message>');
		expect((el as unknown as { _spokenText: string })._spokenText).toBe('offerte.pdf. Een dak. Zie de bijlagen');
	});

	describe('a message that did not arrive', () => {
		const line = () => el.shadowRoot!.querySelector<HTMLElement>('.message__error')!;
		const status = () => el.shadowRoot!.querySelector<HTMLElement>('.message__error-announcer')!;
		const errorButtons = () => [...line().querySelectorAll<HTMLElement & { text: string; accessibleLabel: string }>('nldd-button')];

		it('shows nothing until it is unsent', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing>Die doe ik morgen.</nldd-message>');
			expect(getComputedStyle(line()).display).toBe('none');
			expect(status().textContent!.trim()).toBe('');
		});

		it('says it was not sent, with buttons to try again, edit and delete', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message>');
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			expect(getComputedStyle(line()).display).toBe('flex');
			expect(line().querySelector('.message__error-text')!.textContent!.trim()).toBe('Niet verstuurd');
			expect(errorButtons().map((button) => button.getAttribute('text'))).toEqual(['Probeer opnieuw', 'Bewerken', 'Verwijder']);
			expect(errorButtons().map((button) => button.getAttribute('accessible-label'))).toEqual(['Probeer opnieuw, je bericht', 'Bewerken, je bericht', 'Verwijder, je bericht']);
		});

		it('offers to edit it, whatever its actions say', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent actions="copy">Die doe ik morgen.</nldd-message>');
			expect(errorButtons().map((button) => button.getAttribute('text'))).toEqual(['Probeer opnieuw', 'Bewerken', 'Verwijder']);
			const fired: string[] = [];
			el.addEventListener('action', (event) => fired.push((event as CustomEvent<{ action: string }>).detail.action));
			errorButtons()[1].click();
			expect(fired).toEqual(['edit']);
		});

		it('says why with error-text', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent error-text="Te lang">Die doe ik morgen.</nldd-message>');
			expect(line().querySelector('.message__error-text')!.textContent!.trim()).toBe('Te lang');
		});

		it('lets a screen reader hear the line once, from a status that is always there', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing>Die doe ik morgen.</nldd-message>');
			const region = status();
			expect(region.getAttribute('role')).toBe('status');
			el.unsent = true;
			await waitForUpdate(el);
			expect(status()).toBe(region);
			expect(region.textContent!.trim()).toBe('Niet verstuurd');
			expect(line().querySelector('.message__error-text')!.getAttribute('aria-hidden')).toBe('true');
		});

		it('fires action with retry and with delete', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message>');
			const fired: string[] = [];
			el.addEventListener('action', (event) => fired.push((event as CustomEvent<{ action: string }>).detail.action));
			for (const button of errorButtons()) button.click();
			expect(fired).toEqual(['retry', 'edit', 'delete']);
		});

		it('hides its other actions and its reactions', async () => {
			el = await fixture(`<nldd-message author="Jij" outgoing actions="copy reply" reactions='[{"emoji":"👍","count":1}]'>Die doe ik morgen.</nldd-message>`);
			await vi.waitFor(() => expect(buttons().length).toBeGreaterThan(0));
			expect(el.shadowRoot!.querySelector('.message__reactions')).not.toBeNull();
			el.unsent = true;
			await waitForUpdate(el);
			expect(buttons()).toEqual([]);
			expect(el.shadowRoot!.querySelector('.message__reactions')).toBeNull();
			el.unsent = false;
			await waitForUpdate(el);
			expect(buttons().length).toBeGreaterThan(0);
		});

		it('keeps the focus on the message when the row goes as the app retried it', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message>');
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			errorButtons()[0].focus();
			expect(el.shadowRoot!.activeElement).toBe(errorButtons()[0]);
			el.unsent = false;
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(frame());
		});

		it('moves the focus from a retry that goes as the messenger holds it to "Bewerken"', async () => {
			el = await fixture('<nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message>');
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			errorButtons()[0].focus();
			el._held = true;
			await waitForUpdate(el);
			expect(errorButtons().map((button) => button.dataset.action)).toEqual(['edit', 'delete']);
			expect(el.shadowRoot!.activeElement).toBe(errorButtons()[0]);
		});

		it('keeps the focus on the message when the app moves it on a retry', async () => {
			const wrap = await fixture<HTMLElement>('<div><nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message><nldd-message author="Sam">Goed.</nldd-message></div>');
			el = wrap.querySelector('nldd-message')!;
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			el.addEventListener('action', () => {
				el.removeAttribute('unsent');
				wrap.append(el);
			});
			errorButtons()[0].focus();
			errorButtons()[0].click();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(frame());
			cleanup(wrap);
		});

		it('keeps the focus on the retry when the app moves the message and it stays unsent', async () => {
			const wrap = await fixture<HTMLElement>('<div><nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message><nldd-message author="Sam">Goed.</nldd-message></div>');
			el = wrap.querySelector('nldd-message')!;
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			el.addEventListener('action', () => wrap.append(el));
			errorButtons()[0].focus();
			errorButtons()[0].click();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(errorButtons()[0]);
			cleanup(wrap);
		});

		it('takes the focus itself with focus(), and scrolls into view as any focus() does', async () => {
			const wrap = await fixture<HTMLElement>('<div style="height: 100px; overflow: auto"><div style="height: 600px"></div><nldd-message author="Jij" outgoing>Die doe ik morgen.</nldd-message></div>');
			el = wrap.querySelector('nldd-message')!;
			await waitForUpdate(el);
			el.focus();
			expect(el.shadowRoot!.activeElement).toBe(frame());
			expect(wrap.scrollTop).toBeGreaterThan(0);
			cleanup(wrap);
		});

		it('leaves the focus alone when it was not on what goes', async () => {
			el = await fixture('<div><button>Elders</button><nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message></div>').then((wrap) => wrap.querySelector('nldd-message')!);
			await vi.waitFor(() => expect(customElements.get('nldd-button')).toBeTruthy());
			errorButtons()[1].focus();
			el._held = true;
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(errorButtons()[0]);
			el.parentElement!.querySelector('button')!.focus();
			el.unsent = false;
			await waitForUpdate(el);
			expect(document.activeElement).toBe(el.parentElement!.querySelector('button'));
			cleanup(el.parentElement!);
		});

		it('puts the line on the end side under your own bubble', async () => {
			el = await fixture('<div style="width: 600px"><nldd-message author="Jij" outgoing unsent>Die doe ik morgen.</nldd-message></div>');
			el = el.querySelector('nldd-message')! as NLDDMessage;
			await waitForUpdate(el);
			const row = line().getBoundingClientRect();
			const host = el.getBoundingClientRect();
			expect(Math.round(host.right - row.right)).toBe(0);
		});
	});

	describe('editing', () => {
		const html = (extra = '') => `<nldd-message author="Jij" outgoing actions="copy edit" ${extra}><nldd-rich-text spacing="tight"><p>Die doe ik <strong>morgen</strong>.</p></nldd-rich-text><nldd-text slot="footer" text="Bewerkt"></nldd-text></nldd-message>`;
		const field = () => el.shadowRoot!.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean> }>('nldd-multi-line-text-field')!;
		const textarea = () => field().shadowRoot!.querySelector('textarea')!;
		const shown = (selector: string) => {
			const node = el.shadowRoot!.querySelector(selector);
			return Boolean(node) && getComputedStyle(node!).display !== 'none';
		};
		const open = async () => {
			el.editing = true;
			// The field comes with the parts the message loads when it needs them.
			await customElements.whenDefined('nldd-multi-line-text-field');
			await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(field()));
			await field().updateComplete;
		};

		it('turns into a field with its text, as typed, with the caret at the end', async () => {
			el = await fixture<NLDDMessage>(html());
			await open();
			expect(field().value).toBe('Die doe ik **morgen**.');
			expect(textarea().selectionStart).toBe(textarea().value.length);
			expect(shown('.message__text')).toBe(false);
			expect(shown('.message__footer')).toBe(false);
			expect(el.shadowRoot!.querySelector('.message__actions')).toBeNull();
			const buttons = [...el.shadowRoot!.querySelectorAll('.message__editor-actions nldd-button')].map((button) => button.getAttribute('text'));
			expect(buttons).toEqual(['Bewaar', 'Annuleer']);
		});

		it('leaves what is in other slots out of the field when it loads editing', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing editing><span slot="quote">Eerder bericht</span><nldd-rich-text spacing="tight"><p>Hallo</p></nldd-rich-text><span slot="footer">Bron</span></nldd-message>');
			await customElements.whenDefined('nldd-multi-line-text-field');
			await waitForUpdate(el);
			await field().updateComplete;
			expect(field().value).toBe('Hallo');
		});

		it('takes the focus when editing turns on, not when it loads editing', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing editing><p>Hallo</p></nldd-message>');
			await waitForUpdate(el);
			await customElements.whenDefined('nldd-multi-line-text-field');
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(el.matches(':focus-within')).toBe(false);
			el.editing = false;
			await waitForUpdate(el);
			el.editing = true;
			await vi.waitFor(() => expect(el.matches(':focus-within')).toBe(true));
		});

		it('saves with Enter, fires edit-save with the text and stops editing, focus on the message', async () => {
			el = await fixture<NLDDMessage>(html());
			await open();
			const saved: string[] = [];
			el.addEventListener('edit-save', (event) => saved.push((event as CustomEvent<{ value: string }>).detail.value));
			textarea().value = 'Die doe ik vandaag.';
			textarea().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			textarea().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true }));
			expect(saved).toEqual(['Die doe ik vandaag.']);
			await waitForUpdate(el);
			expect(el.editing).toBe(false);
			expect(el.hasAttribute('editing')).toBe(false);
			expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('.message'));
		});

		it('saves on Cmd/Ctrl+Enter alone with send-key="mod-enter"', async () => {
			el = await fixture<NLDDMessage>(html());
			el.sendKey = 'mod-enter';
			await open();
			const saved: string[] = [];
			el.addEventListener('edit-save', (event) => saved.push((event as CustomEvent<{ value: string }>).detail.value));
			textarea().value = 'Die doe ik vandaag.';
			textarea().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			const enter = (init: KeyboardEventInit = {}) => textarea().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true, ...init }));
			expect(enter()).toBe(true);
			expect([saved, el.editing]).toEqual([[], true]);
			enter({ ctrlKey: true });
			expect(saved).toEqual(['Die doe ik vandaag.']);
		});

		it('stays editing when edit-save is canceled, and saves no empty text', async () => {
			el = await fixture<NLDDMessage>(html());
			await open();
			let fired = 0;
			el.addEventListener('edit-save', (event) => { fired++; event.preventDefault(); });
			textarea().value = 'Anders';
			textarea().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			el.shadowRoot!.querySelector<HTMLElement>('.message__editor-actions nldd-button:first-child')!.click();
			expect([fired, el.editing]).toEqual([1, true]);
			textarea().value = '  ';
			textarea().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			el.shadowRoot!.querySelector<HTMLElement>('.message__editor-actions nldd-button:first-child')!.click();
			expect([fired, el.editing]).toEqual([1, true]);
		});

		it('cancels with Escape on its buttons too, where Enter presses the button', async () => {
			el = await fixture<NLDDMessage>('<nldd-message author="Bram" outgoing editing>Hallo</nldd-message>');
			await waitForUpdate(el);
			const [save] = el.shadowRoot!.querySelectorAll('.message__editor-actions nldd-button');
			const press = (key: string) => {
				const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true });
				save.dispatchEvent(event);
				return event.defaultPrevented;
			};
			expect(press('Enter')).toBe(false);
			expect(el.editing).toBe(true);
			expect(press('Escape')).toBe(true);
			expect(el.editing).toBe(false);
		});

		it('cancels with Escape, and when the text did not change, without closing what is around it', async () => {
			el = await fixture<NLDDMessage>(html());
			await open();
			const events: string[] = [];
			el.addEventListener('edit-save', () => events.push('save'));
			el.addEventListener('edit-cancel', () => events.push('cancel'));
			let outside = 0;
			document.addEventListener('keydown', () => outside++, { once: true });
			textarea().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
			expect([events, el.editing, outside]).toEqual([['cancel'], false, 0]);
			document.removeEventListener('keydown', () => outside++);
			await waitForUpdate(el);
			await open();
			el.shadowRoot!.querySelector<HTMLElement>('.message__editor-actions nldd-button:first-child')!.click();
			expect([events, el.editing]).toEqual([['cancel', 'cancel'], false]);
		});

		describe('in an editor of the app', () => {
			const withEditor = `<nldd-message author="Jij" outgoing actions="copy edit"><nldd-rich-text spacing="tight"><p>Die doe ik <strong>morgen</strong>.</p></nldd-rich-text><nldd-rich-text-editor slot="editor"></nldd-rich-text-editor></nldd-message>`;
			const editor = () => el.querySelector<NLDDRichTextEditor>('nldd-rich-text-editor')!;
			const begin = async () => {
				el.editing = true;
				await customElements.whenDefined('nldd-rich-text-editor');
				await vi.waitFor(() => expect(editor().matches(':focus-within')).toBe(true));
			};

			it('is hidden until editing, then takes the place of the plain field, with the text as markdown', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				expect(editor().checkVisibility()).toBe(false);
				await begin();
				expect(editor().checkVisibility()).toBe(true);
				expect(el.shadowRoot!.querySelector('nldd-multi-line-text-field')).toBeNull();
				expect(editor().value).toBe('Die doe ik **morgen**.');
				expect(editor().enterSends).toBe(true);
				expect(editor().accessibleLabel).toBe('Bericht bewerken');
			});

			it('gives the editor the send-key of the message', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				el.sendKey = 'mod-enter';
				await begin();
				expect(editor()._sendKey).toBe('mod-enter');
			});

			it('starts from the markdown of the app when it gives one', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				el.markdown = 'Die doe ik __morgen__.';
				await begin();
				expect(editor().value).toBe('Die doe ik __morgen__.');
			});

			it('gives the editor a text without markup with its backslashes, and the plain field without', async () => {
				const plain = '<nldd-message author="Jij" outgoing actions="copy edit"><nldd-rich-text spacing="tight"><p>1. Ja *ster*</p></nldd-rich-text>';
				el = await fixture<NLDDMessage>(`${plain}<nldd-rich-text-editor slot="editor"></nldd-rich-text-editor></nldd-message>`);
				await begin();
				expect(editor().value).toBe('1. Ja \\*ster\\*');
				// Unchanged, it is no edit.
				const events: string[] = [];
				el.addEventListener('edit-save', () => events.push('save'));
				el.addEventListener('edit-cancel', () => events.push('cancel'));
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				expect(events).toEqual(['cancel']);
				cleanup(el);
				el = await fixture<NLDDMessage>(`${plain}</nldd-message>`);
				el.editing = true;
				await customElements.whenDefined('nldd-multi-line-text-field');
				await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(field()));
				await field().updateComplete;
				expect(field().value).toBe('1. Ja *ster*');
			});

			it('cancels a send of the markdown of the app unchanged, with what a send would tidy in it, and saves it tidied once changed', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				el.markdown = 'Zie [de notitie]() en\n\n- ';
				await begin();
				const events: string[] = [];
				el.addEventListener('edit-save', (event) => events.push(`save ${(event as CustomEvent<{ value: string }>).detail.value}`));
				el.addEventListener('edit-cancel', () => events.push('cancel'));
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				expect(events).toEqual(['cancel']);
				await waitForUpdate(el);
				await begin();
				editor().value = `Ja. ${editor().value}`;
				await editor().updateComplete;
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				expect(events).toEqual(['cancel', 'save Ja. Zie de notitie en']);
			});

			it('cancels an Enter on the markdown of the app unchanged, with what a send would tidy in it', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				el.markdown = 'Zie [de notitie]() en\n\n- ';
				await begin();
				const events: string[] = [];
				el.addEventListener('edit-save', (event) => events.push(`save ${(event as CustomEvent<{ value: string }>).detail.value}`));
				el.addEventListener('edit-cancel', () => events.push('cancel'));
				await userEvent.keyboard('{Enter}');
				expect(events).toEqual(['cancel']);
			});

			it('cancels a save of a change that tidying takes away, as a space at the end', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				el.markdown = 'Hallo';
				await begin();
				const events: string[] = [];
				el.addEventListener('edit-save', () => events.push('save'));
				el.addEventListener('edit-cancel', () => events.push('cancel'));
				editor().value = 'Hallo ';
				await editor().updateComplete;
				el._saveEdit();
				expect(events).toEqual(['cancel']);
			});

			it('asks the app to delete the message on a save without text, with delete in its actions', async () => {
				el = await fixture<NLDDMessage>(withEditor.replace('actions="copy edit"', 'actions="copy edit delete"'));
				el.markdown = 'Hallo';
				await begin();
				const events: string[] = [];
				el.addEventListener('edit-save', () => events.push('save'));
				el.addEventListener('action', (event) => events.push((event as CustomEvent<{ action: string }>).detail.action));
				editor().value = '- [ ] ';
				await editor().updateComplete;
				el._saveEdit();
				expect(events).toEqual(['delete']);
				expect(el.editing).toBe(true);
				el.actions = 'copy edit';
				await el.updateComplete;
				editor().value = '';
				el._saveEdit();
				expect(events).toEqual(['delete']);
			});

			it('asks to delete an unsent message saved without text, and saves the empty text of one with attachments', async () => {
				el = await fixture<NLDDMessage>(withEditor.replace('outgoing', 'outgoing unsent'));
				el.markdown = 'Hallo';
				await begin();
				const events: string[] = [];
				el.addEventListener('edit-save', (event) => events.push(`save:${(event as CustomEvent<{ value: string }>).detail.value}`));
				el.addEventListener('action', (event) => events.push((event as CustomEvent<{ action: string }>).detail.action));
				editor().value = '';
				el._saveEdit();
				expect(events).toEqual(['delete']);
				const file = document.createElement('nldd-attachment');
				file.setAttribute('slot', 'attachments');
				file.setAttribute('name', 'offerte.pdf');
				el.append(file);
				await vi.waitFor(() => expect(el._hasAttachments).toBe(true));
				editor().value = '';
				el._saveEdit();
				expect(events).toEqual(['delete', 'save:']);
			});

			it('saves on send, which goes no further than the message', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				await begin();
				const saved: string[] = [];
				let sent = 0;
				el.addEventListener('edit-save', (event) => saved.push((event as CustomEvent<{ value: string }>).detail.value));
				el.addEventListener('send', () => sent++);
				editor().value = 'Die doe ik *vandaag*.';
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				expect([saved, sent]).toEqual([['Die doe ik *vandaag*.'], 0]);
				await waitForUpdate(el);
				expect(el.editing).toBe(false);
				expect(editor().checkVisibility()).toBe(false);
			});

			it('puts the focus on the message when the app takes its editor out as it handles save or cancel', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				const editorElement = editor();
				// As a framework does that renders the editor only while editing.
				const takeOut = () => queueMicrotask(() => editorElement.remove());
				el.addEventListener('edit-save', takeOut);
				el.addEventListener('edit-cancel', takeOut);
				await begin();
				editor().value = 'Die doe ik *vandaag*.';
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				await waitForUpdate(el);
				expect([el.editing, editorElement.isConnected]).toEqual([false, false]);
				expect(el.shadowRoot!.activeElement).toBe(frame());
				el.append(editorElement);
				await begin();
				editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
				await waitForUpdate(el);
				expect([el.editing, editorElement.isConnected]).toEqual([false, false]);
				expect(el.shadowRoot!.activeElement).toBe(frame());
			});

			it('puts the focus on the message when the app takes its editor out at once as it handles save or cancel', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				const editorElement = editor();
				const takeOut = () => editorElement.remove();
				el.addEventListener('edit-save', takeOut);
				el.addEventListener('edit-cancel', takeOut);
				await begin();
				editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
				await waitForUpdate(el);
				expect([el.editing, editorElement.isConnected]).toEqual([false, false]);
				expect(el.shadowRoot!.activeElement).toBe(frame());
				el.append(editorElement);
				await begin();
				editor().value = 'Die doe ik *vandaag*.';
				editor().dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: editor().value } }));
				await waitForUpdate(el);
				expect([el.editing, editorElement.isConnected]).toEqual([false, false]);
				expect(el.shadowRoot!.activeElement).toBe(frame());
			});

			it('uses an editor the app puts in after editing turned on, with the text, the toolbar and the focus', async () => {
				const plain = withEditor.replace('<nldd-rich-text-editor slot="editor"></nldd-rich-text-editor>', '');
				el = await fixture<NLDDMessage>(plain);
				el.editing = true;
				await customElements.whenDefined('nldd-multi-line-text-field');
				await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(field()));
				// As a framework does that renders it a task later.
				const late = document.createElement('nldd-rich-text-editor');
				late.slot = 'editor';
				late.innerHTML = '<nldd-toolbar slot="toolbar"></nldd-toolbar>';
				el.append(late);
				await customElements.whenDefined('nldd-rich-text-editor');
				await vi.waitFor(() => expect(late.matches(':focus-within')).toBe(true));
				expect(el.shadowRoot!.querySelector('nldd-multi-line-text-field')).toBeNull();
				expect(late.checkVisibility()).toBe(true);
				expect([late.value, late.enterSends]).toEqual(['Die doe ik **morgen**.', true]);
				expect(late.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
				const saved: string[] = [];
				el.addEventListener('edit-save', (event) => saved.push((event as CustomEvent<{ value: string }>).detail.value));
				late.value = 'Die doe ik *vandaag*.';
				late.dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true, detail: { value: late.value } }));
				expect(saved).toEqual(['Die doe ik *vandaag*.']);
			});

			it('goes back to the plain field with the text so far when the app takes its editor out while editing', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				const editorElement = editor();
				await begin();
				editorElement.value = 'Die doe ik *vandaag*.';
				editorElement.remove();
				await customElements.whenDefined('nldd-multi-line-text-field');
				await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(field()));
				expect(el.editing).toBe(true);
				await field().updateComplete;
				expect(field().value).toBe('Die doe ik *vandaag*.');
				const saved: string[] = [];
				el.addEventListener('edit-save', (event) => saved.push((event as CustomEvent<{ value: string }>).detail.value));
				field().value = 'Die doe ik overmorgen.';
				field().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
				el.shadowRoot!.querySelector<HTMLElement>('.message__editor-actions nldd-button:first-child')!.click();
				expect(saved).toEqual(['Die doe ik overmorgen.']);
			});

			it('leaves the focus where the app put it as it took its editor out', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				const composer = document.createElement('textarea');
				document.body.append(composer);
				const editorElement = editor();
				el.addEventListener('edit-cancel', () => queueMicrotask(() => {
					editorElement.remove();
					composer.focus();
				}));
				await begin();
				editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
				await waitForUpdate(el);
				expect(document.activeElement).toBe(composer);
				composer.remove();
			});

			it('sets the toolbar of the editor to sm, as the composer does, also one put in while editing', async () => {
				el = await fixture<NLDDMessage>(withEditor.replace('</nldd-rich-text-editor>', '<nldd-toolbar slot="toolbar"></nldd-toolbar></nldd-rich-text-editor>'));
				await begin();
				expect(editor().querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
				editor().querySelector('nldd-toolbar')!.remove();
				const later = document.createElement('nldd-toolbar');
				later.slot = 'toolbar';
				editor().append(later);
				await vi.waitFor(() => expect(later.getAttribute('size')).toBe('sm'));
			});

			it('gives the editor a line break as a plain one, without a backslash', async () => {
				el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing actions="copy edit"><nldd-rich-text spacing="tight"><p>Een<br>Twee</p></nldd-rich-text><nldd-rich-text-editor slot="editor"></nldd-rich-text-editor></nldd-message>');
				await begin();
				expect(editor().value).toBe('Een\nTwee');
			});

			it('cancels with Escape, unless the editor took it', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				await begin();
				const taken = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true });
				taken.preventDefault();
				editor().dispatchEvent(taken);
				expect(el.editing).toBe(true);
				editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
				expect(el.editing).toBe(false);
			});

			it('leaves Escape to an input method that composes, which drops a candidate with it', async () => {
				el = await fixture<NLDDMessage>(withEditor);
				await begin();
				editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, composed: true, cancelable: true }));
				expect(el.editing).toBe(true);
			});

			describe('put in by the app just after editing turned on', () => {
				const plain = withEditor.replace('<nldd-rich-text-editor slot="editor"></nldd-rich-text-editor>', '');
				let outside: HTMLButtonElement;
				const late = () => {
					const element = document.createElement('nldd-rich-text-editor');
					element.slot = 'editor';
					return element;
				};

				beforeEach(() => {
					outside = document.createElement('button');
					document.body.append(outside);
					outside.focus();
				});

				afterEach(() => outside.remove());

				it('takes the focus, put in a microtask later', async () => {
					el = await fixture<NLDDMessage>(plain);
					outside.focus();
					const element = late();
					el.editing = true;
					await Promise.resolve();
					el.append(element);
					await vi.waitFor(() => expect(element.matches(':focus-within')).toBe(true));
				});

				it('takes the focus, put in after the update', async () => {
					el = await fixture<NLDDMessage>(plain);
					outside.focus();
					const element = late();
					el.editing = true;
					await el.updateComplete;
					el.append(element);
					await vi.waitFor(() => expect(element.matches(':focus-within')).toBe(true));
				});
			});

			it('takes no focus from the page when it loads editing and the editor comes later', async () => {
				(deepActiveElement() as HTMLElement | null)?.blur();
				el = await fixture<NLDDMessage>(withEditor.replace('<nldd-message', '<nldd-message editing').replace('<nldd-rich-text-editor slot="editor"></nldd-rich-text-editor>', ''));
				await waitForUpdate(el);
				expect(deepActiveElement()).toBe(document.body);
				const element = document.createElement('nldd-rich-text-editor');
				element.slot = 'editor';
				el.append(element);
				await customElements.whenDefined('nldd-rich-text-editor');
				await waitForUpdate(el);
				await element.updateComplete;
				await new Promise((resolve) => setTimeout(resolve, 50));
				expect(element.checkVisibility()).toBe(true);
				expect(deepActiveElement()).toBe(document.body);
			});
		});

		it('gives up the surface of a bubble, and the line of unsent', async () => {
			el = await fixture<NLDDMessage>(html('unsent'));
			await open();
			const content = getComputedStyle(el.shadowRoot!.querySelector('.message__content')!);
			expect(content.backgroundColor).toBe('rgba(0, 0, 0, 0)');
			expect(shown('.message__error')).toBe(false);
			expect(el.shadowRoot!.querySelector('.message__content')!.getBoundingClientRect().width).toBe(el.shadowRoot!.querySelector('.message__main')!.getBoundingClientRect().width);
		});
	});

	describe('someone who is typing', () => {
		const shown = () => getComputedStyle(el).display !== 'none';
		// The list grows it in and out.
		const typing = async (): Promise<void> => {
			const list = await fixture('<nldd-message-list accessible-label="Gesprek"><nldd-message author="Anouk" busy></nldd-message></nldd-message-list>');
			el = list.querySelector('nldd-message')!;
			await vi.waitFor(() => expect(el.getAnimations().length).toBe(1));
		};

		it('opens as it comes', async () => {
			await typing();
		});

		it('comes and goes at once outside a list', async () => {
			vi.useFakeTimers();
			try {
				el = await fixture('<nldd-message author="Anouk" busy></nldd-message>');
				await vi.advanceTimersByTimeAsync(0);
				expect(el.getAnimations()).toEqual([]);
				el.hidden = true;
				await vi.advanceTimersByTimeAsync(2900);
				expect(shown()).toBe(true);
				await vi.advanceTimersByTimeAsync(200);
			} finally {
				vi.useRealTimers();
			}
			expect(el.getAnimations()).toEqual([]);
			expect(shown()).toBe(false);
		});

		it('does not open again when it is moved', async () => {
			await typing();
			el.getAnimations().forEach((animation) => animation.finish());
			const parent = el.parentElement!;
			el.remove();
			parent.append(el);
			await el.updateComplete;
			await new Promise((resolve) => requestAnimationFrame(resolve));
			expect(el.getAnimations()).toEqual([]);
		});

		it('stays three seconds after it gets hidden, then closes', async () => {
			vi.useFakeTimers();
			try {
				await typing();
				el.getAnimations().forEach((animation) => animation.finish());
				el.hidden = true;
				// The message hears it in a microtask, before anything is drawn.
				await vi.advanceTimersByTimeAsync(0);
				expect(shown()).toBe(true);
				await vi.advanceTimersByTimeAsync(2900);
				expect(shown()).toBe(true);
				await vi.advanceTimersByTimeAsync(200);
			} finally {
				vi.useRealTimers();
			}
			const [closing] = el.getAnimations();
			closing.finish();
			await vi.waitFor(() => expect(shown()).toBe(false));
		});

		it('stays as it is when typing starts again in that time', async () => {
			vi.useFakeTimers();
			try {
				await typing();
				el.getAnimations().forEach((animation) => animation.finish());
				el.hidden = true;
				await vi.advanceTimersByTimeAsync(1000);
				el.hidden = false;
				await vi.advanceTimersByTimeAsync(5000);
			} finally {
				vi.useRealTimers();
			}
			expect(shown()).toBe(true);
			expect(el.getAnimations()).toEqual([]);
		});

		it('hides at once when it is not busy', async () => {
			el = await fixture('<nldd-message author="Anouk">Hallo</nldd-message>');
			el.hidden = true;
			expect(shown()).toBe(false);
		});

		it('does not move with reduced motion', async () => {
			const media = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
			try {
				const list = await fixture('<nldd-message-list accessible-label="Gesprek"><nldd-message author="Anouk" busy></nldd-message></nldd-message-list>');
				el = list.querySelector('nldd-message')!;
				await el.updateComplete;
				expect(el.getAnimations()).toEqual([]);
			} finally {
				media.mockRestore();
			}
		});
	});
});

describe('nldd-message – removed', () => {
	it('lets go of what it measures once removed, also after an update then', async () => {
		const watched = new Set<Element>();
		const observe = ResizeObserver.prototype.observe;
		const unobserve = ResizeObserver.prototype.unobserve;
		const spies = [
			vi.spyOn(ResizeObserver.prototype, 'observe').mockImplementation(function (this: ResizeObserver, target: Element, options?: ResizeObserverOptions) { watched.add(target); observe.call(this, target, options); }),
			vi.spyOn(ResizeObserver.prototype, 'unobserve').mockImplementation(function (this: ResizeObserver, target: Element) { watched.delete(target); unobserve.call(this, target); }),
		];
		try {
			const el = await fixture<HTMLElement & { edited: boolean; updateComplete: Promise<unknown> }>('<nldd-message author="Anouk">Hallo</nldd-message>');
			await waitForUpdate(el);
			el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
			await el.updateComplete;
			el.remove();
			el.edited = true;
			await el.updateComplete;
			expect([...watched].filter((target) => el.shadowRoot!.contains(target))).toEqual([]);
			cleanup(el);
		} finally {
			spies.forEach((spy) => spy.mockRestore());
		}
	});
});

describe('nldd-message – plain with a quote', () => {
	beforeAll(() => loadTokens());

	it('gives a quote room under the name, and none when the name is hidden', async () => {
		const wrap = await fixture<HTMLElement>(`<div>
			<nldd-message variant="plain" author="Bram Jansen"><nldd-message-quote slot="quote" author="Anouk de Vries" text="Is de offerte binnen?"></nldd-message-quote>Ik pak hem op.</nldd-message>
			<nldd-message variant="plain" author="Bram Jansen" continued><nldd-message-quote slot="quote" author="Anouk de Vries" text="Is de offerte binnen?"></nldd-message-quote>Ik pak hem op.</nldd-message>
		</div>`);
		const [first, next] = [...wrap.querySelectorAll<HTMLElement>('nldd-message')];
		await waitForUpdate(first);
		await waitForUpdate(next);
		const content = (el: HTMLElement) => getComputedStyle(el.shadowRoot!.querySelector('.message__content')!).marginBlockStart;
		expect([content(first), content(next)]).toEqual(['4px', '0px']);
		cleanup(wrap);
	});
});
