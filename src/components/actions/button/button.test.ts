import { _setOSOverride } from '../../../utilities/os.js';
import { describe, it, expect, afterEach, vi, onTestFinished } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import type { NLDDButton } from './button.js';
import { loadTokens } from '../../../test-tokens.js';
import './button.js';
import '../button-group/button-group.js';
import '../../../assets/styles/theme-base.css';
import { wrapUiText } from '../../../utilities/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../utilities/text-wrap.fixtures.js';
import '../menu/menu.js';
import '../../forms/form/form.js';
import '../../layout/popover/popover.js';

describe('nldd-button', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		// A spy on console.warn outlives its test otherwise, and the next spyOn
		// hands back the same one, calls of the earlier test included.
		vi.restoreAllMocks();
	});

	it('verstuurt het formulier waar het `form`-attribuut naar wijst, ook een nldd-form', async () => {
		el = await fixture(`
			<div>
				<nldd-form id="aanvraag">
					<input name="titel">
				</nldd-form>
				<nldd-button
					type="submit"
					form="aanvraag"
					text="Bewaar"
				></nldd-button>
			</div>
		`);
		const button = el.querySelector<NLDDButton>('nldd-button')!;
		await waitForUpdate(button);
		const form = el.querySelector<HTMLElement & { form: HTMLFormElement }>('nldd-form')!.form;
		let submits = 0;
		form.addEventListener('submit', (e) => { e.preventDefault(); submits += 1; });
		button.shadowRoot!.querySelector('button')!.click();
		expect(submits).toBe(1);
	});

	it('doet niets als het `form`-attribuut nergens naar wijst, en zegt dat', async () => {
		el = await fixture<NLDDButton>('<nldd-button type="submit" form="bestaat-niet" text="Bewaar"></nldd-button>');
		const button = el as NLDDButton;
		await waitForUpdate(button);
		expect(() => button.shadowRoot!.querySelector('button')!.click()).not.toThrow();
		// Een klik die niets doet zonder een woord is precies wat dit attribuut
		// kwam oplossen, dus daar hoort een melding bij.
		expect(el.matches(':state(no-form-target)')).toBe(true);
		expect(el.matches(':state(form-target-not-a-form)')).toBe(false);
	});

	it('neemt de breedte over die een groep om hem heen doorgeeft', async () => {
		// --context-button-width is hoe een gestapelde nldd-button-group zijn
		// knoppen laat rekken: de groep zet de variabele en geeft de host de
		// volle breedte. Zonder dit pad valt dat stil om, en zie je het pas in
		// een story. Vertical, niet auto: dan hangt de test niet aan een
		// container query die van de breedte van de testomgeving afhangt.
		el = await fixture(`
			<div style="width: 320px">
				<nldd-button-group orientation="vertical">
					<nldd-button text="Bewaar"></nldd-button>
				</nldd-button-group>
			</div>
		`);
		const button = el.querySelector<NLDDButton>('nldd-button')!;
		await waitForUpdate(el.querySelector('nldd-button-group') as HTMLElement);
		await waitForUpdate(button);
		expect(getComputedStyle(button.shadowRoot!.querySelector('button')!).width).toBe('320px');
	});

	it('houdt zijn eigen breedte in een groep die naast elkaar zet', async () => {
		el = await fixture(`
			<div style="width: 320px">
				<nldd-button-group orientation="horizontal">
					<nldd-button text="Bewaar"></nldd-button>
				</nldd-button-group>
			</div>
		`);
		const button = el.querySelector<NLDDButton>('nldd-button')!;
		await waitForUpdate(el.querySelector('nldd-button-group') as HTMLElement);
		await waitForUpdate(button);
		expect(getComputedStyle(button.shadowRoot!.querySelector('button')!).width).not.toBe('320px');
	});

	it('ziet het verschil met een id van iets dat geen formulier is', async () => {
		el = await fixture<HTMLElement>('<div><div id="geen-formulier"></div><nldd-button type="submit" form="geen-formulier" text="Bewaar"></nldd-button></div>');
		const button = el.querySelector('nldd-button') as NLDDButton;
		await waitForUpdate(button);
		button.shadowRoot!.querySelector('button')!.click();
		expect(button.matches(':state(form-target-not-a-form)')).toBe(true);
		expect(button.matches(':state(no-form-target)')).toBe(false);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-button></nldd-button>');
		await waitForUpdate(el);

		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders text from text attribute', async () => {
		el = await fixture('<nldd-button text="Click me"></nldd-button>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.button__content')!;
		expect(content.textContent).toContain('Click me');
	});

	it('renders a text slot when the text attribute is not set', async () => {
		el = await fixture('<nldd-button><strong slot="text">Bold label</strong></nldd-button>');
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector('.button__text slot[name="text"]') as HTMLSlotElement;
		expect(slot).not.toBeNull();
		const assigned = slot.assignedElements();
		expect(assigned.length).toBe(1);
		expect(assigned[0].textContent).toBe('Bold label');
	});

	it('the text slot wins over the text attribute', async () => {
		el = await fixture('<nldd-button text="Attribuut"><span slot="text">Slot</span></nldd-button>');
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('.button__text slot[name="text"]')!;
		expect(slot.assignedElements()).toEqual([el.querySelector('span')]);
	});

	it('shows the text attribute when the text slot is empty', async () => {
		el = await fixture('<nldd-button text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('.button__text slot[name="text"]')!;
		expect(slot.assignedNodes({ flatten: true }).map(n => n.textContent).join('')).toBe('Opslaan');
	});

	it('forwards aria-label to the inner button element', async () => {
		el = await fixture('<nldd-button accessible-label="Close dialog" text="X"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button');
		expect(inner!.getAttribute('aria-label')).toBe('Close dialog');
	});

	it('does not set aria-label on inner button when property is empty', async () => {
		el = await fixture('<nldd-button text="Click me"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button');
		expect(inner!.hasAttribute('aria-label')).toBe(false);
	});

	it('reflects the size attribute (lg)', async () => {
		el = await fixture<NLDDButton>('<nldd-button size="lg" text="Groot"></nldd-button>');
		await waitForUpdate(el);
		expect(el.getAttribute('size')).toBe('lg');
	});

	it('does not reflect horizontal-alignment="center" by default', async () => {
		el = await fixture('<nldd-button text="X"></nldd-button>');
		await waitForUpdate(el);
		// Default is '' (centered via CSS); the old default reflected
		// horizontal-alignment="center" onto every button, which was noise.
		expect(el.getAttribute('horizontal-alignment')).not.toBe('center');
	});

	it('reflects the horizontal-alignment attribute', async () => {
		el = await fixture('<nldd-button horizontal-alignment="left" text="X"></nldd-button>');
		await waitForUpdate(el);
		expect(el.getAttribute('horizontal-alignment')).toBe('left');
	});

	it('renders supporting text when set', async () => {
		el = await fixture('<nldd-button text="Opslaan" supporting-text="Alle wijzigingen"></nldd-button>');
		await waitForUpdate(el);
		const supporting = el.shadowRoot!.querySelector('.button__supporting-text');
		expect(supporting).not.toBeNull();
		expect(supporting!.textContent).toContain('Alle wijzigingen');
	});

	it('does not render a supporting-text element when not set', async () => {
		el = await fixture('<nldd-button text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.button__supporting-text')).toBeNull();
	});

	it('includes supporting text in the button content (part of the accessible name)', async () => {
		el = await fixture('<nldd-button text="Opslaan" supporting-text="Alle wijzigingen"></nldd-button>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.button__content')!;
		expect(content.textContent).toContain('Opslaan');
		expect(content.textContent).toContain('Alle wijzigingen');
	});

	it('adds the has-supporting-text class to the inner control when supporting text is set', async () => {
		el = await fixture('<nldd-button text="Opslaan" supporting-text="Alle wijzigingen"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.button')!;
		expect(inner.classList.contains('has-supporting-text')).toBe(true);
	});

	it('pins the expandable disclosure chevron to the right (absolute, outside content)', async () => {
		el = await fixture('<nldd-button text="Kies" expandable></nldd-button>');
		await waitForUpdate(el);
		const disclosure = el.shadowRoot!.querySelector('.button__disclosure-icon')!;
		expect(disclosure).not.toBeNull();
		expect(disclosure.parentElement!.classList.contains('button')).toBe(true);
		expect(el.shadowRoot!.querySelector('.button__content .button__disclosure-icon')).toBeNull();
	});

	it('keeps the text of a wide expandable button on its center line, with the room of the chevron on both sides', async () => {
		// Space from the content to the start and the end of the button.
		const sides = async (html: string) => {
			const wrapper = await fixture<HTMLElement>(`<div style="width: 400px">${html}</div>`);
			const button = wrapper.querySelector('nldd-button')!;
			await waitForUpdate(button);
			const box = button.shadowRoot!.querySelector('.button')!.getBoundingClientRect();
			const content = button.shadowRoot!.querySelector('.button__content')!.getBoundingClientRect();
			cleanup(wrapper);
			return [Math.round(content.left - box.left), Math.round(box.right - content.right)];
		};
		const [fullStart, fullEnd] = await sides('<nldd-button text="Blijf op de hoogte" expandable width="full"></nldd-button>');
		expect(fullStart).toBe(fullEnd);
		// A button group stretches its buttons without the width attribute.
		const [groupStart, groupEnd] = await sides('<nldd-button-group><nldd-button text="Blijf op de hoogte" expandable></nldd-button></nldd-button-group>');
		expect(groupStart).toBe(groupEnd);
		expect(groupStart).toBeGreaterThan(40);
		const [ownStart, ownEnd] = await sides('<nldd-button text="Kies" expandable></nldd-button>');
		expect(ownStart).toBeLessThan(ownEnd);
		const [leftStart, leftEnd] = await sides('<nldd-button text="Kies" expandable width="full" horizontal-alignment="left"></nldd-button>');
		expect(leftStart).toBe(ownStart);
		expect(leftEnd).toBeGreaterThan(ownEnd);
		const [rightStart, rightEnd] = await sides('<nldd-button text="Kies" expandable width="full" horizontal-alignment="right"></nldd-button>');
		expect(rightEnd).toBe(ownEnd);
		expect(rightStart).toBeGreaterThan(ownStart);
		el = await fixture('<nldd-button text="Kies"></nldd-button>');
	});
});

