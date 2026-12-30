import { describe, it, expect } from 'vitest';
import dropdownCss from '../components/inputs/dropdown/dropdown.css?raw';
import { focusIsOnOption, focusOptionUnderPointer, keepKeyInList, optionTexts, selectList } from './select-list.js';

/** Every declaration of the rules inside `@supports`, by selector and media query. */
function listRules(cssText: string, select: string): Record<string, string> {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(cssText);
	const found: Record<string, string> = {};
	const walk = (rules: CSSRuleList, path: string): void => {
		for (const rule of rules) {
			if (rule instanceof CSSStyleRule) {
				if (path) found[`${path}${rule.selectorText.replaceAll(select, 'select')}`] = rule.style.cssText;
			} else if (rule instanceof CSSSupportsRule) {
				walk(rule.cssRules, '@supports ');
			} else if (rule instanceof CSSMediaRule) {
				walk(rule.cssRules, `${path}${rule.conditionText} `);
			}
		}
	};
	walk(sheet.cssRules, '');
	return found;
}

describe('select-list', () => {
	it('gives the list in a shadow root the look dropdown.css gives a slotted select', () => {
		const locals = Object.fromEntries([...dropdownCss.matchAll(/(--_dropdown-[\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]));
		const resolved = dropdownCss.replace(/var\((--_dropdown-[\w-]+)\)/g, (_, name: string) => locals[name]);
		const slotted = listRules(resolved, 'nldd-dropdown > select');
		const own = listRules(selectList('.x').cssText, '.x');
		// The select itself is styled in dropdown.styles.ts, the rest is what only an app has.
		for (const key of Object.keys(slotted)) if (/optgroup|:disabled/.test(key)) delete slotted[key];
		for (const key of Object.keys(own)) if (key.endsWith(' select')) delete own[key];
		expect(Object.keys(own).length).toBeGreaterThan(5);
		expect(own).toEqual(slotted);
	});

	it('lists the text of every option, also of one in a group', () => {
		const select = document.createElement('select');
		select.innerHTML = '<option>Een</option><optgroup label="Groep"><option label="Twee">2</option></optgroup>';
		expect(optionTexts(select)).toBe('Een\nTwee');
		expect(optionTexts(null)).toBe('');
	});

	it('moves focus to the option under the pointer, not to a disabled one', () => {
		const focused: string[] = [];
		const select = document.createElement('select');
		select.innerHTML = '<option>Een</option><option disabled>Twee</option>';
		select.addEventListener('pointermove', focusOptionUnderPointer);
		for (const option of select.options) {
			option.focus = () => focused.push(option.text);
			option.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, movementY: 2 }));
		}
		expect(focused).toEqual(['Een']);
		// The list scrolled under a pointer that lies still.
		select.options[0].dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
		expect(focused).toEqual(['Een']);
	});

	it('keeps a key pressed on an option from what is around the select, not one on the select', () => {
		const around = document.createElement('div');
		around.innerHTML = '<select><option>Een</option></select>';
		const select = around.querySelector('select')!;
		select.addEventListener('keydown', keepKeyInList);
		const targets: EventTarget[] = [];
		around.addEventListener('keydown', (event) => targets.push(event.target!));
		for (const target of [select.options[0], select]) target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(targets).toEqual([select]);
	});

	it('knows focus on an own option from focus on the select or elsewhere', () => {
		const select = document.createElement('select');
		select.innerHTML = '<option>Een</option>';
		const results: boolean[] = [];
		select.addEventListener('blur', (event) => results.push(focusIsOnOption(event)), true);
		select.addEventListener('focus', (event) => results.push(focusIsOnOption(event)), true);
		for (const relatedTarget of [select.options[0], document.body, null, document.createElement('option')]) {
			select.dispatchEvent(new FocusEvent('blur', { relatedTarget }));
		}
		// A click on a select without focus moves it straight to an option.
		select.options[0].dispatchEvent(new FocusEvent('focus'));
		select.dispatchEvent(new FocusEvent('focus'));
		expect(results).toEqual([true, false, false, false, true, false]);
	});
});
