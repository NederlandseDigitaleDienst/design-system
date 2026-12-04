import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import { wrapBodyText, wrapUiText } from '../../../assets/styles/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../assets/styles/text-wrap.fixtures.js';
import '../../layout/page-sections/hero/hero.js';
import '../../layout/page-sections/simple-section/simple-section.js';
import '../../navigation/link/link.js';
import '../text/text.js';
import textCss from '../text/text.css?raw';
import './identity.js';

const AVATAR = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 40 40\'%3E%3Crect width=\'40\' height=\'40\'/%3E%3C/svg%3E';

describe('nldd-identity', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-identity></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders text and supporting-text', async () => {
		el = await fixture('<nldd-identity text="Jan Jansen" supporting-text="Redacteur"></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text')!.textContent).toBe('Jan Jansen');
		expect(el.shadowRoot!.querySelector('.identity__supporting-text')!.textContent).toBe('Redacteur');
	});

	it('hides the text area without text and supporting-text', async () => {
		el = await fixture(`<nldd-identity><img slot="avatars" src="${AVATAR}" alt=""></nldd-identity>`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text-area')!.hasAttribute('hidden')).toBe(true);
	});

	it('hides the supporting-text element when not set', async () => {
		el = await fixture('<nldd-identity text="Jan Jansen"></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text')!.hasAttribute('hidden')).toBe(false);
		expect(el.shadowRoot!.querySelector('.identity__supporting-text')!.hasAttribute('hidden')).toBe(true);
	});


	/* ============================================================
	   Text slots (attribute is the slot fallback)
	   ============================================================ */

	it('renders slotted rich content in the text and supporting-text slots', async () => {
		el = await fixture(`
			<nldd-identity>
				<span slot="text">Door <a href="/auteurs/jan">Jan Jansen</a></span>
				<time slot="supporting-text" datetime="2026-06-12">12 juni 2026</time>
			</nldd-identity>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text-area')!.hasAttribute('hidden')).toBe(false);
		expect(el.shadowRoot!.querySelector('.identity__text')!.hasAttribute('hidden')).toBe(false);
		expect(el.shadowRoot!.querySelector('.identity__supporting-text')!.hasAttribute('hidden')).toBe(false);
		const textSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="text"]')!;
		const supportingSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="supporting-text"]')!;
		expect(textSlot.assignedElements().length).toBe(1);
		expect(supportingSlot.assignedElements()[0]!.tagName).toBe('TIME');
	});

	it('uses the attribute as fallback when the slot is empty', async () => {
		el = await fixture('<nldd-identity text="Jan Jansen"></nldd-identity>');
		await waitForUpdate(el);
		const text = el.shadowRoot!.querySelector('.identity__text')!;
		expect(text.textContent).toContain('Jan Jansen');
		expect(el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="text"]')!.assignedElements().length).toBe(0);
	});

	it('shows the text area when slotted content is added at runtime', async () => {
		el = await fixture('<nldd-identity></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text-area')!.hasAttribute('hidden')).toBe(true);
		const time = document.createElement('time');
		time.setAttribute('slot', 'supporting-text');
		time.setAttribute('datetime', '2026-06-12');
		time.textContent = '12 juni 2026';
		el.appendChild(time);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text-area')!.hasAttribute('hidden')).toBe(false);
		expect(el.shadowRoot!.querySelector('.identity__text')!.hasAttribute('hidden')).toBe(true);
	});


	/* ============================================================
	   Avatar slot management
	   ============================================================ */

	it('hides the avatars area without slotted avatars', async () => {
		el = await fixture('<nldd-identity text="Jan Jansen"></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(true);
	});

	it('shows the avatars area with a slotted avatar', async () => {
		el = await fixture(`<nldd-identity text="Jan Jansen"><img slot="avatars" src="${AVATAR}" alt=""></nldd-identity>`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
	});

	it('supports multiple slotted avatars', async () => {
		el = await fixture(`
			<nldd-identity text="Jan, Petra en Ahmed">
				<img slot="avatars" src="${AVATAR}" alt="">
				<img slot="avatars" src="${AVATAR}" alt="">
				<img slot="avatars" src="${AVATAR}" alt="">
			</nldd-identity>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="avatars"]')!;
		expect(slot.assignedElements().length).toBe(3);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
	});

	it('flags the wrapper as multiple-avatars only with two or more avatars', async () => {
		el = await fixture(`
			<nldd-identity text="Jan, Petra en Ahmed">
				<img slot="avatars" src="${AVATAR}" alt="">
				<img slot="avatars" src="${AVATAR}" alt="">
			</nldd-identity>
		`);
		await waitForUpdate(el);
		expect((el as any)._avatarCount).toBe(2);
		expect(el.shadowRoot!.querySelector('.identity')!.hasAttribute('data-multiple-avatars')).toBe(true);
	});

	it('does not flag a single-avatar identity as multiple', async () => {
		el = await fixture(`<nldd-identity text="Jan Jansen"><img slot="avatars" src="${AVATAR}" alt=""></nldd-identity>`);
		await waitForUpdate(el);
		expect((el as any)._avatarCount).toBe(1);
		expect(el.shadowRoot!.querySelector('.identity')!.hasAttribute('data-multiple-avatars')).toBe(false);
	});

	it('updates avatar visibility when avatars are added at runtime', async () => {
		el = await fixture('<nldd-identity text="Jan Jansen"></nldd-identity>');
		await waitForUpdate(el);
		const img = document.createElement('img');
		img.setAttribute('slot', 'avatars');
		img.setAttribute('src', AVATAR);
		img.setAttribute('alt', '');
		el.appendChild(img);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
	});

	it('keeps slot tracking across a disconnect and reconnect', async () => {
		el = await fixture(`<nldd-identity text="Jan Jansen"><img slot="avatars" src="${AVATAR}" alt=""></nldd-identity>`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
		const parent = el.parentNode!;
		parent.removeChild(el);
		parent.appendChild(el);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
	});


	/* ============================================================
	   Avatar via attribuut (de slot heeft voorrang)
	   ============================================================ */

	it('renders an internal nldd-avatar (in a group) from avatar-src when nothing is slotted', async () => {
		el = await fixture(`<nldd-identity text="Jan Jansen" avatar-src="${AVATAR}"></nldd-identity>`);
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('nldd-avatar-group');
		expect(group).not.toBeNull();
		const avatar = group!.querySelector('nldd-avatar')!;
		expect(avatar).not.toBeNull();
		expect(avatar.getAttribute('src')).toBe(AVATAR);
		// No avatar-alt: the name is in the identity text, so the avatar is decorative.
		expect(avatar.hasAttribute('decorative')).toBe(true);
		expect(el.shadowRoot!.querySelector('.identity__avatars')!.hasAttribute('hidden')).toBe(false);
	});

	it('applies avatar-srcset to the internal avatar and labels it with avatar-alt', async () => {
		el = await fixture(`<nldd-identity avatar-src="${AVATAR}" avatar-srcset="${AVATAR} 2x" avatar-alt="Jan Jansen"></nldd-identity>`);
		await waitForUpdate(el);
		const avatar = el.shadowRoot!.querySelector('nldd-avatar-group nldd-avatar')!;
		expect(avatar.getAttribute('srcset')).toBe(`${AVATAR} 2x`);
		// A non-empty avatar-alt becomes the avatar's name and is not decorative.
		expect(avatar.getAttribute('name')).toBe('Jan Jansen');
		expect(avatar.hasAttribute('decorative')).toBe(false);
	});

	it('lets a slotted avatar win over avatar-src (no internal avatar)', async () => {
		el = await fixture(`<nldd-identity avatar-src="${AVATAR}"><img slot="avatars" src="${AVATAR}" alt=""></nldd-identity>`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-avatar-group')).toBeNull();
		expect(el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="avatars"]')!.assignedElements().length).toBe(1);
	});
});

