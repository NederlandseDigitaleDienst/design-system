import { _setOSOverride } from '../../../utilities/os.js';
import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import type { NLDDToggleButton } from './toggle-button.js';
import type { NLDDTooltip } from '../../content/tooltip/tooltip.js';
import './toggle-button.js';
import '../../../assets/styles/theme-base.css';


/* ============================================================
   Rendering
   ============================================================ */

describe('nldd-toggle-button', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-toggle-button></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders a button element by default', async () => {
		el = await fixture('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('input')).toBeNull();
	});

	it('type=checkbox renders an input[type=checkbox]', async () => {
		el = await fixture('<nldd-toggle-button type="checkbox" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input');
		expect(input).not.toBeNull();
		expect(input!.type).toBe('checkbox');
	});

	it('type=radio renders an input[type=radio]', async () => {
		el = await fixture('<nldd-toggle-button type="radio" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input');
		expect(input).not.toBeNull();
		expect(input!.type).toBe('radio');
	});

	it('checkbox/radio renders a label wrapper', async () => {
		el = await fixture('<nldd-toggle-button type="checkbox" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('label')).not.toBeNull();
	});

	it('renders text from text attribute', async () => {
		el = await fixture('<nldd-toggle-button text="Bewaren"></nldd-toggle-button>');
		await waitForUpdate(el);
		const textEl = el.shadowRoot!.querySelector('.toggle-button__text');
		expect(textEl).not.toBeNull();
		expect(textEl!.textContent).toBe('Bewaren');
	});

	it('renders icon from icon attribute', async () => {
		el = await fixture('<nldd-toggle-button text="Bewaren" icon="heart"></nldd-toggle-button>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.toggle-button__icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('heart');
	});

	it('renders icon slot when icon attribute is not set', async () => {
		el = await fixture(`
			<nldd-toggle-button text="Custom">
				<svg slot="icon" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>
			</nldd-toggle-button>
		`);
		await waitForUpdate(el);
		const slot = el.shadowRoot!.querySelector('slot[name="icon"]') as HTMLSlotElement;
		expect(slot).not.toBeNull();
	});
});


/* ============================================================
   State
   ============================================================ */

describe('nldd-toggle-button – state', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('selected is false by default', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.selected).toBe(false);
	});

	it('selected reflects as attribute', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button selected></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.hasAttribute('selected')).toBe(true);
	});

	it('disabled reflects as attribute', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button disabled></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.hasAttribute('disabled')).toBe(true);
	});

	it('button type: button has aria-pressed=false when not selected', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	it('button type: button has aria-pressed=true when selected', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label" selected></nldd-toggle-button>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-pressed')).toBe('true');
	});

	it('checkbox type: input.checked matches selected property', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" text="Label" selected></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		expect(input.checked).toBe(true);
	});

	it('checkbox type: input is disabled when disabled attribute is set', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" text="Label" disabled></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		expect(input.disabled).toBe(true);
	});

	it('forwards name to the input', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" name="filter" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		expect(input.name).toBe('filter');
	});

	it('forwards value to the input', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" value="optie-a" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		expect(input.value).toBe('optie-a');
	});
});


/* ============================================================
   Variant — content-driven rendering + explicit force
   ============================================================ */

