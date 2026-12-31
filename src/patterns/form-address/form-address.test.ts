import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import empty from './form-address.html?raw';
import found from './form-address.found.html?raw';
import notFound from './form-address.not-found.html?raw';
import known from './form-address.known.html?raw';
import abroad from './form-address.abroad.html?raw';
import '../../components/index.js';

describe('patroon: adres', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async (markup: string) => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-form-field-row, nldd-form-field, nldd-text-field, nldd-text, nldd-combo-box')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	const names = () => [...root.querySelectorAll('nldd-text-field')].map((field) => field.getAttribute('name'));

	for (const [name, markup] of [['leeg', empty], ['gevonden', found], ['niet gevonden', notFound]] as const) {
		it(`${name}: vraagt de postcode en het huisnummer in één rij zonder label, en niets is invalid`, async () => {
			await mount(markup);
			const row = root.querySelector('nldd-form-field-row')!;
			expect(row.hasAttribute('label')).toBe(false);
			expect([...row.querySelectorAll('nldd-text-field')].map((field) => field.getAttribute('name'))).toEqual(['postcode', 'huisnummer']);
			expect(row.querySelector('[name="postcode"]')!.getAttribute('autocomplete')).toBe('postal-code');
			expect(root.querySelector('[invalid], nldd-validation-list')).toBeNull();
		});
	}

	it('leeg: de hulptekst noemt de toevoeging, en straat en plaats worden niet gevraagd', async () => {
		await mount(empty);
		expect(root.querySelector('nldd-form-field-row')!.getAttribute('help-text')).toContain('toevoeging');
		expect(names()).toEqual(['postcode', 'huisnummer']);
	});

	it('gevonden: het adres staat vet onder de rij, met de postcode zoals hij hoort en een knop om het te wijzigen', async () => {
		await mount(found);
		expect(root.querySelector('[name="postcode"]')!.getAttribute('value')).toBe('1234ab');
		const help = root.querySelector('nldd-form-field-row > nldd-text[slot="help-text"]')!;
		expect(help.querySelector('strong')!.textContent).toBe('Voorbeeldstraat 12, 1234 AB Voorbeeldstad');
		const button = help.querySelector('nldd-button')!;
		expect(button.getAttribute('text')).toBe('Wijzigen');
		expect(button.getAttribute('size')).toBe('inherit');
		expect(button.appearance).toBe('neutral-tinted');
		expect(button.hasAttribute('href')).toBe(false);
		expect(names()).toEqual(['postcode', 'huisnummer']);
	});

	it('niet gevonden: de hulptekst zegt het, en straat en plaats staan onder de rij', async () => {
		await mount(notFound);
		expect(root.querySelector('nldd-form-field-row')!.getAttribute('help-text')).toContain('geen adres');
		expect(names()).toEqual(['postcode', 'huisnummer', 'straat', 'plaats']);
		expect(root.querySelector('[name="plaats"]')!.getAttribute('autocomplete')).toBe('address-level2');
	});

	it('bekend: het adres staat als tekst, zonder velden', async () => {
		await mount(known);
		expect(root.querySelector('nldd-text-field, nldd-form-field-row, nldd-form-field[label]')).toBeNull();
		const field = root.querySelector('nldd-form-field')!;
		expect(field.querySelector('nldd-text')!.getAttribute('text')).toBe('Voorbeeldstraat 12, 1234 AB Voorbeeldstad');
		expect(field.getAttribute('help-text')).toContain('gemeente');
	});

	it('buitenland: eerst het land, dan straat en huisnummer, postcode en plaats, zonder opzoeking en zonder eisen aan het formaat', async () => {
		await mount(abroad);
		const fields = [...root.querySelectorAll('nldd-form-field')];
		expect(fields.map((field) => field.getAttribute('label'))).toEqual(['Land', 'Straat en huisnummer', 'Postcode', 'Plaats']);
		expect(root.querySelector('nldd-combo-box')!.getAttribute('autocomplete')).toBe('country');
		expect(root.querySelector('nldd-form-field[label="Postcode"]')!.hasAttribute('optional')).toBe(true);
		expect(root.querySelector('nldd-form-field-row, nldd-validation-list, [pattern]')).toBeNull();
	});
});
