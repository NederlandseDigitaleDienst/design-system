import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-with-subpages.html?raw';
import '../../components/index.js';

describe("patroon: formulier met subpagina's", () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-list, nldd-list-item, nldd-list-item-segment, nldd-step-cell, nldd-form-field')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	const steps = () => [...root.querySelectorAll('nldd-list[type="tree"] > nldd-list-item')];
	const subpages = (step: Element) => [...step.querySelectorAll(':scope > nldd-list-item[slot="children"]')];
	const name = (row: Element) => row.querySelector('nldd-text-cell')!.getAttribute('text');

	it('zet de subpagina\'s in de tak van hun stap, en alleen de stap waar je in zit staat open', async () => {
		await mount();
		const branches = steps().filter((step) => subpages(step).length > 0);
		expect(branches.length).toBeGreaterThan(0);
		const current = root.querySelector('nldd-list-item-segment[current]')!;
		for (const branch of branches) expect(branch.hasAttribute('expanded'), name(branch)!).toBe(branch.contains(current));
	});

	it('laat een stap die nog komt niet openklappen', async () => {
		await mount();
		const future = steps().filter((step) => step.querySelector(':scope > nldd-step-cell, :scope > nldd-list-item-segment > nldd-step-cell')!.getAttribute('status') === 'future');
		expect(future.length).toBeGreaterThan(0);
		for (const step of future) {
			expect(subpages(step).length, name(step)!).toBe(0);
			expect(step.querySelector(':scope > nldd-list-item-segment[disclosure]'), name(step)!).toBeNull();
		}
	});

	it('maakt van het pijltje een eigen knop met een naam, dat naar beneden wijst zoals bij een accordion', async () => {
		await mount();
		for (const branch of steps().filter((step) => subpages(step).length > 0)) {
			const disclosure = branch.querySelector(':scope > nldd-list-item-segment[disclosure]')!;
			expect(disclosure.hasAttribute('button')).toBe(true);
			expect(disclosure.getAttribute('accessible-label')).toBe(`Subpagina's van ${name(branch)}`);
			expect(disclosure.querySelector('nldd-icon-cell')!.getAttribute('icon')).toBe('chevron-down');
		}
	});

	it('zet huidig op de subpagina, als stap', async () => {
		await mount();
		const current = [...root.querySelectorAll('nldd-list-item-segment[current]')];
		expect(current.length).toBe(1);
		expect(current[0].closest('nldd-list-item')!.getAttribute('slot')).toBe('children');
		expect(current[0].shadowRoot!.querySelector('a')!.getAttribute('aria-current')).toBe('step');
	});

	it('houdt de subpagina\'s in de baan van het spoor, met een kleinere stip', async () => {
		await mount();
		for (const step of steps()) {
			expect(step.querySelector('nldd-step-cell')!.getAttribute('level')).toBeNull();
			for (const subpage of subpages(step)) expect(subpage.querySelector('nldd-step-cell')!.getAttribute('level')).toBe('minor');
		}
		const parent = root.querySelector('nldd-list-item-segment[current]')!.closest('nldd-list-item:not([slot])')!;
		// The halves above and below the step you are in are covered; the first step has none above.
		const cell = parent.querySelector('nldd-step-cell')!;
		expect(cell.getAttribute('line')).toBe(cell.getAttribute('position') === 'first' ? 'bottom' : 'both');
	});

	it('noemt de subpagina in de kop, met de stap erboven, en heeft één primaire actie', async () => {
		await mount();
		const current = root.querySelector('nldd-list-item-segment[current]')!;
		const parent = current.closest('nldd-list-item:not([slot])')!;
		const title = root.querySelector('nldd-page[slot="main"] nldd-title[slot="header"]')!;
		expect(title.getAttribute('text')).toBe(name(current));
		expect(title.getAttribute('overline')).toBe(name(parent));
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
	});

	it('noemt op de knop de volgende subpagina, met een chevron', async () => {
		await mount();
		const current = root.querySelector('nldd-list-item-segment[current]')!.closest('nldd-list-item')!;
		const next = current.nextElementSibling!;
		const button = root.querySelector('nldd-form-actions nldd-button')!;
		expect(button.getAttribute('text')).toBe(`Verder naar ${name(next)!.toLowerCase()}`);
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
