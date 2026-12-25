import { describe, it, expect, afterEach, vi } from 'vitest';
import { FocusReturn, focusAsLastInput, returnFocus } from './focus-return.js';
import '../components/actions/menu/menu.js';
import '../components/actions/menu/menu-item.js';

function setUp() {
	const root = document.createElement('div');
	root.innerHTML = `
		<button id="target">Trigger</button>
		<input id="elsewhere" aria-label="Veld">
		<div id="overlay"><button id="inside">Binnen</button></div>
	`;
	document.body.append(root);
	const get = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
	return { root, target: get('target'), elsewhere: get('elsewhere'), overlay: get('overlay'), inside: get('inside') };
}

const pointer = () => document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
const keyboard = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

describe('returnFocus', () => {
	let root: HTMLElement | undefined;
	afterEach(() => root?.remove());

	it('geeft de focus terug met een gewone focus() na het toetsenbord', () => {
		const els = setUp(); root = els.root;
		els.inside.focus();
		keyboard();
		const focus = vi.spyOn(els.target, 'focus');
		returnFocus(els.target, els.overlay);
		expect(focus).toHaveBeenCalledWith(undefined);
		expect(document.activeElement).toBe(els.target);
	});

	it('geeft de focus terug zonder ring na een aanwijzer', () => {
		const els = setUp(); root = els.root;
		els.inside.focus();
		pointer();
		const focus = vi.spyOn(els.target, 'focus');
		returnFocus(els.target, els.overlay);
		expect(focus).toHaveBeenCalledWith({ focusVisible: false });
		expect(document.activeElement).toBe(els.target);
	});

	it('geeft de focus terug als niets hem heeft', () => {
		const els = setUp(); root = els.root;
		pointer();
		returnFocus(els.target, els.overlay);
		expect(document.activeElement).toBe(els.target);
	});

	it('laat focus staan die de gebruiker ergens anders heen bracht', () => {
		const els = setUp(); root = els.root;
		els.elsewhere.focus();
		pointer();
		returnFocus(els.target, els.overlay);
		expect(document.activeElement).toBe(els.elsewhere);
	});

	it('laat een target zonder ring met rust na een aanwijzer', () => {
		// Nothing to clear, so no blur: that would fire blur and focus events for nothing.
		const els = setUp(); root = els.root;
		pointer();
		els.target.focus({ focusVisible: false } as FocusOptions);
		expect(els.target.matches(':focus-visible')).toBe(false);
		const blur = vi.spyOn(els.target, 'blur');
		returnFocus(els.target, els.overlay);
		expect(blur).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(els.target);
	});

	it('doet niets zonder target of met body', () => {
		const els = setUp(); root = els.root;
		els.inside.focus();
		returnFocus(null, els.overlay);
		returnFocus(document.body, els.overlay);
		expect(document.activeElement).toBe(els.inside);
	});

	it('valt terug op de anchor als het onthouden element uit de pagina is', () => {
		const els = setUp(); root = els.root;
		const anchor = document.createElement('button');
		els.root.append(anchor);
		els.target.focus();
		const focusReturn = new FocusReturn();
		focusReturn.remember(anchor);
		els.inside.focus();
		els.target.remove();
		keyboard();
		focusReturn.restore(els.overlay);
		expect(document.activeElement).toBe(anchor);
	});

	describe('in een shadow root', () => {
		/** Opener, a field and the overlay together in one shadow root, as in an app built from components. */
		function setUpShadow() {
			const host = document.createElement('div');
			document.body.append(host);
			const shadow = host.attachShadow({ mode: 'open' });
			shadow.innerHTML = `
				<button id="target">Trigger</button>
				<input id="elsewhere" aria-label="Veld">
				<div id="overlay"><button id="inside">Binnen</button></div>
			`;
			const get = <T extends HTMLElement>(id: string) => shadow.querySelector<T>(`#${id}`)!;
			return { root: host, target: get('target'), elsewhere: get('elsewhere'), overlay: get('overlay'), inside: get('inside') };
		}

		it('onthoudt het element zelf, niet de host eromheen', () => {
			const els = setUpShadow(); root = els.root;
			els.target.focus();
			const focusReturn = new FocusReturn();
			focusReturn.remember();
			els.inside.focus();
			keyboard();
			focusReturn.restore(els.overlay);
			expect(els.root.shadowRoot!.activeElement).toBe(els.target);
		});

		it('laat focus staan op een veld naast de opener', () => {
			const els = setUpShadow(); root = els.root;
			els.elsewhere.focus();
			pointer();
			returnFocus(els.target, els.overlay);
			expect(els.root.shadowRoot!.activeElement).toBe(els.elsewhere);
		});
	});
});

describe('focusAsLastInput', () => {
	let root: HTMLElement | undefined;
	afterEach(() => root?.remove());

	it('geeft een component waarin je typt zijn ring, ook na een aanwijzer', async () => {
		await import('../components/inputs/text-field/text-field.js');
		root = document.createElement('div');
		root.innerHTML = '<nldd-text-field label="Naam"></nldd-text-field>';
		document.body.append(root);
		const field = root.querySelector('nldd-text-field') as HTMLElement & { updateComplete: Promise<boolean> };
		await field.updateComplete;
		pointer();
		const focus = vi.spyOn(field, 'focus');
		focusAsLastInput(field);
		expect(focus).toHaveBeenCalledWith(undefined);
		expect(field.shadowRoot!.querySelector('input')!.matches(':focus-visible')).toBe(true);
	});
});

// #503: by the time an overlay that opened from a menu closes, the menu is
// closed too, so focus goes to the button that opened it.
describe('FocusReturn from a menu', () => {
	it('remembers the button of the menu for anything focused in it, not only an item', async () => {
		const root = document.createElement('div');
		root.innerHTML = `
			<button id="opener">Acties</button>
			<nldd-menu><nldd-menu-item text="Wijzigen"></nldd-menu-item><button id="in-menu" slot="footer">Meer</button></nldd-menu>
			<div id="overlay"></div>
		`;
		document.body.append(root);
		try {
			const opener = root.querySelector<HTMLElement>('#opener')!;
			const menu = root.querySelector('nldd-menu') as HTMLElement & { anchorElement: Element | null; updateComplete: Promise<boolean> };
			menu.anchorElement = opener;
			await menu.updateComplete;
			menu.showPopover();
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
			root.querySelector<HTMLElement>('#in-menu')!.focus();
			expect(document.activeElement?.id).toBe('in-menu');
			const focusReturn = new FocusReturn();
			focusReturn.remember();
			menu.hidePopover();
			(document.activeElement as HTMLElement).blur();
			focusReturn.restore(root.querySelector('#overlay')!);
			expect(document.activeElement).toBe(opener);
		} finally {
			root.remove();
		}
	});
});
