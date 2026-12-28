import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDFileField } from './file-field.js';
import './file-field.js';
import { wrapFileName, wrapUiText } from '../../../utilities/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../utilities/text-wrap.fixtures.js';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';

/** Puts a FileList on the inner input, the way a real pick would, and fires the
 *  change the component listens for. `input.files` is settable from script; only
 *  a *selection* the user did not make is refused. */
function choose(el: NLDDFileField, ...files: File[]): void {
	const input = el.shadowRoot!.querySelector('input')!;
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	input.files = transfer.files;
	input.dispatchEvent(new Event('change', { bubbles: true }));
}

const txt = (name: string) => new File(['x'], name, { type: 'text/plain' });
const pdf = (name: string) => new File(['x'], name, { type: 'application/pdf' });
const png = (name: string) => new File(['x'], name, { type: 'image/png' });

/** The text the field shows: of all the texts laid over each other in one
 *  place, the active one, in the active layer. */
const shownText = (el: NLDDFileField) => {
	const root = el.shadowRoot!;
	const scope = root.querySelector('.file-field__choose-button') ?? root.querySelector('.file-field__chosen-area > .is-active')!;
	return scope.querySelector(':is(.file-field__text, .file-field__value) > .is-active')!.textContent!.replace(/\s+/g, ' ').trim();
};
const emptyText = shownText;
const fullName = (el: NLDDFileField) => el.shadowRoot!.querySelector('.file-field__full-name')!.textContent;
const valueText = shownText;

function transfer(...files: File[]): DataTransfer {
	const data = new DataTransfer();
	for (const file of files) data.items.add(file);
	return data;
}

function drag(target: EventTarget, type: string, data: DataTransfer): DragEvent {
	const event = new DragEvent(type, { bubbles: true, composed: true, cancelable: true, dataTransfer: data });
	target.dispatchEvent(event);
	return event;
}

