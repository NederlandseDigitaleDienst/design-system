import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { NLDDJustInTimeEducation } from './just-in-time-education.js';
import themeBase from '../../../assets/styles/theme-base.css?raw';
import './just-in-time-education.js';
import { justInTimeEducationStyles } from './just-in-time-education.styles.js';

const MARKUP = '<nldd-just-in-time-education text="Begin hier" supporting-text="Typ een trefwoord"><button>Zoeken</button></nldd-just-in-time-education>';
const MARKUP_LIGHT = MARKUP.replace('<nldd-just-in-time-education', '<nldd-just-in-time-education light-dismiss');
const MARKUP_DISMISSIBLE = '<nldd-just-in-time-education dismissible text="Begin hier" supporting-text="Typ een trefwoord"><button>Zoeken</button></nldd-just-in-time-education>';

function isCalloutOpen(el: NLDDJustInTimeEducation): boolean {
	const container = el.shadowRoot!.querySelector<HTMLElement>('.just-in-time-education');
	return container?.matches(':popover-open') ?? false;
}

/**
 * Yield one macrotask so the deferred outside-interaction listeners attach.
 * Distinct from waitForUpdate (which drains a Lit render + MutationObserver
 * cycle): this is only for the document-level listeners the component registers
 * on the next task, not for any reactive state.
 */
function nextTask(): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, 0));
}

describe('nldd-just-in-time-education', () => {
	let el: NLDDJustInTimeEducation;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('callout is standaard verborgen', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		expect(isCalloutOpen(el)).toBe(false);
	});

	it('toont de callout zodra active is gezet', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		el.active = true;
		await waitForUpdate(el);
		expect(isCalloutOpen(el)).toBe(true);
	});

	it('blijft open als hij in de DOM verplaatst wordt', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		el.active = true;
		await waitForUpdate(el);
		const elsewhere = document.createElement('div');
		el.parentElement!.append(elsewhere);
		elsewhere.append(el);
		await waitForUpdate(el);
		expect(isCalloutOpen(el)).toBe(true);
	});

	it('laat de focus staan als hij in de DOM verplaatst wordt', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_DISMISSIBLE);
		el.active = true;
		await waitForUpdate(el);
		const field = document.createElement('input');
		const elsewhere = document.createElement('div');
		el.parentElement!.append(field, elsewhere);
		field.focus();
		elsewhere.append(el);
		await waitForUpdate(el);
		expect(isCalloutOpen(el)).toBe(true);
		expect(document.activeElement).toBe(field);
	});

	it('opent zodra hij in de pagina staat als active daarbuiten is gezet', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		const parent = el.parentElement!;
		el.remove();
		el.active = true;
		await el.updateComplete;
		parent.append(el);
		await waitForUpdate(el);
		expect(isCalloutOpen(el)).toBe(true);
	});

	it('rendert geen pijl wanneer no-arrow', async () => {
		el = await fixture<NLDDJustInTimeEducation>('<nldd-just-in-time-education no-arrow text="x"><button>Zoeken</button></nldd-just-in-time-education>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.just-in-time-education__arrow')).toBeNull();
	});

	it('respecteert een expliciete placement via data-arrow-side', async () => {
		el = await fixture<NLDDJustInTimeEducation>('<nldd-just-in-time-education placement="top" text="x"><button>Zoeken</button></nldd-just-in-time-education>');
		await waitForUpdate(el);
		el.active = true;
		await waitForUpdate(el);
		expect(el.getAttribute('data-arrow-side')).toBe('top');
	});

	it('zet arrow-length als CSS-lengte door op de --_just-in-time-education-arrow-length var', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		el.arrowLength = '120px';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_just-in-time-education-arrow-length')).toBe('120px');
		el.arrowLength = '';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_just-in-time-education-arrow-length')).toBe('');
	});

	it('negeert een ongeldige arrow-length en valt terug op de standaard', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		el.arrowLength = '120px';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_just-in-time-education-arrow-length')).toBe('120px');
		// An invalid value (e.g. "d") is rejected and the override removed, so the
		// max()/calc() that consume the var stay valid (DS default applies).
		el.arrowLength = 'd';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_just-in-time-education-arrow-length')).toBe('');
	});

	it('geeft niet-eigen attributen door aan de slotted control, eigen niet', async () => {
		el = await fixture<NLDDJustInTimeEducation>('<nldd-just-in-time-education text="x" size="lg"><button>Zoeken</button></nldd-just-in-time-education>');
		await waitForUpdate(el);
		await nextTask();
		const control = el.querySelector('button')!;
		expect(control.getAttribute('size')).toBe('lg'); // initieel via slotchange
		el.setAttribute('size', 'md');
		await nextTask();
		expect(control.getAttribute('size')).toBe('md'); // dynamische wijziging via observer
		el.setAttribute('text', 'y');
		await nextTask();
		expect(control.hasAttribute('text')).toBe(false); // eigen attribuut blijft op de host
		el.removeAttribute('size');
		await nextTask();
		expect(control.hasAttribute('size')).toBe(false); // verwijderen wordt doorgegeven
	});
});

