import markup from './form-with-sections.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Formulier met secties',
};

export const Standaard = patternStory(markup, (root) => {
	root.addEventListener('submit', (event) => event.preventDefault());
});
