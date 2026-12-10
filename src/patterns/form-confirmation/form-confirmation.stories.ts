import markup from './form-confirmation.html?raw';
import extended from './form-confirmation.extended.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Bevestiging',
};

export const Eenvoudig = patternStory(markup, undefined, 480);

export const Uitgebreid = patternStory(extended, undefined, 640);