describe('nldd-just-in-time-education – sluit-routes', () => {
	let el: NLDDJustInTimeEducation;

	afterEach(() => {
		if (el) cleanup(el);
	});

	async function openCoachMark(markup = MARKUP): Promise<void> {
		el = await fixture<NLDDJustInTimeEducation>(markup);
		await waitForUpdate(el);
		el.active = true;
		await waitForUpdate(el);
	}

	function closeReasons(): string[] {
		const reasons: string[] = [];
		el.addEventListener('close', e => reasons.push((e as CustomEvent).detail.reason));
		return reasons;
	}

	function press(target: Element, key: string): KeyboardEvent {
		const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true });
		target.dispatchEvent(event);
		return event;
	}

	it('complete() sluit met reason "completed"', async () => {
		await openCoachMark();

		let reason: string | undefined;
		el.addEventListener('close', (e: Event) => { reason = (e as CustomEvent).detail.reason; });
		let reachedParent = false;
		el.parentElement!.addEventListener('close', () => { reachedParent = true; });
		el.complete();
		await waitForUpdate(el);

		expect(reason).toBe('completed');
		expect(reachedParent).toBe(false);
		expect(el.active).toBe(false);
		expect(isCalloutOpen(el)).toBe(false);
	});

	it('kondigt de tip aan via een polite live region bij openen en wist die bij sluiten', async () => {
		await openCoachMark();

		const announcer = el.shadowRoot!.querySelector('.just-in-time-education__announcer')!;
		expect(announcer.getAttribute('aria-live')).toBe('polite');
		expect(announcer.textContent).toBe('Begin hier. Typ een trefwoord');

		el.active = false;
		await waitForUpdate(el);
		expect(announcer.textContent).toBe('');
	});

	it.each([['light-dismiss', MARKUP_LIGHT], ['dismissible', MARKUP_DISMISSIBLE]])('het control gebruiken sluit met "completed": %s', async (_, markup) => {
		await openCoachMark(markup);
		const reasons = closeReasons();
		el.querySelector('button')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
		await waitForUpdate(el);
		expect(reasons).toEqual(['completed']);
	});

	it('toont en sluit via de dismiss-knop met "dismissed" wanneer dismissible', async () => {
		await openCoachMark(MARKUP_DISMISSIBLE);

		const button = el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button');
		expect(button).not.toBeNull();

		let reason: string | undefined;
		el.addEventListener('close', (e: Event) => { reason = (e as CustomEvent).detail.reason; });
		button!.click();
		await waitForUpdate(el);

		expect(reason).toBe('dismissed');
	});

	it('toont geen dismiss-knop wanneer niet dismissible', async () => {
		await openCoachMark();
		expect(el.shadowRoot!.querySelector('nldd-icon-button')).toBeNull();
	});

	it('sluit met light-dismiss bij een klik ernaast met "ignored"', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask(); // outside-listeners attach on the next task
		const reasons = closeReasons();
		document.body.click();
		await waitForUpdate(el);
		expect(reasons).toEqual(['ignored']);
	});

	it('sluit met light-dismiss bij een tik ernaast, maar niet als de muis loslaat', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();
		const reasons = closeReasons();
		document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse' }));
		expect(reasons).toEqual([]);
		document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
		expect(reasons).toEqual(['ignored']);
	});

	it('sluit niet door de klik die hem opent', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_LIGHT);
		const opener = document.createElement('button');
		opener.onpointerup = () => { el.active = true; };
		document.body.append(opener);
		// The browser sends the click in the same task, after the tip opened.
		opener.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse' }));
		await el.updateComplete;
		opener.click();
		await waitForUpdate(el);
		await nextTask();
		expect(el.active).toBe(true);
		opener.remove();
	});

	it('sluit met light-dismiss met Escape waar de focus ook is, en houdt de toets voor zich', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();
		const reasons = closeReasons();
		press(document.body, 'a');
		expect(reasons).toEqual([]);
		expect(press(document.body, 'Escape').defaultPrevented).toBe(true);
		expect(reasons).toEqual(['dismissed']);
		expect(press(document.body, 'Escape').defaultPrevented).toBe(false);
	});

	it('laat Escape aan een overlay die hem al afhandelt', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();
		const reasons = closeReasons();
		const overlay = document.createElement('div');
		overlay.addEventListener('keydown', e => e.preventDefault());
		document.body.append(overlay);
		press(overlay, 'Escape');
		expect(reasons).toEqual([]);
		overlay.remove();
	});

	it('laat Escape aan een modale dialoog waar de tip niet in staat', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();
		const reasons = closeReasons();
		const dialog = document.createElement('dialog');
		document.body.append(dialog);
		dialog.showModal();
		expect(press(dialog, 'Escape').defaultPrevented).toBe(false);
		expect(reasons).toEqual([]);
		dialog.remove();
	});

	it.each([
		['standaard', MARKUP],
		['dismissible', MARKUP_DISMISSIBLE],
	])('blijft staan bij een klik, tik of toets ernaast: %s', async (_, markup) => {
		await openCoachMark(markup);
		await nextTask();
		const reasons = closeReasons();
		document.body.click();
		document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
		press(document.body, 'a');
		press(document.body, 'Escape');
		expect(reasons).toEqual([]);
		expect(el.active).toBe(true);
	});

	it('combineert de sluitknop met light-dismiss', async () => {
		await openCoachMark(MARKUP_DISMISSIBLE.replace('dismissible', 'dismissible light-dismiss'));
		await nextTask();
		const reasons = closeReasons();
		expect(el.shadowRoot!.querySelector('nldd-icon-button')).not.toBeNull();
		document.body.click();
		expect(reasons).toEqual(['ignored']);
	});

	it('laat het sluiten standaard aan de app, ook als iemand het control gebruikt', async () => {
		await openCoachMark();
		const reasons = closeReasons();
		el.querySelector('button')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
		expect(reasons).toEqual([]);
		el.complete();
		expect(reasons).toEqual(['completed']);
	});

	it('klikken binnen de coach-mark sluit niet', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();

		let reason: string | undefined;
		el.addEventListener('close', (e: Event) => { reason = (e as CustomEvent).detail.reason; });

		const card = el.shadowRoot!.querySelector<HTMLElement>('.just-in-time-education__main')!;
		card.click();
		card.click();

		expect(reason).toBeUndefined();
		expect(el.active).toBe(true);
	});

	it('sluit met "ignored" bij een klik in een ANDERE shadow root (composed-path is shadow-aware)', async () => {
		await openCoachMark(MARKUP_LIGHT);
		await nextTask();

		// A click whose origin sits in a different shadow tree: its composedPath
		// never includes the coach-mark host, so the shadow-aware check must still
		// treat it as outside.
		const sibling = document.createElement('div');
		const innerButton = document.createElement('button');
		sibling.attachShadow({ mode: 'open' }).appendChild(innerButton);
		document.body.appendChild(sibling);

		let reason: string | undefined;
		el.addEventListener('close', (e: Event) => { reason = (e as CustomEvent).detail.reason; });

		innerButton.click();
		await waitForUpdate(el);
		expect(reason).toBe('ignored');

		sibling.remove();
	});

	it('verplaatst focus naar de callout bij openen (dismissible) en terug naar het control bij sluiten', async () => {
		await openCoachMark(MARKUP_DISMISSIBLE);
		const container = el.shadowRoot!.querySelector('.just-in-time-education')!;
		expect(el.shadowRoot!.activeElement).toBe(container);

		// Closing while focus is inside the callout returns it to the slotted control.
		el.active = false;
		await waitForUpdate(el);
		expect(document.activeElement).toBe(el.querySelector('button'));
	});

	it('laat de pagina staan bij openen (dismissible)', async () => {
		const above = document.createElement('div');
		const below = document.createElement('div');
		above.style.height = below.style.height = '3000px';
		document.body.prepend(above);
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_DISMISSIBLE);
		document.body.append(below);
		window.scrollTo(0, 2900);
		el.active = true;
		await waitForUpdate(el);
		await new Promise(resolve => setTimeout(resolve, 100));
		expect(window.scrollY).toBe(2900);
		above.remove();
		below.remove();
		window.scrollTo(0, 0);
	});

	it.each([['showModal', 'top'], ['', 'bottom']])('kiest op een lange pagina de kant met ruimte: %s -> %s', async (open, side) => {
		const below = document.createElement('div');
		below.style.height = '4000px';
		const dialog = document.createElement(open ? 'dialog' : 'div');
		dialog.style.cssText = 'height: 80vh; box-sizing: border-box;';
		dialog.innerHTML = `<div style="height: 100%; display: flex; align-items: flex-end">${MARKUP_DISMISSIBLE}</div>`;
		document.body.prepend(dialog, below);
		(dialog as HTMLDialogElement).showModal?.();
		el = dialog.querySelector<NLDDJustInTimeEducation>('nldd-just-in-time-education')!;
		el.active = true;
		await waitForUpdate(el);
		await new Promise(resolve => setTimeout(resolve, 100));
		expect(el.getAttribute('data-arrow-side')).toBe(side);
		dialog.remove();
		below.remove();
	});

	it('laat focus met rust bij openen wanneer niet dismissible', async () => {
		await openCoachMark();
		expect(el.shadowRoot!.activeElement).toBeNull();
	});

	it('gebruikt role="dialog" + tabindex bij dismissible, role="region" zonder tabindex bij niet, titel als aria-label', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_DISMISSIBLE);
		await waitForUpdate(el);
		const dialog = el.shadowRoot!.querySelector('.just-in-time-education')!;
		expect(dialog.getAttribute('role')).toBe('dialog');
		expect(dialog.getAttribute('tabindex')).toBe('-1');
		// aria-label reflects the title (not a static string); aria-modal is omitted
		// since "false" is the default for role="dialog".
		expect(dialog.getAttribute('aria-label')).toBe('Begin hier');
		expect(dialog.getAttribute('aria-modal')).toBeNull();
		cleanup(el);

		el = await fixture<NLDDJustInTimeEducation>(MARKUP);
		await waitForUpdate(el);
		const region = el.shadowRoot!.querySelector('.just-in-time-education')!;
		expect(region.getAttribute('role')).toBe('region');
		expect(region.getAttribute('tabindex')).toBeNull();
		expect(region.getAttribute('aria-label')).toBe('Begin hier');
	});

	it('sluit met "dismissed" bij Escape terwijl focus in de callout zit (dismissible)', async () => {
		await openCoachMark(MARKUP_DISMISSIBLE);
		const container = el.shadowRoot!.querySelector<HTMLElement>('.just-in-time-education')!;
		expect(el.shadowRoot!.activeElement).toBe(container);

		let reason: string | undefined;
		el.addEventListener('close', (e: Event) => { reason = (e as CustomEvent).detail.reason; });

		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await waitForUpdate(el);
		expect(reason).toBe('dismissed');
		expect(el.active).toBe(false);
	});
});

