import { foldText } from '../../../utilities/text-fold.js';
import type { NLDDMenuItem } from './menu-item.js';
import type { MenuVariant } from './menu.template.js';

/** The default `filterFn` of a menu: a substring of the text, the value or an
 *  alias, whatever its case or accents. */
export function matchesQuery(query: string, item: NLDDMenuItem): boolean {
	const q = foldText(query);
	return [item.text, item.value, ...item.aliases.split(' ')].some((term) => foldText(term).includes(q));
}

/**
 * The item whose text was typed in full, whatever its case or accents and the
 * spaces around it. With more than one, the one with `chosenValue`, then the
 * one spelled that way. A disabled item cannot be chosen by typing it either.
 */
export function itemNamed(items: NLDDMenuItem[], text: string, chosenValue?: string): NLDDMenuItem | null {
	const typed = text.trim();
	if (!typed) return null;
	const named = items.filter((item) => !item.disabled && foldText(item.text.trim()) === foldText(typed));
	return named.find((item) => (item.value || item.text) === chosenValue)
		?? named.find((item) => item.text.trim().toLowerCase() === typed.toLowerCase())
		?? named[0] ?? null;
}

/** How well an item answers a query: 0 when it is what was typed, 1 when its
 *  text starts with it, 2 for any other match. */
function matchRank(query: string, item: NLDDMenuItem): number {
	const q = foldText(query);
	const text = foldText(item.text);
	if ([text, foldText(item.value), ...foldText(item.aliases).split(' ')].includes(q)) return 0;
	return text.startsWith(q) ? 1 : 2;
}

const childrenOf = (el: Element): HTMLElement[] => Array.from(el.children) as HTMLElement[];
const isGroup = (el: Element): boolean => el.localName === 'nldd-menu-group';

/**
 * Puts the best matches first, within each group and between two dividers.
 * The elements belong to the page, which may render them again, so they stay
 * where they are and only CSS `order` changes. A screen reader counts in the
 * order of the document, so the place in the list is spelled out.
 */
export class MenuRanking {
	private _query = '';
	/** How well each item answers the query. Empty while nothing is sorted. */
	private _ranks = new Map<Element, number>();

	constructor(private _menu: HTMLElement & { variant: MenuVariant }) {}

	/** Sorts on `query`. An empty one puts everything back. */
	rankOn(query: string): void {
		this._query = query;
		this.refresh();
	}

	/** Sorts again on the same query, for items that came or went. */
	refresh(): void {
		if (!this._query && this._ranks.size === 0) return;
		this._ranks.clear();
		const parts = childrenOf(this._menu).filter((el) => !el.hasAttribute('slot'));
		if (!this._query) {
			this._reset(parts);
			return;
		}
		const sorted = this._sort(parts);
		sorted.forEach((el, index) => { el.style.order = String(index + 1); });
		if (this._menu.variant !== 'listbox') return;
		const shown = sorted.filter((el) => this._ranks.has(el) && !el.hidden);
		shown.forEach((item, index) => {
			item.setAttribute('aria-posinset', String(index + 1));
			item.setAttribute('aria-setsize', String(shown.length));
		});
	}

	/** `items` as they are on screen, so the keys follow what is there. */
	inOrder(items: NLDDMenuItem[]): NLDDMenuItem[] {
		return this._ranks.size > 0 ? items.sort((a, b) => Number(a.style.order) - Number(b.style.order)) : items;
	}

	/** The item to start on: the best match, in whatever group it is, and
	 *  otherwise the first. */
	best(items: NLDDMenuItem[]): NLDDMenuItem | null {
		const rank = (item: NLDDMenuItem): number => this._ranks.get(item) ?? 0;
		return items.reduce<NLDDMenuItem | null>((best, item) => (best && rank(best) <= rank(item) ? best : item), null);
	}

	/** Every element in the order it gets, each group followed by what is in it. */
	private _sort(elements: HTMLElement[]): HTMLElement[] {
		const sorted: HTMLElement[] = [];
		let section: HTMLElement[] = [];
		const endSection = (): void => {
			sorted.push(...section.sort((a, b) => this._ranks.get(a)! - this._ranks.get(b)!));
			section = [];
		};
		for (const el of elements) {
			if (el.localName === 'nldd-menu-item') {
				this._ranks.set(el, matchRank(this._query, el as NLDDMenuItem));
				section.push(el);
				continue;
			}
			endSection();
			sorted.push(el);
			if (isGroup(el)) sorted.push(...this._sort(childrenOf(el)));
		}
		endSection();
		return sorted;
	}

	private _reset(parts: HTMLElement[]): void {
		for (const el of parts.flatMap((part) => (isGroup(part) ? [part, ...childrenOf(part)] : [part]))) {
			el.style.removeProperty('order');
			if (!el.getAttribute('style')) el.removeAttribute('style');
			el.removeAttribute('aria-posinset');
			el.removeAttribute('aria-setsize');
		}
	}
}