describe('nldd-identity with a <p> of its own in a slot', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	it('draws a plain box around the <p>, so the two do not nest', async () => {
		el = await fixture('<nldd-identity><p slot="text">Door Jan Jansen</p><p slot="supporting-text"><time datetime="2026-07-13">13 juli</time></p></nldd-identity>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text')!.localName).toBe('div');
		expect(el.shadowRoot!.querySelector('.identity__supporting-text')!.localName).toBe('div');
		expect(getComputedStyle(el.querySelector('p')!).marginBlockStart).toBe('0px');
	});
});

describe('nldd-identity that swaps its box for a filled slot', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	it('draws the box for its slotted text in the first render, so no swap follows', async () => {
		el = document.createElement('nldd-identity');
		el.innerHTML = '<p slot="text">Door Jan Jansen</p><nldd-avatar slot="avatars"></nldd-avatar><nldd-avatar slot="avatars"></nldd-avatar>';
		const wrapper = document.createElement('div');
		wrapper.append(el);
		document.body.append(wrapper);
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		expect(el.shadowRoot!.querySelector('.identity__text')!.localName).toBe('div');
		expect(el.shadowRoot!.querySelector('.identity__supporting-text')?.localName ?? 'p').toBe('p');
		expect((el as HTMLElement & { _avatarCount: number })._avatarCount).toBe(2);
	});

	it('settles after the swap: the slots stay, and slotchange stops', async () => {
		el = await fixture('<nldd-identity><p slot="text">Door Jan Jansen</p><p slot="supporting-text">Team Uitvoering</p></nldd-identity>');
		await waitForUpdate(el);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.identity__text')!.localName).toBe('div');
		const slots = [...el.shadowRoot!.querySelectorAll('slot')];
		let changes = 0;
		el.shadowRoot!.addEventListener('slotchange', () => changes++, true);
		(el as HTMLElement & { requestUpdate(): void }).requestUpdate();
		await waitForUpdate(el);
		expect([...el.shadowRoot!.querySelectorAll('slot')]).toEqual(slots);
		expect(changes).toBe(0);
	});
});

