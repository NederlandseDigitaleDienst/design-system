import type { NLDDSheet } from '../../components/layout/sheet/sheet.js';

/**
 * What a consumer writes: the sheet is open while its id is in the address.
 * The page of this pattern shows the same lines. Returns a function that stops
 * listening.
 */
export function openSheetAtHash(sheet: NLDDSheet, link: HTMLElement): () => void {
	const hash = `#${sheet.id}`;
	const follow = () => {
		sheet.open = location.hash === hash;
	};
	const closed = () => {
		if (location.hash === hash) history.replaceState(history.state, '', location.pathname + location.search);
		link.focus();
	};
	addEventListener('hashchange', follow);
	sheet.addEventListener('close', closed);
	follow();
	return () => {
		removeEventListener('hashchange', follow);
		sheet.removeEventListener('close', closed);
	};
}
