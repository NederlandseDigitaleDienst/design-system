import { describe, it, expect, afterEach } from 'vitest';
import type { LitElement } from 'lit';
import '../components/inputs/text-field/text-field.js';
import '../components/inputs/number-field/number-field.js';
import '../components/inputs/checkbox/checkbox.js';
import '../components/inputs/dropdown/dropdown.js';
import '../components/inputs/multi-line-text-field/multi-line-text-field.js';
import '../components/inputs/rich-text-editor/rich-text-editor.js';
import '../components/actions/button/button.js';

const added: Element[] = [];

/** Puts an element in the page and focuses it before it has rendered. */
function addAndFocus(markup: string): LitElement {
	const wrapper = document.createElement('div');
	wrapper.innerHTML = markup;
	document.body.append(wrapper);
	added.push(wrapper);
	const el = wrapper.firstElementChild as LitElement;
	el.focus();
	return el;
}

describe('deferFocus', () => {
	afterEach(() => {
		for (const el of added.splice(0)) el.remove();
	});

	it.each([
		'<nldd-text-field accessible-label="Link"></nldd-text-field>',
		'<nldd-number-field accessible-label="Aantal"></nldd-number-field>',
		'<nldd-multi-line-text-field accessible-label="Tekst"></nldd-multi-line-text-field>',
		'<nldd-checkbox accessible-label="Akkoord"></nldd-checkbox>',
		'<nldd-dropdown accessible-label="Keuze"><select><option>Een</option></select></nldd-dropdown>',
		'<nldd-button text="Opslaan"></nldd-button>',
	])('takes a focus() from before the first render: %s', async (markup) => {
		const el = addAndFocus(markup);
		expect(el.hasUpdated).toBe(false);
		await el.updateComplete;
		// The dropdown hands focus to its slotted <select>, the others to their
		// own shadow root.
		const inside = el.shadowRoot!.activeElement ?? el.querySelector(':focus');
		expect(inside).not.toBeNull();
	});

	it('puts the caret after a value that was set just before focusAtEnd()', async () => {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = '<nldd-rich-text-editor accessible-label="Bericht"></nldd-rich-text-editor>';
		document.body.append(wrapper);
		added.push(wrapper);
		const el = wrapper.firstElementChild as LitElement & { value: string; focusAtEnd(): void; view: { hasFocus: boolean; state: { selection: { main: { head: number } } } } };
		await el.updateComplete;
		el.value = 'Tekst';
		el.focusAtEnd();
		expect(el.view.hasFocus).toBe(true);
		await el.updateComplete;
		expect(el.view.state.selection.main.head).toBe(5);
	});

	it.each(['nldd-multi-line-text-field', 'nldd-rich-text-editor'])('takes a focusAtEnd() from before the first render: %s', async (tag) => {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = `<${tag} accessible-label="Tekst" value="Hallo"></${tag}>`;
		document.body.append(wrapper);
		added.push(wrapper);
		const el = wrapper.firstElementChild as LitElement & { focusAtEnd(): void; view?: { state: { selection: { main: { head: number } } } } };
		el.focusAtEnd();
		expect(el.hasUpdated).toBe(false);
		await el.updateComplete;
		expect(document.activeElement).toBe(el);
		expect(el.view?.state.selection.main.head ?? el.shadowRoot!.querySelector('textarea')!.selectionStart).toBe(5);
	});

	it('lets a later focus elsewhere win', async () => {
		const el = addAndFocus('<nldd-text-field accessible-label="Link"></nldd-text-field>');
		const other = document.createElement('button');
		document.body.append(other);
		added.push(other);
		other.focus();
		await el.updateComplete;
		expect(document.activeElement).toBe(other);
	});

	it('focuses straight away once rendered', async () => {
		const el = addAndFocus('<nldd-text-field accessible-label="Link"></nldd-text-field>');
		await el.updateComplete;
		el.blur();
		(document.activeElement as HTMLElement | null)?.blur();
		el.focus();
		expect(el.shadowRoot!.activeElement).not.toBeNull();
	});
});