describe('nldd-toggle-button – variant', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders only the icon when no text is provided', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="heart" accessible-label="Favoriet"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.toggle-button__icon')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).toBeNull();
	});

	it('renders both icon and text when both are provided', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="heart" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.toggle-button__icon')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).not.toBeNull();
	});

	it('renders only text when no icon is provided', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.toggle-button__icon')).toBeNull();
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).not.toBeNull();
	});

	it('variant="icon" suppresses text even when text attribute is set', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="heart" text="Label" variant="icon" accessible-label="Favoriet"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).toBeNull();
		expect(el.shadowRoot!.querySelector('.toggle-button__icon')).not.toBeNull();
	});

	it('variant="text" hides the icon visually while keeping the slot in shadow DOM', async () => {
		// The icon element is still rendered (so slotchange stays observable
		// for a future variant flip) but display:none keeps it out of the
		// visual layout. Verify both: present in shadow DOM, hidden via CSS.
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="heart" text="Label" variant="text"></nldd-toggle-button>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.toggle-button__icon');
		expect(icon).not.toBeNull();
		expect(getComputedStyle(icon!).display).toBe('none');
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).not.toBeNull();
	});

	it('variant="icon" falls text back to aria-label when text is set', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="bold" text="Bold" variant="icon"></nldd-toggle-button>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-label')).toBe('Bold');
	});

	it('variant="icon" without an icon shows the icon-placeholder', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button variant="icon" accessible-label="Favoriet"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon[icon="icon-placeholder"]')).not.toBeNull();
	});

	it('variant="icon-and-text" with text but no icon shows the placeholder', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button variant="icon-and-text" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon[icon="icon-placeholder"]')).not.toBeNull();
		expect(el.shadowRoot!.querySelector('.toggle-button__text')).not.toBeNull();
	});

	it('variant="icon-and-text" without icon or text shows the icon-placeholder', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button variant="icon-and-text" accessible-label="Leeg"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon[icon="icon-placeholder"]')).not.toBeNull();
	});
});


/* ============================================================
   Interaction – type=button
   ============================================================ */

describe('nldd-toggle-button – interaction (button)', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('clicking toggles selected', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		el.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(el);
		expect(el.selected).toBe(true);
	});

	it('clicking again deselects', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label" selected></nldd-toggle-button>');
		await waitForUpdate(el);
		el.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(el);
		expect(el.selected).toBe(false);
	});

	it('click dispatches change event with correct detail', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label" value="option"></nldd-toggle-button>');
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('change', (e: Event) => { detail = (e as CustomEvent).detail; });
		el.shadowRoot!.querySelector('button')!.click();

		expect(detail?.selected).toBe(true);
		expect(detail?.value).toBe('option');
	});

	it('disabled button does not toggle when clicked', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label" disabled></nldd-toggle-button>');
		await waitForUpdate(el);
		el.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(el);
		expect(el.selected).toBe(false);
	});
});


/* ============================================================
   Interaction – type=checkbox
   ============================================================ */

describe('nldd-toggle-button – interaction (checkbox)', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('input change syncs selected property', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);

		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		input.checked = true;
		input.dispatchEvent(new Event('change', { bubbles: true }));
		await waitForUpdate(el);

		expect(el.selected).toBe(true);
	});

	it('input change dispatches change event', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" value="check" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);

		let detail: any;
		el.addEventListener('change', (e: Event) => { detail = (e as CustomEvent).detail; });

		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		input.checked = true;
		input.dispatchEvent(new Event('change', { bubbles: true }));

		expect(detail?.selected).toBe(true);
		expect(detail?.value).toBe('check');
	});

	it('required on its own asks for this button to be selected', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-toggle-button type="checkbox" name="vet" value="ja" text="Vet" required></nldd-toggle-button></form>');
		el = form.querySelector<NLDDToggleButton>('nldd-toggle-button')!;
		await el.updateComplete;
		expect(form.checkValidity()).toBe(false);
		el.selected = true;
		await el.updateComplete;
		expect(form.checkValidity()).toBe(true);
	});
});


/* ============================================================
   Interaction – type=radio
   ============================================================ */

describe('nldd-toggle-button – interaction (radio)', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('toggle() on selected radio does nothing', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="radio" text="Label" selected></nldd-toggle-button>');
		await waitForUpdate(el);
		el.toggle();
		await waitForUpdate(el);
		expect(el.selected).toBe(true);
	});

	it('toggle() on unselected radio selects it', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="radio" text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		el.toggle();
		await waitForUpdate(el);
		expect(el.selected).toBe(true);
	});
});


/* ============================================================
   toggle() method
   ============================================================ */

