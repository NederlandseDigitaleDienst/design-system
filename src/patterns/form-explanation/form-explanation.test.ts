import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './form-explanation.html?raw';
import term from './form-explanation.term.html?raw';
import consent from './form-explanation.consent.html?raw';
import type { NLDDSheet } from '../../components/layout/sheet/sheet.js';
import { openSheetAtHash } from './open-sheet-at-hash.js';
import '../../components/index.js';

const clearHash = () => history.replaceState(history.state, '', location.pathname + location.search);

describe('patroon: uitleg bij een vraag', () => {
	let root: HTMLElement;
	let stop: (() => void) | undefined;

	afterEach(() => {
		stop?.();
		stop = undefined;
		root?.remove();
		clearHash();
	});

	const mount = async (html: string) => {
		root = document.createElement('div');
		root.innerHTML = html;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-sheet, nldd-form-field, nldd-term, nldd-text')) await waitForUpdate(el as HTMLElement);
	};

	const mountSheet = async (html: string) => {
		await mount(html);
		const sheet = root.querySelector<NLDDSheet>('nldd-sheet')!;
		stop = openSheetAtHash(sheet, root.querySelector('a')!);
		return sheet;
	};

	const follow = async (sheet: NLDDSheet) => {
		const changed = new Promise((resolve) => addEventListener('hashchange', resolve, { once: true }));
		root.querySelector('a')!.click();
		await changed;
		await waitForUpdate(sheet);
	};

	for (const [name, html] of [['meer begrippen', markup], ['akkoord', consent]] as const) {
		it(`${name}: de link gaat naar het id van de sheet, met de woorden van de titel`, async () => {
			const sheet = await mountSheet(html);
			const link = root.querySelector('a')!;
			expect(link.getAttribute('href')).toBe(`#${sheet.id}`);
			const title = sheet.querySelector('nldd-top-title-bar')!.getAttribute('text')!;
			expect(title.toLowerCase()).toBe(link.textContent!.trim().toLowerCase());
			expect(sheet.querySelector('nldd-title')!.getAttribute('text')).toBe(title);
		});

		it(`${name}: de link opent de sheet, en sluiten haalt het adres weg zodat hij weer opent`, async () => {
			const sheet = await mountSheet(html);
			expect(sheet.open).toBe(false);
			await follow(sheet);
			expect(sheet.open).toBe(true);

			const closed = new Promise((resolve) => sheet.addEventListener('close', resolve, { once: true }));
			sheet.querySelector('nldd-top-title-bar')!.shadowRoot!.querySelector<HTMLElement>('.top-title-bar__dismiss-button nldd-button')!.click();
			await closed;
			expect(location.hash).toBe('');
			expect(document.activeElement).toBe(root.querySelector('a'));

			await follow(sheet);
			expect(sheet.open).toBe(true);
		});
	}

	it('sluit de sheet als het adres weer weg is, zoals bij de terugknop', async () => {
		const sheet = await mountSheet(markup);
		await follow(sheet);
		clearHash();
		dispatchEvent(new HashChangeEvent('hashchange'));
		expect(sheet.open).toBe(false);
	});

	it('opent de sheet meteen als het adres er al staat', async () => {
		history.replaceState(history.state, '', '#begrippen');
		const sheet = await mountSheet(markup);
		expect(sheet.open).toBe(true);
	});

	it('legt in de sheet elk begrip uit dat in de antwoorden staat', async () => {
		await mount(markup);
		const answers = [...root.querySelectorAll('nldd-radio-button-field')].map((field) => field.getAttribute('label')).join(' ');
		const terms = [...root.querySelectorAll('nldd-sheet nldd-title[heading-level="2"]')].map((heading) => heading.getAttribute('text')!.toLowerCase());
		expect(terms.length).toBeGreaterThan(1);
		for (const word of terms) expect(answers).toContain(word);
	});

	it('één begrip: de uitleg opent in de hulptekst en kiest geen antwoord', async () => {
		await mount(term);
		const word = root.querySelector('[slot="help-text"] nldd-term') as HTMLElement;
		word.shadowRoot!.querySelector<HTMLElement>('.term')!.click();
		await waitForUpdate(word);
		expect(word.shadowRoot!.querySelector('nldd-popover')!.matches(':popover-open')).toBe(true);
		for (const field of root.querySelectorAll('nldd-radio-button-field')) expect((field as HTMLElement & { checked: boolean }).checked).toBe(false);
	});

	it('akkoord: de link staat voor het vakje, en het label is gewone tekst', async () => {
		await mount(consent);
		const link = root.querySelector('a')!;
		const box = root.querySelector('nldd-checkbox-field')!;
		expect(link.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(box.closest('nldd-form-field')!.contains(link)).toBe(true);
		expect(box.childElementCount).toBe(0);
		expect(box.hasAttribute('required')).toBe(true);
	});
});
