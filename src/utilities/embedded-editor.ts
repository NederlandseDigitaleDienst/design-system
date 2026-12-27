import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { NLDDRichTextEditor } from '../components/inputs/rich-text-editor/rich-text-editor.js';
import { shortcutsAvailable } from './shortcut.js';

/** The most rows the plain field of a composer or a message shows, and an
 *  editor in its place. */
export const MAX_ROWS = 10;
/** What an editor has when nobody sets them: a framework sets the property and
 *  not the attribute, so the value says whether the app did. */
const DEFAULT_ROWS = 6;
const DEFAULT_MAX_ROWS = 0;

/** The key that sends: Enter, with Cmd/Ctrl+Enter, or only the latter. */
export type SendKey = 'enter' | 'mod-enter';

interface EmbeddedEditorOptions {
	/** The editor asks to send, with Enter or Cmd/Ctrl+Enter. */
	onSend: () => void;
	/** The `send-key` of the host, read at each of its updates. */
	sendKey?: () => SendKey;
}

/**
 * Whether a key press in a plain field sends, as Enter does in the editor:
 * Enter without Shift or Alt, not while an input method composes, and not on
 * a touch screen, where Enter starts a new line. With `mod-enter` only
 * together with Cmd or Ctrl.
 */
export function sendsOnEnter(event: KeyboardEvent, sendKey: SendKey = 'enter'): boolean {
	if (event.key !== 'Enter' || event.shiftKey || event.altKey) return false;
	if (sendKey === 'mod-enter' && !event.metaKey && !event.ctrlKey) return false;
	if (event.isComposing || event.keyCode === 229) return false;
	return shortcutsAvailable();
}

/**
 * An nldd-rich-text-editor of the app that a component takes in a slot in
 * place of its plain field, as nldd-message-composer and nldd-message do: the
 * editor gets `enter-sends` and the send key of the host, one row to start from and ten at most (unless the
 * app set `rows` or `max-rows`), and its toolbar the size `sm`, also a toolbar
 * put in later. Its `send` goes no further than the host, which gets
 * `onSend` instead.
 */
export class EmbeddedEditorController implements ReactiveController {
	private _editor: NLDDRichTextEditor | null = null;

	private _observer: MutationObserver | null = null;

	constructor(host: ReactiveControllerHost & HTMLElement, private readonly options: EmbeddedEditorOptions) {
		host.addController(this);
		host.addEventListener('send', (event) => {
			if (!this.editor || event.target !== this.editor) return;
			event.stopImmediatePropagation();
			this.options.onSend();
		});
	}

	/** The editor in use, or null for the plain field. */
	get editor(): NLDDRichTextEditor | null {
		return this._editor;
	}

	/** The editor among what a slot holds. */
	static find(slot: HTMLSlotElement): NLDDRichTextEditor | null {
		return (slot.assignedElements().find((element) => element.localName === 'nldd-rich-text-editor') ?? null) as NLDDRichTextEditor | null;
	}

	/** The text of the editor, tidied as a send leaves it: a pair without text
	 *  and a link without an address go. The host calls this once its own checks
	 *  let the text go out, as the editor leaves that to it. Null without an
	 *  editor. */
	settle(): string | null {
		if (!this._editor) return null;
		this._editor._settle(true);
		return this._editor.value;
	}

	/** Uses `editor`, or stops using the one there was with null. */
	adopt(editor: NLDDRichTextEditor | null): void {
		if (this._editor && this._editor !== editor) {
			this._editor._senderTidies = false;
			this._editor._sendKey = 'enter';
		}
		this._editor = editor;
		this._watch();
		if (!editor) return;
		editor.enterSends = true;
		this.hostUpdated();
		// The host tidies the text when it sends, after its own checks: settle().
		editor._senderTidies = true;
		if (!editor.hasAttribute('rows') && (editor.rows ?? DEFAULT_ROWS) === DEFAULT_ROWS) editor.rows = 1;
		if (!editor.hasAttribute('max-rows') && (editor.maxRows ?? DEFAULT_MAX_ROWS) === DEFAULT_MAX_ROWS) editor.maxRows = MAX_ROWS;
	}

	hostConnected(): void {
		// Moved in the DOM: the slot keeps its editor, and no slotchange comes again.
		this._watch();
	}

	hostUpdated(): void {
		if (this._editor) this._editor._sendKey = this.options.sendKey?.() ?? 'enter';
	}

	hostDisconnected(): void {
		this._observer?.disconnect();
		this._observer = null;
	}

	/** Keeps the toolbar of the editor at the size `sm`, also one put in later. */
	private _watch(): void {
		this.hostDisconnected();
		const editor = this.editor;
		if (!editor) return;
		const sync = (): void => {
			const toolbar = editor.querySelector(':scope > nldd-toolbar[slot="toolbar"]');
			if (toolbar && toolbar.getAttribute('size') !== 'sm') toolbar.setAttribute('size', 'sm');
		};
		this._observer = new MutationObserver(sync);
		this._observer.observe(editor, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot'] });
		sync();
	}
}
