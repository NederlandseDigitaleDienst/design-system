import { describe, it, expect, afterEach, vi } from 'vitest';
import '../components/index.js';
import { fileSize, fromFile, wireAttachments } from './attachments.js';

describe('bijlagen bij een bericht', () => {
	let composer: HTMLElement;

	afterEach(() => {
		composer?.remove();
		vi.restoreAllMocks();
	});

	/** Picks files the way the dialog of the browser does. */
	async function setup() {
		composer = document.createElement('nldd-message-composer');
		composer.innerHTML = '<nldd-icon-button slot="start" icon="paperclip" text="Bestand toevoegen"></nldd-icon-button>';
		document.body.append(composer);
		let picker!: HTMLInputElement;
		vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) { picker = this; });
		const attachTo = wireAttachments(composer);
		const pick = async (...files: File[]) => {
			composer.querySelector<HTMLElement>('[icon="paperclip"]')!.click();
			const transfer = new DataTransfer();
			for (const file of files) transfer.items.add(file);
			picker.files = transfer.files;
			picker.dispatchEvent(new Event('change'));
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
		const names = () => [...composer.querySelectorAll('[slot="top"] > nldd-attachment')].map((el) => el.getAttribute('text'));
		expect(names()).toEqual(['Offerte.pdf', 'Dak.svg']);
		for (const left of [['Dak.svg'], []]) {
			composer.querySelector('nldd-attachment')!.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.click();
			expect(names()).toEqual(left);
		}
		expect(composer.querySelector('[slot="top"]')).toBeNull();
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
});
