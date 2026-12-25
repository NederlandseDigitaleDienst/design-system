import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import { setTranslations } from '../../../utilities/translations.js';
import './messenger.js';
import '../message/message.js';
import '../message-list/message-list.js';
import '../message-list-marker/message-list-marker.js';
import '../message-composer/message-composer.js';
import '../../layout/page/page.js';
import '../../layout/shell/shell.js';
import '../../layout/window/window.js';
import type { NLDDMessenger } from './messenger.js';
import type { NLDDMessageList } from '../message-list/message-list.js';

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
const message = (text: string, attributes = '') => `<nldd-message author="Anouk" ${attributes}>${text}</nldd-message>`;
const conversation = (count: number) => Array.from({ length: count }, (_, i) => message(`Bericht ${i}`)).join('');
/** An element of the app with a messenger in its shadow root, and the list
 *  passed in through its own slot. */
const defineChat = () => {
	if (customElements.get('zz-chat')) return;
	customElements.define('zz-chat', class extends HTMLElement {
		constructor() {
			super();
			this.attachShadow({ mode: 'open' }).innerHTML = `<nldd-messenger height="${this.getAttribute('height') ?? '300px'}"><slot></slot><nldd-message-composer slot="footer" accessible-label="Bericht"></nldd-message-composer></nldd-messenger>`;
		}
	});
};
const markup = (count: number, attributes = '', composer = true) => `
	<nldd-messenger ${attributes}>
		<nldd-message-list accessible-label="Gesprek">${conversation(count)}</nldd-message-list>
		${composer ? '<nldd-message-composer slot="footer" accessible-label="Bericht"></nldd-message-composer>' : ''}
	</nldd-messenger>
`;