describe('nldd-file-field', () => {
	let el: NLDDFileField;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('is one button over the surface reading as one sentence before a file is chosen', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage"></nldd-file-field>');
		await waitForUpdate(el);
		expect(emptyText(el)).toBe('Bestand kiezen of sleep het hierheen');
		expect(el.shadowRoot!.querySelector('.file-field__choose-button')!.getAttribute('aria-label')).toBe('Bestand kiezen of sleep het hierheen, Bijlage');
		expect(el.shadowRoot!.querySelector('nldd-icon-button')).toBeNull();
		const click = vi.spyOn(el.shadowRoot!.querySelector('input')!, 'click').mockImplementation(() => {});
		el.shadowRoot!.querySelector<HTMLElement>('.file-field__choose-button')!.click();
		expect(click).toHaveBeenCalledOnce();
	});

	it.each([
		['control', ''],
		['area', ''],
		['control with a file', 'file'],
		['area with directory and a file', 'variant="area" directory file'],
	])('makes a refusal a button that only dismisses it, and keeps focus in the field (%s)', async (name, setup) => {
		const variant = setup.includes('area') || name === 'area' ? 'area' : 'control';
		const directory = setup.includes('directory') ? 'directory' : '';
		el = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" variant="${variant}" ${directory} accept=".pdf"></nldd-file-field>`);
		await waitForUpdate(el);
		if (setup.includes('file')) {
			choose(el, pdf('rapport.pdf'));
			await waitForUpdate(el);
		}
		const root = el.shadowRoot!;
		const click = vi.spyOn(root.querySelector('input')!, 'click').mockImplementation(() => {});
		el.focus();
		drag(el, 'drop', transfer(png('foto.png')));
		await waitForUpdate(el);
		await el.updateComplete;
		const dismiss = root.querySelector<HTMLButtonElement>('.file-field__dismiss-button')!;
		expect(dismiss.getAttribute('aria-label')).toBe('Alleen PDF, sluit melding, Bijlage');
		expect(root.activeElement).toBe(dismiss);
		// A press, by mouse or with Enter, which a button turns into a click.
		dismiss.click();
		await waitForUpdate(el);
		await el.updateComplete;
		expect(click).not.toHaveBeenCalled();
		expect(root.querySelector('.file-field__dismiss-button')).toBeNull();
		expect(root.activeElement).not.toBeNull();
		expect(root.activeElement!.matches('.file-field__choose-button, .file-field__choose-button-group nldd-button, .file-field__change-button, .file-field__more-button')).toBe(true);
	});

	it('gives focus back when the message goes by itself or with Escape', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage" accept=".pdf"></nldd-file-field>');
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		el.focus();
		drag(el, 'drop', transfer(png('foto.png')));
		await el.updateComplete;
		await el.updateComplete;
		expect(root.activeElement!.classList.contains('file-field__dismiss-button')).toBe(true);
		root.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
		await el.updateComplete;
		await el.updateComplete;
		expect(root.activeElement!.classList.contains('file-field__choose-button')).toBe(true);
		drag(el, 'drop', transfer(png('foto.png')));
		await el.updateComplete;
		await el.updateComplete;
		await new Promise((resolve) => setTimeout(resolve, 4050));
		await el.updateComplete;
		await el.updateComplete;
		expect(root.activeElement!.classList.contains('file-field__choose-button')).toBe(true);
	});

	it.each(['control', 'area'])('lights up a refusal on hover, also over a file, as a press dismisses it (%s)', async (variant) => {
		const unloadTokens = loadTokens();
		el = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" variant="${variant}" accept=".pdf"></nldd-file-field>`);
		await waitForUpdate(el);
		choose(el, pdf('rapport.pdf'));
		await waitForUpdate(el);
		const field = el.shadowRoot!.querySelector<HTMLElement>('.file-field')!;
		const background = () => getComputedStyle(field).backgroundColor;
		await userEvent.hover(field);
		const plain = background();
		drag(el, 'drop', transfer(png('foto.png')));
		await waitForUpdate(el);
		await userEvent.hover(el.shadowRoot!.querySelector('.file-field__dismiss-button')!);
		const hovered = background();
		const cursor = getComputedStyle(el.shadowRoot!.querySelector('.file-field__replace-area .file-field__text > .is-active')!).cursor;
		await userEvent.unhover(field);
		unloadTokens();
		expect(hovered).not.toBe(plain);
		expect(cursor).toBe('default');
	});

	it.each(['control', 'area'])('names the empty button after its visible text, so axe finds no label mismatch (%s)', async (variant) => {
		el = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" variant="${variant}" accept=".pdf"></nldd-file-field>`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('.file-field__choose-button')!;
		expect(button.getAttribute('aria-label')).toBe(variant === 'area'
			? 'Bestand kiezen of sleep het hierheen, Toegestaan: PDF, Bijlage'
			: 'Bestand kiezen of sleep het hierheen, Bijlage');
		const result = await axe.run(el, { runOnly: ['label-content-name-mismatch'] });
		expect(result.violations).toEqual([]);
	});

	it('leaves the drop hint out of the name on a device without hover, as it does on screen', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage" variant="area" accept=".pdf"></nldd-file-field>');
		await waitForUpdate(el);
		// A device without hover: the query the styles hide the hint on matches.
		const real = window.matchMedia;
		const spy = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => (query === '(hover: none)'
			? { ...real.call(window, query), matches: true }
			: real.call(window, query)));
		el.requestUpdate();
		await waitForUpdate(el);
		spy.mockRestore();
		expect(el.shadowRoot!.querySelector('.file-field__choose-button')!.getAttribute('aria-label'))
			.toBe('Bestand kiezen, Toegestaan: PDF, Bijlage');
	});

	it('shows the file name after one file is chosen', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		expect(fullName(el)).toBe('rapport.pdf');
		expect(el.shadowRoot!.querySelector('.file-field__name')!.getAttribute('aria-hidden')).toBe('true');
		expect(el.files.map((f) => f.name)).toEqual(['rapport.pdf']);
	});

	it('summarizes two or more files as a count instead of listing them', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field multiple></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('a.txt'), txt('b.txt'), txt('c.txt'));
		await waitForUpdate(el);
		expect(valueText(el)).toBe('3 bestanden');
		expect(el.shadowRoot!.querySelector('.file-field__file-icon')!.getAttribute('icon')).toBe('file-on-file');
	});

	it('names the button after the multiple attribute', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field multiple></nldd-file-field>');
		await waitForUpdate(el);
		expect(emptyText(el)).toBe('Bestanden kiezen of sleep ze hierheen');
	});

	it('fires change with the chosen files', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		const listener = vi.fn();
		el.addEventListener('change', listener);
		choose(el, txt('rapport.pdf'));
		expect(listener).toHaveBeenCalledOnce();
		expect(listener.mock.calls[0][0].detail.files.map((f: File) => f.name)).toEqual(['rapport.pdf']);
	});

	it('clears the input as well as the list, so the same file can be chosen again', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);

		el.shadowRoot!.querySelector('.file-field__clear-button')!.dispatchEvent(new Event('click'));
		await waitForUpdate(el);

		expect(el.files).toEqual([]);
		expect(el.shadowRoot!.querySelector('input')!.files!.length).toBe(0);
		expect(emptyText(el)).toBe('Bestand kiezen of sleep het hierheen');
	});

	it('is invalid while required and empty, and valid once a file is chosen', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field required></nldd-file-field>');
		await waitForUpdate(el);
		expect(el.internals.validity.valueMissing).toBe(true);

		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		expect(el.internals.validity.valueMissing).toBe(false);
	});

	it('keeps a custom reason through the next render', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		el.setCustomValidity('Het bestand is te groot.');
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		expect(el.internals.validity.customError).toBe(true);
		expect(el.internals.validationMessage).toBe('Het bestand is te groot.');
	});

	it('submits nothing without a name', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		expect(el.formValue()).toBeNull();
	});

	it('submits a single file as itself and several as FormData', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field multiple name="bijlage"></nldd-file-field>');
		await waitForUpdate(el);

		choose(el, txt('a.txt'));
		expect(el.formValue()).toBeInstanceOf(File);

		choose(el, txt('a.txt'), txt('b.txt'));
		const value = el.formValue();
		expect(value).toBeInstanceOf(FormData);
		expect((value as FormData).getAll('bijlage')).toHaveLength(2);
	});

	it('takes an override for a translation key', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		el.translations = { 'components.file-field.drop-hint-lowercase-text': 'or drag it here' };
		await waitForUpdate(el);
		expect(emptyText(el)).toBe('Bestand kiezen or drag it here');
	});

	it('shows the icon of the format', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, new File(['x'], 'foto.JPEG', { type: 'image/jpeg' }));
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.file-field__file-icon')!.getAttribute('icon')).toBe('file-jpg');
		choose(el, new File(['a,b'], 'export.csv', { type: 'text/csv' }));
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.file-field__file-icon')!.getAttribute('icon')).toBe('file-csv');
		choose(el, txt('notities.xyz'));
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.file-field__file-icon')!.getAttribute('icon')).toBe('file');
	});

	it('keeps the validation icon inside the button while empty, so a press on it opens the dialog too', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field invalid></nldd-file-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.file-field__choose-button .file-field__validation-icon-area')).not.toBeNull();
	});

	it('trades the choose button for a change button once a file is chosen', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage"></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		const buttons = el.shadowRoot!.querySelectorAll('nldd-button');
		expect(buttons.length).toBe(1);
		expect(buttons[0].getAttribute('text')).toBe('Wijzigen');
		expect(buttons[0].getAttribute('accessible-label')).toBe('Wijzigen, Bijlage, rapport.pdf');
		expect(el.shadowRoot!.querySelector('.file-field__clear-button')!.getAttribute('accessible-label')).toBe('Wis selectie, rapport.pdf');
	});

	it('is as tall empty as with a file, and for one file as for more', async () => {
		const unloadTokens = loadTokens();
		const field = async (attributes: string, chosen: boolean) => {
			const control = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" style="width: 300px" ${attributes}></nldd-file-field>`);
			await waitForUpdate(control);
			if (chosen) {
				choose(control, txt('rapport.pdf'));
				await waitForUpdate(control);
			}
			const height = control.getBoundingClientRect().height;
			cleanup(control);
			return height;
		};
		const heights = [await field('', false), await field('', true), await field('multiple', false), await field('multiple', true), await field('directory', false)];
		unloadTokens();
		expect(heights).toEqual(heights.map(() => heights[0]));
		expect(heights[0]).toBeGreaterThan(44);
	});

	it('is as high as a control of its size with its text on one line', async () => {
		const unloadTokens = loadTokens();
		const height = async (attributes: string) => {
			const field = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" ${attributes} style="width: 600px"></nldd-file-field>`);
			await waitForUpdate(field);
			const result = field.getBoundingClientRect().height;
			cleanup(field);
			return result;
		};
		const heights = [await height(''), await height('size="sm"')];
		unloadTokens();
		expect(heights).toEqual([44, 34]);
	});

	it('keeps the lines of a text that wraps close together', async () => {
		const unloadTokens = loadTokens();
		const field = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage" width="240px"></nldd-file-field>');
		await waitForUpdate(field);
		const height = field.getBoundingClientRect().height;
		cleanup(field);
		unloadTokens();
		// Two lines of 20.25px, and 10px above and below.
		expect(height).toBe(60.5);
	});

	it('makes an area with directory a step taller once its buttons stack', async () => {
		const unloadTokens = loadTokens();
		const height = async (attributes: string, width: number) => {
			const area = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" variant="area" directory ${attributes} style="width: ${width}px"></nldd-file-field>`);
			await waitForUpdate(area);
			const result = area.getBoundingClientRect().height;
			cleanup(area);
			return result;
		};
		const heights = [await height('', 480), await height('', 240), await height('size="sm"', 480), await height('size="sm"', 240)];
		unloadTokens();
		expect(heights).toEqual([200, 240, 160, 200]);
	});

	it('keeps the same room above and below its text, at every width it wraps at', async () => {
		const unloadTokens = loadTokens();
		const rooms = new Set<string>();
		for (const attributes of ['', 'multiple', 'directory']) {
			const field = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" ${attributes}></nldd-file-field>`);
			await waitForUpdate(field);
			const text = field.shadowRoot!.querySelector<HTMLElement>('.file-field__text > .is-active')!;
			for (let width = 160; width <= 460; width += 10) {
				field.style.width = `${width}px`;
				const room = (field.getBoundingClientRect().height - text.getBoundingClientRect().height) / 2;
				if (text.getBoundingClientRect().height > 30) rooms.add(room.toFixed(1));
			}
			cleanup(field);
		}
		unloadTokens();
		expect([...rooms]).toEqual(['10.0']);
	});

	it('reserves only the texts it can show itself', async () => {
		const reserved = async (attributes: string) => {
			const control = await fixture<NLDDFileField>(`<nldd-file-field accessible-label="Bijlage" ${attributes}></nldd-file-field>`);
			const texts = [...control.shadowRoot!.querySelectorAll('.file-field__text > :not(.is-active)')].map((text) => text.textContent!.trim());
			cleanup(control);
			return texts;
		};
		expect(await reserved('')).not.toContain('Bestanden kiezen of sleep ze hierheen');
		expect(await reserved('')).toContain('Sleep hierheen om te vervangen');
		expect(await reserved('multiple')).not.toContain('Bestanden of map kiezen of sleep ze hierheen');
		expect(await reserved('directory')).toContain('Bestanden of map kiezen of sleep ze hierheen');
	});

	for (const variant of ['control', 'area']) {
		it(`takes a width of its own as ${variant}, and never more than there is room for`, async () => {
			const box = await fixture<HTMLElement>(`<div style="width: 500px"><nldd-file-field accessible-label="Bijlage" variant="${variant}" width="360px"></nldd-file-field></div>`);
			const field = box.querySelector('nldd-file-field') as NLDDFileField;
			await waitForUpdate(field);
			expect(field.offsetWidth).toBe(360);
			box.style.width = '240px';
			expect(field.offsetWidth).toBe(240);
			box.style.width = '500px';
			// `full`, a keyword and nothing at all fill the container.
			for (const value of ['full', 'fit-content', 'breed', '']) {
				field.width = '360px';
				await waitForUpdate(field);
				field.width = value;
				await waitForUpdate(field);
				expect(field.offsetWidth, value).toBe(500);
			}
			cleanup(box);
		});
	}

	it('puts its buttons in a menu in a narrow field first, then gives up the file icon', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage" style="width: 400px"></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		const shown = (selector: string) => root.querySelector<HTMLElement>(selector)!.checkVisibility();
		const buttons = () => ['.file-field__change-button', '.file-field__clear-button', '.file-field__more-button'].map(shown);
		expect(shown('.file-field__file-icon')).toBe(true);
		expect(buttons()).toEqual([true, true, false]);
		expect(root.querySelector('.file-field__clear-button')!.getAttribute('tooltip-timing')).toBe('never');
		el.style.width = '280px';
		expect(shown('.file-field__file-icon')).toBe(true);
		expect(buttons()).toEqual([false, false, true]);
		el.style.width = '200px';
		expect(shown('.file-field__file-icon')).toBe(false);
		expect(buttons()).toEqual([false, false, true]);
		const more = root.querySelector<HTMLElement>('.file-field__more-button')!;
		expect(more.getAttribute('accessible-label')).toBe('Toon opties, rapport.pdf');
		expect((more as HTMLElement & { appearance: string }).appearance).toBe('neutral-tinted');
		expect(more.getAttribute('tooltip-timing')).toBe('never');
		expect([...more.querySelectorAll('nldd-menu-item')].map((item) => item.getAttribute('text'))).toEqual(['Wijzigen', 'Wis selectie']);
		expect(more.querySelector('nldd-menu-item:last-child')!.hasAttribute('destructive')).toBe(true);
		expect(more.querySelector('nldd-menu-item:last-child')!.previousElementSibling!.localName).toBe('nldd-menu-divider');
		el.focus();
		expect(root.activeElement).toBe(more);
		more.querySelectorAll('nldd-menu-item')[1].dispatchEvent(new CustomEvent('select'));
		await waitForUpdate(el);
		expect(el.files).toEqual([]);
	});

	it('offers files and a folder in the menu of a narrow field with directory, not a menu in a menu', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field accessible-label="Bijlage" directory style="width: 200px"></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, txt('rapport.pdf'));
		await waitForUpdate(el);
		const items = [...el.shadowRoot!.querySelectorAll('.file-field__more-button nldd-menu-item')];
		expect(items.map((item) => item.getAttribute('text'))).toEqual(['Bestanden kiezen…', 'Map kiezen…', 'Wis selectie']);
	});

	describe('drag and drop', () => {
		it('takes a dropped file the way it takes a chosen one', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field name="bijlage"></nldd-file-field>');
			await waitForUpdate(el);
			const listener = vi.fn();
			el.addEventListener('change', listener);
			const drop = drag(el, 'drop', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(drop.defaultPrevented).toBe(true);
			expect(listener).toHaveBeenCalledOnce();
			expect(el.files.map((f) => f.name)).toEqual(['rapport.pdf']);
			expect(el.shadowRoot!.querySelector('input')!.files!.length).toBe(1);
			expect(el.formValue()).toBeInstanceOf(File);
			expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('rapport.pdf gekozen');
		});

		it('refuses a drop that accept rules out, keeps the previous file and says why', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field accept=".pdf"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, pdf('rapport.pdf'));
			const listener = vi.fn();
			el.addEventListener('change', listener);
			drag(el, 'drop', transfer(png('foto.png')));
			await waitForUpdate(el);
			expect(listener).not.toHaveBeenCalled();
			expect(el.files.map((f) => f.name)).toEqual(['rapport.pdf']);
			expect(valueText(el)).toBe('Alleen PDF');
			expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('Alleen PDF');

			el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
			await waitForUpdate(el);
			expect(fullName(el)).toBe('rapport.pdf');
		});

		it('names the types accept takes, and says each file with multiple', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field multiple accept=".png,.jpg,image/webp"></nldd-file-field>');
			await waitForUpdate(el);
			drag(el, 'drop', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(emptyText(el)).toBe('Alleen PNG, JPG of WEBP');
		});

		it('gives the field back after a few seconds, and keeps the message for a screen reader', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field accept=".pdf"></nldd-file-field>');
			await waitForUpdate(el);
			vi.useFakeTimers();
			try {
				drag(el, 'drop', transfer(png('foto.png')));
				await el.updateComplete;
				expect(shownText(el)).toBe('Alleen PDF');
				vi.advanceTimersByTime(4000);
				await el.updateComplete;
				expect(shownText(el)).toBe('Bestand kiezen of sleep het hierheen');
				expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('Alleen PDF');
			} finally {
				vi.useRealTimers();
			}
		});

		it('a file taken while a refusal shows is not overwritten by it', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field accept=".pdf"></nldd-file-field>');
			await waitForUpdate(el);
			vi.useFakeTimers();
			try {
				drag(el, 'drop', transfer(png('foto.png')));
				await el.updateComplete;
				drag(el, 'drop', transfer(pdf('rapport.pdf')));
				await el.updateComplete;
				vi.advanceTimersByTime(4000);
				await el.updateComplete;
				expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('rapport.pdf gekozen');

				drag(el, 'drop', transfer(png('foto.png')));
				await el.updateComplete;
				choose(el, pdf('notulen.pdf'));
				await el.updateComplete;
				vi.advanceTimersByTime(4000);
				await el.updateComplete;
				expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('');
				expect(shownText(el)).not.toBe('Alleen PDF');
			} finally {
				vi.useRealTimers();
			}
		});

		it('refuses more than one file without multiple', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
			await waitForUpdate(el);
			drag(el, 'drop', transfer(txt('a.txt'), txt('b.txt')));
			await waitForUpdate(el);
			expect(el.files).toEqual([]);
			expect(valueText(el)).toBe('Sleep één bestand');
		});

		it('matches accept on MIME wildcards and extensions', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field multiple accept="image/*,.pdf"></nldd-file-field>');
			await waitForUpdate(el);
			drag(el, 'drop', transfer(png('foto.png'), pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(el.files).toHaveLength(2);
		});

		it('takes the drag over itself, and refuses already when the type rules it out', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field accept=".pdf"></nldd-file-field>');
			await waitForUpdate(el);
			const over = drag(el, 'dragover', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(over.defaultPrevented).toBe(true);
			expect(el.shadowRoot!.querySelector('.file-field')!.classList.contains('is-drag-over')).toBe(true);
			expect(valueText(el)).toBe('Zet het bestand hier neer');

			drag(el, 'dragover', transfer(png('foto.png')));
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.file-field')!.classList.contains('is-drag-rejected')).toBe(true);
			expect(valueText(el)).toBe('Alleen PDF');
		});

		it('marks itself while files are dragged elsewhere on the page, and keeps them from opening there', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
			await waitForUpdate(el);
			const over = drag(document.body, 'dragover', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.file-field')!.classList.contains('is-drag-page')).toBe(true);
			expect(emptyText(el)).toBe('Sleep het bestand hierheen');
			expect(over.defaultPrevented).toBe(true);

			const drop = drag(document.body, 'drop', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(drop.defaultPrevented).toBe(true);
			expect(el.shadowRoot!.querySelector('.file-field')!.classList.contains('is-drag-page')).toBe(false);
		});

		it('says a drop replaces the chosen file, without the buttons, while files are dragged', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, pdf('rapport.pdf'));
			await waitForUpdate(el);
			const replaceText = () => shownText(el);
			const rowActive = () => el.shadowRoot!.querySelector('.file-field__chosen-file')!.classList.contains('is-active');
			drag(document.body, 'dragover', transfer(pdf('nieuw.pdf')));
			await waitForUpdate(el);
			expect(replaceText()).toBe('Sleep hierheen om te vervangen');
			expect(rowActive()).toBe(false);
			drag(el, 'dragover', transfer(pdf('nieuw.pdf')));
			await waitForUpdate(el);
			expect(replaceText()).toBe('Zet hier neer om te vervangen');
			drag(el, 'drop', transfer(pdf('nieuw.pdf')));
			await waitForUpdate(el);
			expect(fullName(el)).toBe('nieuw.pdf');
			expect(rowActive()).toBe(true);
		});

		it('takes a dragover on its inner elements before the window refuses it', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
			await waitForUpdate(el);
			const inner = el.shadowRoot!.querySelector('.file-field__text')!;
			const over = drag(inner, 'dragover', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(over.defaultPrevented).toBe(true);
			expect(el.shadowRoot!.querySelector('.file-field')!.classList.contains('is-drag-over')).toBe(true);
		});

		it('leaves a drop alone that an editable field takes', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
			await waitForUpdate(el);
			const area = document.createElement('textarea');
			document.body.append(area);
			const drop = drag(area, 'drop', transfer(pdf('rapport.pdf')));
			expect(drop.defaultPrevented).toBe(false);
			area.remove();
		});

		it('takes no drop when disabled', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field disabled></nldd-file-field>');
			await waitForUpdate(el);
			drag(el, 'drop', transfer(pdf('rapport.pdf')));
			await waitForUpdate(el);
			expect(el.files).toEqual([]);
		});
	});

	describe('a long name', () => {
		let unloadTokens: () => void;
		beforeEach(() => {
			unloadTokens = loadTokens();
		});
		afterEach(() => unloadTokens());

		const long = 'Schermafbeelding van de aanvraag voor dakisolatie met alle bijlagen.png';
		const shown = (el: NLDDFileField) => el.shadowRoot!.querySelector('.file-field__name')!.textContent!.trim();
		const tooltip = (el: NLDDFileField) => el.shadowRoot!.querySelector('nldd-tooltip')!;

		it('is cut to the lines it has, its start giving way and its end in view, with the whole name in a tooltip', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 260px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt(long));
			await vi.waitFor(() => expect(shown(el)).toContain('…'));
			const [start, end] = shown(el).split('…');
			expect(long.startsWith(start)).toBe(true);
			expect(end).toBe('bijlagen.png');
			expect(tooltip(el).getAttribute('text')).toBe(long);
			expect(tooltip(el).getAttribute('timing')).toBe('delay');
			expect(fullName(el)).toBe(long);
		});

		it('has the tooltip after the field got wide enough for one line at once, but not for the name', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 260px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt('Aanvraag dakisolatie voor de hele straat met alle bijlagen en fotos versie 3.pdf'));
			await vi.waitFor(() => expect(el._nameLines).toBe(2));
			await waitForUpdate(el);
			// The measurements after the first render are over.
			await new Promise((resolve) => setTimeout(resolve, 300));
			el.style.width = '500px';
			await vi.waitFor(() => expect(el._nameLines).toBe(1));
			await vi.waitFor(() => expect(tooltip(el).getAttribute('timing')).toBe('delay'));
			el.style.maxWidth = 'none';
			el.style.width = '1200px';
			await vi.waitFor(() => expect(tooltip(el).getAttribute('timing')).toBe('never'));
		});

		it('cuts a name with a dot and no extension at its start, and an end that does not fit with an ellipsis', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 440px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt('Besluit nr. 12 over de aanvraag dakisolatie van de gemeente'));
			await waitForUpdate(el);
			const part = (name: string) => el.shadowRoot!.querySelector<HTMLElement>(`.file-field__name-${name}`)!;
			expect(part('end').textContent).toBe('gemeente');
			expect(part('start').clientWidth).toBeGreaterThan(100);
			el.variant = 'area';
			el.style.width = '120px';
			choose(el, txt('jaarplan.xlsx'));
			await vi.waitFor(() => expect(tooltip(el).getAttribute('timing')).toBe('delay'));
			const name = el.shadowRoot!.querySelector('.file-field__name')!.getBoundingClientRect();
			expect(part('end').getBoundingClientRect().right).toBeLessThanOrEqual(name.right + 0.5);
			expect(getComputedStyle(part('end')).textOverflow).toBe('ellipsis');
		});

		it('takes the lines the field has anyway, and is cut only once those are full', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 300px"></nldd-file-field>');
			await waitForUpdate(el);
			const empty = el.getBoundingClientRect().height;
			choose(el, txt('Screenshot 2026-11-02 at 22.14.png'));
			await vi.waitFor(() => expect(el._nameLines).toBe(2));
			await waitForUpdate(el);
			expect(shown(el)).toBe('Screenshot 2026-11-02 at 22.14.png');
			expect(el.getBoundingClientRect().height).toBe(empty);
			choose(el, txt('Aanvraag A-1042 dakisolatie offerte en tekeningen definitief versie 3.pdf'));
			await vi.waitFor(() => expect(shown(el)).toContain('…'));
			expect(shown(el).endsWith('.pdf')).toBe(true);
			expect(el.getBoundingClientRect().height).toBe(empty);
		});

		it('breaks a name on more lines before a dot and after an underscore, as it measures it', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 300px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt('IMG_20261128_123456_aanvraag_dakisolatie.jpg'));
			await vi.waitFor(() => expect(el._nameLines).toBe(2));
			await waitForUpdate(el);
			const name = el.shadowRoot!.querySelector('.file-field__name')!;
			expect(name.querySelectorAll('wbr').length).toBeGreaterThan(0);
			// The text itself is unchanged: a copy or a search gets the name as it is.
			expect(shown(el).replace('…', '')).not.toMatch(/\s/);
		});

		it('leaves a cut on one line to CSS, with the same end in view', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field variant="area" style="width: 320px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt(long));
			await vi.waitFor(() => expect(tooltip(el).getAttribute('timing')).toBe('delay'));
			const root = el.shadowRoot!;
			expect(root.querySelector('.file-field__name-end')!.textContent).toBe('bijlagen.png');
			const start = root.querySelector<HTMLElement>('.file-field__name-start')!;
			expect(start.scrollWidth).toBeGreaterThan(start.clientWidth);
			expect(el._fittedName).toBeNull();
		});

		it('falls back to the CSS cut while it has no width, instead of keeping an old one', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 260px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt(long));
			await vi.waitFor(() => expect(shown(el)).toContain('…'));
			el.style.display = 'none';
			await vi.waitFor(() => expect(el.shadowRoot!.querySelector('.file-field__name-end')).not.toBeNull());
			expect(tooltip(el).getAttribute('timing')).toBe('never');
		});

		it('stays whole without a tooltip where it fits', async () => {
			el = await fixture<NLDDFileField>('<nldd-file-field style="width: 400px"></nldd-file-field>');
			await waitForUpdate(el);
			choose(el, txt('rapport.pdf'));
			await waitForUpdate(el);
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(tooltip(el).getAttribute('timing')).toBe('never');
			expect(shown(el)).toBe('rapport.pdf');
		});
	});

	it('keeps its height when the text changes, however narrow it is', async () => {
		const unload = loadTokens();
		el = await fixture<NLDDFileField>('<nldd-file-field accept=".png,.jpg,image/webp" style="width: 160px"></nldd-file-field>');
		await waitForUpdate(el);
		const height = () => el.getBoundingClientRect().height;
		const resting = height();
		drag(document.body, 'dragover', transfer(png('foto.png')));
		await waitForUpdate(el);
		expect(height()).toBe(resting);
		drag(el, 'dragover', transfer(pdf('rapport.pdf')));
		await waitForUpdate(el);
		expect(shownText(el)).toBe('Alleen PNG, JPG of WEBP');
		expect(height()).toBe(resting);
		unload();
	});
});

