import { property } from 'lit/decorators.js';
import { LitElement, type ReactiveController } from 'lit';
import { setState } from './element-state.js';
import { setOwnedAttribute } from './owned-attribute.js';

// Abstract, so an abstract base (nldd-code-editor and nldd-text-editor share
// NLDDCodeMirrorElement) can be mixed in too.
type Constructor<T = Record<string, unknown>> = abstract new (...args: any[]) => T;

/** A part of a description: an element to point at, or a text to say. */
export type DescriptionPart = Element | string;

/** An element that accepts references to the elements describing it. */
export interface DescribedElement {
	describedByParts: readonly DescriptionPart[];
	accessibleDescription: string;
	accessibleDescribedBy: string;
	/** The element the description belongs to. Override where it differs. */
	describedTarget(): Element | null;
	/** Elements the component itself adds to the description. */
	ownDescriptions(): readonly Element[];
	/** The hidden element in the shadow root that carries `accessible-description`. */
	_descriptionTextElement: HTMLElement | null;
	/** The hidden elements in the shadow root that carry the texts of `describedByParts`. */
	_fieldTextElements: HTMLElement[];
	/** `describedByParts` as elements, with each text in a hidden element of its own. */
	_fieldDescriptions(onSelf: boolean): readonly Element[];
	/** What the app gives as the description. */
	_appDescriptions(onSelf: boolean): readonly Element[];
}

/**
 * Points an element at the elements that describe it.
 *
 * Element references and not ids, because an id only resolves inside the tree
 * of the element that carries it. An `aria-describedby="err"` on an input in a
 * shadow root cannot find an error text in the light DOM: the attribute is
 * written, the id is right, and the description comes out empty.
 * `ariaDescribedByElements` takes the elements themselves and crosses the
 * boundary.
 */
export function applyDescribedBy(
	target: Element | null | undefined,
	elements: readonly Element[],
	onSelf = false,
): void {
	if (!target) return;

	// A component that wraps another one hands the question on rather than
	// answering it. nldd-checkbox-field renders an nldd-checkbox, and only that
	// one knows which element inside itself is the control.
	if (!onSelf && 'describedByParts' in target) {
		const described = target as unknown as DescribedElement;
		if (!sameParts(described.describedByParts, elements)) described.describedByParts = [...elements];
		return;
	}

	const el = target as Element & { ariaDescribedByElements: readonly Element[] | null };
	el.ariaDescribedByElements = elements.length ? [...elements] : null;
}

/** Whether two lists of parts hold the same items in the same order. */
function sameParts(a: readonly DescriptionPart[] | null | undefined, b: readonly DescriptionPart[]): boolean {
	return Boolean(a) && a!.length === b.length && a!.every((part, i) => part === b[i]);
}

/**
 * What a part of the description of an input is, which decides where it is
 * read: the supporting label, then what is wrong, then the help text. That is
 * the order they stand in on screen: the supporting label under the label, the
 * validation under the input, the help text under that.
 */
export type InputDescriptionKind = 'supporting-label' | 'validation' | 'help-text';

const KIND_ORDER: readonly InputDescriptionKind[] = ['supporting-label', 'validation', 'help-text'];

/** Per input, what each source contributes, per kind. */
const contributions = new WeakMap<Element, Map<object, Map<InputDescriptionKind, readonly DescriptionPart[]>>>();

/** Per input without `describedByParts`, the aria-description written here, so only that is taken back. */
const ownedDescriptions = new WeakMap<Element, string | null>();

/** Per input without `describedByParts`, the elements written here. Not read back from
 *  `ariaDescribedByElements`, which leaves out an element that left the page. */
const writtenElements = new WeakMap<Element, readonly Element[]>();

/**
 * Adds what one source says about an input to its description, or replaces
 * what that source said before as this kind.
 *
 * The description of an input comes from more than one place: nldd-form-field
 * gives its supporting label and help text, an nldd-validation-list gives the
 * items on screen. Each says only its own part, and the input hears all of
 * them, in the order of `InputDescriptionKind`. No source overwrites another,
 * and none has to know what the others said, so a list outside a form field
 * describes its input as well as one inside.
 *
 * `input` is the element the description belongs to: a control of this
 * system, which puts the parts where it renders them; a native control, which
 * is pointed at the elements and says the texts as `aria-description`; or a
 * form field that is a `group`, described as a native element is.
 *
 * Only what changed is written: a control renders on each new list, and one
 * that adds a child of its own on render would set its observers off again.
 */
export function contributeInputDescribedBy(input: Element, source: object, kind: InputDescriptionKind, parts: readonly DescriptionPart[]): void {
	let bySource = contributions.get(input);
	if (!bySource) contributions.set(input, (bySource = new Map()));
	let byKind = bySource.get(source);
	const before = byKind?.get(kind) ?? [];
	if (sameParts(before, parts)) return;
	if (!byKind) bySource.set(source, (byKind = new Map()));
	if (parts.length) byKind.set(kind, [...parts]);
	else byKind.delete(kind);
	if (!byKind.size) bySource.delete(source);
	writeInputDescription(input);
}

