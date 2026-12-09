import markup from './form-start.html?raw';
import anonymous from './form-start.anonymous.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Start',
};

const noSubmit = (root: HTMLElement) => {
	root.addEventListener('submit', (event) => event.preventDefault());
};

export const Standaard = patternStory(markup, noSubmit, 1000);

export const ZonderInloggen = patternStory(anonymous, noSubmit, 760);
