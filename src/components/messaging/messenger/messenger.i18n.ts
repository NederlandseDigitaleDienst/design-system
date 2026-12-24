export const nlddMessengerTranslations = {
	// Where the field stood, in a conversation that is `closed`.
	'components.messenger.closed-text': 'Je kunt niet meer reageren.',
	// Above the field while the connection is restored; a text sent meanwhile stays in the field.
	'components.messenger.reconnecting-text': 'Verbinding verbroken. Opnieuw verbinden…',
	// The same line after the user sent while it reconnects, until the text changes.
	'components.messenger.unsent-text': 'Niet verstuurd. Opnieuw verbinden…',
	// The line once it has reconnected for 10 seconds without success.
	'components.messenger.reconnecting-failed-text': 'Verbinden lukt niet. Probeer het later opnieuw.',
	// That line after the user sent; {text} is the line.
	'components.messenger.unsent-failed-text': 'Niet verstuurd. {text}',
	// The same line for 3 seconds once the connection is back.
	'components.messenger.reconnected-text': 'Verbinding hersteld',
};

export type NLDDMessengerTranslations = typeof nlddMessengerTranslations;