describe('nldd-messenger', () => {
	let root: HTMLElement;
	let unload: () => void;

	beforeEach(() => {
		unload = loadTokens();
	});

	afterEach(() => {
		if (root) cleanup(root);
		unload();
		window.scrollTo(0, 0);
	});

	const messenger = (): NLDDMessenger => (root.matches('nldd-messenger') ? root as NLDDMessenger : root.querySelector('nldd-messenger')!);
	const list = () => messenger().querySelector('nldd-message-list')!;
	const scroller = (): HTMLElement => list().shadowRoot!.querySelector('.message-list__scroller')!;
	const latest = (): HTMLElement => list().shadowRoot!.querySelector('.message-list__go-to-latest-button')!;
	const box = (el: Element) => el.getBoundingClientRect();
	const make = async (html: string) => {
		root = await fixture(html);
		await waitForUpdate(messenger());
		for (let i = 0; i < 4; i++) await frame();
	};

	it('renders without errors', async () => {
		await make('<nldd-messenger></nldd-messenger>');
		expect(root.shadowRoot).not.toBeNull();
	});

	it('lets the list in it scroll, without an attribute a morph could take away, and opens it at the latest message', async () => {
		await make(markup(30));
		expect([list()._scrolls, list().hasAttribute('scrollable')]).toEqual([true, false]);
		expect(scroller().scrollTop).toBeGreaterThan(0);
		const alone = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek">${conversation(3)}</nldd-message-list>`);
		expect(alone._scrolls).toBe(false);
		cleanup(alone);
	});

	it('lets a list scroll that comes in through a slot of an element of the app, and not once it goes', async () => {
		defineChat();
		root = await fixture(`<zz-chat><nldd-message-list accessible-label="Gesprek">${conversation(30)}</nldd-message-list></zz-chat>`);
		const inner = root.querySelector<NLDDMessageList>('nldd-message-list')!;
		for (let i = 0; i < 4; i++) await frame();
		const pane = inner.shadowRoot!.querySelector<HTMLElement>('.message-list__scroller')!;
		const frameBox = root.shadowRoot!.querySelector('nldd-messenger')!.getBoundingClientRect();
		expect(inner._scrolls).toBe(true);
		expect(pane.scrollTop).toBeGreaterThan(0);
		expect(inner.getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBox.bottom);
		const section = document.createElement('section');
		document.body.append(section);
		section.append(inner);
		await frame();
		expect([inner._scrolls, pane.getAttribute('tabindex')]).toEqual([false, null]);
		section.remove();
	});

	it('goes to the latest message asked for before it rendered, through a slot of an element of the app', async () => {
		defineChat();
		const marker = '<nldd-message-list-marker variant="new"></nldd-message-list-marker>';
		const chat = document.createElement('zz-chat');
		chat.innerHTML = `<nldd-message-list accessible-label="Gesprek">${conversation(10)}${marker}${conversation(20)}</nldd-message-list>`;
		const inner = chat.querySelector<NLDDMessageList>('nldd-message-list')!;
		inner.scrollToLatest();
		const pageAt = window.scrollY;
		// In a wrapper, as a fixture is, which cleanup takes away.
		const wrapper = document.createElement('div');
		wrapper.append(chat);
		root = chat;
		document.body.append(wrapper);
		for (let i = 0; i < 6; i++) await frame();
		const pane = inner.shadowRoot!.querySelector<HTMLElement>('.message-list__scroller')!;
		expect(pane.scrollTop).toBeCloseTo(pane.scrollHeight - pane.clientHeight, 0);
		expect(window.scrollY).toBe(pageAt);
	});

	it('lets a list go that leaves it in the task it came in, and finds the one it ends up in', async () => {
		defineChat();
		root = await fixture(`<div><zz-chat><nldd-message-list accessible-label="Gesprek">${conversation(3)}</nldd-message-list></zz-chat>${markup(2)}</div>`);
		for (let i = 0; i < 4; i++) await frame();
		const chat = root.querySelector('zz-chat')!;
		const inChat = chat.shadowRoot!.querySelector<NLDDMessenger>('nldd-messenger')!;
		const plain = root.querySelector<NLDDMessenger>(':scope > nldd-messenger')!;
		const moving = chat.querySelector('nldd-message-list')!;
		// Through the plain messenger and back into the chat.
		plain.append(moving);
		chat.append(moving);
		for (let i = 0; i < 4; i++) await frame();
		expect(moving._messenger).toBe(inChat);
		// Into the plain messenger and out again, to no messenger at all.
		const fresh = document.createElement('nldd-message-list');
		fresh.setAttribute('accessible-label', 'Ander gesprek');
		fresh.innerHTML = conversation(2);
		plain.append(fresh);
		root.append(fresh);
		for (let i = 0; i < 4; i++) await frame();
		expect(fresh._messenger).toBeNull();
		expect(fresh._scrolls).toBe(false);
	});

	it('offers no trying again in a list through a slot of an element of the app while it reconnects', async () => {
		defineChat();
		root = await fixture(`<zz-chat><nldd-message-list accessible-label="Gesprek">${message('Hallo', 'outgoing unsent')}</nldd-message-list></zz-chat>`);
		const chatMessenger = root.shadowRoot!.querySelector<NLDDMessenger>('nldd-messenger')!;
		const unsent = root.querySelector('nldd-message')!;
		const actions: string[] = [];
		unsent.addEventListener('action', (event) => actions.push((event as CustomEvent).detail.action));
		chatMessenger.reconnecting = true;
		await waitForUpdate(chatMessenger);
		await waitForUpdate(unsent);
		expect(unsent.shadowRoot!.querySelector('nldd-button[data-action="retry"]')).toBeNull();
		unsent.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, cancelable: true, detail: { action: 'retry' } }));
		expect(actions).toEqual([]);
		chatMessenger.reconnecting = false;
		await waitForUpdate(chatMessenger);
		await waitForUpdate(unsent);
		expect(unsent.shadowRoot!.querySelector('nldd-button[data-action="retry"]')).not.toBeNull();
	});

	it('draws only an unsent message again as it reconnects, as a long conversation has many that are not', async () => {
		root = await fixture(`<nldd-messenger><nldd-message-list accessible-label="Gesprek">${conversation(20)}${message('Hallo', 'outgoing unsent')}</nldd-message-list></nldd-messenger>`);
		const messenger = root as NLDDMessenger;
		const messages = [...root.querySelectorAll('nldd-message')];
		for (let i = 0; i < 4; i++) await frame();
		// Drawn for the hold: a bare update, as the setter of `_held` asks.
		// The line that shows moves the list, which a message may measure again.
		const drawn = new Set<Element>();
		for (const each of messages) {
			const update = (each as unknown as { update(changed: Map<PropertyKey, unknown>): void }).update.bind(each);
			(each as unknown as { update(changed: Map<PropertyKey, unknown>): void }).update = (changed) => {
				if (!changed.size) drawn.add(each);
				update(changed);
			};
		}
		messenger.reconnecting = true;
		await waitForUpdate(messenger);
		for (let i = 0; i < 2; i++) await frame();
		expect([...drawn]).toEqual([messages.at(-1)]);
		expect(messages.at(-1)!.shadowRoot!.querySelector('nldd-button[data-action="retry"]')).toBeNull();
	});

	it('opens a list at the new messages when it goes into a messenger after it was drawn on its own', async () => {
		const many = (name: string) => Array.from({ length: 12 }, (_, i) => message(`${name} ${i}`)).join('');
		const loose = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek">${many('Oud')}<nldd-message-list-marker variant="new"></nldd-message-list-marker>${many('Nieuw')}</nldd-message-list>`);
		await frame();
		root = await fixture('<nldd-messenger height="300px"><nldd-message-composer slot="footer" accessible-label="Bericht"></nldd-message-composer></nldd-messenger>');
		await waitForUpdate(messenger());
		messenger().prepend(loose);
		for (let i = 0; i < 4; i++) await frame();
		const pane = loose.shadowRoot!.querySelector<HTMLElement>('.message-list__scroller')!;
		const marker = loose.querySelector('nldd-message-list-marker')!;
		expect(Math.abs(marker.getBoundingClientRect().top - pane.getBoundingClientRect().top)).toBeLessThan(24);
		cleanup(loose);
	});

	it('is as high as you ask, up to 80% of the screen', async () => {
		await make(markup(1, 'height="300px"'));
		expect(box(root).height).toBe(300);
		messenger().height = undefined;
		await waitForUpdate(root);
		expect(box(root).height).toBeCloseTo(Math.min(640, window.innerHeight * 0.8), 0);
		messenger().height = '4000px';
		await waitForUpdate(root);
		expect(box(root).height).toBeCloseTo(window.innerHeight * 0.8, 0);
	});

	it('scrolls only the messages, with the field under them in line', async () => {
		await make(markup(40, 'height="300px"'));
		const field = box(root.querySelector('nldd-message-composer')!);
		expect(scroller().scrollHeight).toBeGreaterThan(scroller().clientHeight);
		expect(scroller().scrollTop).toBeCloseTo(scroller().scrollHeight - scroller().clientHeight, 0);
		expect(box(root).bottom - field.bottom).toBe(16);
		expect(field.left - box(root).left).toBe(16);
		expect(box(list().lastElementChild!).left).toBeCloseTo(field.left, 0);
		expect(box(list().lastElementChild!).bottom).toBeLessThanOrEqual(field.top);
		// The scrollbar stands at the edge of the block, not beside the messages.
		expect(box(scroller()).left).toBeCloseTo(box(root).left, 0);
		expect(box(scroller()).right).toBeCloseTo(box(root).right, 0);
	});

	it('leaves the page where it is, with a short conversation and a long one', async () => {
		for (const count of [1, 40]) {
			await make(`<div><div style="height: 400px"></div>${markup(count, 'height="300px"')}<div style="height: 2000px"></div></div>`);
			expect(window.scrollY).toBe(0);
			expect(latest().hidden).toBe(true);
			for (const attributes of ['', 'outgoing']) {
				list().insertAdjacentHTML('beforeend', message('Nieuw', attributes));
				for (let i = 0; i < 3; i++) await frame();
				expect(window.scrollY).toBe(0);
			}
			window.scrollTo(0, 200);
			for (let i = 0; i < 3; i++) await frame();
			expect(window.scrollY).toBe(200);
			expect(latest().hidden).toBe(true);
			cleanup(root);
			window.scrollTo(0, 0);
		}
	});

	it('starts a short conversation at the bottom, and goes on to scroll once it is long', async () => {
		await make(markup(1, 'height="300px"'));
		const gap = () => box(root.querySelector('nldd-message-composer')!).top - box(list().lastElementChild!).bottom;
		expect(gap()).toBeCloseTo(16, 0);
		for (let i = 0; i < 12; i++) {
			list().insertAdjacentHTML('beforeend', message(`Nieuw ${i}`));
			for (let j = 0; j < 2; j++) await frame();
			expect(gap()).toBeCloseTo(16, 0);
		}
		expect(scroller().scrollHeight).toBeGreaterThan(scroller().clientHeight);
	});

	it('is a block with a frame, and fills the page without one straight in an nldd-page', async () => {
		const frame = () => {
			const el = messenger().shadowRoot!.querySelector('.messenger')!;
			return getComputedStyle(el, '::after').content === 'none' ? 'none' : getComputedStyle(el).backgroundColor;
		};
		const page = (inside: string) => `<nldd-page style="height: 500px">${inside}</nldd-page>`;
		for (const [html, fills, framed] of [
			[markup(1), false, true],
			[markup(1, 'appearance="simple"'), false, false],
			[page(markup(1)), true, false],
			[page(markup(1, 'appearance="box-tinted"')), true, true],
			[page(markup(1, 'height="300px"')), false, true],
			[page(`<div style="height: 100%; display: flex; flex-direction: column; flex-grow: 1">${markup(1)}</div>`), false, true],
			[page(`<div style="display: flex; flex-direction: column; flex-grow: 1">${markup(1, 'height="full"')}</div>`), true, false],
		] as const) {
			await make(html);
			expect(messenger().hasAttribute('data-fills'), html).toBe(fills);
			expect(frame() !== 'none', html).toBe(framed);
			if (fills) expect(box(messenger()).height, html).toBeCloseTo(500, 0);
			cleanup(root);
		}
	});

	it('keeps the document from bouncing while it fills its page and is in view, in root scroll mode', async () => {
		const mode = () => getComputedStyle(root).getPropertyValue('--context-scroll-mode').trim();
		const still = () => document.documentElement.style.overscrollBehavior === 'none';
		await make(`<nldd-shell><nldd-page>${markup(1)}</nldd-page></nldd-shell>`);
		await vi.waitFor(() => expect(still()).toBe(true));
		// The mode stays what it is, so nothing changes size.
		for (let i = 0; i < 4; i++) await frame();
		expect([mode(), still()]).toEqual(['root', true]);
		// Out of view, as on the other side of a split view on a phone.
		messenger().hidden = true;
		await vi.waitFor(() => expect(still()).toBe(false));
		messenger().hidden = false;
		await vi.waitFor(() => expect(still()).toBe(true));
		// A block in the page lets the document scroll.
		messenger().setAttribute('height', '300px');
		await vi.waitFor(() => expect(still()).toBe(false));
		messenger().removeAttribute('height');
		await vi.waitFor(() => expect(still()).toBe(true));
		messenger().remove();
		await vi.waitFor(() => expect(still()).toBe(false));
		expect(mode()).toBe('root');
	});

	it('leaves the document behind an overlay as it is', async () => {
		await make(`<nldd-shell><nldd-page><nldd-window height="500px"><nldd-page>${markup(1)}</nldd-page></nldd-window></nldd-page></nldd-shell>`);
		await customElements.whenDefined('nldd-window');
		(root.querySelector('nldd-window') as HTMLElement & { show(): void }).show();
		for (let i = 0; i < 6; i++) await frame();
		expect(messenger().getBoundingClientRect().height).toBeGreaterThan(0);
		expect(document.documentElement.style.overscrollBehavior).toBe('');
	});

	it('follows along when it moves into a page, and out of it', async () => {
		await make(`<div><nldd-page style="height: 500px"></nldd-page>${markup(1)}</div>`);
		const el = messenger();
		root.querySelector('nldd-page')!.append(el);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-fills')).toBe(true);
		root.append(el);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-fills')).toBe(false);
	});

	it('keeps the bubbles visible on a tinted surface', async () => {
		const colors = () => {
			const bubble = list().lastElementChild!.shadowRoot!.querySelector('.message__content')!;
			return [getComputedStyle(bubble).backgroundColor, getComputedStyle(bubble).getPropertyValue('--_message-bubble-background-color')];
		};
		await make(markup(1));
		const [onBase] = colors();
		messenger().appearance = 'box-tinted';
		await waitForUpdate(messenger());
		await frame();
		const surface = getComputedStyle(messenger().shadowRoot!.querySelector('.messenger')!).backgroundColor;
		expect(surface).toBe(onBase);
		expect(colors()[0]).not.toBe(surface);
		cleanup(root);

		await make(`<nldd-page background="tinted" style="height: 500px">${markup(1)}</nldd-page>`);
		expect(colors()[0]).not.toBe(getComputedStyle(root).backgroundColor);
	});

	it('takes the room that is left in a page also while the document scrolls', async () => {
		for (const mode of ['nested', 'root']) {
			for (const count of [1, 60]) {
				await make(`<nldd-page sticky-header style="--context-scroll-mode: ${mode}; height: 500px"><div slot="header" style="height: 48px"></div><div style="height: 30px"></div>${markup(count)}</nldd-page>`);
				const height = mode === 'root' ? window.innerHeight : 500;
				expect(box(messenger()).top - box(root).top, `${mode} ${count}`).toBeCloseTo(78, 0);
				expect(box(messenger()).height, `${mode} ${count}`).toBeCloseTo(height - 78, 0);
				const target = (root as unknown as { scrollTarget: Element }).scrollTarget;
				if (mode === 'nested') expect(target.scrollHeight).toBe(target.clientHeight);
				expect(scroller().scrollTop).toBeCloseTo(scroller().scrollHeight - scroller().clientHeight, 0);
				expect(getComputedStyle(messenger().shadowRoot!.querySelector('.messenger')!).borderRadius).toBe('0px');
				cleanup(root);
			}
		}
	});

	it('keeps the field in view in a small page, also with a long text in it', async () => {
		for (const sticky of ['', 'sticky-header']) {
			await make(`<nldd-page ${sticky} style="height: 340px"><div slot="header" style="height: 48px"></div>${markup(30)}</nldd-page>`);
			const composer = root.querySelector('nldd-message-composer')!;
			expect(box(composer).bottom).toBeLessThanOrEqual(box(root).bottom);
			expect(box(composer).height).toBeGreaterThan(40);
			expect(box(scroller()).height).toBeGreaterThan(40);
			cleanup(root);
		}
		await make(markup(30, 'height="300px"'));
		const composer = root.querySelector('nldd-message-composer')!;
		composer.value = 'Regel\n'.repeat(40);
		for (let i = 0; i < 3; i++) await frame();
		expect(box(composer.shadowRoot!.querySelector('textarea')!).height).toBeCloseTo(300 * 0.4, 0);
	});

	describe('on a low screen', () => {
		const whole = () => messenger().shadowRoot!.querySelector('.messenger__scroller')!;
		const settle = async () => {
			for (let i = 0; i < 4; i++) await frame();
		};
		const open = async (count: number, attributes = 'height="200px"') => {
			await make(markup(count, attributes));
			await settle();
		};

		it('scrolls the messages and the field as one, and opens at the field', async () => {
			await open(30);
			expect(scroller().scrollHeight).toBeLessThanOrEqual(scroller().clientHeight + 1);
			expect(whole().scrollHeight).toBeGreaterThan(whole().clientHeight + 200);
			expect(whole().scrollTop).toBeCloseTo(whole().scrollHeight - whole().clientHeight, 0);
			const composer = root.querySelector('nldd-message-composer')!;
			expect(box(composer).bottom).toBeLessThanOrEqual(box(root).bottom);

			// The field grows past what fits, and its last line stays in reach.
			composer.value = 'Regel\n'.repeat(9);
			await settle();
			const field = composer.shadowRoot!.querySelector('textarea')!;
			expect(field.scrollHeight).toBeLessThanOrEqual(field.clientHeight + 1);
			whole().scrollTop = whole().scrollHeight;
			expect(box(composer).bottom).toBeLessThanOrEqual(box(root).bottom);
		});

		it('opens at the marker for the new messages, with the room the first message has above it', async () => {
			const marker = '<nldd-message-list-marker variant="new"></nldd-message-list-marker>';
			await make(`<nldd-messenger height="200px"><nldd-message-list accessible-label="Gesprek">${conversation(10)}${marker}${conversation(10)}</nldd-message-list><nldd-message-composer slot="footer" accessible-label="Bericht"></nldd-message-composer></nldd-messenger>`);
			await settle();
			expect(whole().scrollHeight).toBeGreaterThan(whole().clientHeight + 200);
			const room = box(list().firstElementChild!).top - box(whole()).top + whole().scrollTop;
			const line = list().querySelector('nldd-message-list-marker')!;
			expect(box(line).top - box(whole()).top).toBeCloseTo(room, 0);
		});

		it('follows a new message, and leaves the reader who scrolled back', async () => {
			await open(30);
			list().insertAdjacentHTML('beforeend', message('Nieuw'));
			await settle();
			expect(whole().scrollTop).toBeCloseTo(whole().scrollHeight - whole().clientHeight, 0);
			whole().scrollTop = 400;
			await settle();
			list().insertAdjacentHTML('beforeend', message('Nog een'));
			await settle();
			expect(whole().scrollTop).toBeCloseTo(400, 0);
		});

		it('follows a new message after it moved in the DOM', async () => {
			await open(30);
			const home = messenger().parentElement!;
			const elsewhere = document.createElement('div');
			home.after(elsewhere);
			elsewhere.append(messenger());
			await settle();
			whole().scrollTop = whole().scrollHeight;
			await settle();
			list().insertAdjacentHTML('beforeend', message('Nieuw'));
			await settle();
			expect(whole().scrollTop).toBeCloseTo(whole().scrollHeight - whole().clientHeight, 0);
			home.append(messenger());
			elsewhere.remove();
		});

		it('keeps the place of the reader when the app moves the messenger that lends its pane', async () => {
			defineChat();
			root = await fixture(`<zz-chat height="200px"><nldd-message-list accessible-label="Gesprek">${conversation(30)}</nldd-message-list></zz-chat>`);
			await settle();
			const chatMessenger = root.shadowRoot!.querySelector<NLDDMessenger>('nldd-messenger')!;
			const pane = () => chatMessenger.shadowRoot!.querySelector('.messenger__scroller')!;
			pane().scrollTop = 400;
			pane().dispatchEvent(new Event('scroll'));
			await settle();
			const top = pane().scrollTop;
			expect(top).toBeGreaterThan(100);
			const wrap = document.createElement('div');
			root.shadowRoot!.append(wrap);
			wrap.append(chatMessenger);
			await settle();
			expect(pane().scrollTop).toBeCloseTo(top, -1);
		});

		it('follows a new message after an element of the app it comes through moved in the DOM', async () => {
			defineChat();
			root = await fixture(`<zz-chat height="200px"><nldd-message-list accessible-label="Gesprek">${conversation(30)}</nldd-message-list></zz-chat>`);
			await settle();
			const chatMessenger = root.shadowRoot!.querySelector<NLDDMessenger>('nldd-messenger')!;
			const pane = () => chatMessenger.shadowRoot!.querySelector('.messenger__scroller')!;
			const inner = root.querySelector('nldd-message-list')!;
			const elsewhere = document.createElement('div');
			root.after(elsewhere);
			elsewhere.append(root);
			await settle();
			pane().scrollTop = pane().scrollHeight;
			await settle();
			inner.insertAdjacentHTML('beforeend', message('Nieuw'));
			await settle();
			expect(pane().scrollTop).toBeCloseTo(pane().scrollHeight - pane().clientHeight, 0);
			elsewhere.remove();
		});

		it('stops going to the latest when the reader takes the pane, as with its scrollbar', async () => {
			await open(30);
			whole().scrollTop = 0;
			whole().dispatchEvent(new Event('scroll'));
			await settle();
			list().scrollToLatest();
			whole().dispatchEvent(new PointerEvent('pointerdown'));
			whole().scrollTop = 100;
			await settle();
			list().lastElementChild!.insertAdjacentHTML('beforeend', '<p style="height: 60px; margin: 0">Langer</p>');
			await settle();
			expect(whole().scrollTop).toBeCloseTo(100, 0);
		});

		it('hides the button to the latest when it grows and the end is in view', async () => {
			await open(8);
			whole().scrollTop = 0;
			whole().dispatchEvent(new Event('scroll'));
			await settle();
			expect(latest().hidden).toBe(false);
			messenger().height = '600px';
			await settle();
			expect(scroller().scrollHeight - scroller().scrollTop - scroller().clientHeight).toBeLessThan(4);
			expect(latest().hidden).toBe(true);
		});

		it('keeps the place of the reader as the height changes, as when a phone turns', async () => {
			await open(60, 'height="400px"');
			expect(whole().scrollHeight).toBeLessThanOrEqual(whole().clientHeight + 1);
			scroller().scrollTop = 600;
			await settle();
			const first = () => [...list().children].findIndex((child) => box(child).bottom > box(root).top + 1);
			const before = first();
			messenger().height = '200px';
			await settle();
			expect(whole().scrollTop).toBeGreaterThan(0);
			expect(first()).toBe(before);
			messenger().height = '400px';
			await settle();
			expect(whole().scrollTop).toBe(0);
			expect(first()).toBe(before);

			// At the latest message it stays there.
			scroller().scrollTop = scroller().scrollHeight;
			await settle();
			messenger().height = '200px';
			await settle();
			expect(whole().scrollTop).toBeCloseTo(whole().scrollHeight - whole().clientHeight, 0);
		});
	});

	it('shows nothing under a conversation you can only read', async () => {
		await make(markup(1, 'height="300px"', false));
		expect(messenger().shadowRoot!.querySelector('nldd-text')).toBeNull();
		expect(messenger().shadowRoot!.querySelector('[role="status"]')!.textContent!.trim()).toBe('');
	});

	it('says it cannot connect after 10 seconds of reconnecting, and counts again from the next time', async () => {
		await make(markup(1, 'height="400px"'));
		const composer = messenger().querySelector('nldd-message-composer')!;
		const line = () => messenger().shadowRoot!.querySelector('.messenger__status nldd-text');
		const heard = () => messenger().shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
		const reconnect = async (ms: number) => {
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
			try {
				messenger().reconnecting = true;
				await messenger().updateComplete;
				await vi.advanceTimersByTimeAsync(ms);
			} finally {
				vi.useRealTimers();
			}
			await waitForUpdate(messenger());
		};
		await reconnect(9_999);
		expect(line()!.getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
		messenger().reconnecting = false;
		await waitForUpdate(messenger());
		// Back and lost again: it counts from 0, not on from the last time.
		await reconnect(9_999);
		expect(line()!.getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
		messenger().reconnecting = false;
		await waitForUpdate(messenger());
		await reconnect(10_000);
		expect([line()!.getAttribute('text'), line()!.getAttribute('color')]).toEqual(['Verbinden lukt niet. Probeer het later opnieuw.', 'secondary']);
		await vi.waitFor(() => expect(heard()).toBe('Verbinden lukt niet. Probeer het later opnieuw.'));
		// The app's own way around it.
		messenger().reconnectingFailedText = 'Verbinden lukt niet. Bel 088 123 4567.';
		await waitForUpdate(messenger());
		expect(line()!.getAttribute('text')).toBe('Verbinden lukt niet. Bel 088 123 4567.');
		await vi.waitFor(() => expect(heard()).toBe('Verbinden lukt niet. Bel 088 123 4567.'));
		// Sent meanwhile: not sent, in red, with the same way around it.
		composer.value = 'Hallo';
		await waitForUpdate(composer);
		composer.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button[icon="send"]')!.click();
		await waitForUpdate(messenger());
		expect([line()!.getAttribute('text'), line()!.getAttribute('color')]).toEqual(['Niet verstuurd. Verbinden lukt niet. Bel 088 123 4567.', 'critical']);
		messenger().reconnecting = false;
		await waitForUpdate(messenger());
		expect(line()!.getAttribute('text')).toBe('Verbinding hersteld');
		await reconnect(0);
		expect(line()!.getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
	});

	it('says for 3 seconds in the color of success that the connection is back, also to a screen reader', async () => {
		await make(markup(1, 'height="400px" reconnecting'));
		const line = () => messenger().shadowRoot!.querySelector('.messenger__status nldd-text');
		const heard = () => messenger().shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			messenger().reconnecting = false;
			await messenger().updateComplete;
			expect([line()!.getAttribute('text'), line()!.getAttribute('color')]).toEqual(['Verbinding hersteld', 'success']);
			await new Promise(requestAnimationFrame);
			await new Promise(requestAnimationFrame);
			expect(heard()).toBe('Verbinding hersteld');
			await vi.advanceTimersByTimeAsync(2_999);
			expect(line()!.getAttribute('text')).toBe('Verbinding hersteld');
			// Lost again meanwhile: the line says that, and not that it is back.
			messenger().reconnecting = true;
			await messenger().updateComplete;
			expect(line()!.getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
			messenger().reconnecting = false;
			await messenger().updateComplete;
			await vi.advanceTimersByTimeAsync(3_000);
			await messenger().updateComplete;
			expect(line()).toBeNull();
		} finally {
			vi.useRealTimers();
		}
	});

	it('says nothing of a connection that is back as it loads, or of one that closes', async () => {
		await make(markup(1, 'height="400px"'));
		expect(messenger().shadowRoot!.querySelector('.messenger__status nldd-text')).toBeNull();
		messenger().reconnecting = true;
		await waitForUpdate(messenger());
		messenger().reconnecting = false;
		messenger().closed = true;
		await waitForUpdate(messenger());
		expect(messenger().shadowRoot!.querySelector('.messenger__status nldd-text')!.getAttribute('text')).toBe('Je kunt niet meer reageren.');
	});

	it('counts the 10 seconds also when reconnecting is set in the task that puts it in the page', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			root = Object.assign(document.createElement('div'), { innerHTML: markup(1, 'height="400px"') });
			root.dataset.fixture = '';
			const created = root.firstElementChild as NLDDMessenger;
			created.remove();
			document.body.append(root);
			// As a framework does: in the page first, then its properties.
			root.append(created);
			created.reconnecting = true;
			await created.updateComplete;
			await vi.advanceTimersByTimeAsync(10_000);
		} finally {
			vi.useRealTimers();
		}
		await waitForUpdate(messenger());
		expect(messenger().shadowRoot!.querySelector('.messenger__status nldd-text')!.getAttribute('text')).toBe('Verbinden lukt niet. Probeer het later opnieuw.');
	});

	describe('says a line only when it changes', () => {
		const region = () => messenger().shadowRoot!.querySelector('[role="status"]')!;
		const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
		const watch = () => {
			const changes: MutationRecord[] = [];
			const observer = new MutationObserver((records) => changes.push(...records));
			observer.observe(region(), { childList: true, characterData: true, subtree: true });
			return { changes, stop: () => observer.disconnect() };
		};

		it('not when it fails to connect while closed', async () => {
			await make(markup(1, 'height="400px" closed closed-text="Dit gesprek is gesloten."'));
			let changes: MutationRecord[];
			let stop: () => void;
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
			try {
				messenger().reconnecting = true;
				await messenger().updateComplete;
				await raf();
				await raf();
				await raf();
				({ changes, stop } = watch());
				await vi.advanceTimersByTimeAsync(10_000);
			} finally {
				vi.useRealTimers();
			}
			await waitForUpdate(messenger());
			for (let i = 0; i < 3; i++) await raf();
			stop();
			expect([messenger()._failed, region().textContent!.trim(), changes.length]).toEqual([true, 'Dit gesprek is gesloten.', 0]);
		});

		it('not when the text for a failed connection is set before it fails', async () => {
			await make(markup(1, 'height="400px" reconnecting'));
			await vi.waitFor(() => expect(region().textContent!.trim()).toBe('Verbinding verbroken. Opnieuw verbinden…'));
			const { changes, stop } = watch();
			messenger().reconnectingFailedText = 'Verbinden lukt niet. Bel 088 123 4567.';
			await waitForUpdate(messenger());
			for (let i = 0; i < 3; i++) await raf();
			stop();
			expect([region().textContent!.trim(), changes.length]).toEqual(['Verbinding verbroken. Opnieuw verbinden…', 0]);
		});

		it('says the line again in a language set at runtime', async () => {
			await make(markup(1, 'height="400px" reconnecting'));
			await vi.waitFor(() => expect(region().textContent!.trim()).toBe('Verbinding verbroken. Opnieuw verbinden…'));
			try {
				setTranslations({ 'components.messenger.reconnecting-text': 'Connection lost. Reconnecting…' });
				await waitForUpdate(messenger());
				for (let i = 0; i < 3; i++) await raf();
				expect(region().textContent!.trim()).toBe('Connection lost. Reconnecting…');
			} finally {
				setTranslations({});
			}
		});
	});

	it('keeps the message in the field while it reconnects, and says why again when you send', async () => {
		await make(markup(1, 'height="400px"'));
		const composer = messenger().querySelector('nldd-message-composer')!;
		const status = () => messenger().shadowRoot!.querySelector('.messenger__status')!;
		const heard = () => messenger().shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
		const sent: string[] = [];
		// As htmx listens: on the composer itself.
		composer.addEventListener('send', (event) => sent.push((event as CustomEvent).detail.value));
		expect(status().textContent!.trim()).toBe('');

		messenger().reconnecting = true;
		await waitForUpdate(messenger());
		expect(status().querySelector('nldd-text')!.getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
		// The line is seen; a hidden live region says it, as the line would twice.
		expect(status().querySelector('nldd-text')!.getAttribute('aria-hidden')).toBe('true');
		await vi.waitFor(() => expect(heard()).toBe('Verbinding verbroken. Opnieuw verbinden…'));
		composer.value = 'Hallo';
		await waitForUpdate(composer);
		composer.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button[icon="send"]')!.click();
		await waitForUpdate(composer);
		expect(sent).toEqual([]);
		expect(composer.value).toBe('Hallo');
		// Held: out of the live region and back in, so it is heard again, now
		// saying it was not sent, and in red.
		await waitForUpdate(messenger());
		expect(heard()).toBe('');
		const line = () => status().querySelector('nldd-text')!;
		expect([line().getAttribute('text'), line().getAttribute('color')]).toEqual(['Niet verstuurd. Opnieuw verbinden…', 'critical']);
		await vi.waitFor(() => expect(heard()).toBe('Niet verstuurd. Opnieuw verbinden…'));
		// Changed text is not sent yet: the line goes back, and is not heard again.
		const textarea = composer.shadowRoot!.querySelector('textarea')!;
		textarea.value = 'Hallo daar';
		textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		await waitForUpdate(messenger());
		expect([line().getAttribute('text'), line().getAttribute('color')]).toEqual(['Verbinding verbroken. Opnieuw verbinden…', 'secondary']);
		expect(heard()).toBe('Niet verstuurd. Opnieuw verbinden…');
		composer.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button[icon="send"]')!.click();
		await waitForUpdate(messenger());
		expect(line().getAttribute('color')).toBe('critical');

		messenger().reconnecting = false;
		await waitForUpdate(messenger());
		expect([line().getAttribute('text'), line().getAttribute('color')]).toEqual(['Verbinding hersteld', 'success']);
		composer.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button[icon="send"]')!.click();
		await waitForUpdate(composer);
		expect(sent).toEqual(['Hallo daar']);
		// Lost again: the line starts gray.
		messenger().reconnecting = true;
		await waitForUpdate(messenger());
		expect(line().getAttribute('color')).toBe('secondary');
	});

	it('holds a message of a composer in the shadow root of the app while it reconnects', async () => {
		await make('<nldd-messenger reconnecting><nldd-message-list></nldd-message-list><div slot="footer"></div></nldd-messenger>');
		const app = root.querySelector('div')!.attachShadow({ mode: 'open' });
		app.innerHTML = '<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>';
		const composer = app.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const sent = vi.fn();
		root.addEventListener('send', sent);
		composer.value = 'Hallo';
		await waitForUpdate(composer);
		composer.focus();
		composer.shadowRoot!.querySelector('textarea')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true }));
		await frame();
		expect(sent).not.toHaveBeenCalled();
		expect(composer.value).toBe('Hallo');
	});

	it('offers no trying again while it reconnects, and holds a click right as it goes', async () => {
		await make(markup(0, 'height="400px"').replace('</nldd-message-list>', `${message('Hallo', 'outgoing unsent')}${message('Wie pakt het op?', 'actions="retry"')}</nldd-message-list>`));
		const [unsent, answer] = messenger().querySelectorAll('nldd-message');
		const heard = () => messenger().shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
		const actions: string[] = [];
		// As an app listens: on the message itself.
		for (const each of [unsent, answer]) each.addEventListener('action', (event) => actions.push((event as CustomEvent).detail.action));
		const act = (el: Element, action: string) => el.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, cancelable: true, detail: { action } }));

		const retry = () => unsent.shadowRoot!.querySelector('nldd-button[data-action="retry"]');
		await waitForUpdate(unsent);
		expect(retry()).not.toBeNull();
		messenger().reconnecting = true;
		await waitForUpdate(messenger());
		await waitForUpdate(unsent);
		// The line above the field says why; it comes back with the connection.
		expect(retry()).toBeNull();
		// A click right as the connection goes.
		act(unsent, 'retry');
		expect(actions).toEqual([]);
		await waitForUpdate(messenger());
		expect(heard()).toBe('');
		await vi.waitFor(() => expect(heard()).toBe('Niet verstuurd. Opnieuw verbinden…'));
		// No connection needed.
		act(unsent, 'edit');
		act(unsent, 'delete');
		expect(actions).toEqual(['edit', 'delete']);
		// Regenerating an answer is no sending: it reaches the app.
		act(answer, 'retry');
		expect(actions).toEqual(['edit', 'delete', 'retry']);
		actions.length = 0;

		messenger().reconnecting = false;
		messenger().closed = true;
		await waitForUpdate(messenger());
		act(unsent, 'retry');
		expect(actions).toEqual([]);
		act(answer, 'retry');
		expect(actions).toEqual(['retry']);
		actions.length = 0;

		// A message that comes in meanwhile knows too.
		messenger().querySelector('nldd-message-list')!.insertAdjacentHTML('beforeend', message('Nieuw', 'outgoing unsent'));
		const fresh = [...messenger().querySelectorAll('nldd-message')].at(-1)!;
		await waitForUpdate(fresh);
		expect(fresh.shadowRoot!.querySelector('nldd-button[data-action="retry"]')).toBeNull();

		messenger().closed = false;
		await waitForUpdate(messenger());
		await waitForUpdate(unsent);
		expect(retry()).not.toBeNull();
		act(unsent, 'retry');
		expect(actions).toEqual(['retry']);
	});

	it('keeps the focus on itself when the window lets go of it, with no message to take it', async () => {
		await make('<nldd-messenger height="400px"></nldd-messenger>');
		(messenger() as unknown as { _focusConversation(): void })._focusConversation();
		const focused = messenger().shadowRoot!.activeElement as HTMLElement;
		expect(focused).not.toBeNull();
		// What the browser sends to it as the window loses the focus.
		focused.dispatchEvent(new FocusEvent('blur'));
		expect(focused.getAttribute('tabindex')).toBe('-1');
	});

	it('has the reason in its live region as it loads closed, without announcing it', async () => {
		await make(markup(1, 'height="400px" closed closed-text="Dit gesprek is gesloten."'));
		expect(messenger().shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('Dit gesprek is gesloten.');
	});

	it('keeps the reason in its live region when it moves right as it closes', async () => {
		await make(markup(1, 'height="400px" closed-text="Dit gesprek is gesloten."'));
		const region = () => messenger().shadowRoot!.querySelector('[role="status"]')!;
		messenger().closed = true;
		await waitForUpdate(messenger());
		expect(region().textContent).toBe('');
		messenger().parentElement!.append(messenger());
		await frame();
		await frame();
		expect(region().textContent).toBe('Dit gesprek is gesloten.');
	});

	it('makes way for the reason when closed, and keeps the text for when it opens again', async () => {
		await make(markup(1, 'height="400px"'));
		messenger().insertAdjacentHTML('beforeend', '<button slot="closed">Hier verdergaan</button>');
		const composer = messenger().querySelector('nldd-message-composer')!;
		const button = messenger().querySelector<HTMLElement>('[slot="closed"]')!;
		const status = () => messenger().shadowRoot!.querySelector('.messenger__status nldd-text');
		composer.value = 'Half af';
		await waitForUpdate(composer);
		expect(box(button).height).toBe(0);
		composer.focus();

		messenger().closedText = 'Je bent in een ander tabblad verdergegaan.';
		messenger().closed = true;
		await waitForUpdate(messenger());
		await frame();
		expect(status()!.getAttribute('text')).toBe('Je bent in een ander tabblad verdergegaan.');
		expect(box(composer).height).toBe(0);
		expect(box(button).height).toBeGreaterThan(0);
		// The field went out of view: focus goes to what takes it up again.
		expect(document.activeElement).toBe(button);

		messenger().closed = false;
		await waitForUpdate(messenger());
		await frame();
		expect(box(composer).height).toBeGreaterThan(0);
		expect(composer.value).toBe('Half af');
		expect(status()).toBeNull();
		// And back to the field, also when the app takes the button away with it.
		expect(document.activeElement).toBe(composer);
		messenger().closed = true;
		await waitForUpdate(messenger());
		expect(document.activeElement).toBe(button);
		button.remove();
		messenger().closed = false;
		await waitForUpdate(messenger());
		expect(document.activeElement).toBe(composer);
	});

	it('hands the focus on into an element the app put around the button or the field', async () => {
		await make(markup(1, 'height="400px"'));
		const composer = messenger().querySelector<HTMLElement>('nldd-message-composer')!;
		const around = document.createElement('div');
		around.slot = 'footer';
		around.innerHTML = '<a href="#regels">Regels</a>';
		composer.removeAttribute('slot');
		around.append(composer);
		messenger().append(around);
		messenger().insertAdjacentHTML('beforeend', '<div slot="closed"><p>Gesloten</p><button>Hier verdergaan</button></div>');
		await waitForUpdate(messenger());
		composer.focus();
		messenger().closed = true;
		await waitForUpdate(messenger());
		expect(document.activeElement).toBe(messenger().querySelector('[slot="closed"] button'));
		messenger().closed = false;
		await waitForUpdate(messenger());
		expect(document.activeElement).toBe(composer);
	});

	it('gives the field the focus after a click on the button in closed that took no focus, as in Safari', async () => {
		await make(markup(1, 'height="400px" closed'));
		messenger().insertAdjacentHTML('beforeend', '<button slot="closed">Hier verdergaan</button>');
		const button = messenger().querySelector<HTMLElement>('[slot="closed"]')!;
		button.addEventListener('click', () => { messenger().closed = false; });
		await waitForUpdate(messenger());
		// A click from a script, as Safari's, puts no focus on the button.
		button.click();
		await waitForUpdate(messenger());
		expect(document.activeElement).toBe(messenger().querySelector('nldd-message-composer'));
	});

	it('gives the field no focus as closed goes later, after a click on the text in closed or a press elsewhere', async () => {
		await make(markup(1, 'height="400px" closed'));
		messenger().insertAdjacentHTML('beforeend', '<div slot="closed"><p>Dit gesprek is gesloten.</p><button>Bekijk</button></div>');
		const closed = messenger().querySelector<HTMLElement>('[slot="closed"]')!;
		await waitForUpdate(messenger());
		const reopen = async () => {
			messenger().closed = false;
			await waitForUpdate(messenger());
			expect(document.activeElement).not.toBe(messenger().querySelector('nldd-message-composer'));
			messenger().closed = true;
			await waitForUpdate(messenger());
		};
		// A click on the text moves no focus, and is no press on a control.
		closed.querySelector('p')!.click();
		await reopen();
		// A button that opens something else, as in Safari, and then a press elsewhere.
		closed.querySelector('button')!.click();
		document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		await reopen();
	});

	it('leaves the focus where it went when it left the messenger before closed goes', async () => {
		await make(markup(1, 'height="400px" closed'));
		messenger().insertAdjacentHTML('beforeend', '<button slot="closed">Hier verdergaan</button>');
		root.insertAdjacentHTML('afterend', '<button id="elders">Elders</button>');
		const outside = root.parentElement!.querySelector<HTMLElement>('#elders')!;
		const button = messenger().querySelector<HTMLElement>('[slot="closed"]')!;
		await waitForUpdate(messenger());
		button.focus();
		outside.focus();
		outside.blur();
		button.remove();
		messenger().closed = false;
		await waitForUpdate(messenger());
		expect(document.activeElement).not.toBe(messenger().querySelector('nldd-message-composer'));
	});

	it('puts the focus on the messages when it closes without a button in closed', async () => {
		await make(markup(1, 'height="400px"'));
		const composer = messenger().querySelector('nldd-message-composer')!;
		composer.focus();
		expect(document.activeElement).toBe(composer);
		messenger().closed = true;
		await waitForUpdate(messenger());
		// The newest message, where Tab comes into the list.
		const newest = [...list().querySelectorAll('nldd-message')].at(-1)!;
		expect(document.activeElement).toBe(newest);
		expect(newest.shadowRoot!.activeElement).toBe(newest.shadowRoot!.querySelector('.message'));
	});

	it('leaves Enter in an editor to the composer while it reconnects: empty, nothing is held', async () => {
		await import('../../inputs/rich-text-editor/rich-text-editor.js');
		await make(markup(1, 'height="400px"').replace('accessible-label="Bericht">', 'accessible-label="Bericht"><nldd-rich-text-editor></nldd-rich-text-editor>'));
		const composer = messenger().querySelector('nldd-message-composer')!;
		const editor = composer.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean> }>('nldd-rich-text-editor')!;
		await editor.updateComplete;
		const line = () => messenger().shadowRoot!.querySelector('.messenger__status nldd-text')!;
		messenger().reconnecting = true;
		await waitForUpdate(messenger());
		const sent: string[] = [];
		composer.addEventListener('send', (event) => sent.push((event as CustomEvent).detail.value));
		// What the editor fires on Enter: a request the composer turns down while empty.
		editor.dispatchEvent(new CustomEvent('send', { detail: { value: editor.value }, bubbles: true, composed: true }));
		await waitForUpdate(messenger());
		expect(line().getAttribute('text')).toBe('Verbinding verbroken. Opnieuw verbinden…');
		editor.value = 'Hallo';
		await editor.updateComplete;
		await waitForUpdate(composer);
		editor.dispatchEvent(new CustomEvent('send', { detail: { value: editor.value }, bubbles: true, composed: true }));
		await waitForUpdate(messenger());
		expect(line().getAttribute('text')).toBe('Niet verstuurd. Opnieuw verbinden…');
		expect(sent).toEqual([]);
		expect(composer.value).toBe('Hallo');
	});

	it('says you can no longer reply when closed without a reason, also without a field', async () => {
		await make(markup(1, 'height="400px" closed', false));
		expect(messenger().shadowRoot!.querySelector('.messenger__status nldd-text')!.getAttribute('text')).toBe('Je kunt niet meer reageren.');
	});
});