/** Takes back everything one source said about an input. */
export function withdrawInputDescribedBy(input: Element, source: object): void {
	if (!contributions.get(input)?.delete(source)) return;
	writeInputDescription(input);
}

/** Writes the description of an input from what every source contributed, in the order of the kinds. */
function writeInputDescription(input: Element): void {
	const bySource = contributions.get(input);
	const parts: DescriptionPart[] = [];
	for (const kind of KIND_ORDER) {
		for (const byKind of bySource?.values() ?? []) parts.push(...(byKind.get(kind) ?? []));
	}
	if ('describedByParts' in input) {
		const described = input as unknown as DescribedElement;
		if (!sameParts(described.describedByParts, parts)) described.describedByParts = parts;
		return;
	}
	// A native control, or a form field that is a group: the elements by
	// reference, the texts as an attribute. Not every browser reflects
	// `ariaDescription`, and support for the attribute is not complete
	// everywhere; every input of this system takes the texts as elements.
	const elements = parts.filter((part): part is Element => typeof part !== 'string');
	const texts = parts.filter((part): part is string => typeof part === 'string');
	const el = input as Element & { ariaDescribedByElements: readonly Element[] | null };
	if (!sameParts(writtenElements.get(input) ?? [], elements)) {
		el.ariaDescribedByElements = elements.length ? elements : null;
		if (elements.length) writtenElements.set(input, elements);
		else writtenElements.delete(input);
	}
	ownedDescriptions.set(input, setOwnedAttribute(input, 'aria-description', texts.join(' '), ownedDescriptions.get(input) ?? null));
}

/**
 * Announces that a control is invalid, on the element assistive software meets.
 *
 * Nothing is drawn for it, and that is a decision rather than an omission: what
 * is wrong belongs in an nldd-validation-list, in words. A red ring
 * around a single checkbox would say the option is wrong, while it is the
 * question that is unanswered. Choosing not to show it is no reason to keep
 * quiet about it, so `aria-invalid` goes on regardless.
 *
 * A component that wraps another one hands the state on, the same way it hands
 * on the description.
 */
export function applyInvalid(target: Element | null | undefined, invalid: boolean, onSelf = false): void {
	if (!target) return;
	if (!onSelf && 'invalid' in target) {
		(target as Element & { invalid: boolean }).invalid = invalid;
		return;
	}
	if (invalid) target.setAttribute('aria-invalid', 'true');
	else target.removeAttribute('aria-invalid');
}

/**
 * Lets nldd-form-field hand a control the help and error texts that describe
 * it, wherever that control renders them.
 *
 * The component answers where, because only it knows: a text field describes
 * its inner input, a radio group describes itself because it carries the role,
 * and an editor describes the contenteditable it builds. Override
 * `describedTarget()` when the default of "the first native control in my
 * shadow root" is not it.
 *
 * A controller, not an `updated()` override: a component that defines its own
 * `updated()` would have to remember to call super, and forgetting that fails
 * silently in exactly the way this mixin exists to prevent.
 */