describe('nldd-toggle-button – toggle()', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('toggle() toggles button type', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		el.toggle();
		expect(el.selected).toBe(true);
		el.toggle();
		expect(el.selected).toBe(false);
	});

	it('toggle() does nothing when disabled', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label" disabled></nldd-toggle-button>');
		await waitForUpdate(el);
		el.toggle();
		expect(el.selected).toBe(false);
	});
});


/* ============================================================
   Accessibility
   ============================================================ */

describe('nldd-toggle-button – accessibility', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('forwards accessible-label to button aria-label', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button accessible-label="Sluiten" text="✕"></nldd-toggle-button>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.getAttribute('aria-label')).toBe('Sluiten');
	});

	it('forwards accessible-label to input aria-label', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" accessible-label="Sluiten" text="✕"></nldd-toggle-button>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('aria-label')).toBe('Sluiten');
	});

	it('does not set aria-label when accessible-label is empty', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Label"></nldd-toggle-button>');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button')!;
		expect(button.hasAttribute('aria-label')).toBe(false);
	});
});


/* ============================================================
   Tooltip
   ============================================================ */

describe('nldd-toggle-button – tooltip', () => {
	let el: NLDDToggleButton | HTMLFormElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('wraps in nldd-tooltip when icon-only', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="star" accessible-label="Favoriet"></nldd-toggle-button>');
		await waitForUpdate(el);
		const tooltip = el.shadowRoot!.querySelector('nldd-tooltip');
		expect(tooltip).not.toBeNull();
		expect(tooltip!.getAttribute('text')).toBe('Favoriet');
	});

	it('does not wrap in nldd-tooltip when text is present', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button icon="star" text="Favoriet"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-tooltip')).toBeNull();
	});

	it('shows the tooltip on focus in radio mode, where the focus is on the host', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="radio" name="opmaak" value="vet" icon="bold" accessible-label="Vet"></nldd-toggle-button>');
		await waitForUpdate(el);
		const tooltip = el.shadowRoot!.querySelector('nldd-tooltip') as HTMLElement & { _visible?: boolean };
		const bubble = tooltip.shadowRoot!.querySelector('.tooltip') as HTMLElement;

		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
		(el as NLDDToggleButton).focus();
		await waitForUpdate(tooltip);
		expect(bubble.matches(':popover-open')).toBe(true);

		// WCAG 1.4.13: away without moving focus. The tooltip hears Escape from the
		// document, so the focus being on this element and not inside it makes no
		// difference. Asked of its state and not of the popover: the element still
		// holds the focus, so a window that regains it shows the tooltip again,
		// which is what a tooltip on focus is supposed to do.
		el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
		expect((tooltip as NLDDTooltip)._visible).toBe(false);
	});

	it('participates in FormData when type="checkbox" and selected', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-toggle-button type="checkbox" name="fav" value="star" text="Favoriet" selected></nldd-toggle-button></form>');
		el = form;
		const tb = form.querySelector('nldd-toggle-button')!;
		await waitForUpdate(tb);
		expect(new FormData(form).get('fav')).toBe('star');
	});

	it('is omitted from FormData when type="button" (not a form control)', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-toggle-button type="button" name="fav" value="star" text="Favoriet" selected></nldd-toggle-button></form>');
		el = form;
		const tb = form.querySelector('nldd-toggle-button')!;
		await waitForUpdate(tb);
		expect(new FormData(form).has('fav')).toBe(false);
	});

	it('resets to the HTML-declared initial selected state when the parent form is reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-toggle-button type="checkbox" name="fav" value="star" text="Favoriet" selected></nldd-toggle-button></form>');
		el = form;
		const tb = form.querySelector<NLDDToggleButton>('nldd-toggle-button')!;
		await waitForUpdate(tb);
		tb.selected = false;
		await waitForUpdate(tb);
		form.reset();
		expect(tb.selected).toBe(true);
	});

	it('focus() lands on the inner input for a checkbox toggle', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="checkbox" text="Bold"></nldd-toggle-button>');
		await waitForUpdate(el);
		el.focus();
		expect(deepActiveElement()).toBe(el.shadowRoot!.querySelector('.toggle-button__input'));
	});

	it('focus() lands on the inner button for a button toggle', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="button" text="Bold"></nldd-toggle-button>');
		await waitForUpdate(el);
		el.focus();
		expect(deepActiveElement()).toBe(el.shadowRoot!.querySelector('button.toggle-button'));
	});
});

