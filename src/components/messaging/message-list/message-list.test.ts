import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup } from '../../../test-utils.js';
import './message-list.js';
import '../../layout/page/page.js';
import '../message/message.js';
import '../../layout/divider/divider.js';
import type { NLDDMessageList } from './message-list.js';
import type { NLDDMessage } from '../message/message.js';

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

function message(author: string, text: string, attrs = ''): string {
	return `<nldd-message author="${author}" ${attrs}><p style="height: 60px; margin: 0">${text}</p></nldd-message>`;
}

describe('nldd-message-list', () => {
	let el: NLDDMessageList;

	afterEach(() => {
		if (el) cleanup(el);
	});

	async function make(children: string, style = 'height: 300px'): Promise<NLDDMessageList> {
		el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek" style="${style}">${children}</nldd-message-list>`);
		await frame();
		return el;
	}

	const scroller = (): HTMLElement => el.shadowRoot!.querySelector('.message-list__scroller')!;
	const messages = (): NLDDMessage[] => [...el.querySelectorAll('nldd-message')];
	const announcer = (): string => el.shadowRoot!.querySelector('.message-list__announcer')!.textContent!.trim();
	const atEnd = (): boolean => scroller().scrollHeight - scroller().scrollTop - scroller().clientHeight < 4;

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

	it('starts a new run after a divider, or after five minutes', async () => {
		await make([
			message('Anouk', 'Een', 'datetime="2026-12-10T14:00"'),
			message('Anouk', 'Twee', 'datetime="2026-12-10T14:04"'),
			message('Anouk', 'Drie', 'datetime="2026-12-10T14:20"'),
			'<nldd-divider text="Nieuw" color="accent"></nldd-divider>',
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

		// One that comes in later, one that goes its own way, and one that leaves.
		el.insertAdjacentHTML('beforeend', message('Anouk', 'Vier') + message('Jij', 'Vijf', 'outgoing variant="bubble"'));
		await frame();
		expect(shown()).toEqual(['plain', 'plain', 'plain', 'plain', 'bubble']);
		messages()[2].removeAttribute('variant');
		await frame();
		expect(shown()[2]).toBe('plain');
		const gone = messages()[0];
		el.after(gone);
		await frame();
		expect(gone.shadowRoot!.querySelector('.message--bubble')).not.toBeNull();
		gone.remove();
	});

	it('shows no author beside the bubbles with hide-authors, though it still names them', async () => {
		const avatar = '<span slot="avatar">AV</span>';
		await make([
			`<nldd-message author="Anouk" datetime="2026-12-10T14:00">${avatar}Een</nldd-message>`,
			`<nldd-message author="Anouk" variant="plain">${avatar}Twee</nldd-message>`,
		].join(''));
		const shows = (message: NLDDMessage) => ['author', 'avatar', 'time'].filter((part) => {
			const box = message.shadowRoot!.querySelector(`.message__${part}`)?.getBoundingClientRect();
			return box && box.width > 1;
		});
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

	it('holds the wheel only when it scrolls by itself', async () => {
		await make(message('Anouk', 'Hallo'));
		expect(getComputedStyle(scroller()).overscrollBehaviorY).toBe('auto');
		el.insertAdjacentHTML('beforeend', Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		await frame();
		expect(getComputedStyle(scroller()).overscrollBehaviorY).toBe('contain');
	});

	it('leaves room beside the messages for a surface that runs past the text', async () => {
		el = await fixture<NLDDMessageList>(`<nldd-message-list accessible-label="Gesprek" style="height: 300px; margin: 0 40px; --semantics-list-items-indicator-inline-inset: 8px">${message('Anouk', 'Hallo', 'variant="plain"')}</nldd-message-list>`);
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

	it('leaves a reader who scrolled up where they are, and offers the way back', async () => {
		await make(Array.from({ length: 10 }, (_, i) => message('Anouk', `Bericht ${i}`)).join(''));
		scroller().scrollTop = 250;
		scroller().dispatchEvent(new Event('scroll'));
		await el.updateComplete;
		const button = el.shadowRoot!.querySelector<HTMLElement>('.message-list__latest-button')!;
		expect(button.hidden).toBe(false);
		el.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
		await frame();
		expect(scroller().scrollTop).toBe(250);
		el.scrollToLatest();
		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(atEnd()).toBe(true);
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

	it('scrolls with what it stands in when it has no height of its own', async () => {
		const pane = document.createElement('div');
		pane.style.cssText = 'height: 300px; overflow-y: auto';
		pane.innerHTML = `<nldd-message-list accessible-label="Gesprek">${Array.from({ length: 8 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}</nldd-message-list>`;
		document.body.append(pane);
		const list = pane.querySelector('nldd-message-list')!;
		await list.updateComplete;
		await frame();
		const paneAtEnd = () => pane.scrollHeight - pane.scrollTop - pane.clientHeight < 4;
		try {
			// Opens at the latest message, in the pane around it.
			expect(pane.scrollHeight).toBeGreaterThan(pane.clientHeight);
			expect(paneAtEnd()).toBe(true);
			list.insertAdjacentHTML('beforeend', message('Bram', 'Nieuw'));
			await frame();
			expect(paneAtEnd()).toBe(true);
			// Near the top it asks for more, and the way back shows.
			const more = vi.fn();
			list.addEventListener('load-more', more);
			pane.scrollTop = 0;
			pane.dispatchEvent(new Event('scroll'));
			await list.updateComplete;
			expect(more).toHaveBeenCalledTimes(1);
			expect(list.shadowRoot!.querySelector<HTMLElement>('.message-list__latest-button')!.hidden).toBe(false);
			list.scrollToLatest();
			await frame();
			pane.dispatchEvent(new Event('scroll'));
			await new Promise((resolve) => setTimeout(resolve, 600));
			pane.dispatchEvent(new Event('scroll'));
			expect(paneAtEnd()).toBe(true);
		} finally {
			pane.remove();
		}
	});

	it('stays at the latest message when the footer of its page grows while the document scrolls', async () => {
		const root = document.documentElement;
		// As the shell has it: the root element keeps its height, the page grows in it.
		root.style.height = '100%';
		try {
			const page = await fixture<HTMLElement>(`<nldd-page sticky-footer style="--context-scroll-mode: root"><nldd-message-list accessible-label="Gesprek">${Array.from({ length: 60 }, (_, i) => message('Anouk', `Bericht ${i}`)).join('')}</nldd-message-list><div slot="footer" style="height: 40px"></div></nldd-page>`);
			el = page.querySelector('nldd-message-list')!;
			for (let i = 0; i < 4; i++) await frame();
			const last = messages().at(-1)!;
			const footer = page.querySelector<HTMLElement>('[slot="footer"]')!;
			const gap = () => footer.getBoundingClientRect().top - last.getBoundingClientRect().bottom;
			const before = gap();
			expect(before).toBeGreaterThanOrEqual(0);
			footer.style.height = '140px';
			for (let i = 0; i < 3; i++) await frame();
			expect(gap()).toBeCloseTo(before, 0);
			cleanup(page);
		} finally {
			root.style.height = '';
			root.scrollTop = 0;
		}
	});

	it('scrolls by itself with a height of its own, also while its messages still fit', async () => {
		const wrap = await fixture<HTMLElement>(`<div><div style="height: 400px"></div><nldd-message-list accessible-label="Gesprek" style="height: 300px">${message('Anouk', 'Hallo')}</nldd-message-list><div style="height: 2000px"></div></div>`);
		el = wrap.querySelector('nldd-message-list')!;
		for (let i = 0; i < 4; i++) await frame();
		expect(window.scrollY).toBe(0);
		expect(el.shadowRoot!.querySelector<HTMLElement>('.message-list__latest-button')!.hidden).toBe(true);
		el.insertAdjacentHTML('beforeend', message('Jij', 'Dag', 'outgoing'));
		await frame();
		expect(window.scrollY).toBe(0);
		cleanup(wrap);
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
		el.loading = true;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('nldd-activity-indicator')!.getAttribute('text')).toBe('Oudere berichten laden');
	});
});
