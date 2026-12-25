export const nlddMessageTranslations = {
	// The label beside the author of a message an AI wrote, and what a screen
	// reader hears for it.
	'components.message.ai-label': 'AI',
	'components.message.ai-accessible-label': 'Gemaakt met AI',
	// What a screen reader hears for the dots while an answer is still coming in.
	'components.message.busy-label': 'Bezig met schrijven',
	// Before the time of a message that was changed after it was sent.
	'components.message.edited-label': 'Bewerkt',
	'components.message.show-more-action': 'Toon meer',
	'components.message.show-less-action': 'Toon minder',
	// In place of the text of a message that was deleted.
	'components.message.deleted-text': 'Dit bericht is verwijderd',
	// Under a message that did not arrive, and the button under it that deletes
	// it; the buttons to retry and edit use the texts of those actions.
	'components.message.not-sent-error-text': 'Niet verstuurd',
	'components.message.delete-action': 'Verwijder',
	// The field a message turns into with `editing`, and the two buttons under it.
	'components.message.editor-accessible-label': 'Bericht bewerken',
	'components.message.cancel-edit-action': 'Annuleer',
	'components.message.save-edit-action': 'Bewaar',
	// The actions of a message, as buttons and as items in its menu. A button
	// says whose message it is, since every message has them: {action} is the
	// text of the button, {author} a name.
	'components.message.action-on-message-of-accessible-label': '{action}, bericht van {author}',
	'components.message.action-on-own-message-accessible-label': '{action}, je bericht',
	'components.message.to-add-emoji-action': 'Emoji toevoegen',
	'components.message.to-reply-action': 'Beantwoorden',
	// The button that copies the text: its tooltip, and what a screen reader
	// hears for it, which says whose message it is. {author} is a name.
	'components.message.copy-action': 'Kopieer',
	'components.message.copy-message-accessible-label': 'Kopieer het bericht',
	'components.message.copy-message-of-accessible-label': 'Kopieer het bericht van {author}',
	'components.message.copy-own-message-accessible-label': 'Kopieer je bericht',
	'components.message.copy-success-text': 'Gekopieerd',
	'components.message.copy-failure-text': 'Kopiëren mislukt',
	// The two buttons that rate an answer, which stay pressed.
	'components.message.good-answer-label': 'Goed antwoord',
	'components.message.bad-answer-label': 'Slecht antwoord',
	'components.message.retry-action': 'Probeer opnieuw',
	'components.message.read-aloud-action': 'Lees voor',
	'components.message.stop-reading-aloud-action': 'Stop met voorlezen',
	'components.message.to-share-action': 'Delen',
	'components.message.to-forward-action': 'Doorsturen',
	'components.message.to-edit-action': 'Bewerken',
	'components.message.to-delete-action': 'Verwijderen',
	// The button with a menu for the actions that do not stand beside it.
	'components.message.overflow-action': 'Meer acties',
	// The reactions under a message: the name of the row, and what a screen
	// reader hears for the button of each emoji: {emoji} is its name, {count}
	// how many gave it. Who gave it lists the user as "Jij", with the others.
	'components.message.reactions-accessible-label': 'Reacties',
	'components.message.one-reaction-accessible-label': '{emoji}, 1 reactie',
	'components.message.reaction-count-accessible-label': '{emoji}, {count} reacties',
	'components.message.you-label': 'Jij',
	// Who gave it, as one sentence: {names} are all but the last, separated by
	// commas. Without names how many, and after them how many more.
	'components.message.names-and-label': '{names} en {last}',
	'components.message.one-person-label': '1 persoon',
	'components.message.people-label': '{count} personen',
	'components.message.one-more-person-lowercase-label': 'nog 1 persoon',
	'components.message.more-people-lowercase-label': 'nog {count} personen',
	// Above who gave it, where the user cannot react. Not that they never could:
	// they can be among the names.
	'components.message.reactions-off-text': 'Reageren met emoji staat uit.',
	// The popover to add an emoji, and the name of each emoji in it.
	'components.message.emoji-accessible-label': 'Emoji',
	'components.message.emoji-thumbs-up-label': 'Duim omhoog',
	'components.message.emoji-heart-label': 'Hart',
	'components.message.emoji-smiling-face-label': 'Lachend gezicht',
	'components.message.emoji-party-popper-label': 'Feestknaller',
	'components.message.emoji-eyes-label': 'Ogen',
	'components.message.emoji-folded-hands-label': 'Gevouwen handen',
};

export type NLDDMessageTranslations = typeof nlddMessageTranslations;