describe('nldd-toggle-button no-tab', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('takes the button out of the tab order', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="X" no-tab></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button.toggle-button')!.getAttribute('tabindex')).toBe('-1');
	});

	it('takes the checkbox variant out of the tab order', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="X" type="checkbox" no-tab></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.toggle-button__input')!.getAttribute('tabindex')).toBe('-1');
	});

	it('is in the tab order by default (no tabindex attribute)', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="X"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('button.toggle-button')!.hasAttribute('tabindex')).toBe(false);
	});
});

describe('nldd-toggle-button – appearance', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	// Read after the background transition, if any, so it shows where it ends.
	const surface = async () => {
		const inner = el.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!;
		await Promise.all(inner.getAnimations().map((animation) => animation.finished));
		return getComputedStyle(inner).backgroundColor;
	};

	it('defaults to neutral-tinted without reflecting it', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Favoriet"></nldd-toggle-button>');
		expect(el.appearance).toBe('neutral-tinted');
		expect(el.hasAttribute('appearance')).toBe(false);
	});

	for (const appearance of ['neutral-transparent', 'accent-transparent']) {
		it(`is transparent at rest as ${appearance} and tinted once selected`, async () => {
			el = await fixture<NLDDToggleButton>(`<nldd-toggle-button appearance="${appearance}" text="Favoriet"></nldd-toggle-button>`);
			expect(await surface()).toBe('rgba(0, 0, 0, 0)');

			el.selected = true;
			await waitForUpdate(el);
			const selected = await surface();
			expect(selected).not.toBe('rgba(0, 0, 0, 0)');

			// The same tint as the default appearance: selected looks the same everywhere.
			el.appearance = 'neutral-tinted';
			await waitForUpdate(el);
			expect(await surface()).toBe(selected);
		});
	}

	it('draws neutral-base differently from neutral-tinted at rest', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Favoriet"></nldd-toggle-button>');
		const tinted = await surface();
		el.appearance = 'neutral-base';
		await waitForUpdate(el);
		expect(await surface()).not.toBe(tinted);
	});
});

describe('nldd-toggle-button – selected', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const look = async (attributes: string) => {
		if (el) cleanup(el);
		// The pointer may be anywhere on the page, and hover has a color of its own.
		el = await fixture<NLDDToggleButton>(`<nldd-toggle-button style="pointer-events: none" text="❤️ 3" ${attributes}></nldd-toggle-button>`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('.toggle-button')!;
		const { color, width, height } = getComputedStyle(button);
		const { content, borderTopWidth, borderTopColor } = getComputedStyle(button, '::after');
		return { rest: { color, width, height }, border: content === 'none' ? null : { width: borderTopWidth, color: borderTopColor } };
	};

	for (const appearance of ['neutral-tinted', 'neutral-base', 'neutral-transparent', 'accent-transparent']) {
		it(`draws a border of 2px as ${appearance}, with the same text color as the others and the size it had`, async () => {
			const off = await look(`appearance="${appearance}"`);
			const on = await look(`appearance="${appearance}" selected`);
			const neutral = await look('selected');
			expect(off.border).toBeNull();
			expect(on.border?.width).toBe('2px');
			expect(on.border?.color).not.toBe('rgba(0, 0, 0, 0)');
			expect(on.rest).toEqual({ ...off.rest, color: neutral.rest.color });
		});
	}

	it('keeps the accent color on accent-transparent where the selected-icon carries the state', async () => {
		const icons = 'appearance="accent-transparent" icon="heart" selected-icon="heart-filled"';
		const off = await look(icons);
		expect((await look(`${icons} selected`)).rest.color).toBe(off.rest.color);
		expect((await look(`${icons} variant="text" selected`)).rest.color).not.toBe(off.rest.color);
	});

	it('draws no border on a transparent button whose selected-icon carries the state', async () => {
		const on = await look('appearance="neutral-transparent" icon="heart" selected-icon="heart-filled" selected');
		expect(on.border?.color).toBe('rgba(0, 0, 0, 0)');
	});
});

