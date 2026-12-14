export const nlddMessageTranslations = {
	// The label beside the author of a message an AI wrote, and what a screen
	// reader hears for it.
	'components.message.ai-label': 'AI',
	'components.message.ai-accessible-label': 'Gemaakt met AI',
	// What a screen reader hears for the dots while an answer is still coming in.
	'components.message.busy-text': 'Bezig met schrijven',
	// The button that copies the text: its tooltip, and what a screen reader
	// hears for it, which says whose message it is. {author} is a name.
	'components.message.copy-action': 'Kopieer',
	'components.message.copy-message-label': 'Kopieer het bericht',
	'components.message.copy-message-of-label': 'Kopieer het bericht van {author}',
	'components.message.copy-own-message-label': 'Kopieer je bericht',
	'components.message.copy-success-text': 'Gekopieerd',
	'components.message.copy-failure-text': 'Kopiëren mislukt',
};

export type NLDDMessageTranslations = typeof nlddMessageTranslations;
