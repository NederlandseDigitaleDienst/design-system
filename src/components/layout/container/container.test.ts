import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate, installUniversalReset } from '../../../test-utils.js';
import './container.js';
import '../page/page.js';

describe('nldd-container', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-container></nldd-container>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('does not reflect a layout attribute by default (stack is the implicit default)', async () => {
		el = await fixture('<nldd-container></nldd-container>');
		await waitForUpdate(el);
		// No default attribute pollution; stack comes from the .container__inner default style.
		expect(el.hasAttribute('layout')).toBe(false);
		// :host is only the external contract; padding sits on .container, layout on .container__inner.
		expect(getComputedStyle(el).display).toBe('block');
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).display).toBe('flex');
		expect(getComputedStyle(inner).flexDirection).toBe('column');
	});

	it('layout=row sets flex-direction: row on the inner', async () => {
		el = await fixture('<nldd-container layout="row"></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).flexDirection).toBe('row');
		expect(getComputedStyle(inner).flexWrap).toBe('nowrap');
	});

	it('layout=wrap sets row-reverse-style + flex-wrap on the inner', async () => {
		el = await fixture('<nldd-container layout="wrap"></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).flexDirection).toBe('row');
		expect(getComputedStyle(inner).flexWrap).toBe('wrap');
	});

	it('layout=grid switches the inner to display: grid', async () => {
		el = await fixture('<nldd-container layout="grid"></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).display).toBe('grid');
	});

	it('layout=columns keeps the inner as block (multicol)', async () => {
		el = await fixture('<nldd-container layout="columns"></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).display).toBe('block');
		expect(el.getAttribute('layout')).toBe('columns');
	});

	it('layout=lanes uses native grid lanes where supported, multicol fallback otherwise', async () => {
		el = await fixture('<nldd-container layout="lanes"><div>a</div></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		// native CSS grid lanes where supported, CSS multicol (block) fallback otherwise.
		expect(['block', 'grid-lanes']).toContain(getComputedStyle(inner).display);
		expect(el.getAttribute('layout')).toBe('lanes');
		// slotted children avoid breaking across columns (both branches).
		const child = el.querySelector('div') as HTMLElement;
		expect(getComputedStyle(child).breakInside).toBe('avoid');
	});

	it('column-count="4" sets the --_container-column-count var on the inner', async () => {
		el = await fixture('<nldd-container layout="grid" column-count="4"></nldd-container>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('.container__inner') as HTMLElement;
		expect(getComputedStyle(inner).getPropertyValue('--_container-column-count').trim()).toBe('4');
		expect(getComputedStyle(inner).getPropertyValue('--_container-track-min').trim()).toBe('0');
	});

	it('reflects column-count + per-viewport variants as integer attributes', async () => {
		el = await fixture('<nldd-container column-count="4" sm-column-count="1" md-column-count="2" lg-column-count="4"></nldd-container>');
		await waitForUpdate(el);
		expect(el.getAttribute('column-count')).toBe('4');
		expect(el.getAttribute('sm-column-count')).toBe('1');
		expect(el.getAttribute('md-column-count')).toBe('2');
		expect(el.getAttribute('lg-column-count')).toBe('4');
	});

	it('writes --_container-padding-* longhands from padding attr', async () => {
		el = await fixture('<nldd-container padding="16"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-padding-top')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_container-padding-right')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_container-padding-bottom')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_container-padding-left')).toBe('var(--primitives-space-16)');
	});

	it('per-side padding overrides axis and all', async () => {
		el = await fixture('<nldd-container padding="16" padding-block="8" padding-top="32"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-padding-top')).toBe('var(--primitives-space-32)');
		expect(el.style.getPropertyValue('--_container-padding-bottom')).toBe('var(--primitives-space-8)');
		expect(el.style.getPropertyValue('--_container-padding-right')).toBe('var(--primitives-space-16)');
		expect(el.style.getPropertyValue('--_container-padding-left')).toBe('var(--primitives-space-16)');
	});

	it('writes scoped --_container-sm-padding-* from sm-padding attr', async () => {
		el = await fixture('<nldd-container sm-padding="8"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-sm-padding-top')).toBe('var(--primitives-space-8)');
		expect(el.style.getPropertyValue('--_container-sm-padding-left')).toBe('var(--primitives-space-8)');
	});

	// The three breakpoint vars are what the styles read; a plain gap fills each
	// one the consumer left open.
	it('writes the plain gap into every breakpoint var', async () => {
		el = await fixture('<nldd-container gap="12"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-sm-gap')).toBe('var(--primitives-space-12)');
		expect(el.style.getPropertyValue('--_container-md-gap')).toBe('var(--primitives-space-12)');
		expect(el.style.getPropertyValue('--_container-lg-gap')).toBe('var(--primitives-space-12)');
	});

	it('keeps a breakpoint gap set beside a plain one', async () => {
		el = await fixture('<nldd-container gap="12" md-gap="32"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-sm-gap')).toBe('var(--primitives-space-12)');
		expect(el.style.getPropertyValue('--_container-md-gap')).toBe('var(--primitives-space-32)');
	});

	it('writes responsive --_container-sm-gap', async () => {
		el = await fixture('<nldd-container sm-gap="4"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-sm-gap')).toBe('var(--primitives-space-4)');
	});

	it('maps horizontal-alignment to justify-content for layout=row', async () => {
		el = await fixture('<nldd-container layout="row" horizontal-alignment="center"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-justify-content')).toBe('center');
		expect(el.style.getPropertyValue('--_container-align-items')).toBe('');
	});

	it('maps horizontal-alignment to align-items for layout=stack (default)', async () => {
		el = await fixture('<nldd-container horizontal-alignment="right"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-align-items')).toBe('flex-end');
		expect(el.style.getPropertyValue('--_container-justify-content')).toBe('');
	});

	it('maps vertical-alignment to align-items for layout=row', async () => {
		el = await fixture('<nldd-container layout="row" vertical-alignment="bottom"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-align-items')).toBe('flex-end');
	});

	it('treats layout=wrap like layout=row for alignment-axis mapping', async () => {
		el = await fixture('<nldd-container layout="wrap" horizontal-alignment="center"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-justify-content')).toBe('center');
	});

	it('maps grid vertical-alignment to align-items (per-cell), not justify-content', async () => {
		el = await fixture('<nldd-container layout="grid" vertical-alignment="center"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-align-items')).toBe('center');
		expect(el.style.getPropertyValue('--_container-justify-content')).toBe('');
	});

	it('maps grid horizontal-alignment to both justify-items and justify-content', async () => {
		el = await fixture('<nldd-container layout="grid" horizontal-alignment="center"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-justify-items')).toBe('center');
		expect(el.style.getPropertyValue('--_container-justify-content')).toBe('center');
	});

	it('bridges order attr on a slotted child to --_container-slot-order inline custom prop', async () => {
		el = await fixture('<nldd-container layout="row"><div order="3"></div></nldd-container>');
		await waitForUpdate(el);
		const child = el.querySelector('div') as HTMLElement;
		expect(child.style.getPropertyValue('--_container-slot-order')).toBe('3');
	});

	it('bridges sm-order / md-order / lg-order independently', async () => {
		el = await fixture('<nldd-container layout="row"><div order="1" sm-order="5" md-order="2" lg-order="9"></div></nldd-container>');
		await waitForUpdate(el);
		const child = el.querySelector('div') as HTMLElement;
		expect(child.style.getPropertyValue('--_container-slot-order')).toBe('1');
		expect(child.style.getPropertyValue('--_container-slot-sm-order')).toBe('5');
		expect(child.style.getPropertyValue('--_container-slot-md-order')).toBe('2');
		expect(child.style.getPropertyValue('--_container-slot-lg-order')).toBe('9');
	});

	it('accepts negative order values', async () => {
		el = await fixture('<nldd-container layout="row"><div order="-1"></div></nldd-container>');
		await waitForUpdate(el);
		const child = el.querySelector('div') as HTMLElement;
		expect(child.style.getPropertyValue('--_container-slot-order')).toBe('-1');
	});

	it('puts a width length in a custom property and leaves the keywords to CSS', async () => {
		el = await fixture('<nldd-container width="480px" min-width="280px" max-width="640px"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-width')).toBe('480px');
		expect(el.style.getPropertyValue('--_container-min-width')).toBe('280px');
		expect(el.style.getPropertyValue('--_container-max-width')).toBe('640px');

		el.setAttribute('width', 'fit-content');
		await waitForUpdate(el);
		// A keyword is a selector, not a value: nothing lands inline.
		expect(el.style.getPropertyValue('--_container-width')).toBe('');
		expect(el.getAttribute('width')).toBe('fit-content');
	});

	it('writes no empty size attributes, so :host([min-height]) only holds when it is set', async () => {
		el = await fixture('<nldd-container></nldd-container>');
		await waitForUpdate(el);
		expect(el.hasAttribute('min-width')).toBe(false);
		expect(el.hasAttribute('max-width')).toBe(false);
		expect(el.hasAttribute('min-height')).toBe(false);
		const box = el.shadowRoot!.querySelector('.container')!;
		expect(getComputedStyle(box).display).not.toBe('flex');
	});

	it('hides itself on touch or on a pointer device, following the shortcut query', async () => {
		const touchOnly = matchMedia('(any-hover: none)').matches;
		el = await fixture('<nldd-container hide-on="touch"></nldd-container>');
		expect(getComputedStyle(el).display).toBe(touchOnly ? 'none' : 'block');
		el.setAttribute('hide-on', 'pointer');
		await waitForUpdate(el);
		expect(getComputedStyle(el).display).toBe(touchOnly ? 'block' : 'none');
		el.removeAttribute('hide-on');
		await waitForUpdate(el);
		expect(getComputedStyle(el).display).toBe('block');
	});

	it('has a hiding rule for each hide-on value, under its own query', async () => {
		el = await fixture('<nldd-container></nldd-container>');
		const rules = el.shadowRoot!.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules]);
		const hidingSelector = (query: string): string | undefined => {
			const media = rules.find((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText === query);
			const inner = media && [...media.cssRules].find((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.style.display === 'none');
			return inner?.selectorText;
		};
		expect(hidingSelector('(any-hover: none)')).toBe(':host([hide-on="touch"])');
		expect(hidingSelector('(any-hover: hover)')).toBe(':host([hide-on="pointer"])');
	});

	it('puts min-height in a custom property and removes it when cleared', async () => {
		el = await fixture('<nldd-container min-height="240px"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-min-height')).toBe('240px');
		el.removeAttribute('min-height');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-min-height')).toBe('');
	});

	it('centers its children within min-height with vertical-alignment', async () => {
		el = await fixture('<nldd-container min-height="240px" vertical-alignment="center"><div style="height: 40px"></div></nldd-container>');
		await waitForUpdate(el);
		const host = el.getBoundingClientRect();
		const child = el.querySelector('div')!.getBoundingClientRect();
		expect(host.height).toBe(240);
		expect(child.top - host.top).toBe(100);
	});

	it('takes the height its page has left with grow, and only then', async () => {
		const child = '<div style="height: 40px"></div>';
		for (const [attributes, height, top] of [['', 40, 0], ['vertical-alignment="bottom"', 40, 0], ['grow', 260, 0], ['grow vertical-alignment="bottom"', 260, 220]] as const) {
			el = await fixture(`<nldd-page style="height: 300px"><nldd-container ${attributes}>${child}</nldd-container><div slot="footer" style="height: 40px"></div></nldd-page>`);
			await waitForUpdate(el);
			const container = el.querySelector('nldd-container')!;
			await waitForUpdate(container);
			const box = container.getBoundingClientRect();
			expect([box.height, container.querySelector('div')!.getBoundingClientRect().top - box.top], attributes).toEqual([height, top]);
			cleanup(el);
		}
	});

	it('stays hidden with grow', async () => {
		el = await fixture('<nldd-container grow hidden></nldd-container>');
		await waitForUpdate(el);
		expect(getComputedStyle(el).display).toBe('none');
	});

	it('clears a width that is not a length, so the default rule applies again', async () => {
		el = await fixture('<nldd-container width="480px"></nldd-container>');
		await waitForUpdate(el);
		el.setAttribute('width', 'nogal breed');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-width')).toBe('');
		expect(el.hasAttribute('width')).toBe(false);
	});

	it('removes the inline custom prop when a width attribute is cleared', async () => {
		el = await fixture('<nldd-container max-width="640px"></nldd-container>');
		await waitForUpdate(el);
		el.removeAttribute('max-width');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-max-width')).toBe('');
	});

	it('removes the inline custom prop when the order attribute is cleared', async () => {
		el = await fixture('<nldd-container layout="row"><div order="3"></div></nldd-container>');
		await waitForUpdate(el);
		const child = el.querySelector('div') as HTMLElement;
		child.removeAttribute('order');
		await new Promise(r => requestAnimationFrame(() => r(null)));
		expect(child.style.getPropertyValue('--_container-slot-order')).toBe('');
	});

	it('accepts 0 as padding value', async () => {
		el = await fixture('<nldd-container padding="0"></nldd-container>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_container-padding-top')).toBe('0');
	});
});