describe('nldd-toggle-button – selected-icon', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const surface = async () => {
		const inner = el.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!;
		await Promise.all(inner.getAnimations().map((animation) => animation.finished));
		return getComputedStyle(inner).backgroundColor;
	};
	const iconName = () => el.shadowRoot!.querySelector('nldd-icon')!.getAttribute('icon');

	it('shows the selected icon while selected, and the icon otherwise', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Volgen" icon="plus" selected-icon="check-mark"></nldd-toggle-button>');
		expect(iconName()).toBe('plus');

		el.selected = true;
		await waitForUpdate(el);
		expect(iconName()).toBe('check-mark');
	});

	for (const appearance of ['neutral-transparent', 'accent-transparent']) {
		it(`keeps ${appearance} without a fill when on, the icon carrying the state`, async () => {
			el = await fixture<NLDDToggleButton>(`<nldd-toggle-button appearance="${appearance}" text="Volgen" icon="plus" selected-icon="check-mark" selected></nldd-toggle-button>`);
			expect(await surface()).toBe('rgba(0, 0, 0, 0)');
			expect(el.shadowRoot!.querySelector('[aria-pressed]')!.getAttribute('aria-pressed')).toBe('true');
		});
	}

	for (const appearance of ['neutral-tinted', 'neutral-base']) {
		it(`fills the ${appearance} surface when on, with a selected-icon as well`, async () => {
			el = await fixture<NLDDToggleButton>(`<nldd-toggle-button appearance="${appearance}" text="Favoriet" icon="heart" selected-icon="heart-filled"></nldd-toggle-button>`);
			const resting = await surface();

			el.selected = true;
			await waitForUpdate(el);
			expect(await surface()).not.toBe(resting);
		});
	}

	// With variant="text" the icon does not render, so its change of shape says
	// nothing: the fill has to show that it is on.
	for (const appearance of ['neutral-transparent', 'accent-transparent']) {
		it(`fills ${appearance} when on if variant="text" hides the selected-icon`, async () => {
			el = await fixture<NLDDToggleButton>(`<nldd-toggle-button appearance="${appearance}" variant="text" text="Volgen" icon="plus" selected-icon="check-mark" selected></nldd-toggle-button>`);
			expect(await surface()).not.toBe('rgba(0, 0, 0, 0)');
		});
	}

	it('fills when on without a selected-icon', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button appearance="neutral-transparent" text="Vet" icon="bold" selected></nldd-toggle-button>');
		expect(await surface()).not.toBe('rgba(0, 0, 0, 0)');
	});

	describe('shortcut', () => {
		afterEach(() => _setOSOverride(null));

		it('adds the shortcut to the name and the tooltip of an icon toggle', async () => {
			_setOSOverride('mac');
			el = await fixture<NLDDToggleButton>('<nldd-toggle-button variant="icon" icon="bold" text="Vet" shortcut="Ctrl+B" shortcut-mac="Cmd+B"></nldd-toggle-button>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Vet Command B');
			const tooltip = el.shadowRoot!.querySelector('nldd-tooltip')!;
			expect(tooltip.getAttribute('text')).toBe('Vet');
			expect(tooltip.getAttribute('shortcut-mac')).toBe('Cmd+B');
			// Announced once, in the name: the tooltip in the shadow root adds no description.
			expect(el.shadowRoot!.querySelector('button')!.hasAttribute('aria-describedby')).toBe(false);
		});

		it('shows a tooltip with the shortcut for a text-only toggle', async () => {
			el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Vet" shortcut="Ctrl+B"></nldd-toggle-button>');
			await waitForUpdate(el);
			document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
			el.shadowRoot!.querySelector('button')!.focus();
			const tooltip = el.shadowRoot!.querySelector<NLDDTooltip>('nldd-tooltip')!;
			await waitForUpdate(tooltip);
			expect(tooltip._visible).toBe(true);
		});

		it('shows the text and the shortcut when variant="icon" falls back to the placeholder', async () => {
			el = await fixture<NLDDToggleButton>('<nldd-toggle-button variant="icon" text="Favoriet" shortcut="Ctrl+B"></nldd-toggle-button>');
			await waitForUpdate(el);
			const tooltip = el.shadowRoot!.querySelector('nldd-tooltip')!;
			expect(tooltip.getAttribute('text')).toBe('Favoriet');
			expect(tooltip.getAttribute('shortcut')).toBe('Ctrl+B');
		});

		it('moves a visible text into the aria-label once a shortcut joins it', async () => {
			_setOSOverride('windows');
			el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="Vet" shortcut="Ctrl+B"></nldd-toggle-button>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Vet Ctrl B');
			expect(el.shadowRoot!.querySelector('nldd-tooltip')!.hasAttribute('text')).toBe(false);
		});

		it('names a radio toggle with its shortcut', async () => {
			_setOSOverride('windows');
			el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="radio" text="Lijst" shortcut="Ctrl+L"></nldd-toggle-button>');
			await waitForUpdate(el);
			expect(el.getAttribute('aria-label')).toBe('Lijst Ctrl L');
		});
	});
});