describe('nldd-button – corner radius', () => {
	let wrapper: HTMLElement;

	afterEach(() => cleanup(wrapper));

	const radius = (host: Element) => getComputedStyle(host.shadowRoot!.querySelector('button')!).borderRadius;

	it('takes the corner a field passes on, and its own corner outside one', async () => {
		wrapper = await fixture<HTMLElement>(
			'<div style="--semantics-controls-sm-corner-radius: 8px"><nldd-button size="sm" text="Zoek"></nldd-button><div style="--context-control-corner-radius: 5px"><nldd-button size="sm" text="Zoek"></nldd-button></div></div>'
		);
		const [own, nested] = wrapper.querySelectorAll('nldd-button');
		await waitForUpdate(nested as HTMLElement);
		expect(radius(own)).toBe('8px');
		expect(radius(nested)).toBe('5px');
	});
});

describe('nldd-button – icon attributes', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders no icons when no icon attributes are set', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Click me"></nldd-button>');
		await waitForUpdate(el);

		const shadowIcons = el.shadowRoot!.querySelectorAll('.button__start-icon, .button__end-icon');
		expect(shadowIcons.length).toBe(0);
	});

	it('renders start icon from start-icon attribute', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Like" start-icon="heart"></nldd-button>');
		await waitForUpdate(el);

		const startIcon = el.shadowRoot!.querySelector('.button__start-icon');
		const endIcon = el.shadowRoot!.querySelector('.button__end-icon');

		expect(startIcon).not.toBeNull();
		expect(startIcon!.querySelector('nldd-icon')!.getAttribute('icon')).toBe('heart');
		expect(endIcon).toBeNull();
	});

	it('renders end icon from end-icon attribute', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Next" end-icon="arrow-right"></nldd-button>');
		await waitForUpdate(el);

		const startIcon = el.shadowRoot!.querySelector('.button__start-icon');
		const endIcon = el.shadowRoot!.querySelector('.button__end-icon');

		expect(startIcon).toBeNull();
		expect(endIcon).not.toBeNull();
		expect(endIcon!.querySelector('nldd-icon')!.getAttribute('icon')).toBe('arrow-right');
	});

	it('renders both start and end icons', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Favorite" start-icon="heart" end-icon="chevron-down-small"></nldd-button>');
		await waitForUpdate(el);

		const startIcon = el.shadowRoot!.querySelector('.button__start-icon');
		const endIcon = el.shadowRoot!.querySelector('.button__end-icon');

		expect(startIcon).not.toBeNull();
		expect(startIcon!.querySelector('nldd-icon')!.getAttribute('icon')).toBe('heart');
		expect(endIcon).not.toBeNull();
		expect(endIcon!.querySelector('nldd-icon')!.getAttribute('icon')).toBe('chevron-down-small');
	});

	it('wraps the start/end icon in a container span (class on the container, not on nldd-icon)', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" start-icon="heart" end-icon="arrow-right"></nldd-button>');
		await waitForUpdate(el);
		const start = el.shadowRoot!.querySelector('.button__start-icon')!;
		const end = el.shadowRoot!.querySelector('.button__end-icon')!;
		expect(start.tagName.toLowerCase()).toBe('span');
		expect(start.querySelector('nldd-icon')).not.toBeNull();
		expect(end.tagName.toLowerCase()).toBe('span');
		expect(end.querySelector('nldd-icon')).not.toBeNull();
	});

	it('drops its highlight border when a group sets noHighlightBorder, without an attribute', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X"></nldd-button>');
		el.noHighlightBorder = true;
		await waitForUpdate(el);
		expect(el.hasAttribute('no-highlight-border')).toBe(false);
		expect(el.matches(':state(no-highlight-border)')).toBe(true);
		expect(getComputedStyle(el).getPropertyValue('--_button-highlight-border-color').trim()).toBe('transparent');
	});

	it('ignores a no-highlight-border attribute: it is no API', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" no-highlight-border></nldd-button>');
		await waitForUpdate(el);
		expect(el.matches(':state(no-highlight-border)')).toBe(false);
	});

	it('hides the expandable chevron while loading but keeps it laid out', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Kies" expandable loading></nldd-button>');
		await waitForUpdate(el);
		const disclosure = el.shadowRoot!.querySelector('.button__disclosure-icon')!;
		expect(disclosure).not.toBeNull();
		expect(getComputedStyle(disclosure).opacity).toBe('0');
		expect(getComputedStyle(disclosure).display).not.toBe('none');
	});

	it('accepts the neutral-base appearance', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" appearance="neutral-base"></nldd-button>');
		await waitForUpdate(el);
		expect(el.getAttribute('appearance')).toBe('neutral-base');
	});

	it('renders start-icon slot when start-icon attribute is not set', async () => {
		el = await fixture<NLDDButton>(`
			<nldd-button text="Custom">
				<svg slot="start-icon" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>
			</nldd-button>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector('slot[name="start-icon"]') as HTMLSlotElement;
		expect(slot).not.toBeNull();
		expect(slot!.assignedElements().length).toBe(1);
	});

	it('renders end-icon slot when end-icon attribute is not set', async () => {
		el = await fixture<NLDDButton>(`
			<nldd-button text="Custom">
				<svg slot="end-icon" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>
			</nldd-button>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector('slot[name="end-icon"]') as HTMLSlotElement;
		expect(slot).not.toBeNull();
		expect(slot!.assignedElements().length).toBe(1);
	});
});