describe('nldd-file-field – variant="area"', () => {
	let el: NLDDFileField;
	let unloadTokens: () => void;

	beforeEach(() => {
		unloadTokens = loadTokens();
	});

	afterEach(() => {
		if (el) cleanup(el);
		unloadTokens();
	});

	const area = async (attributes = '') => {
		el = await fixture<NLDDFileField>(`<nldd-file-field variant="area" accessible-label="Bewijsstuk" style="width: 400px" ${attributes}></nldd-file-field>`);
		await waitForUpdate(el);
		return el.shadowRoot!;
	};

	it('leaves the attribute off for the default control', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		expect(el.variant).toBe('control');
		expect(el.hasAttribute('variant')).toBe(false);
		expect(el.shadowRoot!.querySelector('.file-field--area')).toBeNull();
	});

	it.each(['sm', 'md'])('is as high with a file as without at %s', async (size) => {
		await area(`size="${size}"`);
		const empty = el.getBoundingClientRect().height;
		choose(el, pdf('rapport.pdf'));
		await waitForUpdate(el);
		expect(el.getBoundingClientRect().height).toBe(empty);
	});

	it('shows the upload icon and the types accept takes, inside the one button', async () => {
		const root = await area('accept=".pdf,.jpg"');
		const button = root.querySelector('.file-field__choose-button')!;
		expect(button.querySelector('.file-field__upload-icon')).not.toBeNull();
		expect(button.querySelector('.file-field__accepted-types')!.textContent).toBe('Toegestaan: PDF of JPG');
	});

	it('leaves the accepted types out without accept', async () => {
		const root = await area();
		expect(root.querySelector('.file-field__accepted-types')).toBeNull();
	});

	it('stacks the file icon, the name and two text buttons once a file is chosen', async () => {
		const root = await area();
		choose(el, pdf('offerte.pdf'));
		await waitForUpdate(el);
		const buttons = [...root.querySelectorAll('.file-field__edit-button-group nldd-button')];
		expect(buttons.map((button) => button.getAttribute('text'))).toEqual(['Wijzigen', 'Wis selectie']);
		expect(root.querySelector('.file-field__edit-button-group nldd-icon-button')).toBeNull();
		expect(fullName(el)).toBe('offerte.pdf');
	});

	it('colors the upload icon and the accepted types like the text while files are dragged over it', async () => {
		const root = await area('accept=".pdf"');
		const icon = () => root.querySelector('.file-field__choose-button .file-field__upload-icon') as HTMLElement;
		const accent = getComputedStyle(root.querySelector('.file-field__choose-text')!).color;
		const resting = getComputedStyle(icon()).color;
		drag(el, 'dragover', transfer(pdf('rapport.pdf')));
		await waitForUpdate(el);
		expect(getComputedStyle(icon()).color).toBe(accent);
		expect(getComputedStyle(icon()).color).not.toBe(resting);
		expect(getComputedStyle(root.querySelector('.file-field__accepted-types')!).color).toBe(accent);
		drag(el, 'dragover', transfer(png('foto.png')));
		await waitForUpdate(el);
		expect(getComputedStyle(icon()).color).toBe(getComputedStyle(root.querySelector('.file-field__rejected-text')!).color);
		drag(el, 'dragleave', transfer(png('foto.png')));
	});

	it('shows the upload icon over the replace text when a file is dragged onto a chosen one', async () => {
		const root = await area();
		choose(el, pdf('offerte.pdf'));
		await waitForUpdate(el);
		expect(root.querySelector('.file-field__replace-area .file-field__upload-icon')).not.toBeNull();
	});

	it('stacks and centers its content, also where a hidden message would wrap', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field variant="area" accept=".jpg" style="width: 300px"></nldd-file-field>');
		await waitForUpdate(el);
		choose(el, new File(['x'], 'Screenshot 2026-10-27 at 18.13.29.jpg', { type: 'image/jpeg' }));
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		const box = (selector: string) => root.querySelector(selector)!.getBoundingClientRect();
		const field = el.getBoundingClientRect();
		const icon = box('.file-field__file-icon');
		const value = box('.file-field__value');
		const button = box('.file-field__edit-button-group nldd-button');
		expect(value.top).toBeGreaterThanOrEqual(icon.bottom);
		expect(button.top).toBeGreaterThan(value.bottom);
		expect(Math.abs((icon.top - field.top) - (field.bottom - button.bottom))).toBeLessThanOrEqual(1);
	});

	it('keeps its height when a file is chosen and cleared', async () => {
		await area('accept=".pdf"');
		const empty = el.getBoundingClientRect().height;
		choose(el, pdf('offerte.pdf'));
		await waitForUpdate(el);
		expect(el.getBoundingClientRect().height).toBe(empty);
		(el.shadowRoot!.querySelectorAll('.file-field__edit-button-group nldd-button')[1] as HTMLElement).click();
		await waitForUpdate(el);
		expect(el.files).toEqual([]);
		expect(el.getBoundingClientRect().height).toBe(empty);
	});
});