describe('nldd-container – width="fit-content"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('takes the width of its content in a row', async () => {
		el = await fixture(`
			<nldd-container layout="row">
				<nldd-container
					layout="row"
					width="fit-content"
				>
					<div style="width: 48px; height: 48px;"></div>
					<div style="width: 48px; height: 48px;"></div>
				</nldd-container>
			</nldd-container>
		`);
		await waitForUpdate(el);
		const inner = el.querySelector('nldd-container') as HTMLElement;
		expect(inner.getBoundingClientRect().width).toBe(96);
	});

	it('gives a full container inside it the width of its content, not 0', async () => {
		el = await fixture(`
			<nldd-container layout="row">
				<nldd-container width="fit-content">
					<nldd-container>
						<nldd-container>
							<div style="width: 120px; height: 24px;"></div>
						</nldd-container>
					</nldd-container>
				</nldd-container>
			</nldd-container>
		`);
		await waitForUpdate(el);
		const [, middle, inner] = el.querySelectorAll<HTMLElement>('nldd-container');
		await waitForUpdate(inner);
		expect(middle.getBoundingClientRect().width).toBe(120);
		expect(inner.getBoundingClientRect().width).toBe(120);
	});

	it('measures itself again once the parent fills its own parent', async () => {
		el = await fixture(`
			<div style="width: 400px;">
				<nldd-container width="fit-content">
					<nldd-container>
						<div style="width: 120px; height: 24px;"></div>
					</nldd-container>
				</nldd-container>
			</div>
		`);
		const outer = el.querySelector('nldd-container') as HTMLElement & { width: string };
		const inner = outer.querySelector('nldd-container') as HTMLElement;
		await waitForUpdate(inner);
		const query = () => getComputedStyle(inner.shadowRoot!.querySelector('.container')!).containerType;
		expect(query()).toBe('normal');
		outer.width = 'full';
		await waitForUpdate(outer);
		await waitForUpdate(inner);
		expect(query()).toBe('inline-size');
		expect(inner.getBoundingClientRect().width).toBe(400);
	});
});

