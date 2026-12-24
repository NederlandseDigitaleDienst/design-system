export const nlddMultiLineTextFieldTranslations = {
	// With `counter`: what the field says under the text, and what a screen
	// reader hears when typing pauses near the limit.
	'components.multi-line-text-field.remaining-one-text': 'Nog 1 teken',
	'components.multi-line-text-field.remaining-text': 'Nog {count} tekens',
	'components.multi-line-text-field.limit-reached-text': 'Maximaal aantal tekens bereikt',
	'components.multi-line-text-field.over-one-text': '1 teken te veel',
	'components.multi-line-text-field.over-text': '{count} tekens te veel',
	// Read with the field when it gets focus, so the limit is known before typing.
	'components.multi-line-text-field.maximum-text': 'Maximaal {max} tekens',
	'components.multi-line-text-field.too-long-error-text': 'Gebruik maximaal {max} tekens',
};

export type NLDDMultiLineTextFieldTranslations = typeof nlddMultiLineTextFieldTranslations;
