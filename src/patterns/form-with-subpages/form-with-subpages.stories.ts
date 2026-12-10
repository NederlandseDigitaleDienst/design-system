import markup from './form-with-subpages.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: "Patronen/Formulieren/Formulier met subpagina's",
};

export const Standaard = patternStory(markup, (root) => {
	root.addEventListener('submit', (event) => event.preventDefault());
	root.addEventListener('click', (event) => {
		const disclosure = (event.target as Element).closest('nldd-list-item-segment[disclosure]');
		const row = disclosure?.closest('nldd-list-item') as (HTMLElement & { expanded: boolean }) | null;
		if (!row) return;
		row.expanded = !row.expanded;
		// The track under the step you are in runs on to the subpage you are on, as long as that subpage is in view.
		// Collapsed, that subpage is out of view and the track runs on to the next step, which is still ahead.
		const cell = row.querySelector('nldd-step-cell')!;
		if (!row.querySelector('nldd-list-item-segment[current]')) return;
		if (row.expanded) cell.setAttribute('line', cell.getAttribute('position') === 'first' ? 'bottom' : 'both');
		else cell.removeAttribute('line');
	});
}, 720);
