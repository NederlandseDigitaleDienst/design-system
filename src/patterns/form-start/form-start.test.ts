import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-start.html?raw';
import anonymous from './form-start.anonymous.html?raw';
import '../../components/index.js';

describe('patroon: start', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async (source: string) => {
		root = document.createElement('div');
		root.innerHTML = source;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-title, nldd-rich-text, nldd-list, nldd-list-item, nldd-form-field')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	for (const [name, source] of [['ingelogd', markup], ['zonder inloggen', anonymous]] as const) {
		it(`${name}: noemt boven het formulier wat je nodig hebt, als lijst, en de eerste vraag staat op dezelfde pagina`, async () => {
			await mount(source);
			const needs = root.querySelector('nldd-title[text="Wat je nodig hebt"]')!;
			expect(needs.getAttribute('heading-level')).toBe('2');
			const list = root.querySelector('nldd-rich-text > ul')!;
			expect(list.querySelectorAll('li').length).toBeGreaterThan(0);
			const form = root.querySelector('nldd-form')!;
			expect(list.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
			expect(form.querySelector('nldd-form-field')).not.toBeNull();
		});
	}

	it('ingelogd: wat we al weten staat als eerste sectie, als tekst en niet als velden, met een weg als het niet klopt', async () => {
		await mount(markup);
		const sections = [...root.querySelectorAll('nldd-form-section')];
		expect(sections[0].querySelector('[slot="header"]')!.getAttribute('text')).toBe('Dit weten we van je');
		expect(sections[0].querySelector('nldd-form-field, nldd-text-field')).toBeNull();
		expect([...sections[0].querySelectorAll('nldd-text-cell[overline]')].map((cell) => cell.getAttribute('overline'))).toEqual(['Naam', 'Adres']);
		const items = [...sections[0].querySelectorAll('nldd-list-item')];
		for (const item of items) {
			expect(item.hasAttribute('href')).toBe(false);
			expect(item.querySelector('nldd-icon-cell')).toBeNull();
			expect(item.querySelector('nldd-text-cell[horizontal-alignment="right"]')!.getAttribute('hide-below')).toBe('md');
		}
		expect(sections[0].querySelector('nldd-text[color="secondary"]')!.getAttribute('text')).toContain('Klopt er iets niet');
	});

	it('zonder inloggen: er is geen sectie met wat we al weten', async () => {
		await mount(anonymous);
		expect(root.querySelector('nldd-title[text="Dit weten we van je"]')).toBeNull();
	});
});
