import { describe, it, expect, afterEach, onTestFinished } from 'vitest';
import { fixture, cleanup } from '../../test-utils.js';
import { loadTokens } from '../../test-tokens.js';
import './text-field/text-field.js';
import './rich-text-editor/rich-text-editor.js';
import './code-editor/code-editor.js';

/**
 * A read-only editor looks like a read-only text field: the tint and the border
 * of a field you cannot change. Before, only its caret went, and it looked
 * like a field you could type in.
 */
describe('a read-only editor', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	const surface = (host: Element, selector: string) => {
		const field = host.shadowRoot!.querySelector(selector)!;
		return { background: getComputedStyle(field).backgroundColor, border: getComputedStyle(field, '::after').boxShadow };
	};

	it('takes the background and border of a read-only text field', async () => {
		onTestFinished(loadTokens());
		el = await fixture<HTMLElement>(`
			<div>
				<nldd-text-field readonly accessible-label="Naam"></nldd-text-field>
				<nldd-rich-text-editor readonly accessible-label="Tekst"></nldd-rich-text-editor>
				<nldd-code-editor readonly accessible-label="Code"></nldd-code-editor>
				<nldd-rich-text-editor accessible-label="Tekst"></nldd-rich-text-editor>
			</div>
		`);
		await new Promise((resolve) => requestAnimationFrame(resolve));
		const [field, text, code, editable] = el.children;
		const tint = getComputedStyle(field.shadowRoot!.querySelector('.text-field')!).backgroundColor;
		expect(surface(text, '.rich-text-editor').background).toBe(tint);
		expect(surface(code, '.code-editor').background).toBe(tint);
		expect(surface(editable, '.rich-text-editor').background).not.toBe(tint);
		expect(surface(text, '.rich-text-editor').border).not.toBe(surface(editable, '.rich-text-editor').border);
	});

	it('leaves an embedded editor without a surface of its own', async () => {
		onTestFinished(loadTokens());
		el = await fixture<HTMLElement>('<nldd-rich-text-editor readonly embedded accessible-label="Tekst"></nldd-rich-text-editor>');
		await new Promise((resolve) => requestAnimationFrame(resolve));
		expect(surface(el, '.rich-text-editor').background).toBe('rgba(0, 0, 0, 0)');
	});
});
