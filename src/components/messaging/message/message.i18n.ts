export const nlddMessageTranslations = {
	// The label beside the author of a message an AI wrote, and what a screen
	// reader hears for it.
	'components.message.ai-label': 'AI',
	'components.message.ai-accessible-label': 'Gemaakt met AI',
	// What a screen reader hears for the dots while an answer is still coming in.
	'components.message.busy-label': 'Bezig met schrijven',
	// Before the time of a message that was changed after it was sent.
	'components.message.edited-label': 'Bewerkt',
	// In place of the text of a message that was deleted.
	'components.message.deleted-text': 'Dit bericht is verwijderd',
	// Under a message that did not arrive, with the two buttons beside it.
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
	// What a screen reader hears for the button with the reactions under a
	// message: {count} is how many there are, {emoji} the names of the emoji.
	'components.message.one-reaction-accessible-label': '1 reactie: {emoji}',
	'components.message.reaction-count-accessible-label': '{count} reacties: {emoji}',
	// The popover with the reactions: its title, the list of each emoji with
	// how many gave it, and who: the user as "Jij", with the others.
	'components.message.reactions-title': 'Reacties',
	'components.message.close-action': 'Sluit',
	'components.message.given-reactions-accessible-label': 'Gegeven reacties',
	'components.message.you-label': 'Jij',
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
