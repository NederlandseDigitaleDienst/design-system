import { describe, it, expect, afterEach, vi } from 'vitest';
import '../components/index.js';
import { fileSize, fromFile, wireAttachments } from './attachments.js';

describe('bijlagen bij een bericht', () => {
	let composer: HTMLElement;

	afterEach(() => {
		composer?.remove();
	});

	/** Adds files the way the paperclip, a drop and a paste do. */
	async function setup() {
		composer = document.createElement('nldd-message-composer');
		document.body.append(composer);
		const attachTo = wireAttachments(composer);
		const pick = async (...files: File[]) => {
			composer.dispatchEvent(new CustomEvent('attach', { detail: { files, alts: files.map(() => '') } }));
			await new Promise((resolve) => setTimeout(resolve));
		};
		return { attachTo, pick };
	}

	const pdf = () => new File(['x'.repeat(240_000)], 'Offerte.pdf', { type: 'application/pdf' });
	const photo = () => new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'Dak.svg', { type: 'image/svg+xml' });

	it('schrijft de grootte voluit', () => {
		expect(fileSize(240_000).replace(/\s/g, ' ')).toBe('240 kB');
		expect(fileSize(2_140_000).replace(/\s/g, ' ')).toBe('2,1 MB');
		expect(fileSize(12).replace(/\s/g, ' ')).toBe('1 kB');
	});

	it('geeft alleen een afbeelding een preview', () => {
		expect(fromFile(pdf()).hasAttribute('src')).toBe(false);
		expect(fromFile(photo()).getAttribute('src')).toMatch(/^blob:/);
	});

	it('zet gekozen bestanden boven de tekst en haalt ze weer weg', async () => {
		const { pick } = await setup();
		await pick(pdf(), photo());
		const names = () => [...composer.querySelectorAll(':scope > nldd-attachment[slot="attachments"]')].map((el) => el.getAttribute('text'));
		expect(names()).toEqual(['Offerte.pdf', 'Dak.svg']);
		for (const left of [['Dak.svg'], []]) {
			composer.querySelector('nldd-attachment')!.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.click();
			expect(names()).toEqual(left);
		}
	});

	it('zet ze bij het versturen in het bericht, zonder kruisje, en één foto groot', async () => {
		const { attachTo, pick } = await setup();
		await pick(photo());
		const message = document.createElement('nldd-message');
		attachTo(message);
		const sent = message.querySelector(':scope > nldd-attachment[slot="attachments"]')!;
		expect(sent.getAttribute('size')).toBe('lg');
		expect(sent.hasAttribute('dismissible')).toBe(false);
		expect(composer.querySelector('nldd-attachment')).toBeNull();
		await pick(pdf(), photo());
		const second = document.createElement('nldd-message');
		attachTo(second);
		expect(second.querySelectorAll('nldd-attachment:not([size])')).toHaveLength(2);
	});

	it('laat bij een foto de ALT-tekst schrijven in de sheet, en neemt die mee in het bericht, zonder sheet', async () => {
		const { attachTo, pick } = await setup();
		await pick(pdf(), photo());
		const [file, image] = [...composer.querySelectorAll<HTMLElement & { alt: string }>('nldd-attachment')];
		expect([file.hasAttribute('describable'), image.hasAttribute('describable')]).toEqual([false, true]);
		await vi.waitFor(() => expect(image.shadowRoot!.querySelector('.attachment__alt-button nldd-button')).not.toBeNull());
		image.shadowRoot!.querySelector<HTMLElement>('.attachment__alt-button nldd-button')!.click();
		const sheet = await vi.waitFor(() => {
			const open = document.querySelector<HTMLElement & { open: boolean }>('nldd-sheet');
			expect(open?.open).toBe(true);
			return open!;
		});
		const field = sheet.querySelector<HTMLElement & { value: string }>('nldd-multi-line-text-field')!;
		field.value = 'Een plat dak met grind';
		sheet.querySelector('nldd-button[type="submit"]')!.shadowRoot!.querySelector('button')!.click();
		await vi.waitFor(() => expect(image.alt).toBe('Een plat dak met grind'));
		const message = document.createElement('nldd-message');
		document.body.append(message);
		try {
			attachTo(message);
			const sent = message.querySelector<HTMLElement & { alt: string; updateComplete: Promise<boolean> }>('nldd-attachment[src]')!;
			await sent.updateComplete;
			expect([sent.hasAttribute('describable'), sent.alt]).toEqual([false, 'Een plat dak met grind']);
			expect(document.querySelector('nldd-sheet')).toBeNull();
		} finally {
			message.remove();
		}
	});
});
