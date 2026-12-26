import { describe, it, expect, afterEach } from 'vitest';
import '../../assets/styles/theme-base.css';
import { fixture, cleanup } from '../../test-utils.js';
import '../lists-and-tables/cells/text-cell/text-cell.js';
import '../lists-and-tables/cells/title-cell/title-cell.js';
import '../lists-and-tables/cells/description-cell/description-cell.js';
import './identity/identity.js';
import './text/text.js';

/**
 * Text that is more than plain text goes in a slot as an nldd-text with a <p>
 * in it, which brings the inline styles of nldd-text. In the slot it takes the
 * text style of the region, exactly as the attribute does: the same font, the
 * same color, and the full width of the region rather than the measure of
 * nldd-text.
 */

const LONG = 'een zin die lang genoeg is om voorbij de maat van veertig em te lopen in een brede cel, met nog wat woorden erbij om het zeker te weten';

/** Per component and region: the markup with the attribute, the markup with an nldd-text in the slot, and where the attribute's text is drawn. */
const REGIONS: { name: string; attribute: string; slotted: string; drawn: string }[] = [
	...(['overline', 'text', 'supporting-text'] as const).flatMap((region) => [
		{
			name: `nldd-text-cell ${region}`,
			attribute: `<nldd-text-cell ${region}="Tekst ${LONG}"></nldd-text-cell>`,
			slotted: `<nldd-text-cell><nldd-text${region === 'text' ? '' : ` slot="${region}"`}><p>Tekst ${LONG}</p></nldd-text></nldd-text-cell>`,
			drawn: `.text-cell__${region}`,
		},
		{
			name: `nldd-text-cell size="sm" color="accent" ${region}`,
			attribute: `<nldd-text-cell size="sm" color="accent" ${region}="Tekst"></nldd-text-cell>`,
			slotted: `<nldd-text-cell size="sm" color="accent"><nldd-text${region === 'text' ? '' : ` slot="${region}"`}><p>Tekst</p></nldd-text></nldd-text-cell>`,
			drawn: `.text-cell__${region}`,
		},
	]),
	...(['overline', 'supporting-text'] as const).map((region) => ({
		name: `nldd-title-cell ${region}`,
		attribute: `<nldd-title-cell text="Aanvraag A-1042" ${region}="Tekst ${LONG}"></nldd-title-cell>`,
		slotted: `<nldd-title-cell text="Aanvraag A-1042"><nldd-text slot="${region}"><p>Tekst ${LONG}</p></nldd-text></nldd-title-cell>`,
		drawn: `.title-cell__${region}`,
	})),
	...(['text', 'supporting-text'] as const).map((region) => ({
		name: `nldd-identity ${region}`,
		attribute: `<nldd-identity ${region}="Tekst ${LONG}"></nldd-identity>`,
		slotted: `<nldd-identity><nldd-text slot="${region}"><p>Tekst ${LONG}</p></nldd-text></nldd-identity>`,
		drawn: `.identity__${region}`,
	})),
];

const look = (el: Element) => {
	const s = getComputedStyle(el);
	return { font: `${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${s.fontFamily}`, color: s.color };
};

describe('an nldd-text in a slot', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	for (const region of REGIONS) {
		it(`takes the text style of ${region.name}, and its full width`, async () => {
			el = await fixture<HTMLElement>(`<div style="width: 1200px">${region.attribute}${region.slotted}</div>`);
			await new Promise((resolve) => requestAnimationFrame(resolve));
			const [withAttribute, withSlot] = el.children;
			const drawn = withAttribute.shadowRoot!.querySelector(region.drawn)!;
			const p = withSlot.querySelector('nldd-text p')!;
			expect(look(p)).toEqual(look(drawn));
			const region_ = withSlot.shadowRoot!.querySelector(region.drawn)!;
			expect(Math.round(withSlot.querySelector('nldd-text')!.getBoundingClientRect().width)).toBe(Math.round(region_.getBoundingClientRect().width));
		});
	}

	it('stays hidden with hidden', async () => {
		el = await fixture<HTMLElement>('<div><nldd-text-cell><nldd-text hidden><p>Verborgen</p></nldd-text></nldd-text-cell><nldd-identity><nldd-text slot="text" hidden><p>Verborgen</p></nldd-text></nldd-identity><nldd-title-cell text="A-1042"><nldd-text slot="supporting-text" hidden><p>Verborgen</p></nldd-text></nldd-title-cell></div>');
		await new Promise((resolve) => requestAnimationFrame(resolve));
		for (const text of el.querySelectorAll('nldd-text')) expect(getComputedStyle(text).display).toBe('none');
	});
});
