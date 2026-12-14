import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.ts';
import { loadTokens } from '../../../test-tokens.ts';
import './message-composer.ts';
import '../../inputs/text-editor/text-editor.ts';
import '../../actions/icon-button/icon-button.ts';
import '../../actions/toolbar/toolbar.ts';
import '../../inputs/toggle-button/toggle-button.ts';
import '../../actions/menu/menu.ts';
import '../../content/attachment/attachment.ts';
import '../../layout/container/container.ts';
import type { NLDDMessageComposer } from './message-composer.ts';
import type { NLDDTextEditor } from '../../inputs/text-editor/text-editor.ts';

const textarea = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('textarea')!;
const frame = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('.message-composer')!;
const actionButton = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('.message-composer__action-button nldd-icon-button') as HTMLElement & { text: string };

function type(el: NLDDMessageComposer, text: string): void {
	const input = textarea(el);
	input.value = text;
	input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

function pressEnter(target: Element, init: KeyboardEventInit = {}): KeyboardEvent {
	const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true, ...init });
	target.dispatchEvent(event);
	return event;
}

describe('nldd-message-composer', () => {
	let el: NLDDMessageComposer;

	afterEach(() => {
		if (el) cleanup(el);
		vi.restoreAllMocks();
	});

	it('renders without errors', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
		expect(textarea(el)).not.toBeNull();
	});

	it('names the textarea with accessible-label', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht" placeholder="Schrijf een bericht"></nldd-message-composer>');
		expect(textarea(el).getAttribute('aria-label')).toBe('Bericht');
		expect(textarea(el).placeholder).toBe('Schrijf een bericht');
	});

	it('sends on Enter, empties the field and keeps the text in the event', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		type(el, 'Hallo');
		await el.updateComplete;
		const enter = pressEnter(textarea(el));
		await el.updateComplete;
		expect(sent).toHaveBeenCalledWith('Hallo');
		expect(enter.defaultPrevented).toBe(true);
		expect(el.value).toBe('');
		expect(textarea(el).value).toBe('');
	});

	it('starts a new line on Shift+Enter', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		type(el, 'Hallo');
		const enter = pressEnter(textarea(el), { shiftKey: true });
		expect(sent).not.toHaveBeenCalled();
		expect(enter.defaultPrevented).toBe(false);
	});

	it('does not send during a composition', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		type(el, 'にほん');
		pressEnter(textarea(el), { isComposing: true });
		expect(sent).not.toHaveBeenCalled();
	});

	it('sends nothing for empty text', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		type(el, '   ');
		pressEnter(textarea(el));
		actionButton(el).click();
		expect(sent).not.toHaveBeenCalled();
	});

	it('shows the send button once there is text, and hides it again when the field is empty', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const shown = () => getComputedStyle(el.shadowRoot!.querySelector('.message-composer__action-button')!).display !== 'none';
		expect(frame(el).classList.contains('is-empty')).toBe(true);
		expect(shown()).toBe(false);
		type(el, '   ');
		await el.updateComplete;
		expect(shown()).toBe(false);
		type(el, 'H');
		await el.updateComplete;
		expect(frame(el).classList.contains('is-empty')).toBe(false);
		expect(shown()).toBe(true);
		pressEnter(textarea(el));
		await el.updateComplete;
		expect(shown()).toBe(false);
	});

	it('puts a control in end against the edge while empty, and the send button after it once there is text', async () => {
		el = await fixture(`
			<nldd-message-composer>
				<nldd-icon-button slot="end" icon="microphone" text="Dicteer"></nldd-icon-button>
			</nldd-message-composer>
		`);
		await waitForUpdate(el);
		const button = () => getComputedStyle(el.shadowRoot!.querySelector('.message-composer__action-button')!).display;
		expect(getComputedStyle(el.shadowRoot!.querySelector('.message-composer__end')!).display).not.toBe('none');
		expect(button()).toBe('none');
		type(el, 'Hallo');
		await el.updateComplete;
		expect(button()).not.toBe('none');
	});

	it('shows the stop button while busy, also with an empty field', async () => {
		el = await fixture('<nldd-message-composer busy></nldd-message-composer>');
		expect(frame(el).classList.contains('is-empty')).toBe(false);
		expect(actionButton(el).text).toBe('Stop');
	});

	it('sends with the send button', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		type(el, 'Hallo');
		await el.updateComplete;
		actionButton(el).click();
		expect(sent).toHaveBeenCalledWith('Hallo');
	});

	it('keeps the text when send is canceled', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		el.addEventListener('send', (event) => event.preventDefault());
		type(el, 'Hallo');
		await el.updateComplete;
		pressEnter(textarea(el));
		await el.updateComplete;
		expect(el.value).toBe('Hallo');
	});

	it('gives focus on the stop button to the field when the answer is in, and only then', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht" busy></nldd-message-composer>');
		await waitForUpdate(el);
		const active = () => el.shadowRoot!.activeElement?.localName;
		el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!.focus();
		expect(active()).toBe('nldd-icon-button');
		el.busy = false;
		await waitForUpdate(el);
		expect(active()).toBe('textarea');
		(document.activeElement as HTMLElement).blur();
		el.busy = true;
		await waitForUpdate(el);
		el.busy = false;
		await waitForUpdate(el);
		expect(document.activeElement).toBe(document.body);
	});

	it('turns the send button into a stop button while busy, and Enter sends nothing', async () => {
		el = await fixture('<nldd-message-composer busy></nldd-message-composer>');
		const sent = vi.fn();
		const stopped = vi.fn();
		el.addEventListener('send', sent);
		el.addEventListener('stop', stopped);
		type(el, 'Nog een vraag');
		await el.updateComplete;
		expect(actionButton(el).text).toBe('Stop');
		pressEnter(textarea(el));
		expect(sent).not.toHaveBeenCalled();
		expect(el.value).toBe('Nog een vraag');
		actionButton(el).click();
		expect(stopped).toHaveBeenCalledOnce();
		el.busy = false;
		await el.updateComplete;
		expect(actionButton(el).text).toBe('Verstuur');
	});

	it('submits its form with the text before emptying the field', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-message-composer name="bericht"></nldd-message-composer></form>');
		el = form.querySelector('nldd-message-composer')!;
		await el.updateComplete;
		let submitted: string | null = null;
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			submitted = new FormData(form).get('bericht') as string;
		});
		type(el, 'Hallo');
		await el.updateComplete;
		pressEnter(textarea(el));
		expect(submitted).toBe('Hallo');
		expect(el.value).toBe('');
		cleanup(form);
	});

	describe('text that does not fit on one line', () => {
		let unloadTokens: () => void;
		beforeEach(() => { unloadTokens = loadTokens(); });
		afterEach(() => unloadTokens());

		const stacked = () => frame(el).classList.contains('is-stacked');
		const part = (name: string) => el.shadowRoot!.querySelector(`.message-composer__${name}`)!.getBoundingClientRect();
		const settle = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

		async function make(width = 300): Promise<void> {
			const pane = await fixture<HTMLElement>(`<div style="width: ${width}px"><nldd-message-composer><nldd-icon-button slot="start" icon="plus" text="Toevoegen"></nldd-icon-button></nldd-message-composer></div>`);
			el = pane.querySelector('nldd-message-composer')!;
			await settle();
		}

		it('gives the text the full width above the controls, and one line back when it fits again', async () => {
			await make();
			type(el, 'Hallo');
			await settle();
			expect(stacked()).toBe(false);
			type(el, 'Hallo '.repeat(20));
			await settle();
			expect(stacked()).toBe(true);
			expect(part('input').width).toBeCloseTo(part('row').width, 0);
			expect(part('start').top).toBeGreaterThanOrEqual(part('input').bottom - 1);
			type(el, 'Hallo');
			await settle();
			expect(stacked()).toBe(false);
		});

		it('stays at one layout for each text, whatever came before it', async () => {
			await make();
			const texts = Array.from({ length: 60 }, (_, i) => 'a'.repeat(i + 1));
			const layouts = async (order: string[]): Promise<Map<string, boolean>> => {
				const found = new Map<string, boolean>();
				for (const text of order) {
					type(el, text);
					await settle();
					found.set(text, stacked());
				}
				return found;
			};
			const up = await layouts(texts);
			const down = await layouts([...texts].reverse());
			expect([...up.values()]).toContain(true);
			expect([...up.values()]).toContain(false);
			for (const text of texts) expect(down.get(text)).toBe(up.get(text));
		});

		it('stacks on a new line, and goes back to one line after sending', async () => {
			await make();
			type(el, 'Hallo\n');
			await settle();
			expect(stacked()).toBe(true);
			pressEnter(textarea(el));
			await settle();
			expect(stacked()).toBe(false);
		});

		it('keeps the text beside the send button, at its last line, with no other controls', async () => {
			const pane = await fixture<HTMLElement>('<div style="width: 300px"><nldd-message-composer></nldd-message-composer></div>');
			el = pane.querySelector('nldd-message-composer')!;
			await settle();
			type(el, 'Hallo '.repeat(20));
			await settle();
			expect(stacked()).toBe(false);
			expect(part('input').height).toBeGreaterThan(part('end').height);
			expect(part('input').right).toBeLessThanOrEqual(part('end').left + 0.5);
			expect(part('end').bottom).toBeCloseTo(part('input').bottom, 0);
			el.insertAdjacentHTML('beforeend', '<nldd-icon-button slot="end" icon="microphone" text="Dicteren"></nldd-icon-button>');
			await settle();
			expect(stacked()).toBe(true);
		});

		it('follows the width it gets', async () => {
			await make(600);
			type(el, 'Hallo '.repeat(8));
			await settle();
			expect(stacked()).toBe(false);
			el.parentElement!.style.width = '200px';
			await settle();
			expect(stacked()).toBe(true);
		});
	});

	it('sizes and disables the buttons in start and end', async () => {
		el = await fixture(`
			<nldd-message-composer disabled>
				<nldd-icon-button slot="start" icon="plus" text="Voeg een bestand toe"></nldd-icon-button>
			</nldd-message-composer>
		`);
		await waitForUpdate(el);
		const button = el.querySelector('nldd-icon-button')!;
		expect(button.getAttribute('size')).toBe('sm');
		expect(button.hasAttribute('disabled')).toBe(true);
	});

	describe('with an nldd-text-editor', () => {
		it('takes the place of the textarea and sets the editor up', async () => {
			el = await fixture(`
				<nldd-message-composer accessible-label="Bericht" placeholder="Schrijf een bericht">
					<nldd-text-editor></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			await editor.updateComplete;
			expect(el.shadowRoot!.querySelector('textarea')).toBeNull();
			expect(editor.embedded).toBe(true);
			expect(editor.enterSends).toBe(true);
			expect(editor.rows).toBe(1);
			expect(editor.maxRows).toBe(10);
			expect(editor.accessibleLabel).toBe('Bericht');
			expect(editor.placeholder).toBe('Schrijf een bericht');
		});

		it('sets the editor toolbar to sm, also one put in later', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor>
						<nldd-toolbar slot="toolbar" accessible-label="Opmaak"></nldd-toolbar>
					</nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor')!;
			expect(editor.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
			expect(el.shadowRoot!.querySelector('.message-composer')!.classList.contains('has-toolbar')).toBe(true);
			editor.querySelector('nldd-toolbar')!.remove();
			const later = document.createElement('nldd-toolbar');
			later.slot = 'toolbar';
			editor.append(later);
			await waitForUpdate(el);
			expect(later.getAttribute('size')).toBe('sm');
		});

		it('keeps rows and max-rows the app set on the editor', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor rows="3" max-rows="5"></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			expect(editor.rows).toBe(3);
			expect(editor.maxRows).toBe(5);
		});

		it('rings the composer for focus in the text, not for a control in the toolbar', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor>
						<nldd-toolbar slot="toolbar" accessible-label="Opmaak">
							<nldd-toolbar-item slot="start">
								<nldd-toggle-button text-editor-command="bold" variant="icon" icon="bold" accessible-label="Vet"></nldd-toggle-button>
								<nldd-menu-item slot="overflow" type="checkbox" text-editor-command="bold" text="Vet"></nldd-menu-item>
							</nldd-toolbar-item>
						</nldd-toolbar>
					</nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			await editor.updateComplete;
			const frame = el.shadowRoot!.querySelector('.message-composer')!;
			editor.shadowRoot!.querySelector<HTMLElement>('.cm-content')!.focus();
			await el.updateComplete;
			expect(frame.classList.contains('is-text-focused')).toBe(true);
			const bold = el.querySelector('nldd-toggle-button')!;
			bold.shadowRoot!.querySelector('button')!.focus();
			await el.updateComplete;
			expect(frame.classList.contains('is-text-focused')).toBe(false);
		});

		it('follows a value the app sets on the editor, so the send button shows', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			const frame = el.shadowRoot!.querySelector('.message-composer')!;
			expect(frame.classList.contains('is-empty')).toBe(true);
			editor.value = 'Hallo';
			await editor.updateComplete;
			await el.updateComplete;
			expect(el.value).toBe('Hallo');
			expect(frame.classList.contains('is-empty')).toBe(false);
			editor.value = '';
			await editor.updateComplete;
			await el.updateComplete;
			expect(frame.classList.contains('is-empty')).toBe(true);
		});

		it('lets go of an editor that is taken out', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			editor.remove();
			await waitForUpdate(el);
			document.body.append(editor);
			editor.value = 'Elders';
			await editor.updateComplete;
			await el.updateComplete;
			expect(el.value).toBe('');
			editor.remove();
		});

		it('stacks: the text over the full width, the controls in a row under it', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const frame = el.shadowRoot!.querySelector('.message-composer')!;
			expect(frame.classList.contains('has-editor')).toBe(true);
			expect(frame.classList.contains('has-toolbar')).toBe(false);
		});

		it('sends the editor text when the editor asks, and empties both', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-text-editor></nldd-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-text-editor') as NLDDTextEditor;
			await editor.updateComplete;
			editor.value = '**Hallo**';
			editor.dispatchEvent(new CustomEvent('input', { detail: { value: editor.value }, bubbles: true, composed: true }));
			const sent = vi.fn();
			el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value, event.target));
			editor.dispatchEvent(new CustomEvent('send', { detail: { value: editor.value }, bubbles: true, composed: true }));
			await el.updateComplete;
			expect(sent).toHaveBeenCalledOnce();
			expect(sent).toHaveBeenCalledWith('**Hallo**', el);
			expect(editor.value).toBe('');
			expect(el.value).toBe('');
		});
	});

	describe('with attachments in top', () => {
		const withFiles = (...names: string[]) => `<nldd-message-composer><nldd-container slot="top">${names.map((name) => `<nldd-attachment text="${name}" dismissible></nldd-attachment>`).join('')}</nldd-container></nldd-message-composer>`;
		const cross = (attachment: Element) => attachment.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!;

		it('can send them without text', async () => {
			el = await fixture(withFiles('a.pdf'));
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(false);
			const sent = vi.fn();
			el.addEventListener('send', sent);
			pressEnter(textarea(el));
			expect(sent).toHaveBeenCalledOnce();
			expect(sent.mock.calls[0][0].detail).toEqual({ value: '' });
		});

		it('follows attachments that come and go', async () => {
			el = await fixture('<nldd-message-composer></nldd-message-composer>');
			const attachment = document.createElement('nldd-attachment');
			attachment.slot = 'top';
			el.append(attachment);
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(false);
			attachment.remove();
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(true);
		});

		it('does not count what else is in top', async () => {
			el = await fixture('<nldd-message-composer><nldd-container slot="top"><button>Vraag</button></nldd-container></nldd-message-composer>');
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(true);
		});

		it('moves focus to the next attachment, then to the field', async () => {
			el = await fixture(withFiles('a.pdf', 'b.pdf'));
			await waitForUpdate(el);
			const [first, second] = el.querySelectorAll<HTMLElement>('nldd-attachment');
			first.focus();
			el.addEventListener('dismiss', (event) => (event.target as HTMLElement).remove());
			cross(first).click();
			await waitForUpdate(el);
			expect(document.activeElement).toBe(second);
			cross(second).click();
			await waitForUpdate(el);
			expect(document.activeElement).toBe(el);
			expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		});
	});
});
