import { describe, it, expect, beforeEach, afterEach, onTestFinished, vi } from 'vitest';
import { page } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { setTranslations } from '../../../utilities/translations.js';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.js';
import { loadTokens } from '../../../test-tokens.js';
import './search.js';
import '../../actions/button/button.js';
import '../../lists-and-tables/list/list.js';
import '../../lists-and-tables/cells/text-cell/text-cell.js';
import type { NLDDSearch } from './search.js';
import type { NLDDSearchField } from '../../inputs/search-field/search-field.js';

const RESULTS = `
	<nldd-list type="listbox" accessible-label="Aanvragen">
		<nldd-list-item id="a" button><nldd-text-cell text="Aanvraag A-1042"></nldd-text-cell></nldd-list-item>
		<nldd-list-item id="b" button><nldd-text-cell text="Aanvraag A-1043"></nldd-text-cell></nldd-list-item>
	</nldd-list>
	<nldd-list type="listbox" accessible-label="Dossiers">
		<nldd-list-item id="c" button><nldd-text-cell text="Dossier D-318"></nldd-text-cell></nldd-list-item>
	</nldd-list>
`;

describe('nldd-search', () => {
	let el: NLDDSearch;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mount = async (inner = RESULTS, attrs = '') => {
		el = await fixture<NLDDSearch>(`<nldd-search ${attrs}>${inner}</nldd-search>`);
		await waitForUpdate(el);
		return el;
	};
	const settle = async () => {
		await waitForUpdate(el);
		await waitForUpdate(el);
	};
	const open = async () => {
		el.show();
		await settle();
	};
	const dialog = () => el.shadowRoot!.querySelector('dialog')!;
	const input = () => el.shadowRoot!.querySelector<NLDDSearchField>('nldd-search-field')!._input;
	const press = async (key: string) => {
		const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true });
		input().dispatchEvent(event);
		await settle();
		return event;
	};
	const type = async (value: string) => {
		input().value = value;
		input().dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		await settle();
	};
	const active = () => input().ariaActiveDescendantElement?.id ?? null;

	it('renders without errors', async () => {
		await mount();
		expect(el.shadowRoot).not.toBeNull();
		expect(dialog().open).toBe(false);
	});

	it('has a translated placeholder unless the app sets one', async () => {
		onTestFinished(() => setTranslations({}));
		setTranslations({ 'components.search.placeholder-label': 'Search' });
		await mount();
		await open();
		expect(input().placeholder).toBe('Search');
		el.placeholder = 'Zoek een aanvraag';
		await settle();
		expect(input().placeholder).toBe('Zoek een aanvraag');
	});

	it('keeps the change of its field to itself', async () => {
		await mount();
		await open();
		const onChange = vi.fn();
		el.addEventListener('change', onChange);
		await type('aan');
		input().dispatchEvent(new Event('change', { bubbles: true }));
		expect(onChange).not.toHaveBeenCalled();
	});

	it('opens with the focus in the field, and marks the first option once someone types', async () => {
		await mount();
		await open();
		expect(dialog().open).toBe(true);
		expect(input().matches(':focus')).toBe(true);
		expect(active()).toBeNull();
		await type('aan');
		expect(active()).toBe('a');
		await type('');
		expect(active()).toBeNull();
	});

	it('walks the options of all lists, around the ends', async () => {
		await mount();
		await open();
		await type('a');
		await press('ArrowDown');
		await press('ArrowDown');
		expect(active()).toBe('c');
		await press('ArrowDown');
		expect(active()).toBe('a');
		await press('ArrowUp');
		expect(active()).toBe('c');
	});

	it('skips hidden options, also in a hidden list', async () => {
		await mount();
		await open();
		await type('a');
		el.querySelector('#a')!.setAttribute('hidden', '');
		el.querySelectorAll('nldd-list')[1].setAttribute('hidden', '');
		await settle();
		expect(active()).toBe('b');
		await press('ArrowDown');
		expect(active()).toBe('b');
	});

	it('goes back to the first option after a new query', async () => {
		await mount();
		await open();
		await press('ArrowDown');
		await type('aan');
		expect(active()).toBe('a');
	});

	it('fires one input per keystroke, with itself as target', async () => {
		await mount();
		const heard: Array<[EventTarget | null, string]> = [];
		el.addEventListener('input', (event) => heard.push([event.target, (event as unknown as CustomEvent).detail.value]));
		await open();
		await type('dak');
		expect(heard).toEqual([[el, 'dak']]);
		expect(el.value).toBe('dak');
	});

	it('Enter follows the active option and closes, without a search event', async () => {
		await mount();
		const chosen = vi.fn();
		const clicked = vi.fn();
		const searched = vi.fn();
		el.addEventListener('choose', (event) => chosen((event as CustomEvent).detail.item.id));
		el.querySelector('#b')!.addEventListener('click', clicked);
		el.addEventListener('search', searched);
		await open();
		await type('a');
		await press('ArrowDown');
		await press('Enter');
		expect(clicked).toHaveBeenCalledTimes(1);
		expect(chosen).toHaveBeenCalledWith('b');
		expect(searched).not.toHaveBeenCalled();
		expect(el.open).toBe(false);
	});

	it('stays open when choose is prevented', async () => {
		await mount();
		el.addEventListener('choose', (event) => event.preventDefault());
		await open();
		await type('a');
		await press('Enter');
		expect(el.open).toBe(true);
	});

	it('Enter without options fires search', async () => {
		await mount('');
		const searched = vi.fn();
		el.addEventListener('search', (event) => searched((event as CustomEvent).detail.value));
		await open();
		await type('dak');
		await press('Enter');
		expect(searched).toHaveBeenCalledWith('dak');
	});

	it('Escape empties the field first, and then closes', async () => {
		await mount();
		await open();
		await type('dak');
		await press('Escape');
		expect(el.value).toBe('');
		expect(el.open).toBe(true);
		await press('Escape');
		expect(el.open).toBe(false);
	});

	it('says there is nothing only once there is a query, and not while loading', async () => {
		await mount('');
		await open();
		const empty = () => el.shadowRoot!.querySelector<HTMLElement>('.search__empty')!.hidden;
		expect(empty()).toBe(true);
		await type('zzz');
		expect(empty()).toBe(false);
		el.loading = true;
		await settle();
		expect(empty()).toBe(true);
		expect(el.shadowRoot!.querySelector('.search__loading')).not.toBeNull();
	});

	it('shows suggestions only while the field is empty and there is nothing to show', async () => {
		await mount('<p slot="suggestions">Dakisolatie</p>');
		await open();
		const shown = () => el.querySelector('p')!.checkVisibility();
		expect(shown()).toBe(true);
		await type('dak');
		expect(shown()).toBe(false);
		await press('Escape');
		expect(shown()).toBe(true);
		el.insertAdjacentHTML('beforeend', RESULTS);
		await settle();
		expect(shown()).toBe(false);
	});

	it('closes when the bar it is in goes off the screen', async () => {
		await mount();
		await open();
		el.parentElement!.style.display = 'none';
		await vi.waitFor(() => expect(el.open).toBe(false));
	});

	it('still closes when it is hidden after it was moved while open', async () => {
		await mount();
		await open();
		const box = document.createElement('div');
		el.parentElement!.append(box);
		box.append(el);
		await settle();
		expect(el.open).toBe(true);
		box.style.display = 'none';
		await vi.waitFor(() => expect(el.open).toBe(false));
	});

	it('leaves no room for the results while there are none', async () => {
		await mount('<p>Nog geen lijst</p>');
		el.show();
		await waitForUpdate(el);
		const results = el.shadowRoot!.querySelector('.search__results')!;
		expect(getComputedStyle(results).display).toBe('none');
	});

	it('is only the field in the window without suggestions, and asks for a term in the sheet', async () => {
		await mount('');
		el.show();
		await waitForUpdate(el);
		const body = el.shadowRoot!.querySelector('.search__body')!;
		const isWindow = matchMedia('(min-width: 641px)').matches;
		expect(getComputedStyle(body).display).toBe(isWindow ? 'none' : 'flex');
		el.value = 'dak';
		await waitForUpdate(el);
		expect(getComputedStyle(body).display).toBe('flex');
	});

	it('puts what it says in the sheet in the middle under the field', async () => {
		const [width, height] = [window.innerWidth, window.innerHeight];
		await page.viewport(390, 800);
		onTestFinished(() => page.viewport(width, height));
		await mount('');
		await open();
		const middle = (selector: string) => {
			const { top, height } = el.shadowRoot!.querySelector(`${selector} nldd-inline-dialog`)!.getBoundingClientRect();
			return top + height / 2;
		};
		const header = el.shadowRoot!.querySelector('.search__header')!.getBoundingClientRect();
		const body = el.shadowRoot!.querySelector('.search__body')!;
		const room = () => (header.bottom + parseFloat(getComputedStyle(body).paddingTop) + body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom)) / 2;
		expect(Math.abs(middle('.search__suggestions') - room())).toBeLessThan(1);
		await type('xyz');
		expect(Math.abs(middle('.search__empty') - room())).toBeLessThan(1);
		expect(body.getBoundingClientRect().bottom).toBeCloseTo(dialog().getBoundingClientRect().bottom, 0);
	});

	it.each(['Sluit', 'Zoeken afsluiten'])('leaves the room for "%s" next to the field on a narrow screen', async (text) => {
		const [width, height] = [window.innerWidth, window.innerHeight];
		await page.viewport(320, 640);
		onTestFinished(() => page.viewport(width, height));
		await mount('');
		el.translations = { 'components.search.dismiss-action': text };
		await open();
		const button = el.shadowRoot!.querySelector<HTMLElement>('.search__dismiss-button nldd-button')!;
		const label = button.shadowRoot!.querySelector('.button__text')!;
		expect(label.textContent!.trim()).toBe(text);
		expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
		const shown = button.getBoundingClientRect().width;
		button.style.width = 'max-content';
		button.style.flexShrink = '0';
		expect(shown).toBeCloseTo(button.getBoundingClientRect().width, 0);
	});

	it('keeps the focus in the field, and the active option marked, on a press', async () => {
		await mount();
		await open();
		await type('a');
		const row = el.querySelector('#a')!.shadowRoot!;
		row.querySelector('.list-item__action')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true }));
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
		expect(row.querySelector('.list-item')!.classList.contains('is-highlighted')).toBe(true);
		window.dispatchEvent(new PointerEvent('pointerup'));
	});

	it('gives loading and no results the same room in the window', async () => {
		onTestFinished(loadTokens());
		const [width, height] = [window.innerWidth, window.innerHeight];
		await page.viewport(1100, 800);
		onTestFinished(() => page.viewport(width, height));
		await mount('');
		await open();
		await type('xyz');
		const empty = dialog().offsetHeight;
		expect(el.shadowRoot!.querySelector<HTMLElement>('.search__empty')!.offsetHeight).toBe(160);
		el.loading = true;
		await waitForUpdate(el);
		expect(dialog().offsetHeight).toBe(empty);
	});

	it('leaves room under the header for the ring of what comes first', async () => {
		onTestFinished(loadTokens());
		await mount();
		await open();
		const header = el.shadowRoot!.querySelector('.search__header')!.getBoundingClientRect();
		const results = el.shadowRoot!.querySelector('.search__results')!.getBoundingClientRect();
		expect(results.top - header.bottom).toBeGreaterThanOrEqual(4);
	});

	it('fades the edge where more content waits, and not when all of it fits', async () => {
		onTestFinished(loadTokens());
		await mount(`${RESULTS}<div id="long" style="height: 2000px"></div>`);
		await open();
		const opacity = (edge: string) => Number(getComputedStyle(el.shadowRoot!.querySelector(`.search__${edge}-fade`)!).opacity);
		await vi.waitFor(() => expect([opacity('start'), opacity('end')]).toEqual([0, 1]));
		dialog().scrollTop = 200;
		await vi.waitFor(() => expect([opacity('start'), opacity('end')]).toEqual([1, 1]));
		dialog().scrollTop = dialog().scrollHeight;
		await vi.waitFor(() => expect([opacity('start'), opacity('end')]).toEqual([1, 0]));
		dialog().scrollTop = 200;
		el.querySelector<HTMLElement>('#long')!.style.height = '0';
		await vi.waitFor(() => expect([opacity('start'), opacity('end')]).toEqual([0, 0]));
	});

	it('shows recent pages as a plain list while the field is empty, and the sheet asks for a term once they are hidden', async () => {
		await mount(`<nldd-container slot="suggestions"><nldd-list accessible-label="Recent"><nldd-list-item id="r" button><nldd-text-cell text="Aanvraag"></nldd-text-cell></nldd-list-item></nldd-list></nldd-container>${RESULTS.replaceAll('<nldd-list ', '<nldd-list hidden ')}`);
		await open();
		const recent = el.querySelector<HTMLElement>('[slot="suggestions"]')!;
		const asksForTerm = () => el.shadowRoot!.querySelector('.search__suggestions nldd-inline-dialog') !== null;
		expect(recent.checkVisibility()).toBe(true);
		expect(asksForTerm()).toBe(false);
		// A plain row is a tab stop, which an option is not.
		expect(el.querySelector('#r')!.shadowRoot!.querySelector('.list-item__action')!.getAttribute('tabindex')).not.toBe('-1');
		await press('ArrowDown');
		expect(active()).toBeNull();
		await type('aan');
		expect(recent.checkVisibility()).toBe(false);
		await type('');
		recent.hidden = true;
		await settle();
		expect(asksForTerm()).toBe(true);
	});

	it('focuses the field while open, and else what opens it', async () => {
		await mount('<nldd-button slot="trigger" text="Zoeken"></nldd-button>' + RESULTS);
		el.focus();
		expect(document.activeElement).toBe(el.querySelector('nldd-button'));
		await open();
		input().blur();
		el.focus();
		expect(el.shadowRoot!.activeElement?.localName).toBe('nldd-search-field');
	});

	describe('trigger', () => {
		const field = () => el.querySelector<NLDDSearchField>('[slot="trigger"]')!;

		it('a button opens it and says so', async () => {
			await mount('<nldd-button slot="trigger" text="Zoek"></nldd-button>');
			const button = el.querySelector('nldd-button')!;
			expect(button.shadowRoot!.querySelector('button')!.getAttribute('aria-haspopup')).toBe('dialog');
			button.click();
			await settle();
			expect(el.open).toBe(true);
			expect(button.expanded).toBe(true);
		});

		it('a field does not open on focus, and does on a click', async () => {
			await mount('<nldd-search-field slot="trigger"></nldd-search-field>');
			field().focus();
			await settle();
			expect(el.open).toBe(false);
			field()._input.click();
			await settle();
			expect(el.open).toBe(true);
		});

		it('typing in a field goes on in the overlay, and the app hears one input', async () => {
			await mount('<nldd-search-field slot="trigger"></nldd-search-field>');
			const heard: Array<[EventTarget | null, string]> = [];
			el.addEventListener('input', (event) => heard.push([event.target, (event as unknown as CustomEvent).detail.value]));
			field()._input.value = 'd';
			field()._input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			await settle();
			expect(el.open).toBe(true);
			expect(input().value).toBe('d');
			expect(input().selectionStart).toBe(1);
			expect(field().value).toBe('');
			expect(field()._input.value).toBe('');
			expect(heard).toEqual([[el, 'd']]);
		});

		it('gives the focus back when it closes', async () => {
			await mount('<nldd-search-field slot="trigger"></nldd-search-field>');
			field().focus();
			await open();
			el.hide();
			await vi.waitFor(() => expect(dialog().open).toBe(false));
			expect(field()._input.matches(':focus')).toBe(true);
		});
	});

	describe('opened with a tap', () => {
		beforeEach(_resetInputModalityForTesting);
		afterEach(_resetInputModalityForTesting);

		const tap = async (target: Element = document.body) => {
			target.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
			await settle();
		};

		it('has no active option until an arrow key', async () => {
			await mount();
			await tap();
			await open();
			expect(active()).toBeNull();
			await type('a');
			expect(active()).toBeNull();
			await press('ArrowDown');
			expect(active()).toBe('a');
		});

		it('puts the keyboard away on Enter and follows nothing', async () => {
			await mount();
			await tap();
			await open();
			await type('aanvraag');
			const seen: string[] = [];
			for (const name of ['choose', 'search']) el.addEventListener(name, () => seen.push(name));
			await press('Enter');
			expect(seen).toEqual(['search']);
			expect(dialog().open).toBe(true);
			expect(input().matches(':focus')).toBe(false);
		});

		it('leaves a tapped result as it is when the search stays open', async () => {
			await mount();
			await tap();
			await open();
			el.addEventListener('choose', (event) => event.preventDefault());
			const row = el.querySelector<HTMLElement>('#b')!;
			await tap(row);
			row.shadowRoot!.querySelector<HTMLElement>('.list-item__action')!.click();
			await settle();
			expect(active()).toBeNull();
		});
	});

	const onlyKeydown = (init: KeyboardEventInit) => {
		const event = new KeyboardEvent('keydown', { bubbles: true, composed: true, cancelable: true, ...init });
		input().dispatchEvent(event);
		return event;
	};

	it('leaves the focus with the stand-in while the sheet slides in, with the last query selected', async () => {
		vi.spyOn(window, 'matchMedia').mockImplementation((media) => ({ matches: media.includes('coarse'), media, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
		onTestFinished(() => { vi.restoreAllMocks(); });
		await mount(RESULTS, 'value="aan"');
		dialog().style.animation = 'test-slide 10s';
		await open();
		expect(el.shadowRoot!.activeElement?.localName).toBe('input');
		expect([input().selectionStart, input().selectionEnd]).toEqual([0, 3]);
		dialog().dispatchEvent(new AnimationEvent('animationend'));
		expect(input().matches(':focus')).toBe(true);
	});

	it('drops the repeats of the Enter that chose', async () => {
		await mount();
		await open();
		await type('aan');
		onlyKeydown({ key: 'Enter' });
		const repeat = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
		document.body.dispatchEvent(repeat);
		expect(repeat.defaultPrevented).toBe(true);
		document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
	});

	it('chooses once, also for a second press while it closes', async () => {
		await mount();
		dialog().style.animationDuration = '10s';
		await open();
		await type('aan');
		const onChoose = vi.fn();
		const onClick = vi.fn();
		el.addEventListener('choose', onChoose);
		el.querySelector('#a')!.addEventListener('click', onClick);
		const action = el.querySelector('#a')!.shadowRoot!.querySelector<HTMLElement>('.list-item__action')!;
		action.click();
		action.click();
		onlyKeydown({ key: 'Enter' });
		expect(onChoose).toHaveBeenCalledTimes(1);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('leaves the keys of a composition alone', async () => {
		await mount();
		await open();
		await type('aan');
		const onChoose = vi.fn();
		const onSearch = vi.fn();
		el.addEventListener('choose', onChoose);
		el.addEventListener('search', onSearch);
		onlyKeydown({ key: 'Enter', isComposing: true });
		onlyKeydown({ key: 'Escape', isComposing: true });
		onlyKeydown({ key: 'Enter', keyCode: 229 } as KeyboardEventInit);
		expect(onChoose).not.toHaveBeenCalled();
		expect(onSearch).not.toHaveBeenCalled();
		expect(el.value).toBe('aan');
	});

	it('takes over an accent only once it has its letter', async () => {
		await mount(`<nldd-search-field slot="trigger"></nldd-search-field>${RESULTS}`);
		const onInput = vi.fn();
		el.addEventListener('input', (event) => onInput((event as unknown as CustomEvent).detail.value));
		const field = el.querySelector<NLDDSearchField>('nldd-search-field')!;
		const compose = (type: string) => field._input.dispatchEvent(new CompositionEvent(type, { bubbles: true, composed: true }));
		const write = (value: string) => {
			field._input.value = value;
			field._input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		};
		compose('compositionstart');
		write('´');
		expect(el.open).toBe(false);
		write('é');
		compose('compositionend');
		await settle();
		expect(el.open).toBe(true);
		expect(el.value).toBe('é');
		expect(onInput.mock.calls).toEqual([['é']]);
	});

	it('says there is a list only while there is one', async () => {
		await mount();
		await open();
		expect(input().getAttribute('aria-expanded')).toBe('true');
		el.querySelectorAll('nldd-list').forEach((list) => { list.hidden = true; });
		await settle();
		expect(input().getAttribute('aria-expanded')).toBe('false');
	});

	it('says the text the app shows when nothing matches', async () => {
		await mount('<nldd-inline-dialog slot="empty" text="Zoeken lukt nu niet" supporting-text="Probeer het opnieuw."></nldd-inline-dialog>');
		await open();
		await type('aan');
		const region = el.shadowRoot!.querySelector('.search__announcer')!;
		await vi.waitFor(() => expect(region.textContent).toContain('Zoeken lukt nu niet. Probeer het opnieuw.'), { timeout: 2000 });
	});
});
