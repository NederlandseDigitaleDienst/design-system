import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-confirmation.html?raw';
import '../../components/index.js';

describe('patroon: bevestiging', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-top-title-bar, nldd-list, nldd-list-item, nldd-button')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	it('heeft geen terugknop, geen step-bar en geen formulier', async () => {
		await mount();
		expect(root.querySelector('nldd-top-title-bar')!.hasAttribute('back-text')).toBe(false);
		expect(root.querySelector('nldd-step-bar, nldd-form')).toBeNull();
	});

	it('zegt in de kop wat er gebeurd is, met het nummer eronder', async () => {
		await mount();
		const title = root.querySelector('nldd-title[slot="header"]')!;
		expect(title.getAttribute('text')).toBe('We hebben je aanvraag ontvangen');
		expect(title.getAttribute('supporting-text')).toContain('A-1042');
	});

	it('vertelt wat er nu gebeurt, met het versturen als eerste stap die af is', async () => {
		await mount();
		const rows = [...root.querySelectorAll('nldd-list > nldd-list-item')];
		expect(rows.length).toBeGreaterThan(1);
		const statuses = rows.map((row) => (row.querySelector('nldd-step-cell') as HTMLElement & { status: string }).status);
		expect(statuses[0]).toBe('past');
		expect(statuses.slice(1).every((status) => status === 'future')).toBe(true);
		expect(rows[0].querySelector('nldd-text-cell')!.hasAttribute('supporting-text')).toBe(false);
	});

	it('gaat verder met een link, niet met een primaire actie', async () => {
		await mount();
		const buttons = [...root.querySelectorAll('nldd-button')];
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('href')).toBeTruthy();
		expect(buttons[0].getAttribute('appearance')).toBe('secondary');
	});
});