describe('nldd-just-in-time-education focusindicator op de callout', () => {
	let el: NLDDJustInTimeEducation;

	afterEach(() => {
		if (el) cleanup(el);
	});

	function callout(host: NLDDJustInTimeEducation): HTMLElement {
		return host.shadowRoot!.querySelector('.just-in-time-education') as HTMLElement;
	}

	// The container takes focus so Escape and the close button are reachable.
	// Without a rule of our own the browser draws its own ring around it, around
	// the whole callout including the text and the arrow. That default belongs
	// off.
	it('laat de browser geen eigen ring om de callout tekenen', () => {
		expect(justInTimeEducationStyles.cssText).toMatch(/\.just-in-time-education\s*\{[^}]*outline:\s*none/);
	});

	it('gebruikt de focusring van het systeem als er wel een ring hoort', () => {
		expect(justInTimeEducationStyles.cssText).toMatch(
			/\.just-in-time-education:focus:not\(\.is-pointer-focus\)\s*\{[^}]*--semantics-focus-ring-outline/,
		);
	});

	// Opened with the mouse, the component marks the container so the rule above
	// leaves the ring off. A keyboard user still gets it.
	it('markeert de callout als met de muis geopend', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_DISMISSIBLE);
		await waitForUpdate(el);
		document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }));
		el.active = true;
		await waitForUpdate(el);
		expect(callout(el).classList.contains('is-pointer-focus')).toBe(true);
	});

	it('markeert de callout niet als met het toetsenbord geopend', async () => {
		el = await fixture<NLDDJustInTimeEducation>(MARKUP_DISMISSIBLE);
		await waitForUpdate(el);
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
		el.active = true;
		await waitForUpdate(el);
		expect(callout(el).classList.contains('is-pointer-focus')).toBe(false);
	});
});