describe('nldd-toggle-button – the app decides', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('keeps the old state when change is prevented, without rendering the new one', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="👏 2"></nldd-toggle-button>');
		const button = el.shadowRoot!.querySelector('button')!;
		let seen: boolean | null = null;
		el.addEventListener('change', (event) => {
			seen = el.selected;
			event.preventDefault();
		});
		button.click();
		expect(seen).toBe(true);
		expect(el.selected).toBe(false);
		await waitForUpdate(el);
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	it('keeps a checkbox unchecked when change is prevented', async () => {
		el = await fixture<NLDDToggleButton>('<form><nldd-toggle-button type="checkbox" name="r" text="👏 2"></nldd-toggle-button></form>').then((form) => form.querySelector('nldd-toggle-button')!);
		el.addEventListener('change', (event) => event.preventDefault());
		const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
		input.click();
		await waitForUpdate(el);
		expect(el.selected).toBe(false);
		expect(input.checked).toBe(false);
		expect(new FormData(el.closest('form')!).get('r')).toBeNull();
		cleanup(el.closest('form')!);
	});

	it('takes the state the app sets after it prevented the change', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button text="👏 2"></nldd-toggle-button>');
		el.addEventListener('change', (event) => {
			event.preventDefault();
			queueMicrotask(() => { el.selected = true; });
		});
		el.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(el);
		expect(el.selected).toBe(true);
	});

	it('keeps a radio chosen, since its change cannot be prevented', async () => {
		el = await fixture<NLDDToggleButton>('<nldd-toggle-button type="radio" text="Lijst"></nldd-toggle-button>');
		el.addEventListener('change', (event) => event.preventDefault());
		el.click();
		expect(el.selected).toBe(true);
	});
});