describe('nldd-container onder een universele reset', () => {
	let el: HTMLElement;
	let removeReset: () => void;

	afterEach(() => {
		removeReset();
		if (el) cleanup(el);
	});

	it('behoudt de padding rond slotted content', async () => {
		removeReset = installUniversalReset();
		el = await fixture(`
			<div style="--primitives-space-16: 16px;">
				<nldd-container padding="16">
					<p>Inhoud</p>
				</nldd-container>
			</div>
		`);
		const container = el.querySelector('nldd-container') as HTMLElement;
		await waitForUpdate(container);
		const content = container.querySelector('p')!;
		const offset = content.getBoundingClientRect().left - container.getBoundingClientRect().left;
		expect(offset).toBe(16);
	});
});

describe('nldd-container list', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const roles = (container: Element) => [...container.children].map((child) => child.getAttribute('role'));

	it('makes the container a list and each child an item', async () => {
		el = await fixture('<nldd-container list layout="wrap"><nldd-tag text="Dakisolatie"></nldd-tag><nldd-tag text="Warmtepomp"></nldd-tag></nldd-container>');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('list');
		expect(roles(el)).toEqual(['listitem', 'listitem']);
	});

	it('gives a child added later the item role too, and leaves a role of its own', async () => {
		el = await fixture('<nldd-container list><div role="separator"></div></nldd-container>');
		el.append(document.createElement('div'));
		await waitForUpdate(el);
		expect(roles(el)).toEqual(['separator', 'listitem']);
	});

	it('takes the roles back when list goes off', async () => {
		el = await fixture('<nldd-container list><div></div><div role="separator"></div></nldd-container>');
		await waitForUpdate(el);
		el.removeAttribute('list');
		await waitForUpdate(el);
		expect(el.hasAttribute('role')).toBe(false);
		expect(roles(el)).toEqual([null, 'separator']);
	});

	it('leaves a list role from the markup alone', async () => {
		el = await fixture('<nldd-container role="list"><div role="listitem"></div></nldd-container>');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('list');
		el.setAttribute('list', '');
		await waitForUpdate(el);
		el.removeAttribute('list');
		await waitForUpdate(el);
		expect(el.getAttribute('role')).toBe('list');
		expect(roles(el)).toEqual(['listitem']);
	});

	it('adds no roles without list', async () => {
		el = await fixture('<nldd-container><div></div></nldd-container>');
		await waitForUpdate(el);
		expect(el.hasAttribute('role')).toBe(false);
		expect(roles(el)).toEqual([null]);
	});
});
