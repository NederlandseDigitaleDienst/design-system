export const nlddMessageComposerTranslations = {
	// The button that sends the text, and the one it turns into while an answer
	// comes in (`waiting`).
	'components.message-composer.send-action': 'Verstuur',
	'components.message-composer.stop-action': 'Stop',
	// The button that opens the file picker, with `attachable`.
	'components.message-composer.to-add-file-action': 'Bestand toevoegen',
	// Over the conversation, while you drag a file over it.
	'components.message-composer.drop-here-text': 'Zet hier neer om toe te voegen',
	// Read by a screen reader when the user adds an attachment or removes one.
	'components.message-composer.attachment-added-text': '{name} toegevoegd',
	'components.message-composer.attachment-removed-text': '{name} verwijderd',
	// With `maxlength`: the count under the field near the limit, and what a
	// screen reader hears when typing pauses there.
	'components.message-composer.remaining-one-text': 'Nog 1 teken',
	'components.message-composer.remaining-text': 'Nog {count} tekens',
	'components.message-composer.limit-reached-text': 'Maximaal aantal tekens bereikt',
	'components.message-composer.over-one-text': '1 teken te veel',
	'components.message-composer.over-text': '{count} tekens te veel',
	// Read with the field, so the limit is known before typing, and when sending
	// past it.
	'components.message-composer.maximum-text': 'Maximaal {max} tekens',
	'components.message-composer.too-long-error-text': 'Gebruik maximaal {max} tekens',
	'components.message-composer.pasted-image-file-name': 'afbeelding',
};

export type NLDDMessageComposerTranslations = typeof nlddMessageComposerTranslations;