describe('nldd-toggle-button – interest', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('is described by the popover in its interest slot, which replaces the tooltip', async () => {
		await import('../../layout/popover/popover.js');
		el = await fixture<NLDDToggleButton>(`
			<nldd-toggle-button icon="hand-thumbs-up" accessible-label="Duim omhoog">
				<nldd-popover slot="interest">Sam de Vries</nldd-popover>
			</nldd-toggle-button>
		`);
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button') as HTMLButtonElement & { ariaDescribedByElements: Element[] | null };
		expect(button.ariaDescribedByElements).toEqual([el.querySelector('nldd-popover')]);
		expect(el.shadowRoot!.querySelector('nldd-tooltip')).toBeNull();
	});

	it('finds a popover named by interestfor', async () => {
		await import('../../layout/popover/popover.js');
		const root = await fixture<HTMLElement>(`
			<div>
				<nldd-toggle-button text="👏 2" interestfor="who"></nldd-toggle-button>
				<nldd-popover id="who" accessible-label="Reacties">Sam de Vries</nldd-popover>
			</div>
		`);
		el = root.querySelector('nldd-toggle-button')!;
		el.dispatchEvent(new FocusEvent('focusin'));
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('button') as HTMLButtonElement & { ariaDescribedByElements: Element[] | null };
		expect(button.ariaDescribedByElements).toEqual([root.querySelector('nldd-popover')]);
		cleanup(root);
	});

	it('does not toggle a radio on a click in its popover', async () => {
		await import('../../layout/popover/popover.js');
		el = await fixture<NLDDToggleButton>(`
			<nldd-toggle-button type="radio" text="Lijst">
				<nldd-popover slot="interest"><span>Uitleg</span></nldd-popover>
			</nldd-toggle-button>
		`);
		await waitForUpdate(el);
		el.querySelector('span')!.click();
		expect(el.selected).toBe(false);
	});
});

describe('nldd-toggle-button – description', () => {
	let el: NLDDToggleButton;

	afterEach(() => {
		if (el) cleanup(el);
	});

	for (const type of ['button', 'checkbox', 'radio'] as const) {
		it(`puts a description on the element with the role, for type="${type}"`, async () => {
			el = await fixture<NLDDToggleButton>(`<nldd-toggle-button type="${type}" text="Lijst"></nldd-toggle-button>`);
			const help = document.createElement('p');
			document.body.append(help);
			el.describedByParts = [help];
			await waitForUpdate(el);
			const target = type === 'radio' ? el : el.shadowRoot!.querySelector(type === 'button' ? 'button' : 'input')!;
			expect((target as Element & { ariaDescribedByElements: Element[] | null }).ariaDescribedByElements).toEqual([help]);
			help.remove();
		});
	}
});

describe('nldd-toggle-button – in a field', () => {
	let wrapper: HTMLElement;

	afterEach(() => cleanup(wrapper));

	const radius = (host: Element) => getComputedStyle(host.shadowRoot!.querySelector('.toggle-button')!).borderRadius;

	it('takes the corner a field passes on, and its own corner outside one', async () => {
		wrapper = await fixture<HTMLElement>(
			'<div><nldd-toggle-button size="sm" icon="microphone-on" text="Dicteer"></nldd-toggle-button><div style="--context-control-corner-radius: 5px"><nldd-toggle-button size="sm" icon="microphone-on" text="Dicteer"></nldd-toggle-button></div></div>'
		);
		const [own, nested] = wrapper.querySelectorAll('nldd-toggle-button');
		await waitForUpdate(nested as HTMLElement);
		expect(radius(nested)).toBe('5px');
		expect(radius(own)).not.toBe('5px');
	});
});

