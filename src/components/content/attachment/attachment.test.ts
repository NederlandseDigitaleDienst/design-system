import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDAttachment } from './attachment.js';
import './attachment.js';
import '../../messaging/message-composer/message-composer.js';

const IMAGE = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\'%3E%3Crect width=\'800\' height=\'600\'/%3E%3C/svg%3E';

describe('nldd-attachment', () => {
	let el: NLDDAttachment;
	const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el.shadowRoot!.querySelector<T>(selector);

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('hands the focus on when the button to try again goes', async () => {
		await loadTokens();
		for (const [dismissible, text] of [[true, 'Offerte.pdf'], [false, 'Offerte.pdf'], [true, 'Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf']] as const) {
			const composer = await fixture<HTMLElement>(`<nldd-message-composer><nldd-attachment slot="attachments" text="${text}" invalid retryable ${dismissible ? 'dismissible' : ''}></nldd-attachment></nldd-message-composer>`);
			el = composer.querySelector('nldd-attachment')!;
			composer.style.width = '320px';
			await waitForUpdate(el);
			if (text.length > 20) await vi.waitFor(() => expect($<HTMLElement>('.attachment__main')!.tabIndex).toBe(0));
			$('.attachment__retry-button')!.focus();
			el.invalid = false;
			await waitForUpdate(el);
			if (dismissible) expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-icon-button');
			else expect(composer.shadowRoot!.activeElement?.localName).toBe('textarea');
			cleanup(composer);
		}
	});

	it('hands the focus on when the link goes', async () => {
		el = await fixture<NLDDAttachment>('<nldd-attachment href="#offerte" text="Offerte.pdf" dismissible></nldd-attachment>');
		await waitForUpdate(el);
		$('a')!.focus();
		el.invalid = true;
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-icon-button');
	});

	it('takes null as no text, no alt text and no image', async () => {
		el = await fixture<NLDDAttachment>('<nldd-attachment src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" text="foto.gif"></nldd-attachment>');
		Object.assign(el, { alt: null, text: null });
		await el.updateComplete;
		expect([el.alt, el.text]).toEqual(['', '']);
		Object.assign(el, { src: null });
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('img')).toBeNull();
		el.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('img')).not.toBeNull();
		el.invalid = true;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector('img')).toBeNull();
	});

	it('presses nothing else while Enter is held on the button to try again', async () => {
		const composer = await fixture<HTMLElement>('<nldd-message-composer><nldd-attachment slot="attachments" text="Offerte.pdf" invalid retryable dismissible></nldd-attachment></nldd-message-composer>');
		el = composer.querySelector('nldd-attachment')!;
		await waitForUpdate(el);
		$('.attachment__retry-button')!.focus();
		el.invalid = false;
		await waitForUpdate(el);
		const press = (repeat: boolean) => {
			const event = new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, composed: true, cancelable: true });
			$('.attachment__dismiss-button nldd-icon-button')!.dispatchEvent(event);
			return event.defaultPrevented;
		};
		expect([press(true), press(true), press(false), press(true)]).toEqual([true, true, false, false]);
		cleanup(composer);
	});

	it('renders without errors', async () => {
		el = await fixture('<nldd-attachment></nldd-attachment>');
		expect(el.shadowRoot).not.toBeNull();
	});

	it.each(['tinted', 'base'])('steps the %s surface and its border up on hover when it is a link, as a card does', async (background) => {
		const unload = loadTokens();
		try {
			el = await fixture(`<nldd-attachment text="Offerte.pdf" href="/offerte.pdf" background="${background}"></nldd-attachment>`);
			const main = $('a.attachment__main')!;
			const look = () => [getComputedStyle(main).backgroundColor, getComputedStyle(main, '::after').borderTopColor];
			const probe = document.createElement('div');
			el.after(probe);
			const color = (name: string) => {
				probe.style.color = `var(--semantics-surfaces-${background}-${name})`;
				return getComputedStyle(probe).color;
			};
			expect(look()).toEqual([color('background-color'), color('highlight-border-color')]);
			await userEvent.hover(main);
			expect(look()).toEqual([color('is-hovered-background-color'), color('is-hovered-highlight-border-color')]);
			probe.remove();
		} finally {
			await userEvent.unhover(document.body);
			unload();
		}
	});

	it('pairs its border with its surface', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte.pdf"></nldd-attachment>');
		const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
		const local = (name: string) => getComputedStyle(el).getPropertyValue(name).trim();
		expect(local('--_attachment-background-color')).toBe(token('--semantics-surfaces-tinted-background-color'));
		expect(local('--_attachment-highlight-border-color')).toBe(token('--semantics-surfaces-tinted-highlight-border-color'));
		el.background = 'base';
		await waitForUpdate(el);
		expect(el.getAttribute('background')).toBe('base');
		expect(local('--_attachment-background-color')).toBe(token('--semantics-surfaces-base-background-color'));
		expect(local('--_attachment-highlight-border-color')).toBe(token('--semantics-surfaces-base-highlight-border-color'));
	});

	it('shows a file with the icon of its format, its name and its size', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" supporting-text="240 kB"></nldd-attachment>');
		expect($('nldd-icon')!.getAttribute('icon')).toBe('file-pdf');
		expect($('.attachment__accessible-file-name')!.textContent).toBe('Offerte.pdf');
		expect($('.attachment__supporting-text')!.textContent).toBe('240 kB');
		expect($('img')).toBeNull();
	});

	it('shows an image as a square, named by its file, with alt for what it shows', async () => {
		await loadTokens();
		el = await fixture(`<nldd-attachment text="Dak.jpg" src="${IMAGE}"></nldd-attachment>`);
		expect($('.attachment__accessible-file-name')!.textContent).toBe('Dak.jpg');
		expect($<HTMLImageElement>('img')!.getAttribute('alt')).toBe('');
		const { width, height } = el.getBoundingClientRect();
		expect([width, height]).toEqual([64, 64]);
		expect($('nldd-tooltip')!.getAttribute('text')).toBe('Dak.jpg');
		el.alt = 'Een dak met losse pannen';
		await el.updateComplete;
		expect($<HTMLImageElement>('img')!.alt).toBe('Een dak met losse pannen');
	});

	it('puts the supporting text of an image after its name in the tooltip', async () => {
		el = await fixture(`<nldd-attachment text="Dak.jpg" supporting-text="2,4 MB" src="${IMAGE}"></nldd-attachment>`);
		expect($('nldd-tooltip')!.getAttribute('text')).toBe('Dak.jpg, 2,4 MB');
		expect($('.attachment__supporting-text')).toBeNull();
		el.text = '';
		await el.updateComplete;
		expect($('nldd-tooltip')!.getAttribute('text')).toBe('2,4 MB');
		expect($('.attachment__accessible-file-name')!.textContent).toBe('2,4 MB');
	});

	it('gives a screen reader the name and the supporting text of an image once, with or without a link', async () => {
		/** What a screen reader reads in the tile: text outside aria-hidden, and the alt of an image. */
		const read = (root: Element): string => [...root.childNodes].map((node) => {
			if (node.nodeType === Node.TEXT_NODE) return node.textContent!.trim();
			if (!(node instanceof Element) || node.getAttribute('aria-hidden') === 'true') return '';
			if (node instanceof HTMLImageElement) return node.alt;
			return read(node);
		}).filter(Boolean).join(' ');
		const count = (text: string, part: string) => text.split(part).length - 1;
		el = await fixture(`<nldd-attachment text="Dak.jpg" supporting-text="2,4 MB" alt="Een dak met losse pannen" src="${IMAGE}"></nldd-attachment>`);
		const tile = () => $('.attachment__main')!;
		expect(read(tile())).toBe('Dak.jpg, 2,4 MB Een dak met losse pannen');

		el.href = '/dak.jpg';
		await el.updateComplete;
		expect(tile().localName).toBe('a');
		await expect.element(tile()).toHaveAccessibleName('Dak.jpg, 2,4 MB Een dak met losse pannen');

		el.alt = '';
		await el.updateComplete;
		await expect.element(tile()).toHaveAccessibleName('Dak.jpg, 2,4 MB');
		expect([count(read(tile()), 'Dak.jpg'), count(read(tile()), '2,4 MB')]).toEqual([1, 1]);

		// The tooltip only shows them: it describes nothing, and is hidden from a
		// screen reader.
		expect(tile().hasAttribute('aria-describedby')).toBe(false);
		expect($('nldd-tooltip')!.shadowRoot!.querySelector('.tooltip')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('shows all of an image with size="lg", within its largest size', async () => {
		await loadTokens();
		el = await fixture(`<nldd-attachment size="lg" text="Dak.jpg" src="${IMAGE}"></nldd-attachment>`);
		await $<HTMLImageElement>('img')!.decode();
		const { width, height } = el.getBoundingClientRect();
		expect([Math.round(width), Math.round(height)]).toEqual([320, 240]);
	});

	it('turns into a file when the browser cannot show the image, until src changes', async () => {
		el = await fixture('<nldd-attachment text="Dak.heic" src="data:image/heic;base64,AAAA"></nldd-attachment>');
		await vi.waitFor(() => expect($('nldd-icon')?.getAttribute('icon')).toBe('file-heic'));
		el.src = IMAGE;
		await el.updateComplete;
		expect($('img')).not.toBeNull();
	});

	it('has a cross that names the file and fires dismiss, which bubbles', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" dismissible></nldd-attachment>');
		const button = $('.attachment__dismiss-button nldd-icon-button')!;
		expect(button.getAttribute('text')).toBe('Verwijder Offerte.pdf');
		const dismissed = vi.fn();
		el.parentElement!.addEventListener('dismiss', dismissed);
		button.click();
		expect(dismissed).toHaveBeenCalledOnce();
		expect(dismissed.mock.calls[0][0].target).toBe(el);
	});

	it('says which file is uploading, and fills the circle with progress', async () => {
		el = await fixture(`<nldd-attachment text="Dak.jpg" src="${IMAGE}" loading></nldd-attachment>`);
		type Circle = HTMLElement & { value: number | null; indeterminate: boolean; hideText: boolean; thickness: string; iconAligned: boolean };
		const circle = () => $('nldd-progress-circle') as Circle;
		expect([circle().getAttribute('text'), circle().hideText, circle().thickness, circle().iconAligned, circle().indeterminate]).toEqual(['Dak.jpg wordt geüpload', true, 'sm', true, true]);
		const attachment = el as HTMLElement & { progress: number | null };
		for (const [progress, shown] of [[40, 40], [140, 100], [-5, 0]] as const) {
			attachment.progress = progress;
			await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
			expect([circle().indeterminate, circle().value]).toEqual([false, shown]);
		}
		attachment.progress = null;
		await (el as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
		expect(circle().indeterminate).toBe(true);
	});

	it('shows why it failed, also for an image, and can try again', async () => {
		el = await fixture(`<nldd-attachment text="Dak.jpg" supporting-text="2 MB" src="${IMAGE}" retryable></nldd-attachment>`);
		expect($('.attachment__retry-button')).toBeNull();
		const status = $('.attachment__status')!;
		expect(status.textContent!.trim()).toBe('');
		el.invalid = true;
		await el.updateComplete;
		expect($('img')).toBeNull();
		expect($('.attachment__error-text')!.textContent).toBe('Mislukt.');
		expect($('.attachment__status')).toBe(status);
		expect(status.textContent!.trim()).toBe('Dak.jpg: Mislukt');
		el.errorText = 'Groter dan 10 MB';
		await el.updateComplete;
		expect($('.attachment__error-text')!.textContent).toBe('Groter dan 10 MB.');
		const retried = vi.fn();
		el.addEventListener('retry', retried);
		const button = $('.attachment__retry-button')!;
		expect(button.textContent!.trim()).toBe('Probeer opnieuw');
		expect(button.getAttribute('aria-label')).toBe('Probeer opnieuw: Dak.jpg');
		button.click();
		expect(retried).toHaveBeenCalledOnce();
		el.retryable = false;
		el.errorText = '';
		await el.updateComplete;
		expect($('.attachment__error-text')!.textContent).toBe('Uploaden mislukt');
		expect($('.attachment__retry-button')).toBeNull();
	});

	it('is a link with href, with a hint for a new tab', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" href="/offerte.pdf" target="_blank"></nldd-attachment>');
		const link = $<HTMLAnchorElement>('a')!;
		expect(link.getAttribute('href')).toBe('/offerte.pdf');
		expect(link.rel).toContain('noopener');
		expect($('.attachment__link-hint')!.textContent).toBe(', opent in nieuw tabblad');
	});

	it('is no link while the file is invalid', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" href="/offerte.pdf" invalid retryable></nldd-attachment>');
		expect($('a')).toBeNull();
	});

	it('links to a blob only to download it', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" href="blob:abc"></nldd-attachment>');
		expect($('a')).toBeNull();
		el.download = 'Offerte.pdf';
		await el.updateComplete;
		expect($<HTMLAnchorElement>('a')!.download).toBe('Offerte.pdf');
	});

	it('shows the whole name in a tooltip only when it is cut', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte.pdf"></nldd-attachment>');
		await waitForUpdate(el);
		const timing = () => $('nldd-tooltip')!.getAttribute('timing');
		expect(timing()).toBe('never');
		el.text = 'Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf';
		await vi.waitFor(() => expect(timing()).toBe('delay'));
		expect($('.attachment__file-name-end')!.textContent).toBe('versie 3.pdf');
	});

	it('lets the keyboard reach a cut name without a link, to show it whole', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte.pdf"></nldd-attachment>');
		await waitForUpdate(el);
		const main = () => $<HTMLElement>('.attachment__main')!;
		expect(main().tabIndex).toBe(-1);
		el.text = 'Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf';
		await vi.waitFor(() => expect(main().tabIndex).toBe(0));
		el.href = '/offerte.pdf';
		await el.updateComplete;
		expect(main().localName).toBe('a');
		expect(main().hasAttribute('tabindex')).toBe(false);
	});

	it('focuses a cut name without a link only when it has nothing else to focus', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf"></nldd-attachment>');
		await vi.waitFor(() => expect($<HTMLElement>('.attachment__main')!.tabIndex).toBe(0));
		el.focus();
		expect(el.shadowRoot!.activeElement?.classList.contains('attachment__main')).toBe(true);
		el.dismissible = true;
		await el.updateComplete;
		el.focus();
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-icon-button');
	});

	it('keeps the focus on a cut name that fits again, as the user did nothing, and its tab stop until it leaves', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf" dismissible></nldd-attachment>');
		const main = () => $<HTMLElement>('.attachment__main')!;
		await vi.waitFor(() => expect(main().tabIndex).toBe(0));
		main().focus();
		el.text = 'Offerte.pdf';
		await vi.waitFor(() => expect(el._nameCut).toBe(false));
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(main());
		expect(main().tabIndex).toBe(0);
		$<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.focus();
		await waitForUpdate(el);
		expect(main().hasAttribute('tabindex')).toBe(false);
	});

	it('forgets a name had the focus when it lost it without a blur, as in WebKit', async () => {
		await loadTokens();
		for (const lose of [() => el.replaceWith(el), () => (el.href = '/offerte.pdf')]) {
			el = await fixture('<nldd-attachment text="Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf" dismissible></nldd-attachment>');
			await vi.waitFor(() => expect($<HTMLElement>('.attachment__main')!.tabIndex).toBe(0));
			$<HTMLElement>('.attachment__main')!.focus();
			// WebKit sends no blur to an element that leaves the page.
			el.shadowRoot!.addEventListener('blur', (event) => event.stopPropagation(), { capture: true });
			lose();
			await waitForUpdate(el);
			el.href = '';
			el.text = 'Offerte.pdf';
			await vi.waitFor(() => expect(el._nameCut).toBe(false));
			await waitForUpdate(el);
			expect($<HTMLElement>('.attachment__main')!.hasAttribute('tabindex')).toBe(false);
			cleanup(el);
		}
	});

	it('forgets a name had the focus once the link that took it over has it, as in WebKit', async () => {
		await loadTokens();
		el = await fixture('<nldd-attachment text="Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf" dismissible></nldd-attachment>');
		await vi.waitFor(() => expect($<HTMLElement>('.attachment__main')!.tabIndex).toBe(0));
		$<HTMLElement>('.attachment__main')!.focus();
		// WebKit sends no blur to an element that leaves the page.
		el.shadowRoot!.addEventListener('blur', (event) => event.stopPropagation(), { capture: true });
		el.href = '/offerte.pdf';
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement?.localName).toBe('a');
		el.text = 'Offerte.pdf';
		await vi.waitFor(() => expect(el._nameCut).toBe(false));
		await waitForUpdate(el);
		el.href = '';
		await waitForUpdate(el);
		expect($<HTMLElement>('.attachment__main')!.hasAttribute('tabindex')).toBe(false);
	});

	it('focuses the link, or else the cross', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" dismissible></nldd-attachment>');
		await waitForUpdate(el);
		el.focus();
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-icon-button');
		el.href = '/offerte.pdf';
		await el.updateComplete;
		el.focus();
		expect(el.shadowRoot!.activeElement?.localName).toBe('a');
	});

	it('focuses the cross before the button to try again, and that button without a cross', async () => {
		el = await fixture('<nldd-attachment text="Offerte.pdf" invalid retryable dismissible></nldd-attachment>');
		await waitForUpdate(el);
		el.focus();
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-icon-button');
		el.dismissible = false;
		await el.updateComplete;
		el.focus();
		expect(el.shadowRoot!.activeElement?.classList.contains('attachment__retry-button')).toBe(true);
	});

	describe('describable', () => {
		const altButton = () => $('.attachment__alt-button nldd-button');
		const field = () => document.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean>; focusAtEnd(options?: FocusOptions): void }>('nldd-multi-line-text-field')!;
		const sheet = () => document.querySelector<HTMLElement & { open: boolean; hide(): void }>('nldd-sheet')!;
		const open = async () => {
			altButton()!.click();
			await vi.waitFor(() => expect(sheet().open).toBe(true));
			await customElements.whenDefined('nldd-multi-line-text-field');
			await el.updateComplete;
		};
		const save = () => document.querySelector('nldd-button[type="submit"]')!.shadowRoot!.querySelector('button')!.click();

		it('puts an ALT button on an image only, named after the file', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment>`);
			expect(altButton()!.getAttribute('text')).toBe('ALT');
			expect(altButton()!.getAttribute('accessible-label')).toBe('ALT-tekst toevoegen: Vlinder.jpg');
			expect(altButton()!.hasAttribute('start-icon')).toBe(false);
			cleanup(el);
			el = await fixture('<nldd-attachment text="Offerte.pdf" describable></nldd-attachment>');
			expect(altButton()).toBeNull();
		});

		it('sets alt from the sheet, fires describe and has a check after', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment>`);
			const described = vi.fn();
			document.addEventListener('describe', described);
			try {
				await open();
				field().value = '  Een witte vlinder  ';
				save();
				await vi.waitFor(() => expect(sheet().open).toBe(false));
				expect(el.alt).toBe('Een witte vlinder');
				expect(described.mock.calls[0][0].detail).toEqual({ alt: 'Een witte vlinder' });
				await el.updateComplete;
				expect($('.attachment__preview-image')!.getAttribute('alt')).toBe('Een witte vlinder');
				expect(altButton()!.getAttribute('start-icon')).toBe('check-mark-small');
				expect(altButton()!.getAttribute('accessible-label')).toBe('ALT-tekst wijzigen: Vlinder.jpg');
			} finally {
				document.removeEventListener('describe', described);
			}
		});

		it('focuses the field without scrolling, so a tall image shows from its top', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment>`);
			await customElements.whenDefined('nldd-multi-line-text-field');
			await el.updateComplete;
			// The sheet and its field are only made as it opens.
			const focused = vi.spyOn(customElements.get('nldd-multi-line-text-field')!.prototype, 'focusAtEnd');
			try {
				await open();
				await vi.waitFor(() => expect(focused).toHaveBeenCalledWith({ preventScroll: true }));
				expect(field().hasAttribute('autofocus')).toBe(false);
			} finally {
				focused.mockRestore();
			}
		});

		it('opens with the alt there is, also after what was typed and canceled', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een vlinder" describable></nldd-attachment>`);
			await open();
			expect(field().value).toBe('Een vlinder');
			field().value = 'Iets anders';
			sheet().hide();
			await vi.waitFor(() => expect(el._describeSheetOpen).toBe(false));
			await open();
			expect(field().value).toBe('Een vlinder');
			expect(el.alt).toBe('Een vlinder');
		});

		it('shows no ALT button while the image uploads', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable loading></nldd-attachment>`);
			expect(altButton()).toBeNull();
			el.loading = false;
			await el.updateComplete;
			expect(altButton()).not.toBeNull();
		});

		it('keeps what is typed when the attachment renders again', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable dismissible></nldd-attachment>`);
			await open();
			field().value = 'Een witte vlinder';
			el.text = 'Vlinder-2.jpg';
			await el.updateComplete;
			expect(field().value).toBe('Een witte vlinder');
		});

		it('keeps the input of its field from what holds the attachment, such as a composer', async () => {
			const wrapper = await fixture<HTMLDivElement>(`<div><nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment></div>`);
			el = wrapper.querySelector('nldd-attachment')!;
			const outside = vi.fn();
			for (const type of ['input', 'change']) wrapper.addEventListener(type, outside);
			try {
				await open();
				await field().updateComplete;
				const textarea = field().shadowRoot!.querySelector('textarea')!;
				textarea.value = 'Een vlinder';
				textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
				textarea.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
				expect(field().value).toBe('Een vlinder');
				expect(outside).not.toHaveBeenCalled();
			} finally {
				cleanup(wrapper);
			}
		});

		it('renders its sheet in body, so the notifications of the page can come along, and takes it away with itself', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment>`);
			el.setAttribute('lang', 'fy');
			await open();
			expect($('nldd-sheet')).toBeNull();
			expect(sheet().getRootNode()).toBe(document);
			expect(sheet().closest('[lang]')!.getAttribute('lang')).toBe('fy');
			el.describable = false;
			await el.updateComplete;
			expect(document.querySelector('nldd-sheet')).toBeNull();
			el.describable = true;
			await el.updateComplete;
			await open();
			el.remove();
			expect(document.querySelector('nldd-sheet')).toBeNull();
		});

		it('makes its sheet only when the ALT button is pressed, and opens it with its animation', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable></nldd-attachment>`);
			await el.updateComplete;
			// A tile of each image would hold a whole sheet with its observers.
			expect(document.querySelector('nldd-sheet')).toBeNull();
			altButton()!.click();
			await vi.waitFor(() => expect(sheet().open).toBe(true));
			const dialog = sheet().shadowRoot!.querySelector('dialog')!;
			expect(dialog.getAnimations().length).toBeGreaterThan(0);
		});

		it('brings its sheet back when it is moved, with the alt there is', async () => {
			const wrapper = await fixture<HTMLDivElement>(`<div><span></span><nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een vlinder" describable></nldd-attachment></div>`);
			el = wrapper.querySelector('nldd-attachment')!;
			await el.updateComplete;
			// Taken out and put back in two steps, as some keyed lists do: an
			// insertBefore alone leaves it connected when it hears of the move.
			el.remove();
			wrapper.prepend(el);
			await open();
			expect([field().value, document.querySelectorAll('nldd-sheet').length]).toEqual(['Een vlinder', 1]);
			cleanup(wrapper);
		});

		it('gives each sheet a title of its own to follow', async () => {
			const wrapper = await fixture<HTMLDivElement>(`<div><nldd-attachment text="A.jpg" src="${IMAGE}" describable></nldd-attachment><nldd-attachment text="B.jpg" src="${IMAGE}" describable></nldd-attachment></div>`);
			el = wrapper.querySelector('nldd-attachment')!;
			for (const attachment of wrapper.querySelectorAll<NLDDAttachment>('nldd-attachment')) {
				await attachment.updateComplete;
				attachment.shadowRoot!.querySelector<HTMLElement>('.attachment__alt-button nldd-button')!.click();
			}
			await vi.waitFor(() => expect(document.querySelectorAll('nldd-top-title-bar').length).toBe(2));
			const ids = [...document.querySelectorAll('nldd-top-title-bar')].map((bar) => bar.getAttribute('collapse-anchor'));
			expect(new Set(ids).size).toBe(2);
			for (const id of ids) expect(document.getElementById(id!)).not.toBeNull();
			cleanup(wrapper);
		});

		it('focuses the cross before the ALT button, as they stand', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable dismissible></nldd-attachment>`);
			el.focus();
			expect(el.shadowRoot!.activeElement).toBe($('.attachment__dismiss-button nldd-icon-button'));
			cleanup(el);
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een vlinder"></nldd-attachment>`);
			el.focus();
			expect(el.shadowRoot!.activeElement).toBe($('.attachment__alt-button nldd-button'));
		});

		it('focuses the tile when the image fails while the sheet is open', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" describable dismissible></nldd-attachment>`);
			await open();
			el.invalid = true;
			await el.updateComplete;
			sheet().hide();
			await vi.waitFor(() => expect(el._describeSheetOpen).toBe(false));
			expect(el.shadowRoot!.activeElement).toBe($('.attachment__dismiss-button nldd-icon-button'));
		});
	});

	describe('alt on a sent image', () => {
		const altButton = () => $('.attachment__alt-button nldd-button');
		const popover = () => $<HTMLElement & { show(): void }>('nldd-popover');

		it('puts an ALT button on an image with alt, which shows the alt in a popover', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een witte vlinder op paarse bloemen"></nldd-attachment>`);
			expect(altButton()!.getAttribute('text')).toBe('ALT');
			expect(altButton()!.getAttribute('accessible-label')).toBe('ALT-tekst tonen: Vlinder.jpg');
			expect(popover()!.getAttribute('slot')).toBe('popup');
			expect(popover()!.getAttribute('accessible-label')).toBe('ALT-tekst');
			expect($('nldd-popover nldd-text')!.getAttribute('text')).toBe('Een witte vlinder op paarse bloemen');
		});

		it('has none without alt, on a file, or while it is describable', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="  "></nldd-attachment>`);
			expect(popover()).toBeNull();
			cleanup(el);
			el = await fixture('<nldd-attachment text="Offerte.pdf" alt="Een offerte"></nldd-attachment>');
			expect(altButton()).toBeNull();
			cleanup(el);
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een witte vlinder" describable></nldd-attachment>`);
			expect(popover()).toBeNull();
			expect(altButton()!.getAttribute('accessible-label')).toBe('ALT-tekst wijzigen: Vlinder.jpg');
		});

		it('sits beside the link to the file, not in it', async () => {
			el = await fixture(`<nldd-attachment text="Vlinder.jpg" src="${IMAGE}" alt="Een witte vlinder" href="/vlinder.jpg"></nldd-attachment>`);
			expect($('a.attachment__main')).not.toBeNull();
			expect($('a.attachment__main nldd-button')).toBeNull();
			expect(altButton()).not.toBeNull();
		});
	});
});

describe('nldd-attachment – removed', () => {
	it('lets go of the name it measures once removed, also after an update then', async () => {
		const watched = new Set<Element>();
		const observe = ResizeObserver.prototype.observe;
		const unobserve = ResizeObserver.prototype.unobserve;
		const spies = [
			vi.spyOn(ResizeObserver.prototype, 'observe').mockImplementation(function (this: ResizeObserver, target: Element, options?: ResizeObserverOptions) { watched.add(target); observe.call(this, target, options); }),
			vi.spyOn(ResizeObserver.prototype, 'unobserve').mockImplementation(function (this: ResizeObserver, target: Element) { watched.delete(target); unobserve.call(this, target); }),
		];
		try {
			const el = await fixture<NLDDAttachment>('<nldd-attachment text="Offerte-dakisolatie-aanvraag-A-1042.pdf" loading progress="10"></nldd-attachment>');
			await waitForUpdate(el);
			el.remove();
			el.progress = 50;
			await el.updateComplete;
			expect([...watched].filter((target) => el.shadowRoot!.contains(target))).toEqual([]);
			cleanup(el);
		} finally {
			spies.forEach((spy) => spy.mockRestore());
		}
	});
});
