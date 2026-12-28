import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import { internalsOf } from '../../../utilities/element-state.js';
import './form-field-row.js';
import '../form-field/form-field.js';
import '../form/form.js';
import '../validation-list/validation-list.js';
import '../../inputs/dropdown/dropdown.js';
import '../../inputs/text-field/text-field.js';
import '../../content/text/text.js';

type Row = HTMLElement & { label: string; formLabelAlignment?: string };
type List = HTMLElement & { judging: boolean; control: Element | null; describes: Element | null | undefined; judgedBy: readonly Element[]; updateComplete: Promise<boolean> };

/**
 * The elements that describe a control or the row, in order: a control of this
 * system passes them on to what it renders, the row points at them itself.
 */
function describedBy(el: Element): readonly Element[] {
	const parts = (el as Element & { describedByParts?: readonly (Element | string)[] }).describedByParts;
	if (parts) return parts.filter((part): part is Element => typeof part !== 'string');
	return (el as Element & { ariaDescribedByElements?: readonly Element[] | null }).ariaDescribedByElements ?? [];
}

/** The role and name the row gives itself, through its internals. */
function groupOf(el: HTMLElement): { role: string | null; name: string | null } {
	const { role, ariaLabel } = internalsOf(el);
	return { role, name: ariaLabel };
}

const FIELDS = `
	<nldd-form-field label="Postcode">
		<nldd-text-field id="postcode" name="postcode" width="128px"></nldd-text-field>
	</nldd-form-field>
	<nldd-form-field label="Huisnummer">
		<nldd-text-field id="huisnummer" name="huisnummer" width="112px"></nldd-text-field>
	</nldd-form-field>
`;

