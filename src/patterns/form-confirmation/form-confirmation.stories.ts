import markup from './form-confirmation.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Bevestiging',
};

export const Standaard = patternStory(markup, undefined, 640);