describe('nldd-button – href / link rendering', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders a <button> by default', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Click"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('a')).toBeNull();
	});

	it('does not reflect href attribute when not set', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Click"></nldd-button>');
		await waitForUpdate(el);
		expect(el.hasAttribute('href')).toBe(false);
	});

	it('renders an <a> when href is set', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('button')).toBeNull();
	});

	it('sets href on the anchor element', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')!.getAttribute('href')).toBe('/overzicht');
	});

	it('forwards target, and adds noopener noreferrer to a rel of your own', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" target="_blank" rel="external" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.getAttribute('target')).toBe('_blank');
		expect(a.getAttribute('rel')).toBe('external noopener noreferrer');
	});

	it('defaults rel to noopener noreferrer when target is _blank and rel is not set', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" target="_blank" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')!.getAttribute('rel')).toBe('noopener noreferrer');
	});

	it('announces "opens in new tab" via a visually-hidden hint when target=_blank (content-derived name)', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" target="_blank" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.querySelector('.button__link-hint')?.textContent).toBe(', opent in nieuw tabblad');
		// The name stays content-derived (visible text + hint), so no aria-label override.
		expect(a.hasAttribute('aria-label')).toBe(false);
	});

	it('folds the new-tab hint into aria-label when an accessible-label is set', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" target="_blank" accessible-label="Ga terug" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.getAttribute('aria-label')).toBe('Ga terug, opent in nieuw tabblad');
		// A hidden span would lose to aria-label, so it isn't rendered.
		expect(a.querySelector('.button__link-hint')).toBeNull();
	});

	it('omits the new-tab hint when target is not _blank', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.querySelector('.button__link-hint')).toBeNull();
		expect(a.hasAttribute('aria-label')).toBe(false);
	});

	it('overrides the new-tab wording via the translations property', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" target="_blank" text="Terug"></nldd-button>');
		el.translations = { 'components.button.link-hint-new-tab-lowercase-label': 'opens in a new tab' };
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.button__link-hint')?.textContent).toBe(', opens in a new tab');
	});

	it('sets aria-disabled on the anchor when disabled', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" disabled text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')!.getAttribute('aria-disabled')).toBe('true');
	});

	it('forwards accessible-label to the anchor element', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" accessible-label="Ga terug naar overzicht" text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')!.getAttribute('aria-label')).toBe('Ga terug naar overzicht');
	});

	it('prevents default click on disabled anchor to block navigation', async () => {
		el = await fixture<NLDDButton>('<nldd-button href="/overzicht" disabled text="Terug"></nldd-button>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a')!;
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		const preventSpy = vi.spyOn(event, 'preventDefault');
		anchor.dispatchEvent(event);
		expect(preventSpy).toHaveBeenCalled();
	});

	it('switches from <button> to <a> when href is set dynamically', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Terug"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')).not.toBeNull();

		el.href = '/overzicht';
		await waitForUpdate(el);

		expect(el.shadowRoot!.querySelector('a')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('button')).toBeNull();
	});

	it('focus() delegates to the inner button', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Klik"></nldd-button>');
		await waitForUpdate(el);
		el.focus();
		expect(deepActiveElement()).toBe(el.shadowRoot!.querySelector('.button'));
	});

	it('focus() delegates to the inner anchor when href is set', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Klik" href="/x"></nldd-button>');
		await waitForUpdate(el);
		el.focus();
		expect(deepActiveElement()).toBe(el.shadowRoot!.querySelector('.button'));
	});
});

describe('nldd-button – aria-expanded / aria-haspopup', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('omits aria-expanded on a plain button (no expandable, no popup-type, not open)', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Bewaar"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.hasAttribute('aria-expanded')).toBe(false);
		expect(inner.hasAttribute('aria-haspopup')).toBe(false);
	});

	it('sets aria-expanded="false" when expandable and not open', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Menu" expandable></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-expanded')).toBe('false');
	});

	it('sets aria-expanded="true" when expandable and open', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Menu" expandable expanded></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-expanded')).toBe('true');
	});

	it('sets aria-expanded="false" when popup-type set and not open', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Acties" popup-type="menu"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-expanded')).toBe('false');
		expect(inner.getAttribute('aria-haspopup')).toBe('menu');
	});

	it('sets aria-expanded="true" + aria-haspopup when popup-type set and open', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Acties" popup-type="dialog" expanded></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-expanded')).toBe('true');
		expect(inner.getAttribute('aria-haspopup')).toBe('dialog');
	});

	it('forwards aria-expanded + aria-haspopup to the anchor when href is set', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Menu" href="/m" popup-type="menu" expanded></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('a')!;
		expect(inner.getAttribute('aria-expanded')).toBe('true');
		expect(inner.getAttribute('aria-haspopup')).toBe('menu');
	});

	it('sets aria-expanded="true" when only open is set (edge case, no expandable/popup-type)', async () => {
		// Keeps backwards compatibility for consumers that manage aria-expanded
		// manually on the host. Plain buttons without expandable/popup-type
		// still forward open as aria-expanded="true".
		el = await fixture<NLDDButton>('<nldd-button text="X" expanded></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-expanded')).toBe('true');
		expect(inner.hasAttribute('aria-haspopup')).toBe(false);
	});
});