describe('nldd-file-field – required and disabled', () => {
	let form: HTMLFormElement;

	afterEach(() => cleanup(form));

	// The disabled inner input still reports valueMissing, with an empty message:
	// setValidity throws on that pair unless the field leaves it out.
	it('renders without an error and does not block its form', async () => {
		const errors: string[] = [];
		const onError = (event: ErrorEvent) => {
			errors.push(event.message);
			event.preventDefault();
		};
		window.addEventListener('error', onError);
		form = await fixture<HTMLFormElement>('<form><nldd-file-field name="f" label="Bijlage" required disabled></nldd-file-field></form>');
		const field = form.querySelector<NLDDFileField>('nldd-file-field')!;
		await waitForUpdate(field);
		window.removeEventListener('error', onError);
		expect(errors).toEqual([]);
		expect(form.checkValidity()).toBe(true);
	});
});

describe('nldd-file-field – breaking long words', () => {
	let el: NLDDFileField;

	afterEach(() => cleanup(el));

	it('gives the instruction wrapUiText and a wrapped name wrapFileName', async () => {
		el = await fixture<NLDDFileField>('<nldd-file-field></nldd-file-field>');
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		expect(wrapOf(root.querySelector('.file-field__text')!)).toEqual(wrapOfSets(wrapUiText));
		const name = document.createElement('span');
		name.className = 'file-field__name is-wrapped';
		root.append(name);
		expect(wrapOf(name)).toEqual(wrapOfSets(wrapFileName));
		name.remove();
	});
});
