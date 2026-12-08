import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-with-step-bar.html?raw';
import '../../components/index.js';

describe('patroon: formulier met step-bar', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	const mount = async () => {
		root = document.createElement('div');
		root.innerHTML = markup;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-step-bar, nldd-step-bar-item, nldd-top-title-bar, nldd-form-field')) await waitForUpdate(el as HTMLElement);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	};

	const steps = () => [...root.querySelectorAll('nldd-step-bar-item')];

	it('heeft 2 tot en met 7 stappen, met de samenvatting als laatste', async () => {
		await mount();
		expect(steps().length).toBeGreaterThanOrEqual(2);
		expect(steps().length).toBeLessThanOrEqual(7);
		expect(steps().at(-1)!.getAttribute('text')).toBe('Samenvatting');
	});

	it('maakt van de stappen ervoor links, en van de stappen erna niet', async () => {
		await mount();
		const current = steps().findIndex((step) => step.getAttribute('status') === 'current');
		expect(current).toBeGreaterThan(0);
		steps().forEach((step, index) => expect(step.hasAttribute('href'), step.getAttribute('text')!).toBe(index < current));
	});

	it('zet terug in de titelbalk, met de naam van de vorige stap, en niet naast de primaire actie', async () => {
		await mount();
		const current = steps().findIndex((step) => step.getAttribute('status') === 'current');
		const bar = root.querySelector('nldd-top-title-bar')!;
		expect(bar.getAttribute('back-text')).toBe(steps()[current - 1].getAttribute('text'));
		expect(bar.getAttribute('back-href')).toBe(steps()[current - 1].getAttribute('href'));
		const buttons = root.querySelectorAll('nldd-form-actions nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('type')).toBe('submit');
	});

	it('noemt de stap in een kop, met dezelfde naam als in de balk', async () => {
		await mount();
		const current = steps().find((step) => step.getAttribute('status') === 'current')!;
		const title = root.querySelector('nldd-simple-section > nldd-title[slot="header"]')!;
		expect(title.getAttribute('text')).toBe(current.getAttribute('text'));
		expect(title.getAttribute('heading-level')).toBe('2');
	});

	it('toont eerst de terugknop, en neemt de kop met het formulier over als die wegscrollt', async () => {
		await mount();
		const current = steps().find((step) => step.getAttribute('status') === 'current')!;
		const bar = root.querySelector('nldd-top-title-bar')!;
		const title = root.querySelector(`#${bar.getAttribute('collapse-anchor')}`)!;
		expect(title.tagName).toBe('NLDD-TITLE');
		expect(title.getAttribute('text')).toBe(current.getAttribute('text'));
		expect(bar.getAttribute('text')).toBe(`${current.getAttribute('text')} · Aanvraag dakisolatie`);
		expect(bar.classList.contains('is-compact')).toBe(false);
	});

	it('noemt op de knop de volgende stap, met een chevron', async () => {
		await mount();
		const current = steps().findIndex((step) => step.getAttribute('status') === 'current');
		const button = root.querySelector('nldd-form-actions nldd-button')!;
		expect(button.getAttribute('text')).toBe(`Verder naar ${steps()[current + 1].getAttribute('text')!.toLowerCase()}`);
		expect(button.getAttribute('end-icon')).toBe('chevron-right');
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
});