describe('nldd-button – single-line / width', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('wraps text in a .button__text span', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Lange knop tekst"></nldd-button>');
		await waitForUpdate(el);
		const textSpan = el.shadowRoot!.querySelector('.button__text');
		expect(textSpan).not.toBeNull();
		expect(textSpan!.textContent).toBe('Lange knop tekst');
	});

	it('reflects single-line attribute to the host', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" single-line></nldd-button>');
		await waitForUpdate(el);
		expect(el.hasAttribute('single-line')).toBe(true);
		expect(el.singleLine).toBe(true);
	});

	it('applies inline host width and --_button-width=100% when width is a CSS length', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" width="240px"></nldd-button>');
		await waitForUpdate(el);
		expect((el as HTMLElement).style.width).toBe('240px');
		expect(el.style.getPropertyValue('--_button-width')).toBe('100%');
	});

	it('sets --_button-width=100% but leaves inline width empty for width="full"', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" width="full"></nldd-button>');
		await waitForUpdate(el);
		expect((el as HTMLElement).style.width).toBe('');
		expect(el.style.getPropertyValue('--_button-width')).toBe('100%');
	});

	it('stretches in a flex column only with width="full"', async () => {
		el = await fixture<NLDDButton>(`
			<div style="display: flex; flex-direction: column; width: 600px;">
				<nldd-button text="Kort"></nldd-button>
				<nldd-button text="Kort" width="full"></nldd-button>
			</div>
		`);
		await waitForUpdate(el);
		const [gewoon, vol] = [...el.querySelectorAll('nldd-button')];
		expect(gewoon.getBoundingClientRect().width).toBeLessThan(300);
		expect(Math.round(vol.getBoundingClientRect().width)).toBe(600);
	});

	it('caps the button with max-width, also alongside width="full"', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" width="full" max-width="320px"></nldd-button>');
		await waitForUpdate(el);
		expect((el as HTMLElement).style.maxWidth).toBe('320px');
		// The inner control follows the host's cap, so the button really is capped
		// and not just its (invisible) host box.
		const control = el.shadowRoot!.querySelector('.button')!;
		expect(control.getBoundingClientRect().width).toBeLessThanOrEqual(320);
	});

	// Without reflectNonDefault, Lit reflects the empty default as max-width="",
	// and [max-width] matches on presence — which would truncate every label in
	// the system.
	it('zet geen max-width-attribuut zonder waarde', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" max-width="320px"></nldd-button>');
		await waitForUpdate(el);
		// Clearing it has to REMOVE the attribute. Lit's default converter would
		// write max-width="" instead, and [max-width] matches on presence — so
		// every button would keep truncating after one framework re-render.
		el.maxWidth = '';
		await waitForUpdate(el);
		expect(el.hasAttribute('max-width')).toBe(false);
		const label = el.shadowRoot!.querySelector('.button__text')!;
		expect(getComputedStyle(label).whiteSpace).not.toBe('nowrap');
	});

	it('ignores an invalid max-width', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" max-width="not-a-length"></nldd-button>');
		await waitForUpdate(el);
		expect((el as HTMLElement).style.maxWidth).toBe('');
	});

	it('clears inline width and --_button-width when width is cleared', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" width="240px"></nldd-button>');
		await waitForUpdate(el);
		el.width = '';
		await waitForUpdate(el);
		expect((el as HTMLElement).style.width).toBe('');
		expect(el.style.getPropertyValue('--_button-width')).toBe('');
	});

	it('ignores invalid width values (drops both inline width and --_button-width)', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X" width="not-a-length"></nldd-button>');
		await waitForUpdate(el);
		expect((el as HTMLElement).style.width).toBe('');
		expect(el.style.getPropertyValue('--_button-width')).toBe('');
	});
});

describe('nldd-button – popoverTargetElement / popoverTargetAction IDL forwarding', () => {
	let el: NLDDButton;
	let popover: HTMLDivElement;

	afterEach(() => {
		if (el) cleanup(el);
		if (popover) popover.remove();
	});

	it('forwards popoverTargetElement (Element ref) to the inner button across shadow boundaries', async () => {
		popover = document.createElement('div');
		popover.setAttribute('popover', '');
		document.body.appendChild(popover);

		el = await fixture<NLDDButton>('<nldd-button text="X"></nldd-button>');
		await waitForUpdate(el);

		el.popoverTargetElement = popover;
		await waitForUpdate(el);

		const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement;
		expect(inner.popoverTargetElement).toBe(popover);
	});

	it('clears the inner button popoverTargetElement when host property is set back to null', async () => {
		popover = document.createElement('div');
		popover.setAttribute('popover', '');
		document.body.appendChild(popover);

		el = await fixture<NLDDButton>('<nldd-button text="X"></nldd-button>');
		await waitForUpdate(el);
		el.popoverTargetElement = popover;
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement;
		expect(inner.popoverTargetElement).toBe(popover);

		el.popoverTargetElement = null;
		await waitForUpdate(el);
		expect(inner.popoverTargetElement).toBe(null);
	});

	it('forwards popoverTargetAction to the inner button', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="X"></nldd-button>');
		await waitForUpdate(el);

		const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement;
		// Default for HTMLButtonElement is 'toggle' — our property defaults match.
		expect(inner.popoverTargetAction).toBe('toggle');

		el.popoverTargetAction = 'show';
		await waitForUpdate(el);
		expect(inner.popoverTargetAction).toBe('show');

		el.popoverTargetAction = 'hide';
		await waitForUpdate(el);
		expect(inner.popoverTargetAction).toBe('hide');
	});
});

