import markup from './form-address.html?raw';
import found from './form-address.found.html?raw';
import notFound from './form-address.not-found.html?raw';
import known from './form-address.known.html?raw';
import abroad from './form-address.abroad.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Formulieren/Adres',
};

const noSubmit = (root: HTMLElement) => {
	root.addEventListener('submit', (event) => event.preventDefault());
};

export const Standaard = patternStory(markup, noSubmit);

/**
 * Wijzigen puts the street and the town under the row, filled with what the
 * lookup found, and moves focus to the street. What a consumer writes.
 */
const editFound = (root: HTMLElement) => {
	noSubmit(root);
	root.addEventListener('click', async (event) => {
		const button = (event.target as Element).closest('nldd-button[text="Wijzigen"]');
		if (!button) return;
		const row = button.closest('nldd-form-field-row')!;
		button.closest('[slot="help-text"]')!.remove();
		// The street and the town of the example where nothing was found, filled in.
		const template = document.createElement('template');
		template.innerHTML = notFound;
		const fields = [...template.content.querySelectorAll('nldd-form-field-row ~ nldd-form-field')];
		fields[0].querySelector('nldd-text-field')!.setAttribute('value', 'Voorbeeldstraat');
		fields[1].querySelector('nldd-text-field')!.setAttribute('value', 'Voorbeeldstad');
		row.after(...fields);
		const street = row.nextElementSibling!.querySelector('nldd-text-field') as HTMLElement & { updateComplete: Promise<unknown> };
		await street.updateComplete;
		street.focus();
	});
};

export const Gevonden = patternStory(found, editFound);

export const NietGevonden = patternStory(notFound, noSubmit);

export const Buitenland = patternStory(abroad, noSubmit);

export const Bekend = patternStory(known, noSubmit);
