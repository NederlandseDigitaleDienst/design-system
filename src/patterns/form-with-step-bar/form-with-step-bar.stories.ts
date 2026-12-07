import markup from './form-with-step-bar.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Formulier met step-bar',
};

export const Standaard = patternStory(markup, (root) => {
	root.addEventListener('submit', (event) => event.preventDefault());
}, 640);