describe('nldd-button – form association', () => {
	let host: HTMLElement;

	afterEach(() => {
		if (host) cleanup(host);
	});

	function clickInner(root: ParentNode) {
		const btn = root.querySelector('nldd-button')!;
		(btn.shadowRoot!.querySelector('button') as HTMLElement).click();
	}

	it('submits the closest form on click when type=submit', async () => {
		host = await fixture('<form><input name="x" /><nldd-button type="submit" text="Go"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		let submitted = false;
		host.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
		clickInner(host);
		expect(submitted).toBe(true);
	});

	it('does not submit when type is the default (button)', async () => {
		host = await fixture('<form><input name="x" /><nldd-button text="Go"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		let submitted = false;
		host.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
		clickInner(host);
		expect(submitted).toBe(false);
	});

	it('does not submit when disabled', async () => {
		host = await fixture('<form><input name="x" /><nldd-button type="submit" disabled text="Go"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		let submitted = false;
		host.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
		clickInner(host);
		expect(submitted).toBe(false);
	});

	it('resets the form on click when type=reset', async () => {
		host = await fixture('<form><input name="x" /><nldd-button type="reset" text="Reset"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		const input = host.querySelector('input') as HTMLInputElement;
		input.value = 'changed';
		clickInner(host);
		expect(input.value).toBe('');
	});

	it('a link button (href) never triggers form submission', async () => {
		host = await fixture('<form><input name="x" /><nldd-button type="submit" href="/x" text="Link"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		let submitted = false;
		host.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
		const a = host.querySelector('nldd-button')!.shadowRoot!.querySelector('a') as HTMLElement;
		a.addEventListener('click', (e) => e.preventDefault());
		a.click();
		expect(submitted).toBe(false);
	});
});

describe('nldd-button – loading', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('overlays an activity indicator when loading', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.button__activity-indicator')).not.toBeNull();
	});

	it('renders the activity indicator + aria-busy on the <a> when loading with href', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading href="/opslaan" text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		const anchor = el.shadowRoot!.querySelector('a');
		expect(anchor).not.toBeNull();
		expect(anchor!.getAttribute('aria-busy')).toBe('true');
		const indicator = el.shadowRoot!.querySelector('nldd-activity-indicator');
		expect(indicator).not.toBeNull();
		// Sibling of the <a> (not inside it) and not aria-hidden, so its
		// role="status" live region announces loading without joining the
		// link's content-derived accessible name.
		expect(anchor!.contains(indicator)).toBe(false);
		expect(indicator!.hasAttribute('aria-hidden')).toBe(false);
	});

	it('renders no activity indicator when not loading', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.button__activity-indicator')).toBeNull();
	});

	it('marks the inner button aria-busy when loading', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-busy')).toBe('true');
	});

	it('keeps the content in the DOM (hidden via CSS) so width is preserved', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.button__content')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.button__text')!.textContent).toContain('Opslaan');
	});

	it('prevents the default click action while loading', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		const preventSpy = vi.spyOn(event, 'preventDefault');
		inner.dispatchEvent(event);
		expect(preventSpy).toHaveBeenCalled();
	});

	it('does not submit the closest form when clicked while loading', async () => {
		const host = await fixture('<form><nldd-button type="submit" loading text="Verzenden"></nldd-button></form>');
		await waitForUpdate(host.querySelector('nldd-button')!);
		let submitted = false;
		host.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
		(host.querySelector('nldd-button')!.shadowRoot!.querySelector('button') as HTMLElement).click();
		expect(submitted).toBe(false);
		cleanup(host);
	});

	it('does not hard-disable the inner button (stays focusable) while loading', async () => {
		el = await fixture<NLDDButton>('<nldd-button loading text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.hasAttribute('disabled')).toBe(false);
	});

	it('joins text and supporting-text in the accessible name with a comma and space', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Opslaan" supporting-text="Alle wijzigingen"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Opslaan, Alle wijzigingen');
	});

	it('falls back to supporting-text for the accessible name when text is empty', async () => {
		el = await fixture<NLDDButton>('<nldd-button supporting-text="Alle wijzigingen"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Alle wijzigingen');
	});

	it('lets accessible-label override the supporting-text-derived name', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Opslaan" supporting-text="Alle wijzigingen" accessible-label="Bewaar"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Bewaar');
	});
});

describe('nldd-button slotted menu', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const MARKUP = '<nldd-button expandable text="Acties">'
		+ '<nldd-menu slot="popup"><nldd-menu-item text="Bewerken"></nldd-menu-item></nldd-menu>'
		+ '</nldd-button>';

	it('anchors a slotted nldd-menu to the host button', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu') as HTMLElement & { anchorElement: Element | null };
		expect(menu.anchorElement).toBe(el);
	});

	it('opens the slotted menu on click', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu') as HTMLElement;
		expect(menu.matches(':popover-open')).toBe(false);
		el.shadowRoot!.querySelector<HTMLElement>('.button')!.click();
		await waitForUpdate(el);
		expect(menu.matches(':popover-open')).toBe(true);
	});
});

describe('nldd-button slotted popover', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const MARKUP = '<nldd-button expandable text="Info">'
		+ '<nldd-popover slot="popup" accessible-label="Info">'
		+ '<button class="pop-btn">inside</button>'
		+ '</nldd-popover>'
		+ '</nldd-button>';

	it('anchors a slotted nldd-popover to the host button', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		const pop = el.querySelector('nldd-popover') as HTMLElement & { anchorElement: Element | null };
		expect(pop.anchorElement).toBe(el);
	});

	it('opens the slotted popover on click', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		const pop = el.querySelector('nldd-popover') as HTMLElement;
		expect(pop.matches(':popover-open')).toBe(false);
		el.shadowRoot!.querySelector<HTMLElement>('.button')!.click();
		await waitForUpdate(el);
		expect(pop.matches(':popover-open')).toBe(true);
	});

	it('keeps the nested popover open when its own content is clicked', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		const pop = el.querySelector('nldd-popover') as HTMLElement;
		el.shadowRoot!.querySelector<HTMLElement>('.button')!.click();
		await waitForUpdate(el);
		expect(pop.matches(':popover-open')).toBe(true);
		// A click on the popover's own content must NOT dismiss it (the nesting
		// bug: the anchor is an ancestor of the content, so a naive self-toggle
		// would close it). The driven-mode bail prevents that.
		pop.querySelector<HTMLElement>('.pop-btn')!.click();
		await waitForUpdate(el);
		expect(pop.matches(':popover-open')).toBe(true);
	});

	it('syncs expanded back onto the button while the popover is open', async () => {
		el = await fixture<NLDDButton>(MARKUP);
		await waitForUpdate(el);
		el.shadowRoot!.querySelector<HTMLElement>('.button')!.click();
		await waitForUpdate(el);
		expect(el.expanded).toBe(true);
	});
});

