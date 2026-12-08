import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-with-step-list.html?raw';
import '../../components/index.js';

describe('patroon: formulier met step-list', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-list, nldd-list-item, nldd-step-cell, nldd-form-field')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	const rows = () => [...root.querySelectorAll('nldd-list[type="navigation"] > nldd-list-item')];
	const currentIndex = () => rows().findIndex((row) => row.hasAttribute('current'));

	it('heeft meer dan 7 stappen, met de samenvatting als laatste', async () => {
		await mount();
		expect(rows().length).toBeGreaterThan(7);
		expect(rows().at(-1)!.querySelector('nldd-text-cell')!.getAttribute('text')).toBe('Samenvatting');
	});

	it('maakt van de stappen tot en met de huidige links, en zegt van de huidige dat het een stap is', async () => {
		await mount();
		const current = currentIndex();
		expect(current).toBeGreaterThan(0);
		rows().forEach((row, index) => expect(row.hasAttribute('href'), String(index)).toBe(index <= current));
		expect(rows()[current].getAttribute('current-type')).toBe('step');
		const link = rows()[current].shadowRoot!.querySelector('a')!;
		expect(link.getAttribute('aria-current')).toBe('step');
	});

	it('laat de stip zeggen welke stappen af zijn, zonder een zichtbare status ernaast', async () => {
		await mount();
		const current = currentIndex();
		rows().forEach((row, index) => {
			const status = (row.querySelector('nldd-step-cell') as HTMLElement & { status: string }).status;
			expect(status).toBe(index < current ? 'past' : index === current ? 'current' : 'future');
			expect(row.querySelector('nldd-text-cell')!.hasAttribute('supporting-text')).toBe(false);
		});
	});

	it('zet het spoor dicht aan beide uiteinden, met dezelfde maat in elke rij', async () => {
		await mount();
		const cells = rows().map((row) => row.querySelector('nldd-step-cell')!);
		expect(cells[0].getAttribute('position')).toBe('first');
		expect(cells.at(-1)!.getAttribute('position')).toBe('last');
		expect(new Set(cells.map((cell) => cell.getAttribute('size')))).toEqual(new Set(['md']));
	});

	it('noemt de stap in de kop van main, met dezelfde naam als in de lijst, en heeft één primaire actie', async () => {
		await mount();
		const name = rows()[currentIndex()].querySelector('nldd-text-cell')!.getAttribute('text');
		const title = root.querySelector('nldd-page[slot="main"] nldd-title[slot="header"]')!;
		expect(title.getAttribute('text')).toBe(name);
		expect(title.getAttribute('heading-level')).toBe('1');
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
	});

	it('noemt op de knop de volgende stap, met een chevron', async () => {
		await mount();
		const next = rows()[currentIndex() + 1].querySelector('nldd-text-cell')!.getAttribute('text')!;
		const button = root.querySelector('nldd-form-actions nldd-button')!;
		expect(button.getAttribute('text')).toBe(`Verder naar ${next.toLowerCase()}`);
		expect(button.getAttribute('end-icon')).toBe('chevron-right');
	});

	it('noemt op de terugknop van de stap de zijbalk waar hij heen gaat', async () => {
		await mount();
		const sidebar = root.querySelector('nldd-page[slot="primary-sidebar"] nldd-top-title-bar')!;
		const back = root.querySelector('nldd-page[slot="main"] nldd-top-title-bar')!;
		expect(back.getAttribute('back-text')).toBe(sidebar.getAttribute('text'));
	});

	it('zegt onder de knop dat het formulier bewaart wat er is ingevuld, en heeft geen knop om af te sluiten', async () => {
		await mount();
		expect(root.querySelector('nldd-top-title-bar[dismiss-text]')).toBeNull();
		const actions = [...root.querySelector('nldd-form-actions')!.children].map((child) => child.localName);
		expect(actions).toEqual(['nldd-button-group', 'nldd-spacer', 'nldd-text']);
		const note = root.querySelector('nldd-form-actions > nldd-text')!;
		expect([note.getAttribute('size'), note.getAttribute('color')]).toEqual(['sm', 'secondary']);
		expect(note.getAttribute('text')).toContain('bewaren');
	});

	it('zet verwijderen onderaan in de zijbalk, in een box zonder rood, met de vraag boven de knop', async () => {
		await mount();
		const section = root.querySelector('nldd-page[slot="primary-sidebar"] nldd-simple-section')!;
		const box = section.lastElementChild!;
		expect(box.localName).toBe('nldd-box');
		expect(box.hasAttribute('background')).toBe(false);
		const parts = [...box.querySelector('nldd-container')!.children];
		expect(parts.map((part) => part.localName)).toEqual(['nldd-text', 'nldd-spacer', 'nldd-button']);
		expect(parts[0].getAttribute('text')).toMatch(/^Wil je stoppen.*niet terugdraaien\.$/);
		expect(['text', 'appearance', 'size'].map((name) => parts[2].getAttribute(name))).toEqual(['Aanvraag verwijderen', 'neutral-base', 'sm']);
	});
});
