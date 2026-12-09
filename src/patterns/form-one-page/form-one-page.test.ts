import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-one-page.html?raw';
import '../../components/index.js';

describe('patroon: formulier op één pagina', () => {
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

	it('zet de velden direct in het formulier, zonder sectie', async () => {
		await mount();
		expect(root.querySelector('nldd-form-section')).toBeNull();
		const labels = [...root.querySelectorAll('nldd-form nldd-form-field')].map((field) => field.getAttribute('label'));
		expect(labels).toEqual(['Je vraag', 'Naam', 'E-mailadres']);
	});

	it('heeft één primaire actie en geen uitweg ernaast', async () => {
		await mount();
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
	});

	it('markeert het optionele veld, niet de verplichte', async () => {
		await mount();
		const optional = [...root.querySelectorAll('nldd-form-field[optional]')].map((field) => field.getAttribute('label'));
		expect(optional).toEqual(['Naam']);
	});
});