describe('nldd-button – slotted popup overlay', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	// The popover initializes the trigger's aria on connect, before any open:
	// a screen-reader user must hear "opens a dialog" on first tab, not only
	// after opening it once.
	it('sets aria-haspopup on the inner button before the popover is ever opened', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Filters"><nldd-popover slot="popup" accessible-label="Filters"></nldd-popover></nldd-button>');
		await waitForUpdate(el);
		await Promise.resolve(); // the popover defers its anchor-aria init to a microtask
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('button')!;
		expect(inner.getAttribute('aria-haspopup')).toBe('dialog');
	});

	it('releases the previous overlay when the popup slot empties', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Acties"><nldd-menu slot="popup"></nldd-menu></nldd-button>');
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		expect((menu as unknown as { anchorElement: Element | null }).anchorElement).toBe(el);
		// Left anchored, a removed overlay keeps positioning against — and syncing
		// expanded onto — a button that no longer owns it.
		menu.remove();
		await waitForUpdate(el);
		expect((menu as unknown as { anchorElement: Element | null }).anchorElement).toBeNull();
	});

	it('opens the overlay on a keyboard click after a pointer gesture that never became a click', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Acties"><nldd-menu slot="popup"></nldd-menu></nldd-button>');
		await waitForUpdate(el);
		const menu = el.querySelector('nldd-menu')!;
		// Overlay open, pointer goes down on the button, then the gesture ends
		// elsewhere (drag off / touch scroll): no click, so the snapshot lingers.
		menu.showPopover();
		await waitForUpdate(el);
		el.shadowRoot!.querySelector('button')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		menu.hidePopover();
		await waitForUpdate(el);
		// Keyboard activation: a click with detail 0 and no preceding pointerdown.
		el.shadowRoot!.querySelector('button')!.dispatchEvent(
			new MouseEvent('click', { bubbles: true, composed: true, detail: 0 })
		);
		await waitForUpdate(el);
		expect(menu.matches(':popover-open')).toBe(true);
	});
});

describe('nldd-button no-tab', () => {
	let el: NLDDButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('takes the button out of the tab order', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Opslaan" no-tab></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.getAttribute('tabindex')).toBe('-1');
	});

	it('is in the tab order by default (no tabindex attribute)', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Opslaan"></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')!.hasAttribute('tabindex')).toBe(false);
	});

	it('takes the link variant out of the tab order', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Ga" href="#x" no-tab></nldd-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('a')!.getAttribute('tabindex')).toBe('-1');
	});

	it('gives a slotted start icon the same size as its own icon', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Ga"><svg slot="start-icon" viewBox="0 0 24 24"></svg></nldd-button>');
		await waitForUpdate(el);
		const own = await fixture<NLDDButton>('<nldd-button text="Ga" start-icon="book"></nldd-button>');
		await waitForUpdate(own);
		const slotted = getComputedStyle(el.querySelector('svg')!);
		const span = getComputedStyle(own.shadowRoot!.querySelector('.button__start-icon')!);

		expect(slotted.width).toBe(span.width);
		expect(slotted.height).toBe(span.height);
		cleanup(own);
	});

	it('reserves no icon space on a button without an icon', async () => {
		el = await fixture<NLDDButton>('<nldd-button text="Ga"></nldd-button>');
		await waitForUpdate(el);
		const content = el.shadowRoot!.querySelector('.button__content')!;
		const text = el.shadowRoot!.querySelector('.button__text-area')!;

		expect(content.getBoundingClientRect().width).toBeCloseTo(text.getBoundingClientRect().width, 1);
	});
});

describe('nldd-button – on a colored surface', () => {
	let el: NLDDButton;

	afterEach(async () => {
		await userEvent.unhover(document.body);
		if (el) cleanup(el);
	});

	// Read after the background transition, which would otherwise still show the
	// color it starts from.
	const surface = async () => {
		const inner = el.shadowRoot!.querySelector<HTMLElement>('.button')!;
		await Promise.all(inner.getAnimations().map((animation) => animation.finished));
		return getComputedStyle(inner).backgroundColor;
	};

	// The label only has the contrast the colored surface gives it, so no state
	// may move the background toward it.
	for (const appearance of ['content-tinted', 'content-filled']) {
		it(`keeps one ${appearance} color through hover and expanded`, async () => {
			el = await fixture<NLDDButton>(`<nldd-button appearance="${appearance}" text="Open" expandable style="color: rgb(255, 255, 255)"></nldd-button>`);
			await waitForUpdate(el);
			const resting = await surface();

			await userEvent.hover(el.shadowRoot!.querySelector('.button')!);
			expect(await surface()).toBe(resting);

			el.expanded = true;
			await waitForUpdate(el);
			expect(await surface()).toBe(resting);
		});
	}

	describe('shortcut', () => {
		afterEach(() => _setOSOverride(null));

		it('shows the shortcut right after the text', async () => {
			el = await fixture<NLDDButton>('<nldd-button text="Opslaan" shortcut="Ctrl+S" shortcut-mac="Cmd+S"></nldd-button>');
			await waitForUpdate(el);
			const shortcut = el.shadowRoot!.querySelector('.button__shortcut')!;
			expect(shortcut.previousElementSibling!.classList.contains('button__text-area')).toBe(true);
			const keys = shortcut.querySelector('nldd-keyboard-shortcut')!;
			expect(keys.getAttribute('keys')).toBe('Ctrl+S');
			expect(keys.getAttribute('mac-keys')).toBe('Cmd+S');
		});

		it('shows it as keycaps in the color of the text, in the middle of the button', async () => {
			const removeTokens = loadTokens();
			onTestFinished(removeTokens);
			for (const attrs of ['', 'size="sm"', 'size="xs"', 'appearance="neutral-transparent"', 'appearance="primary"']) {
				el = await fixture<NLDDButton>(`<nldd-button text="Opslaan" shortcut="M" ${attrs}></nldd-button>`);
				await waitForUpdate(el);
				const keys = el.shadowRoot!.querySelector('nldd-keyboard-shortcut')!;
				const key = keys.shadowRoot!.querySelector('.keyboard-shortcut__key')!;
				expect(keys.getAttribute('appearance'), attrs).not.toBe('text');
				expect(getComputedStyle(key).color, attrs).toBe(getComputedStyle(el.shadowRoot!.querySelector('.button__text')!).color);
				const [box, button] = [key.getBoundingClientRect(), el.getBoundingClientRect()];
				expect(Math.abs((box.top + box.bottom) - (button.top + button.bottom)) / 2, attrs).toBeLessThan(0.6);
				expect(box.height, attrs).toBeLessThan(button.height);
				cleanup(el);
			}
		});

		it('adds the shortcut to an aria-label, which replaces the content as the name', async () => {
			_setOSOverride('windows');
			el = await fixture<NLDDButton>('<nldd-button text="Opslaan" accessible-label="Aanvraag opslaan" shortcut="Ctrl+S"></nldd-button>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Aanvraag opslaan Ctrl S');
		});

		it('renders no shortcut without the attribute', async () => {
			el = await fixture<NLDDButton>('<nldd-button text="Opslaan"></nldd-button>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.button__shortcut')).toBeNull();
			expect(el.shadowRoot!.querySelector('button')!.hasAttribute('aria-label')).toBe(false);
		});
	});
});

