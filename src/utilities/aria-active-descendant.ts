/**
 * Says which option is active while focus stays in `input`. By reference, not
 * by id: the input sits in a shadow root and the option does not, and an id
 * does not resolve across that boundary. The option needs its role on the
 * element itself, since a reference cannot point into its shadow root.
 */
export function setActiveDescendant(input: Element | null | undefined, option: Element | null | undefined): void {
	if (!input) return;
	if (!option) {
		input.removeAttribute('aria-activedescendant');
	} else if (!('ariaActiveDescendantElement' in input)) {
		(input as Element).setAttribute('aria-activedescendant', option.id);
	} else if (input.ariaActiveDescendantElement !== option) {
		input.ariaActiveDescendantElement = option;
	}
}
