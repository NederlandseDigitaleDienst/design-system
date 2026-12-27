import type { LitElement, ReactiveController } from 'lit';
import { setOwnedAttribute } from './attribute-owned.js';
import { setState } from './element-state.js';
import { submitOnEnter } from './form-implicit-submission.js';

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
	/** Whether Tab stops here, where a group decides. */
	tabbable?: () => boolean;
}

export class CheckableHost implements ReactiveController {

	/** The aria-label written here, so only that one is taken back. */
	private _appliedLabel: string | null = null;

	constructor(private host: CheckableElement, private options: CheckableOptions) {
		host.addController(this);
		host.addEventListener('click', this._onClick);
		host.addEventListener('keydown', this._onKeyDown);
	}

	hostUpdated(): void {
		const { host, options } = this;
		if (import.meta.env?.DEV) setState(host, 'labeled', host.internals.labels.length > 0);
		if (host.decorative) {
			for (const name of ['role', 'aria-checked', 'aria-disabled', 'aria-required', 'tabindex']) host.removeAttribute(name);
			this._appliedLabel = setOwnedAttribute(host, 'aria-label', '', this._appliedLabel);
			return;
		}
		host.setAttribute('role', options.role);
		host.setAttribute('aria-checked', options.checked?.() ?? String(host.checked));
		this._appliedLabel = setOwnedAttribute(host, 'aria-label', options.label(), this._appliedLabel);
		this._flag('aria-disabled', host.disabled);
		// Of a radio it is the group that is required, not the option.
		this._flag('aria-required', host.required && options.role !== 'radio');
		// A disabled control is not in the tab order, as a native one is not.
		const tabbable = !host.disabled && !host.noTab && options.tabbable?.() !== false;
		host.setAttribute('tabindex', tabbable ? '0' : '-1');
	}

	private _flag(name: string, on: boolean): void {
		if (on) this.host.setAttribute(name, 'true');
		else this.host.removeAttribute(name);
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
			// Also while the key is held, or the page scrolls.
			e.preventDefault();
			if (!e.repeat) this.options.activate(e);
		} else {
			submitOnEnter(this.host, e);
		}
	};
}
