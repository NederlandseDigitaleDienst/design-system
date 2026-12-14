import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './message.js';
import '../../actions/button/button.js';
import '../../layout/container/container.js';
import type { NLDDMessage } from './message.js';

describe('nldd-message', () => {
	let el: NLDDMessage;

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
		const badge = el.shadowRoot!.querySelector('nldd-badge')!;
		expect(badge.getAttribute('text')).toBe('AI');
		expect(badge.getAttribute('accessible-label')).toBe('Gemaakt met AI');
	});

	it('is busy while the answer comes in, with dots until there is text', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Assistent" busy></nldd-message>');
		const article = el.shadowRoot!.querySelector('article')!;
		expect(article.getAttribute('aria-busy')).toBe('true');
		expect(el.shadowRoot!.querySelector('.message__typing')).not.toBeNull();
		el.textContent = 'Een';
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.message__typing')).toBeNull();
		el.busy = false;
		await el.updateComplete;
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
			expect(Math.round(action.top)).toBe(Math.round(content.top));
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
		const open = () => el.shadowRoot!.querySelector('.message')!.classList.contains('has-open-actions');
		expect(open()).toBe(false);
		el.querySelector('button')!.setAttribute('expanded', '');
		await waitForUpdate(el);
		expect(open()).toBe(true);
		el.querySelector('button')!.removeAttribute('expanded');
		await waitForUpdate(el);
		expect(open()).toBe(false);
	});

	it('gives a container in the footer the full width, so a row of buttons has room', async () => {
		el = await fixture<NLDDMessage>('<nldd-message author="Jij" outgoing>Hallo<nldd-container slot="footer" layout="row"><button>Reacties</button></nldd-container></nldd-message>');
		await waitForUpdate(el);
		const footer = el.querySelector('nldd-container')!.getBoundingClientRect();
		const body = el.shadowRoot!.querySelector('.message__body')!.getBoundingClientRect();
		expect(Math.round(footer.width)).toBe(Math.round(body.width));
	});
});
