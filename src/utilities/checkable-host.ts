import type { LitElement, ReactiveController } from 'lit';
import { setOwnedAttribute } from './attribute-owned.js';
import { setState } from './element-state.js';
import { submitOnEnter } from './form-implicit-submission.js';
import type { RadioPosition } from './radio-position.js';

/**
 * Makes an element itself the checkbox, the switch or the radio.
 *
 * A native input in a shadow root is out of reach of the page: a `<label>`
 * points at the element around it, so its click and its text never arrive, and
 * a radio in there is a group of one. With the role on the element the browser
 * does all of that by itself.
 *
 * What an input would have done comes from here: the state it announces, its
 * name, its place in the tab order, and the click and the keys. What only one
 * control does, such as the arrow keys of a radio, stays with that control.
 */

type CheckableElement = LitElement & {
	checked: boolean;
	disabled: boolean;
	required: boolean;
	noTab?: boolean;
	decorative?: boolean;
	readonly internals: ElementInternals;
};

interface CheckableOptions {
	role: 'checkbox' | 'switch' | 'radio';
	/** Its name when the element gives one itself; a `<label>` names it otherwise. */
	label: () => string;
	/** A click or the space bar, never on a disabled control. */
	activate: (e: Event) => void;
	/** What `aria-checked` says, where that is more than on or off. */
	checked?: () => string;
	/** Its place in the group, which a screen reader reads out and which decides
	 *  whether Tab stops here. Null for a radio outside a group. */
	position?: () => RadioPosition | null;
}

export class CheckableHost implements ReactiveController {

	/** The aria-label written here, so only that one is taken back. */
	private _appliedLabel: string | null = null;
	/** Whether Space went down on this control, so its keyup may switch it. */
	private _spaceDown = false;

	constructor(private host: CheckableElement, private options: CheckableOptions) {
		host.addController(this);
		host.addEventListener('click', this._onClick);
		host.addEventListener('keydown', this._onKeyDown);
		host.addEventListener('keyup', this._onKeyUp);
		host.addEventListener('blur', this._onBlur);
	}

	hostUpdated(): void {
		const { host, options } = this;
		if (import.meta.env?.DEV) setState(host, 'labeled', host.internals.labels.length > 0);
		if (host.decorative) {
			for (const name of ['role', 'aria-checked', 'aria-disabled', 'aria-required', 'aria-posinset', 'aria-setsize', 'tabindex']) host.removeAttribute(name);
			this._appliedLabel = setOwnedAttribute(host, 'aria-label', '', this._appliedLabel);
			return;
		}
		host.setAttribute('role', options.role);
		host.setAttribute('aria-checked', options.checked?.() ?? String(host.checked));
		this._appliedLabel = setOwnedAttribute(host, 'aria-label', options.label(), this._appliedLabel);
		this._write('aria-disabled', host.disabled || undefined);
		// Of a radio it is the group that is required, not the option.
		this._write('aria-required', (host.required && options.role !== 'radio') || undefined);
		const position = options.position?.();
		if (options.position) {
			this._write('aria-posinset', position?.posInSet);
			this._write('aria-setsize', position?.setSize);
		}
		// A disabled control is not in the tab order, as a native one is not.
		const tabbable = !host.disabled && !host.noTab && position?.tabbable !== false;
		host.setAttribute('tabindex', tabbable ? '0' : '-1');
	}

	private _write(name: string, value: true | number | undefined): void {
		if (value === undefined) this.host.removeAttribute(name);
		else this.host.setAttribute(name, String(value));
	}

	private get _inert(): boolean {
		return this.host.disabled || this.host.decorative === true;
	}

	private _onClick = (e: Event): void => {
		if (!this._inert) this.options.activate(e);
	};

	/** The keys a native one answers to: space, and Enter for the form. */
	private _onKeyDown = (e: KeyboardEvent): void => {
		if (this._inert) return;
		if (e.key === ' ') {
			// With one of these it is a shortcut of the browser or the system.
			if (e.ctrlKey || e.altKey || e.metaKey) return;
			// Also while the key is held, or the page scrolls.
			e.preventDefault();
			if (!e.repeat) this._spaceDown = true;
		} else {
			submitOnEnter(this.host, e);
		}
	};

	/** On letting go, as a native one does, so moving away first changes nothing. */
	private _onKeyUp = (e: KeyboardEvent): void => {
		if (e.key !== ' ' || !this._spaceDown) return;
		this._spaceDown = false;
		if (!this._inert) this.options.activate(e);
	};

	private _onBlur = (): void => {
		this._spaceDown = false;
	};
}
