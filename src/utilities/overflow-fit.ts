/** What a bar knows when its items do not all fit. */
export interface OverflowFit {
	/** The width each item wants, in order. */
	widths: number[];
	/** The room for items: that of the bar, less its overflow button. */
	budget: number;
	/** The space between two items. */
	gap?: number;
	/** The index of the current item, or -1. */
	current: number;
	/**
	 * The items in the bar now, when nothing but the current item changed. Leave
	 * it out to choose the whole set again, after a change in room or content.
	 */
	previous?: Set<number>;
}

/** The indexes of the items that are in the bar now, for `previous`. */
export function shownIndexes(items: Element[]): Set<number> {
	return new Set(items.flatMap((item, i) => (item.hasAttribute('data-overflow') ? [] : [i])));
}

/**
 * Whether a row of this width fits. Half a pixel of slack: a bar as wide as its
 * content measures a fraction less than its items together, and would move one
 * that fits to the menu.
 */
export function rowFits(width: number, room: number): boolean {
	return width <= room + 0.5;
}

/** The width of a row of items. */
export function rowWidth(widths: number[], gap = 0): number {
	return widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(widths.length - 1, 0);
}

/**
 * Which items stay in a bar that is too narrow for all of them; the rest go to
 * its overflow menu. Shared by nldd-tab-bar and nldd-menu-bar, so both keep the
 * same items. What they measure, and how, is up to each.
 *
 * The current item stays, then the others in order for as long as they fit. A
 * change of current item alone moves as little as it can: one that is in the
 * bar already changes nothing, and one from the menu takes the place of the
 * last item in the bar.
 *
 * Can be empty, when there is no current item and the first one does not fit.
 */
export function itemsThatStay({ widths, budget, gap = 0, current, previous }: OverflowFit): Set<number> {
	const width = (shown: Set<number>): number => rowWidth([...shown].map((i) => widths[i]), gap);

	if (previous?.size && previous.size < widths.length) {
		const shown = new Set([...previous].sort((a, b) => a - b));
		const dropLast = (): boolean => {
			const last = [...shown].filter((i) => i !== current).pop();
			return last !== undefined && shown.delete(last);
		};
		if (current >= 0 && !shown.has(current)) {
			dropLast();
			shown.add(current);
		}
		// A wider item swapped in can push the row past the room it has.
		while (shown.size > 1 && !rowFits(width(shown), budget) && dropLast());
		return shown;
	}

	const shown = new Set<number>(current >= 0 ? [current] : []);
	for (let i = 0; i < widths.length; i++) {
		if (i === current) continue;
		shown.add(i);
		if (!rowFits(width(shown), budget)) {
			shown.delete(i);
			break;
		}
	}
	return shown;
}
