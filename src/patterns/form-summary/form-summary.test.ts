import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-summary.html?raw';
import '../../components/index.js';

describe('patroon: samenvatting', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-step-bar, nldd-step-bar-item, nldd-list, nldd-list-item')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	const steps = () => [...root.querySelectorAll('nldd-step-bar-item')];

	it('is de laatste stap, en alle stappen ervoor zijn af en een link', async () => {
		await mount();
		const last = steps().at(-1)!;
		expect(last.getAttribute('text')).toBe('Samenvatting');
		expect(last.getAttribute('status')).toBe('current');
		for (const step of steps().slice(0, -1)) expect(step.hasAttribute('href'), step.getAttribute('text')!).toBe(true);
	});

	it('neemt in de titelbalk de kop over als die wegscrollt', async () => {
		await mount();
		const bar = root.querySelector('nldd-top-title-bar')!;
		expect(root.querySelector(`#${bar.getAttribute('collapse-anchor')}`)!.getAttribute('text')).toBe('Samenvatting');
		expect(bar.getAttribute('text')).toBe('Samenvatting · Aanvraag dakisolatie');
	});

	it('heeft per stap een kop en een lijst met de naam van die stap', async () => {
		await mount();
		const names = steps().slice(0, -1).map((step) => step.getAttribute('text'));
		const headings = [...root.querySelectorAll('nldd-simple-section > nldd-title:not([slot])')].map((title) => title.getAttribute('text'));
		const lists = [...root.querySelectorAll('nldd-list')].map((list) => list.getAttribute('accessible-label'));
		expect(headings).toEqual(names);
		expect(lists).toEqual(names);
	});

	it('maakt van elk antwoord een link naar zijn veld op de stap', async () => {
		await mount();
		for (const list of root.querySelectorAll('nldd-list')) {
			const step = steps().find((item) => item.getAttribute('text') === list.getAttribute('accessible-label'))!;
			for (const row of list.querySelectorAll('nldd-list-item')) {
				expect(row.getAttribute('href')!.startsWith(`${step.getAttribute('href')}-`)).toBe(true);
				const [narrow, question, answer] = [...row.querySelectorAll('nldd-text-cell')];
				expect(narrow.getAttribute('hide-above')).toBe('sm');
				expect(narrow.getAttribute('overline')).toBeTruthy();
				expect(narrow.getAttribute('text')).toBeTruthy();
				// From md the same question and answer stand side by side.
				expect([question.getAttribute('hide-below'), answer.getAttribute('hide-below')]).toEqual(['md', 'md']);
				expect(question.getAttribute('text')).toBe(narrow.getAttribute('overline'));
				expect(answer.getAttribute('text')).toBe(narrow.getAttribute('text'));
				// Going back to change an answer is not going deeper: an edit icon, not a chevron.
				expect(row.querySelector('nldd-icon-cell')!.getAttribute('icon')).toBe('edit');
			}
		}
	});

	it('zet de verklaring als tekst boven de knop, niet als vinkje', async () => {
		await mount();
		const form = root.querySelector('nldd-form')!;
		let previous = form.previousElementSibling;
		while (previous?.tagName === 'NLDD-SPACER') previous = previous.previousElementSibling;
		expect(previous!.tagName).toBe('NLDD-TEXT');
		expect(previous!.getAttribute('text')).toContain('naar waarheid');
		expect(root.querySelector('nldd-checkbox, nldd-checkbox-field')).toBeNull();
	});

	it('vraagt niets meer, en heeft één knop die verstuurt', async () => {
		await mount();
		expect(root.querySelector('nldd-form nldd-form-field')).toBeNull();
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
		expect(buttons[0].getAttribute('text')).toBe('Verstuur aanvraag');
	});
});
