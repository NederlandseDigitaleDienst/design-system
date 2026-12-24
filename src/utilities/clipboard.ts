import { html, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from 'lit';
import { onAncestorScroll } from './scroll-ancestor.js';

/** Not in the DOM types: only Chromium has it. */
type PolicyDocument = Document & { featurePolicy?: { allowsFeature: (feature: string) => boolean } };

/**
 * Whether this page can write to the clipboard. A copy button that cannot would
 * only ever say that it failed, so it is left out. Off https there is no
 * `navigator.clipboard`. In an iframe of another site Chromium has it and then
 * refuses, unless the iframe has `allow="clipboard-write"`. Safari and Firefox
 * do not say what an iframe may do, so only a plain no counts.
 */
export function isClipboardAvailable(): boolean {
	return typeof window !== 'undefined'
		&& window.isSecureContext === true
		&& typeof navigator !== 'undefined'
		&& typeof navigator.clipboard?.writeText === 'function'
		&& (document as PolicyDocument).featurePolicy?.allowsFeature('clipboard-write') !== false;
}

/**
 * Copies `text`, and with `html` the same content with its formatting: an app
 * like Word takes that, and a plain field takes the text. Call it right in the
 * event handler, since a browser allows it only right after the press.
 */
export async function copyToClipboard(text: string, html = ''): Promise<void> {
	if (!isClipboardAvailable()) throw new Error('Clipboard API unavailable');
	if (html && typeof ClipboardItem === 'function' && typeof navigator.clipboard.write === 'function') {
		const blob = (type: string, content: string) => new Blob([content], { type });
		try {
			await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob('text/plain', text), 'text/html': blob('text/html', html) })]);
			return;
		} catch {
			// Not both, so the text alone.
		}
	}
	await navigator.clipboard.writeText(text);
}

type CopyButtonAppearance = 'neutral-tinted' | 'neutral-transparent' | 'neutral-base';

export type CopyState = 'idle' | 'success' | 'failure';

interface CopyButtonOptions {
	/** Writes to the clipboard, and rejects when that fails. */
	write: () => Promise<void>;
	/** The texts of the button and of the outcome. `label` is what a screen
	 *  reader hears for the button, when that is more than `action`. */
	texts: () => { action: string; label?: string; success: string; failure: string };
	appearance?: CopyButtonAppearance;
	placement?: 'top' | 'bottom' | 'left' | 'right';
	/** A scroll clears the outcome only once the button is out of what scrolls,
	 *  for a button in a list that scrolls by itself, as one that follows its
	 *  newest message. By default any scroll clears it. */
	keepWhileInView?: boolean;
}

/** Time to cross from the button onto the tooltip without losing it. */
export const COPY_LEAVE_DELAY_MS = 300;

/** How long the outcome of copying stays after a tap: on touch nothing ever
 *  leaves the button, so the focus would hold it until the next tap elsewhere.
 *  Also for copying without this controller, from a menu or a code block. */
export const COPY_TOUCH_DURATION_MS = 2000;

/**
 * A button that copies, and says whether that worked: a check mark and a
 * tooltip on the button, and the words for a screen reader. Used by
 * nldd-code-viewer and nldd-message, which import nldd-icon-button and
 * nldd-tooltip, and put `renderButton()` and, in an element with
 * `role="status"`, `announcement` in their template.
 *
 * The outcome stays while the pointer or the focus is on the button (WCAG
 * 1.4.13): a timer took it away before a screen magnifier user had found it.
 * Leaving the button, Escape, a scroll or a resize clears it: the page moves
 * under it, and the button may leave the screen.
 */
export class CopyButtonController implements ReactiveController {
	private _state: CopyState = 'idle';
	private _timer?: ReturnType<typeof setTimeout>;
	private _stopScroll?: () => void;
	/** The pointer of the last press on the button, '' for a keyboard. */
	private _pointerType = '';
	private _button: HTMLElement | null = null;

	constructor(private readonly host: ReactiveControllerHost & HTMLElement, private readonly options: CopyButtonOptions) {
		host.addController(this);
	}

	get state(): CopyState {
		return this._state;
	}

