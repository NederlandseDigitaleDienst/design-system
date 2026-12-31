import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import { fixture, cleanup, waitForUpdate, reduceMotion } from '../../../test-utils.js';
import './popover.js';
import '../../navigation/top-title-bar/top-title-bar.js';
import type { NLDDPopover } from './popover.js';
import { isKeyboardMode } from '../../../utilities/input-modality.js';
import { queryBreakpoints } from '../../../utilities/breakpoints.js';
import { loadTokens } from '../../../test-tokens.js';

// Closing a bottom sheet slides it down first; these tests are about what
// happens once it is closed. The slide itself is tested in popover.test.ts.
let restoreMotion: () => Promise<void>;
beforeAll(async () => { restoreMotion = await reduceMotion(); });
afterAll(async () => { await restoreMotion(); });

describe('nldd-popover', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-popover accessible-label="Test"></nldd-popover>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('zet popover, role en tabindex attributen op de host', async () => {
		el = await fixture('<nldd-popover accessible-label="Test"></nldd-popover>');
		await waitForUpdate(el);
		// Manual on sm, where the bottom sheet closes itself; auto from md.
		const sm = window.matchMedia(`(max-width: ${queryBreakpoints.smMax})`).matches;
		expect(el.getAttribute('popover')).toBe(sm ? 'manual' : '');
		expect(el.getAttribute('role')).toBe('dialog');
		// aria-modal is not set explicitly: the default for role="dialog" is false
		// and spelling it out adds nothing.
		expect(el.hasAttribute('aria-modal')).toBe(false);
		expect(el.getAttribute('tabindex')).toBe('-1');
	});

	it('zet aria-label op basis van accessible-label', async () => {
		el = await fixture('<nldd-popover accessible-label="Mijn popover"></nldd-popover>');
		await waitForUpdate(el);
		expect(el.getAttribute('aria-label')).toBe('Mijn popover');
	});

	it('show() opent en zet open=true; hide() sluit', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-show">Trigger</button>
				<nldd-popover anchor="trigger-show" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		await waitForUpdate(popover);

		popover.show();
		await waitForUpdate(popover);
		expect(popover.open).toBe(true);

		popover.hide();
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
	});

	it('toggle() wisselt staat', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-toggle">Trigger</button>
				<nldd-popover anchor="trigger-toggle" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		await waitForUpdate(popover);

		popover.toggle();
		await waitForUpdate(popover);
		expect(popover.open).toBe(true);

		popover.toggle();
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
	});

	it('vuurt open en close events', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-events">Trigger</button>
				<nldd-popover anchor="trigger-events" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		await waitForUpdate(popover);

		const opened = vi.fn();
		const closed = vi.fn();
		popover.addEventListener('open', opened);
		popover.addEventListener('close', closed);

		popover.show();
		await waitForUpdate(popover);
		expect(opened).toHaveBeenCalledTimes(1);

		popover.hide();
		await waitForUpdate(popover);
		expect(closed).toHaveBeenCalledTimes(1);
	});

	it('initialiseert aria-expanded en aria-haspopup op de anchor bij connect', async () => {
		// A screen reader should announce the trigger as a toggle control from the
		// first render, not only after the first open.
		const wrapper = await fixture(`
			<div>
				<button id="trigger-init-aria">Trigger</button>
				<nldd-popover anchor="trigger-init-aria" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const trigger = wrapper.querySelector('#trigger-init-aria')!;
		// Wait until the deferred microtask in connectedCallback has run
		await new Promise(resolve => setTimeout(resolve, 0));
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
	});

	it('update aria-expanded en aria-haspopup op de anchor', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-aria">Trigger</button>
				<nldd-popover anchor="trigger-aria" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		const trigger = wrapper.querySelector('#trigger-aria')!;
		await waitForUpdate(popover);

		popover.show();
		await waitForUpdate(popover);
		expect(trigger.getAttribute('aria-expanded')).toBe('true');
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');

		popover.hide();
		await waitForUpdate(popover);
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
	});

	it('doet niets als anchor niet gevonden wordt', async () => {
		el = await fixture('<nldd-popover anchor="non-existent" accessible-label="Test"></nldd-popover>');
		await waitForUpdate(el);

		(el as NLDDPopover).show();
		await waitForUpdate(el);

		expect(el.matches(':state(no-anchor)')).toBe(true);
		expect((el as NLDDPopover).open).toBe(false);
	});

	it('anchorElement property heeft voorrang op anchor attribuut', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="anchor-by-id">By ID</button>
				<button id="anchor-by-prop">By prop</button>
				<nldd-popover anchor="anchor-by-id" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		const propAnchor = wrapper.querySelector('#anchor-by-prop')!;
		popover.anchorElement = propAnchor;
		await waitForUpdate(popover);

		popover.show();
		await waitForUpdate(popover);

		expect(propAnchor.getAttribute('aria-expanded')).toBe('true');
		expect(wrapper.querySelector('#anchor-by-id')!.hasAttribute('aria-expanded')).toBe(false);
	});

	it('disconnect strip alle aria-* van anchor (geen stale state in SPA flows)', async () => {
		// Regression: in SPA patterns (v-if, React conditional render) the popover
		// can disappear while the anchor stays. A leftover aria-controls pointing at
		// an element that does not exist is a WCAG 4.1.2 failure.
		const wrapper = await fixture(`
			<div>
				<button id="trigger-disconnect">Trigger</button>
				<nldd-popover anchor="trigger-disconnect" id="disconnect-popover" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const trigger = wrapper.querySelector('#trigger-disconnect')!;
		const popover = wrapper.querySelector('nldd-popover')!;
		// Wait until the deferred init-aria call has run
		await new Promise(resolve => setTimeout(resolve, 0));
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
		expect(trigger.getAttribute('aria-controls')).toBe('disconnect-popover');

		// Verwijder popover uit DOM (bv. v-if false)
		popover.remove();

		// The anchor must have no leftover aria-*
		expect(trigger.hasAttribute('aria-expanded')).toBe(false);
		expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
		expect(trigger.hasAttribute('aria-controls')).toBe(false);
	});

	it('updated() reageert op anchor-wissel zelfs als popover gesloten is', async () => {
		// Regression: _updateAnchorAria used not to be called when anchor or
		// anchorElement changed at runtime while the popover was closed, so the old
		// trigger kept a stale aria-expanded
		// en aria-controls.
		const wrapper = await fixture(`
			<div>
				<button id="initial-anchor">Initial</button>
				<button id="new-anchor">New</button>
				<nldd-popover anchor="initial-anchor" id="my-popover" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		const initial = wrapper.querySelector('#initial-anchor')!;
		const newAnchor = wrapper.querySelector('#new-anchor')!;
		// Wait until the deferred init-aria call has run
		await new Promise(resolve => setTimeout(resolve, 0));
		expect(initial.getAttribute('aria-expanded')).toBe('false');
		expect(initial.getAttribute('aria-controls')).toBe('my-popover');

		// Change the anchor while the popover is closed
		popover.setAttribute('anchor', 'new-anchor');
		await waitForUpdate(popover);

		// Oude anchor: aria-expanded en aria-controls weg
		expect(initial.hasAttribute('aria-expanded')).toBe(false);
		expect(initial.hasAttribute('aria-controls')).toBe(false);
		// Nieuwe anchor: aria-expanded = false (gesloten), aria-controls gezet
		expect(newAnchor.getAttribute('aria-expanded')).toBe('false');
		expect(newAnchor.getAttribute('aria-controls')).toBe('my-popover');
	});


	describe('focus management & keyboard navigation', () => {
		it('zet focus terug op de anchor na hide()', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-return-focus">Trigger</button>
					<nldd-popover anchor="trigger-return-focus" accessible-label="Test"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			const trigger = wrapper.querySelector<HTMLButtonElement>('#trigger-return-focus')!;
			await waitForUpdate(popover);

			// Focus the trigger so it is remembered on open
			trigger.focus();
			expect(document.activeElement).toBe(trigger);

			popover.show();
			await waitForUpdate(popover);

			popover.hide();
			await waitForUpdate(popover);

			expect(document.activeElement).toBe(trigger);
		});

		describe('ring op de teruggezette focus', () => {
			/** Sets the last input, opens with the trigger focused, then closes. */
			async function openAndClose(input: 'pointer' | 'keyboard', close: 'hide' | 'escape' = 'hide') {
				const wrapper = await fixture(`
					<div>
						<button id="trigger-ring">Trigger</button>
						<nldd-popover anchor="trigger-ring" accessible-label="Test"></nldd-popover>
					</div>
				`);
				el = wrapper;
				const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
				const trigger = wrapper.querySelector<HTMLButtonElement>('#trigger-ring')!;
				await waitForUpdate(popover);
				trigger.focus();
				// Before show(): a pointerdown while open would light-dismiss it.
				if (input === 'pointer') {
					document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
				} else {
					document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
				}
				popover.show();
				await waitForUpdate(popover);
				expect(popover.open).toBe(true);
				const focus = vi.spyOn(trigger, 'focus');
				if (close === 'escape') {
					popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
				} else {
					popover.hide();
				}
				await waitForUpdate(popover);
				expect(popover.open).toBe(false);
				return { trigger, focus };
			}

			it('geeft de focus terug aan de knop als een veld erin autofocus heeft', async () => {
				const wrapper = await fixture(`
					<div>
						<button id="trigger-autofocus">Trigger</button>
						<nldd-popover anchor="trigger-autofocus" accessible-label="Test"><input autofocus></nldd-popover>
					</div>
				`);
				el = wrapper;
				const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
				const trigger = wrapper.querySelector<HTMLButtonElement>('#trigger-autofocus')!;
				await waitForUpdate(popover);
				trigger.focus();
				document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
				popover.show();
				await waitForUpdate(popover);
				expect(document.activeElement).toBe(popover.querySelector('input'));
				// The browser's hide step moves focus back on its own; the popover
				// must still know the trigger, or the pointer path can't clear its ring.
				const focus = vi.spyOn(trigger, 'focus');
				popover.hide();
				await waitForUpdate(popover);
				expect(focus).toHaveBeenCalled();
				expect(document.activeElement).toBe(trigger);
			});

			it('zet de focus na een aanwijzer terug zonder ring', async () => {
				// WebKit draws a ring on the focus its hide step restores; blur and
				// focus with focusVisible: false clears it (checked in WebKit by hand).
				const { trigger, focus } = await openAndClose('pointer');
				expect(focus).toHaveBeenCalledWith({ focusVisible: false });
				expect(document.activeElement).toBe(trigger);
			});

			it('laat de ring staan na het toetsenbord', async () => {
				const { trigger, focus } = await openAndClose('keyboard');
				expect(focus).toHaveBeenCalledWith(undefined);
				expect(document.activeElement).toBe(trigger);
				expect(trigger.matches(':focus-visible')).toBe(true);
			});

			it('geeft de ring terug na Escape, ook na een aanwijzer', async () => {
				// The popover stops Escape at its host; the modality must still see it.
				const { trigger } = await openAndClose('pointer', 'escape');
				expect(isKeyboardMode()).toBe(true);
				expect(document.activeElement).toBe(trigger);
			});
		});

		it('Tab op het laatste element gaat naar het eerste', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-tab-out">Trigger</button>
					<nldd-popover anchor="trigger-tab-out" accessible-label="Test">
						<button id="popover-btn-1">Eerste</button>
						<button id="popover-btn-2">Laatste</button>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);
			expect(popover.open).toBe(true);

			const last = wrapper.querySelector<HTMLButtonElement>('#popover-btn-2')!;
			last.focus();

			// Tab forward on the last focusable goes round. Dispatched on the
			// focused element, so composedPath()[0] is the button (matching how a real
			// browser delivers the event).
			const tabEvent = new KeyboardEvent('keydown', {
				key: 'Tab',
				bubbles: true,
				cancelable: true,
				composed: true,
			});
			last.dispatchEvent(tabEvent);
			await waitForUpdate(popover);

			expect(tabEvent.defaultPrevented).toBe(true);
			expect(popover.open).toBe(true);
			expect(document.activeElement?.id).toBe('popover-btn-1');
		});

		it('Shift+Tab op het eerste element gaat naar het laatste', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-shift-tab">Trigger</button>
					<nldd-popover anchor="trigger-shift-tab" accessible-label="Test">
						<button id="popover-btn-first">Eerste</button>
						<button id="popover-btn-second">Tweede</button>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			const first = wrapper.querySelector<HTMLButtonElement>('#popover-btn-first')!;
			first.focus();

			const tabEvent = new KeyboardEvent('keydown', {
				key: 'Tab',
				shiftKey: true,
				bubbles: true,
				cancelable: true,
				composed: true,
			});
			first.dispatchEvent(tabEvent);
			await waitForUpdate(popover);

			expect(tabEvent.defaultPrevented).toBe(true);
			expect(popover.open).toBe(true);
			expect(document.activeElement?.id).toBe('popover-btn-second');
		});

		it('Shift+Tab vanuit shadow-DOM custom element sluit niet wanneer er een focusable vóór staat', async () => {
			// Regression: document.activeElement used to return the host (custom
			// element) instead of the inner <button>. indexOf gave -1, and
			// (-1 <= 0) === true, which made Shift-Tab always close, even in the
			// middle of the popover. This test simulates an nldd-button-like custom
			// element with an inner button.
			class TestCustomBtn extends HTMLElement {
				static observedAttributes = [];
				constructor() {
					super();
					const sr = this.attachShadow({ mode: 'open' });
					sr.innerHTML = '<button class="inner">slot</button>';
				}
			}
			if (!customElements.get('test-custom-btn')) {
				customElements.define('test-custom-btn', TestCustomBtn);
			}

			const wrapper = await fixture(`
				<div>
					<button id="trigger-shadow-shift">Trigger</button>
					<nldd-popover anchor="trigger-shadow-shift" accessible-label="Test">
						<button id="first-light">First</button>
						<test-custom-btn id="second-shadow"></test-custom-btn>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			// Focus the custom element's inner button (position 2)
			const customBtn = wrapper.querySelector('#second-shadow') as HTMLElement;
			const innerBtn = customBtn.shadowRoot!.querySelector('.inner') as HTMLButtonElement;
			innerBtn.focus();

			// Shift-Tab from position 2 must NOT close: there is still a focusable
			// before it (the light-DOM button at position 1).
			const tabEvent = new KeyboardEvent('keydown', {
				key: 'Tab',
				shiftKey: true,
				bubbles: true,
				cancelable: true,
				composed: true,
			});
			innerBtn.dispatchEvent(tabEvent);
			await waitForUpdate(popover);

			expect(popover.open).toBe(true);
		});

		it('Tab in het midden van de popover sluit niet', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-middle-tab">Trigger</button>
					<nldd-popover anchor="trigger-middle-tab" accessible-label="Test">
						<button id="middle-btn-1">A</button>
						<button id="middle-btn-2">B</button>
						<button id="middle-btn-3">C</button>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			// Focus on the middle one, Tab must not close
			const middle = wrapper.querySelector<HTMLButtonElement>('#middle-btn-2')!;
			middle.focus();
			const tabEvent = new KeyboardEvent('keydown', {
				key: 'Tab',
				bubbles: true,
				cancelable: true,
				composed: true,
			});
			middle.dispatchEvent(tabEvent);
			await waitForUpdate(popover);

			expect(popover.open).toBe(true);
		});

		it('zet is-pointer-focus class wanneer geopend met de muis', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-pointer">Trigger</button>
					<nldd-popover anchor="trigger-pointer" accessible-label="Test"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			// Mark the input modality as 'mouse'. The listener sits on document
			// (earlier Tab tests set modality to 'keyboard', so an explicit
			// pointerdown is nodig om 'm te resetten).
			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }));

			popover.show();
			await waitForUpdate(popover);

			expect(popover.classList.contains('is-pointer-focus')).toBe(true);
		});

		it('focust [autofocus] element binnen de popover als aanwezig', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-autofocus">Trigger</button>
					<nldd-popover anchor="trigger-autofocus" accessible-label="Test">
						<button id="not-auto">Niet</button>
						<button id="auto-target" autofocus>Wel</button>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			const autoTarget = wrapper.querySelector('#auto-target');
			expect(document.activeElement).toBe(autoTarget);
		});

		// WebKit draws a ring for a script focus, also after a click on the trigger.
		it('focust [autofocus] zonder ring na een klik, met ring na het toetsenbord', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-autofocus-ring">Trigger</button>
					<nldd-popover anchor="trigger-autofocus-ring" accessible-label="Test">
						<button id="auto-ring" autofocus>Wel</button>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);
			const target = wrapper.querySelector<HTMLElement>('#auto-ring')!;
			const focus = vi.spyOn(target, 'focus');

			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
			popover.show();
			await waitForUpdate(popover);
			expect(focus).toHaveBeenLastCalledWith({ focusVisible: false });
			popover.hide();
			await waitForUpdate(popover);

			document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
			popover.show();
			await waitForUpdate(popover);
			expect(focus).toHaveBeenLastCalledWith(undefined);
		});

		it('focust de popover-host zelf als er geen [autofocus] is', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-host-focus">Trigger</button>
					<nldd-popover anchor="trigger-host-focus" accessible-label="Test">
						<p>Geen focusable</p>
					</nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			expect(document.activeElement).toBe(popover);
		});
	});


	describe('position overrides (centered + edge attrs)', () => {
		// Force md/lg viewport so the sm bottom-sheet branch isn't taken.
		// reposition() reads `_smQuery.matches`, which we override to false.
		function asMd(popover: NLDDPopover) {
			(popover as unknown as { _smQuery: MediaQueryList })._smQuery = {
				matches: false,
				addEventListener: () => {},
				removeEventListener: () => {},
			} as unknown as MediaQueryList;
		}

		it('centered=true centreert beide assen via translate(-50%, -50%)', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-centered">Trigger</button>
					<nldd-popover anchor="trigger-centered" accessible-label="Test" centered></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			expect(popover.style.top).toBe('50%');
			expect(popover.style.left).toBe('50%');
			expect(popover.style.transform).toContain('-50%');
			expect(popover.style.transform).toContain(', -50%');
		});

		it('laat geen centreer-transform achter wanneer centered wegvalt', async () => {
			// A responsive popover that switches from centered to anchored on a
			// breakpoint change: without cleanup it keeps translate(-50%, ...) and
			// lands half its width off its anchor, partly off screen.
			const wrapper = await fixture(`
				<div>
					<button id="trigger-uncenter">Trigger</button>
					<nldd-popover anchor="trigger-uncenter" accessible-label="Test" centered top="0"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);
			expect(popover.style.transform).toContain('-50%');

			popover.centered = false;
			popover.top = '';
			await waitForUpdate(popover);
			await new Promise(r => setTimeout(r, 0));

			expect(popover.style.transform).toBe('');
		});

		it('laat geen top: 50% achter als bottom erbij komt', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-centered-bottom">Trigger</button>
					<nldd-popover anchor="trigger-centered-bottom" accessible-label="Test" centered></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);
			expect(popover.style.top).toBe('50%');

			popover.bottom = '0';
			await waitForUpdate(popover);
			await new Promise(r => setTimeout(r, 0));

			expect(popover.style.top).toBe('');
			expect(popover.style.bottom).toBe('0px');
		});

		it('clears bottom and right when they go while it is open', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-lose-bottom">Trigger</button>
					<nldd-popover anchor="trigger-lose-bottom" accessible-label="Test" centered bottom="0" right="0"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);
			expect(popover.style.bottom).toBe('0px');
			expect(popover.style.right).toBe('0px');

			popover.removeAttribute('bottom');
			popover.removeAttribute('right');
			await waitForUpdate(popover);
			await new Promise(r => setTimeout(r, 0));

			expect(popover.style.bottom).toBe('');
			expect(popover.style.right).toBe('');
			expect(popover.style.top).toBe('50%');
			expect(popover.style.left).toBe('50%');
		});

		it('centered + top="0" → horizontaal gecentreerd, top-aligned', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-centered-top">Trigger</button>
					<nldd-popover anchor="trigger-centered-top" accessible-label="Test" centered top="0"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			expect(popover.style.top).toBe('0px');
			expect(popover.style.left).toBe('50%');
			// The Y axis uses no translate, the X axis does. (jsdom normalizes "0" to "0px".)
			expect(popover.style.transform).toMatch(/translate\(-50%,\s*0(px)?\)/);
		});

		it('expliciete edge attrs zonder centered worden ingeklemd', async () => {
			const wrapper = await fixture(`
				<div>
					<button id="trigger-edge">Trigger</button>
					<nldd-popover anchor="trigger-edge" accessible-label="Test" top="10px" right="20px"></nldd-popover>
				</div>
			`);
			el = wrapper;
			const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
			asMd(popover);
			await waitForUpdate(popover);

			popover.show();
			await waitForUpdate(popover);

			expect(popover.style.top).toBe('10px');
			expect(popover.style.right).toBe('20px');
			// No transform: neither axis was centered.
			expect(popover.style.transform).toBe('');
		});

		it('sm-full-height attribuut wordt op de host gereflecteerd', async () => {
			el = await fixture('<nldd-popover accessible-label="Test" sm-full-height></nldd-popover>');
			await waitForUpdate(el);
			expect(el.hasAttribute('sm-full-height')).toBe(true);
		});

		// A roving-tabindex widget (grid, toolbar, tree) puts all of its items on -1
		// except one. Counting those, tab-out never saw that focus was at the end
		// and the user tabbed out of the popover while it stayed open.
		it('telt alleen echt tabbare elementen, geen tabindex="-1"', async () => {
			el = await fixture(`
				<nldd-popover accessible-label="Test">
					<button id="een">Een</button>
					<button id="rovend" tabindex="-1">Overgeslagen</button>
					<button id="twee">Twee</button>
				</nldd-popover>
			`);
			await waitForUpdate(el);
			// Closed, the popover is display:none and the visibility check filters everything out.
			(el as HTMLElement).showPopover();
			await waitForUpdate(el);
			const focusables = (el as unknown as { _getTabbables(): HTMLElement[] })._getTabbables();
			expect(focusables.map((e) => e.id)).toEqual(['een', 'twee']);
			(el as HTMLElement).hidePopover();
		});

		it('top/left/right/bottom defaulten naar undefined — geen lege reflectie', async () => {
			el = await fixture('<nldd-popover accessible-label="Test"></nldd-popover>');
			await waitForUpdate(el);
			// Lit used to reflect an empty string as top="" and so on onto every
			// popover. With an undefined default the attribute may be absent.
			expect(el.hasAttribute('top')).toBe(false);
			expect(el.hasAttribute('left')).toBe(false);
			expect(el.hasAttribute('right')).toBe(false);
			expect(el.hasAttribute('bottom')).toBe(false);
		});
	});
});

// WebKit counts a closed popover in the scroll height around it, unless it was
// laid out as fixed last. Chromium does not, so this tests what is left behind.
describe('nldd-popover in een element dat scrolt', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('laat na het sluiten geen positie achter en opent weer op zijn eigen plek', async () => {
		el = await fixture('<div style="overflow: auto"><nldd-popover accessible-label="Test"><div style="height: 300px">Tekst</div></nldd-popover></div>');
		await waitForUpdate(el);
		const popover = el.querySelector<NLDDPopover>('nldd-popover')!;
		const before = el.scrollHeight;
		popover.showPopover();
		await vi.waitFor(() => expect(popover.open).toBe(true));
		const position = getComputedStyle(popover).position;
		let closing = '';
		popover.addEventListener('beforetoggle', () => { closing = popover.style.position; }, { once: true });
		popover.hidePopover();
		expect(closing).toBe('fixed');
		await vi.waitFor(() => expect(popover.open).toBe(false));
		expect(popover.style.position).toBe('');
		expect(el.scrollHeight).toBe(before);

		popover.showPopover();
		popover.hidePopover();
		popover.showPopover();
		expect(popover.style.position).toBe('');
		expect(getComputedStyle(popover).position).toBe(position);
	});
});

describe('nldd-popover verplaatst focus zelf met Tab', () => {
	let elTab: HTMLElement;

	afterEach(() => {
		if (elTab) cleanup(elTab);
	});

	// We move focus ourselves now, so we owe the tab order too: a positive
	// tabindex jumps the queue. Without sorting it ran on DOM order.
	it('respecteert een positieve tabindex boven documentvolgorde', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="pos-trigger">Open</button>
				<nldd-popover anchor="pos-trigger" accessible-label="Test">
					<button id="eerst-in-dom" tabindex="2">A</button>
					<button id="laatst-in-dom" tabindex="1">B</button>
				</nldd-popover>
			</div>
		`);
		elTab = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover & { show(): void };
		await waitForUpdate(popover);
		popover.show();
		await waitForUpdate(popover);
		// tabindex 1 comes before tabindex 2, even though B is later in the DOM.
		popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true, cancelable: true }));
		await waitForUpdate(popover);
		expect(document.activeElement?.id).toBe('laatst-in-dom');
	});

	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	async function metTweeKnoppen() {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-tab">Open</button>
				<nldd-popover anchor="trigger-tab" accessible-label="Test">
					<button id="een">Een</button>
					<button id="twee">Twee</button>
				</nldd-popover>
			</div>
		`);
		const popover = wrapper.querySelector('nldd-popover') as HTMLElement & { show(): void };
		await waitForUpdate(popover);
		popover.show();
		await waitForUpdate(popover);
		return { wrapper, popover };
	}

	// Safari does not tab into the top layer: with the container focused it skips
	// the whole popover and lands on whatever follows it in the document. Our list
	// was right, so the component moves focus itself now.
	it('stapt vanaf de container naar de eerste knop', async () => {
		const { wrapper, popover } = await metTweeKnoppen();
		el = wrapper;
		popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true, cancelable: true }));
		await waitForUpdate(popover);
		expect(document.activeElement?.id).toBe('een');
	});

	// Between elements the browser moves focus itself. A focus the browser moves
	// on a key press gets a ring unconditionally; a focus WE move only inherits the
	// ring state of the element being left. Intercepting every Tab therefore meant
	// one mouse click anywhere started a chain in which no Tab stop showed a focus
	// ring again.
	it('laat een Tab tussen twee knoppen aan de browser', async () => {
		const { wrapper, popover } = await metTweeKnoppen();
		el = wrapper;
		const een = wrapper.querySelector('#een') as HTMLElement;
		een.focus();
		const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true, cancelable: true });
		een.dispatchEvent(event);
		await waitForUpdate(popover);
		expect(event.defaultPrevented).toBe(false);
		expect(popover.matches(':popover-open')).toBe(true);
	});

	const tab = (init: KeyboardEventInit = {}) =>
		new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true, cancelable: true, ...init });

	// Option+Tab is how Safari reaches buttons and links.
	it('gaat met Option+Tab rond, en laat Ctrl+Tab aan de browser', async () => {
		const { wrapper, popover } = await metTweeKnoppen();
		el = wrapper;
		const twee = wrapper.querySelector('#twee') as HTMLElement;
		twee.focus();
		const browser = tab({ ctrlKey: true });
		twee.dispatchEvent(browser);
		await waitForUpdate(popover);
		expect(browser.defaultPrevented).toBe(false);
		expect(document.activeElement?.id).toBe('twee');
		twee.dispatchEvent(tab({ altKey: true }));
		await waitForUpdate(popover);
		expect(document.activeElement?.id).toBe('een');
	});

	it('gaat met Shift+Tab vanaf de container naar de laatste knop', async () => {
		const { wrapper, popover } = await metTweeKnoppen();
		el = wrapper;
		popover.dispatchEvent(tab({ shiftKey: true }));
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(true);
		expect(document.activeElement?.id).toBe('twee');
	});

	// Safari passes over buttons on Tab, and native radios are one stop, so the
	// browser can leave from an element that is not the last in our list.
	it('haalt de focus terug als de browser de laatste elementen overslaat', async () => {
		const { wrapper, popover } = await metTweeKnoppen();
		el = wrapper;
		const een = wrapper.querySelector('#een') as HTMLElement;
		een.focus();
		een.dispatchEvent(tab());
		(wrapper.querySelector('#trigger-tab') as HTMLElement).focus();
		await new Promise((resolve) => setTimeout(resolve, 10));
		expect(popover.matches(':popover-open')).toBe(true);
		expect(document.activeElement?.id).toBe('een');
	});

	it('sluit met Tab als er niets te focussen is', async () => {
		el = await fixture(`
			<div>
				<button id="trigger-leeg">Open</button>
				<nldd-popover anchor="trigger-leeg" accessible-label="Test"><p>Tekst</p></nldd-popover>
			</div>
		`);
		const popover = el.querySelector('nldd-popover') as NLDDPopover;
		popover.show();
		await waitForUpdate(popover);
		popover.dispatchEvent(tab());
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
	});

	// A picker of a date field in the popover: its Tab bubbles through the outer one.
	it('laat Tab in een open popover erbinnen aan die popover', async () => {
		el = await fixture(`
			<div>
				<button id="trigger-buiten">Open</button>
				<nldd-popover id="buiten" anchor="trigger-buiten" accessible-label="Buiten">
					<button id="trigger-binnen">Kies</button>
					<nldd-popover id="binnen" anchor="trigger-binnen" accessible-label="Binnen">
						<button id="binnen-een">Een</button>
						<button id="binnen-twee">Twee</button>
					</nldd-popover>
				</nldd-popover>
			</div>
		`);
		const buiten = el.querySelector('#buiten') as NLDDPopover;
		const binnen = el.querySelector('#binnen') as NLDDPopover;
		buiten.show();
		await waitForUpdate(buiten);
		binnen.show();
		await waitForUpdate(binnen);
		const twee = el.querySelector('#binnen-twee') as HTMLElement;
		twee.focus();
		twee.dispatchEvent(tab());
		await waitForUpdate(binnen);
		expect(document.activeElement?.id).toBe('binnen-een');
		expect(buiten.open && binnen.open).toBe(true);
	});
});

describe('nldd-popover slikt de eerste tik op klein scherm', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	function asSm(popover: NLDDPopover) {
		(popover as unknown as { _smQuery: MediaQueryList })._smQuery = {
			matches: true,
			addEventListener: () => {},
			removeEventListener: () => {},
		} as unknown as MediaQueryList;
	}

	it('laat geen plek van naast de trigger achter als het scherm sm wordt terwijl hij dicht is', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="sm-switch-trigger">Open</button>
				<nldd-popover anchor="sm-switch-trigger" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		const query = { matches: false, addEventListener: () => {}, removeEventListener: () => {} };
		(popover as unknown as { _smQuery: MediaQueryList })._smQuery = query as unknown as MediaQueryList;
		await waitForUpdate(popover);

		popover.show();
		await waitForUpdate(popover);
		await popover.reposition();
		expect(popover.style.top).not.toBe('');
		popover.hide();
		await waitForUpdate(popover);

		query.matches = true;
		(popover as unknown as { _handleViewportChange: () => void })._handleViewportChange();

		expect(popover.style.top).toBe('');
		expect(popover.style.left).toBe('');
	});

	async function openOnSm() {
		const wrapper = await fixture(`
			<div>
				<button id="sm-trigger">Open</button>
				<button id="sm-target">Doel</button>
				<nldd-popover anchor="sm-trigger" accessible-label="Test"></nldd-popover>
			</div>
		`);
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		asSm(popover);
		await waitForUpdate(popover);
		popover.show();
		await waitForUpdate(popover);
		return { wrapper, popover, target: wrapper.querySelector('#sm-target') as HTMLElement };
	}

	// The dimming on a small screen let the tap through to the page underneath, so
	// one tap both closed the sheet and activated whatever sat under it.
	it('sluit de popover en houdt de klik eronder tegen', async () => {
		const { wrapper, popover, target } = await openOnSm();
		el = wrapper;
		let raakt = 0;
		target.addEventListener('click', () => { raakt += 1; });

		document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		const click = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true });
		target.dispatchEvent(click);

		expect(raakt).toBe(0);
		expect(click.defaultPrevented).toBe(true);
		expect(popover.matches(':popover-open')).toBe(false);
	});

	// On md and up there is no backdrop: the page stays in use, so a click outside
	// is left to the native light dismiss and reaches what it lands on.
	it('laat de klik buiten door op md en breder', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="md-trigger">Open</button>
				<button id="md-target">Doel</button>
				<nldd-popover anchor="md-trigger" accessible-label="Test"></nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		(popover as unknown as { _smQuery: MediaQueryList })._smQuery = {
			matches: false,
			addEventListener: () => {},
			removeEventListener: () => {},
		} as unknown as MediaQueryList;
		await waitForUpdate(popover);
		popover.show();
		await waitForUpdate(popover);
		const target = wrapper.querySelector('#md-target') as HTMLElement;
		let raakt = 0;
		target.addEventListener('click', () => { raakt += 1; });

		const down = new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true });
		document.dispatchEvent(down);
		const click = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true });
		target.dispatchEvent(click);

		expect(down.defaultPrevented).toBe(false);
		expect(raakt).toBe(1);
		expect(click.defaultPrevented).toBe(false);
	});

	// A tap that turns into a scroll or drag ends without a click, so the
	// swallow flag must not linger and catch a later, unrelated click. After the
	// swallowed tap the popover is closed, so a new gesture no longer absorbs and
	// should simply clear the flag.
	it('laat een latere ongerelateerde klik met rust na een tik zonder klik', async () => {
		const { wrapper, popover, target } = await openOnSm();
		el = wrapper;
		// As if an earlier tap was swallowed but gave no click and the popover closed.
		(popover as unknown as { _swallowNextClick: boolean })._swallowNextClick = true;
		popover.hide();
		await waitForUpdate(popover);
		let raakt = 0;
		target.addEventListener('click', () => { raakt += 1; });
		// A new, separate gesture with a real click.
		document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		const click = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true });
		target.dispatchEvent(click);

		expect(raakt).toBe(1);
		expect(click.defaultPrevented).toBe(false);
	});

	// The pointerdown route clears the flag on the next gesture. A canceled gesture
	// (scroll or drag) never delivers that pointerdown, so pointercancel has to
	// clear it too, or a later click still runs into the swallow flag.
	it('wist de opslik-vlag bij een geannuleerd gebaar', async () => {
		const { wrapper, popover, target } = await openOnSm();
		el = wrapper;
		// As if a tap was swallowed (flag set, sheet closed) and the gesture then
		// becomes a scroll: the browser sends pointercancel instead of a click.
		(popover as unknown as { _swallowNextClick: boolean })._swallowNextClick = true;
		popover.hide();
		await waitForUpdate(popover);
		document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true }));
		let raakt = 0;
		target.addEventListener('click', () => { raakt += 1; });
		const click = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true });
		target.dispatchEvent(click);

		expect(raakt).toBe(1);
		expect(click.defaultPrevented).toBe(false);
	});

	it('luistert alleen op het document zolang hij open is, want een pagina kan er veel hebben', async () => {
		const added = vi.spyOn(document, 'addEventListener');
		const removed = vi.spyOn(document, 'removeEventListener');
		const { wrapper, popover } = await openOnSm();
		el = wrapper;
		const count = (spy: typeof added) => spy.mock.calls.filter(([type, handler]) =>
			['pointerdown', 'pointercancel', 'click'].includes(type) && Object.values(popover).includes(handler)).length;
		expect(count(added)).toBe(4);
		popover.hide();
		await waitForUpdate(popover);
		expect(count(removed)).toBe(4);
		added.mockClear();
		const closed = await fixture<NLDDPopover>('<nldd-popover accessible-label="t"></nldd-popover>');
		await waitForUpdate(closed);
		expect(added.mock.calls.filter(([type, handler]) => ['pointerdown', 'click'].includes(type) && Object.values(closed).includes(handler))).toEqual([]);
		cleanup(closed);
		added.mockRestore();
		removed.mockRestore();
	});

	it('negeert een inhoudsmaat als breedte en houdt de standaardbreedte', async () => {
		el = await fixture('<nldd-popover width="fit-content" accessible-label="t"></nldd-popover>');
		await waitForUpdate(el);
		// Had the value been let through, the browser would compute the popover at
		// 0px: an inline-size container cannot take its width from its own content.
		expect(el.style.getPropertyValue('--_popover-default-width')).toBe('');
	});

	it('zet een echte lengte wel door', async () => {
		el = await fixture('<nldd-popover width="480px" accessible-label="t"></nldd-popover>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_popover-default-width')).toBe('480px');
	});

});

describe('nldd-popover – open attribute', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	const withAnchor = async (attrs = '') => {
		el = await fixture(`
			<div>
				<button id="trigger-open-attr">Trigger</button>
				<nldd-popover anchor="trigger-open-attr" accessible-label="Test" ${attrs}></nldd-popover>
			</div>
		`);
		const popover = el.querySelector('nldd-popover') as NLDDPopover;
		await waitForUpdate(popover);
		return popover;
	};

	it('opens from the first render when open is set', async () => {
		const popover = await withAnchor('open');
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(true);
	});

	it('opens and closes when open is set and cleared', async () => {
		const popover = await withAnchor();
		popover.open = true;
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(true);
		popover.open = false;
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(false);
	});

	it('clears open when it closes another way', async () => {
		const popover = await withAnchor();
		popover.show();
		await waitForUpdate(popover);
		expect(popover.hasAttribute('open')).toBe(true);
		(popover as HTMLElement).hidePopover();
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
		expect(popover.hasAttribute('open')).toBe(false);
	});

	it('does not keep open without an anchor to open against', async () => {
		el = await fixture('<nldd-popover accessible-label="Test"></nldd-popover>');
		const popover = el as NLDDPopover;
		popover.open = true;
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
		expect(popover.hasAttribute('open')).toBe(false);
	});
});


/* A trigger such as nldd-button switches text selection off for itself and
   everything in it, and a slotted popover is in it. */
describe('nldd-popover onder een knop', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
		window.getSelection()?.removeAllRanges();
	});

	it('laat de tekst erin selecteren', async () => {
		await import('../../actions/button/button.js');
		const { userEvent } = await import('vitest/browser');
		el = await fixture(`
			<nldd-button expandable text="Info">
				<nldd-popover slot="popup" accessible-label="Toelichting">
					<p>Aanvraag A-1042 is in behandeling</p>
				</nldd-popover>
			</nldd-button>
		`);
		await waitForUpdate(el);
		const popover = el.querySelector('nldd-popover') as NLDDPopover & { showPopover(): void; hidePopover(): void };
		popover.showPopover();
		await waitForUpdate(popover);

		await userEvent.tripleClick(popover.querySelector('p')!);
		expect(window.getSelection()?.toString().trim()).toBe('Aanvraag A-1042 is in behandeling');
		popover.hidePopover();
	});
	it('sluit op de dismiss van een titelbalk erin, niet op die van iets anders', async () => {
		const wrapper = await fixture(`
			<div>
				<button id="trigger-dismiss">Trigger</button>
				<nldd-popover anchor="trigger-dismiss" accessible-label="Test">
					<nldd-top-title-bar text="Test" dismiss-text="Sluit"></nldd-top-title-bar>
					<span class="other"></span>
				</nldd-popover>
			</div>
		`);
		el = wrapper;
		const popover = wrapper.querySelector('nldd-popover') as NLDDPopover;
		await waitForUpdate(popover);
		popover.show();
		await waitForUpdate(popover);

		wrapper.querySelector('.other')!.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
		await waitForUpdate(popover);
		expect(popover.open).toBe(true);

		wrapper.querySelector('nldd-top-title-bar')!.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
		await waitForUpdate(popover);
		expect(popover.open).toBe(false);
	});

	describe('opened by a button', () => {
		const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

		it('opens and stays open on a click with popovertarget, as the docs show', async () => {
			el = await fixture(`<div>
				<nldd-button id="info-trigger" text="Info" popovertarget="info-popover"></nldd-button>
				<nldd-popover id="info-popover" anchor="info-trigger" accessible-label="Info"><p>Inhoud</p></nldd-popover>
			</div>`);
			const popover = el.querySelector('nldd-popover') as HTMLElement;
			await waitForUpdate(popover);
			await userEvent.click(el.querySelector('nldd-button')!);
			await settle();
			expect(popover.matches(':popover-open')).toBe(true);
			await userEvent.click(el.querySelector('nldd-button')!);
			await settle();
			expect(popover.matches(':popover-open')).toBe(false);
		});

		it('opens and stays open with popoverTargetElement and an anchor', async () => {
			el = await fixture(`<div>
				<nldd-button id="info-trigger" text="Info"></nldd-button>
				<nldd-popover id="info-popover" anchor="info-trigger" accessible-label="Info"><p>Inhoud</p></nldd-popover>
			</div>`);
			const popover = el.querySelector('nldd-popover') as HTMLElement;
			(el.querySelector('nldd-button') as HTMLElement & { popoverTargetElement: Element | null }).popoverTargetElement = popover;
			await waitForUpdate(popover);
			await userEvent.click(el.querySelector('nldd-button')!);
			await settle();
			expect(popover.matches(':popover-open')).toBe(true);
		});

		it('opens from an nldd-icon-button with popovertarget, and from a popover rendered after it', async () => {
			el = await fixture(`<div>
				<nldd-icon-button id="info-trigger" icon="info" text="Info" popovertarget="info-popover"></nldd-icon-button>
			</div>`);
			await waitForUpdate(el.querySelector('nldd-icon-button') as HTMLElement);
			el.insertAdjacentHTML('beforeend', '<nldd-popover id="info-popover" anchor="info-trigger" accessible-label="Info"><p>Inhoud</p></nldd-popover>');
			const popover = el.querySelector('nldd-popover') as HTMLElement;
			await waitForUpdate(popover);
			await userEvent.click(el.querySelector('nldd-icon-button')!);
			await settle();
			expect(popover.matches(':popover-open')).toBe(true);
		});
	});
});

describe('nldd-popover schuift als bottom sheet eerst omlaag', () => {
	let el: HTMLElement;

	beforeAll(async () => { await restoreMotion(); });
	afterAll(async () => { restoreMotion = await reduceMotion(); });
	afterEach(() => { if (el) cleanup(el); });

	const open = async (): Promise<NLDDPopover> => {
		el = await fixture(`
			<div>
				<button id="trigger-slide">Trigger</button>
				<nldd-popover anchor="trigger-slide" accessible-label="Test"></nldd-popover>
			</div>
		`);
		const popover = el.querySelector('nldd-popover') as NLDDPopover;
		popover.show();
		await waitForUpdate(popover);
		return popover;
	};

	it('stays open while it slides down, and closes once it is down', async () => {
		const popover = await open();
		const closed = vi.fn();
		popover.addEventListener('close', closed);
		popover.hide();
		expect(popover.matches(':popover-open')).toBe(true);
		expect(popover.hasAttribute('data-closing')).toBe(true);
		popover.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' }));
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(false);
		expect(popover.hasAttribute('data-closing')).toBe(false);
		expect(closed).toHaveBeenCalledTimes(1);
	});

	it('stays open when it is opened again while sliding down', async () => {
		const popover = await open();
		popover.hide();
		popover.show();
		expect(popover.hasAttribute('data-closing')).toBe(false);
		popover.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' }));
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(true);
	});

	it('slides down on a tap on the backdrop too, because it closes itself on sm', async () => {
		const popover = await open();
		expect(popover.getAttribute('popover')).toBe('manual');
		document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		expect(popover.matches(':popover-open')).toBe(true);
		expect(popover.hasAttribute('data-closing')).toBe(true);
	});

	it('slides down when its popovertarget anchor is clicked', async () => {
		el = await fixture(`
			<div>
				<button id="trigger-target" popovertarget="popover-target">Trigger</button>
				<nldd-popover id="popover-target" anchor="trigger-target" accessible-label="Test"></nldd-popover>
			</div>
		`);
		const popover = el.querySelector('nldd-popover') as NLDDPopover;
		const trigger = el.querySelector('button')!;
		trigger.click();
		await waitForUpdate(popover);
		expect(popover.matches(':popover-open')).toBe(true);
		trigger.click();
		expect(popover.matches(':popover-open')).toBe(true);
		expect(popover.hasAttribute('data-closing')).toBe(true);
	});

	it('closes even when the transition never ends', async () => {
		const popover = await open();
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			popover.hide();
			vi.advanceTimersByTime(700);
			expect(popover.matches(':popover-open')).toBe(false);
		} finally {
			vi.useRealTimers();
		}
	});
});

describe('nldd-popover vervaagt waar hij scrollt', () => {
	let el: NLDDPopover;
	let unloadTokens: () => void;
	beforeAll(() => { unloadTokens = loadTokens(); });
	afterAll(() => { unloadTokens(); });

	afterEach(() => {
		if (el?.matches(':popover-open')) el.hidePopover();
		if (el) cleanup(el);
	});

	it('scrollt binnen zichzelf en maskeert de rand waar meer inhoud wacht', async () => {
		el = await fixture<NLDDPopover>('<nldd-popover accessible-label="Test" style="max-height: 200px; height: 200px"><div style="height: 600px; flex-shrink: 0"></div></nldd-popover>');
		el.showPopover();
		await waitForUpdate(el);
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.popover__scroller')!;
		const fade = () => {
			const style = getComputedStyle(scroller);
			return [style.getPropertyValue('--_scroll-fade-mask-start'), style.getPropertyValue('--_scroll-fade-mask-end')];
		};
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		// The surface does not scroll: a mask on it would fade its shadow too.
		expect(el.scrollHeight).toBe(el.clientHeight);
		expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
		expect(fade()).toEqual(['0px', '24px']);
		scroller.scrollTop = scroller.scrollHeight;
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		expect(fade()).toEqual(['24px', '0px']);
	});

	it.each([
		['a height that follows the content', 'max-height: 200px', ''],
		['a fixed height', 'max-height: 200px; height: 200px', ''],
		['content that is too wide', 'max-height: 200px; width: 200px', 'width: 600px'],
	])('drops the fade once the content fits again, with %s', async (_name, style, content) => {
		el = await fixture<NLDDPopover>(`<nldd-popover accessible-label="Test" style="${style}"><div style="height: 600px; flex-shrink: 0; ${content}"></div></nldd-popover>`);
		el.showPopover();
		await waitForUpdate(el);
		const scroller = el.shadowRoot!.querySelector<HTMLElement>('.popover__scroller')!;
		const fade = () => getComputedStyle(scroller).getPropertyValue('--_scroll-fade-mask-start');
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		scroller.scrollTop = scroller.scrollHeight;
		await vi.waitFor(() => expect(fade()).toBe('24px'));
		(el.firstElementChild as HTMLElement).style.height = '50px';
		await vi.waitFor(() => expect(fade()).toBe('0px'));
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});

	describe('title bar per breakpoint', () => {
		// Back to the size of Vitest, which the tests after these count on.
		afterEach(async () => {
			await page.viewport(414, 896);
		});

		async function bars(attributes = '') {
			el = await fixture(`
				<nldd-popover accessible-label="Test" ${attributes}>
					<nldd-top-title-bar text="Direct" dismiss-text="Sluit"></nldd-top-title-bar>
					<div><nldd-top-title-bar text="Dieper" dismiss-text="Sluit"></nldd-top-title-bar></div>
				</nldd-popover>
			`);
			await waitForUpdate(el);
			return [...el.querySelectorAll('nldd-top-title-bar')].map((bar) => getComputedStyle(bar).display);
		}

		it('hides a title bar anywhere in it on md and up', async () => {
			await page.viewport(1280, 800);
			expect(await bars()).toEqual(['none', 'none']);
		});

		it('keeps it on md and up with md-title-bar', async () => {
			await page.viewport(1280, 800);
			expect(await bars('md-title-bar')).toEqual(['block', 'block']);
		});

		it('shows it as a bottom sheet on sm', async () => {
			await page.viewport(390, 800);
			expect(await bars()).toEqual(['block', 'block']);
		});
	});
});