describe('nldd-just-in-time-education – opschuiven naar het midden', () => {
	let el: NLDDJustInTimeEducation;

	// The length of the arrow comes from the tokens.
	const tokens = document.createElement('style');
	tokens.textContent = themeBase;

	beforeEach(() => {
		document.head.append(tokens);
	});

	afterEach(() => {
		if (el) cleanup(el);
		tokens.remove();
	});

	/** How far the card is from straight below the control, positive to the right. */
	async function lean(left: string, attributes = 'placement="bottom" arrow-length="400px"'): Promise<{ lean: number; toMiddle: number }> {
		el = await fixture<NLDDJustInTimeEducation>(`<nldd-just-in-time-education ${attributes} text="Tip"><button style="position: fixed; top: 0; left: ${left}; width: 20px">Z</button></nldd-just-in-time-education>`);
		el.active = true;
		const callout = el.shadowRoot!.querySelector<HTMLElement>('.just-in-time-education')!;
		await expect.poll(() => callout.hasAttribute('positioned')).toBe(true);
		const middle = (target: Element) => {
			const rect = target.getBoundingClientRect();
			return rect.left + rect.width / 2;
		};
		const control = middle(el.querySelector('button')!);
		return { lean: middle(callout) - control, toMiddle: window.innerWidth / 2 - control };
	}

	it.each(['70%', '25%'])('schuift een kwart van de afstand op: control op %s', async left => {
		const { lean: moved, toMiddle } = await lean(left);
		expect(Math.abs(toMiddle)).toBeGreaterThan(40);
		expect(moved).toBeCloseTo(toMiddle / 4, 0);
	});

	it('blijft recht onder een control in het midden', async () => {
		expect((await lean('calc(50% - 10px)')).lean).toBeCloseTo(0, 0);
	});

	it('schuift nooit verder op dan de pijl lang is', async () => {
		// A share this large would go past any arrow, so only the length holds it back.
		const { lean: moved, toMiddle } = await lean('70%', 'placement="bottom" arrow-length="40px" style="--_just-in-time-education-pull-ratio: 1"');
		expect(Math.abs(toMiddle)).toBeGreaterThan(41);
		expect(moved).toBeCloseTo(-40, 0);
	});
});
