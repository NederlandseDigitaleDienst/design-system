import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import simple from './form-confirmation.html?raw';
import extended from './form-confirmation.extended.html?raw';
import '../../components/index.js';

describe('patroon: bevestiging', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async (markup: string) => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-inline-dialog, nldd-title, nldd-list, nldd-list-item, nldd-button')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	for (const [name, markup] of [['eenvoudig', simple], ['uitgebreid', extended]] as const) {
		describe(name, () => {
			it('heeft geen balk met een terugknop, geen step-bar en geen formulier', async () => {
				await mount(markup);
				expect(root.querySelector('nldd-top-title-bar, nldd-top-navigation-bar, nldd-step-bar, nldd-form')).toBeNull();
			});

			it('zegt in de h1 wat er gebeurd is, met het nummer eronder', async () => {
				await mount(markup);
				const heading = root.querySelector('[heading-level="1"]')!;
				expect(heading.getAttribute('text')).toBe('We hebben je aanvraag ontvangen');
				const number = heading.getAttribute('supporting-text') ?? root.querySelector('nldd-text')!.getAttribute('text');
				expect(number).toContain('A-1042');
			});

			it('gaat verder met een link, niet met een primaire actie', async () => {
				await mount(markup);
				const buttons = [...root.querySelectorAll('nldd-button')];
				expect(buttons.length).toBe(1);
				expect(buttons[0].getAttribute('href')).toBeTruthy();
				expect(buttons[0].getAttribute('appearance')).toBe('secondary');
			});
		});
	}

	it('eenvoudig: de bevestiging is een inline dialog, met alleen de knop in zijn acties', async () => {
		await mount(simple);
		const dialog = root.querySelector('nldd-inline-dialog')!;
		expect(dialog.getAttribute('variant')).toBe('success');
		expect(dialog.querySelector('nldd-button')!.getAttribute('slot')).toBe('actions');
		expect([...dialog.children].every((child) => child.getAttribute('slot') === 'actions')).toBe(true);
	});

	it('uitgebreid: het icoon is dat van de succesmelding, en de kop van de lijst is een h2', async () => {
		await mount(extended);
		const icon = root.querySelector('nldd-icon')!;
		expect([icon.getAttribute('icon'), icon.getAttribute('color'), icon.getAttribute('size')]).toEqual(['success', 'success', '48']);
		expect(root.querySelector('nldd-title[text="Wat er nu gebeurt"]')!.getAttribute('heading-level')).toBe('2');
	});

	it('uitgebreid: het versturen is af, wat er nu gebeurt is de huidige stap, de rest komt nog', async () => {
		await mount(extended);
		const rows = [...root.querySelectorAll('nldd-list > nldd-list-item')];
		const statuses = rows.map((row) => (row.querySelector('nldd-step-cell') as HTMLElement & { status: string }).status);
		expect(statuses[0]).toBe('past');
		expect(statuses[1]).toBe('current');
		expect(statuses.slice(2).every((status) => status === 'future')).toBe(true);
		expect(rows[0].querySelector('nldd-text-cell')!.hasAttribute('supporting-text')).toBe(false);
	});
});
