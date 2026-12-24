/**
 * Walks up from a node and out of the shadow roots on the way, in one of two
 * ways.
 *
 * - Across: up the tree the node is in, and out of each shadow root to its
 *   host. A node in a slot goes to its own parent, not to the slot: this is
 *   where the node stands in the DOM.
 * - Drawn in: out of a slot into the shadow root that has it, and only then on
 *   to the host. This is where the node is drawn, as the `dialog` of an
 *   nldd-sheet stands in its own shadow root, around what the app puts in the
 *   sheet. It passes every element the first way passes, and those around the
 *   slots too.
 *
 * Both start at the node itself.
 */

/** `node` and its ancestors up to the document, out of each shadow root to its host. */
export function* ancestorsAcross(node: Node): Generator<Node> {
	for (let at: Node | null = node; at; at = at.parentNode ?? (at instanceof ShadowRoot ? at.host : null)) yield at;
}

/** Whether `node` is `container` or inside it, across shadow roots. */
export function isWithin(node: Node, container: Element): boolean {
	for (const at of ancestorsAcross(node)) if (at === container) return true;
	return false;
}

/** `closest()` across shadow roots, from `node` itself up. */
export function closestAcross(node: Node, selector: string): Element | null {
	for (const at of ancestorsAcross(node)) if (at instanceof Element && at.matches(selector)) return at;
	return null;
}

/** `node` and everything it is drawn in, up to the page: out of a slot into the
 *  shadow root that has it, and out of a shadow root to its host. */
export function* drawnIn(node: Node): Generator<Node> {
	let current: Node | null = node;
	while (current) {
		yield current;
		const slot: Node | null = current instanceof Element || current instanceof Text ? current.assignedSlot : null;
		current = slot ?? current.parentNode ?? (current instanceof ShadowRoot ? current.host : null);
	}
}

/** Whether `node` is `ancestor` or drawn in it, through the shadow roots and the slots. */
export function isDrawnIn(node: Node, ancestor: Element): boolean {
	for (const around of drawnIn(node)) if (around === ancestor) return true;
	return false;
}

/** `closest()` through the shadow roots and the slots on the way up. */
export function closestDrawnIn(node: Node, selector: string): Element | null {
	for (const around of drawnIn(node)) if (around instanceof Element && around.matches(selector)) return around;
	return null;
}
