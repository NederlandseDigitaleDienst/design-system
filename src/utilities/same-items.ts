/**
 * Whether two lists hold the same items in the same order, by identity. A list
 * that is not there (null or undefined) is the same as none only when the other
 * is empty too.
 *
 * For a property that takes a new array: setting one that holds the same items
 * still counts as a change for Lit and renders the element again.
 */
export function sameItems<T>(a: readonly T[] | null | undefined, b: readonly T[] | null | undefined): boolean {
	const left = a ?? [];
	const right = b ?? [];
	return left.length === right.length && left.every((item, i) => item === right[i]);
}
