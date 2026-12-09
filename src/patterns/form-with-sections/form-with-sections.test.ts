import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-with-sections.html?raw';
import '../../components/index.js';

describe('patroon: formulier met secties', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-form-field, nldd-text-field, nldd-multi-line-text-field')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	it('koppelt elk label aan zijn veld zonder for of id', async () => {
		await mount();
		const input = root.querySelector('nldd-text-field[name="email"]')!.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('aria-label')).toBe('E-mailadres');
		expect(root.querySelector('[for]')).toBeNull();
	});

	it('zet elk deel onder een kop met een niveau', async () => {
		await mount();
		const titles = [...root.querySelectorAll('nldd-form-section > nldd-title[slot="header"]')];
		expect(titles.map((title) => [title.getAttribute('text'), title.getAttribute('heading-level')])).toEqual([
			['Je woning', '2'],
			['Persoonsgegevens', '2'],
		]);
		for (const field of root.querySelectorAll('nldd-form-field')) expect(field.closest('nldd-form-section')).not.toBeNull();
	});

	it('zet postcode en huisnummer naast elkaar, als één vraag en geen sectie', async () => {
		await mount();
		const row = root.querySelector('nldd-form-field-row')!;
		expect(row.closest('nldd-form-section')).not.toBeNull();
		// Under the heading of its section the row needs no label of its own.
		expect(row.hasAttribute('label')).toBe(false);
		const labels = [...row.querySelectorAll(':scope > nldd-form-field')].map((field) => field.getAttribute('label'));
		expect(labels).toEqual(['Postcode', 'Huisnummer']);
		for (const field of row.querySelectorAll('nldd-form-field')) {
			expect(field.querySelector('nldd-validation-list, [slot="help-text"]')).toBeNull();
		}
		expect(row.querySelector(':scope > nldd-text[slot="help-text"]')).not.toBeNull();
	});

	it('heeft één primaire actie en geen uitweg ernaast', async () => {
		await mount();
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
	});

	it('markeert de optionele velden, niet de verplichte', async () => {
		await mount();
		const optional = [...root.querySelectorAll('nldd-form-field[optional]')].map((field) => field.getAttribute('label'));
		expect(optional).toEqual(['Opmerking']);
	});
});
