import { describe, it, expect, afterAll, afterEach, beforeAll, onTestFinished, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './message-list.js';
import '../message/message.js';
import '../../inputs/rich-text-editor/rich-text-editor.js';
import '../message-quote/message-quote.js';
import '../message-list-marker/message-list-marker.js';
import { SAID_FOR_MS } from '../../../utilities/live-region.js';
import type { NLDDMessageList } from './message-list.js';
import type { NLDDMessage } from '../message/message.js';

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

function message(author: string, text: string, attrs = ''): string {
	return `<nldd-message author="${author}" ${attrs}><p style="height: 60px; margin: 0">${text}</p></nldd-message>`;
}

describe('nldd-message-list', () => {
	let el: NLDDMessageList;
	let unload: () => void;

	// The icon of the button to copy has no size without them.
	beforeAll(() => { unload = loadTokens(); });
	afterAll(() => unload());

	afterEach(() => {
		if (el) cleanup(el);
		// A test that scrolls the page leaves the next one with it scrolled.
		window.scrollTo(0, 0);
	});

	async function make(children: string, style = 'height: 300px'): Promise<NLDDMessageList> {
		el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek" scrollable style="${style}">${children}</nldd-message-list>`);
		await frame();
		return el;
	}

	const scroller = (): HTMLElement => el.shadowRoot!.querySelector('.message-list__scroller')!;
	const messages = (): NLDDMessage[] => [...el.querySelectorAll('nldd-message')];
	const announcer = (): string => el.shadowRoot!.querySelector('.message-list__announcer')!.textContent!.trim();
	/** The number on the button to the new messages, 0 when it shows none. */
	const newCount = (): number => Number.parseInt(el.shadowRoot!.querySelector('.message-list__go-to-latest-button nldd-button')?.getAttribute('text') ?? '0', 10);
	const atEnd = (): boolean => scroller().scrollHeight - scroller().scrollTop - scroller().clientHeight < 4;
	/** The room above each element that shows, the first from the top of what scrolls. */
	const gaps = (): number[] => {
		scroller().scrollTop = 0;
		let previous = scroller().getBoundingClientRect().top + parseFloat(getComputedStyle(scroller()).paddingTop);
		return [...el.children].filter((child) => child.checkVisibility()).map((child) => {
			const { top, bottom } = child.getBoundingClientRect();
			const gap = Math.round(top - previous);
			previous = bottom;
			return gap;
		});
	};

	describe('the keyboard', () => {
		/** The element that has the focus, inside shadow roots too. */
		const deepActive = (): Element | null => {
			let active: Element | null = document.activeElement;
			while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
			return active;
		};
		const article = (message: NLDDMessage): Element => message.shadowRoot!.querySelector('.message')!;
		const text = (i: number): string => `<nldd-message author="Anouk"><p style="margin: 0">Bericht ${i} met <a href="#x">een link</a></p></nldd-message>`;

		async function conversation(count = 4): Promise<void> {
			const wrapper = await fixture<HTMLElement>(`<div><button>Voor</button><nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px">${Array.from({ length: count }, (_, i) => text(i)).join('')}</nldd-message-list><button>Na</button></div>`);
			el = wrapper.querySelector('nldd-message-list')!;
			await frame();
			await Promise.all(messages().map((message) => message.updateComplete));
		}

		it('is one stop for Tab: the newest message, then what is in it, then out of the list', async () => {
			await conversation();
			const newest = messages().at(-1)!;
			const copy = (): Element => newest.shadowRoot!.querySelector('nldd-icon-button')!.shadowRoot!.querySelector('button')!;
			(el.parentElement!.querySelector('button') as HTMLButtonElement).focus();
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(article(newest));
			// The scroller is no stop of its own while a message is.
			expect(scroller().hasAttribute('tabindex')).toBe(false);
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(newest.querySelector('a'));
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(copy());
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(el.nextElementSibling);
			// Back: the links of the other messages are not on the way.
			await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
			expect(deepActive()).toBe(copy());
			await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Shift>}{Tab}{/Shift}{Shift>}{Tab}{/Shift}');
			expect(deepActive()).toBe(el.previousElementSibling);
		});

		it('goes from message to message with the arrows, Home and End, and comes back to where the user was', async () => {
			await conversation();
			messages().at(-1)!.focus();
			await userEvent.keyboard('{ArrowUp}');
			expect(deepActive()).toBe(article(messages()[2]));
			await userEvent.keyboard('{Home}');
			expect(deepActive()).toBe(article(messages()[0]));
			// At the first, an arrow up scrolls as it would, and the focus stays.
			await userEvent.keyboard('{ArrowUp}');
			expect(deepActive()).toBe(article(messages()[0]));
			await userEvent.keyboard('{ArrowDown}');
			expect(deepActive()).toBe(article(messages()[1]));
			await userEvent.keyboard('{End}');
			expect(deepActive()).toBe(article(messages()[3]));
			await userEvent.keyboard('{Home}');
			// Out of the list and back in: the message the user was at.
			(el.parentElement!.querySelector('button') as HTMLButtonElement).focus();
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(article(messages()[0]));
			// Its link is next, and none of another message.
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(messages()[0].querySelector('a'));
			expect(messages().slice(1).map((message) => message.getAttribute('tabindex'))).toEqual(['-1', '-1', '-1']);
			expect(messages()[0].hasAttribute('tabindex')).toBe(false);
		});

		it('makes a message the user clicks in where Tab comes back, and keeps the focus there', async () => {
			await conversation();
			await userEvent.click(messages()[1].querySelector('p')!, { position: { x: 4, y: 4 } });
			// The pointer would stay over the next test.
			onTestFinished(() => userEvent.hover(document.body, { position: { x: 0, y: 0 } }));
			await vi.waitFor(() => expect(messages()[1]._tabStop).toBe(true));
			expect(messages()[3].getAttribute('tabindex')).toBe('-1');
			// Chromium drops the focus in a host that loses its tabindex.
			expect(messages()[1].matches(':focus-within')).toBe(true);
		});

		it('shows the ring and the actions of a message End goes to after a click', async () => {
			await conversation();
			await userEvent.click(messages()[1].querySelector('p')!, { position: { x: 4, y: 4 } });
			onTestFinished(() => userEvent.hover(document.body, { position: { x: 0, y: 0 } }));
			await userEvent.keyboard('{End}');
			const last = messages().at(-1)!;
			expect(deepActive()).toBe(article(last));
			expect(article(last).matches(':focus-visible')).toBe(true);
			expect(last._focusIn).toBe(true);
		});

		it('puts the focus back on the message with Escape from what is in it', async () => {
			await conversation();
			messages()[2].focus();
			await userEvent.keyboard('{Tab}');
			expect(deepActive()).toBe(messages()[2].querySelector('a'));
			await userEvent.keyboard('{Escape}');
			expect(deepActive()).toBe(article(messages()[2]));
		});

		it('leaves a message that goes out of the list in the Tab order as anywhere', async () => {
			await conversation();
			const first = messages()[0];
			expect(first.getAttribute('tabindex')).toBe('-1');
			document.body.append(first);
			onTestFinished(() => first.remove());
			await vi.waitFor(() => expect(first.hasAttribute('tabindex')).toBe(false));
			expect(first._tabStop).toBe(false);
		});

		it('puts the focus on the message in the place of one that goes, or the one before at the end, or else the list', async () => {
			await conversation();
			const [first, second, third, fourth] = messages();
			third.focus();
			third.remove();
			await vi.waitFor(() => expect(deepActive()).toBe(article(fourth)));
			expect(fourth._tabStop).toBe(true);
			fourth.hidden = true;
			await vi.waitFor(() => expect(deepActive()).toBe(article(second)));
			first.focus();
			first.remove();
			await vi.waitFor(() => expect(deepActive()).toBe(article(second)));
			for (const message of messages()) message.remove();
			await vi.waitFor(() => expect(deepActive()).toBe(scroller()));
		});

		it('puts the focus on the message in its place when more go in one go, or the last one', async () => {
			await conversation(5);
			const [first, previous, focused, next, last] = messages();
			focused.focus();
			focused.remove();
			previous.remove();
			await vi.waitFor(() => expect(deepActive()).toBe(article(last)));
			expect(messages()).toEqual([first, next, last]);
		});

		it('puts the focus on the message the app puts in its place, also when it draws them all anew', async () => {
			await conversation();
			const focused = messages()[2];
			focused.focus();
			const anew = messages().map((message) => message.cloneNode(true) as NLDDMessage);
			el.replaceChildren(...anew);
			await vi.waitFor(() => expect(deepActive()).toBe(article(anew[2])));
			anew[2].focus();
			const [first, second, , fourth] = messages();
			el.replaceChildren(first, second, fourth);
			await vi.waitFor(() => expect(deepActive()).toBe(article(fourth)));
		});

		it('puts the focus past someone who is typing, on the message before, when the last one goes', async () => {
			await conversation(3);
			el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram" busy></nldd-message>');
			await frame();
			const [, second, third] = messages();
			third.focus();
			third.remove();
			await vi.waitFor(() => expect(deepActive()).toBe(article(second)));
		});

		it('puts the focus on the message with the id of the one that goes, also with older ones put before it', async () => {
			await conversation();
			messages().forEach((message, index) => { message.id = `bericht-${index}`; });
			const focused = messages()[2];
			focused.focus();
			const older = [0, 1].map((index) => Object.assign(messages()[0].cloneNode(true) as NLDDMessage, { id: `ouder-${index}` }));
			const anew = messages().map((message) => message.cloneNode(true) as NLDDMessage);
			el.replaceChildren(...older, ...anew);
			await vi.waitFor(() => expect(deepActive()).toBe(article(anew[2])));
		});

		it('keeps the focus on a message that is moved, or put back in a list drawn anew', async () => {
			await conversation();
			const [first, second, third, fourth] = messages();
			second.focus();
			el.append(second);
			await vi.waitFor(() => expect(deepActive()).toBe(article(second)));
			const added = third.cloneNode(true) as NLDDMessage;
			el.replaceChildren(first, third, fourth, second, added);
			await vi.waitFor(() => expect(deepActive()).toBe(article(second)));
		});

		it('gives the focus back to what had it in a message that is moved, as the field of an edit', async () => {
			await conversation();
			const [, second] = messages();
			second.setAttribute('actions', 'edit');
			second.outgoing = true;
			second.editing = true;
			await vi.waitFor(() => expect(deepActive()?.localName).toBe('textarea'));
			const field = deepActive();
			el.append(second);
			await vi.waitFor(() => expect(deepActive()).toBe(field));
			await frame();
			expect(deepActive()).toBe(field);
		});

		it('gives the focus back to the editor of an edit in a message that is moved, with the caret where it was', async () => {
			await conversation();
			const [, second] = messages();
			second.setAttribute('actions', 'edit');
			second.outgoing = true;
			const editor = document.createElement('nldd-rich-text-editor');
			editor.setAttribute('slot', 'editor');
			second.append(editor);
			const view = () => (editor as unknown as { view: import('@codemirror/view').EditorView }).view;
			second.markdown = 'Die doe ik morgen.';
			second.editing = true;
			await vi.waitFor(() => expect(editor.matches(':focus-within')).toBe(true));
			view().dispatch({ selection: { anchor: 4 } });
			el.append(second);
			await vi.waitFor(() => expect(editor.matches(':focus-within')).toBe(true));
			await frame();
			expect(editor.matches(':focus-within')).toBe(true);
			expect(view().state.selection.main.head).toBe(4);
		});

		it('leaves the focus to a message the app puts it on as the one with it goes', async () => {
			await conversation(3);
			const focused = messages()[2];
			focused.focus();
			const answer = document.createElement('nldd-message');
			answer.setAttribute('author', 'Assistent');
			answer.textContent = 'Het antwoord';
			focused.replaceWith(answer);
			answer.focus();
			await vi.waitFor(() => expect(deepActive()).toBe(article(answer)));
			await frame();
			expect(deepActive()).toBe(article(answer));
		});

		it('leaves the focus to a message the app puts it on in another list', async () => {
			await conversation(3);
			const other = document.createElement('nldd-message-list');
			other.setAttribute('accessible-label', 'Draad');
			el.parentElement!.append(other);
			await other.updateComplete;
			const focused = messages()[2];
			focused.focus();
			const answer = document.createElement('nldd-message');
			answer.textContent = 'Het antwoord';
			other.append(answer);
			focused.remove();
			answer.focus();
			await vi.waitFor(() => expect(deepActive()).toBe(article(answer)));
			await frame();
			expect(deepActive()).toBe(article(answer));
		});

		it('puts the focus on the last of two messages it was asked for before they rendered', async () => {
			await conversation(1);
			el.parentElement!.querySelector('button')!.focus();
			const [one, two] = ['Het antwoord', 'Nog een antwoord'].map((text) => {
				const message = document.createElement('nldd-message');
				message.setAttribute('author', 'Assistent');
				message.textContent = text;
				return message;
			});
			el.append(one, two);
			one.focus();
			two.focus();
			await vi.waitFor(() => expect(deepActive()).toBe(article(two)));
			await frame();
			expect(deepActive()).toBe(article(two));
		});

		it('keeps the focus on a list in the shadow root of an app when the window lets go of it', async () => {
			const host = await fixture<HTMLElement>('<div></div>');
			const root = host.attachShadow({ mode: 'open' });
			root.innerHTML = `<nldd-message-list accessible-label="Gesprek">${text(0)}</nldd-message-list>`;
			el = root.querySelector('nldd-message-list')!;
			await frame();
			await messages()[0].updateComplete;
			messages()[0].focus();
			messages()[0].remove();
			await vi.waitFor(() => expect(root.activeElement).toBe(el));
			// What the browser sends to it as the window loses the focus.
			el.dispatchEvent(new FocusEvent('blur'));
			expect(el.getAttribute('tabindex')).toBe('-1');
		});

		it('puts the focus on a message that is not rendered yet, also when the focus was somewhere else', async () => {
			await conversation(1);
			const before = el.parentElement!.querySelector('button')!;
			before.focus();
			const answer = document.createElement('nldd-message');
			answer.setAttribute('author', 'Assistent');
			answer.textContent = 'Het antwoord';
			el.append(answer);
			answer.focus();
			await vi.waitFor(() => expect(deepActive()).toBe(article(answer)));
		});

		it('puts the focus on a message that replaces all, once it is rendered', async () => {
			await conversation(2);
			messages()[1].focus();
			const answer = document.createElement('nldd-message');
			answer.setAttribute('author', 'Assistent');
			answer.textContent = 'Het antwoord';
			el.replaceChildren(answer);
			await vi.waitFor(() => expect(deepActive()).toBe(article(answer)));
		});

		it('leaves the focus where the user put it outside the list when their message goes', async () => {
			await conversation();
			messages()[2].focus();
			const outside = document.createElement('p');
			outside.textContent = 'Naast het gesprek';
			el.parentElement!.append(outside);
			await userEvent.click(outside);
			expect(document.activeElement).toBe(document.body);
			messages()[2].remove();
			await el.updateComplete;
			await frame();
			expect(document.activeElement).toBe(document.body);
			messages()[1].hidden = true;
			await el.updateComplete;
			await frame();
			expect(document.activeElement).toBe(document.body);
		});

		it('keeps the focus on the scroller when the window lets go of it and a message comes in', async () => {
			await conversation(0);
			scroller().focus();
			// What the browser sends to it as the window loses the focus.
			scroller().dispatchEvent(new FocusEvent('blur'));
			el.insertAdjacentHTML('beforeend', text(0));
			await messages()[0].updateComplete;
			await el.updateComplete;
			await frame();
			expect(deepActive()).toBe(scroller());
			expect(scroller().getAttribute('tabindex')).toBe('0');
		});

		it('keeps the focus on the scroller of an empty list when a message comes in', async () => {
			await conversation(0);
			scroller().focus();
			el.insertAdjacentHTML('beforeend', text(0));
			await messages()[0].updateComplete;
			await el.updateComplete;
			await frame();
			expect(deepActive()).toBe(scroller());
			expect(messages()[0]._tabStop).toBe(true);
			// Out of it, the message is the stop.
			(el.parentElement!.querySelector('button') as HTMLButtonElement).focus();
			await el.updateComplete;
			expect(scroller().hasAttribute('tabindex')).toBe(false);
		});

		it('makes a message moved from another list the stop it is there', async () => {
			const wrapper = await fixture<HTMLElement>(`<div><nldd-message-list accessible-label="A">${text(0)}</nldd-message-list><nldd-message-list accessible-label="B">${text(1)}${text(2)}</nldd-message-list></div>`);
			el = wrapper.querySelector('nldd-message-list')!;
			const [one, two] = wrapper.querySelectorAll('nldd-message-list');
			await frame();
			const moved = two.querySelector('nldd-message')!;
			expect(moved.getAttribute('tabindex')).toBe('-1');
			one.append(moved);
			await vi.waitFor(() => expect(moved._tabStop).toBe(true));
			await frame();
			expect([moved._tabStop, moved.hasAttribute('tabindex')]).toEqual([true, false]);
			expect(one.querySelector('nldd-message')!.getAttribute('tabindex')).toBe('-1');
		});

		it('lets a message go of the list it was in, also when the list left the page first', async () => {
			await conversation();
			const first = messages()[0];
			const parent = el.parentElement!;
			el.remove();
			parent.append(first);
			expect([first.hasAttribute('tabindex'), first._tabStop]).toEqual([false, false]);
		});

		it('puts the focus on the first message the reader sees, when the stop is out of view', async () => {
			await conversation(16);
			scroller().scrollTop = 0;
			await frame();
			expect(el._focusStop()).toBe(true);
			expect(deepActive()).toBe(article(messages()[0]));
			expect(scroller().scrollTop).toBe(0);
			// In view, the stop keeps it.
			scroller().scrollTop = scroller().scrollHeight;
			await frame();
			messages().at(-1)!.focus();
			await Promise.resolve();
			(el.parentElement!.querySelector('button') as HTMLButtonElement).focus();
			el._focusStop();
			expect(deepActive()).toBe(article(messages().at(-1)!));
		});
	});

	it('puts room between its messages and markers, less before a message of the same author, and none above the first', async () => {
		await make(`
			<nldd-message-list-marker datetime="2026-12-10"></nldd-message-list-marker>
			${message('Anouk', 'Hallo')}${message('Anouk', 'Nog iets')}
			<nldd-message-list-marker variant="system" text="Bram is toegevoegd"></nldd-message-list-marker>
			${message('Bram', 'Dag')}${message('Bram', 'Tot zo')}
		`);
		await vi.waitFor(() => expect(messages()[1].continued).toBe(true));
		expect(gaps()).toEqual([0, 12, 2, 12, 12, 2]);
		el.variant = 'plain';
		await el.updateComplete;
		expect(gaps()).toEqual([0, 12, 4, 12, 12, 4]);
	});

	it('puts no room above the first that shows, after one that is hidden', async () => {
		await make(`
			<nldd-message-list-marker variant="new" hidden></nldd-message-list-marker>
			${Array.from({ length: 6 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}
		`);
		expect(gaps()[0]).toBe(0);
	});

	it('puts a message with focus over its neighbors, also one under the pointer', async () => {
		await make(`${message('Anouk', 'Een')}${message('Bram', 'Twee')}`);
		const [first, second] = messages();
		expect(getComputedStyle(first).zIndex).toBe('auto');
		const button = document.createElement('button');
		first.append(button);
		button.focus();
		await userEvent.hover(second);
		onTestFinished(() => userEvent.hover(document.body, { position: { x: 0, y: 0 } }));
		expect([getComputedStyle(first).zIndex, getComputedStyle(second).zIndex]).toEqual(['2', '1']);
		await userEvent.hover(first);
		expect(getComputedStyle(first).zIndex).toBe('2');
	});

	it('keeps the button to the latest over a message that it raises', async () => {
		await make(Array.from({ length: 12 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await vi.waitFor(() => expect(button.hidden).toBe(false));
		const box = button.getBoundingClientRect();
		const x = box.left + box.width / 2;
		// A point of the button with a message under it.
		const under = messages().find((item) => {
			const { top, bottom } = item.getBoundingClientRect();
			return top < box.bottom - 2 && bottom > box.top + 2;
		})!;
		const { top, bottom } = under.getBoundingClientRect();
		const y = (Math.max(top, box.top) + Math.min(bottom, box.bottom)) / 2;
		(under as NLDDMessage)._menuOpen = true;
		await under.updateComplete;
		expect(button.contains(el.shadowRoot!.elementFromPoint(x, y))).toBe(true);
	});

	it('keeps a message that shows its actions for the keyboard over its neighbors, also without :focus-within', async () => {
		await make(`${message('Anouk', 'Een')}${message('Anouk', 'Twee')}`);
		const [first] = messages() as NLDDMessage[];
		// What a window in the background can do: the message has the focus as
		// far as it knows, the browser no longer matches :focus-within.
		first._focusIn = true;
		await first.updateComplete;
		expect(first.matches(':focus-within')).toBe(false);
		expect(getComputedStyle(first).zIndex).toBe('2');
		first._focusIn = false;
		await first.updateComplete;
		expect(getComputedStyle(first).zIndex).toBe('auto');
	});

	it('puts a message with its menu open over its neighbors, also one with focus', async () => {
		await make(`${message('Anouk', 'Een')}${message('Bram', 'Twee')}`);
		const [first, second] = messages();
		const button = document.createElement('button');
		first.append(button);
		button.focus();
		(second as NLDDMessage)._menuOpen = true;
		await second.updateComplete;
		expect([getComputedStyle(first).zIndex, getComputedStyle(second).zIndex]).toEqual(['2', '3']);
		(second as NLDDMessage)._menuOpen = false;
		await second.updateComplete;
		expect(getComputedStyle(second).zIndex).toBe('auto');
	});

	it('renders a log named by accessible-label', async () => {
		await make(message('Anouk', 'Hallo'));
		expect(scroller().getAttribute('role')).toBe('log');
		expect(scroller().getAttribute('aria-label')).toBe('Gesprek');
	});

	it('continues a run of messages by the same author', async () => {
		await make([
			message('Anouk', 'Een'),
			message('Anouk', 'Twee'),
			message('Bram', 'Drie'),
			message('Bram', 'Vier', 'outgoing'),
		].join(''));
		expect(messages().map((m) => m.continued)).toEqual([false, true, false, false]);
	});

	it('breaks a run where the time between two messages is long, also with spaces around the times', async () => {
		await make('<nldd-message author="Anouk" datetime=" 2026-12-10T09:00 ">Een</nldd-message><nldd-message author="Anouk" datetime=" 2026-12-10T17:00 ">Twee</nldd-message>');
		expect(messages().map((m) => m.continued)).toEqual([false, false]);
	});

	it('continues a run again once the role of the author is gone', async () => {
		await make([message('Anouk', 'Een'), message('Anouk', 'Twee', 'author-role="Adviseur"'), message('Anouk', 'Drie')].join(''));
		expect(messages().map((m) => m.continued)).toEqual([false, false, false]);
		messages()[1].removeAttribute('author-role');
		await frame();
		expect(messages().map((m) => m.continued)).toEqual([false, true, true]);
	});

	it('skips a hidden message, such as someone who stopped typing', async () => {
		await make([
			message('Anouk', 'Een'),
			'<nldd-message author="Bram" busy hidden></nldd-message>',
			message('Anouk', 'Twee'),
		].join(''));
		expect(messages()[2].continued).toBe(true);
		messages()[1].hidden = false;
		await frame();
		expect(messages()[2].continued).toBe(false);
	});

	it('goes on with a run past a marker that is hidden', async () => {
		await make(`${message('Anouk', 'Een')}<nldd-message-list-marker text="Vandaag" hidden></nldd-message-list-marker>${message('Anouk', 'Twee')}`);
		expect(messages().map((m) => m.continued)).toEqual([false, true]);
		el.querySelector('nldd-message-list-marker')!.hidden = false;
		await frame();
		expect(messages().map((m) => m.continued)).toEqual([false, false]);
	});

	it('starts a new run after a marker, or after five minutes', async () => {
		await make([
			message('Anouk', 'Een', 'datetime="2026-12-10T14:00"'),
			message('Anouk', 'Twee', 'datetime="2026-12-10T14:04"'),
			message('Anouk', 'Drie', 'datetime="2026-12-10T14:20"'),
			'<nldd-message-list-marker variant="new"></nldd-message-list-marker>',
			message('Anouk', 'Vier', 'datetime="2026-12-10T14:21"'),
		].join(''));
		expect(messages().map((m) => m.continued)).toEqual([false, true, false, false]);
	});

	it('gives its messages its variant, and lets one of their own win', async () => {
		await make([message('Anouk', 'Een'), message('Anouk', 'Twee'), message('Anouk', 'Drie', 'variant="plain"')].join(''));
		const shown = () => messages().map((m) => (m.shadowRoot!.querySelector('.message--plain') ? 'plain' : 'bubble'));
		expect(shown()).toEqual(['bubble', 'bubble', 'plain']);
		expect(messages().map((m) => m.continued)).toEqual([false, true, false]);

		el.variant = 'plain';
		await frame();
		expect(shown()).toEqual(['plain', 'plain', 'plain']);
		// All the same now, so the run goes on.
		expect(messages().map((m) => m.continued)).toEqual([false, true, true]);

		// One that comes in later, and one that goes its own way.
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Vier') + message('Jij', 'Vijf', 'outgoing variant="bubble"'));
		await frame();
		expect(shown()).toEqual(['plain', 'plain', 'plain', 'plain', 'bubble']);
		messages()[2].removeAttribute('variant');
		await frame();
		expect(shown()[2]).toBe('plain');
	});

	it('shows no avatar and no initials with no-avatars, the text at the edge', async () => {
		const avatar = '<span slot="avatar">AV</span>';
		await make([
			`<nldd-message author="Anouk">${avatar}Een</nldd-message>`,
			'<nldd-message author="Bram" variant="plain">Twee</nldd-message>',
		].join(''));
		const [bubble, plain] = messages();
		const avatarShown = (message: NLDDMessage) => message.shadowRoot!.querySelector('.message__avatar')!.getBoundingClientRect().width > 1;
		const textStart = (message: NLDDMessage) => message.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect().left - message.getBoundingClientRect().left;
		expect([avatarShown(bubble), avatarShown(plain)]).toEqual([true, true]);
		expect(textStart(plain)).toBeGreaterThan(0);

		el.noAvatars = true;
		await frame();
		expect([avatarShown(bubble), avatarShown(plain)]).toEqual([false, false]);
		expect(textStart(plain)).toBe(0);
		expect(plain.shadowRoot!.querySelector('nldd-avatar')).toBeNull();
		// Its name and its time stay.
		expect(plain.shadowRoot!.querySelector('.message__author')!.getBoundingClientRect().width).toBeGreaterThan(1);
	});

	it('starts a new run where an assistant or another role takes over under the same name', async () => {
		await make([
			message('Gemeente', 'Een'),
			message('Gemeente', 'Twee', 'ai'),
			message('Gemeente', 'Drie', 'ai'),
			message('Gemeente', 'Vier', 'author-role="Beheerder"'),
		].join(''));
		expect(messages().map((m) => m.continued)).toEqual([false, false, true, false]);
		// Also when the app says so later.
		messages()[2].ai = false;
		await frame();
		expect(messages()[2].continued).toBe(false);
	});

	it('keeps what it says to its messages when it moves in the page in one go', async () => {
		await make(message('Anouk', 'Een') + message('Bram', 'Twee'));
		el.variant = 'plain';
		el.noAvatars = true;
		el.hideAuthors = true;
		await frame();
		const looks = (): unknown[] => messages().map((m) => [m._shownVariant, m._hidesAvatar, m._hidesAuthor]);
		expect(looks()).toEqual([['plain', true, true], ['plain', true, true]]);
		const elsewhere = document.createElement('div');
		el.parentElement!.append(elsewhere);
		elsewhere.append(el);
		await frame();
		expect(looks()).toEqual([['plain', true, true], ['plain', true, true]]);
	});

	it('lets a message it groups go with nothing of the list, such as into a sheet', async () => {
		await make([message('Anouk', 'Een'), message('Anouk', 'Twee')].join(''));
		el.hideAuthors = true;
		el.noAvatars = true;
		el.variant = 'plain';
		await vi.waitFor(() => expect(messages()[1].continued).toBe(true));
		const second = messages()[1];
		const sheet = document.createElement('div');
		document.body.append(sheet);
		try {
			sheet.append(second);
			await second.updateComplete;
			expect([second.continued, second._listVariant, second._hidesAuthor, second._hidesAvatar]).toEqual([false, undefined, false, false]);
		} finally {
			sheet.remove();
		}
	});

	it('shows no author beside the bubbles with hide-authors, though it still names them', async () => {
		const avatar = '<span slot="avatar">AV</span>';
		await make([
			`<nldd-message author="Anouk" datetime="2026-12-10T14:00">${avatar}Een</nldd-message>`,
			`<nldd-message author="Anouk" variant="plain">${avatar}Twee</nldd-message>`,
		].join(''));
		// A bubble has its time in it, and in its header only for its name.
		const shows = (message: NLDDMessage) => ['author', 'avatar', 'time'].filter((part) => [...message.shadowRoot!.querySelectorAll(part === 'time' ? '.message__header-time, .message__bubble-metadata' : `.message__${part}`)]
			.some((element) => element.getBoundingClientRect().width > 1));
		const set = async (on: boolean) => {
			el.hideAuthors = on;
			await frame();
		};
		const [bubble, plain] = messages();
		expect(shows(bubble)).toEqual(['author', 'avatar', 'time']);

		await set(true);
		expect(shows(bubble)).toEqual(['time']);
		expect(bubble.shadowRoot!.querySelector('#header')!.textContent).toContain('Anouk');
		// Plain, nothing else says who wrote it.
		expect(shows(plain)).toEqual(['author', 'avatar']);

		// A message that comes in later, too.
		el.insertAdjacentHTML('beforeend', `<nldd-message author="Bram">${avatar}Drie</nldd-message>`);
		await frame();
		expect(shows(messages()[2])).toEqual([]);

		await set(false);
		expect(shows(bubble)).toEqual(['author', 'avatar', 'time']);
	});

	it('grows someone who is typing in and out with the room above, so nothing jumps', async () => {
		await make(message('Anouk', 'Hallo'));
		const first = messages()[0];
		const top = first.getBoundingClientRect().top;
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram" busy></nldd-message>');
		const typing = messages().at(-1)!;
		await vi.waitFor(() => expect(typing.getAnimations().length).toBe(1));
		const [opening] = typing.getAnimations();
		opening.pause();
		opening.currentTime = 0;
		await frame();
		expect([getComputedStyle(typing).marginBlockStart, typing.getBoundingClientRect().height]).toEqual(['0px', 0]);
		expect(scroller().scrollTop).toBe(0);
		expect(first.getBoundingClientRect().top).toBe(top);
		opening.finish();
		expect(getComputedStyle(typing).marginBlockStart).toBe('12px');

		vi.useFakeTimers();
		try {
			typing.hidden = true;
			await vi.advanceTimersByTimeAsync(3100);
		} finally {
			vi.useRealTimers();
		}
		const [closing] = typing.getAnimations();
		closing.pause();
		closing.currentTime = 200;
		await frame();
		expect([getComputedStyle(typing).marginBlockStart, typing.getBoundingClientRect().height]).toEqual(['0px', 0]);
		const closed = first.getBoundingClientRect().top;
		closing.finish();
		await vi.waitFor(() => expect(getComputedStyle(typing).display).toBe('none'));
		await frame();
		expect(first.getBoundingClientRect().top).toBe(closed);
	});

	it('stays at the latest message while someone who is typing opens', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram" busy></nldd-message>');
		const typing = messages().at(-1)!;
		await typing.updateComplete;
		await frame();
		expect(typing.getAnimations().length).toBe(1);
		await Promise.all(typing.getAnimations().map((animation) => animation.finished));
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('follows a new message when a scroll comes in before it could', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		expect(atEnd()).toBe(true);
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Nieuw'));
		await messages().at(-1)!.updateComplete;
		// Safari sends one here: the message has its height, the list has not followed.
		expect(atEnd()).toBe(false);
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('shows no fade once the messages fit again', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const fades = () => ['start', 'end'].map((edge) => getComputedStyle(scroller()).getPropertyValue(`--_scroll-fade-mask-${edge}`));
		// Scrolled back, with a fade at both edges: from the end it would go by itself.
		scroller().scrollTop = 200;
		await vi.waitFor(() => expect(fades()).not.toContain('0px'));
		messages().slice(1).forEach((m) => m.remove());
		await vi.waitFor(() => expect(fades()).toEqual(['0px', '0px']));
	});

	it('goes to a message you send yourself, also while you read back', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 100;
		await frame();
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Van een ander'));
		await frame();
		expect(scroller().scrollTop).toBe(100);
		el.insertAdjacentHTML('beforeend', message('Jij', 'Van mij', 'outgoing'));
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('goes to a message you send again, which the app moves to the end', async () => {
		await make([message('Jij', 'Mislukt', 'outgoing unsent'), ...Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`))].join(''));
		// The reader reads further on than the message: that is not where they are.
		scroller().scrollTop = 300;
		await frame();
		const own = messages()[0];
		own.removeAttribute('unsent');
		el.append(own);
		await frame();
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('follows again after a key up in a list that is less than a line too long, also with a coarse clock', async () => {
		await make(Array.from({ length: 4 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		el.style.height = `${el.offsetHeight - scroller().clientHeight + scroller().scrollHeight - 10}px`;
		await frame();
		await vi.waitFor(() => expect([scroller().scrollTop > 0, atEnd()]).toEqual([true, true]));
		// A browser can round the clock, so the timer can run before it says the
		// time of the key is past: here the time it takes for the key is ahead.
		const real = performance.now.bind(performance);
		let reads = 0;
		const now = vi.spyOn(performance, 'now').mockImplementation(() => real() + (++reads === 2 ? 50 : 0));
		onTestFinished(() => now.mockRestore());
		messages().at(-1)!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await new Promise((resolve) => setTimeout(resolve, 400));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('leaves the focus where it is when the button to the latest is pressed', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const field = document.createElement('input');
		document.body.append(field);
		onTestFinished(() => field.remove());
		scroller().scrollTop = scroller().scrollHeight - scroller().clientHeight - 100;
		scroller().dispatchEvent(new Event('scroll'));
		const area = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		await vi.waitFor(() => expect(area.hidden).toBe(false));
		field.focus();
		await userEvent.click(area.querySelector('nldd-icon-button')!);
		await vi.waitFor(() => expect(area.hidden).toBe(true));
		expect(document.activeElement).toBe(field);
	});

	it('hides the button to the latest when the end comes into view without a scroll', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const button = () => el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		const back = async () => {
			scroller().scrollTop = scroller().scrollHeight - scroller().clientHeight - 100;
			scroller().dispatchEvent(new Event('scroll'));
			await vi.waitFor(() => expect(button().hidden).toBe(false));
		};
		// The view grows, as when the keyboard of a phone closes.
		await back();
		el.style.height = '400px';
		await vi.waitFor(() => expect(button().hidden).toBe(true));
		// What stood under the view goes, as someone who stops typing.
		await back();
		messages().at(-1)!.remove();
		messages().at(-1)!.remove();
		await vi.waitFor(() => expect(button().hidden).toBe(true));
	});

	it('finds the place of a reader near the newest message without measuring the whole conversation', async () => {
		await make(Array.from({ length: 150 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const all = messages();
		scroller().scrollTop = scroller().scrollHeight - scroller().clientHeight - 200;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		const first = (top = scroller().getBoundingClientRect().top) => all.find((child) => child.getBoundingClientRect().bottom > top)!;
		const before = first();
		const at = Math.round(before.getBoundingClientRect().top);
		const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect');
		// A message above the view grows: the view keeps the reader where they were.
		all[10].querySelector('p')?.remove();
		all[10].insertAdjacentHTML('beforeend', '<p style="height: 120px; margin: 0">Langer</p>');
		await frame();
		await frame();
		const measured = rect.mock.contexts.filter((context) => all.includes(context as NLDDMessage)).length;
		rect.mockRestore();
		expect(Math.round(before.getBoundingClientRect().top)).toBe(at);
		expect(measured).toBeLessThan(40);
	});

	it('keeps the place of a reader who scrolled back while it is hidden', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 100;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		el.hidden = true;
		await frame();
		el.hidden = false;
		await frame();
		expect(scroller().scrollTop).toBe(100);
		await vi.waitFor(() => expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(false));
	});

	it('goes on to the end when an answer grows while it scrolls to the latest', async () => {
		// Longer than the view already: its start is no place to stop.
		await make(`${Array.from({ length: 20 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}<nldd-message author="Bram"><p style="height: 400px; margin: 0">Een antwoord</p></nldd-message>`);
		const answer = el.querySelector<HTMLElement>('nldd-message:last-child p')!;
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		let grow = true;
		const step = () => {
			if (!grow) return;
			answer.style.height = `${answer.offsetHeight + 4}px`;
			requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
		el.scrollToLatest();
		await new Promise((resolve) => setTimeout(resolve, 1500));
		grow = false;
		await vi.waitFor(() => expect(atEnd()).toBe(true));
		answer.style.height = `${answer.offsetHeight + 200}px`;
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('lets the page keep the place of the reader without scrollable', async () => {
		el = await fixture<NLDDMessageList>(`<nldd-message-list>${Array.from({ length: 30 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}</nldd-message-list>`);
		await frame();
		const target = messages()[20];
		window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
		await frame();
		const before = target.getBoundingClientRect().top;
		messages()[5].insertAdjacentHTML('beforeend', '<p style="height: 200px; margin: 0">Langer</p>');
		await frame();
		expect(Math.round(target.getBoundingClientRect().top)).toBe(Math.round(before));
		window.scrollTo(0, 0);
	});

	it('keeps the messages where they are when the loading indicator shows and hides', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const top = (): number => messages()[5].getBoundingClientRect().top;
		scroller().scrollTop = 150;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		const before = top();
		el.loadingOlder = true;
		await el.updateComplete;
		await frame();
		expect(Math.abs(top() - before)).toBeLessThan(1);
		el.loadingOlder = false;
		await el.updateComplete;
		await frame();
		expect(Math.abs(top() - before)).toBeLessThan(1);
	});

	it('stays at the latest message while the loading indicator shows', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		expect(atEnd()).toBe(true);
		el.loadingOlder = true;
		await el.updateComplete;
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('goes to a message you send before someone who is typing, as it is new too', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('') + message('Anouk', '', 'busy'));
		// Grown in: till then the list follows its end.
		await Promise.all(messages().at(-1)!.getAnimations().map((animation) => animation.finished));
		await frame();
		scroller().scrollTop = 100;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		expect(scroller().scrollTop).toBe(100);
		el.lastElementChild!.insertAdjacentHTML('beforebegin', message('Jij', 'Van mij', 'outgoing'));
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('keeps the place of the reader when the app replaces the question while the answer still comes', async () => {
		await make(message('Jij', 'Vraag', 'outgoing') + `<nldd-message author="Assistent" ai busy>${'<p>Een regel van het antwoord</p>'.repeat(40)}</nldd-message>`);
		await frame();
		scroller().scrollTop = 200;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		const template = document.createElement('template');
		template.innerHTML = message('Jij', 'Vraag', 'outgoing');
		messages()[0].replaceWith(template.content);
		await frame();
		await frame();
		expect(Math.abs(scroller().scrollTop - 200)).toBeLessThan(2);
	});

	it('holds the wheel only when it scrolls by itself', async () => {
		await make(message('Anouk', 'Hallo'));
		expect(getComputedStyle(scroller()).overscrollBehaviorY).toBe('auto');
		el.insertAdjacentHTML('beforeend', Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		await frame();
		expect(getComputedStyle(scroller()).overscrollBehaviorY).toBe('contain');
	});

	it('leaves room beside the messages for a surface that runs past the text', async () => {
		el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px; margin: 0 40px; --semantics-list-items-indicator-inline-inset: 8px">${message('Anouk', 'Hallo', 'variant="plain"')}</nldd-message-list>`);
		await frame();
		const host = el.getBoundingClientRect();
		const pane = scroller().getBoundingClientRect();
		expect([host.left - pane.left, pane.right - host.right]).toEqual([8, 8]);
		const first = messages()[0].getBoundingClientRect();
		expect([first.left, first.right]).toEqual([host.left, host.right]);
		expect(scroller().scrollWidth).toBe(scroller().clientWidth);
	});

	it('groups again when a message changes or comes in', async () => {
		await make(message('Anouk', 'Een'));
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Twee'));
		await frame();
		expect(messages()[1].continued).toBe(true);
		messages()[1].author = 'Bram';
		await frame();
		expect(messages()[1].continued).toBe(false);
	});

	it('opens at the latest message and stays there as messages come in', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		expect(atEnd()).toBe(true);
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect(atEnd()).toBe(true);
	});

	describe('opens at the new messages', () => {
		const read = Array.from({ length: 10 }, (_, i) => message('Anouk', `Gelezen ${i}`)).join('');
		const marker = '<nldd-message-list-marker variant="new"></nldd-message-list-marker>';
		const top = (element: Element): number => element.getBoundingClientRect().top - scroller().getBoundingClientRect().top;

		it('with the marker at the top when they do not all fit, and stays there', async () => {
			await make(read + marker + Array.from({ length: 10 }, (_, i) => message('Bram', `Nieuw ${i}`)).join(''));
			const line = el.querySelector('nldd-message-list-marker')!;
			const padding = parseFloat(getComputedStyle(scroller()).paddingTop);
			expect(top(line)).toBeCloseTo(padding, 0);
			expect(atEnd()).toBe(false);
			// What comes in later, or grows above it, leaves the reader at the marker.
			el.insertAdjacentHTML('beforeend', message('Bram', 'Nog een'));
			messages()[0].insertAdjacentHTML('beforeend', '<p>Een langere tekst die een regel meer neemt</p>'.repeat(3));
			await frame();
			await frame();
			expect(top(line)).toBeCloseTo(padding, 0);
			await vi.waitFor(() => expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(false));
		});

		it('at the latest when they all fit, without a marker, and after a move', async () => {
			await make(read + marker + message('Bram', 'Nieuw'));
			expect(atEnd()).toBe(true);
			cleanup(el);
			await make(read + read);
			expect(atEnd()).toBe(true);
			// Moved in the page, it is no longer opened: it stays where it was.
			cleanup(el);
			await make(read + read);
			el.insertAdjacentHTML('afterbegin', marker);
			el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
			await frame();
			el.parentElement!.append(el);
			await frame();
			expect(atEnd()).toBe(true);
		});

		const fresh = Array.from({ length: 10 }, (_, i) => message('Bram', `Nieuw ${i}`)).join('');

		it('also with a marker whose variant is set as a property, and an answer that is still coming', async () => {
			for (const after of [fresh, `<nldd-message author="AI" ai busy><div style="height: 900px">Antwoord</div></nldd-message>`]) {
				const list = document.createElement('nldd-message-list');
				list.style.height = '300px';
				list.scrollable = true;
				list.innerHTML = read;
				const line = document.createElement('nldd-message-list-marker');
				line.variant = 'new';
				list.append(line);
				list.insertAdjacentHTML('beforeend', after);
				el = await fixture<NLDDMessageList>('<nldd-message-list></nldd-message-list>');
				const host = el.parentElement!;
				el.replaceWith(list);
				el = list;
				await frame();
				await frame();
				expect(top(line)).toBeCloseTo(parseFloat(getComputedStyle(scroller()).paddingTop), 0);
				host.remove();
			}
		});

		it('not when the app goes to a message first', async () => {
			el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px">${message('Anouk', 'Eerste', 'id="r1"')}${read}${marker}${fresh}</nldd-message-list>`);
			await el.updateComplete;
			el.goToMessage('r1');
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(scroller().scrollTop).toBe(0);
		});

		it('not at a hidden marker, also once the app shows it', async () => {
			await make(read + '<nldd-message-list-marker variant="new" hidden></nldd-message-list-marker>' + fresh);
			expect(atEnd()).toBe(true);
			scroller().scrollTop = 300;
			scroller().dispatchEvent(new Event('scroll'));
			await frame();
			el.querySelector('nldd-message-list-marker')!.hidden = false;
			el.insertAdjacentHTML('beforeend', message('Bram', 'Nog een'));
			await frame();
			await frame();
			expect(scroller().scrollTop).toBe(300);
		});

		it('not after growing with the page, which opens where the page starts', async () => {
			el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek">${read}${marker}${fresh}</nldd-message-list>`);
			await frame();
			el.style.height = '300px';
			el.scrollable = true;
			await frame();
			await frame();
			expect(atEnd()).toBe(true);
		});

		it('also with someone who is typing kept in the list, hidden or not', async () => {
			const conversation = (name: string) => `${Array.from({ length: 6 }, (_, i) => message(name, `${name} ${i}`)).join('')}<nldd-message-list-marker variant="new" text="Nieuw"></nldd-message-list-marker>${Array.from({ length: 8 }, (_, i) => message(name, `Nieuw ${i}`)).join('')}`;
			for (const typing of ['<nldd-message author="Noor" busy hidden></nldd-message>', '<nldd-message author="Noor" busy></nldd-message>']) {
				await make(typing);
				const put = async (name: string) => {
					el.querySelectorAll(':scope > :not([busy])').forEach((child) => child.remove());
					el.insertAdjacentHTML('afterbegin', conversation(name));
					await frame();
					await frame();
				};
				for (const name of ['Anouk', 'Bram']) {
					await put(name);
					const marker = el.querySelector('nldd-message-list-marker')!;
					const offset = marker.getBoundingClientRect().top - scroller().getBoundingClientRect().top;
					expect(offset, `${name} ${typing}`).toBeGreaterThanOrEqual(0);
					expect(offset, `${name} ${typing}`).toBeLessThan(40);
					expect(announcer()).toBe('');
				}
				cleanup(el);
			}
		});

		it('also when the app puts another conversation in its place', async () => {
			await make(read + read);
			expect(atEnd()).toBe(true);
			const template = document.createElement('template');
			template.innerHTML = read + marker + fresh;
			el.replaceChildren(...template.content.children);
			await frame();
			await frame();
			const padding = parseFloat(getComputedStyle(scroller()).paddingTop);
			expect(top(el.querySelector('nldd-message-list-marker')!)).toBeCloseTo(padding, 0);
		});
	});

	it('keeps the place of a reader who scrolled back when it moves in the page', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 250;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		const view = (): number => scroller().getBoundingClientRect().top;
		const first = messages().find((item) => item.getBoundingClientRect().bottom > view())!;
		const at = (): number => Math.round(first.getBoundingClientRect().top - view());
		const before = at();
		const parent = el.parentElement!;
		parent.append(el);
		await frame();
		expect([at(), atEnd()]).toEqual([before, false]);
		// Out of the page for a moment, and back.
		el.remove();
		await frame();
		parent.append(el);
		await frame();
		expect([at(), atEnd()]).toEqual([before, false]);
	});

	it('leaves a reader who scrolled up where they are, and offers the way back', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 250;
		scroller().dispatchEvent(new Event('scroll'));
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		await vi.waitFor(() => expect(button.hidden).toBe(false));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect(scroller().scrollTop).toBe(250);
		el.scrollToLatest();
		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(atEnd()).toBe(true);
	});

	it('counts the messages of others that come in while the reader is further up', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		const shown = () => el.shadowRoot!.querySelector('.message-list__go-to-latest-button > *')!;
		expect(shown().localName).toBe('nldd-icon-button');
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect([shown().localName, shown().getAttribute('text')]).toEqual(['nldd-button', '1 nieuw bericht']);
		el.insertAdjacentHTML('beforeend', `${message('Bram', 'Nog een')}${message('Bram', 'Typt', 'busy')}`);
		await frame();
		expect(shown().getAttribute('text')).toBe('2 nieuwe berichten');
		(shown() as HTMLElement).focus();
		el.insertAdjacentHTML('beforeend', message('Bram', 'En nog een'));
		await frame();
		expect([shown().getAttribute('text'), el.shadowRoot!.activeElement]).toEqual(['3 nieuwe berichten', shown()]);
		scroller().scrollTop = scroller().scrollHeight;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		expect(shown().localName).toBe('nldd-icon-button');
	});

	it('goes with the count to the first of the new messages, with its start at the top, and then to the latest', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		el.insertAdjacentHTML('beforeend', Array.from({ length: 6 }, (_, i) => message('Bram', `Nieuw ${i}`)).join(''));
		await frame();
		const first = messages()[10];
		const shown = () => el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button > *')!;
		shown().click();
		const start = () => Math.round(first.getBoundingClientRect().top - scroller().getBoundingClientRect().top - parseFloat(getComputedStyle(scroller()).paddingTop));
		await vi.waitFor(() => expect(start()).toBe(0));
		await el.updateComplete;
		// Counted: the button goes on to the latest.
		expect(shown().localName).toBe('nldd-icon-button');
		shown().click();
		await vi.waitFor(() => expect(atEnd()).toBe(true));
	});

	it('keeps the count on the button to the latest on one line, centered, in a narrow list', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''), 'height: 300px; width: 343px');
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		const one = button.getBoundingClientRect().height;
		el.insertAdjacentHTML('beforeend', Array.from({ length: 11 }, (_, i) => message('Bram', `Nieuw ${i}`)).join(''));
		await frame();
		expect(button.querySelector('nldd-button')!.getAttribute('text')).toBe('12 nieuwe berichten');
		const rect = button.getBoundingClientRect();
		const list = el.getBoundingClientRect();
		expect(rect.height).toBe(one);
		expect(Math.abs((rect.left + rect.right) / 2 - (list.left + list.right) / 2)).toBeLessThan(1);
	});

	it('keeps the focus on the button to the latest when it starts to count', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await vi.waitFor(() => expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(false));
		el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!.focus();
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect(el.shadowRoot!.activeElement).toBe(el.shadowRoot!.querySelector('nldd-button'));
	});

	it('keeps the focus in the list when the button to the latest hides', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 0;
		scroller().dispatchEvent(new Event('scroll'));
		await vi.waitFor(() => expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(false));
		const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!;
		button.focus();
		expect(el.shadowRoot!.activeElement).toBe(button);
		scroller().scrollTop = scroller().scrollHeight;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(true);
		// On the latest message, now where Tab comes into the list.
		expect(document.activeElement).toBe(messages().at(-1));
	});

	it('follows within a line of the end, and shows the button once the latest message is out of view', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		const scrollUp = async (by: number) => {
			scroller().scrollTop = scroller().scrollHeight - scroller().clientHeight - by;
			scroller().dispatchEvent(new Event('scroll'));
			await frame();
		};
		await scrollUp(12);
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect(atEnd()).toBe(true);
		// Further up it no longer follows, and while some of the latest message
		// is in view there is no button to it.
		const latest = messages().at(-1)!.getBoundingClientRect().height;
		await scrollUp(latest / 2 + 30);
		await frame();
		expect(button.hidden).toBe(true);
		const top = scroller().scrollTop;
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nog een'));
		await vi.waitFor(() => expect(button.hidden).toBe(false));
		expect([scroller().scrollTop, button.querySelector('nldd-button')?.getAttribute('text')]).toEqual([top, '1 nieuw bericht']);
	});

	it('stops at the start of a message of someone else that does not fit, as it comes or as it grows, and not for your own', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		await vi.waitFor(() => expect(atEnd()).toBe(true));
		const start = (message: HTMLElement) => Math.round(message.getBoundingClientRect().top - scroller().getBoundingClientRect().top - parseFloat(getComputedStyle(scroller()).paddingTop));
		// Complete as it comes.
		el.insertAdjacentHTML('beforeend', `<nldd-message author="Bram"><p style="height: 500px; margin: 0">Lang</p></nldd-message>`);
		await frame();
		await frame();
		expect(start(messages().at(-1)!)).toBe(0);
		// An answer that grows: followed while it fits, then held at its start.
		el.scrollToLatest();
		await vi.waitFor(() => expect(atEnd()).toBe(true));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy><p style="height: 100px; margin: 0">Begin</p></nldd-message>');
		await frame();
		await frame();
		const answer = messages().at(-1)!;
		expect(atEnd()).toBe(true);
		for (const height of [200, 400, 600]) {
			answer.querySelector('p')!.style.height = `${height}px`;
			await frame();
			await frame();
		}
		expect(start(answer)).toBe(0);
		// Your own goes to its end.
		el.scrollToLatest();
		await vi.waitFor(() => expect(atEnd()).toBe(true));
		el.insertAdjacentHTML('beforeend', `<nldd-message author="Jij" outgoing><p style="height: 500px; margin: 0">Lang</p></nldd-message>`);
		await vi.waitFor(() => expect(atEnd()).toBe(true));
	});

	describe('a long message that folds', () => {
		const long = (author: string) => `<nldd-message author="${author}" variant="plain">${Array.from({ length: 30 }, (_, i) => `<p style="margin: 0">Regel ${i}</p>`).join('')}</nldd-message>`;
		const more = (message: NLDDMessage) => message.shadowRoot!.querySelector<HTMLElement>('.message__expand-button nldd-button');

		it('keeps the view where it is as it opens at the end, and keeps its button in place as it folds', async () => {
			await make(`${message('Anouk', 'Bericht')}${long('Bram')}`, 'height: 500px');
			const answer = messages().at(-1)!;
			await vi.waitFor(() => expect(more(answer)).not.toBeNull());
			await vi.waitFor(() => expect(atEnd()).toBe(true));
			const line = () => Math.round(answer.querySelectorAll('p')[18].getBoundingClientRect().top);
			const before = line();
			more(answer)!.click();
			await frame();
			await frame();
			expect(line()).toBe(before);
			const button = () => Math.round(more(answer)!.getBoundingClientRect().top);
			scroller().scrollTop = scroller().scrollHeight;
			scroller().dispatchEvent(new Event('scroll'));
			await frame();
			const at = button();
			more(answer)!.click();
			await frame();
			await frame();
			expect(button()).toBe(at);
		});

		it('keeps the view where it is as a message above it folds', async () => {
			await make(`${long('Bram')}${Array.from({ length: 20 }, (_, i) => message('Anouk', `Na ${i}`)).join('')}`, 'height: 500px');
			const answer = messages()[0];
			await vi.waitFor(() => expect(more(answer)).not.toBeNull());
			more(answer)!.click();
			await frame();
			await frame();
			scroller().scrollTop += answer.getBoundingClientRect().bottom - scroller().getBoundingClientRect().top + 40;
			scroller().dispatchEvent(new Event('scroll'));
			await new Promise((resolve) => setTimeout(resolve, 300));
			const after = messages()[3];
			const before = Math.round(after.getBoundingClientRect().top);
			more(answer)!.click();
			await frame();
			await frame();
			await frame();
			expect(Math.round(after.getBoundingClientRect().top)).toBe(before);
		});

		it('opens a folded message it goes to before it scrolls, in one scroll', async () => {
			await make(`${long('Bram').replace('<nldd-message', '<nldd-message id="lang"')}${Array.from({ length: 20 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}`, 'height: 900px');
			const answer = messages()[0];
			await vi.waitFor(() => expect(more(answer)).not.toBeNull());
			await vi.waitFor(() => expect(atEnd()).toBe(true));
			const scrollTo = vi.spyOn(scroller(), 'scrollTo');
			el.goToMessage('lang');
			await vi.waitFor(() => expect(scrollTo).toHaveBeenCalled());
			expect(answer._expanded).toBe(true);
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(scrollTo.mock.calls.length).toBe(1);
		});

		it('counts no answer as new that the view stopped at', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
			await vi.waitFor(() => expect(atEnd()).toBe(true));
			el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy><p style="height: 100px; margin: 0">Begin</p></nldd-message>');
			await frame();
			await frame();
			const answer = messages().at(-1)!;
			answer.querySelector('p')!.style.height = '600px';
			await frame();
			await frame();
			answer.busy = false;
			await frame();
			await frame();
			expect(newCount()).toBe(0);
		});

		it('counts no answer as new that is done as a key scrolls up while the reader reads it', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
			await vi.waitFor(() => expect(atEnd()).toBe(true));
			el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy><p style="height: 100px; margin: 0">Begin</p></nldd-message>');
			await frame();
			await frame();
			const answer = messages().at(-1)!;
			answer.querySelector('p')!.style.height = '600px';
			await frame();
			await frame();
			scroller().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
			scroller().scrollTop -= 40;
			answer.busy = false;
			await new Promise((resolve) => setTimeout(resolve, 150));
			expect(newCount()).toBe(0);
		});

		it('counts a message as new that comes as a key scrolls up, which takes it out of view', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''), 'height: 300px');
			await vi.waitFor(() => expect(atEnd()).toBe(true));
			scroller().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
			el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
			// It comes in view, and the scroll of the key then takes it out of view.
			await Promise.resolve();
			scroller().scrollTop -= 300;
			await new Promise((resolve) => setTimeout(resolve, 150));
			expect(newCount()).toBe(1);
		});
	});

	it('opens at the end of a conversation whose latest message does not fit', async () => {
		await make(`${message('Anouk', 'Bericht')}<nldd-message author="Bram"><p style="height: 600px; margin: 0">Een lang antwoord</p></nldd-message>`);
		await vi.waitFor(() => expect(atEnd()).toBe(true));
	});

	it('leaves a reader of a long latest message at its start as it grows, without a button', async () => {
		await make(`${message('Anouk', 'Bericht')}<nldd-message author="Bram"><p style="height: 600px; margin: 0">Een lang antwoord</p></nldd-message>`);
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!;
		const answer = messages().at(-1)!;
		scroller().scrollTop = answer.offsetTop - 20;
		scroller().dispatchEvent(new Event('scroll'));
		await frame();
		const top = scroller().scrollTop;
		answer.querySelector('p')!.style.height = '800px';
		await frame();
		await frame();
		expect([scroller().scrollTop, button.hidden]).toEqual([top, true]);
	});

	it('asks for older messages near the top, and keeps the view when they come', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		const loadMore = vi.fn();
		el.addEventListener('load-more', loadMore);
		scroller().scrollTop = 100;
		scroller().dispatchEvent(new Event('scroll'));
		expect(loadMore).toHaveBeenCalledTimes(1);
		// Still near the top: not asked again.
		scroller().scrollTop = 90;
		scroller().dispatchEvent(new Event('scroll'));
		expect(loadMore).toHaveBeenCalledTimes(1);
		const first = messages()[0];
		const before = first.getBoundingClientRect().top;
		el.insertAdjacentHTML('afterbegin', message('Bram', 'Ouder 1') + message('Bram', 'Ouder 2'));
		await frame();
		expect(Math.round(first.getBoundingClientRect().top)).toBe(Math.round(before));
	});

	it('goes to your own message when the answer to it comes in at the same moment', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 100;
		await frame();
		el.insertAdjacentHTML('beforeend', message('Jij', 'Vraag', 'outgoing'));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy></nldd-message>');
		// The answer grows in, and the list follows it to the end.
		await vi.waitFor(() => expect(messages().at(-1)!.getAnimations().length).toBe(1));
		await Promise.all(messages().at(-1)!.getAnimations().map((animation) => animation.finished));
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('leaves the reader where they are when something above them grows or goes', async () => {
		await make(Array.from({ length: 20 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 600;
		await frame();
		const view = scroller().getBoundingClientRect().top;
		const read = messages().find((item) => item.getBoundingClientRect().top > view)!;
		const before = read.getBoundingClientRect().top;
		const still = () => expect(Math.abs(read.getBoundingClientRect().top - before)).toBeLessThanOrEqual(1);
		messages()[1].style.paddingBottom = '150px';
		await frame();
		still();
		messages()[0].remove();
		await frame();
		still();
		// What grows below changes nothing.
		const top = scroller().scrollTop;
		messages().at(-1)!.style.paddingBottom = '150px';
		await frame();
		expect(scroller().scrollTop).toBe(top);
	});

	it('asks for older messages past a first child that is hidden', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		onTestFinished(() => { vi.useRealTimers(); });
		el = await fixture<NLDDMessageList>('<nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px"></nldd-message-list>');
		const more = vi.fn();
		el.addEventListener('load-more', more);
		el.innerHTML = `<nldd-message author="Noor" busy hidden></nldd-message>${message('Anouk', 'Een')}`;
		await frame();
		await frame();
		vi.advanceTimersByTime(200);
		expect(more).toHaveBeenCalledTimes(1);
		// It looks for no message, and still says so in the same shape.
		expect((more.mock.calls[0][0] as CustomEvent).detail).toEqual({ id: '' });
	});

	it('asks for older messages until they fill the list, and opens at the latest', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		onTestFinished(() => { vi.useRealTimers(); });
		const rest = async () => {
			await frame();
			await frame();
			vi.advanceTimersByTime(200);
		};
		await make('');
		const more = vi.fn();
		el.addEventListener('load-more', more);
		await rest();
		expect(more).not.toHaveBeenCalled();
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Een') + message('Anouk', 'Twee'));
		await rest();
		expect(more).toHaveBeenCalledTimes(1);
		// Nothing older came: not asked again, also not after the loading.
		el.loadingOlder = true;
		await rest();
		el.loadingOlder = false;
		await rest();
		expect(more).toHaveBeenCalledTimes(1);
		el.insertAdjacentHTML('afterbegin', message('Bram', 'Ouder'));
		await rest();
		expect(more).toHaveBeenCalledTimes(2);
		el.insertAdjacentHTML('afterbegin', Array.from({ length: 12 }, (_, i) => message('Bram', `Ouder ${i}`)).join(''));
		await rest();
		expect(more).toHaveBeenCalledTimes(2);
		expect(atEnd()).toBe(true);
	});

	it('asks again for another conversation the app puts in its place', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		onTestFinished(() => { vi.useRealTimers(); });
		const rest = async () => {
			await frame();
			await frame();
			vi.advanceTimersByTime(200);
		};
		await make('');
		const more = vi.fn();
		el.addEventListener('load-more', more);
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Een'));
		await rest();
		expect(more).toHaveBeenCalledTimes(1);
		const other = document.createElement('div');
		other.innerHTML = message('Bram', 'Twee');
		el.replaceChildren(...other.children);
		await rest();
		expect(more).toHaveBeenCalledTimes(2);
	});

	it('scrolls by itself with scrollable and a height of its own, also while its messages still fit', async () => {
		const wrap = await fixture<HTMLElement>(`<div><div style="height: 400px"></div><nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px">${message('Anouk', 'Hallo')}</nldd-message-list><div style="height: 2000px"></div></div>`);
		el = wrap.querySelector('nldd-message-list')!;
		for (let i = 0; i < 4; i++) await frame();
		expect(window.scrollY).toBe(0);
		expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__go-to-latest-button')!.hidden).toBe(true);
		el.insertAdjacentHTML('beforeend', message('Jij', 'Dag', 'outgoing'));
		await frame();
		expect(window.scrollY).toBe(0);
		cleanup(wrap);
	});

	it('grows with its messages without scrollable, and leaves the scrolling to the page', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		onTestFinished(() => { vi.useRealTimers(); });
		const rest = async () => {
			await frame();
			await frame();
			vi.advanceTimersByTime(200);
		};
		const many = Array.from({ length: 8 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('');
		const wrap = await fixture<HTMLElement>(`<div><div style="height: 400px"></div><nldd-message-list accessible-label="Gesprek">${many}</nldd-message-list><div style="height: 2000px"></div></div>`);
		el = wrap.querySelector('nldd-message-list')!;
		const more = vi.fn();
		el.addEventListener('load-more', more);
		for (let i = 0; i < 4; i++) await frame();
		expect(el.getBoundingClientRect().height).toBeGreaterThan(480);
		expect(scroller().scrollHeight).toBeLessThanOrEqual(scroller().clientHeight + 1);
		expect([scroller().hasAttribute('tabindex'), el.shadowRoot!.querySelector('.message-list__go-to-latest-button')]).toEqual([false, null]);
		// No fade, which would cut off the hover surface and focus ring of the first message.
		expect(getComputedStyle(scroller()).maskImage).toBe('none');
		expect(messages().map((m) => m.continued)).toEqual([false, true, true, true, true, true, true, true]);
		el.insertAdjacentHTML('beforeend', message('Jij', 'Dag', 'outgoing'));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Hoi'));
		await rest();
		expect([window.scrollY, more.mock.calls.length]).toEqual([0, 0]);
		expect(announcer()).toContain('Bram: Hoi');
		cleanup(wrap);
	});

	it('goes to the latest message without scrollable, past one that is hidden', async () => {
		await make(`${Array.from({ length: 30 }, (_, i) => message('Anouk', `${i}`)).join('')}<nldd-message author="Bram" busy hidden></nldd-message>`, '');
		el.scrollable = false;
		await frame();
		const scroll = vi.spyOn(messages().at(-2)!, 'scrollIntoView');
		el.scrollToLatest();
		expect(scroll).toHaveBeenCalledOnce();
	});

	it('scrolls the page to a quoted message without scrollable', async () => {
		el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek">${message('Anouk', 'Hallo', 'id="eerste"')}${message('Bram', 'Dag')}</nldd-message-list>`);
		await frame();
		const first = messages()[0];
		const scrolled = vi.spyOn(first, 'scrollIntoView');
		el.goToMessage('eerste');
		expect(scrolled).toHaveBeenCalledWith(expect.objectContaining({ block: 'center' }));
	});

	it('announces what an answer of someone else does while it comes in, not more than every three seconds', async () => {
		await make(message('Anouk', 'Een'));
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		onTestFinished(() => { vi.useRealTimers(); });
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy busy-text="Leest je vraag…"></nldd-message>');
		await frame();
		expect(announcer()).toBe('Assistent: Leest je vraag…');
		const answer = messages().at(-1)!;
		answer.busyText = 'Raadpleegt het Handelsregister…';
		await answer.updateComplete;
		answer.busyText = 'Raadpleegt de Belastingdienst…';
		await answer.updateComplete;
		await frame();
		expect(announcer()).toBe('Assistent: Leest je vraag…');
		// Only the latest, once the wait is over.
		vi.advanceTimersByTime(3000);
		await frame();
		expect(announcer()).toBe('Assistent: Raadpleegt de Belastingdienst…');
		// Not once the answer is done.
		vi.advanceTimersByTime(3000);
		answer.busy = false;
		answer.busyText = 'Klaar';
		await answer.updateComplete;
		await frame();
		expect(announcer()).not.toContain('Klaar');
	});

	it('empties the region once a message was said, so the virtual cursor does not hear it again', async () => {
		await make(message('Anouk', 'Een'));
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			el.insertAdjacentHTML('beforeend', message('Bram', 'Hoi daar'));
			await vi.waitFor(() => expect(announcer()).toBe('Bram: Hoi daar'));
			vi.advanceTimersByTime(SAID_FOR_MS);
			await el.updateComplete;
			expect(announcer()).toBe('');
		} finally {
			vi.useRealTimers();
		}
	});

	it('empties the region after a move too', async () => {
		await make(message('Anouk', 'Een'));
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			el.insertAdjacentHTML('beforeend', message('Bram', 'Hoi daar'));
			await vi.waitFor(() => expect(announcer()).toBe('Bram: Hoi daar'));
			el.parentElement!.append(el);
			vi.advanceTimersByTime(SAID_FOR_MS);
			await el.updateComplete;
			expect(announcer()).toBe('');
		} finally {
			vi.useRealTimers();
		}
	});

	it('announces a new message of someone else, not your own or older ones', async () => {
		await make(message('Anouk', 'Een'));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Hoi daar'));
		await frame();
		expect(announcer()).toBe('Bram: Hoi daar');
		el.insertAdjacentHTML('beforeend', message('Jij', 'Mijn eigen', 'outgoing'));
		await frame();
		expect(announcer()).toBe('Bram: Hoi daar');
		el.insertAdjacentHTML('afterbegin', message('Anouk', 'Ouder'));
		await frame();
		expect(announcer()).toBe('Bram: Hoi daar');
	});

	it('makes the same words of a second message new for VoiceOver, with a no-break space', async () => {
		await make(message('Anouk', 'Een'));
		const said = () => el.shadowRoot!.querySelector('.message-list__announcer')!.textContent!.replace(/^\s+|[ \n\t]+$/g, '');
		const texts: string[] = [];
		for (const text of ['Oké', 'Oké', 'Oké']) {
			el.insertAdjacentHTML('beforeend', message('Bram', text));
			await frame();
			await frame();
			texts.push(said());
		}
		expect(texts).toEqual(['Bram: Oké', 'Bram: Oké\u00a0', 'Bram: Oké']);
	});

	it('puts each announcement in new elements, so a text the region already showed is said again', async () => {
		await make(message('Anouk', 'Een'));
		const region = el.shadowRoot!.querySelector('.message-list__announcer')!;
		el.insertAdjacentHTML('beforeend', message('Bram', 'Ja'));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Klopt'));
		await frame();
		await frame();
		const before = [...region.children];
		expect(before.map((p) => p.textContent)).toEqual(['Bram: Ja', 'Bram: Klopt']);
		el.insertAdjacentHTML('beforeend', message('Bram', 'Ja'));
		await frame();
		await frame();
		// A screen reader says what is added to a live region: a kept element with the same text is not.
		expect([...region.children].map((p) => [p.textContent, before.includes(p)])).toEqual([['Bram: Ja', false]]);
	});

	it('says of a new message the role of its author, and that an AI made it, as its header does', async () => {
		await make(message('Anouk', 'Een'));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" ai><nldd-text>Antwoord</nldd-text></nldd-message>');
		await frame();
		expect(announcer()).toBe('Assistent, Gemaakt met AI: Antwoord');
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram" author-role="Beheerder" busy busy-text="Zoekt de regels op"></nldd-message>');
		await frame();
		await vi.waitFor(() => expect(announcer()).toBe('Bram, Beheerder: Zoekt de regels op'));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Hulp" author-role="Assistent" ai><nldd-text>Klaar</nldd-text></nldd-message>');
		await vi.waitFor(() => expect(announcer()).toBe('Hulp, Assistent, Gemaakt met AI: Klaar'));
	});

	// A move is a removal and an add in the same batch: the message was there.
	it('announces no hidden message, and says of a deleted one that it is', async () => {
		await make(message('Anouk', 'Een'));
		el.insertAdjacentHTML('beforeend', message('Bram', 'Weg', 'hidden') + message('Noor', 'geheim', 'deleted'));
		await frame();
		await frame();
		expect(announcer().replace(/\s+/g, ' ')).toBe('Noor: Dit bericht is verwijderd');
	});

	it('takes a message moved within the list as no news, but groups again', async () => {
		await make([
			message('Jij', 'Van mij', 'outgoing'),
			message('Anouk', 'Eerst'),
			message('Bram', 'Hoi'),
			...Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)),
		].join(''));
		const [own, , bram, next] = messages();
		// Read back to the message after those that move: the view keeps it in place.
		scroller().scrollTop = next.offsetTop;
		await frame();
		const top = (): number => Math.round(next.getBoundingClientRect().top - scroller().getBoundingClientRect().top);
		const before = top();
		expect(next.continued).toBe(false);
		el.append(bram);
		await frame();
		expect([announcer(), newCount(), next.continued, top(), atEnd()]).toEqual(['', 0, true, before, false]);
		// Your own message pulls the view to the end only as it comes in.
		el.append(own);
		await frame();
		await frame();
		expect([top(), atEnd()]).toEqual([before, false]);
	});

	it('keeps the message at the top in place when the app puts older messages in front of all of them at once', async () => {
		await make(Array.from({ length: 12 }, (_, i) => message(i % 2 ? 'Bram' : 'Anouk', `Bericht ${i}`)).join(''));
		const [, , top] = messages();
		scroller().scrollTop = top.offsetTop;
		await frame();
		const at = (element: Element): number => Math.round(element.getBoundingClientRect().top - scroller().getBoundingClientRect().top);
		const before = at(top);
		const template = document.createElement('template');
		template.innerHTML = Array.from({ length: 4 }, (_, i) => message('Bram', `Ouder ${i}`)).join('');
		el.replaceChildren(...template.content.children, ...el.children);
		await frame();
		await frame();
		expect([at(top), atEnd()]).toEqual([before, false]);
	});

	it('keeps the place past a hidden first child, with the top of the list above the page', async () => {
		await make(`<nldd-message-list-marker variant="new" hidden></nldd-message-list-marker>${Array.from({ length: 12 }, (_, i) => message(i % 2 ? 'Bram' : 'Anouk', `Bericht ${i}`)).join('')}`, 'height: 300px; position: relative; top: -100px');
		const [, , top] = messages();
		scroller().scrollTop = top.offsetTop;
		await frame();
		const at = (element: Element): number => Math.round(element.getBoundingClientRect().top - scroller().getBoundingClientRect().top);
		const before = at(top);
		const template = document.createElement('template');
		template.innerHTML = Array.from({ length: 4 }, (_, i) => message('Bram', `Ouder ${i}`)).join('');
		el.prepend(...template.content.children);
		await frame();
		await frame();
		expect([at(top), atEnd()]).toEqual([before, false]);
	});

	it('keeps the message at the top in place when the app puts a message under it in a new render', async () => {
		await make(Array.from({ length: 12 }, (_, i) => message(i % 2 ? 'Bram' : 'Anouk', `Bericht ${i}`)).join(''));
		const [, , top] = messages();
		scroller().scrollTop = top.offsetTop;
		await frame();
		const at = (element: Element): number => Math.round(element.getBoundingClientRect().top - scroller().getBoundingClientRect().top);
		const before = at(top);
		const template = document.createElement('template');
		template.innerHTML = message('Bram', 'Tussen');
		const children = [...el.children];
		el.replaceChildren(...children.slice(0, 3), ...template.content.children, ...children.slice(3));
		await frame();
		await frame();
		expect([at(top), atEnd()]).toEqual([before, false]);
	});

	it('announces each of the messages that come in at the same moment, not a conversation that opens', async () => {
		await make('');
		el.append(...['Een', 'Twee'].map((text) => Object.assign(document.createElement('nldd-message'), { author: 'Anouk', textContent: text })));
		await frame();
		expect(announcer()).toBe('');
		for (const text of ['Drie', 'Vier']) el.insertAdjacentHTML('beforeend', message('Bram', text));
		await frame();
		const said = [...el.shadowRoot!.querySelectorAll('.message-list__announcer p')].map((item) => item.textContent);
		expect(said).toEqual(['Bram: Drie', 'Bram: Vier']);
	});

	it('announces no first message in an empty list, with or without a marker before it', async () => {
		await make('');
		el.insertAdjacentHTML('beforeend', message('Bram', 'Eerste'));
		await frame();
		expect([announcer(), newCount()]).toEqual(['', 0]);
		cleanup(el);
		await make('');
		el.insertAdjacentHTML('beforeend', `<nldd-message-list-marker text="Vandaag"></nldd-message-list-marker>${message('Bram', 'Eerste')}`);
		await frame();
		expect([announcer(), newCount()]).toEqual(['', 0]);
		el.insertAdjacentHTML('beforeend', message('Bram', 'Tweede'));
		await frame();
		expect(announcer()).toBe('Bram: Tweede');
	});

	it('takes messages that come before someone who is typing alone as older, and announces what they type', async () => {
		await make('<nldd-message author="Bram" busy></nldd-message>');
		const typing = messages()[0];
		el.insertAdjacentHTML('afterbegin', message('Bram', 'Ouder'));
		await frame();
		expect([announcer(), newCount()]).toEqual(['', 0]);
		el.insertAdjacentHTML('afterbegin', message('Anouk', 'Nog ouder') + message('Jij', 'Ook ouder', 'outgoing'));
		await frame();
		expect([announcer(), newCount()]).toEqual(['', 0]);
		typing.textContent = 'Hallo';
		typing.busy = false;
		await frame();
		expect(announcer()).toBe('Bram: Hallo');
	});

	it('announces an answer once, when it is done', async () => {
		await make(message('Jij', 'Vraag', 'outgoing'));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Assistent" busy></nldd-message>');
		await frame();
		expect(announcer()).toBe('');
		const answer = messages()[1];
		answer.textContent = 'Het antwoord';
		await frame();
		expect(announcer()).toBe('');
		answer.busy = false;
		await frame();
		expect(announcer()).toBe('Assistent: Het antwoord');
	});

	it('reads the text an element in the message draws itself', async () => {
		await import('../../content/text/text.js');
		await make(message('Anouk', 'Een'));
		el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram"><span slot="avatar">B</span><nldd-text text="Uit een attribuut"></nldd-text></nldd-message>');
		await frame();
		expect(announcer()).toBe('Bram: Uit een attribuut');
	});

	it('shows an indicator while older messages load', async () => {
		await make(message('Anouk', 'Een'));
		el.loadingOlder = true;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('nldd-activity-indicator')!.getAttribute('text')).toBe('Oudere berichten laden');
	});

	it('goes to the latest when asked before it has rendered, instead of to the new messages', async () => {
		const list = document.createElement('nldd-message-list');
		expect(() => list.scrollToLatest()).not.toThrow();
		list.style.height = '300px';
		list.scrollable = true;
		const many = Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('');
		list.innerHTML = `${many}<nldd-message-list-marker variant="new"></nldd-message-list-marker>${many}`;
		el = await fixture<NLDDMessageList>('<nldd-message-list></nldd-message-list>');
		el.replaceWith(list);
		el = list;
		await frame();
		await frame();
		expect(atEnd()).toBe(true);
	});

	it('goes where the app asked while it was not shown', async () => {
		const many = Array.from({ length: 20 }, (_, i) => message('Anouk', `Bericht ${i}`, `id="b${i}"`)).join('');
		await make(many);
		const pane = el.parentElement!;
		pane.style.display = 'none';
		await frame();
		el.goToMessage('b2');
		await frame();
		pane.style.display = '';
		const box = (element: Element) => element.getBoundingClientRect();
		await vi.waitFor(() => {
			expect(box(messages()[2]).top).toBeGreaterThanOrEqual(box(scroller()).top);
			expect(box(messages()[2]).bottom).toBeLessThanOrEqual(box(scroller()).bottom);
		});
		pane.style.display = 'none';
		await frame();
		el.scrollToLatest();
		await frame();
		pane.style.display = '';
		await vi.waitFor(() => expect(atEnd()).toBe(true));
	});

	it('lets a reader scroll up while an answer grows with every frame', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('') + '<nldd-message author="AI" ai busy><p>Antwoord</p></nldd-message>');
		expect(atEnd()).toBe(true);
		const answer = messages().at(-1)!;
		const grow = setInterval(() => answer.insertAdjacentHTML('beforeend', '<p style="height: 20px; margin: 0">Regel</p>'), 40);
		const left = (): number => scroller().scrollHeight - scroller().clientHeight - scroller().scrollTop;
		await new Promise((resolve) => setTimeout(resolve, 200));
		// A line can be in that the list follows in the next frame.
		expect(left()).toBeLessThanOrEqual(40);
		for (let i = 0; i < 6; i++) {
			scroller().dispatchEvent(new WheelEvent('wheel', { deltaY: -40, bubbles: true, composed: true }));
			scroller().scrollTop -= 40;
			await new Promise((resolve) => setTimeout(resolve, 40));
		}
		const place = scroller().scrollTop;
		await new Promise((resolve) => setTimeout(resolve, 400));
		clearInterval(grow);
		expect(scroller().scrollTop).toBeCloseTo(place, -1);
		expect(atEnd()).toBe(false);
	});

	it.each([['ArrowUp', false], [' ', true]])('lets go of the end at a key up (%j, Shift %s), also when the browser drops its scroll as an answer grows', async (key, shiftKey) => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('') + '<nldd-message author="AI" ai busy><p>Antwoord</p></nldd-message>');
		const answer = messages().at(-1)!;
		const grow = setInterval(() => answer.insertAdjacentHTML('beforeend', '<p style="height: 20px; margin: 0">Regel</p>'), 30);
		await new Promise((resolve) => setTimeout(resolve, 200));
		const place = scroller().scrollTop;
		// As Safari does: the key comes, its scroll does not.
		scroller().dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, composed: true }));
		await new Promise((resolve) => setTimeout(resolve, 600));
		clearInterval(grow);
		expect(scroller().scrollTop).toBeCloseTo(place, -1);
		expect(atEnd()).toBe(false);
	});

	it('follows again after a key up when nothing scrolls and nothing comes', async () => {
		await make(message('Anouk', 'Kort'));
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
		onTestFinished(() => { vi.useRealTimers(); });
		scroller().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
		vi.advanceTimersByTime(400);
		vi.useRealTimers();
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Nog een'));
		await vi.waitFor(() => expect(atEnd()).toBe(true));
	});

	it('follows a message that does not fit after a key up when nothing scrolled yet', async () => {
		await make(`${message('Anouk', 'Kort')}${message('Bram', 'Ook kort')}`);
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
		onTestFinished(() => { vi.useRealTimers(); });
		scroller().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
		vi.advanceTimersByTime(400);
		vi.useRealTimers();
		el.insertAdjacentHTML('beforeend', `<nldd-message author="Bram"><p style="height: 1200px; margin: 0">Lang</p></nldd-message>`);
		// To its start, as it does not fit.
		const start = () => Math.round(messages().at(-1)!.getBoundingClientRect().top - scroller().getBoundingClientRect().top - parseFloat(getComputedStyle(scroller()).paddingTop));
		await vi.waitFor(() => expect([scroller().scrollTop > 0, start()]).toEqual([true, 0]));
	});

	it('keeps following after a key up in a popover of a message, which scrolls nothing', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		await vi.waitFor(() => expect([scroller().scrollTop > 0, atEnd()]).toEqual([true, true]));
		const popover = document.createElement('div');
		popover.popover = 'manual';
		popover.textContent = 'Emoji';
		messages().at(-1)!.append(popover);
		popover.showPopover();
		popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
		popover.hidePopover();
		popover.remove();
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(atEnd()).toBe(true);
	});

	describe('a quote that links to a message', () => {
		const quoted = (id: string) => `<nldd-message id="${id}" author="Anouk">Wie pakt het op?</nldd-message>`;
		const reply = (id: string) => `<nldd-message author="Bram" outgoing><nldd-message-quote slot="quote" author="Anouk" text="Wie pakt het op?" href="#${id}"></nldd-message-quote>Ik.</nldd-message>`;
		const link = () => messages().at(-1)!.querySelector('nldd-message-quote')!.shadowRoot!.querySelector('a')!;
		const deepActive = (): Element | null => {
			let active: Element | null = document.activeElement;
			while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
			return active;
		};

		it('scrolls to it, puts the focus on it and rings it for a moment', async () => {
			await make([quoted('vraag'), ...Array.from({ length: 12 }, (_, i) => message('Anouk', `Bericht ${i}`)), reply('vraag')].join(''));
			const target = messages()[0];
			await messages().at(-1)!.querySelector('nldd-message-quote')!.updateComplete;
			expect(atEnd()).toBe(true);
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
			try {
				link().click();
				await target.updateComplete;
				const article = target.shadowRoot!.querySelector('.message')!;
				expect(article.classList.contains('is-pointed')).toBe(true);
				expect(deepActive()).toBe(article);
				vi.advanceTimersByTime(2000);
				await target.updateComplete;
				expect(article.classList.contains('is-pointed')).toBe(false);
			} finally {
				vi.useRealTimers();
			}
			await vi.waitFor(() => expect(target.getBoundingClientRect().top).toBeGreaterThanOrEqual(scroller().getBoundingClientRect().top - 1));
			expect(atEnd()).toBe(false);
			// Tab comes back into the list there; the last message is no stop now.
			(document.activeElement as HTMLElement).blur();
			await target.updateComplete;
			await messages().at(-1)!.updateComplete;
			expect(target.shadowRoot!.querySelector('.message')!.getAttribute('tabindex')).toBe('0');
			expect(messages().at(-1)!.shadowRoot!.querySelector('.message')!.hasAttribute('tabindex')).toBe(false);
		});

		it('leaves a click that opens the link elsewhere to the browser', async () => {
			await make([quoted('vraag'), reply('vraag')].join(''));
			await messages().at(-1)!.querySelector('nldd-message-quote')!.updateComplete;
			const click = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, metaKey: true });
			link().addEventListener('click', (event) => event.preventDefault(), { once: true });
			link().dispatchEvent(click);
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(false);
		});

		it('asks for older messages until the one it links to is there', async () => {
			await make(reply('vraag'));
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => asked.push((event as CustomEvent).detail));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			expect(asked).toEqual([{ id: 'vraag' }]);
			el.insertAdjacentHTML('afterbegin', message('Anouk', 'Ouder'));
			await vi.waitFor(() => expect(asked).toEqual([{ id: 'vraag' }, { id: 'vraag' }]));
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await vi.waitFor(() => expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(true));
			expect(asked.length).toBe(2);
		});

		it('stops looking once the reader scrolls themselves', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('') + reply('vraag'));
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => asked.push((event as CustomEvent).detail));
			await messages().at(-1)!.querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			expect(asked).toEqual([{ id: 'vraag' }]);
			scroller().dispatchEvent(new WheelEvent('wheel', { bubbles: true, composed: true, deltaY: -100 }));
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await frame();
			await frame();
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(false);
		});

		it('stops looking once the reader sends a message or goes to the latest', async () => {
			for (const leave of [() => el.insertAdjacentHTML('beforeend', message('Bram', 'Van mij', 'outgoing')), () => el.scrollToLatest()]) {
				await make(Array.from({ length: 8 }, (_, i) => message('Anouk', `${i}`)).join(''));
				el.goToMessage('ouder');
				leave();
				await frame();
				el.insertAdjacentHTML('afterbegin', message('Anouk', 'Ouder', 'id="ouder"'));
				await frame();
				await new Promise((resolve) => setTimeout(resolve, 400));
				expect(document.activeElement?.id).not.toBe('ouder');
				expect(atEnd()).toBe(true);
				cleanup(el);
			}
		});

		it('asks again for older messages that come after a template, as Alpine renders them', async () => {
			await make(`<template></template>${reply('vraag')}`);
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => asked.push((event as CustomEvent).detail));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			expect(asked).toEqual([{ id: 'vraag' }]);
			el.querySelector('template')!.insertAdjacentHTML('afterend', message('Anouk', 'Ouder'));
			await vi.waitFor(() => expect(asked).toEqual([{ id: 'vraag' }, { id: 'vraag' }]));
		});

		it('stops looking after a key that scrolls', async () => {
			await make(reply('vraag'));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			scroller().dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true, composed: true }));
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await frame();
			await frame();
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(false);
		});

		it('stops looking after an arrow key on a link in a message, which scrolls the list', async () => {
			await make(reply('vraag'));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			const other = document.createElement('a');
			other.href = '#elders';
			messages()[0].append(other);
			other.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await frame();
			await frame();
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(false);
		});

		it('keeps looking after a key that a field in a message takes', async () => {
			await make(reply('vraag'));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			const field = document.createElement('textarea');
			messages()[0].append(field);
			for (const key of [' ', 'ArrowDown']) field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await vi.waitFor(() => expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(true));
		});

		it('stops looking when a batch brings no older messages', async () => {
			await make(reply('vraag'));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			el.loadingOlder = true;
			await el.updateComplete;
			el.loadingOlder = false;
			await el.updateComplete;
			// Arrives later, on its own: no jump.
			el.insertAdjacentHTML('afterbegin', quoted('vraag'));
			await frame();
			await frame();
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(false);
		});

		it('stops looking when another conversation takes its place', async () => {
			await make(reply('vraag'));
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => asked.push((event as CustomEvent).detail));
			await messages()[0].querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			expect(asked).toEqual([{ id: 'vraag' }]);
			el.replaceChildren();
			el.insertAdjacentHTML('beforeend', message('Anouk', 'Ander gesprek'));
			await frame();
			await frame();
			el.insertAdjacentHTML('afterbegin', message('Anouk', 'Ouder'));
			await frame();
			await frame();
			expect(asked.filter((detail) => (detail as { id?: string } | null)?.id === 'vraag')).toEqual([{ id: 'vraag' }]);
		});

		const others = Array.from({ length: 12 }, (_, i) => message('Bram', `Ander gesprek ${i}`));
		const pointed = (target: NLDDMessage): boolean => target.shadowRoot!.querySelector('.message')!.classList.contains('is-pointed');
		const inView = (target: Element): boolean => {
			const view = scroller().getBoundingClientRect();
			const { top, bottom } = target.getBoundingClientRect();
			return top >= view.top - 1 && bottom <= view.bottom + 1;
		};

		it('goes to a message in another conversation the app opens at it', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
			expect(atEnd()).toBe(true);
			const template = document.createElement('template');
			template.innerHTML = [quoted('vraag'), ...others].join('');
			el.replaceChildren(...template.content.children);
			el.goToMessage('vraag');
			const target = messages()[0];
			await vi.waitFor(() => expect(pointed(target)).toBe(true));
			await vi.waitFor(() => expect(inView(target)).toBe(true));
			// Stays there as the messages settle.
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(inView(target)).toBe(true);
			expect(atEnd()).toBe(false);
		});

		it('goes to a message that loads later, when the app asks before the list has drawn', async () => {
			const parent = await fixture<HTMLElement>('<div></div>');
			el = document.createElement('nldd-message-list');
			el.style.height = '300px';
			el.scrollable = true;
			el.innerHTML = '<nldd-message author="Noor" busy hidden></nldd-message>';
			parent.append(el);
			el.goToMessage('vraag');
			await new Promise((resolve) => setTimeout(resolve, 100));
			el.insertAdjacentHTML('afterbegin', [...others.slice(0, 6), quoted('vraag'), ...others].join(''));
			const target = messages()[6];
			await vi.waitFor(() => expect(pointed(target)).toBe(true));
			await vi.waitFor(() => expect(inView(target)).toBe(true));
			expect(atEnd()).toBe(false);
		});

		it('goes to a message in a conversation it showed before, and forgets the count of the one it leaves', async () => {
			await make([quoted('vraag'), ...others].join(''));
			await frame();
			const before = [...el.children];
			const template = document.createElement('template');
			template.innerHTML = Array.from({ length: 12 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('');
			el.replaceChildren(...template.content.children);
			await frame();
			await frame();
			scroller().scrollTop = 0;
			await frame();
			await frame();
			el.insertAdjacentHTML('beforeend', message('Anouk', 'Nieuw'));
			await frame();
			const count = (): string => el.shadowRoot!.querySelector('.message-list__go-to-latest-button > *')?.getAttribute('text') ?? '';
			expect(count()).toContain('1');
			el.replaceChildren(...before);
			el.goToMessage('vraag');
			const target = messages()[0];
			await vi.waitFor(() => expect(pointed(target)).toBe(true));
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(inView(target)).toBe(true);
			expect(atEnd()).toBe(false);
			expect(count()).not.toMatch(/\d/);
		});

		describe('while something changes size on the way', () => {
			const arrives = async (target: NLDDMessage): Promise<void> => {
				await vi.waitFor(() => expect(inView(target)).toBe(true), { timeout: 3000 });
				await new Promise((resolve) => setTimeout(resolve, 400));
				expect(inView(target)).toBe(true);
				expect(atEnd()).toBe(false);
			};
			const conversation = [message('Bram', 'Eerst'), message('Bram', 'Daarna'), quoted('vraag'), ...others].join('');

			it('goes on past an answer that is still coming', async () => {
				await make(conversation);
				expect(atEnd()).toBe(true);
				const answer = messages().at(-1)!.querySelector('p')!;
				let height = 60;
				const grow = setInterval(() => { answer.style.height = `${height += 6}px`; }, 33);
				el.goToMessage('vraag');
				await new Promise((resolve) => setTimeout(resolve, 1000));
				clearInterval(grow);
				await arrives(messages()[2]);
			});

			it('goes on past someone who starts to type', async () => {
				await make(conversation);
				el.goToMessage('vraag');
				await new Promise((resolve) => setTimeout(resolve, 30));
				el.insertAdjacentHTML('beforeend', '<nldd-message author="Bram" busy></nldd-message>');
				await arrives(messages()[2]);
			});

			it('goes on to where the message is once something above it grew', async () => {
				await make(conversation);
				el.goToMessage('vraag');
				await new Promise((resolve) => setTimeout(resolve, 60));
				messages()[0].querySelector('p')!.style.height = '500px';
				await arrives(messages()[2]);
			});

			it('lets the reader who scrolls stop it, and stays there', async () => {
				await make(conversation);
				el.goToMessage('vraag');
				el.dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
				scroller().scrollTo({ top: 400, behavior: 'instant' });
				await new Promise((resolve) => setTimeout(resolve, 500));
				expect(scroller().scrollTop).toBe(400);
			});
		});

		it('goes to a message in a short conversation it showed before', async () => {
			await make([quoted('vraag'), ...others.slice(0, 6)].join(''));
			const before = [...el.children];
			const template = document.createElement('template');
			template.innerHTML = Array.from({ length: 20 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('');
			el.replaceChildren(...template.content.children);
			await frame();
			await frame();
			el.replaceChildren(...before);
			el.goToMessage('vraag');
			// Nothing to scroll from in another conversation: it is there at once.
			await frame();
			expect(inView(messages()[0])).toBe(true);
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(inView(messages()[0])).toBe(true);
		});

		it('goes to the message once the list is in the page, and asks for nothing until then', async () => {
			const wrapper = document.createElement('div');
			wrapper.innerHTML = `<nldd-message-list accessible-label="Gesprek" scrollable style="height: 300px">${[quoted('vraag'), ...others].join('')}</nldd-message-list>`;
			el = wrapper.firstElementChild as NLDDMessageList;
			// Only frames the list asks for: something an earlier test left may ask too.
			const original = window.requestAnimationFrame;
			let asked = 0;
			const next = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
				if (/message-list\.ts\b/.test(new Error().stack ?? '')) asked++;
				return original.call(window, callback);
			});
			el.goToMessage('vraag');
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(asked).toBe(0);
			next.mockRestore();
			document.body.append(wrapper);
			await vi.waitFor(() => expect(pointed(messages()[0])).toBe(true));
			await vi.waitFor(() => expect(inView(messages()[0])).toBe(true));
		});

		it('asks once more for a message that is not in the batch, however many times the app adds to it', async () => {
			await make(others.join(''));
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => {
				if ((event as CustomEvent<{ id?: string } | null>).detail?.id) asked.push(event);
			});
			el.goToMessage('vraag');
			expect(asked).toHaveLength(1);
			for (let i = 0; i < 4; i++) {
				el.insertAdjacentHTML('afterbegin', message('Anouk', `Ouder ${i}`));
				await Promise.resolve();
			}
			await frame();
			expect(asked).toHaveLength(2);
		});

		it('waits for the other messages to draw before it goes to one that has', async () => {
			await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
			const drawn = await fixture<NLDDMessage>(quoted('vraag'));
			const template = document.createElement('template');
			template.innerHTML = others.join('');
			el.replaceChildren(drawn, ...template.content.children);
			el.goToMessage('vraag');
			await vi.waitFor(() => expect(pointed(drawn)).toBe(true));
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(inView(drawn)).toBe(true);
			expect(atEnd()).toBe(false);
		});

		it('goes to a message the app asked for before the list had any', async () => {
			await make('');
			const asked: unknown[] = [];
			el.addEventListener('load-more', (event) => asked.push((event as CustomEvent).detail));
			el.goToMessage('vraag');
			expect(asked).toEqual([{ id: 'vraag' }]);
			el.insertAdjacentHTML('beforeend', [quoted('vraag'), ...others].join(''));
			const target = messages()[0];
			await vi.waitFor(() => expect(pointed(target)).toBe(true));
			await vi.waitFor(() => expect(inView(target)).toBe(true));
			// Stays there as the messages settle.
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(inView(target)).toBe(true);
			expect(atEnd()).toBe(false);
			expect(asked.filter((detail) => (detail as { id?: string } | null)?.id === 'vraag')).toEqual([{ id: 'vraag' }]);
		});

		it('goes to an id that is no valid escape as it is written', async () => {
			await make([quoted('100%'), reply('100%')].join(''));
			await messages().at(-1)!.querySelector('nldd-message-quote')!.updateComplete;
			link().click();
			await messages()[0].updateComplete;
			expect(messages()[0].shadowRoot!.querySelector('.message')!.classList.contains('is-pointed')).toBe(true);
		});
	});
});