	/** What a screen reader hears. Empty when idle, so the next one is heard too.
	 *  A press with the same outcome as the last adds or drops a no-break space,
	 *  which is not spoken: a text that does not change is not said again, and
	 *  VoiceOver skips one that is the same as the last. */
	get announcement(): string {
		const { success, failure } = this.options.texts();
		const text = { idle: '', success, failure }[this._state];
		return text && this._again ? `${text}\u00a0` : text;
	}

	/** Whether the outcome is said again, as the same text. */
	private _again = false;
	/** The outcome said last, also after the button went back to rest: VoiceOver
	 *  compares with what it said, not with the empty text between. */
	private _said: CopyState = 'idle';

	hostDisconnected(): void {
		this.clear();
	}

	clear = (): void => {
		clearTimeout(this._timer);
		this._setState('idle');
	};

	press = async (event?: Event): Promise<void> => {
		this._button = (event?.currentTarget as HTMLElement | null) ?? null;
		// Safari and Firefox on Mac do not focus a button on click, and the outcome
		// clears on focusout. Without preventScroll a half-visible button scrolls
		// into view, and that scroll would clear the outcome right away.
		this._button?.focus?.({ preventScroll: true });
		let outcome: CopyState = 'success';
		try {
			await this.options.write();
		} catch {
			outcome = 'failure';
		}
		clearTimeout(this._timer);
		if (!this.host.isConnected) return;
		this._again = outcome === this._said && !this._again;
		this._said = outcome;
		this.host.requestUpdate();
		this._setState(outcome);
		if (this._pointerType && this._pointerType !== 'mouse') this._clearAfter(COPY_TOUCH_DURATION_MS);
	};

	private _clearAfter(delay: number): void {
		clearTimeout(this._timer);
		this._timer = setTimeout(this.clear, delay);
	}

	private _setState(state: CopyState): void {
		if (state === this._state) return;
		this._state = state;
		this._stopScroll?.();
		this._stopScroll = undefined;
		if (state === 'idle') return this.host.requestUpdate();
		const stopScroll = onAncestorScroll(this.host, this._handleScroll);
		window.addEventListener('resize', this.clear);
		this._stopScroll = () => {
			stopScroll();
			window.removeEventListener('resize', this.clear);
		};
		this.host.requestUpdate();
	}

	/** A scroll clears the outcome, with `keepWhileInView` only once the button
	 *  is out of what scrolls. */
	private _handleScroll = (event: Event): void => {
		if (!this.options.keepWhileInView) return this.clear();
		const button = (this._button ?? this.host).getBoundingClientRect();
		const area = event.currentTarget instanceof Element ? event.currentTarget.getBoundingClientRect() : new DOMRect(0, 0, innerWidth, innerHeight);
		if (button.bottom <= area.top || button.top >= area.bottom || button.right <= area.left || button.left >= area.right) this.clear();
	};

	private _handlePointerLeave = (): void => {
		// With focus on the button the outcome stays: a tap and a click both
		// focus it, and on touch the pointer leaves right after the tap.
		if (this._state === 'idle' || this._button?.matches(':focus-within')) return;
		this._clearAfter(COPY_LEAVE_DELAY_MS);
	};

	/** `appearance` overrides the one of the options, for a host that shows the
	 *  button in more than one place. */
	renderButton(appearance?: CopyButtonAppearance): TemplateResult {
		const { action, label = action } = this.options.texts();
		// The outcome is the name of the button too, for who comes back to it.
		const outcome = this.announcement;
		return html`
			<nldd-tooltip
				text=${outcome || action}
				placement=${this.options.placement ?? 'bottom'}
				?open=${this._state !== 'idle'}
				@dismiss=${this.clear}
				@pointerenter=${() => clearTimeout(this._timer)}
				@pointerleave=${this._handlePointerLeave}
			>
				<nldd-icon-button
					appearance=${appearance ?? this.options.appearance ?? 'neutral-tinted'}
					size="sm"
					icon=${this._state === 'success' ? 'check-mark' : 'copy'}
					accessible-label=${outcome || label}
					tooltip-timing="never"
					@pointerdown=${(event: PointerEvent) => { this._pointerType = event.pointerType; }}
					@keydown=${() => { this._pointerType = ''; }}
					@click=${this.press}
					@focusout=${this.clear}
				></nldd-icon-button>
			</nldd-tooltip>
		`;
	}
}