describe('nldd-identity – breaking long words', () => {
	const WORD = 'Arbeidsongeschiktheidsverzekering';
	const AVATAR = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
	let el: HTMLElement;
	let unloadTokens: () => void;

	beforeEach(() => {
		unloadTokens = loadTokens();
	});

	afterEach(() => {
		cleanup(el);
		unloadTokens();
	});

	/** How far the text of `selector` runs past the right edge of `box`, in px. */
	function overflowOf(identity: HTMLElement, selector: string, box: Element): number {
		const range = document.createRange();
		range.selectNodeContents(identity.shadowRoot!.querySelector(selector)!);
		return range.getBoundingClientRect().right - box.getBoundingClientRect().right;
	}

	it.each([
		['with an avatar', `avatar-src="${AVATAR}"`],
		['without an avatar', ''],
	])('keeps a long name and supporting text inside 160px, %s', async (_name, avatar) => {
		el = await fixture(`<div style="width: 160px"><nldd-identity ${avatar} text="${WORD}" supporting-text="${WORD}adviseur"></nldd-identity></div>`);
		const identity = el.querySelector('nldd-identity')!;
		await waitForUpdate(identity);
		await new Promise((r) => requestAnimationFrame(r));
		expect(overflowOf(identity, '.identity__text', el)).toBeLessThanOrEqual(1);
		expect(overflowOf(identity, '.identity__supporting-text', el)).toBeLessThanOrEqual(1);
	});

	it('gives the name wrapUiText and the supporting text wrapBodyText', async () => {
		el = await fixture(`<nldd-identity text="Dossier D-318" supporting-text="Team Uitvoering"></nldd-identity>`);
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		expect(wrapOf(root.querySelector('.identity__text')!)).toEqual(wrapOfSets(wrapUiText));
		expect(wrapOf(root.querySelector('.identity__supporting-text')!)).toEqual(wrapOfSets(wrapBodyText));
	});
});