export function DescribedBy<T extends Constructor<LitElement>>(
	Base: T,
): T & Constructor<DescribedElement> {
	abstract class DescribedByMixin extends Base implements DescribedElement {
		/** What nldd-form-field and nldd-validation-list say about this control,
		 *  in the order it is read: elements to point at, and texts that sit in a
		 *  shadow root no reference from here can reach, such as the supporting
		 *  label of a field. Each text becomes a hidden element in this shadow root.
		 *  Written by `contributeInputDescribedBy`; a consumer never writes this:
		 *  the app has `accessible-described-by` and `accessible-description`. */
		@property({ attribute: false })
		describedByParts: readonly DescriptionPart[] = [];

		/**
		 * A description in words, read after the name, role and state, as
		 * `aria-description` would. Extra information, never the name: a button
		 * with only an icon still needs its `accessible-label`. Not shown; prefer
		 * `accessible-described-by` to text that is on the page. That one wins
		 * when it finds an element, as `aria-describedby` wins from
		 * `aria-description`.
		 */
		@property({ type: String, reflect: true, attribute: 'accessible-description' })
		accessibleDescription = '';

		/**
		 * IDs of elements whose text describes this control, separated by spaces,
		 * as `aria-describedby` takes them. Looked up in the tree of this element
		 * and handed to the control inside, where an `aria-describedby` on the
		 * host would not reach. Read after the name, role and state, after the
		 * help and error text of an nldd-form-field. Looked up again on each render
		 * and when focus comes in, so an element added later counts from then on.
		 */
		@property({ type: String, reflect: true, attribute: 'accessible-described-by' })
		accessibleDescribedBy = '';

		/** The hidden element that carries `accessible-description` in the shadow
		 *  root, for the control to point at. Public for the same reason as
		 *  `describedTarget()`. */
		_descriptionTextElement: HTMLElement | null = null;

		/** The hidden elements that carry the texts of `describedByParts`. Public
		 *  for the same reason as `describedTarget()`. */
		_fieldTextElements: HTMLElement[] = [];

		/** The aria-description this element wrote on itself, so it only takes
		 *  back its own. */
		_appliedDescription: string | null = null;

		constructor(...args: any[]) {
			super(...args);
			const apply: ReactiveController = {
				hostUpdated: () => {
					const target = this.describedTarget();
					// A component that is the control itself, such as an
					// nldd-radio-button carrying role="radio", puts the ARIA on its own
					// element. Handing it on there would hand it to itself, and a
					// component that does that renders forever.
					const onSelf = target === this;
					applyDescribedBy(target, [...this._fieldDescriptions(onSelf), ...this._appDescriptions(onSelf), ...this.ownDescriptions()], onSelf);
					// Optional: nldd-button carries this mixin for its description and
					// has no validity of its own.
					const invalid = (this as { invalid?: boolean }).invalid;
					if (invalid !== undefined) applyInvalid(target, invalid, onSelf);
				},
			};
			this.addController(apply);
			// An element named by `accessible-described-by` may arrive after this
			// one; look again when it matters, as focus arrives.
			this.addEventListener('focusin', () => {
				if (this.accessibleDescribedBy) this.requestUpdate();
			});
		}

		/**
		 * `describedByParts` as elements, in their order: an element as it is, a
		 * text as a hidden element in this shadow root for the control to point
		 * at. A control that is this element says the texts itself instead (see
		 * `_appDescriptions`). Public for the same reason as `describedTarget()`.
		 */
		_fieldDescriptions(onSelf: boolean): readonly Element[] {
			const parts = this.describedByParts.filter((part) => typeof part !== 'string' || (!onSelf && part.trim()));
			const texts = parts.filter((part): part is string => typeof part === 'string').map((text) => text.trim());
			const elements = this._fieldTextElements;
			while (elements.length > texts.length) elements.pop()?.remove();
			texts.forEach((text, i) => {
				let el = elements[i];
				// Made again when it left the shadow root, which a component that
				// clears its root or renders a new one does.
				if (!el || el.getRootNode() !== this.shadowRoot) {
					el = document.createElement('span');
					el.hidden = true;
					el.dataset.fieldDescription = '';
					// Beside Lit's content, as the element of `accessible-description`.
					this.shadowRoot?.append(el);
					elements[i] = el;
				}
				el.textContent = text;
			});
			let next = 0;
			return parts.map((part) => (typeof part === 'string' ? elements[next++] : part));
		}

		/**
		 * What the app gives as the description: the elements that
		 * `accessible-described-by` names, or else the text of
		 * `accessible-description`. Public for the same reason as
		 * `describedTarget()`.
		 *
		 * A control that is this element cannot point into its own shadow root,
		 * so it says the texts of nldd-form-field here too, before its own.
		 */
		_appDescriptions(onSelf: boolean): readonly Element[] {
			const ids = (this.accessibleDescribedBy ?? '').split(/\s+/).filter(Boolean);
			const root = this.getRootNode() as Document | ShadowRoot;
			const named = ids
				.map((id) => (root.getElementById ? root.getElementById(id) : null))
				.filter((el): el is HTMLElement => el !== null);
			setState(this, 'no-description-target', named.length < ids.length);
			const text = named.length ? '' : (this.accessibleDescription ?? '').trim();
			// A control that is this element cannot point into its own shadow
			// root, so it says the text itself. As an attribute: not every browser
			// reflects `ariaDescription`. Only ever takes back what it wrote.
			if (onSelf) {
				const said = [...this.describedByParts.filter((part): part is string => typeof part === 'string').map((t) => t.trim()), text].filter(Boolean).join(' ');
				this._appliedDescription = setOwnedAttribute(this, 'aria-description', said, this._appliedDescription);
				return named;
			}
			if (text) {
				let el = this._descriptionTextElement;
				if (!el || el.getRootNode() !== this.shadowRoot) {
					el = document.createElement('span');
					el.hidden = true;
					el.dataset.description = '';
					// Beside Lit's content, not in the template: this holds because
					// Lit never clears a root it renders into.
					this.shadowRoot?.append(el);
					this._descriptionTextElement = el;
				}
				el.textContent = text;
				return [el];
			}
			this._descriptionTextElement?.remove();
			this._descriptionTextElement = null;
			return named;
		}

		/**
		 * The element the description belongs to. Override where it differs.
		 *
		 * Public rather than protected because TypeScript refuses to emit a
		 * declaration for an anonymous class with protected members, and a mixin
		 * returns exactly that. Same reason `formValue()` is public in
		 * FormAssociated.
		 */
		describedTarget(): Element | null {
			return this.shadowRoot?.querySelector('input, textarea, select') ?? null;
		}

		/**
		 * Elements the component itself adds to the description, after those of
		 * nldd-form-field: the popover in the `interest` slot of nldd-button.
		 * Request an update when this changes. Public for the same reason as
		 * `describedTarget()`.
		 */
		ownDescriptions(): readonly Element[] {
			return [];
		}
	}
	// Annotated rather than inferred: an inferred mixin return type writes the
	// whole anonymous class into the .d.ts, privates of the base included, and
	// TypeScript refuses to emit that (TS4094). Nesting two mixins makes it
	// certain.
	return DescribedByMixin as unknown as T & Constructor<DescribedElement>;
}