describe('nldd-form-field-row', () => {
	let el: Row;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const mount = async (inner: string, attrs = '') => {
		el = await fixture<Row>(`<nldd-form-field-row ${attrs}>${inner}</nldd-form-field-row>`);
		for (const child of el.querySelectorAll('nldd-form-field, nldd-validation-list, nldd-text-field')) await waitForUpdate(child as HTMLElement);
		await waitForUpdate(el);
		return el;
	};

	const slotted = (name: string) =>
		el.shadowRoot!.querySelector<HTMLSlotElement>(`slot[name="${name}"]`)!.assignedElements();

	it('renders without errors', async () => {
		await mount(FIELDS);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('puts the fields side by side, and the messages and help text under them', async () => {
		await mount(`${FIELDS}
			<nldd-validation-list for="huisnummer">
				<nldd-validation-item id="huisnummer-required" required>Vul een huisnummer in</nldd-validation-item>
			</nldd-validation-list>
			<nldd-text slot="help-text" for="postcode"><p>Vier cijfers en twee letters</p></nldd-text>
			<nldd-text slot="help-text"><p>Het adres van de woning</p></nldd-text>
		`);
		const [list] = el.querySelectorAll('nldd-validation-list');
		const [forPostcode, general] = el.querySelectorAll('[slot="help-text"]');
		expect(slotted('fields')).toEqual([...el.querySelectorAll('nldd-form-field')]);
		expect(slotted('messages')).toEqual([list, forPostcode]);
		expect(slotted('help-text')).toEqual([general]);
	});

	it('places a message added later, wherever it stands in the markup', async () => {
		await mount(FIELDS);
		const list = document.createElement('nldd-validation-list');
		el.prepend(list);
		await waitForUpdate(el);
		expect(slotted('messages')).toEqual([list]);
		expect(slotted('fields')).toHaveLength(2);
	});

	it('makes each field as wide as its label and box, not as wide as the row', async () => {
		const unload = loadTokens();
		try {
			await mount(FIELDS);
			el.style.width = '600px';
			const [postcode, huisnummer] = el.querySelectorAll('nldd-form-field');
			expect(postcode.getBoundingClientRect().width).toBeLessThan(300);
			expect(postcode.getBoundingClientRect().width).toBeGreaterThan(80);
			expect(huisnummer.getBoundingClientRect().top).toBe(postcode.getBoundingClientRect().top);
		} finally {
			unload();
		}
	});

	it('takes no role and no name without a label', async () => {
		await mount(FIELDS);
		expect(groupOf(el)).toEqual({ role: null, name: null });
	});

	it('is a group named by its label when it has one', async () => {
		await mount(FIELDS, 'label="Adres" optional');
		expect(groupOf(el)).toEqual({ role: 'group', name: 'Adres, optioneel' });
		expect(el.shadowRoot!.querySelector('label')).toBeNull();
	});

	it('lets every field name its own control', async () => {
		await mount(FIELDS, 'label="Adres"');
		expect(el.querySelector('#postcode')!.getAttribute('accessible-label')).toBe('Postcode');
		expect(el.querySelector('#huisnummer')!.getAttribute('accessible-label')).toBe('Huisnummer');
	});

	it('has a list with `for` judge and describe the control it names, and no other', async () => {
		await mount(`${FIELDS}
			<nldd-validation-list for="huisnummer">
				<nldd-validation-item id="huisnummer-required" required>Vul een huisnummer in</nldd-validation-item>
			</nldd-validation-list>
		`);
		const list = el.querySelector('nldd-validation-list') as List;
		const postcode = el.querySelector('#postcode')!;
		const huisnummer = el.querySelector('#huisnummer')!;
		postcode.setAttribute('invalid', '');
		await list.updateComplete;
		expect(list.judging).toBe(false);
		huisnummer.setAttribute('invalid', '');
		await list.updateComplete;
		await waitForUpdate(el);
		expect(list.judging).toBe(true);
		expect(describedBy(huisnummer)).toEqual([el.querySelector('#huisnummer-required')]);
		expect(describedBy(postcode)).toEqual([]);
	});

	it('has a list without `for` judge by every control, and describe the first field without a label', async () => {
		await mount(`${FIELDS}
			<nldd-validation-list>
				<nldd-validation-item id="adres-unknown">We kennen dit adres niet</nldd-validation-item>
			</nldd-validation-list>
		`);
		const list = el.querySelector('nldd-validation-list') as List;
		const postcode = el.querySelector('#postcode')!;
		const huisnummer = el.querySelector('#huisnummer')!;
		expect(list.judgedBy).toEqual([postcode, huisnummer]);
		expect(list.describes).toBe(postcode);
		huisnummer.setAttribute('unmet', 'adres-unknown');
		huisnummer.setAttribute('invalid', '');
		await list.updateComplete;
		await waitForUpdate(el);
		expect(list.judging).toBe(true);
		expect(describedBy(postcode)).toEqual([el.querySelector('#adres-unknown')]);
	});

	it('has a list without `for` describe the group once the row has a label', async () => {
		await mount(`${FIELDS}
			<nldd-validation-list>
				<nldd-validation-item id="adres-unknown">We kennen dit adres niet</nldd-validation-item>
			</nldd-validation-list>
		`, 'label="Adres"');
		const list = el.querySelector('nldd-validation-list') as List;
		expect(list.describes).toBe(el);
	});

	it('says help text with `for` to that control alone, and takes it back when it goes', async () => {
		await mount(`${FIELDS}
			<nldd-text slot="help-text" for="postcode"><p>Vier cijfers en twee letters</p></nldd-text>
		`);
		const help = el.querySelector('[slot="help-text"]')!;
		const postcode = el.querySelector('#postcode')!;
		expect(describedBy(postcode)).toEqual([help]);
		expect(describedBy(el.querySelector('#huisnummer')!)).toEqual([]);
		help.remove();
		await waitForUpdate(el);
		expect(describedBy(postcode)).toEqual([]);
	});

	it('says help text without `for` to the first field without a label, and to the group with one', async () => {
		await mount(`${FIELDS}<nldd-text slot="help-text"><p>Het adres van de woning</p></nldd-text>`);
		const help = el.querySelector('[slot="help-text"]')!;
		expect(describedBy(el.querySelector('#postcode')!)).toEqual([help]);
		el.label = 'Adres';
		await waitForUpdate(el);
		expect(describedBy(el.querySelector('#postcode')!)).toEqual([]);
		expect(describedBy(el)).toEqual([help]);
	});

	describe('with an nldd-dropdown', () => {
		let unloadTokens: () => void;
		let wrapper: HTMLElement | undefined;

		beforeEach(() => { unloadTokens = loadTokens(); });
		afterEach(() => {
			if (wrapper) cleanup(wrapper);
			wrapper = undefined;
			unloadTokens();
		});

		const widthOf = async (options: string[], attributes = '', rowWidth = 600): Promise<number> => {
			if (wrapper) cleanup(wrapper);
			wrapper = await fixture<HTMLElement>(`
				<div style="width: ${rowWidth}px">
					<nldd-form-field-row>
						<nldd-form-field label="Duur">
							<nldd-dropdown ${attributes}><select>${options.map((option) => `<option>${option}</option>`).join('')}</select></nldd-dropdown>
						</nldd-form-field>
					</nldd-form-field-row>
				</div>
			`);
			const dropdown = wrapper.querySelector<HTMLElement>('nldd-dropdown')!;
			await waitForUpdate(dropdown);
			return dropdown.getBoundingClientRect().width;
		};

		/** The width of a text in the font of the select. */
		const textWidth = (text: string): number => {
			const context = document.createElement('canvas').getContext('2d')!;
			context.font = getComputedStyle(wrapper!.querySelector('select')!).font;
			return context.measureText(text).width;
		};

		it('is as wide as its longest option, whichever is chosen', async () => {
			const short = await widthOf(['1 uur']);
			const long = await widthOf(['1 uur', '30 minuten']);
			expect(long).toBeGreaterThan(short);
			expect(long).toBeGreaterThan(textWidth('30 minuten'));
		});

		it('leaves room for the validation icon', async () => {
			expect(await widthOf(['30 minuten'], 'invalid')).toBeGreaterThan(await widthOf(['30 minuten']));
		});

		it('gets no wider than the row, with a long option or a width of its own', async () => {
			const option = 'Gemeentelijke belastingen en heffingen voor bedrijven';
			expect(await widthOf([option], '', 200)).toBe(200);
			expect(await widthOf(['1 uur'], 'width="400px"', 200)).toBe(200);
		});

		it('takes its width attribute', async () => {
			expect(await widthOf(['30 minuten'], 'width="240px"')).toBe(240);
		});
	});

	it('takes the label alignment of a form, and keeps the labels of its fields on top', async () => {
		const form = await fixture<HTMLElement>(`<nldd-form label-alignment="left"><nldd-form-field-row>${FIELDS}</nldd-form-field-row></nldd-form>`);
		try {
			const row = form.querySelector('nldd-form-field-row') as Row;
			await waitForUpdate(row);
			expect(row.formLabelAlignment).toBe('left');
			for (const field of form.querySelectorAll('nldd-form-field')) {
				expect((field as HTMLElement & { formLabelAlignment?: string }).formLabelAlignment).toBeUndefined();
			}
		} finally {
			cleanup(form);
		}
	});
});