describe('nldd-identity – colors of the surface', () => {
	let el: HTMLElement;
	let unloadTokens: () => void;
	let textStyle: HTMLStyleElement;

	beforeEach(() => {
		unloadTokens = loadTokens();
		textStyle = document.createElement('style');
		textStyle.textContent = textCss;
		document.head.append(textStyle);
	});

	afterEach(() => {
		cleanup(el);
		textStyle.remove();
		unloadTokens();
	});

	const IDENTITY = '<nldd-identity text="Jan Jansen" supporting-text="Team Uitvoering"></nldd-identity>';
	const SLOTTED = `
		<nldd-identity>
			<p slot="text">Door <nldd-link href="#auteur" text="Jan Jansen"></nldd-link></p>
			<nldd-text slot="supporting-text"><p>Team <a href="#team">Uitvoering</a></p></nldd-text>
		</nldd-identity>
	`;

	/** The resolved value of a token, in the given color scheme. */
	function token(name: string, scheme: string): string {
		const probe = document.createElement('div');
		probe.style.cssText = `color-scheme: ${scheme}; color: var(${name})`;
		document.body.append(probe);
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}

	async function render(markup: string, scheme: string): Promise<HTMLElement> {
		el = await fixture(`<div style="color-scheme: ${scheme}">${markup}</div>`);
		const identity = el.querySelector('nldd-identity')!;
		await waitForUpdate(identity);
		return identity;
	}

	const colorOf = (identity: HTMLElement, selector: string) => getComputedStyle(identity.shadowRoot!.querySelector(selector)!).color;

	describe.each(['light', 'dark'])('in the %s scheme', (scheme) => {
		it('takes the colors of the accent content area of a hero', async () => {
			const identity = await render(`<nldd-hero>${IDENTITY}</nldd-hero>`, scheme);
			expect(colorOf(identity, '.identity__text')).toBe(token('--semantics-content-on-accent-filled-color', scheme));
			expect(colorOf(identity, '.identity__supporting-text')).toBe(token('--semantics-content-on-accent-filled-secondary-color', scheme));
		});

		it.each([
			['without a surface', IDENTITY],
			['on base', `<nldd-simple-section background="base">${IDENTITY}</nldd-simple-section>`],
			['on tinted', `<nldd-simple-section background="tinted">${IDENTITY}</nldd-simple-section>`],
			['on the base content area of a hero', `<nldd-hero main-background="base">${IDENTITY}</nldd-hero>`],
		])('keeps the default colors %s', async (_name, markup) => {
			const identity = await render(markup, scheme);
			expect(colorOf(identity, '.identity__text')).toBe(token('--semantics-content-color', scheme));
			expect(colorOf(identity, '.identity__supporting-text')).toBe(token('--semantics-content-secondary-color', scheme));
		});

		it('lets slotted text and links follow the accent content area', async () => {
			const identity = await render(`<nldd-hero>${SLOTTED}</nldd-hero>`, scheme);
			const content = token('--semantics-content-on-accent-filled-color', scheme);
			const link = identity.querySelector('nldd-link')!.shadowRoot!.querySelector('a')!;
			expect(getComputedStyle(identity.querySelector('p[slot="text"]')!).color).toBe(content);
			expect(getComputedStyle(link).color).toBe(content);
			expect(getComputedStyle(identity.querySelector('nldd-text p')!).color).toBe(token('--semantics-content-on-accent-filled-secondary-color', scheme));
			expect(getComputedStyle(identity.querySelector('nldd-text a')!).color).toBe(content);
		});
	});
});
