import { describe, it, expect, afterEach, beforeEach, onTestFinished, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.ts';
import { loadTokens } from '../../../test-tokens.ts';
import './message-composer.ts';
import '../../inputs/rich-text-editor/rich-text-editor.ts';
import '../../actions/icon-button/icon-button.ts';
import '../../actions/toolbar/toolbar.ts';
import '../../inputs/toggle-button/toggle-button.ts';
import '../../inputs/segmented-control/segmented-control.ts';
import '../../actions/menu/menu.ts';
import '../../content/attachment/attachment.ts';
import '../../layout/container/container.ts';
import '../../layout/sheet/sheet.ts';
import '../messenger/messenger.ts';
import { _resetInputModalityForTesting } from '../../../utilities/input-modality.ts';
import { EmbeddedEditorController } from '../../../utilities/embedded-editor.js';
import type { NLDDMessageComposer } from './message-composer.ts';
import type { NLDDRichTextEditor } from '../../inputs/rich-text-editor/rich-text-editor.ts';
import type { EditorView } from '@codemirror/view';

const textarea = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('textarea')!;
const frame = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('.message-composer')!;
const primaryButton = (el: NLDDMessageComposer) => el.shadowRoot!.querySelector('.message-composer__primary-button nldd-icon-button') as HTMLElement & { text: string };

function type(el: NLDDMessageComposer, text: string): void {
	const input = textarea(el);
	input.value = text;
	input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

/** Waits for some frames, so a write to a live region on a double rAF has happened. */
async function frames(count: number): Promise<void> {
	for (let i = 0; i < count; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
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
		// A tap in one test leaves the page in touch mode for the next.
		_resetInputModalityForTesting();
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

	it('counts no limit with an empty maxlength, as a framework can write it', async () => {
		el = await fixture('<nldd-message-composer maxlength=""></nldd-message-composer>');
		await el.updateComplete;
		expect(el._count.counting).toBe(false);
		expect(el._count.tooLong).toBe(false);
		type(el, 'Hallo');
		await el.updateComplete;
		expect(el._count.tooLong).toBe(false);
	});

	it('takes the quote at the top out of reach while disabled, as the attachments', async () => {
		el = await fixture('<nldd-message-composer disabled><nldd-message-quote slot="top" dismissible author="Noor" text="Die doe ik morgen."></nldd-message-quote></nldd-message-composer>');
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector<HTMLElement>('.message-composer__top')!.inert).toBe(true);
		el.disabled = false;
		await el.updateComplete;
		expect(el.shadowRoot!.querySelector<HTMLElement>('.message-composer__top')!.inert).toBe(false);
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

	describe('with send-key="mod-enter"', () => {
		const sendButton = () => el.shadowRoot!.querySelector('.message-composer__primary-button nldd-icon-button')!;

		it('sends on Cmd/Ctrl+Enter alone, and says so at the button', async () => {
			el = await fixture('<nldd-message-composer send-key="mod-enter"></nldd-message-composer>');
			const sent = vi.fn();
			el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
			type(el, 'Hallo');
			await el.updateComplete;
			expect(pressEnter(textarea(el)).defaultPrevented).toBe(false);
			expect(sent).not.toHaveBeenCalled();
			expect([sendButton().getAttribute('shortcut'), sendButton().getAttribute('shortcut-mac')]).toEqual(['Ctrl+Enter', 'Cmd+Enter']);
			expect(textarea(el).hasAttribute('enterkeyhint')).toBe(false);
			expect(pressEnter(textarea(el), { ctrlKey: true }).defaultPrevented).toBe(true);
			expect(sent.mock.calls).toEqual([['Hallo']]);
		});

		it('does the same in an editor, also when it changes, and leaves the editor as it was when it goes', async () => {
			el = await fixture('<nldd-message-composer send-key="mod-enter"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView };
			const mod = { metaKey: navigator.platform.includes('Mac'), ctrlKey: !navigator.platform.includes('Mac') };
			const sent = vi.fn();
			el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
			const write = () => editor.view.dispatch({ changes: { from: 0, to: editor.view.state.doc.length, insert: '- Een' }, selection: { anchor: 5 }, userEvent: 'input.type' });
			write();
			pressEnter(editor.view.contentDOM);
			expect(sent).not.toHaveBeenCalled();
			expect(editor.view.state.doc.toString()).toBe('- Een\n- ');
			write();
			pressEnter(editor.view.contentDOM, mod);
			expect(sent.mock.calls).toEqual([['- Een']]);
			el.sendKey = 'enter';
			await waitForUpdate(el);
			write();
			pressEnter(editor.view.contentDOM);
			expect(sent).toHaveBeenCalledTimes(2);
			el.sendKey = 'mod-enter';
			await waitForUpdate(el);
			editor.remove();
			await waitForUpdate(el);
			expect(editor._sendKey).toBe('enter');
		});
	});

	it('says the field is empty with input after a send, so a binding of value does not bring the text back', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		// As v-model in Vue: the model follows input, and a render writes it back.
		let model = '';
		el.addEventListener('input', (event) => { model = (event as CustomEvent).detail.value; });
		el.addEventListener('send', () => { el.value = model; });
		type(el, 'Hallo');
		await el.updateComplete;
		pressEnter(textarea(el));
		await el.updateComplete;
		el.value = model;
		await el.updateComplete;
		expect(model).toBe('');
		expect(textarea(el).value).toBe('');
	});

	it('says the field is empty with input also when a listener of send empties it itself', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const heard: string[] = [];
		el.addEventListener('input', (event) => heard.push((event as CustomEvent).detail.value));
		el.addEventListener('send', () => { el.value = ''; });
		type(el, 'Hallo');
		await el.updateComplete;
		pressEnter(textarea(el));
		await el.updateComplete;
		expect(heard.at(-1)).toBe('');
	});

	it('fires no input after a send of only files, as the text did not change', async () => {
		el = await fixture('<nldd-message-composer attachable><nldd-attachment slot="attachments" text="Offerte.pdf"></nldd-attachment></nldd-message-composer>');
		await el.updateComplete;
		const input = vi.fn();
		el.addEventListener('input', input);
		pressEnter(textarea(el));
		await el.updateComplete;
		expect(input).not.toHaveBeenCalled();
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
		primaryButton(el).click();
		expect(sent).not.toHaveBeenCalled();
	});

	it('shows the send button once there is text, and hides it again when the field is empty', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const shown = () => getComputedStyle(el.shadowRoot!.querySelector('.message-composer__primary-button')!).display !== 'none';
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
		const button = () => getComputedStyle(el.shadowRoot!.querySelector('.message-composer__primary-button')!).display;
		expect(getComputedStyle(el.shadowRoot!.querySelector('.message-composer__end')!).display).not.toBe('none');
		expect(button()).toBe('none');
		type(el, 'Hallo');
		await el.updateComplete;
		expect(button()).not.toBe('none');
	});

	it('shows the stop button while waiting, also with an empty field', async () => {
		el = await fixture('<nldd-message-composer waiting></nldd-message-composer>');
		expect(frame(el).classList.contains('is-empty')).toBe(false);
		expect(primaryButton(el).text).toBe('Stop');
	});

	it('sends with the send button', async () => {
		el = await fixture('<nldd-message-composer></nldd-message-composer>');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		type(el, 'Hallo');
		await el.updateComplete;
		primaryButton(el).click();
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
		el = await fixture('<nldd-message-composer accessible-label="Bericht" waiting></nldd-message-composer>');
		await waitForUpdate(el);
		const active = () => el.shadowRoot!.activeElement?.localName;
		el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!.focus();
		expect(active()).toBe('nldd-icon-button');
		el.waiting = false;
		await waitForUpdate(el);
		expect(active()).toBe('textarea');
		(document.activeElement as HTMLElement).blur();
		el.waiting = true;
		await waitForUpdate(el);
		el.waiting = false;
		await waitForUpdate(el);
		expect(document.activeElement).toBe(document.body);
	});

	it('gives focus on the send button to the field when there is nothing left to send', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht" value="Hallo"></nldd-message-composer>');
		const focused = () => el.shadowRoot!.activeElement?.localName;
		el.addEventListener('send', (event) => event.preventDefault());
		primaryButton(el).focus();
		primaryButton(el).click();
		await waitForUpdate(el);
		expect(focused()).toBe('nldd-icon-button');
		el.value = '';
		await waitForUpdate(el);
		expect(focused()).toBe('textarea');
	});

	it('takes the focus over from what the app takes out of top, such as a suggestion that was chosen', async () => {
		el = await fixture('<nldd-message-composer><div slot="top"><button>Hoe lang duurt het?</button></div></nldd-message-composer>');
		await waitForUpdate(el);
		await userEvent.keyboard('{Shift}');
		const suggestions = el.querySelector('div')!;
		suggestions.querySelector('button')!.focus();
		suggestions.remove();
		await waitForUpdate(el);
		expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		el.append(suggestions);
		await waitForUpdate(el);
		textarea(el).blur();
		suggestions.remove();
		await waitForUpdate(el);
		expect(document.activeElement).toBe(document.body);
	});

	it('takes null as no text, as a framework can have none yet', async () => {
		el = await fixture('<nldd-message-composer maxlength="10" value="Hallo"></nldd-message-composer>');
		for (const nothing of [null, undefined]) {
			(el as unknown as { value: unknown }).value = nothing;
			await waitForUpdate(el);
			expect([el.value, textarea(el).value]).toEqual(['', '']);
			pressEnter(textarea(el));
		}
	});

	it('shows the text the app keeps when it refuses what is typed', async () => {
		el = await fixture('<nldd-message-composer value="Hallo"></nldd-message-composer>');
		el.addEventListener('input', () => { el.value = 'Hallo'; });
		type(el, 'Hallo daar');
		await waitForUpdate(el);
		expect(textarea(el).value).toBe('Hallo');
	});

	it('is one line while empty, however long the placeholder', async () => {
		el = await fixture('<nldd-message-composer placeholder="Kort" style="display: block; width: 260px"></nldd-message-composer>');
		await waitForUpdate(el);
		const height = () => textarea(el).getBoundingClientRect().height;
		const line = height();
		el.placeholder = 'Stel een vraag over je aanvraag, over de subsidie of over de planning';
		await waitForUpdate(el);
		expect(height()).toBe(line);
	});

	it('refuses no file of the page once it is gone, also when it went before it rendered', async () => {
		const drag = () => {
			const files = new DataTransfer();
			files.items.add(new File(['a'], 'a.txt'));
			const event = new DragEvent('dragover', { dataTransfer: files, bubbles: true, cancelable: true });
			document.body.dispatchEvent(event);
			return event.defaultPrevented;
		};
		el = document.createElement('nldd-message-composer') as NLDDMessageComposer;
		el.attachable = true;
		document.body.append(el);
		el.remove();
		await el.updateComplete;
		expect(drag()).toBe(false);
		el.attachable = false;
		await el.updateComplete;
		el.attachable = true;
		await el.updateComplete;
		expect(drag()).toBe(false);
		document.body.append(el);
		await el.updateComplete;
		expect(drag()).toBe(true);
		el.remove();
		expect(drag()).toBe(false);
	});

	it('leaves the focus where it is on a press on the stop button', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht" waiting></nldd-message-composer>');
		el.insertAdjacentHTML('afterend', '<button>Elders</button>');
		const outside = el.nextElementSibling as HTMLElement;
		outside.focus();
		const stopped = vi.fn();
		el.addEventListener('stop', stopped);
		primaryButton(el).click();
		expect(stopped).toHaveBeenCalledOnce();
		expect(document.activeElement).toBe(outside);
	});

	it('leaves focus on the stop button off the field after a tap when the answer is in', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht" waiting></nldd-message-composer>');
		await waitForUpdate(el);
		try {
			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
			el.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!.focus();
			el.waiting = false;
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement?.localName).not.toBe('textarea');
		} finally {
			_resetInputModalityForTesting();
		}
	});

	it('leaves a closed keyboard closed after a tap on send, and keeps an open one', async () => {
		el = await fixture('<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>');
		await waitForUpdate(el);
		try {
			document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
			type(el, 'Hallo');
			await waitForUpdate(el);
			(document.activeElement as HTMLElement | null)?.blur();
			primaryButton(el).click();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBeNull();
			type(el, 'Nog een');
			textarea(el).focus();
			await waitForUpdate(el);
			primaryButton(el).click();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		} finally {
			_resetInputModalityForTesting();
		}
	});

	it('sends only spaces next to a file as no text', async () => {
		el = await fixture('<nldd-message-composer attachable><nldd-attachment slot="attachments" text="Offerte.pdf"></nldd-attachment></nldd-message-composer>');
		await waitForUpdate(el);
		const sent = vi.fn((event: CustomEvent) => event.detail.value);
		el.addEventListener('send', sent as unknown as EventListener);
		type(el, '   ');
		await waitForUpdate(el);
		pressEnter(textarea(el));
		expect(sent).toHaveReturnedWith('');
	});

	it('has a stop button while waiting with an empty field, and sends what you write meanwhile', async () => {
		el = await fixture('<nldd-message-composer waiting></nldd-message-composer>');
		const sent = vi.fn((event: Event) => (event as CustomEvent).detail.value);
		const stopped = vi.fn();
		el.addEventListener('send', sent);
		el.addEventListener('stop', stopped);
		expect(primaryButton(el).text).toBe('Stop');
		pressEnter(textarea(el));
		expect(sent).not.toHaveBeenCalled();
		primaryButton(el).click();
		expect(stopped).toHaveBeenCalledOnce();
		type(el, 'Nog een vraag');
		await el.updateComplete;
		expect(primaryButton(el).text).toBe('Verstuur');
		// An app that can take nothing now keeps it in the field.
		el.addEventListener('send', (event) => event.preventDefault(), { once: true });
		pressEnter(textarea(el));
		await el.updateComplete;
		expect([sent.mock.results.at(-1)!.value, el.value]).toEqual(['Nog een vraag', 'Nog een vraag']);
		pressEnter(textarea(el));
		await el.updateComplete;
		expect([sent.mock.calls.length, el.value, primaryButton(el).text]).toEqual([2, '', 'Stop']);
		// Sent with the button, which turns into the stop button: the focus goes
		// to the field.
		type(el, 'En nog een');
		await el.updateComplete;
		primaryButton(el).focus();
		primaryButton(el).click();
		await el.updateComplete;
		expect([sent.mock.calls.length, primaryButton(el).text, el.shadowRoot!.activeElement]).toEqual([3, 'Stop', textarea(el)]);
	});

	it('does not stop the answer with the second click of a double click on send', async () => {
		el = await fixture('<nldd-message-composer waiting></nldd-message-composer>');
		const sent = vi.fn();
		const stopped = vi.fn();
		el.addEventListener('send', sent);
		el.addEventListener('stop', stopped);
		type(el, 'Nog een vraag');
		await el.updateComplete;
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
		onTestFinished(() => { vi.useRealTimers(); });
		await userEvent.dblClick(primaryButton(el));
		await el.updateComplete;
		expect([sent.mock.calls.length, stopped.mock.calls.length, primaryButton(el).text]).toEqual([1, 0, 'Stop']);
		// A key stops it at once; a click once the half second is over.
		primaryButton(el).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 0 }));
		expect(stopped).toHaveBeenCalledOnce();
		vi.advanceTimersByTime(500);
		await userEvent.click(primaryButton(el));
		expect(stopped).toHaveBeenCalledTimes(2);
	});

	it('sends nothing while Enter is held down, also after a press that brought the focus here', async () => {
		el = await fixture('<nldd-message-composer waiting></nldd-message-composer>');
		const sent = vi.fn((event: Event) => event.preventDefault());
		el.addEventListener('send', sent);
		el.addEventListener('stop', () => { el.waiting = false; });
		primaryButton(el).focus();
		primaryButton(el).click();
		await el.updateComplete;
		expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		type(el, 'Half bericht');
		await el.updateComplete;
		// Swallowed too: held down it types no line breaks.
		expect(pressEnter(textarea(el), { repeat: true }).defaultPrevented).toBe(true);
		expect(sent).not.toHaveBeenCalled();
		pressEnter(textarea(el));
		pressEnter(textarea(el), { repeat: true });
		expect(sent).toHaveBeenCalledOnce();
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

	it('sends nothing and keeps the text while another field of the form is not valid', async () => {
		const form = await fixture<HTMLFormElement>('<form><input required><nldd-message-composer name="bericht"></nldd-message-composer></form>');
		el = form.querySelector('nldd-message-composer')!;
		await el.updateComplete;
		const sent = vi.fn();
		el.addEventListener('send', sent);
		const submitted = vi.fn((event: Event) => event.preventDefault());
		form.addEventListener('submit', submitted);
		type(el, 'Hallo');
		await el.updateComplete;
		pressEnter(textarea(el));
		expect([sent.mock.calls.length, submitted.mock.calls.length, el.value]).toEqual([0, 0, 'Hallo']);
		form.noValidate = true;
		pressEnter(textarea(el));
		expect([sent.mock.calls.length, submitted.mock.calls.length, el.value]).toEqual([1, 1, '']);
		cleanup(form);
	});

	it('leaves the focus where it is on a press on a button, so Safari gives the field no focus and a phone no keyboard', async () => {
		el = await fixture(`
			<nldd-message-composer attachable>
				<nldd-attachment slot="attachments" text="offerte.pdf" dismissible></nldd-attachment>
			</nldd-message-composer>
		`);
		const attachment = el.querySelector('nldd-attachment')!;
		await waitForUpdate(el);
		await waitForUpdate(attachment);
		const press = (target: Element) => {
			const event = new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true });
			target.dispatchEvent(event);
			return event.defaultPrevented;
		};
		const inner = (button: Element) => button.shadowRoot!.querySelector('button')!;
		expect(press(inner(attachment.shadowRoot!.querySelector('nldd-icon-button')!))).toBe(true);
		expect(press(inner(el.shadowRoot!.querySelector('.message-composer__attach-button nldd-icon-button')!))).toBe(true);
		expect(press(textarea(el))).toBe(false);
		expect(press(frame(el))).toBe(false);
	});

	it('leaves the focus in the text on a press on Bold in the formatting toolbar, so Safari does not fold the toolbar away under it', async () => {
		el = await fixture(`
			<nldd-message-composer placeholder="Schrijf een bericht">
				<nldd-rich-text-editor single-line></nldd-rich-text-editor>
				<nldd-toolbar slot="formatting-toolbar" accessible-label="Opmaak">
					<nldd-toolbar-item slot="start">
						<nldd-segmented-control type="checkbox" variant="icon" accessible-label="Nadruk">
							<nldd-segmented-control-item value="bold" text="Vet" icon="bold" rich-text-editor-command="bold"></nldd-segmented-control-item>
						</nldd-segmented-control>
					</nldd-toolbar-item>
				</nldd-toolbar>
			</nldd-message-composer>
		`);
		await waitForUpdate(el);
		const item = el.querySelector('nldd-segmented-control-item')!;
		await waitForUpdate(item);
		const input = item.shadowRoot?.querySelector('input') ?? item.closest('nldd-segmented-control')!.shadowRoot!.querySelector('input')!;
		const event = new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true });
		input.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
	});

	it('takes a press on the error to the field, and leaves other presses to the browser', async () => {
		el = await fixture(`
			<nldd-message-composer invalid error-text="Haal het burgerservicenummer uit je bericht" value="Mijn nummer is 123456789">
				<span slot="start" role="radio" tabindex="-1" aria-checked="false">Optie</span>
				<nldd-message-quote slot="top" author="Anouk" text="Wie pakt het op?" dismissible></nldd-message-quote>
			</nldd-message-composer>
		`);
		await waitForUpdate(el);
		const press = (target: Element, button = 0) => {
			const event = new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true, button });
			target.dispatchEvent(event);
			return event.defaultPrevented;
		};
		const error = el.shadowRoot!.querySelector('.message-composer__error-text')!;
		expect(press(error, 2)).toBe(false);
		expect(el.shadowRoot!.activeElement).toBeNull();
		expect(press(error)).toBe(true);
		expect([el.shadowRoot!.activeElement, textarea(el).selectionStart]).toEqual([textarea(el), el.value.length]);
		// What is not the frame keeps its own press: text to select, a roving control.
		expect(press(el.querySelector('[role="radio"]')!)).toBe(false);
		expect(press(el.querySelector('nldd-message-quote')!)).toBe(false);
		// The room around the controls is the frame too, and keeps the caret.
		textarea(el).setSelectionRange(3, 8);
		for (const part of ['top', 'start', 'end']) {
			expect(press(el.shadowRoot!.querySelector(`.message-composer__${part}`)!)).toBe(true);
			expect([textarea(el).selectionStart, textarea(el).selectionEnd]).toEqual([3, 8]);
		}
	});

	it('focuses the text on a tap on the frame, and not on a swipe that starts there', async () => {
		el = await fixture('<nldd-message-composer invalid error-text="Te lang" value="Hallo"></nldd-message-composer>');
		const error = el.shadowRoot!.querySelector('.message-composer__error-text')!;
		const down = new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true, pointerType: 'touch' });
		const click = (target: Element) => target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
		error.dispatchEvent(down);
		expect([down.defaultPrevented, el.shadowRoot!.activeElement]).toEqual([false, null]);
		// The mouse event of the tap does not focus either: Safari puts the caret at
		// the start.
		const mousedown = new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true });
		error.dispatchEvent(mousedown);
		expect(mousedown.defaultPrevented).toBe(true);
		// After a swipe a click elsewhere is no tap on the frame.
		click(textarea(el));
		expect(el.shadowRoot!.activeElement).toBeNull();
		error.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch' }));
		click(error);
		expect(el.shadowRoot!.activeElement).toBe(textarea(el));
	});

	it('submits the text under a name set as a property, as the other fields do', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-message-composer></nldd-message-composer></form>');
		el = form as unknown as NLDDMessageComposer;
		const composer = form.querySelector('nldd-message-composer')!;
		composer.name = 'bericht';
		composer.value = 'Hallo';
		await waitForUpdate(composer);
		expect(composer.getAttribute('name')).toBe('bericht');
		expect(new FormData(form).get('bericht')).toBe('Hallo');
	});

	it('has the text of the editor in the form at its input, and lets no change of the editor out', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-message-composer name="bericht"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer></form>');
		el = form as unknown as NLDDMessageComposer;
		const composer = form.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const editor = composer.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView };
		await editor.updateComplete;
		const seen: unknown[] = [];
		form.addEventListener('input', () => seen.push(new FormData(form).get('bericht')));
		const changes = vi.fn();
		form.addEventListener('change', changes);
		editor.view.focus();
		editor.view.dispatch({ changes: { from: 0, insert: 'abc' }, selection: { anchor: 3 }, userEvent: 'input.type' });
		expect(seen).toEqual(['abc']);
		editor.view.contentDOM.blur();
		await waitForUpdate(composer);
		expect(changes).not.toHaveBeenCalled();
	});

	it('submits the text as it is at that moment, also one a send listener changed', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-message-composer name="tekst"></nldd-message-composer></form>');
		el = form as unknown as NLDDMessageComposer;
		const composer = form.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const sent: unknown[] = [];
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			sent.push(new FormData(form).get('tekst'));
		});
		composer.value = 'Net gezet';
		pressEnter(textarea(composer));
		await waitForUpdate(composer);
		composer.addEventListener('send', () => { composer.value = 'Aangevuld'; }, { once: true });
		composer.value = 'Kort';
		await waitForUpdate(composer);
		pressEnter(textarea(composer));
		expect(sent).toEqual(['Net gezet', 'Aangevuld']);
	});

	describe('the send button', () => {
		let unloadTokens: () => void;
		beforeEach(() => { unloadTokens = loadTokens(); });
		afterEach(() => unloadTokens());

		it('is wider than it is high and keeps the field at its height, and the stop button is square', async () => {
			el = await fixture('<nldd-message-composer style="display: block; width: 400px"></nldd-message-composer>');
			await waitForUpdate(el);
			const height = frame(el).getBoundingClientRect().height;
			type(el, 'Hallo');
			await waitForUpdate(el);
			// The field does not grow when the button comes.
			expect(frame(el).getBoundingClientRect().height).toBe(height);
			const size = () => primaryButton(el).getBoundingClientRect();
			expect(Math.round(size().width)).toBe(48);
			expect(size().width).toBeGreaterThan(size().height);
			// Waiting, the text can still go.
			el.waiting = true;
			await waitForUpdate(el);
			expect(primaryButton(el).text).toBe('Verstuur');
			el.value = '';
			await waitForUpdate(el);
			expect(primaryButton(el).text).toBe('Stop');
			expect(size().width).toBe(size().height);
			expect(frame(el).getBoundingClientRect().height).toBe(height);
		});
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
			expect(part('input').width).toBeCloseTo(part('main').width, 0);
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

		it('gives scrolling text the full width with no other controls, so the scrollbar stands at the edge', async () => {
			const pane = await fixture<HTMLElement>('<div style="width: 300px"><nldd-message-composer></nldd-message-composer></div>');
			el = pane.querySelector('nldd-message-composer')!;
			await settle();
			type(el, 'Hallo '.repeat(200));
			await settle();
			await settle();
			expect(stacked()).toBe(true);
			expect(part('input').width).toBeCloseTo(part('main').width, 0);
			expect(part('end').top).toBeGreaterThanOrEqual(part('input').bottom - 1);
			// Wider, it may fit without scrolling: it stays while it would scroll beside
			// the button.
			type(el, 'Hallo '.repeat(150));
			await settle();
			expect(stacked()).toBe(true);
			type(el, 'Hallo '.repeat(20));
			await settle();
			expect(stacked()).toBe(false);
			expect(part('input').height).toBeGreaterThan(part('end').height);
			type(el, 'Hallo '.repeat(200));
			await settle();
			await settle();
			expect(stacked()).toBe(true);
			type(el, 'Hallo');
			await settle();
			expect(stacked()).toBe(false);
		});

		it('goes back beside the button as soon as it would not scroll there, and stays', async () => {
			const pane = await fixture<HTMLElement>('<div style="width: 300px"><nldd-message-composer></nldd-message-composer></div>');
			el = pane.querySelector('nldd-message-composer')! as NLDDMessageComposer;
			await settle();
			let text = 'Hallo';
			while (!stacked()) {
				text += ' Hallo';
				type(el, text);
				await settle();
				await settle();
			}
			const layouts: boolean[] = [];
			for (const words of text.split(' ').map((_, i, all) => all.slice(0, all.length - i).join(' ')).slice(0, 40)) {
				type(el, words);
				await settle();
				await settle();
				layouts.push(stacked());
			}
			const back = layouts.indexOf(false);
			expect(back).toBeGreaterThan(0);
			expect(layouts.slice(back)).not.toContain(true);
			// One word more would scroll beside the button: no line to spare is kept.
			const words = text.split(' ');
			type(el, words.slice(0, words.length - back + 1).join(' '));
			await settle();
			await settle();
			expect([stacked(), el._textFitsBeside()]).toEqual([true, false]);
			type(el, words.slice(0, words.length - back).join(' '));
			await settle();
			await settle();
			await settle();
			expect(stacked()).toBe(false);
			expect(textarea(el).scrollHeight).toBeLessThanOrEqual(textarea(el).clientHeight + 1);
		});

		it('shows the end of a long text that is pasted, also when it stacks and in an editor', async () => {
			const long = Array.from({ length: 30 }, (_, i) => `Regel ${i} met wat tekst die doorloopt over de breedte van het veld`).join('\n');
			for (const [attrs, inner] of [['', ''], ['attachable', ''], ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']]) {
				const pane = await fixture<HTMLElement>(`<div style="width: 400px; --context-messenger-text-max-height: 200px"><nldd-message-composer ${attrs}>${inner}</nldd-message-composer></div>`);
				el = pane.querySelector('nldd-message-composer')!;
				await settle();
				el.focus();
				await settle();
				document.execCommand('insertText', false, long);
				for (let i = 0; i < 4; i++) await settle();
				const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor | null;
				const scroller = (editor as unknown as { view?: EditorView } | null)?.view?.scrollDOM ?? textarea(el);
				expect(stacked()).toBe(true);
				// All the way, so the fade at the end does not fall over the last line.
				expect(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop).toBeLessThan(1);
				cleanup(pane);
			}
			el = undefined as unknown as NLDDMessageComposer;
		});

		it('lays out no copy of a text that cannot fit, as every key would lay it out again', async () => {
			const pane = await fixture<HTMLElement>('<div style="width: 400px; --context-messenger-text-max-height: 2000px"><nldd-message-composer></nldd-message-composer></div>');
			el = pane.querySelector('nldd-message-composer')!;
			await settle();
			const copies = () => ['single-line-text-measure', 'beside-controls-text-measure'].map((name) => el.shadowRoot!.querySelector(`.message-composer__${name}`)!.textContent);
			el.focus();
			document.execCommand('insertText', false, Array.from({ length: 30 }, (_, i) => `Regel ${i}`).join('\n'));
			for (let i = 0; i < 4; i++) await settle();
			expect(stacked()).toBe(true);
			expect(copies()).toEqual(['', '']);
			el.value = 'Hallo';
			for (let i = 0; i < 4; i++) await settle();
			expect(copies()[0]).toBe('Hallo');
			expect(stacked()).toBe(false);
			cleanup(pane);
			el = undefined as unknown as NLDDMessageComposer;
		});

		it('measures again when only the height it may take changes, as when a keyboard opens', async () => {
			const pane = await fixture<HTMLElement>('<div style="width: 300px; --context-messenger-text-max-height: 2000px"><nldd-message-composer></nldd-message-composer></div>');
			el = pane.querySelector('nldd-message-composer')!;
			await settle();
			type(el, 'Hallo '.repeat(20));
			await settle();
			await settle();
			expect(stacked()).toBe(false);
			pane.style.setProperty('--context-messenger-text-max-height', '60px');
			await settle();
			await settle();
			await settle();
			expect(stacked()).toBe(true);
		});

		it('keeps the text beside the controls with 20rem for the text, until it would scroll', async () => {
			for (const inner of ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']) {
				const pane = await fixture<HTMLElement>(`<div style="width: 700px; --context-messenger-text-max-height: 120px"><nldd-message-composer attachable>${inner}<nldd-icon-button slot="end" icon="microphone" text="Dicteren"></nldd-icon-button></nldd-message-composer></div>`);
				el = pane.querySelector('nldd-message-composer')!;
				const write = async (text: string) => {
					el.value = text;
					for (let i = 0; i < 5; i++) await settle();
				};
				await write('Hallo '.repeat(30));
				expect(stacked()).toBe(false);
				expect(part('input-area').height).toBeGreaterThan(part('end').height);
				expect(part('end').bottom).toBeCloseTo(part('input-area').bottom, 0);
				await write('Hallo '.repeat(300));
				expect(stacked()).toBe(true);
				expect(part('input-area').width).toBeCloseTo(part('main').width, 0);
				await write('Hallo '.repeat(30));
				expect(stacked()).toBe(false);
				cleanup(pane);
			}
			el = undefined as unknown as NLDDMessageComposer;
		});

		it('draws the line at 20rem for the text, whatever width came before', async () => {
			await make(700);
			el.value = 'Hallo '.repeat(30);
			const settled = async (width: number) => {
				el.parentElement!.style.width = `${width}px`;
				for (let i = 0; i < 5; i++) await settle();
				return stacked();
			};
			await settled(700);
			const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(textarea(el));
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const around = 700 - part('input-area').width + parseFloat(paddingInlineStart) + parseFloat(paddingInlineEnd);
			const edge = 20 * rem + around;
			expect(await settled(edge - 3)).toBe(true);
			expect(await settled(edge + 3)).toBe(false);
			expect(await settled(edge - 3)).toBe(true);
			// Scrolling in the narrow one, the text is measured once there is room.
			el.value = 'Hallo '.repeat(400);
			expect(await settled(edge - 3)).toBe(true);
			expect(await settled(edge + 3)).toBe(true);
			el.value = 'Hallo '.repeat(30);
			expect(await settled(edge + 3)).toBe(false);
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

	it('completes a link address being typed in the editor before the send button sends it', async () => {
		el = await fixture<NLDDMessageComposer>('<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
		await waitForUpdate(el);
		const editor = el.querySelector('nldd-rich-text-editor')! as unknown as NLDDRichTextEditor & { view: EditorView };
		editor.value = '[site]()';
		await waitForUpdate(el);
		await waitForUpdate(editor);
		const at = editor.view.state.doc.length - 1;
		editor.view.dispatch({ changes: { from: at, insert: 'example.nl' }, selection: { anchor: at + 'example.nl'.length }, userEvent: 'input.type' });
		await waitForUpdate(el);
		const sent: string[] = [];
		el.addEventListener('send', (event) => sent.push((event as CustomEvent<{ value: string }>).detail.value));
		primaryButton(el).click();
		expect(sent).toEqual(['[site](https://example.nl)']);
	});

	it('takes the focus to its text when a form with it is not valid, also with an editor and attachable', async () => {
		for (const editor of ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']) {
			const form = await fixture<HTMLFormElement>(`<form><nldd-message-composer name="bericht" maxlength="5" attachable value="Te lange tekst">${editor}</nldd-message-composer><button>Verstuur</button></form>`);
			const composer = form.querySelector('nldd-message-composer')!;
			await waitForUpdate(composer);
			await waitForUpdate(composer);
			expect(form.reportValidity(), editor).toBe(false);
			const active = composer._editor ? composer._editor.shadowRoot!.activeElement : composer.shadowRoot!.activeElement;
			expect(active?.matches('.cm-content, textarea'), editor).toBe(true);
			cleanup(form);
		}
	});

	it('puts the caret after a draft that comes in with the editor, or that the app sets on it', async () => {
		for (const markup of [
			'<nldd-message-composer value="Mijn concept"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>',
			'<nldd-message-composer><nldd-rich-text-editor value="Mijn concept"></nldd-rich-text-editor></nldd-message-composer>',
			'<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>',
		]) {
			el = await fixture<NLDDMessageComposer>(markup);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor')! as unknown as NLDDRichTextEditor & { view: EditorView };
			if (!editor.value) {
				editor.value = 'Mijn concept';
				await waitForUpdate(el);
			}
			await waitForUpdate(editor);
			el.focus();
			expect(editor.view.state.selection.main.head, markup).toBe('Mijn concept'.length);
			cleanup(el);
		}
	});

	it('puts the caret after a text the app set, on focus() or Tab, and leaves it where the user put it', async () => {
		for (const editor of ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']) {
			const wrapper = await fixture<HTMLElement>(`<div><button>Voor</button><nldd-message-composer>${editor}</nldd-message-composer></div>`);
			el = wrapper as NLDDMessageComposer;
			const composer = wrapper.querySelector('nldd-message-composer')!;
			await waitForUpdate(composer);
			const caret = () => (editor ? (composer._editor as unknown as { view: EditorView }).view.state.selection.main.head : textarea(composer).selectionStart);
			composer.value = 'Ik stuur de offerte morgen op';
			await waitForUpdate(composer);
			if (editor) composer.focus();
			else {
				wrapper.querySelector('button')!.focus();
				await userEvent.tab();
			}
			expect(caret(), editor).toBe(composer.value.length);
			await userEvent.keyboard('{ArrowLeft}');
			wrapper.querySelector('button')!.focus();
			composer.focus();
			expect(caret(), editor).toBe(composer.value.length - 1);
			cleanup(wrapper);
		}
	});

	it('puts the caret back after a browser that puts it at the start on focus, as Safari does', async () => {
		const wrapper = await fixture<HTMLElement>('<div><button>Voor</button><nldd-message-composer></nldd-message-composer></div>');
		el = wrapper as NLDDMessageComposer;
		const composer = wrapper.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const field = textarea(composer);
		field.addEventListener('focus', () => queueMicrotask(() => field.setSelectionRange(0, 0)));
		const refocus = async (): Promise<void> => {
			wrapper.querySelector('button')!.focus();
			composer.focus();
			await frames(1);
		};
		composer.value = 'Ik stuur de offerte morgen op';
		await waitForUpdate(composer);
		await refocus();
		expect(field.selectionStart).toBe(composer.value.length);
		field.setSelectionRange(3, 7);
		await refocus();
		expect([field.selectionStart, field.selectionEnd]).toEqual([3, 7]);
		// A text the app sets forgets where the caret was in the old one.
		composer.value = 'Iets anders';
		await waitForUpdate(composer);
		await refocus();
		expect(field.selectionStart).toBe(composer.value.length);
	});

	it('puts the caret back on a focus after a press in the text while it had the focus', async () => {
		const wrapper = await fixture<HTMLElement>('<div><button>Voor</button><nldd-message-composer value="Ik stuur de offerte morgen op"></nldd-message-composer></div>');
		el = wrapper as NLDDMessageComposer;
		const composer = wrapper.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const field = textarea(composer);
		field.focus();
		field.setSelectionRange(5, 5);
		field.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		field.addEventListener('focus', () => queueMicrotask(() => field.setSelectionRange(0, 0)));
		wrapper.querySelector('button')!.focus();
		await userEvent.keyboard('{Tab}');
		await frames(2);
		expect([composer.shadowRoot!.activeElement, field.selectionStart]).toEqual([field, 5]);
	});

	it('forgets a press that turns into a scroll', async () => {
		const wrapper = await fixture<HTMLElement>('<div><button>Voor</button><nldd-message-composer value="Ik stuur de offerte morgen op"></nldd-message-composer></div>');
		el = wrapper as NLDDMessageComposer;
		const composer = wrapper.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const field = textarea(composer);
		field.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
		field.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true }));
		expect(composer._pressedAt).toBe(-Infinity);
	});

	it('leaves the caret at the start of the text where a press puts it', async () => {
		const wrapper = await fixture<HTMLElement>('<div><button>Voor</button><nldd-message-composer value="Ik stuur de offerte morgen op"></nldd-message-composer></div>');
		el = wrapper as NLDDMessageComposer;
		const composer = wrapper.querySelector('nldd-message-composer')!;
		await waitForUpdate(composer);
		const field = textarea(composer);
		wrapper.querySelector('button')!.focus();
		await page.elementLocator(field).click({ position: { x: 1, y: 10 } });
		await frames(2);
		expect([composer.shadowRoot!.activeElement, field.selectionStart]).toEqual([field, 0]);
	});

	it('keeps a new line clear of the fade at the bottom as you type in the middle of a long text', async () => {
		const unloadTokens = loadTokens();
		el = await fixture<NLDDMessageComposer>('<nldd-message-composer></nldd-message-composer>');
		el.value = Array.from({ length: 30 }, (_, i) => `Regel ${i}`).join('\n');
		await waitForUpdate(el);
		el.focus();
		await frames(2);
		const field = textarea(el);
		const { lineHeight, paddingTop } = getComputedStyle(field);
		const [line, top] = [parseFloat(lineHeight), parseFloat(paddingTop)];
		const end = field.value.split('\n').slice(0, 13).join('\n').length;
		field.setSelectionRange(end, end);
		// Line 12 stands just above the bottom edge, under the fade.
		field.scrollTop = top + 13 * line - field.clientHeight + 30;
		await userEvent.keyboard('{Shift>}{Enter}{/Shift}nieuw');
		await frames(2);
		const [bottom, height] = [top + 14 * line - field.scrollTop, field.clientHeight];
		unloadTokens();
		expect(bottom).toBeLessThanOrEqual(height - 20);
	});

	it('gets the focus back after the app disabled it, as while it sends', async () => {
		for (const editor of ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']) {
			el = await fixture<NLDDMessageComposer>(`<nldd-message-composer>${editor}</nldd-message-composer>`);
			await waitForUpdate(el);
			el.addEventListener('send', () => { el.disabled = true; });
			el.focus();
			await userEvent.keyboard('Eerste{Enter}');
			await frames(3);
			expect(el.disabled, editor).toBe(true);
			el.disabled = false;
			await frames(3);
			await userEvent.keyboard('nog iets');
			expect(el.value, editor).toBe('nog iets');
			cleanup(el);
		}
	});

	it('grows with its text up to ten lines, then scrolls', async () => {
		await loadTokens();
		el = await fixture<NLDDMessageComposer>('<div style="--context-messenger-text-max-height: 2000px"><nldd-message-composer></nldd-message-composer></div>');
		el = el.querySelector('nldd-message-composer')! as NLDDMessageComposer;
		await waitForUpdate(el);
		const one = textarea(el).getBoundingClientRect().height;
		const line = parseFloat(getComputedStyle(textarea(el)).lineHeight);
		const lines = (count: number) => Array.from({ length: count }, (_, i) => `Regel ${i + 1}`).join('\n');
		el.value = lines(10);
		await waitForUpdate(el);
		expect(textarea(el).getBoundingClientRect().height).toBeCloseTo(one + 9 * line, 0);
		expect(textarea(el).scrollHeight).toBeLessThanOrEqual(textarea(el).clientHeight + 1);
		el.value = lines(20);
		await waitForUpdate(el);
		expect(textarea(el).getBoundingClientRect().height).toBeCloseTo(one + 9 * line, 0);
		expect(textarea(el).scrollHeight).toBeGreaterThan(textarea(el).clientHeight);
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

	it('sizes and disables its own paperclip, and says when a control had a size of its own', async () => {
		el = await fixture('<nldd-message-composer attachable disabled></nldd-message-composer>');
		await waitForUpdate(el);
		const paperclip = el.shadowRoot!.querySelector('.message-composer__attach-button nldd-icon-button')!;
		expect([paperclip.getAttribute('size'), paperclip.hasAttribute('disabled')]).toEqual(['sm', true]);
		expect(el.matches(':state(own-button-size-overwritten)')).toBe(false);
		el.insertAdjacentHTML('beforeend', '<nldd-icon-button slot="end" size="md" icon="microphone" text="Dicteer"></nldd-icon-button>');
		await waitForUpdate(el);
		expect(el.matches(':state(own-button-size-overwritten)')).toBe(true);
	});

	describe('with an nldd-rich-text-editor', () => {
		const TOOLBAR = `
			<nldd-toolbar slot="formatting-toolbar" accessible-label="Opmaak">
				<nldd-toolbar-item slot="start">
					<nldd-toggle-button rich-text-editor-command="bold" variant="icon" icon="bold" accessible-label="Vet"></nldd-toggle-button>
					<nldd-menu-item slot="overflow" type="checkbox" rich-text-editor-command="bold" text="Vet"></nldd-menu-item>
				</nldd-toolbar-item>
			</nldd-toolbar>
		`;

		it('sends no pair pressed on and left empty, and keeps the stop button for it', async () => {
			el = await fixture('<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView; toggleBold(): void };
			const sent = vi.fn();
			el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
			const icon = () => el.shadowRoot!.querySelector('.message-composer__primary-button nldd-icon-button, .message-composer__primary-button nldd-button')?.getAttribute('icon');
			editor.focus();
			editor.toggleBold();
			await waitForUpdate(el);
			expect([el.value, el._canSend]).toEqual(['****', false]);
			el.waiting = true;
			await waitForUpdate(el);
			expect(icon()).toBe('stop-filled');
			el.waiting = false;
			await waitForUpdate(el);
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			expect(sent).not.toHaveBeenCalled();
			editor.view.dispatch({ changes: { from: 0, to: editor.view.state.doc.length, insert: 'Hoi ' }, selection: { anchor: 4 }, userEvent: 'input.type' });
			editor.toggleBold();
			await waitForUpdate(el);
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			expect(sent.mock.calls.map(([value]) => value.trim())).toEqual(['Hoi']);
		});

		it('takes an empty pair away when the focus leaves the composer, so it closes and the app gets no markers', async () => {
			const host = await fixture<HTMLDivElement>(`<div><nldd-message-composer>${TOOLBAR}<nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer><button>Elders</button></div>`);
			el = host.querySelector('nldd-message-composer')!;
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView; toggleBold(): void };
			const inputs: string[] = [];
			el.addEventListener('input', () => inputs.push(el.value));
			editor.focus();
			editor.toggleBold();
			await waitForUpdate(el);
			expect(el.value).toBe('****');
			host.querySelector('button')!.focus();
			await new Promise((resolve) => setTimeout(resolve, 50));
			await waitForUpdate(el);
			expect(el.value).toBe('');
			expect(inputs.at(-1)).toBe('');
			expect(el._showsToolbar).toBe(false);
			cleanup(host);
		});

		it('counts the text as it is sent, without a pair pressed on and left empty', async () => {
			el = await fixture('<nldd-message-composer maxlength="10"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView; toggleBold(): void };
			editor.focus();
			editor.view.dispatch({ changes: { from: 0, insert: 'Hallo hoi ' }, selection: { anchor: 10 }, userEvent: 'input.type' });
			editor.toggleBold();
			await waitForUpdate(el);
			expect(el.value).toBe('Hallo hoi ****');
			expect(el._count.tooLong).toBe(false);
			expect(editor.invalid).toBe(false);
		});

		it('leaves the text as it is on a press that sends nothing, and tidies it on one that does', async () => {
			el = await fixture('<nldd-message-composer maxlength="12"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView };
			const sent: string[] = [];
			el.addEventListener('send', (event) => sent.push((event as CustomEvent<{ value: string }>).detail.value));
			editor.focus();
			editor.view.dispatch({ changes: { from: 0, insert: 'Te lange tekst\n- ' }, selection: { anchor: 17 }, userEvent: 'input.type' });
			await waitForUpdate(el);
			primaryButton(el).click();
			expect([sent, editor.value]).toEqual([[], 'Te lange tekst\n- ']);
			editor.view.dispatch({ changes: { from: 0, to: 9 }, userEvent: 'delete' });
			await waitForUpdate(el);
			primaryButton(el).click();
			expect(sent).toEqual(['tekst']);
		});

		it('leaves the text as it is on an Enter that sends nothing, and tidies it on one that does', async () => {
			el = await fixture('<nldd-message-composer maxlength="12"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView };
			const sent: string[] = [];
			el.addEventListener('send', (event) => sent.push((event as CustomEvent<{ value: string }>).detail.value));
			editor.focus();
			editor.view.dispatch({ changes: { from: 0, insert: 'Te lange tekst\n- ' }, selection: { anchor: 17 }, userEvent: 'input.type' });
			await waitForUpdate(el);
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			expect([sent, editor.value]).toEqual([[], 'Te lange tekst\n- ']);
			editor.view.dispatch({ changes: { from: 0, to: 9 }, userEvent: 'delete' });
			await waitForUpdate(el);
			pressEnter(editor.view.contentDOM);
			expect(sent).toEqual(['tekst']);
		});

		it('sends no pairs pressed on and left empty, nested or code', async () => {
			el = await fixture('<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView; toggleBold(): void; toggleItalic(): void; toggleInlineCode(): void };
			const sent = vi.fn();
			el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
			editor.focus();
			editor.view.dispatch({ changes: { from: 0, insert: 'Hoi ' }, selection: { anchor: 4 }, userEvent: 'input.type' });
			editor.toggleBold();
			editor.toggleItalic();
			await waitForUpdate(el);
			expect(el._canSend).toBe(true);
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			editor.toggleInlineCode();
			await waitForUpdate(el);
			expect(el._canSend).toBe(false);
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			expect(sent.mock.calls.map(([value]) => value.trim())).toEqual(['Hoi']);
		});

		it('does not bring a sent text back with undo', async () => {
			el = await fixture('<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView; runCommand(name: string): void };
			editor.view.dispatch({ changes: { from: 0, insert: 'Eerste bericht' }, userEvent: 'input.type' });
			await waitForUpdate(el);
			editor.focus();
			pressEnter(editor.view.contentDOM);
			await waitForUpdate(el);
			await editor.updateComplete;
			expect(el.value).toBe('');
			editor.runCommand('undo');
			await waitForUpdate(el);
			expect(el.value).toBe('');
		});

		it('shows the formatting toolbar while the focus is in it, in a menu it opened, or while there is text', async () => {
			el = await fixture(`
				<div>
					<button>Voor</button>
					<nldd-message-composer>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
					<div popover>
						<button>Kop 2</button>
					</div>
				</div>
			`);
			const composer = el.querySelector('nldd-message-composer')!;
			const toolbar = () => composer.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!;
			await waitForUpdate(composer);
			expect(toolbar().hasAttribute('hidden')).toBe(true);
			expect(el.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
			composer.focus();
			await waitForUpdate(composer);
			expect(toolbar().hasAttribute('hidden')).toBe(false);
			// A menu of the toolbar that stands elsewhere keeps it.
			const popover = el.querySelector<HTMLElement>('[popover]')!;
			popover.showPopover();
			popover.querySelector('button')!.focus();
			await waitForUpdate(composer);
			expect(toolbar().hasAttribute('hidden')).toBe(false);
			el.querySelector<HTMLElement>(':scope > button')!.focus();
			popover.hidePopover();
			await waitForUpdate(composer);
			expect(toolbar().hasAttribute('hidden')).toBe(true);
			// With a draft in it, it stays.
			composer.value = 'Een concept';
			await waitForUpdate(composer);
			expect(toolbar().hasAttribute('hidden')).toBe(false);
		});

		it('hides the formatting toolbar when the focus goes nowhere, as with blur() or a phone that hides its keyboard', async () => {
			el = await fixture(`<nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor>${TOOLBAR}</nldd-message-composer>`);
			await waitForUpdate(el);
			const toolbar = () => el.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!;
			el.focus();
			await waitForUpdate(el);
			expect(toolbar().hasAttribute('hidden')).toBe(false);
			(el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView }).view.contentDOM.blur();
			await vi.waitFor(() => expect(toolbar().hasAttribute('hidden')).toBe(true));
		});

		it('stays open while the caret is in the text, also after a selection dragged out of it ends in a click elsewhere', async () => {
			el = await fixture(`<div><nldd-message-composer><nldd-rich-text-editor></nldd-rich-text-editor>${TOOLBAR}</nldd-message-composer><p>Elders</p></div>`);
			const composer = el.querySelector('nldd-message-composer')!;
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView };
			const hidden = () => composer.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden');
			await waitForUpdate(composer);
			composer.focus();
			composer.value = '````';
			await waitForUpdate(composer);
			el.querySelector('p')!.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
			editor.view.dispatch({ changes: { from: 0, to: editor.view.state.doc.length }, userEvent: 'delete' });
			editor.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			await waitForUpdate(composer);
			expect([composer.value, hidden()]).toEqual(['', false]);
		});

		it('stays open in a popover of controls elsewhere, also on a press beside them, until a press elsewhere', async () => {
			el = await fixture(`
				<div>
					<nldd-message-composer>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
					<div popover>
						<nldd-icon-button icon="bold" text="Vet"></nldd-icon-button>
						<nldd-icon-button icon="italic" text="Cursief"></nldd-icon-button>
					</div>
				</div>
			`);
			const composer = el.querySelector('nldd-message-composer')!;
			const hidden = () => composer.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden');
			await waitForUpdate(composer);
			composer.focus();
			await waitForUpdate(composer);
			expect(hidden()).toBe(false);
			const popover = el.querySelector<HTMLElement>('[popover]')!;
			popover.showPopover();
			const button = popover.querySelector<HTMLElement>('nldd-icon-button')!;
			await waitForUpdate(button);
			button.focus();
			await waitForUpdate(composer);
			// The focus is in the shadow root of the button, in the popover.
			expect(hidden()).toBe(false);
			// From one control in it to the next.
			popover.querySelectorAll<HTMLElement>('nldd-icon-button')[1].focus();
			await waitForUpdate(composer);
			expect(hidden()).toBe(false);
			// A press on its padding takes the focus to nowhere, and leaves the
			// popover open.
			let inner: Element | null = document.activeElement;
			while (inner?.shadowRoot?.activeElement) inner = inner.shadowRoot.activeElement;
			(inner as HTMLElement).blur();
			await new Promise((resolve) => setTimeout(resolve, 10));
			await waitForUpdate(composer);
			expect(hidden()).toBe(false);
			popover.click();
			await waitForUpdate(composer);
			expect(hidden()).toBe(false);
			popover.hidePopover();
			document.body.click();
			await waitForUpdate(composer);
			expect(hidden()).toBe(true);
		});

		const isHidden = (composer: NLDDMessageComposer) => composer.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden');

		it('stays open in an nldd-sheet that a control opened, and gets the focus back', async () => {
			el = await fixture(`
				<div>
					<nldd-message-composer>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
					<nldd-sheet accessible-label="Link">
						<input>
					</nldd-sheet>
				</div>
			`);
			const composer = el.querySelector('nldd-message-composer')!;
			await waitForUpdate(composer);
			composer.focus();
			await waitForUpdate(composer);
			const control = el.querySelector<HTMLElement>('nldd-toolbar nldd-icon-button, nldd-toolbar nldd-toggle-button')!;
			control.focus();
			await waitForUpdate(composer);
			const sheet = el.querySelector('nldd-sheet')!;
			sheet.show();
			await waitForUpdate(sheet);
			// WebKit gives the focus to the dialog, in the shadow root of the sheet.
			sheet.shadowRoot!.querySelector('dialog')!.focus();
			await waitForUpdate(composer);
			expect(isHidden(composer)).toBe(false);
			sheet.querySelector('input')!.focus();
			await waitForUpdate(composer);
			expect(isHidden(composer)).toBe(false);
			sheet.hide();
			await vi.waitFor(() => expect(sheet.shadowRoot!.querySelector('dialog')!.open).toBe(false));
			await waitForUpdate(composer);
			expect(isHidden(composer)).toBe(false);
			expect(document.activeElement).toBe(control);
		});

		it('takes an editor that gets its class later, as with the autoloader, and keeps to the plain field until then', async () => {
			el = await fixture(`<nldd-message-composer>${TOOLBAR}</nldd-message-composer>`);
			await waitForUpdate(el);
			const wrapper = el.parentElement!;
			el.remove();
			// Out of the page an element from another document stays without its class.
			const editor = document.implementation.createHTMLDocument().createElement('nldd-rich-text-editor') as NLDDRichTextEditor;
			el.append(editor);
			await waitForUpdate(el);
			expect('addController' in editor).toBe(false);
			expect([el.value, el._editor, textarea(el) !== null]).toEqual(['', null, true]);
			wrapper.append(el);
			await vi.waitFor(() => expect(el._editor).toBe(editor));
			await waitForUpdate(el);
			expect(textarea(el)).toBeNull();
			editor.value = 'Concept';
			await vi.waitFor(() => expect(el.value).toBe('Concept'));
		});

		it('does not go on looking for an editor that never gets its class', async () => {
			el = await fixture('<nldd-message-composer></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = document.implementation.createHTMLDocument().createElement('nldd-rich-text-editor') as NLDDRichTextEditor;
			const find = vi.spyOn(EmbeddedEditorController, 'find').mockReturnValue(editor);
			const whenDefined = customElements.whenDefined.bind(customElements);
			let waits = 0;
			// Capped: without an end it would hang the page.
			const waiting = vi.spyOn(customElements, 'whenDefined').mockImplementation((tag) => (++waits > 20 ? new Promise(() => {}) : whenDefined(tag)));
			try {
				el._takeEditor();
				await new Promise((resolve) => setTimeout(resolve, 20));
				expect(waits).toBe(1);
				expect([el._editor, textarea(el) !== null]).toEqual([null, true]);
			} finally {
				find.mockRestore();
				waiting.mockRestore();
			}
		});

		it('takes a focus() from before the first render, with and without an editor', async () => {
			for (const editor of ['', '<nldd-rich-text-editor></nldd-rich-text-editor>']) {
				const wrapper = document.createElement('div');
				wrapper.innerHTML = `<nldd-message-composer>${editor}</nldd-message-composer>`;
				document.body.append(wrapper);
				const composer = wrapper.querySelector('nldd-message-composer')!;
				composer.focus();
				await vi.waitFor(() => expect(composer.matches(':focus-within')).toBe(true));
				if (editor) expect(document.activeElement).toBe(composer.querySelector('nldd-rich-text-editor'));
				else expect(composer.shadowRoot!.activeElement).toBe(textarea(composer));
				wrapper.remove();
			}
		});

		it('moves the focus along with the text when an editor comes in', async () => {
			el = await fixture('<nldd-message-composer></nldd-message-composer>');
			await waitForUpdate(el);
			el.focus();
			type(el, 'Hallo');
			await waitForUpdate(el);
			const editor = document.createElement('nldd-rich-text-editor');
			el.append(editor);
			await vi.waitFor(() => expect(document.activeElement).toBe(editor));
			expect(editor.value).toBe('Hallo');
			expect((editor as unknown as { view: EditorView }).view.state.selection.main.head).toBe(5);
		});

		it('leaves the focus where it is when an editor comes in while it is elsewhere', async () => {
			el = await fixture('<nldd-message-composer></nldd-message-composer>');
			await waitForUpdate(el);
			el.append(document.createElement('nldd-rich-text-editor'));
			await waitForUpdate(el);
			await frames(3);
			expect(document.activeElement).toBe(document.body);
		});

		it('takes a press beside the controls of the formatting toolbar to the text, not one on a control', async () => {
			el = await fixture(`
				<nldd-message-composer style="width: 600px">
					<nldd-rich-text-editor></nldd-rich-text-editor>
					${TOOLBAR}
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			el.focus();
			await waitForUpdate(el);
			const press = (target: Element): boolean => {
				const event = new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true, button: 0 });
				target.dispatchEvent(event);
				dispatchEvent(new PointerEvent('pointerup'));
				return event.defaultPrevented;
			};
			const toolbar = el.querySelector('nldd-toolbar')!;
			expect(press(toolbar.shadowRoot!.querySelector('.toolbar__items')!)).toBe(true);
			const control = toolbar.querySelector('nldd-icon-button, nldd-toggle-button')!;
			expect(press(control.shadowRoot!.querySelector('button')!)).toBe(false);
		});

		it('forgets the focus of an editor that is taken out or moves, also when no focusout says so', async () => {
			// Safari fires none for what leaves the page.
			const silence = (event: Event): void => event.stopImmediatePropagation();
			for (const leave of ['remove', 'move'] as const) {
				el = await fixture(`
					<nldd-message-composer>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
				`);
				await waitForUpdate(el);
				el.focus();
				await waitForUpdate(el);
				expect([el._editorTextFocused, el._focusWithin]).toEqual([true, true]);
				addEventListener('focusout', silence, true);
				if (leave === 'remove') el.querySelector('nldd-rich-text-editor')!.remove();
				else el.parentElement!.append(el);
				removeEventListener('focusout', silence, true);
				await waitForUpdate(el);
				expect(el._editorTextFocused).toBe(false);
				cleanup(el);
			}
		});

		it('in a popover or dialog itself, closes when the focus goes to another control in it', async () => {
			for (const overlay of ['div popover', 'dialog']) {
				const tag = overlay.split(' ')[0];
				el = await fixture(`
					<div>
						<${overlay}>
							<button>Sluit</button>
							<nldd-message-composer>
								<nldd-rich-text-editor></nldd-rich-text-editor>
								${TOOLBAR}
							</nldd-message-composer>
						</${tag}>
					</div>
				`);
				const surface = el.querySelector<HTMLElement>(tag)!;
				if (surface instanceof HTMLDialogElement) surface.show();
				else surface.showPopover();
				const composer = el.querySelector('nldd-message-composer')!;
				const hidden = () => composer.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden');
				await waitForUpdate(composer);
				composer.focus();
				await waitForUpdate(composer);
				expect(hidden()).toBe(false);
				surface.querySelector('button')!.focus();
				await waitForUpdate(composer);
				expect(hidden()).toBe(true);
				cleanup(el);
			}
		});

		it('tabs from start to the text, then to the formatting toolbar the text showed, then to end', async () => {
			el = await fixture(`
				<nldd-message-composer attachable>
					<nldd-rich-text-editor></nldd-rich-text-editor>
					${TOOLBAR}
					<nldd-icon-button slot="end" icon="microphone" text="Dicteer"></nldd-icon-button>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const deepActive = (): Element | null => {
				let active: Element | null = document.activeElement;
				while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
				return active;
			};
			const within = (host: Element | null) => {
				const active = deepActive();
				let node: Node | null = active;
				while (node) {
					if (node === host) return true;
					node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
				}
				return false;
			};
			el.shadowRoot!.querySelector<HTMLElement>('.message-composer__start nldd-icon-button, .message-composer__start nldd-button')!.focus();
			await userEvent.keyboard('{Tab}');
			await waitForUpdate(el);
			expect(within(el.querySelector('nldd-rich-text-editor'))).toBe(true);
			await userEvent.keyboard('{Tab}');
			await waitForUpdate(el);
			expect(within(el.querySelector('nldd-toolbar'))).toBe(true);
			await userEvent.keyboard('{Tab}');
			await waitForUpdate(el);
			expect(within(el.querySelector('nldd-icon-button[slot="end"]'))).toBe(true);
		});

		it('opens for the text, not for a control: a focus there leaves it as it is', async () => {
			el = await fixture(`
				<nldd-message-composer attachable>
					<nldd-rich-text-editor></nldd-rich-text-editor>
					${TOOLBAR}
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const hidden = () => el.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden');
			const paperclip = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__start nldd-icon-button, .message-composer__start nldd-button')!;
			paperclip.focus();
			await waitForUpdate(el);
			expect(hidden()).toBe(true);
			expect(el.shadowRoot!.querySelector('.message-composer')!.classList.contains('is-stacked')).toBe(false);
			el.focus();
			await waitForUpdate(el);
			expect(hidden()).toBe(false);
			// From the text to the paperclip: open it stays, so it does not move away.
			paperclip.focus();
			await waitForUpdate(el);
			expect(hidden()).toBe(false);
			document.body.click();
			await waitForUpdate(el);
			expect(hidden()).toBe(true);
		});

		it('hands the controls of the formatting toolbar to the editor, and takes them back', async () => {
			el = await fixture(`
				<nldd-message-composer value="Hallo">
					<nldd-rich-text-editor></nldd-rich-text-editor>
					${TOOLBAR}
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			await editor.updateComplete;
			const bold = el.querySelector('nldd-toggle-button')!;
			editor.focus();
			bold.shadowRoot!.querySelector('button')!.click();
			await editor.updateComplete;
			const bolded = editor.value;
			expect(bolded).toContain('**');
			editor.remove();
			// Taken out, it lets go of the pair it would forget.
			expect(editor.value).toBe('Hallo');
			bold.shadowRoot!.querySelector('button')!.click();
			expect(editor.value).toBe('Hallo');
			await waitForUpdate(el);
			// Without an editor there is nothing to format.
			el.focus();
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden')).toBe(true);
		});

		it('takes the place of the textarea and sets the editor up', async () => {
			el = await fixture(`
				<nldd-message-composer accessible-label="Bericht" placeholder="Schrijf een bericht">
					<nldd-rich-text-editor></nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			await editor.updateComplete;
			expect(el.shadowRoot!.querySelector('textarea')).toBeNull();
			expect(editor.embedded).toBe(true);
			expect(editor.enterSends).toBe(true);
			expect(editor.rows).toBe(1);
			expect(editor.maxRows).toBe(10);
			expect(editor.accessibleLabel).toBe('Bericht');
			expect(editor.placeholder).toBe('Schrijf een bericht');
		});

		it('sets a toolbar put in later to sm, also one the app left in the editor', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-rich-text-editor>
						<nldd-toolbar slot="toolbar" accessible-label="Opmaak"></nldd-toolbar>
					</nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			expect(el.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
			const later = Object.assign(document.createElement('nldd-toolbar'), { slot: 'formatting-toolbar' });
			el.append(later);
			await waitForUpdate(el);
			expect(later.getAttribute('size')).toBe('sm');
		});

		it('passes on that its placeholder or name went, and leaves those of the editor itself', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer placeholder="Typ" accessible-label="Bericht"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			expect([editor.placeholder, editor.accessibleLabel]).toEqual(['Typ', 'Bericht']);
			el.placeholder = '';
			el.accessibleLabel = '';
			await waitForUpdate(el);
			expect([editor.placeholder, editor.accessibleLabel]).toEqual(['', '']);
			editor.placeholder = 'Van de app';
			el.placeholder = 'Typ';
			editor.placeholder = 'Van de app';
			await waitForUpdate(el);
			editor.placeholder = 'Van de app';
			el.placeholder = '';
			await waitForUpdate(el);
			expect(editor.placeholder).toBe('Van de app');
		});

		it('keeps rows and max-rows the app set on the editor', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-rich-text-editor rows="3" max-rows="5"></nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			expect(editor.rows).toBe(3);
			expect(editor.maxRows).toBe(5);
		});

		it('rings the composer for focus in the text, not for a control in the toolbar', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-rich-text-editor></nldd-rich-text-editor>
					${TOOLBAR}
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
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
					<nldd-rich-text-editor></nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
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
				<nldd-message-composer maxlength="10">
					<nldd-rich-text-editor></nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			expect(frame(el).classList.contains('has-editor')).toBe(true);
			editor.remove();
			await waitForUpdate(el);
			expect(frame(el).classList.contains('has-editor')).toBe(false);
			expect(editor.describedByParts).toEqual([]);
			document.body.append(editor);
			editor.value = 'Elders';
			await editor.updateComplete;
			await el.updateComplete;
			expect(el.value).toBe('');
			editor.remove();
		});

		describe('lays out', () => {
			let unloadTokens: () => void;
			beforeEach(() => { unloadTokens = loadTokens(); });
			afterEach(() => unloadTokens());

			const settle = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
			const stacked = (composer: Element) => composer.shadowRoot!.querySelector('.message-composer')!.classList.contains('is-stacked');

			it('with controls: one row while empty and without focus, stacked with the toolbar', async () => {
				el = await fixture(`
					<nldd-message-composer attachable>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
				`);
				await waitForUpdate(el);
				expect(stacked(el)).toBe(false);
				el.focus();
				await waitForUpdate(el);
				expect(stacked(el)).toBe(true);
				// A press elsewhere takes the focus out of the text first.
				(el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor & { view: EditorView }).view.contentDOM.blur();
				document.body.click();
				await vi.waitFor(() => expect(stacked(el)).toBe(false));
			});

			it('without a toolbar: one row on focus, stacked once the text needs a second line beside the controls', async () => {
				const pane = await fixture<HTMLElement>(`
					<div style="width: 360px">
						<nldd-message-composer attachable>
							<nldd-rich-text-editor></nldd-rich-text-editor>
						</nldd-message-composer>
					</div>
				`);
				el = pane.querySelector('nldd-message-composer')!;
				const composer = el;
				await waitForUpdate(composer);
				composer.focus();
				await waitForUpdate(composer);
				await settle();
				expect(stacked(composer)).toBe(false);
				composer.value = 'Kort';
				await waitForUpdate(composer);
				await settle();
				expect(stacked(composer)).toBe(false);
				const area = composer.shadowRoot!.querySelector<HTMLElement>('.message-composer__input-area')!;
				const beside = [getComputedStyle(area).paddingInlineStart, getComputedStyle(area).paddingInlineEnd].join(' ');
				composer.value = 'De offerte van de dakisolatie staat in de bijlage, met een foto van het dak erbij';
				await waitForUpdate(composer);
				await settle();
				await settle();
				expect(stacked(composer)).toBe(true);
				// Measured beside the controls, also while it stands above them: this
				// fits on one line at the full width, not beside them.
				composer.value = 'De offerte van de dakisolatie staat in';
				await waitForUpdate(composer);
				await settle();
				await settle();
				expect(stacked(composer)).toBe(true);
				// With the padding it has there, not the one it has above them.
				const padding = () => [getComputedStyle(area).paddingInlineStart, getComputedStyle(area).paddingInlineEnd].join(' ');
				const above = padding();
				composer._setBesideWidth(composer._roomBeside(), true);
				expect(padding()).toBe(beside);
				expect(padding()).not.toBe(above);
				composer._setBesideWidth(null, true);
				expect(padding()).toBe(above);
				// A heading makes the line taller, not a second one. A short one, as
				// it has to fit beside the controls in a wide fallback font too.
				composer.value = '# Kop';
				await waitForUpdate(composer);
				await settle();
				await settle();
				expect(stacked(composer)).toBe(false);
				// Both on one line at the full width, so nothing changes size when
				// the app sets the shorter one.
				composer.value = 'De offerte van de dakisolatie staat in';
				await settle();
				await settle();
				expect(stacked(composer)).toBe(true);
				composer.value = 'Akkoord';
				await settle();
				await settle();
				expect(stacked(composer)).toBe(false);
			});

			it('with no-collapse: the toolbar and the row of controls, also empty and without focus', async () => {
				el = await fixture(`
					<nldd-message-composer attachable no-collapse>
						<nldd-rich-text-editor></nldd-rich-text-editor>
						${TOOLBAR}
					</nldd-message-composer>
				`);
				await waitForUpdate(el);
				expect(stacked(el)).toBe(true);
				expect(el.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden')).toBe(false);
				el.noCollapse = false;
				await waitForUpdate(el);
				expect(stacked(el)).toBe(false);
				expect(el.shadowRoot!.querySelector('.message-composer__formatting-toolbar')!.hasAttribute('hidden')).toBe(true);
			});

			it('with only the send button: beside it until the text would scroll there, and back as soon as it would not', async () => {
				const pane = await fixture<HTMLElement>(`
					<div style="width: 320px; --context-messenger-text-max-height: 120px">
						<nldd-message-composer>
							<nldd-rich-text-editor></nldd-rich-text-editor>
							${TOOLBAR}
						</nldd-message-composer>
					</div>
				`);
				el = pane.querySelector('nldd-message-composer')!;
				const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
				await waitForUpdate(el);
				el.focus();
				await waitForUpdate(el);
				expect(stacked(el)).toBe(false);
				const send = () => el.shadowRoot!.querySelector('.message-composer__primary-button')!.getBoundingClientRect();
				const text = () => el.shadowRoot!.querySelector('.message-composer__input-area')!.getBoundingClientRect();
				editor.value = 'Hallo';
				await editor.updateComplete;
				await settle();
				await settle();
				expect(stacked(el)).toBe(false);
				expect(send().left).toBeGreaterThanOrEqual(text().right - 1);
				// Long enough to scroll beside the button.
				editor.value = Array.from({ length: 8 }, (_, i) => `Regel ${i}`).join('\n\n');
				await editor.updateComplete;
				for (let i = 0; i < 4; i++) await settle();
				expect(stacked(el)).toBe(true);
				expect(send().top).toBeGreaterThanOrEqual(text().bottom - 1);
				// Short again: back beside it, and it stays there.
				editor.value = 'Hallo';
				await editor.updateComplete;
				for (let i = 0; i < 4; i++) await settle();
				expect(stacked(el)).toBe(false);
				for (let i = 0; i < 4; i++) await settle();
				expect(stacked(el)).toBe(false);
			});
		});

		it('sends the editor text when the editor asks, and empties both', async () => {
			el = await fixture(`
				<nldd-message-composer>
					<nldd-rich-text-editor></nldd-rich-text-editor>
				</nldd-message-composer>
			`);
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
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

	describe('with attachments', () => {
		const withFiles = (...names: string[]) => `<nldd-message-composer>${names.map((name) => `<nldd-attachment slot="attachments" text="${name}" dismissible></nldd-attachment>`).join('')}</nldd-message-composer>`;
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
			attachment.slot = 'attachments';
			el.append(attachment);
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(false);
			attachment.remove();
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(true);
		});

		it('leaves the focus alone after it moved in the page', async () => {
			el = await fixture('<nldd-message-composer><button slot="top">Vraag</button></nldd-message-composer>');
			await waitForUpdate(el);
			const button = el.querySelector('button')!;
			// @ts-expect-error lib.dom lacks focusVisible
			button.focus({ focusVisible: true });
			const wrapper = el.parentElement!;
			const elsewhere = document.createElement('div');
			wrapper.append(elsewhere);
			elsewhere.append(el);
			button.remove();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBeNull();
		});

		it('does not count what else is in top', async () => {
			el = await fixture('<nldd-message-composer><nldd-container slot="top"><button>Vraag</button></nldd-container></nldd-message-composer>');
			await waitForUpdate(el);
			expect(frame(el).classList.contains('is-empty')).toBe(true);
		});

		it('makes them a list, and lets go of one that leaves', async () => {
			el = await fixture(withFiles('a.pdf', 'b.pdf'));
			await waitForUpdate(el);
			const row = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__attachments')!;
			expect(row.getAttribute('role')).toBe('list');
			const [first, second] = el.querySelectorAll('nldd-attachment');
			expect(first.getAttribute('role')).toBe('listitem');
			const message = document.createElement('div');
			message.append(first);
			await waitForUpdate(el);
			expect(first.hasAttribute('role')).toBe(false);
			expect(second.getAttribute('role')).toBe('listitem');
			second.remove();
			await waitForUpdate(el);
			expect(row.hidden).toBe(true);
		});

		it('keeps them in one row, and scrolls one that comes later into view', async () => {
			await loadTokens();
			el = await fixture(withFiles('a.pdf', 'b.pdf', 'c.pdf'));
			el.style.width = '320px';
			await waitForUpdate(el);
			const row = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__attachments')!;
			const high = row.offsetHeight;
			expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
			expect(row.scrollLeft).toBe(0);
			const late = document.createElement('nldd-attachment');
			late.text = 'd.pdf';
			late.slot = 'attachments';
			el.append(late);
			await vi.waitFor(() => expect(late.getBoundingClientRect().right).toBeLessThanOrEqual(row.getBoundingClientRect().right), 3000);
			expect(row.scrollLeft).toBeGreaterThan(0);
			expect(row.offsetHeight).toBe(high);
		});

		it('shows no fade once everything fits again', async () => {
			await loadTokens();
			el = await fixture(withFiles('a.pdf', 'b.pdf'));
			el.style.width = '320px';
			await waitForUpdate(el);
			const row = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__attachments')!;
			const fade = () => getComputedStyle(row).getPropertyValue('--_scroll-fade-start');
			row.scrollLeft = row.scrollWidth;
			await vi.waitFor(() => expect(fade()).not.toBe('0px'));
			el.querySelector('nldd-attachment')!.remove();
			await vi.waitFor(() => expect(fade()).toBe('0px'));
		});

		it('moves focus to the next attachment, then to the field', async () => {
			el = await fixture(withFiles('a.pdf', 'b.pdf'));
			await waitForUpdate(el);
			const [first, second] = el.querySelectorAll<HTMLElement>('nldd-attachment');
			// The focus moves on only after the keyboard. A modifier alone does not
			// count for Chrome, after a click in an earlier test.
			await userEvent.keyboard('{Tab}');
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

		it('moves focus to the next attachment also when the app removes it from the attachment itself', async () => {
			el = await fixture(withFiles('a.pdf', 'b.pdf'));
			await waitForUpdate(el);
			const [first, second] = el.querySelectorAll<HTMLElement>('nldd-attachment');
			// The focus moves on only after the keyboard. A modifier alone does not
			// count for Chrome, after a click in an earlier test.
			await userEvent.keyboard('{Tab}');
			first.focus();
			// As `hx-on:dismiss="this.remove()"` does.
			first.addEventListener('dismiss', () => first.remove());
			cross(first).click();
			await waitForUpdate(el);
			expect(document.activeElement).toBe(second);
		});

		it('moves focus to the cross of the next attachment, also when its name is cut', async () => {
			await loadTokens();
			el = await fixture(withFiles('Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf', 'Besluit warmtepomp met bijlagen en tekeningen, versie 2.pdf'));
			el.style.width = '320px';
			await waitForUpdate(el);
			const [first, second] = el.querySelectorAll('nldd-attachment');
			await vi.waitFor(() => expect(second.shadowRoot!.querySelector<HTMLElement>('.attachment__main')!.tabIndex).toBe(0));
			el.addEventListener('dismiss', (event) => (event.target as HTMLElement).remove());
			cross(first).focus();
			cross(first).click();
			await waitForUpdate(el);
			expect(second.shadowRoot!.activeElement).toBe(cross(second));
		});

		it('moves focus past an attachment that has nothing to focus', async () => {
			el = await fixture('<nldd-message-composer><nldd-attachment slot="attachments" text="a.pdf" dismissible></nldd-attachment><nldd-attachment slot="attachments" text="b.pdf" loading></nldd-attachment></nldd-message-composer>');
			await waitForUpdate(el);
			const first = el.querySelector('nldd-attachment')!;
			await userEvent.keyboard('{Tab}');
			first.focus();
			el.addEventListener('dismiss', (event) => (event.target as HTMLElement).remove());
			cross(first).click();
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		});

		it('leaves them out of reach while disabled', async () => {
			el = await fixture(withFiles('a.pdf'));
			el.disabled = true;
			await waitForUpdate(el);
			el.querySelector('nldd-attachment')!.focus();
			expect(document.activeElement).toBe(document.body);
		});

		it('moves focus to the field when the quote of a reply in top is dismissed', async () => {
			await import('../message-quote/message-quote.js');
			el = await fixture('<nldd-message-composer><nldd-message-quote slot="top" author="Anouk" dismissible>Hallo</nldd-message-quote></nldd-message-composer>');
			const quote = el.querySelector<HTMLElement & { updateComplete: Promise<boolean> }>('nldd-message-quote')!;
			await quote.updateComplete;
			const quoteCross = quote.shadowRoot!.querySelector<HTMLElement>('.message-quote__dismiss-button nldd-icon-button')!;
			quoteCross.focus();
			el.addEventListener('dismiss', (event) => (event.target as HTMLElement).remove());
			quoteCross.click();
			await waitForUpdate(el);
			expect(document.activeElement).toBe(el);
			expect(el.shadowRoot!.activeElement).toBe(textarea(el));
		});
	});

	describe('attachable', () => {
		const pdf = () => new File(['x'], 'Offerte.pdf', { type: 'application/pdf' });
		const carrying = (files: File[], text: Record<string, string> = {}) => {
			const transfer = new DataTransfer();
			for (const file of files) transfer.items.add(file);
			for (const [type, value] of Object.entries(text)) transfer.setData(type, value);
			return transfer;
		};
		const drag = (type: string, target: Element, transfer: DataTransfer) => {
			const event = new DragEvent(type, { dataTransfer: transfer, bubbles: true, composed: true, cancelable: true });
			target.dispatchEvent(event);
			return event;
		};
		const paste = (target: Element, transfer: DataTransfer) => {
			const event = new ClipboardEvent('paste', { clipboardData: transfer, bubbles: true, composed: true, cancelable: true });
			target.dispatchEvent(event);
			return event;
		};
		const listen = () => {
			const names: string[][] = [];
			el.addEventListener('attach', (event) => names.push((event as CustomEvent<{ files: File[] }>).detail.files.map((file) => file.name)));
			return names;
		};
		const dropArea = () => el.shadowRoot!.querySelector('.message-composer__drop-area');

		it('has a paperclip that gives the files you pick', async () => {
			el = await fixture('<nldd-message-composer></nldd-message-composer>');
			expect(el.shadowRoot!.querySelector('.message-composer__attach-button')).toBeNull();
			el.attachable = true;
			el.accept = '.pdf';
			await el.updateComplete;
			const added = listen();
			const changed = vi.fn();
			el.addEventListener('input', changed);
			el.addEventListener('change', changed);
			const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="file"]')!;
			const opened = vi.spyOn(input, 'click').mockImplementation(() => {});
			el.shadowRoot!.querySelector<HTMLElement>('.message-composer__attach-button nldd-icon-button')!.click();
			expect(opened).toHaveBeenCalledOnce();
			expect(input.accept).toBe('.pdf');
			expect(input.multiple).toBe(true);
			input.files = carrying([pdf()]).files;
			input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			input.dispatchEvent(new Event('change', { bubbles: true }));
			expect(added).toEqual([['Offerte.pdf']]);
			expect(changed).not.toHaveBeenCalled();
			expect(input.files).toHaveLength(0);
		});

		it('puts a control in attachment-action in place of the paperclip, sized, and still opens the picker', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-icon-button slot="attachment-action" icon="plus" text="Toevoegen"></nldd-icon-button></nldd-message-composer>');
			await waitForUpdate(el);
			const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('.message-composer__attach-button slot[name="attachment-action"]')!;
			const plus = el.querySelector('nldd-icon-button')!;
			expect(slot.assignedElements()).toEqual([plus]);
			expect(plus.getAttribute('size')).toBe('sm');
			expect(el.shadowRoot!.querySelector('.message-composer__start')!.hasAttribute('hidden')).toBe(false);
			const opened = vi.spyOn(el.shadowRoot!.querySelector<HTMLInputElement>('input[type="file"]')!, 'click').mockImplementation(() => {});
			el.showAttachmentPicker();
			expect(opened).toHaveBeenCalledOnce();
		});

		it('shows the paperclip without a control in attachment-action, and neither without attachable', async () => {
			el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
			const paperclip = el.shadowRoot!.querySelector<HTMLElement>('slot[name="attachment-action"] nldd-icon-button')!;
			expect(paperclip.getAttribute('icon')).toBe('paperclip');
			expect(paperclip.checkVisibility()).toBe(true);
			cleanup(el);
			el = await fixture('<nldd-message-composer><nldd-icon-button slot="attachment-action" icon="plus" text="Toevoegen"></nldd-icon-button></nldd-message-composer>');
			expect(el.shadowRoot!.querySelector('slot[name="attachment-action"]')).toBeNull();
			expect(el.querySelector('nldd-icon-button')!.checkVisibility()).toBe(false);
		});

		it('takes a drop anywhere on the messenger, and shows where', async () => {
			const messenger = await fixture<HTMLElement>('<nldd-messenger><div>Gesprek</div><nldd-message-composer slot="footer" attachable></nldd-message-composer></nldd-messenger>');
			try {
				el = messenger.querySelector('nldd-message-composer')!;
				await waitForUpdate(el);
				const added = listen();
				const conversation = messenger.querySelector('div')!;
				expect(drag('dragover', conversation, carrying([pdf()])).defaultPrevented).toBe(true);
				await el.updateComplete;
				expect(dropArea()).not.toBeNull();
				drag('dragover', document.body, carrying([pdf()]));
				await el.updateComplete;
				expect(dropArea()).toBeNull();
				drag('drop', conversation, carrying([pdf()]));
				await el.updateComplete;
				expect(added).toEqual([['Offerte.pdf']]);
				expect(dropArea()).toBeNull();
			} finally {
				cleanup(messenger);
			}
		});

		it('puts the focus in the text after a drop, but leaves it in a field elsewhere', async () => {
			const messenger = await fixture<HTMLElement>('<nldd-messenger><div>Gesprek <input aria-label="Bewerk"></div><nldd-message-composer slot="footer" attachable></nldd-message-composer></nldd-messenger>');
			try {
				el = messenger.querySelector('nldd-message-composer')!;
				await waitForUpdate(el);
				const conversation = messenger.querySelector('div')!;
				drag('drop', conversation, carrying([pdf()]));
				expect(el.shadowRoot!.activeElement).toBe(textarea(el));
				const field = messenger.querySelector('input')!;
				field.focus();
				drag('drop', conversation, carrying([pdf()]));
				expect(document.activeElement).toBe(field);
				// After a finger, as on a tablet with a touchpad, whose keyboard would open.
				field.blur();
				conversation.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch' }));
				drag('drop', conversation, carrying([pdf()]));
				expect(el.shadowRoot!.activeElement).toBeNull();
			} finally {
				cleanup(messenger);
			}
		});

		it('takes a drop on the messenger also from the shadow root of an element of the app', async () => {
			const messenger = await fixture<HTMLElement>('<nldd-messenger><div>Gesprek</div><div slot="footer"></div></nldd-messenger>');
			try {
				const host = messenger.querySelector('[slot="footer"]')!;
				host.attachShadow({ mode: 'open' }).innerHTML = '<nldd-message-composer attachable></nldd-message-composer>';
				el = host.shadowRoot!.querySelector('nldd-message-composer')!;
				await waitForUpdate(el);
				const added = listen();
				drag('drop', messenger.querySelector('div')!, carrying([pdf()]));
				expect(added).toEqual([['Offerte.pdf']]);
			} finally {
				cleanup(messenger);
			}
		});

		it('takes no drop while the messenger is closed, or while it is not shown', async () => {
			const messenger = await fixture<HTMLElement & { closed: boolean; updateComplete: Promise<boolean> }>('<nldd-messenger closed><div>Gesprek</div><nldd-message-composer slot="footer" attachable></nldd-message-composer></nldd-messenger>');
			try {
				el = messenger.querySelector('nldd-message-composer')!;
				await waitForUpdate(el);
				const added = listen();
				const conversation = messenger.querySelector('div')!;
				const over = carrying([pdf()]);
				drag('dragover', conversation, over);
				await el.updateComplete;
				expect(over.dropEffect).toBe('none');
				expect(dropArea()).toBeNull();
				drag('drop', conversation, carrying([pdf()]));
				messenger.closed = false;
				await messenger.updateComplete;
				el.hidden = true;
				drag('drop', conversation, carrying([pdf()]));
				expect(added).toEqual([]);
				el.hidden = false;
				drag('drop', conversation, carrying([pdf()]));
				expect(added).toEqual([['Offerte.pdf']]);
			} finally {
				cleanup(messenger);
			}
		});

		it('leaves dragged text alone, and takes no file while disabled or without attachable', async () => {
			el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
			const added = listen();
			expect(drag('dragover', el, carrying([], { 'text/plain': 'tekst' })).defaultPrevented).toBe(false);
			el.disabled = true;
			await el.updateComplete;
			drag('dragover', el, carrying([pdf()]));
			await el.updateComplete;
			expect(dropArea()).toBeNull();
			drag('drop', el, carrying([pdf()]));
			el.disabled = false;
			el.attachable = false;
			await el.updateComplete;
			drag('drop', el, carrying([pdf()]));
			paste(textarea(el), carrying([pdf()]));
			expect(added).toEqual([]);
		});

		it('takes a file dropped or pasted on an attachment', async () => {
			el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
			const attachment = document.createElement('nldd-attachment');
			attachment.slot = 'attachments';
			attachment.setAttribute('text', 'Vlinder.jpg');
			el.append(attachment);
			await (attachment as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
			const inside = attachment.shadowRoot!.querySelector('.attachment')!;
			const added = listen();
			expect(paste(inside, carrying([pdf()])).defaultPrevented).toBe(true);
			expect(added).toEqual([['Offerte.pdf']]);
			// The drop area is over the attachment too.
			expect(drag('dragover', inside, carrying([pdf()])).defaultPrevented).toBe(true);
			drag('drop', inside, carrying([pdf()]));
			expect(added).toEqual([['Offerte.pdf'], ['Offerte.pdf']]);
		});

		describe('announces', () => {
			const announced = () => el.shadowRoot!.querySelector('.message-composer__announcer')!.textContent;
			const show = (file: File) => {
				const attachment = document.createElement('nldd-attachment');
				attachment.slot = 'attachments';
				attachment.setAttribute('text', file.name);
				attachment.setAttribute('dismissible', '');
				el.append(attachment);
				return attachment;
			};

			it('an attachment the user added', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				el.addEventListener('attach', (event) => (event as CustomEvent<{ files: File[] }>).detail.files.forEach(show));
				paste(textarea(el), carrying([pdf()]));
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf toegevoegd'));
			});

			it('each attachment of two turns, also with only the property set', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				for (const name of ['Een.pdf', 'Twee.pdf']) paste(textarea(el), carrying([new File(['a'], name)]));
				for (const name of ['Een.pdf', 'Twee.pdf']) {
					const attachment = document.createElement('nldd-attachment');
					attachment.slot = 'attachments';
					attachment.text = name;
					el.append(attachment);
				}
				await vi.waitFor(() => expect(announced()).toBe('Een.pdf toegevoegd, Twee.pdf toegevoegd'));
			});

			it('why a file is refused, for one that arrives refused', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				el.addEventListener('attach', (event) => {
					for (const file of (event as CustomEvent<{ files: File[] }>).detail.files) {
						const attachment = document.createElement('nldd-attachment');
						attachment.slot = 'attachments';
						attachment.text = file.name;
						attachment.invalid = true;
						attachment.errorText = 'Groter dan 10 MB';
						el.append(attachment);
					}
				});
				paste(textarea(el), carrying([pdf()]));
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf: Groter dan 10 MB'));
			});

			it('each of the files that arrive shortly after each other', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				const files = ['Een.pdf', 'Twee.pdf', 'Drie.pdf'].map((name) => new File(['a'], name));
				paste(textarea(el), carrying(files));
				for (const file of files) {
					show(file);
					await Promise.resolve();
				}
				await vi.waitFor(() => expect(announced()).toBe('Een.pdf toegevoegd, Twee.pdf toegevoegd, Drie.pdf toegevoegd'));
			});

			it('why a file is refused, also when the module of the attachment loads after it', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				let loaded!: (element: CustomElementConstructor) => void;
				const get = vi.spyOn(customElements, 'get').mockReturnValue(undefined);
				const defined = vi.spyOn(customElements, 'whenDefined').mockReturnValue(new Promise((resolve) => { loaded = resolve; }));
				try {
					paste(textarea(el), carrying([pdf()]));
					const attachment = show(pdf());
					await waitForUpdate(el);
					await new Promise((resolve) => setTimeout(resolve, 60));
					expect(announced()).toBe('');
					attachment.setAttribute('invalid', '');
					attachment.setAttribute('error-text', 'Groter dan 10 MB');
					loaded(attachment.constructor as CustomElementConstructor);
					await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf: Groter dan 10 MB'));
				} finally {
					get.mockRestore();
					defined.mockRestore();
				}
			});

			it('nothing for one the user wanted out, the app left, and the message took along', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				const attachment = show(pdf());
				await waitForUpdate(el);
				attachment.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.click();
				el.addEventListener('send', () => attachment.remove());
				pressEnter(textarea(el));
				await new Promise((resolve) => setTimeout(resolve, 100));
				expect(announced()).toBe('');
			});

			it('only the new one when the app renders those there were anew', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				paste(textarea(el), carrying([pdf()]));
				const first = show(pdf());
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf toegevoegd'));
				paste(textarea(el), carrying([new File(['a'], 'Foto.png')]));
				first.remove();
				show(pdf());
				show(new File(['a'], 'Foto.png'));
				await vi.waitFor(() => expect(announced()).toBe('Foto.png toegevoegd'));
			});

			it('a second file with the same name, as each pasted screenshot is image.png', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				el.addEventListener('attach', (event) => (event as CustomEvent<{ files: File[] }>).detail.files.forEach(show));
				const screenshot = () => new File(['a'], 'image.png');
				paste(textarea(el), carrying([screenshot()]));
				await vi.waitFor(() => expect(announced()).toBe('image.png toegevoegd'));
				el.shadowRoot!.querySelector('.message-composer__announcer')!.textContent = '';
				paste(textarea(el), carrying([screenshot()]));
				// The same text again, with a no-break space VoiceOver takes as new.
				await vi.waitFor(() => expect(announced()).toBe('image.png toegevoegd\u00a0'));
				expect(el.querySelectorAll('nldd-attachment')).toHaveLength(2);
			});

			it('nothing for a draft the app puts back after the files of the user arrived', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				el.addEventListener('attach', (event) => (event as CustomEvent<{ files: File[] }>).detail.files.forEach(show));
				paste(textarea(el), carrying([pdf()]));
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf toegevoegd'));
				el.shadowRoot!.querySelector('.message-composer__announcer')!.textContent = '';
				// Another conversation, with its own draft.
				el.querySelector('nldd-attachment')!.remove();
				show(new File(['a'], 'Concept.pdf'));
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
				expect(announced()).toBe('');
			});

			it('nothing for a draft the app puts back after it refused a file without showing it', async () => {
				vi.useFakeTimers();
				try {
					el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
					paste(textarea(el), carrying([pdf()]));
					vi.advanceTimersByTime(2000);
					// Another conversation, with its own draft.
					show(new File(['a'], 'Concept.pdf'));
					await vi.advanceTimersByTimeAsync(100);
					expect(announced()).toBe('');
				} finally {
					vi.useRealTimers();
				}
			});

			it('nothing for attachments the app puts there itself, such as a draft', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				show(pdf());
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
				expect(announced()).toBe('');
			});

			it('an attachment the user removed, once the app removes it', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				const attachment = show(pdf());
				await waitForUpdate(el);
				el.addEventListener('dismiss', (event) => (event.target as Element).remove());
				await (attachment as unknown as { updateComplete: Promise<unknown> }).updateComplete;
				attachment.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.click();
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf verwijderd'));
			});

			it('an attachment the app removes from the attachment itself', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				const attachment = show(pdf());
				attachment.addEventListener('dismiss', () => attachment.remove());
				await (attachment as unknown as { updateComplete: Promise<unknown> }).updateComplete;
				attachment.shadowRoot!.querySelector<HTMLElement>('.attachment__dismiss-button nldd-icon-button')!.click();
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf verwijderd'));
			});

			it('nothing for attachments the app clears after sending', async () => {
				el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
				el.addEventListener('attach', (event) => (event as CustomEvent<{ files: File[] }>).detail.files.forEach(show));
				paste(textarea(el), carrying([pdf()]));
				await vi.waitFor(() => expect(announced()).toBe('Offerte.pdf toegevoegd'));
				el.shadowRoot!.querySelector('.message-composer__announcer')!.textContent = '';
				el.querySelector('nldd-attachment')!.remove();
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
				expect(announced()).toBe('');
			});
		});

		it('takes a pasted file, and leaves text with a picture of itself to the field', async () => {
			el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
			const added = listen();
			expect(paste(textarea(el), carrying([pdf()])).defaultPrevented).toBe(true);
			expect(added).toEqual([['Offerte.pdf']]);
			const word = carrying([pdf()], { 'text/plain': 'tekst', 'text/html': '<p>tekst</p>' });
			expect(paste(textarea(el), word).defaultPrevented).toBe(false);
			expect(paste(textarea(el), carrying([], { 'text/plain': 'tekst' })).defaultPrevented).toBe(false);
			expect(added).toHaveLength(1);
		});

		it('comes before an editor, which would put the text of the file in the message', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			const content = el.querySelector('nldd-rich-text-editor')!.shadowRoot!.querySelector('.cm-content')!;
			const text = () => new File(['inhoud'], 'notitie.txt', { type: 'text/plain' });
			paste(content, carrying([text()]));
			drag('drop', content, carrying([text()]));
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(added).toEqual([['notitie.txt'], ['notitie.txt']]);
			expect(el.value).toBe('');
		});

		it('attaches an image that is only in the clipboard, which comes with text, by a name no attachment has, with its alt', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor><nldd-attachment slot="attachments" text="afbeelding.png"></nldd-attachment></nldd-message-composer>');
			await waitForUpdate(el);
			const attached: { files: File[]; alts: string[] }[] = [];
			el.addEventListener('attach', (event) => attached.push((event as CustomEvent<{ files: File[]; alts: string[] }>).detail));
			const content = el.querySelector('nldd-rich-text-editor')!.shadowRoot!.querySelector('.cm-content')!;
			const png = 'data:image/png;base64,iVBORw0KGgo=';
			paste(content, carrying([], { 'text/plain': 'Zie de grafiek', 'text/html': `<p>Zie <b>de grafiek</b>: <img src="${png}" alt="Omzet per maand"> en <img src="data:image/jpeg;base64,/9j/4AA="></p>` }));
			await vi.waitFor(() => expect(attached).toHaveLength(1));
			const [{ files, alts }] = attached;
			expect(files.map((file) => [file.name, file.type, file.size])).toEqual([['afbeelding-2.png', 'image/png', 8], ['afbeelding.jpg', 'image/jpeg', 5]]);
			expect(alts).toEqual(['Omzet per maand', '']);
			expect(el.value).toBe('Zie **de grafiek**: afbeelding-2.png en afbeelding.jpg');
		});

		it('attaches the bytes of a pasted image, also where the browser cannot decode base64 at once', async () => {
			const bytes = Uint8Array.from({ length: 3000 }, (_, at) => (at * 7) % 256);
			const base64 = btoa(String.fromCharCode(...bytes));
			const fast = (Uint8Array as unknown as { fromBase64?: unknown }).fromBase64;
			for (const decodes of [true, false]) {
				if (!decodes) Object.defineProperty(Uint8Array, 'fromBase64', { value: undefined, configurable: true });
				try {
					el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
					await waitForUpdate(el);
					const attached: File[][] = [];
					el.addEventListener('attach', (event) => attached.push((event as CustomEvent<{ files: File[] }>).detail.files));
					const content = el.querySelector('nldd-rich-text-editor')!.shadowRoot!.querySelector('.cm-content')!;
					paste(content, carrying([], { 'text/plain': 'Zie', 'text/html': `<p>Zie <img src="data:image/png;base64,${base64.replace(/(.{76})/g, '$1\n')}" alt="Omzet"></p>` }));
					await vi.waitFor(() => expect(attached).toHaveLength(1));
					expect(new Uint8Array(await attached[0][0].arrayBuffer()), `fromBase64: ${decodes}`).toEqual(bytes);
				} finally {
					Object.defineProperty(Uint8Array, 'fromBase64', { value: fast, configurable: true, writable: true });
					cleanup(el);
				}
			}
		});

		it('attaches an image that came with text only once the text goes in, and with its name in it', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			const editor = el.querySelector('nldd-rich-text-editor')!;
			const content = () => editor.shadowRoot!.querySelector('.cm-content')!;
			const png = 'data:image/png;base64,iVBORw0KGgo=';
			paste(content(), carrying([], { 'text/plain': 'Zie ', 'text/html': `<p>Zie <img src="${png}" alt="Omzet"></p>` }));
			await vi.waitFor(() => expect(added).toEqual([['afbeelding.png']]));
			expect(el.value).toBe('Zie afbeelding.png');
			editor.readonly = true;
			await editor.updateComplete; await waitForUpdate(editor);
			paste(content(), carrying([], { 'text/plain': 'Zie', 'text/html': `<p><b>Zie</b> <img src="${png}" alt="Omzet"></p>` }));
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(added).toHaveLength(1);
		});

		it('gives a second pasted image another name before the first shows as an attachment, until the message goes', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			const content = () => el.querySelector('nldd-rich-text-editor')!.shadowRoot!.querySelector('.cm-content')!;
			const image = '<img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet">';
			paste(content(), carrying([], { 'text/plain': 'Een', 'text/html': `<p><b>Een</b> ${image}</p>` }));
			await vi.waitFor(() => expect(added).toHaveLength(1));
			paste(content(), carrying([], { 'text/plain': 'Twee', 'text/html': `<p><b>Twee</b> ${image}</p>` }));
			await vi.waitFor(() => expect(added).toEqual([['afbeelding.png'], ['afbeelding-2.png']]));
			const sent = vi.fn();
			el.addEventListener('send', sent);
			pressEnter(content());
			await vi.waitFor(() => expect(sent).toHaveBeenCalled());
			paste(content(), carrying([], { 'text/plain': 'Drie', 'text/html': `<p><b>Drie</b> ${image}</p>` }));
			await vi.waitFor(() => expect(added).toEqual([['afbeelding.png'], ['afbeelding-2.png'], ['afbeelding.png']]));
		});

		it('pastes formatted text in the plain field as Markdown, on lines of its own, and undoes it in one step', async () => {
			el = await fixture('<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			const field = textarea(el);
			field.focus();
			field.value = 'Zie:';
			field.dispatchEvent(new Event('input', { bubbles: true }));
			field.setSelectionRange(4, 4);
			const event = paste(field, carrying([], { 'text/plain': 'Offerte\nRegels', 'text/html': '<ul><li>Offerte</li><li><a href="https://x.nl/regels">Regels</a></li></ul>' }));
			expect(event.defaultPrevented).toBe(true);
			await el.updateComplete;
			expect(el.value).toBe('Zie:\n- Offerte\n- [Regels](https://x.nl/regels)');
			document.execCommand('undo');
			await el.updateComplete;
			expect(el.value).toBe('Zie:');
		});

		it('puts no backslash in the plain field, and keeps the number a list from Word starts at', async () => {
			el = await fixture('<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			textarea(el).focus();
			paste(textarea(el), carrying([], { 'text/plain': 'Kosten ~100 tot ~200 euro, <tag>', 'text/html': '<p><i>Kosten</i> ~100 tot ~200 euro, &lt;tag&gt; *ster*</p>' }));
			await el.updateComplete;
			expect(el.value).toBe('*Kosten* ~100 tot ~200 euro, <tag> *ster*');
			el.value = '';
			await el.updateComplete;
			const item = (number: string, text: string) => `<p style='mso-list:l0 level1 lfo1'><span style='mso-list:Ignore'>${number}<span>&nbsp; </span></span>${text}</p>`;
			paste(textarea(el), carrying([], { 'text/plain': 'Drie\nVier\nUitleg\nVijf', 'text/html': `${item('3.', 'Drie')}${item('4.', 'Vier')}<p>Uitleg</p>${item('5.', 'Vijf')}` }));
			await el.updateComplete;
			expect(el.value).toBe('3. Drie\n4. Vier\n\nUitleg\n\n5. Vijf');
		});

		it('takes an image copied from a page once, as a file, and not as text in the plain field too', async () => {
			el = await fixture('<nldd-message-composer attachable accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			textarea(el).focus();
			paste(textarea(el), carrying([new File(['x'], 'image.png', { type: 'image/png' })], { 'text/html': '<meta charset="utf-8"><img src="https://x.nl/grafiek.png" alt="Grafiek">' }));
			await el.updateComplete;
			expect(added).toEqual([['image.png']]);
			expect(el.value).toBe('');
		});

		it('leaves text without formatting to the browser, in the plain field', async () => {
			el = await fixture('<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			const event = paste(textarea(el), carrying([], { 'text/plain': 'Hallo daar', 'text/html': '<p>Hallo <span>daar</span></p>' }));
			expect(event.defaultPrevented).toBe(false);
		});

		it('leaves code from an editor to the browser, in the plain field, also with italic in its colors', async () => {
			el = await fixture('<nldd-message-composer accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			const event = paste(textarea(el), carrying([], { 'text/plain': 'if (a) {\n  // let op\n}', 'text/html': '<div style="color: #d4d4d4; white-space: pre;"><div><span>if (a) {</span></div><div><span>  </span><span style="font-style: italic;">// let op</span></div><div><span>}</span></div></div>' }));
			expect(event.defaultPrevented).toBe(false);
		});

		it('attaches an image that comes with formatted text in the plain field, with its name in the text', async () => {
			el = await fixture('<nldd-message-composer attachable accessible-label="Bericht"></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			textarea(el).focus();
			paste(textarea(el), carrying([], { 'text/plain': 'Een', 'text/html': '<p><b>Een</b> <img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet"></p>' }));
			await vi.waitFor(() => expect(added).toEqual([['afbeelding.png']]));
			expect(el.value).toContain('afbeelding.png');
		});

		it('forgets the names of pasted images once the draft is empty again', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			const content = () => el.querySelector('nldd-rich-text-editor')!.shadowRoot!.querySelector('.cm-content')!;
			const image = '<img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet">';
			paste(content(), carrying([], { 'text/plain': 'Een', 'text/html': `<p><b>Een</b> ${image}</p>` }));
			await vi.waitFor(() => expect(added).toHaveLength(1));
			el.value = '';
			await el.updateComplete;
			paste(content(), carrying([], { 'text/plain': 'Twee', 'text/html': `<p><b>Twee</b> ${image}</p>` }));
			await vi.waitFor(() => expect(added).toEqual([['afbeelding.png'], ['afbeelding.png']]));
		});

		it('takes no image for an editor that left it', async () => {
			el = await fixture('<nldd-message-composer attachable><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			await waitForUpdate(el);
			const added = listen();
			const editor = el.querySelector('nldd-rich-text-editor')!;
			const section = document.createElement('section');
			document.body.append(section);
			section.append(editor);
			await waitForUpdate(el);
			await editor.updateComplete; await waitForUpdate(editor);
			paste(editor.shadowRoot!.querySelector('.cm-content')!, carrying([], { 'text/plain': 'Zie', 'text/html': '<p><b>Zie</b> <img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet"></p>' }));
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(added).toEqual([]);
			expect(editor.value).toBe('**Zie** Omzet');
			section.remove();
		});

		it('gives no alts for files picked, dropped or pasted on their own, but one per file', async () => {
			el = await fixture('<nldd-message-composer attachable></nldd-message-composer>');
			const alts: string[][] = [];
			el.addEventListener('attach', (event) => alts.push((event as CustomEvent<{ alts: string[] }>).detail.alts));
			paste(textarea(el), carrying([pdf(), pdf()]));
			expect(alts).toEqual([['', '']]);
		});
	});

	describe('maxlength', () => {
		const counter = (composer: NLDDMessageComposer) => composer.shadowRoot!.querySelector('.message-composer__counter');
		const announcer = (composer: NLDDMessageComposer) => composer.shadowRoot!.querySelector('.message-composer__announcer')!;

		it('shows the count from 80% of the limit on', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10"></nldd-message-composer>');
			type(el, 'abcdefg');
			await waitForUpdate(el);
			expect(counter(el)).toBeNull();
			type(el, 'abcdefgh');
			await waitForUpdate(el);
			expect(counter(el)!.textContent!.trim()).toBe('Nog 2 tekens');
			expect(counter(el)!.getAttribute('aria-hidden')).toBe('true');
		});

		it('says the limit is reached at it, not in red, and not that none are left', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="5"></nldd-message-composer>');
			type(el, 'abcde');
			await waitForUpdate(el);
			expect(counter(el)!.textContent!.trim()).toBe('Maximaal aantal tekens bereikt');
			expect(counter(el)!.classList.contains('is-over')).toBe(false);
		});

		it('lets you type past it, in red, with how many are too many', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="5"></nldd-message-composer>');
			type(el, 'abcdefgh');
			await waitForUpdate(el);
			expect(el.value).toBe('abcdefgh');
			expect(textarea(el).hasAttribute('maxlength')).toBe(false);
			expect(counter(el)!.textContent!.trim()).toBe('3 tekens te veel');
			expect(counter(el)!.classList.contains('is-over')).toBe(true);
			// As under any field: the text says it, without an icon.
			expect(el.shadowRoot!.querySelector('.message-composer__footer nldd-icon')).toBeNull();
			expect(frame(el).classList.contains('is-invalid')).toBe(true);
			expect(textarea(el).getAttribute('aria-invalid')).toBe('true');
		});

		it('reads the limit with the field', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="200"></nldd-message-composer>');
			const ids = textarea(el).getAttribute('aria-describedby')!.split(' ');
			expect(ids.map((id) => el.shadowRoot!.getElementById(id)!.textContent!.trim())).toEqual(['Maximaal 200 tekens']);
		});

		it('sends nothing past it, keeps focus in the field and says the limit', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="5"></nldd-message-composer>');
			const sent = vi.fn();
			el.addEventListener('send', sent);
			type(el, 'abcdefgh');
			await waitForUpdate(el);
			primaryButton(el).click();
			expect(sent).not.toHaveBeenCalled();
			expect(el.value).toBe('abcdefgh');
			expect(el.shadowRoot!.activeElement).toBe(textarea(el));
			await vi.waitFor(() => expect(announcer(el).textContent).toBe('Gebruik maximaal 5 tekens'));
		});

		it('reads the count when typing pauses near the limit', async () => {
			vi.useFakeTimers();
			try {
				el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10"></nldd-message-composer>');
				type(el, 'abcdefghi');
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await vi.waitFor(() => expect(announcer(el).textContent).toBe('Nog 1 teken'));
		});

		it('drops a count still to be read when the text is sent', async () => {
			vi.useFakeTimers();
			try {
				el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10"></nldd-message-composer>');
				type(el, 'abcdefghi');
				await el.updateComplete;
				pressEnter(textarea(el));
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await frames(3);
			expect(el.value).toBe('');
			expect(announcer(el).textContent).toBe('');
		});

		it('drops a count still to be read when the app sets the text', async () => {
			vi.useFakeTimers();
			try {
				el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10"></nldd-message-composer>');
				type(el, 'abcdefghi');
				await el.updateComplete;
				el.value = 'abcdefgh';
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await frames(3);
			expect(announcer(el).textContent).toBe('');
		});

		it('says the limit when sending past it, not the count typed before', async () => {
			vi.useFakeTimers();
			try {
				el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="5"></nldd-message-composer>');
				type(el, 'abcdefgh');
				await el.updateComplete;
				pressEnter(textarea(el));
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await frames(3);
			expect(announcer(el).textContent).toBe('Gebruik maximaal 5 tekens');
		});

		it('reads the count after typing in an editor in it, not after a value the app sets', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			await editor.updateComplete;
			vi.useFakeTimers();
			try {
				editor.value = 'abcdefghi';
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await frames(3);
			expect(el.value).toBe('abcdefghi');
			expect(announcer(el).textContent).toBe('');
			vi.useFakeTimers();
			try {
				const { view } = editor as unknown as { view: EditorView };
				view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: 'abcdefgh' }, userEvent: 'input' });
				await vi.advanceTimersByTimeAsync(1100);
			} finally {
				vi.useRealTimers();
			}
			await vi.waitFor(() => expect(announcer(el).textContent).toBe('Nog 2 tekens'));
		});

		it('describes an editor in it with the limit and error-text', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="10" invalid error-text="Dit woord mag niet"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			await waitForUpdate(el);
			await editor.updateComplete;
			const description = () => [...((editor.shadowRoot!.querySelector('.cm-content') as Element & { ariaDescribedByElements: readonly Element[] | null }).ariaDescribedByElements ?? [])].map((element) => element.textContent!.trim());
			expect(description()).toEqual(['Maximaal 10 tekens', 'Dit woord mag niet']);
			el.invalid = false;
			await waitForUpdate(el);
			await editor.updateComplete;
			expect(description()).toEqual(['Maximaal 10 tekens']);
			el.maxlength = undefined;
			await waitForUpdate(el);
			await editor.updateComplete;
			expect(description()).toEqual([]);
		});

		it('passes the state on to an editor in it', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer maxlength="3"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			el.value = 'abcdef';
			await waitForUpdate(el);
			expect(editor.invalid).toBe(true);
			el.value = 'ab';
			await waitForUpdate(el);
			expect(editor.invalid).toBe(false);
		});
	});

	describe('invalid', () => {
		it('puts the count under the error, both at the start', async () => {
			el = await fixture<NLDDMessageComposer>('<div style="width: 600px"><nldd-message-composer maxlength="5" invalid error-text="Dit woord mag niet"></nldd-message-composer></div>');
			el = el.querySelector('nldd-message-composer')! as NLDDMessageComposer;
			type(el, 'abcdefgh');
			await waitForUpdate(el);
			const box = frame(el).getBoundingClientRect();
			const error = el.shadowRoot!.querySelector('.message-composer__error-text')!.getBoundingClientRect();
			const count = el.shadowRoot!.querySelector('.message-composer__counter')!.getBoundingClientRect();
			expect(Math.round(error.left)).toBe(Math.round(box.left));
			expect(Math.round(count.left)).toBe(Math.round(box.left));
			expect(count.top).toBeGreaterThanOrEqual(error.bottom);
		});

		it('turns the border red and describes the field with error-text', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer invalid error-text="Dit woord mag niet"></nldd-message-composer>');
			expect(frame(el).classList.contains('is-invalid')).toBe(true);
			expect(textarea(el).getAttribute('aria-invalid')).toBe('true');
			const error = el.shadowRoot!.getElementById(textarea(el).getAttribute('aria-describedby')!)!;
			expect(error.textContent!.trim()).toBe('Dit woord mag niet');
		});

		it('has a line under the field that stays, at its start, which describes it, also from its slot and for an editor', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer style="display: block; width: 400px" help-text="Antwoorden kunnen fouten bevatten"></nldd-message-composer>');
			const line = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__help-text')!;
			const box = frame(el).getBoundingClientRect();
			const rect = line.getBoundingClientRect();
			expect(line.hidden).toBe(false);
			expect(rect.top).toBeGreaterThanOrEqual(box.bottom);
			const range = document.createRange();
			range.selectNodeContents(line);
			expect(Math.round(range.getBoundingClientRect().left)).toBe(Math.round(box.left));
			const ids = () => textarea(el).getAttribute('aria-describedby')!.split(' ');
			expect(el.shadowRoot!.getElementById(ids().at(-1)!)!.textContent!.trim()).toBe('Antwoorden kunnen fouten bevatten');
			el.insertAdjacentHTML('beforeend', '<nldd-text slot="help-text" size="lg"><p>Lees <a href="#">hoe we antwoorden maken</a>.</p></nldd-text>');
			await waitForUpdate(el);
			const slotted = el.querySelector('nldd-text')!;
			expect(getComputedStyle(slotted).fontSize).toBe(getComputedStyle(line).fontSize);
			el.insertAdjacentHTML('afterbegin', '<nldd-rich-text-editor></nldd-rich-text-editor>');
			await waitForUpdate(el);
			const editor = el.querySelector('nldd-rich-text-editor') as NLDDRichTextEditor;
			await vi.waitFor(() => expect(editor.describedByParts).toContain('Lees hoe we antwoorden maken.'));
			el.helpText = '';
			slotted.remove();
			await waitForUpdate(el);
			expect([line.hidden, editor.describedByParts]).toEqual([true, []]);
		});

		it('shows and describes a line whose text comes into its slot later, such as a translation', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer><nldd-text slot="help-text"><p></p></nldd-text></nldd-message-composer>');
			const line = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__help-text')!;
			expect(line.hidden).toBe(true);
			el.querySelector('p')!.textContent = 'Antwoorden kunnen fouten bevatten';
			await vi.waitFor(() => expect(line.hidden).toBe(false));
			const ids = textarea(el).getAttribute('aria-describedby')!.split(' ');
			expect(ids).toContain('help-text');
			// Moved: it still follows the text.
			const parent = el.parentElement!;
			el.remove();
			parent.append(el);
			el.querySelector('p')!.textContent = '';
			await vi.waitFor(() => expect(line.hidden).toBe(true));
		});

		it('puts the error, the count and the help text in one footer, in that order', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer invalid error-text="Te lang." maxlength="10" help-text="Hulp"></nldd-message-composer>');
			el.value = 'Een tekst die te lang is';
			await el.updateComplete;
			const footer = el.shadowRoot!.querySelector<HTMLElement>('.message-composer__footer')!;
			expect(footer.hidden).toBe(false);
			expect([...footer.children].map((line) => line.className.split(' ')[0])).toEqual(['message-composer__error-text', 'message-composer__counter', 'message-composer__help-text']);
		});

		it('shows no line without error-text', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer invalid></nldd-message-composer>');
			expect((el.shadowRoot!.querySelector('.message-composer__footer') as HTMLElement).hidden).toBe(true);
			expect(textarea(el).hasAttribute('aria-describedby')).toBe(false);
		});

		it('sends nothing while invalid, and says why', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer invalid error-text="Dit woord mag niet"></nldd-message-composer>');
			const sent = vi.fn();
			el.addEventListener('send', sent);
			type(el, 'Hallo');
			await waitForUpdate(el);
			pressEnter(textarea(el));
			expect(sent).not.toHaveBeenCalled();
			await vi.waitFor(() => expect(el.shadowRoot!.querySelector('.message-composer__announcer')!.textContent).toBe('Dit woord mag niet'));
			el.invalid = false;
			await waitForUpdate(el);
			pressEnter(textarea(el));
			expect(sent).toHaveBeenCalledOnce();
		});

		it('says the error-text the app sets as the user sends, while the focus is here', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer error-text="Haal het burgerservicenummer uit je bericht"></nldd-message-composer>');
			const announcer = () => el.shadowRoot!.querySelector('.message-composer__announcer')!;
			el.addEventListener('send', (event) => {
				event.preventDefault();
				el.invalid = true;
			});
			textarea(el).focus();
			type(el, 'Mijn nummer is 123456782');
			await waitForUpdate(el);
			pressEnter(textarea(el));
			await vi.waitFor(() => expect(announcer().textContent).toBe('Haal het burgerservicenummer uit je bericht'));
			// A new reason is said too; without the focus here, none is.
			el.errorText = 'Haal het telefoonnummer uit je bericht';
			await vi.waitFor(() => expect(announcer().textContent).toBe('Haal het telefoonnummer uit je bericht'));
			textarea(el).blur();
			el.invalid = false;
			await waitForUpdate(el);
			el.invalid = true;
			await frames(3);
			expect(announcer().textContent).toBe('Haal het telefoonnummer uit je bericht');
			el.errorText = 'Iets anders';
			await frames(3);
			expect(announcer().textContent).toBe('Haal het telefoonnummer uit je bericht');
		});

		it('answers a cancelled send when a framework sets invalid a moment later', async () => {
			for (const later of [(set: () => void) => queueMicrotask(set), (set: () => void) => setTimeout(set)]) {
				const wrapper = await fixture<HTMLElement>('<div><button>Elders</button><nldd-message-composer error-text="Haal het burgerservicenummer uit je bericht"></nldd-message-composer></div>');
				el = wrapper as unknown as NLDDMessageComposer;
				const composer = wrapper.querySelector('nldd-message-composer')!;
				composer.addEventListener('send', (event) => {
					event.preventDefault();
					later(() => { composer.invalid = true; });
				});
				composer.value = 'Mijn nummer is 123456782';
				await waitForUpdate(composer);
				wrapper.querySelector('button')!.focus();
				await userEvent.click(primaryButton(composer));
				await vi.waitFor(() => expect(composer.shadowRoot!.querySelector('.message-composer__announcer')!.textContent).toBe('Haal het burgerservicenummer uit je bericht'));
				expect(composer.shadowRoot!.activeElement).toBe(textarea(composer));
				cleanup(el);
			}
		});

		it('takes an invalid that comes after the focus moved on as no answer to a cancelled send', async () => {
			const wrapper = await fixture<HTMLElement>('<div><button>Elders</button><nldd-message-composer error-text="Haal het burgerservicenummer uit je bericht"></nldd-message-composer></div>');
			el = wrapper as unknown as NLDDMessageComposer;
			const composer = wrapper.querySelector('nldd-message-composer')!;
			const elsewhere = wrapper.querySelector('button')!;
			composer.addEventListener('send', (event) => event.preventDefault());
			composer.value = 'Mijn nummer is 123456782';
			await waitForUpdate(composer);
			textarea(composer).focus();
			await userEvent.keyboard('{Enter}');
			// The keyboard goes away on a phone, or the user tabs on.
			textarea(composer).blur();
			composer.invalid = true;
			await waitForUpdate(composer);
			expect(composer.shadowRoot!.activeElement).toBeNull();
			composer.invalid = false;
			await waitForUpdate(composer);
			textarea(composer).focus();
			await userEvent.keyboard('{Enter}');
			elsewhere.focus();
			composer.invalid = true;
			await waitForUpdate(composer);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect([document.activeElement, composer.shadowRoot!.querySelector('.message-composer__announcer')!.textContent]).toEqual([elsewhere, '']);
		});

		it('forgets a cancelled send once a send goes', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer error-text="Fout"></nldd-message-composer>');
			let cancel = true;
			el.addEventListener('send', (event) => { if (cancel) event.preventDefault(); });
			el.value = 'Een';
			await waitForUpdate(el);
			textarea(el).focus();
			await userEvent.keyboard('{Enter}');
			cancel = false;
			await userEvent.keyboard('{Enter}');
			textarea(el).blur();
			el.invalid = true;
			await waitForUpdate(el);
			expect(el.shadowRoot!.activeElement).toBeNull();
		});

		it('leaves the focus on what the app focuses in the composer itself as it cancels a send', async () => {
			el = await fixture<NLDDMessageComposer>('<nldd-message-composer error-text="Haal het bestand weg"><button slot="top">Weghalen</button></nldd-message-composer>');
			const remove = el.querySelector('button')!;
			el.addEventListener('send', (event) => {
				event.preventDefault();
				el.invalid = true;
				remove.focus();
			});
			el.value = 'Zie bijlage';
			await waitForUpdate(el);
			await userEvent.click(primaryButton(el));
			await waitForUpdate(el);
			expect(document.activeElement).toBe(remove);
		});

		it('leaves the focus where the app puts it in a send it cancels, and focuses the text for invalid without error-text', async () => {
			const wrapper = await fixture<HTMLElement>('<div><button>Elders</button><input aria-label="Uitleg"><nldd-message-composer></nldd-message-composer></div>');
			el = wrapper as unknown as NLDDMessageComposer;
			const composer = wrapper.querySelector('nldd-message-composer')!;
			const explain = wrapper.querySelector('input')!;
			let moveFocus = true;
			composer.addEventListener('send', (event) => {
				event.preventDefault();
				composer.invalid = true;
				if (moveFocus) explain.focus();
			});
			composer.value = 'Mijn nummer is 123456782';
			await waitForUpdate(composer);
			wrapper.querySelector('button')!.focus();
			await userEvent.click(primaryButton(composer));
			expect(document.activeElement).toBe(explain);
			moveFocus = false;
			composer.invalid = false;
			await waitForUpdate(composer);
			wrapper.querySelector('button')!.focus();
			await userEvent.click(primaryButton(composer));
			await vi.waitFor(() => expect(composer.shadowRoot!.activeElement).toBe(textarea(composer)));
		});

		it('puts the focus in the text and says the error-text the app sets on a press with the focus elsewhere', async () => {
			const wrapper = await fixture<HTMLElement>('<div><button>Elders</button><nldd-message-composer error-text="Haal het burgerservicenummer uit je bericht"></nldd-message-composer></div>');
			el = wrapper as unknown as NLDDMessageComposer;
			const composer = wrapper.querySelector('nldd-message-composer')!;
			composer.addEventListener('send', (event) => {
				event.preventDefault();
				composer.invalid = true;
			});
			composer.value = 'Mijn nummer is 123456782';
			await waitForUpdate(composer);
			wrapper.querySelector('button')!.focus();
			await userEvent.click(primaryButton(composer));
			await vi.waitFor(() => expect(composer.shadowRoot!.querySelector('.message-composer__announcer')!.textContent).toBe('Haal het burgerservicenummer uit je bericht'));
			expect(composer.shadowRoot!.activeElement).toBe(textarea(composer));
		});
	});
});
