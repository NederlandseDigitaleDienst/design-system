import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import '../../../assets/styles/theme-base.css';
import './avatar-group.js';

/** The text of the rules the group generates, the last sheet it adopted. */
function generatedRules(el: HTMLElement): string {
	const sheets = el.shadowRoot!.adoptedStyleSheets;
	return Array.from(sheets[sheets.length - 1].cssRules, (rule: CSSRule) => rule.cssText).join('\n');
}

describe('nldd-avatar-group', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-avatar-group></nldd-avatar-group>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('slot de avatars in de groep', async () => {
		el = await fixture(`
			<nldd-avatar-group>
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector('slot')!;
		expect(slot.assignedElements().length).toBe(2);
	});

	it('is geen groep voor hulpsoftware zonder accessible-label', async () => {
		el = await fixture('<nldd-avatar-group><nldd-avatar name="Jan" decorative></nldd-avatar></nldd-avatar-group>');
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('.avatar-group')!;
		expect(group.getAttribute('role')).toBeNull();
		expect(group.getAttribute('aria-label')).toBeNull();
	});

	it('wordt een gelabelde groep met accessible-label', async () => {
		el = await fixture('<nldd-avatar-group accessible-label="Redactie"><nldd-avatar name="Jan" decorative></nldd-avatar></nldd-avatar-group>');
		await waitForUpdate(el);
		const group = el.shadowRoot!.querySelector('.avatar-group')!;
		expect(group.getAttribute('role')).toBe('group');
		expect(group.getAttribute('aria-label')).toBe('Redactie');
	});

	it('houdt alles zichtbaar zolang er niet meer dan max avatars zijn', async () => {
		el = await fixture(`
			<nldd-avatar-group max="3">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.avatar-group__overflow-button')).toBeNull();
		expect(el.shadowRoot!.querySelector('nldd-popover')).toBeNull();
	});

	it('zet alles voorbij max achter een +N knop met hun namen', async () => {
		el = await fixture(`
			<nldd-avatar-group max="2">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
				<nldd-avatar name="Fatima Ahmadi" decorative></nldd-avatar>
				<nldd-avatar name="Sanne de Vries" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);

		const knop = el.shadowRoot!.querySelector('.avatar-group__overflow-button')!;
		expect(knop.textContent!.trim()).toBe('+2');

		// The list holds no rows until it is opened.
		expect(el.shadowRoot!.querySelector('nldd-text-cell')).toBeNull();
		(el.shadowRoot!.querySelector('nldd-popover') as HTMLElement).showPopover();
		await waitForUpdate(el);

		// The names behind the button are exactly those past max, in the same order.
		const namen = Array.from(el.shadowRoot!.querySelectorAll('nldd-text-cell'))
			.map(cel => cel.textContent!.trim());
		expect(namen).toEqual(['Fatima Ahmadi', 'Sanne de Vries']);

		// And the rule that hides the rest counts from the first one that no longer fits.
		const regels = generatedRules(el);
		expect(regels).toMatch(/:nth-child\(n ?\+ ?3 of nldd-avatar\)/);
	});

	it('heeft zijn rijen getekend voordat de popover zich plaatst', async () => {
		el = await fixture(`
			<nldd-avatar-group max="1">
				<nldd-avatar name="Aanvraag A-1042" decorative></nldd-avatar>
				<nldd-avatar name="Aanvraag A-1043" decorative></nldd-avatar>
				<nldd-avatar name="Dossier D-318" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const popover = el.shadowRoot!.querySelector('nldd-popover') as HTMLElement;
		// The popover places itself on toggle (see nldd-popover _handleToggle).
		const atToggle = new Promise<number>((resolve) => popover.addEventListener('toggle', () => {
			const rows = [...el.shadowRoot!.querySelectorAll('nldd-text-cell')];
			resolve(rows.filter((cell) => cell.shadowRoot && cell.getBoundingClientRect().height > 0).length);
		}, { once: true }));
		popover.showPopover();
		expect(await atToggle).toBe(2);
		popover.hidePopover();
	});

	it('zet zijn regels zonder <style>-element, zodat een CSP zonder unsafe-inline ze laat staan', async () => {
		// #455: a policy without 'unsafe-inline' refuses a <style> element, in a
		// shadow root too, and then max and the stacking order were gone.
		el = await fixture(`
			<nldd-avatar-group max="2">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
				<nldd-avatar name="Fatima Ahmadi" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('style')).toBeNull();
		const avatars = Array.from(el.querySelectorAll('nldd-avatar'));
		// Only the avatars that show are stacked.
		expect(avatars.map((avatar) => getComputedStyle(avatar).zIndex)).toEqual(['3', '2', 'auto']);
		expect(getComputedStyle(avatars[2]).display).toBe('none');
	});

	it('counts only its avatars, not a template among them as Alpine leaves one', async () => {
		el = await fixture(`
			<nldd-avatar-group max="2">
				<template></template>
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
				<nldd-avatar name="Fatima Ahmadi" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const avatars = Array.from(el.querySelectorAll('nldd-avatar'));
		expect(avatars.map((avatar) => getComputedStyle(avatar).display)).toEqual(['flex', 'flex', 'none']);
		expect(avatars.map((avatar) => getComputedStyle(avatar).zIndex)).toEqual(['3', '2', 'auto']);
	});

	it('zet zijn regels terug als de lijst met stylesheets is vervangen', async () => {
		el = await fixture(`
			<nldd-avatar-group max="2">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
				<nldd-avatar name="Fatima Ahmadi" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		// As style hot reloading does: the static styles alone.
		root.adoptedStyleSheets = root.adoptedStyleSheets.slice(0, -1);
		el.setAttribute('max', '1');
		await waitForUpdate(el);
		const avatars = Array.from(el.querySelectorAll('nldd-avatar'));
		expect(getComputedStyle(avatars[1]).display).toBe('none');
	});

	it('verbergt niemand bij max="0"', async () => {
		el = await fixture(`
			<nldd-avatar-group max="0">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.avatar-group__overflow-button')).toBeNull();
	});

	// No assertions on the sizes and the overlap: the test document carries no
	// design tokens, so every --_* that resolves to one computes to nothing
	// here. Those are checked on the website (the Grootten story).
	const groupWith = (size: string, extra: number) => fixture(`
		<nldd-avatar-group size="${size}" max="1">
			${Array.from({ length: extra + 1 }, (_, i) => `<nldd-avatar name="Persoon ${i}" decorative></nldd-avatar>`).join('')}
		</nldd-avatar-group>
	`);

	it('toont het aantal als het in de schijf past', async () => {
		el = await groupWith('40', 12);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('.avatar-group__overflow-button')!;
		expect(button.textContent!.trim()).toBe('+12');
		expect(el.shadowRoot!.querySelector('nldd-tooltip')).toBeNull();
	});

	it('toont een ellipsis met het aantal in een tooltip als het niet past', async () => {
		el = await groupWith('32', 12);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('.avatar-group__overflow-button')!;
		expect(button.textContent!.trim()).toBe('');
		expect(button.querySelector('nldd-icon')!.getAttribute('icon')).toBe('ellipsis');
		expect(button.getAttribute('aria-label')).toContain('12');
		expect(el.shadowRoot!.querySelector('nldd-tooltip')!.getAttribute('text')).toContain('12');
	});
	const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

	const groupIn = async (width: number, attrs: string, count: number) => {
		const group = await fixture(`
			<div style="width: ${width}px">
				<nldd-avatar-group ${attrs}>
					${Array.from({ length: count }, (_, i) => `<nldd-avatar name="Persoon ${i}" decorative></nldd-avatar>`).join('')}
				</nldd-avatar-group>
			</div>
		`);
		await nextFrame();
		const inner = group.querySelector('nldd-avatar-group') as HTMLElement & { updateComplete: Promise<boolean> };
		await inner.updateComplete;
		return { wrapper: group, el: inner };
	};

	const overflowText = (group: HTMLElement) =>
		group.shadowRoot!.querySelector('.avatar-group__overflow-button')?.getAttribute('aria-label') ?? null;

	it('toont minder avatars als de container te smal is', async () => {
		// 40px per avatar, 8px overlap: 100px holds one avatar and the button.
		const { wrapper, el: group } = await groupIn(100, 'max="4"', 6);
		el = wrapper;
		expect(overflowText(group)).toContain('5');
		expect(group.getBoundingClientRect().width).toBeLessThanOrEqual(100);
	});

	it('toont er weer meer als de container groeit, tot max', async () => {
		const { wrapper, el: group } = await groupIn(100, 'max="4"', 6);
		el = wrapper;
		wrapper.style.width = '600px';
		await nextFrame();
		await group.updateComplete;
		expect(overflowText(group)).toContain('2');
	});

	it('komt tot rust in een container die zo breed is als de groep', async () => {
		// fit-content takes its width from the group, the group its fit from the
		// width: a loop if the width followed the avatars that are shown.
		const { wrapper, el: group } = await groupIn(100, 'max="4"', 6);
		el = wrapper;
		wrapper.style.width = 'fit-content';
		wrapper.style.maxWidth = '100px';
		await nextFrame();
		await group.updateComplete;
		const first = overflowText(group);
		for (let i = 0; i < 5; i++) await nextFrame();
		expect(overflowText(group)).toBe(first);
		expect((group as unknown as { isUpdatePending: boolean }).isUpdatePending).toBe(false);
	});

	it('past zich ook zonder max aan de breedte aan', async () => {
		const { wrapper, el: group } = await groupIn(140, '', 6);
		el = wrapper;
		// 140px holds four discs (8 + 4 × 32 = 136): three avatars and the button.
		expect(overflowText(group)).toContain('3');
		wrapper.style.width = '600px';
		await nextFrame();
		await group.updateComplete;
		expect(overflowText(group)).toBeNull();
	});
	it('geeft de lijst een titelbalk met de naam van de groep', async () => {
		el = await fixture(`
			<nldd-avatar-group max="1" accessible-label="Redactie">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const bar = el.shadowRoot!.querySelector('nldd-popover nldd-top-title-bar')!;
		expect(bar.getAttribute('text')).toBe('Redactie');
		expect(bar.getAttribute('dismiss-text')).toBe('Sluit');
	});

	it('laat de knop open staan zolang de lijst open is', async () => {
		el = await fixture(`
			<nldd-avatar-group max="1">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('.avatar-group__overflow-button') as HTMLButtonElement;
		const popover = el.shadowRoot!.querySelector('nldd-popover') as HTMLElement;
		const resting = getComputedStyle(button).backgroundColor;

		button.click();
		await waitForUpdate(el);
		expect(popover.matches(':popover-open')).toBe(true);
		expect(button.getAttribute('aria-expanded')).toBe('true');
		const expanded = getComputedStyle(button).backgroundColor;
		expect(expanded).not.toBe(resting);

		popover.hidePopover();
		await waitForUpdate(el);
		expect(button.getAttribute('aria-expanded')).toBe('false');
		expect(getComputedStyle(button).backgroundColor).toBe(resting);
	});

	it('maakt een kopie in de lijst alleen opnieuw als het origineel veranderde', async () => {
		el = await fixture(`
			<nldd-avatar-group max="1">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		(el.shadowRoot!.querySelector('nldd-popover') as HTMLElement).showPopover();
		await waitForUpdate(el);
		const copy = () => el.shadowRoot!.querySelector('nldd-popover nldd-avatar')!;
		const first = copy();
		el.append(document.createElement('span'));
		await waitForUpdate(el);
		expect(copy()).toBe(first);
		el.querySelectorAll('nldd-avatar')[1].setAttribute('name', 'Sanne de Vries');
		el.lastElementChild!.remove();
		await waitForUpdate(el);
		expect(copy()).not.toBe(first);
		expect(copy().getAttribute('name')).toBe('Sanne de Vries');
	});

	it('vervangt zijn regels niet als ze hetzelfde blijven', async () => {
		el = await fixture(`
			<nldd-avatar-group max="1">
				<nldd-avatar name="Jan Jansen" decorative></nldd-avatar>
				<nldd-avatar name="Piet Pietersen" decorative></nldd-avatar>
			</nldd-avatar-group>
		`);
		await waitForUpdate(el);
		const sheets = el.shadowRoot!.adoptedStyleSheets;
		const replace = vi.spyOn(sheets[sheets.length - 1], 'replaceSync');
		el.setAttribute('accessible-label', 'Redactie');
		await waitForUpdate(el);
		expect(replace).not.toHaveBeenCalled();
	});

	/** A group whose avatars get their name as a property, as Vue does (#607). */
	const groupFromProperties = async (names: string[]) => {
		const group = await fixture('<nldd-avatar-group max="1"></nldd-avatar-group>');
		for (const name of names) {
			const avatar = document.createElement('nldd-avatar');
			avatar.name = name;
			group.append(avatar);
		}
		await waitForUpdate(group);
		return group;
	};
	const openList = async (group: HTMLElement) => {
		const popover = group.shadowRoot!.querySelector('nldd-popover') as HTMLElement;
		popover.showPopover();
		await waitForUpdate(group);
		const rows = Array.from(group.shadowRoot!.querySelectorAll('nldd-list-item'));
		return {
			popover,
			names: rows.map((row) => row.querySelector('nldd-text-cell')!.textContent!.trim()),
			initials: rows.map((row) => row.querySelector('nldd-avatar')!.resolvedInitials),
		};
	};

	it('toont naam en initialen in de lijst als name een property is', async () => {
		el = await groupFromProperties(['Sam van der Berg', 'Noor Dijkstra', 'Daan Visser']);
		const { names, initials } = await openList(el);
		expect(names).toEqual(['Noor Dijkstra', 'Daan Visser']);
		expect(initials).toEqual(['ND', 'DV']);
	});

	it('toont een naam die veranderde terwijl de lijst dicht was', async () => {
		el = await groupFromProperties(['Sam van der Berg', 'Noor Dijkstra']);
		const { popover } = await openList(el);
		popover.hidePopover();
		el.querySelectorAll('nldd-avatar')[1].name = 'Fatima Aydin';
		await waitForUpdate(el);
		const { names, initials } = await openList(el);
		expect(names).toEqual(['Fatima Aydin']);
		expect(initials).toEqual(['FA']);
	});

	it('toont sterretjes in een naam letterlijk', async () => {
		el = await groupFromProperties(['Sam van der Berg', 'Daan **Vet** Visser']);
		const { names } = await openList(el);
		expect(names).toEqual(['Daan **Vet** Visser']);
		const cell = el.shadowRoot!.querySelector('nldd-text-cell')!;
		expect(cell.querySelector('b') ?? cell.shadowRoot!.querySelector('b')).toBeNull();
	});
});