describe('nldd-toggle-button – inline padding', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	/** How far the text and the icon stand from the edges of the button, and from each other. */
	const layoutOf = (host: HTMLElement) => {
		const root = host.shadowRoot!;
		const box = root.querySelector('.toggle-button')!.getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(root.querySelector('.toggle-button__text')!);
		const text = range.getBoundingClientRect();
		const iconEl = host.querySelector('[slot="icon"]') ?? root.querySelector('.toggle-button__icon');
		const icon = iconEl && getComputedStyle(iconEl).display !== 'none' ? iconEl.getBoundingClientRect() : null;
		return {
			textStart: Math.round(text.left - box.left),
			textEnd: Math.round(box.right - text.right),
			iconStart: icon ? Math.round(icon.left - box.left) : null,
			iconToText: icon ? Math.round(text.left - icon.right) : null,
		};
	};

	it('gives a side that ends in text more room than the side with the icon', async () => {
		el = await fixture('<nldd-toggle-button text="Vet"></nldd-toggle-button>');
		expect(layoutOf(el)).toMatchObject({ textStart: 16, textEnd: 16 });
		el.setAttribute('icon', 'plus');
		await waitForUpdate(el);
		expect(layoutOf(el)).toMatchObject({ iconStart: 12, iconToText: 6, textEnd: 16 });
		el.setAttribute('variant', 'text');
		await waitForUpdate(el);
		expect(layoutOf(el)).toMatchObject({ textStart: 16, textEnd: 16, iconStart: null });
	});

	it('does the same for a slotted icon', async () => {
		el = await fixture('<nldd-toggle-button text="Vet" size="sm"><nldd-icon slot="icon" icon="plus"></nldd-icon></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(layoutOf(el)).toMatchObject({ iconStart: 8, iconToText: 4, textEnd: 10 });
	});
});

describe('nldd-toggle-button – stacked on lg', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('stacks a slotted icon above the text, as it does the icon attribute', async () => {
		el = await fixture('<nldd-toggle-button size="lg" text="Vet"><nldd-icon slot="icon" icon="plus"></nldd-icon></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(getComputedStyle(el.shadowRoot!.querySelector('.toggle-button')!).flexDirection).toBe('column');
	});
});

describe('nldd-toggle-button – width', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const widths = (root: HTMLElement) => [...root.querySelectorAll('nldd-toggle-button')].map((button) => [button, button.shadowRoot!.querySelector('.toggle-button')!].map((box) => Math.round(box.getBoundingClientRect().width)));

	it('fills its container with full, also without text', async () => {
		el = await fixture('<div style="width: 320px"><nldd-toggle-button width="full" text="Vet"></nldd-toggle-button><nldd-toggle-button width="full" icon="plus" accessible-label="Vet"></nldd-toggle-button><nldd-toggle-button width="full" size="lg" icon="plus" text="Vet"></nldd-toggle-button></div>');
		await waitForUpdate(el);
		expect(widths(el)).toEqual([[320, 320], [320, 320], [320, 320]]);
	});

	it('is as tall with full as without', async () => {
		el = await fixture('<div style="width: 320px"><nldd-toggle-button width="full" icon="plus" accessible-label="Vet"></nldd-toggle-button><nldd-toggle-button icon="plus" accessible-label="Vet"></nldd-toggle-button></div>');
		await waitForUpdate(el);
		const [full, own] = [...el.querySelectorAll('nldd-toggle-button')].map((button) => button.getBoundingClientRect().height);
		expect(full).toBe(own);
	});

	it('takes a CSS length, and leaves a value that is none alone', async () => {
		el = await fixture('<div style="width: 320px"><nldd-toggle-button width="200px" text="Vet"></nldd-toggle-button><nldd-toggle-button width="breed" text="Vet"></nldd-toggle-button><nldd-toggle-button text="Vet"></nldd-toggle-button></div>');
		await waitForUpdate(el);
		const [length, invalid, unset] = widths(el);
		expect(length).toEqual([200, 200]);
		expect(invalid).toEqual(unset);
		expect(unset[0]).toBeLessThan(200);
	});

	it('leaves an inline width of the app alone until it gets a width, and takes its own back after', async () => {
		el = await fixture('<nldd-toggle-button style="width: 180px" text="Vet"></nldd-toggle-button>');
		await waitForUpdate(el);
		expect(el.style.width).toBe('180px');
		el.setAttribute('width', '200px');
		await waitForUpdate(el);
		expect(el.style.width).toBe('200px');
		el.removeAttribute('width');
		await waitForUpdate(el);
		expect(el.style.width).toBe('');
	});
});