describe('<nldd-button> with download', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('puts download on the link and says it downloads the file', async () => {
		el = await fixture('<nldd-button href="/verslag.pdf" download="verslag.pdf" text="Download"></nldd-button>');
		await waitForUpdate(el);
		const a = el.shadowRoot!.querySelector('a')!;
		expect(a.getAttribute('download')).toBe('verslag.pdf');
		expect(a.textContent).toContain('downloadt bestand');
	});

	it('states that target does nothing on a download', async () => {
		el = await fixture('<nldd-button href="/verslag.pdf" target="_blank" download="verslag.pdf" text="Download"></nldd-button>');
		await waitForUpdate(el);
		expect(el.matches(':state(download-with-target)')).toBe(true);
	});
});

describe('nldd-button – popovertarget positions its overlay', () => {
	let root: HTMLElement;

	afterEach(() => {
		if (root) cleanup(root);
	});

	const setup = async (menuAttrs = '') => {
		root = await fixture(`<div><nldd-button text="Acties" popovertarget="opties"></nldd-button><nldd-menu id="opties" ${menuAttrs}><nldd-menu-item text="Bekijken"></nldd-menu-item></nldd-menu></div>`);
		const trigger = root.querySelector('nldd-button') as HTMLElement & { updateComplete: Promise<unknown> };
		await trigger.updateComplete;
		const menu = root.querySelector('#opties') as HTMLElement & { anchorElement: Element | null };
		return { trigger, menu };
	};

	it('anchors the overlay to itself, without an anchor on the overlay', async () => {
		const { trigger, menu } = await setup();
		expect(menu.anchorElement).toBe(trigger);
	});

	it('leaves an overlay with an anchor of its own alone', async () => {
		const { menu } = await setup('anchor="elders"');
		expect(menu.anchorElement).toBeNull();
	});

	it('lets go of the overlay when it leaves the page', async () => {
		const { trigger, menu } = await setup();
		trigger.remove();
		expect(menu.anchorElement).toBeNull();
	});
});

describe('nldd-button – breaking long words', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	const cases = [
		'<nldd-button text="Omgevingsvergunning aanvragen"></nldd-button>',
		'<nldd-button size="sm" text="Arbeidsongeschiktheidsverzekering" supporting-text="Omgevingsvergunning"></nldd-button>',
		'<nldd-button width="full" text="Arbeidsongeschiktheidsverzekering"></nldd-button>',
	];

	it.each(cases)('keeps the text inside a button of 120px: %s', async (html) => {
		el = await fixture(`<div style="width: 120px">${html}</div>`);
		const button = el.querySelector('nldd-button') as NLDDButton;
		await button.updateComplete;
		const box = button.shadowRoot!.querySelector('.button')!;
		expect(box.scrollWidth).toBeLessThanOrEqual(Math.ceil(box.getBoundingClientRect().width));
	});

	it('breaks with wrapUiText', async () => {
		el = await fixture('<div><nldd-button text="Vraag aan"></nldd-button></div>');
		const button = el.querySelector('nldd-button') as NLDDButton;
		await button.updateComplete;
		expect(wrapOf(button.shadowRoot!.querySelector('.button__text')!)).toEqual(wrapOfSets(wrapUiText));
	});

	it('keeps the ellipsis of single-line', async () => {
		el = await fixture('<div style="width: 120px"><nldd-button single-line text="Arbeidsongeschiktheidsverzekering"></nldd-button></div>');
		const button = el.querySelector('nldd-button') as NLDDButton;
		await button.updateComplete;
		const text = button.shadowRoot!.querySelector('.button__text')!;
		expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
		expect(getComputedStyle(text).whiteSpace).toBe('nowrap');
	});

	it('strips a javascript: href', async () => {
		el = await fixture('<nldd-button href="javascript:alert(1)" text="x"></nldd-button>');
		const a = (el as NLDDButton).shadowRoot!.querySelector('a');
		expect(a?.getAttribute('href')).toBeNull();
	});

	it('keeps a blob: href on a download link', async () => {
		el = await fixture('<nldd-button href="blob:https://example.com/u" download="f.csv" text="x"></nldd-button>');
		const a = (el as NLDDButton).shadowRoot!.querySelector('a');
		expect(a?.getAttribute('href')).toBe('blob:https://example.com/u');
	});

	it('keeps a data: href with a bare download, which names no file', async () => {
		el = await fixture('<nldd-button href="data:text/csv,a" download text="x"></nldd-button>');
		const a = (el as NLDDButton).shadowRoot!.querySelector('a');
		expect(a?.getAttribute('href')).toBe('data:text/csv,a');
	});

	it('strips a blob: href again once download is removed', async () => {
		el = await fixture('<nldd-button href="blob:https://example.com/u" download="f.csv" text="x"></nldd-button>');
		el.removeAttribute('download');
		await (el as NLDDButton).updateComplete;
		expect((el as NLDDButton).shadowRoot!.querySelector('a')?.getAttribute('href')).toBeNull();
	});
});

describe('nldd-button – inline padding', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	/** How far the text and the start icon stand from the edges of the button, and from each other. */
	const layoutOf = (host: HTMLElement) => {
		const root = host.shadowRoot!;
		const box = root.querySelector('.button')!.getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(root.querySelector('.button__text')!);
		const text = range.getBoundingClientRect();
		const icon = (host.querySelector('[slot="start-icon"]') ?? root.querySelector('.button__start-icon'))?.getBoundingClientRect();
		return {
			textStart: Math.round(text.left - box.left),
			textEnd: Math.round(box.right - text.right),
			iconStart: icon ? Math.round(icon.left - box.left) : null,
			iconToText: icon ? Math.round(text.left - icon.right) : null,
		};
	};

	it('gives a side that ends in text more room than a side with an icon', async () => {
		el = await fixture('<nldd-button text="Bewaar"></nldd-button>');
		expect(layoutOf(el)).toMatchObject({ textStart: 16, textEnd: 16 });
		el.setAttribute('start-icon', 'plus');
		await waitForUpdate(el);
		// The icon as far from the edge as from the top, and the gap of md to the text.
		expect(layoutOf(el)).toMatchObject({ iconStart: 12, iconToText: 6, textEnd: 16 });
	});

	it('adds 2px on the text side for xs and sm, and 4px for md and lg, and keeps the gap to the icon', async () => {
		const expected = {
			xs: { iconStart: 4, iconToText: 2, textEnd: 6 },
			sm: { iconStart: 8, iconToText: 4, textEnd: 10 },
			md: { iconStart: 12, iconToText: 6, textEnd: 16 },
			lg: { iconStart: 16, iconToText: 6, textEnd: 20 },
		};
		for (const [size, layout] of Object.entries(expected)) {
			el = await fixture(`<nldd-button size="${size}" text="Bewaar" start-icon="plus"></nldd-button>`);
			expect(layoutOf(el), size).toMatchObject(layout);
			cleanup(el);
		}
	});

	// The slot takes an icon of your own, such as an SVG; an nldd-icon goes in `start-icon`.
	it('does the same for a slotted icon, without having to look for it', async () => {
		el = await fixture('<nldd-button text="Bewaar"><svg slot="start-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg></nldd-button>');
		await waitForUpdate(el);
		expect(layoutOf(el)).toMatchObject({ iconStart: 12, iconToText: 6, textEnd: 16 });
	});

	it('ends the text a gap before the chevron of an expandable button', async () => {
		el = await fixture('<nldd-button text="Kies" expandable></nldd-button>');
		const root = el.shadowRoot!;
		const box = root.querySelector('.button')!.getBoundingClientRect();
		const chevron = root.querySelector('.button__disclosure-icon')!.getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(root.querySelector('.button__text')!);
		const text = range.getBoundingClientRect();
		expect(Math.round(chevron.left - text.right)).toBe(6);
		expect(Math.round(box.right - chevron.right)).toBe(12);
	});
});

