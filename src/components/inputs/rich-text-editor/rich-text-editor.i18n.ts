export const nlddRichTextEditorTranslations = {
	// Accessible label on the "open link in new tab" badge that follows a real link.
	// {url} is the link's destination.
	'components.rich-text-editor.open-in-new-tab-label': 'Open link in nieuw tabblad: {url}',
	// Accessible label on an annotation's count badge. {count} is the number of
	// annotations on the range, {noun} is the singular/plural noun below, and {quote}
	// is the (truncated) annotated text.
	'components.rich-text-editor.annotation-count-label': "{count} {noun} op '{quote}'",
	// The noun used in annotation-count-label: singular for one annotation, plural
	// for more.
	'components.rich-text-editor.annotation-singular-lowercase': 'annotatie',
	'components.rich-text-editor.annotation-plural-lowercase': 'annotaties',
	// Shown where a typeahead list would be when it has no candidates. The first
	// while nothing has been typed after the trigger, the second for a query
	// without matches. A list's own emptyText overrides both.
	'components.rich-text-editor.typeahead-start-typing-text': 'Typ om te zoeken',
	'components.rich-text-editor.typeahead-no-results-text': 'Niets gevonden',
	// Read by a screen reader when a typeahead list opens or changes length. The
	// first for one candidate, the second for more; {count} is the number.
	'components.rich-text-editor.typeahead-one-result-text': '1 resultaat',
	'components.rich-text-editor.typeahead-results-text': '{count} resultaten',
	// The copy button on the head of a code block, and what it says after a try.
	'components.rich-text-editor.copy-code-action': 'Kopieer',
	'components.rich-text-editor.code-copy-success-text': 'Gekopieerd',
	'components.rich-text-editor.code-copy-failure-text': 'Kopiëren mislukt',
	// Read by a screen reader in place of a task's box, `- [ ]` and `- [x]`.
	'components.rich-text-editor.task-open-label': 'Taak, open',
	'components.rich-text-editor.task-done-label': 'Taak, afgerond',
	// Shown in the place of a variable (`{{startdatum}}`) that has no value yet.
	// {label} is the variable's label, such as "Startdatum".
	'components.rich-text-editor.variable-empty-text': '{label} nog niet ingevuld',
};

export type NLDDRichTextEditorTranslations = typeof nlddRichTextEditorTranslations;
