import markup from './form-explanation.html?raw';
import term from './form-explanation.term.html?raw';
import consent from './form-explanation.consent.html?raw';
import { patternStory } from '../pattern-story.js';
import { openSheetAtHash } from './open-sheet-at-hash.js';

export default {
	title: 'Patronen/Formulieren/Uitleg bij een vraag',
};

const wire = (root: HTMLElement) => {
	root.addEventListener('submit', (event) => event.preventDefault());
	const sheet = root.querySelector('nldd-sheet');
	if (sheet) openSheetAtHash(sheet, root.querySelector<HTMLElement>('a[href^="#"]')!);
};

export const Standaard = patternStory(markup, wire, 520);

export const EenBegrip = patternStory(term, wire);

export const Akkoord = patternStory(consent, wire, 520);