describe('nldd-button – long press on iOS', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	/** The rule that stops the iOS link preview, as the browser parsed it. Found
	 *  by its selector: a browser other than Safari drops the declaration. */
	const calloutRule = (host: HTMLElement) => host.shadowRoot!.adoptedStyleSheets
		.flatMap(sheet => [...sheet.cssRules])
		.find(rule => rule instanceof CSSStyleRule && rule.selectorText.includes('.has-interest')) as CSSStyleRule | undefined;

	it('keeps the rule: a selector the browser does not know would drop it whole', async () => {
		el = await fixture('<nldd-button text="Uitleg"></nldd-button>');
		expect(calloutRule(el)?.selectorText).toContain('[interestfor]');
	});

	it('marks the control while a popover is in the interest slot', async () => {
		el = await fixture('<nldd-button text="Uitleg"><nldd-popover slot="interest"><p>Uitleg</p></nldd-popover></nldd-button>');
		await waitForUpdate(el);
		const control = () => el.shadowRoot!.querySelector('.button')!;
		expect(control().matches(calloutRule(el)!.selectorText)).toBe(true);
		el.querySelector('nldd-popover')!.remove();
		await waitForUpdate(el);
		// Looked up again: without the popover, the tooltip may wrap a new control.
		expect(control().classList.contains('has-interest')).toBe(false);
	});
});

describe('nldd-button – size inherit', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const STYLE = 'width: 600px; font: 600 20px/30px sans-serif; --semantics-buttons-neutral-tinted-background-color: rgb(1, 2, 3); --primitives-space-24: 24px';
	const setup = async (button: string, style = STYLE) => {
		el = await fixture(`<p style="${style}">Naam ${button} erachter</p>`);
		await waitForUpdate(el);
		return el.querySelector('nldd-button')!.shadowRoot!;
	};
	const textLeft = (node: Node) => {
		const range = document.createRange();
		range.selectNodeContents(node);
		return range.getBoundingClientRect().left;
	};

	it.each([
		['neutral-tinted', '475', '400'],
		['neutral-transparent', '600', '600'],
		['accent-transparent', '600', '600'],
		['critical-transparent', '600', '600'],
	])('takes the font of the text, its weight only when transparent, with %s, and leaves the line as high as it was', async (appearance, weight, supportingWeight) => {
		const root = await setup(`<nldd-button size="inherit" appearance="${appearance}" text="Bram" supporting-text="team" start-icon="plus"></nldd-button>`, `${STYLE}; --primitives-font-weight-body-medium: 475; --primitives-font-weight-body-regular: 400`);
		const style = getComputedStyle(root.querySelector('.button__text')!);
		expect([style.fontSize, style.fontWeight, style.lineHeight]).toEqual(['20px', weight, '30px']);
		expect(getComputedStyle(root.querySelector('.button__supporting-text')!).fontWeight).toBe(supportingWeight);
		expect(root.querySelector('.button')!.getBoundingClientRect().height).toBe(30);
		expect(el.getBoundingClientRect().height).toBe(30);
		el.querySelector('nldd-button')!.expandable = true;
		await waitForUpdate(el);
		expect(el.getBoundingClientRect().height).toBe(30);
	});

	it('has the color of the text around it when it is neutral and transparent', async () => {
		const root = await setup('<nldd-button size="inherit" appearance="neutral-transparent" text="Bram"></nldd-button>', `${STYLE}; --context-content-color: rgb(4, 5, 6)`);
		expect(getComputedStyle(root.querySelector('.button__text')!).color).toBe('rgb(4, 5, 6)');
	});

	it('stands on the baseline of the text', async () => {
		const root = await setup('<nldd-button size="inherit" text="Naam"></nldd-button>');
		const range = document.createRange();
		range.selectNodeContents(el.firstChild!);
		const own = document.createRange();
		own.selectNodeContents(root.querySelector('.button__text')!);
		expect(Math.abs(own.getBoundingClientRect().bottom - range.getBoundingClientRect().bottom)).toBeLessThan(1);
	});

	it('puts a transparent one in the text as text, with its surface sticking out', async () => {
		el = await fixture(`<div style="${STYLE}"><nldd-button size="inherit" appearance="neutral-transparent" text="Bram"></nldd-button></div>`);
		await waitForUpdate(el);
		const button = el.querySelector('nldd-button')!;
		const { left } = el.getBoundingClientRect();
		expect(textLeft(button.shadowRoot!.querySelector('.button__text')!)).toBeCloseTo(left, 0);
		expect(button.shadowRoot!.querySelector('.button')!.getBoundingClientRect().left).toBeCloseTo(left - 4, 0);
	});

	it('gives a transparent one a surface while it is expanded', async () => {
		const root = await setup('<nldd-button size="inherit" appearance="neutral-transparent" text="Bram"></nldd-button>');
		const button = el.querySelector('nldd-button')!;
		const control = root.querySelector<HTMLElement>('.button')!;
		control.style.transition = 'none';
		expect(getComputedStyle(control).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		button.expanded = true;
		await waitForUpdate(button);
		expect(getComputedStyle(control).backgroundColor).toBe('rgb(1, 2, 3)');
	});

	it('is at least 24 by 24px to press, in low text and with a short name', async () => {
		const root = await setup('<nldd-button size="inherit" text="I"></nldd-button>', STYLE.replace('20px/30px', '14px/18px'));
		const area = getComputedStyle(root.querySelector('.button__content')!, '::before');
		expect(root.querySelector('.button')!.getBoundingClientRect().width).toBeLessThan(24);
		expect(parseFloat(area.width)).toBeCloseTo(24, 1);
		expect(area.height).toBe('24px');
		expect(el.getBoundingClientRect().height).toBe(18);
	});
});
