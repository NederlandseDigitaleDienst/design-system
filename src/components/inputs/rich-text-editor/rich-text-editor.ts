/**
 * Nederlandse Digitale Dienst Rich Text Editor Component (Lit + TypeScript)
 *
 * A hybrid markdown editor built on CodeMirror 6 (via NLDDCodeMirrorElement):
 * the document stays plain markdown text, but formatting is shown inline (bold
 * is bold, headings are larger, links are colored) while the syntax markers
 * stay visible, only dimmed (the iA Writer / Kirby approach). No WYSIWYG tree,
 * so the data stays portable.
 *
 * Framed like the other input fields by default. `embedded` drops the frame,
 * fill, padding and focus ring, for an editor inside a composition (e.g. a
 * message field) that owns its chrome and focus; the caret is then a
 * prominent accent.
 *
 * A toolbar is markup: put an nldd-toolbar in the `toolbar` slot, or
 * anywhere on the page inside an element with `rich-text-editor-for` set to the
 * editor's id, and give each control a `rich-text-editor-command`. The editor runs
 * the command, gives focus back to the text and keeps the control's state:
 * `selected` on a toggle, a menu item or a segmented-control item, the list
 * type on a segmented control, and `disabled` where the command cannot run.
 * Controls without the attribute, such as a send button, are left alone.
 *
 * There is no built-in toolbar: which controls, in what order, is the app's. A
 * consumer can also drive formatting itself via the command methods
 * (toggleBold/toggleItalic/toggleInlineCode/toggleStrikethrough/
 * toggleTextHighlight/
 * toggleHeading/toggleBulletList/toggleTaskList/toggleQuote/toggleLink/runCommand
 * to toggle, and setHeading/setList for picker-style "set" semantics), reads
 * the active formats with getState(), listens to the state-change event to
 * render toggle states, forwards padding clicks with focusFromPoint() and puts
 * the caret after the last character with focusAtEnd(). Cmd/Ctrl+B/I/E/K are
 * bound out of the box.
 *
 * Enter in a list or a quote puts the next marker down, and Enter on an empty
 * item ends the list, or steps one level out of a nested one. A marker typed
 * where the editor already put one does not stack: `- ` on a fresh `- `, or right
 * after the bullet of an item with text, stays one bullet, `2. ` on `2. ` stays `2. `, `> ` on `> ` one quote. `1. ` on a later
 * number starts a numbered list under the item above, and a marker of the other
 * kind takes the place of the editor's: `1. ` on `- ` makes a numbered list at
 * that level. Spaces typed before a
 * marker nest it one level under the item above, at the indent markdown needs
 * (2 spaces under `- `, 3 under `1. `); Cmd/Ctrl+] does the same, and so does a
 * space typed before the marker of an item that is there already, the way to
 * nest on a phone: each space one level deeper, next to a nested item above
 * first and then under it. Backspace right
 * after a marker is the way back: a nested item steps one level out, an item
 * on the first level leaves the list. Cmd/Ctrl+Z brings back what was typed. Pasted text and a value the app sets stay as they are.
 *
 * With the marks hidden (the default) a task item (`- [ ]`, `- [x]`) reads as a box in the
 * place of its bullet, and like every other mark shows its markdown on the line
 * the caret is on. A click on the box checks or unchecks it without moving the
 * caret. Cmd/Ctrl+Shift+Enter does the same for the tasks on the lines of the
 * selection, in both syntax modes. The box is no tab stop: Tab leaves the
 * editor. A screen reader reads "Taak, open" or "Taak, afgerond" in its place.
 *
 * A code block that names its language after the backticks is highlighted in
 * it, as in nldd-code-viewer; the grammar loads with the first such block. Its
 * opening line is the head of the block, with a "Kopieer" button at the right
 * edge that copies the code without its fences and says "Gekopieerd" or
 * "Kopiëren mislukt", as the code viewer does: the outcome stays while the
 * pointer or the focus is on the button, and goes when you leave it, press
 * Escape or go on in the editor. In an editable editor the button is no tab
 * stop (select and copy is the keyboard route); read-only or disabled it can be
 * focused. Where the browser does not allow copying (without https, or in an
 * iframe of another site without `allow="clipboard-write"`) there is no button.
 * Commands keep focus on the editor. An inline toggle wraps the selected text
 * (whitespace at its edges stays outside the markers), unwraps a run the caret
 * is in, and with the caret at the very end of a run steps out of it. Bold that
 * a typed space has broken (`**woord **`) keeps its styling while the caret is
 * inside; the space moves outside the markers when the caret leaves.
 * insertAtCursor(text) puts text at the caret and replaceRange(from, to, text)
 * writes at the same clean offsets getSelection() reads. applyChanges(changes)
 * takes text from outside, such as what a collaborator types, without moving
 * the caret or entering the user's undo history. An @-mention typeahead
 * (mentionSource) collapses to an atomic token, further typeahead lists on
 * their own trigger (typeaheads) write what you tell them to, and a W3C-style
 * annotation overlay (annotations) marks ranges with a light tint and a count
 * badge without touching the underlying text.
 *
 * To show the value, render the markdown into nldd-rich-text, which uses the
 * same type, bold and code as the editor. A mention is stored as
 * `[@Name](user:id)`: turn it into `<a href="…" data-mention>Name</a>` (or a
 * `span` when there is no page for the person), without the `@`. A link reads
 * as the same token there; a span keeps the color and the icon without the tint.
 *
 * `==text==` marks text, as a highlighter does: for what someone still has to
 * fill in or look at, not for a remark (that is an annotation). It is no
 * CommonMark or GFM, so the renderer needs it too: markdown-it-mark in
 * markdown-it, the `mark` extension in Python-Markdown's pymdown-extensions.
 * It renders to `<mark>`, which nldd-rich-text shows in the same color.
 * The `==` opens and closes as `_` does, so never inside a word: `a==b` stays
 * text. A field whose renderer does not read it sets `no-text-highlight`.
 *
 * A variable is data the app already has, named in the text as `{{key}}`, as
 * in a mail merge: `Je begint op {{startdatum}}.` The editor shows the value
 * from `variables` in its place, and the stored text keeps the key, so it stays
 * right when the value changes. A variable is one fixed piece, as a mention
 * is: the caret steps over it, the first Backspace or Delete next to it selects
 * it and the second removes it, and to change it you put another in its place. The app fills in the values when it renders the
 * text, with Mustache for example. Not with a template engine that runs code,
 * such as Jinja: the text is the user's. A variable goes in like any other
 * text: from a typeahead whose `insert` writes `{{key}}`, with
 * insertAtCursor(), or typed whole, when its closing braces make it one.
 *
 * A link destination typed without a scheme gets one when the caret leaves it:
 * `[tekst](google.com)` becomes `[tekst](https://google.com)`, an email address
 * gets `mailto:`. A link pasted or dropped whole gets it at once. Whatever ends
 * its first part in a dot and letters, as a host does, gets `https://`, also
 * `handleiding.md`, which may be a file or a site (`.md` is a top-level
 * domain): a relative path to a file starts with `/`, `./`, `#` or `?`. Any
 * other path (`contact`, `docs/handleiding`, `v1.2`) stays relative, `http:` or
 * `file:` is written out, and a merge field (`{{url}}`) and a value the app sets
 * stay as they are. The open-link badge reads every destination that way, so a
 * renderer should too: an older value can still hold `google.com`, which a
 * browser reads as a path under the page.
 *
 * A line indented four spaces stays text, unlike CommonMark, where it starts a
 * code block: in a field for prose that is pasted or indented text, and code
 * takes a fence. That holds whatever the line starts with, so `    - punt` is no
 * list and `    # kop` no heading; in a list the four spaces count from the
 * text of the item. Turn indented code off in the renderer too, so the page
 * shows what the editor showed: `md.disable('code')` in markdown-it and
 * markdown-it-py, for example.
 *
 * Text pasted at the start of a line becomes the markdown it looks like: the
 * indent all its lines share goes, a bullet from Word or Outlook (`•` and a
 * tab) becomes `- `, and a pasted list nests the way typing does (with indent
 * of its own one level under the item above, without it at the level of the
 * empty item it lands on). A list of several lines pasted at the end of a line
 * with text starts on the next line. Cmd/Ctrl+Z brings back the text as pasted, and
 * Cmd/Ctrl+Shift+V pastes it as it is. Nothing changes in a code block.
 *
 * Formatted text, from a page, a mail or a document, keeps its formatting: the
 * editor writes it as Markdown, with its code, bold, italic, links, lists,
 * quotes, headings and tables. That includes a list from Word or Outlook, the
 * bold and italic Google Docs writes in its styles, and the boxes of a task
 * list; a heading, quote, table or list pasted among text gets lines of its
 * own, so the text around it stays out of it, and one cell of a spreadsheet
 * comes in as its text. Bold in a heading or a header cell goes. Code from a
 * code editor comes in as it is, also with bold or italic in its colors, and
 * so does text whose formatting says nothing more. So does all text in code,
 * and with Cmd/Ctrl+Shift+V. A code block keeps its lines, also from a site
 * that writes each line as an element of its own, without a label or copy
 * button next to the code. Line breaks in text that keeps them, as a message
 * in a chat, stay lines, and a code block in a pasted list item keeps its
 * indent.
 * Nothing in what is pasted runs or loads: a link that would run comes in as
 * its text. An image that is only in the clipboard comes in as its alt text,
 * or in nldd-message-composer with `attachable` as a file it attaches.
 *
 * @element nldd-rich-text-editor
 * @keywords wysiwyg, rich text editor, markdown, teksteditor, message composer, chat, bericht
 * @related nldd-multi-line-text-field, nldd-code-editor, nldd-rich-text, nldd-message-composer
 *
 * @attr {'none'|'vertical'|'auto'} resize - 'none' (fixed) | 'vertical' (drag) | 'auto' (grow, default)
 * @attr {number} rows - Minimum visible rows (the floor in every resize mode). Default: 6.
 * @attr {number} max-rows - Most visible rows: past them the text scrolls inside the editor, under its toolbar, which stays in view, and fades at the edge where more text waits. For a field that must not grow with its text, such as a message field or a comment under a list. Below `rows` it wins: the editor then also starts at `max-rows`. Default: 0, no limit (the editor grows and the page scrolls).
 * @attr {string} placeholder - Placeholder text shown while empty
 * @attr {boolean} embedded - Drops the frame, fill, padding and focus ring, for an editor inside a composition that provides them
 * @attr {string} accessible-label - Accessible label forwarded to the editor. Set automatically by nldd-form-field.
 * @attr {boolean} wrap - Wrap long lines (default true; prose wraps)
 * @attr {string} syntax - 'hidden' (default) or 'visible'. 'visible': every formatting mark stays in view, dimmed, a bullet as the character you typed (`-`, `*` or `+`), for people who write markdown. 'hidden': the marks of bold, italic, strikethrough, highlight, inline code, links and the `#` of a heading are hidden and come back where the caret or the selection touches that construct, so the text reads closer to the result while what you edit is still the markdown. A bullet reads as a dot, and shows its character on the line the caret is on. A quote reads as a line on the left per level, at the level the result gives each line, as in nldd-rich-text, with the spaces after a `>` beyond the first hidden and a missing one made room for, so every level is the same step; with the caret anywhere in it, its `>` marks and spaces show instead. A `---` line reads as a divider until the caret is on it, and a code block loses its closing ``` line until the caret is in it, since its own tint and edge already say what it is. Its opening line stays as the head of the block, with only the backticks hidden: the language as a label on the left, the copy button on the right. The numbers of a numbered list stay, in the color of the text: they are content. Read-only and disabled hide every mark, which makes a clean read view. The value is plain markdown either way.
 * @attr {boolean} annotatable - Enable the annotation overlay (off by default). Annotations only render when this is set.
 * @attr {boolean} enter-sends - Enter sends: the editor fires `send` instead of starting a new line, and Shift+Enter starts one, continuing a list or a quote. Not in a code block, where Enter stays a new line, not while a typeahead is open or a composition is under way, and not on a touch screen, whose keyboard has no Shift: there the send button sends. Cmd/Ctrl+Enter sends too, also from a code block and with a typeahead open. Set automatically by nldd-message-composer and nldd-message, whose `send-key` can leave Enter a new line.
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Field name for form submission
 * @attr {string} input-id - Sets the id on the editable element. Set automatically by nldd-form-field.
 * @attr {string} value - Editor content (markdown). A value the app sets is kept as it is: the editor keeps the numbers of a numbered list in sequence while the user edits that list, not when the value is set. Only the part that differs changes, so the caret and the selection stay with their text, and the change stays out of the undo history.
 * @attr {boolean} required - Required state
 * @attr {boolean} no-spellcheck - Turns spellchecking off. It is on by default, like the other text fields, and leaves out what is not running text: inline code and code blocks, the address of a link and a bare URL (the link text is checked), and mentions. Autocorrect and autocapitalize follow the user's own settings, as in the other fields, also with `no-spellcheck`. Two limits come from the browser: text that was already there is checked once you edit near it, not when the editor opens (the editor lives in a shadow root; Firefox only checks around the caret), and markup that changes how a line is built, such as starting a list item, hides the underlines on that line until you type on.
 * @attr {boolean} no-text-highlight - Turns `==text highlight==` off, for a field whose markdown renderer does not read it: `==` stays plain text and the `textHighlight` command does nothing (a control for it is disabled).
 * @attr {boolean} readonly - Readonly state (focusable and selectable, not editable)
 * @attr {boolean} disabled - Disabled state
 * @attr {object} translations - Override the editor's assistive-tech strings (the open-in-new-tab link badge, the annotation count badge, the label of a task's box, the copy button of a code block and the text of a variable without a value). Unset keys fall back to Dutch.
 *
 * @prop {MentionSource} mentionSource - Consumer-supplied @-mention candidate source (property only). Without it, @-typeahead is inert.
 * @prop {string} mentionQuery - What may follow the `@` of a mention, as a regular expression source (property only). Default: letters with any accent, digits, `_`, `.`, `+` and `-`. Allow one space to search on a full name, as in `@sam jansen`.
 * @prop {Function} mentionEmptyText - What to say when the @-list has no candidates, called with the typed query (property only). Without it the list says "Typ om te zoeken" or "Niets gevonden", both translatable. Return null to close the list without a word.
 * @prop {Typeahead[]} typeaheads - Your own typeahead lists next to the @-mention (property only): each a trigger character (`#`, `:`, `/`) that opens its list at a line start, after whitespace or after an opening bracket or quote, also with `**`, `_`, `~~` or `==` in between (`(@sam`, `**@sam`), not inside a word, a `source` that returns candidates for the text typed after it, an optional `query` (a regular expression for what may follow the trigger, such as a space in a full name), an optional `emptyText` (what to say when there are no candidates, instead of the translated default) an optional `insert` that decides what a choice writes (by default the trigger, the text and a space) and an optional `showTrigger` (false leaves the trigger off the rows). Lists on one trigger are merged in order. A screen reader hears how many candidates there are when the list opens or changes length, and the empty text when there are none. A candidate is `{ id, text, supportingText? }` and can carry an `avatar` (its row then takes two lines, the supporting text under the text; `avatar.name` or `avatar.initials` set the initials when `text` is not the name), an `icon` or a `symbol` for its row.
 * @prop {Annotation[]} annotations - Consumer-supplied annotation overlay (property only). Anchored by offset and mapped through edits; the text stays clean. Requires `annotatable`. Assign a NEW array to apply changes (Lit dirty-checks by identity, so in-place mutation like `.push()` won't re-render): `editor.annotations = [...editor.annotations, next]`.
 * @prop {RichTextEditorVariable[]} variables - Data the text can name as `{{key}}` (property only): each `{ key, label, value? }`. The editor shows the value in the place of the key, with the label on hover, as one piece the caret steps over and a second Backspace removes; without a value it says "Startdatum nog niet ingevuld". The stored text keeps the key. A key that is not listed stays text. Assign a new array to apply a change.
 *
 * @slot toolbar - An nldd-toolbar above the text, inside the frame. Its controls with `rich-text-editor-command` drive this editor. Sticks to the top of the scroll container, below the page's own bars (`--context-inset-top`), while the editor grows past it; in an `embedded` editor it keeps 8px from that edge while it sticks. No line under it: while it sticks, the text fades under it. With `max-rows` it stays above the text, which scrolls under it and fades there.
 *
 * @globalattr {string} rich-text-editor-command - The command a control runs on its editor: a name from `runCommand()`, with an argument after a colon (`setHeading:2`, `setList:task`). On an nldd-toggle-button, nldd-button, nldd-icon-button, `<button>` or nldd-menu-item, also in a toolbar's overflow menu. On an nldd-segmented-control the command takes the value of the chosen item: `rich-text-editor-command="setList"` with items `none`, `bullet`, `ordered` and `task`, where a second click on the list that is on turns it off. Works inside the editor (its `toolbar` slot), inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with the editor. The editor sets `selected` and `disabled` on it, so do not set those yourself. Disabled: undo and redo without history, indent and outdent where the list item cannot move, copy and cut without a selection, the inline formats in code and the block formats in a code block, and everything but copy in a read-only editor. `setHeading` steps out of a code block first, so "Paragraaf" is the way out.
 * @globalattr {string} rich-text-editor-for - Set on any element that holds controls for an editor elsewhere on the page, such as an nldd-toolbar in a bar of the page: the editor's id. Its controls with `rich-text-editor-command` drive that editor. The id is looked up in the document, not in a shadow root.
 *
 * @fires input - When the user changes the content (detail: { value }). Setting `value` or calling `applyChanges()` does not fire it.
 * @fires change - When the content is committed on blur (detail: { value })
 * @fires state-change - When the selection or content changes (detail: RichTextEditorState), for toolbar toggle state
 * @fires mention - When an @-mention is inserted (detail: MentionInsertedDetail with id, text, from, to; clean offsets, like getSelection())
 * @fires typeahead - When a candidate from one of the `typeaheads` is chosen (detail: TypeaheadChosenDetail with trigger, candidate, from, to; clean offsets)
 * @fires send - With `enter-sends`, when Enter asks to send the text (detail: { value }). The editor first settles the text as a blur does, so it renders the way it looked: a space at the edge of bold goes out of it, and a link address being typed gets its `https://`. It also tidies what nobody means to send: a pair pressed on and left empty goes, a link without an address keeps its text, a link without text gets its address (`<https://…>` with a scheme, `[/pad](/pad)` without, its address as written), a bullet, numbered item, task, heading or quote without text goes, line and all (with text the editor shows under it, also after an empty line, that text joins it, and a task keeps its box), and so do empty lines at the start and the end. A `-` or `1.` typed on its own, without a space, goes as text. A readonly editor tidies nothing. In nldd-message-composer and nldd-message it leaves the text as it is, and they tidy it once their checks let it go out. Clearing it is up to whoever sends.
 * @fires annotation-click - When an annotation's count badge is clicked (detail: { ids: string[], rect: DOMRect }); rect is the badge's viewport box so a consumer can anchor its own note UI to it
 *
 * @method focusAtEnd() - Focuses the editor with the caret after the last character, as it is after typing the text. For a field that opens with text to change in it, such as a message being edited.
 */
import { relabel } from './rich-text-editor.labels.js';
import { type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { closeCompletion } from '@codemirror/autocomplete';
import { EditorView, drawSelection, dropCursor } from '@codemirror/view';
import { Compartment, Prec, Transaction, type EditorState, type Extension } from '@codemirror/state';
import { history, undo as cmUndo, redo as cmRedo, undoDepth, redoDepth } from '@codemirror/commands';
import { NLDDCodeMirrorInput } from '../../../utilities/codemirror-input.js';
import { minimalChange } from '../../../utilities/codemirror-element.js';
import { nlddCodeMirrorTheme } from '../../../utilities/codemirror-theme.js';
import { markdownEditing, markdownLanguage } from './rich-text-editor.markdown.js';
import { mentionInsert, mentionToken, mentionRangeAt } from './rich-text-editor.mention.js';
import {
	hasInvalidQuery,
	typeaheads as typeaheadExtension,
	type MentionSource,
	type MentionInsertedDetail,
	type Typeahead,
	type TypeaheadChoice,
} from './rich-text-editor.mentions.js';
import { dropEmptyPairs, repairHeldEmphasis } from './rich-text-editor.emphasis.js';
import { sendChanges } from './rich-text-editor.outgoing.js';
import { completeLinkDestination, linkDestination, pendingDestinationChanges } from './rich-text-editor.link-destination.js';
import { setVariables, variableTokens, type RichTextEditorVariable } from './rich-text-editor.variables.js';
import { spellcheck } from './rich-text-editor.spellcheck.js';
import { annotations as annotationExtension, setAnnotations, currentAnnotations, type Annotation } from './rich-text-editor.annotations.js';
import { AnnotationClipboard } from './rich-text-editor.clipboard.js';
import { richTextEditorKeymap } from './rich-text-editor.keymap.js';
import type { SendKey } from '../../../utilities/embedded-editor.js';
import { sendOnEnter } from './rich-text-editor.enter-sends.js';
import { orderedListRenumber } from './rich-text-editor.ordered-list.js';
import { dragToMove, dragMovePlugin } from './rich-text-editor.drag.js';
import { linkBadgeTooltip, linkOpenBadge } from './rich-text-editor.links.js';
import { stableCursor } from './rich-text-editor.cursor.js';
import { focusSelectionGuard } from './rich-text-editor.focus-selection.js';
import { hiddenSyntax } from './rich-text-editor.hidden-syntax.js';
import { clipboardMarkdown } from '../../../utilities/markdown-from-clipboard.js';
import { inCode } from './rich-text-editor.syntax.js';
import { onLinesOfItsOwn } from './rich-text-editor.paste.js';
import { lineHighSelection } from './rich-text-editor.selection.js';
import {
	toggleInlineWrap,
	indentListItems as cmIndentListItems,
	outdentListItems as cmOutdentListItems,
	canIndentListItem as cmCanIndent,
	canOutdentListItem as cmCanOutdent,
	toggleHeading as cmToggleHeading,
	setHeading as cmSetHeading,
	toggleBulletList as cmToggleBulletList,
	toggleTaskList as cmToggleTaskList,
	setList as cmSetList,
	toggleQuote as cmToggleQuote,
	toggleLink as cmToggleLink,
	toggleCodeBlock as cmToggleCodeBlock,
	readActiveFormats,
	EMPTY_FORMATS,
	type HeadingLevel,
	type ListType,
	type RichTextEditorState,
	type RichTextEditorActiveFormats,
} from './rich-text-editor.commands.js';
import { richTextEditorStyles } from './rich-text-editor.styles.js';
import { richTextEditorTemplate } from './rich-text-editor.template.js';
import { ANNOTATION_SENTINEL, stripSentinels, docToClean, cleanToDoc, sentinelPositions } from './rich-text-editor.annotation-sentinels.js';
import { nlddRichTextEditorTranslations, type NLDDRichTextEditorTranslations } from './rich-text-editor.i18n.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { tasks } from './rich-text-editor.tasks.js';
import { codeCopy } from './rich-text-editor.code-copy.js';
import { setState, styleState } from '../../../utilities/element-state.js';
import { overflowsBlock } from '../../../utilities/scroll-overflow.js';
import { ScrollFadeController } from '../../../utilities/scroll-fade.js';
import { scrollFadeMaskSize } from '../../../utilities/scroll-fade-mask.js';
import { ToolbarBinding, StuckToolbar } from './rich-text-editor.toolbar.js';

/** One change for `applyChanges()`: the text from `from` to `to` becomes
 *  `insert`. Offsets are clean, in the text before any of the changes. */
export interface TextChange {
	from: number;
	to?: number;
	insert?: string;
}

/** Takes the images that are only in the clipboard, for a paste. */
export interface ImageTaker {
	name: (src: string, alt: string) => string | null;
	done: (pasted: boolean) => void;
}

/** A Cmd/Ctrl+Shift+V waiting for its paste event, or for the editor to read
 *  the clipboard itself where none comes (Safari). */
interface PlainPaste {
	timer?: ReturnType<typeof setTimeout>;
	/** The editor read the clipboard and pasted. */
	done?: boolean;
}

export type ResizeMode = 'none' | 'vertical' | 'auto';
export type RichTextEditorSyntax = 'visible' | 'hidden';
export type { HeadingLevel, ListType, RichTextEditorState, RichTextEditorActiveFormats } from './rich-text-editor.commands.js';
export type {
	MentionCandidate,
	MentionSource,
	MentionInsertedDetail,
	Typeahead,
	TypeaheadCandidate,
	TypeaheadSource,
	TypeaheadChosenDetail,
	TypeaheadTrigger,
} from './rich-text-editor.mentions.js';
export { DEFAULT_TYPEAHEAD_QUERY } from './rich-text-editor.mentions.js';
export type { Annotation } from './rich-text-editor.annotations.js';
export type { RichTextEditorVariable } from './rich-text-editor.variables.js';

@customElement('nldd-rich-text-editor')
export class NLDDRichTextEditor extends withTranslations(NLDDCodeMirrorInput, nlddRichTextEditorTranslations) {

	static override styles = richTextEditorStyles;

	@property({ reflect: true, converter: reflectNonDefault<ResizeMode>('auto') })
	resize: ResizeMode = 'auto';

	@property({ attribute: 'max-rows', reflect: true, converter: reflectNonDefault<number>(0) })
	maxRows = 0;

	@property({ type: Boolean, reflect: true })
	embedded = false;

	@property({ type: Boolean, reflect: true })
	wrap = true;

	@property({ reflect: true, converter: reflectNonDefault<RichTextEditorSyntax>('hidden') })
	syntax: RichTextEditorSyntax = 'hidden';

	/** Whether the annotation overlay is enabled. Off by default; set the
	 *  `annotatable` attribute to turn it on (so the comment affordance and the
	 *  overlay only appear when the consumer opts in). */
	@property({ type: Boolean, reflect: true })
	annotatable = false;

	/** Enter sends the text, Shift+Enter starts a new line. */
	@property({ type: Boolean, reflect: true, attribute: 'enter-sends' })
	enterSends = false;

	/** Turns spellchecking off. On by default, without code, URLs and mentions. */
	@property({ type: Boolean, reflect: true, attribute: 'no-spellcheck' })
	noSpellcheck = false;

	/** Turns `==text highlight==` off: `==` is plain text, and the
	 *  `textHighlight` command does nothing. */
	@property({ type: Boolean, reflect: true, attribute: 'no-text-highlight' })
	noTextHighlight = false;

	/** Consumer-supplied @-mention source: called with the text typed after `@`
	 *  and returns (a promise of) candidates. Property only (set via JS); without
	 *  it, @-typeahead is inert. */
	@property({ attribute: false })
	mentionSource?: MentionSource;

	/** What may follow the `@` of a mention, as a regular expression without
	 *  anchors or capturing groups. Property only. Without it: letters with any
	 *  accent, digits, `_`, `.`, `+` and `-`. Allow one space to search on a full
	 *  name: `'[\\p{L}\\p{M}\\p{N}_.+-]*(?: [\\p{L}\\p{M}\\p{N}_.+-]+)?'`. */
	@property({ attribute: false })
	mentionQuery?: string;

	/** What to say when the @-list has no candidates. Without it: "Typ om te
	 *  zoeken" or "Niets gevonden" (translatable). Called with the typed query;
	 *  return null to close without a word. Property only. */
	@property({ attribute: false })
	mentionEmptyText?: (query: string) => string | null | undefined;

	/** Your own typeahead lists next to the @-mention, each on its own trigger
	 *  character. Property only. Read on every keystroke, so a new array takes
	 *  effect at once. */
	@property({ attribute: false })
	typeaheads: Typeahead[] = [];

	/** Consumer-supplied annotations (W3C-style overlay). Property only (set via
	 *  JS). Render only when `annotatable` is on. The text stays clean; these
	 *  render as a light tint and a count badge, anchored by offset and mapped
	 *  through edits.
	 *
	 *  IMPORTANT: assign a NEW array to apply changes. Lit dirty-checks this
	 *  property by identity, so mutating the existing array in place
	 *  (`editor.annotations.push(next)`, `editor.annotations[0].end = 9`, …) does
	 *  NOT trigger a re-render. Always replace it:
	 *  `editor.annotations = [...editor.annotations, next]`. */
	@property({ attribute: false })
	annotations: Annotation[] = [];

	/** The data the text can name as `{{key}}`, each with its label and, once
	 *  known, its value. Property only. Assign a new array to apply a change. */
	@property({ attribute: false })
	variables: RichTextEditorVariable[] = [];

	@query('.rich-text-editor')
	private _container!: HTMLElement;

	protected readonly rowsProperty = '--_rich-text-editor-rows';

	private _wrapCompartment = new Compartment();
	private _spellcheckCompartment = new Compartment();
	private _historyCompartment = new Compartment();
	private _syntaxCompartment = new Compartment();
	private _languageCompartment = new Compartment();

	protected getEditorParent(): HTMLElement | null | undefined {
		return this._container;
	}

	/** Runs the commands of the controls with `rich-text-editor-command` and sets
	 *  their state. */
	private _toolbar = new ToolbarBinding(this, () => this.view?.focus());

	// Only with max-rows does the text scroll inside the editor, with the fade.
	private _fade = new ScrollFadeController(this, () => (this.maxRows > 0 ? this.view?.scrollDOM ?? null : null));
	private _stuck = new StuckToolbar(this, () => this._container ?? null);

	/** @internal Whether the toolbar slot is filled; empty, it is hidden and takes no room. */
	@state()
	_hasSlottedToolbar = false;


	/* # Lifecycle */

	override connectedCallback(): void {
		super.connectedCallback();
		this._toolbar.connect();
		// Moved in the DOM: the slots keep their content, so no slotchange comes.
		if (this.hasUpdated) this._stuck.update();
	}

	override disconnectedCallback(): void {
		// The editor follows its pairs only while it lives: moved in the DOM, it
		// comes back with the text alone.
		this._settle();
		super.disconnectedCallback();
		this._toolbar.disconnect();
		this._stuck.stop();
	}

	override firstUpdated(): void {
		super.firstUpdated();
		// A toolbar put in later follows the state at once.
		const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="toolbar"]')!;
		slot.addEventListener('slotchange', () => {
			this._hasSlottedToolbar = slot.assignedElements().length > 0;
			this._toolbar.reflect();
		});
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('maxRows')) {
			this.style.setProperty('--_rich-text-editor-max-rows', String(this.maxRows));
			// The attribute stays when it is 0 in markup, so the styles read this instead.
			styleState(this, 'max-rows', this.maxRows > 0);
		}
		if (changed.has('disabled') || changed.has('readonly')) {
			this._toolbar.reflect();
			if (this.view) closeCompletion(this.view);
		}
		if (changed.has('embedded') || changed.has('_hasSlottedToolbar')) this._stuck.update();
		if (import.meta.env?.DEV && changed.has('typeaheads')) setState(this, 'invalid-typeahead-query', hasInvalidQuery(this.typeaheads));
		if (!this.view) return;
		// A render after setTranslations() or a new `translations`: the labels
		// drawn inside the document follow when their text changed.
		const labels = this._labelSignature();
		if (labels !== this._labels) {
			if (this._labels !== null) this.view.dispatch({ effects: relabel.of(null) });
			this._labels = labels;
		}
		if (changed.has('wrap')) {
			this.reconfigure(this._wrapCompartment, this.wrap ? EditorView.lineWrapping : []);
		}
		if (changed.has('syntax')) {
			this.reconfigure(this._syntaxCompartment, this.syntax === 'hidden' ? [hiddenSyntax(), linkBadgeTooltip.of(true)] : []);
		}
		if (changed.has('noTextHighlight')) {
			this.reconfigure(this._languageCompartment, markdownLanguage(!this.noTextHighlight));
			this._toolbar.reflect();
		}
		if (changed.has('noSpellcheck')) {
			this.reconfigure(this._spellcheckCompartment, this.noSpellcheck ? [] : spellcheck());
			this._redrawForSpellcheck();
		}
		if (changed.has('annotations') || changed.has('annotatable')) {
			this._syncAnnotations();
		}
		if (changed.has('variables')) this._syncVariables();
	}

	override render() {
		return richTextEditorTemplate(this);
	}


	/* # The CodeMirror view */

	private _labels: string | null = null;

	/** The translated texts the document's widgets draw, as one string. */
	private _labelSignature(): string {
		return [
			'components.rich-text-editor.open-in-new-tab-label',
			'components.rich-text-editor.annotation-count-label',
			'components.rich-text-editor.annotation-singular-lowercase',
			'components.rich-text-editor.annotation-plural-lowercase',
			'components.rich-text-editor.task-open-label',
			'components.rich-text-editor.task-done-label',
			'components.rich-text-editor.copy-code-action',
			'components.rich-text-editor.variable-empty-text',
		].map((key) => this._t(key as keyof NLDDRichTextEditorTranslations)).join('\n');
	}

	protected buildExtensions(): Extension[] {
		return [
			nlddCodeMirrorTheme,
			this._languageCompartment.of(markdownLanguage(!this.noTextHighlight)),
			markdownEditing,
			typeaheadExtension(
				() => this._typeaheadLists(),
				(choice) => this._onTypeaheadChosen(choice),
				(query) => this._t(query ? 'components.rich-text-editor.typeahead-no-results-text' : 'components.rich-text-editor.typeahead-start-typing-text'),
				(count) => (count === 1
					? this._t('components.rich-text-editor.typeahead-one-result-text')
					: this._t('components.rich-text-editor.typeahead-results-text', { count })),
			),
			// Prec.low so this transaction filter runs *before* the annotation filter
			// (filters run low-precedence first), letting the annotation map through the
			// renumber changes too — otherwise a marker growing from 1 to 11 drifts a
			// token on that line.
			Prec.low(orderedListRenumber),
			// The label fns read `this._t` lazily, so a newly rendered badge always uses
			// the current `translations`; overriding them before mount localizes the
			// assistive-tech strings.
			annotationExtension((count, quote) =>
				this._t('components.rich-text-editor.annotation-count-label', {
					count,
					noun: this._t(
						count === 1
							? 'components.rich-text-editor.annotation-singular-lowercase'
							: 'components.rich-text-editor.annotation-plural-lowercase',
					),
					quote,
				}),
			),
			// Prec.highest so the badge nests inside a heading/bold run and scales with
			// it, like the mention and annotation, instead of staying at the base size.
			Prec.highest(linkOpenBadge((url) => this._t('components.rich-text-editor.open-in-new-tab-label', { url }))),
			// `{{key}}` drawn as the app's value. See rich-text-editor.variables.ts.
			variableTokens((label) => this._t('components.rich-text-editor.variable-empty-text', { label })),
			// A copy button on the head of each code block. See
			// rich-text-editor.code-copy.ts.
			codeCopy({
				copy: () => this._t('components.rich-text-editor.copy-code-action'),
				success: () => this._t('components.rich-text-editor.code-copy-success-text'),
				failure: () => this._t('components.rich-text-editor.code-copy-failure-text'),
			}),
			// Checking a task by click and Cmd/Ctrl+Shift+Enter. See rich-text-editor.tasks.ts.
			tasks({
				open: () => this._t('components.rich-text-editor.task-open-label'),
				done: () => this._t('components.rich-text-editor.task-done-label'),
			}),
			this._historyCompartment.of(history()),
			drawSelection(),
			// As tall as the line, like the tokens. See rich-text-editor.selection.ts.
			lineHighSelection,
			// Draws the caret in drawSelection's place, on a side that does not depend on
			// the direction it arrived from unless that direction means something (a
			// widget, a line wrap). See rich-text-editor.cursor.ts.
			stableCursor,
			// Safari can stretch the selection to the start when focus comes back
			// from a toolbar. See rich-text-editor.focus-selection.ts.
			focusSelectionGuard(),
			dropCursor(),
			dragToMove,
			// Enter sends in a message field. See rich-text-editor.outgoing.ts.
			sendOnEnter(() => this.enterSends && !this.readonly && !this.disabled, () => this._sendKey === 'mod-enter', () => this._emitSend()),
			richTextEditorKeymap,
			...this.inputExtensions(),
			this._wrapCompartment.of(this.wrap ? EditorView.lineWrapping : []),
			this._spellcheckCompartment.of(this.noSpellcheck ? [] : spellcheck()),
			this._syntaxCompartment.of(this.syntax === 'hidden' ? [hiddenSyntax(), linkBadgeTooltip.of(true)] : []),
			EditorView.updateListener.of((u) => {
				if (u.docChanged || u.selectionSet) this._emitState();
				if (u.docChanged) this._fade.release();
			}),
			EditorView.domEventHandlers({
				// Triple-click selects the whole paragraph (the doc line), like macOS.
				// CM's own triple-click stops at the visual line, which under wrapping is
				// just one wrapped row.
				mousedown: (event, view) => {
					if (event.detail < 3) return false;
					const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
					if (pos === null) return false;
					const line = view.state.doc.lineAt(pos);
					view.dispatch({ selection: { anchor: line.from, head: line.to } });
					event.preventDefault();
					return true;
				},
				// Native Cmd/Ctrl+X/C/V go through these DOM events, not the toolbar's
				// methods, so mirror the annotation-carrying logic here too.
				cut: (_event, view) => {
					this._clipboard.rememberCut(view);
					return false; // let CodeMirror perform the actual cut (clipboard + delete)
				},
				copy: () => {
					this._clipboard.forget();
					return false;
				},
				// Cmd/Ctrl+Shift+V pastes the text as it is, and so does Safari's
				// Option+Shift+Cmd+V. The paste event cannot tell, so the key that came
				// before it does (by code: Option changes the key on a Mac). Safari has no
				// paste for Cmd+Shift+V at all; without one, the editor reads the
				// clipboard itself, which Safari confirms with a Paste button.
				keydown: (event, view) => {
					clearTimeout(this._plainPaste?.timer);
					this._plainPaste = null;
					if (!((event.metaKey || event.ctrlKey) && event.shiftKey && event.code === 'KeyV')) return false;
					const pending: PlainPaste = {};
					this._plainPaste = pending;
					pending.timer = setTimeout(() => {
						if (this._plainPaste !== pending || this.view !== view) return;
						void navigator.clipboard?.readText().then((raw) => {
							// A paste event that came in the meantime has pasted it.
							if (this._plainPaste !== pending) return;
							pending.done = true;
							this._clipboard.paste(view, raw, true);
							pending.timer = setTimeout(() => { if (this._plainPaste === pending) this._plainPaste = null; }, 1000);
						}, () => {});
					}, 100);
					return false;
				},
				paste: (event, view) => {
					const pending = this._plainPaste;
					clearTimeout(pending?.timer);
					this._plainPaste = null;
					// A paste event after the editor read the clipboard itself: done already.
					if (pending?.done) {
						event.preventDefault();
						return true;
					}
					const plain = Boolean(pending);
					const raw = event.clipboardData?.getData('text/plain');
					if (raw === undefined) return false; // no clipboard data — let CodeMirror handle it
					// Formatted text, from a page, a mail or a document, keeps its
					// formatting as Markdown. In code it is code.
					const html = plain || inCode(view.state, view.state.selection.main.from) ? '' : event.clipboardData?.getData('text/html');
					const taker = this._imageTaker;
					const markdown = html ? clipboardMarkdown(html, { nameImage: taker?.name }) : null;
					const pasted = this._clipboard.paste(view, markdown ? onLinesOfItsOwn(view.state, markdown) : raw, plain);
					taker?.done(pasted && Boolean(markdown));
					event.preventDefault();
					return true;
				},
			}),
		];
	}

	/**
	 * A browser checks text when it changes, not when `spellcheck` does: turned
	 * off, the red underlines stayed until the text under them was edited, and
	 * turned on, they only came with new words. Drawing the content anew makes
	 * the browser look again. The state stays as it is, history and selection
	 * included, so this is only the picture.
	 */
	private _redrawForSpellcheck(): void {
		const view = this.view;
		if (!view) return;
		const focused = view.hasFocus;
		view.setState(view.state);
		if (focused) view.focus();
	}

	// Autocorrect and autocapitalize follow the user's own settings, as on an
	// <input> or a <textarea>, also with no-spellcheck: CodeMirror's "off" is
	// not what a text field does. And with them off, CodeMirror turns the
	// period macOS puts after a double space back into a space by writing the
	// line anew, which cost the spelling marks on it.
	protected override contentAttributes(): Record<string, string> {
		return { autocorrect: 'on', autocapitalize: 'sentences' };
	}

	/** The document carries annotation sentinels; the value never does. A value
	 *  that carries one (text round-tripped through another editor) hands it
	 *  back stripped, too. */
	protected override docToValue(doc: string): string {
		return stripSentinels(doc);
	}

	/* The document carries annotation sentinels and `text` does not, so the change
	 * is found in clean text and goes in around them. */
	protected override setDoc(text: string): void {
		const view = this.view;
		const change = view && minimalChange(stripSentinels(view.state.doc.toString()), text);
		if (change) this.applyChanges([change]);
	}

	/** An emphasis held together while it was being typed is closed properly
	 *  first, so the committed value renders the way it looked, and a link
	 *  destination being typed gets its scheme. */
	protected override beforeChangeCheck(view: EditorView): void {
		repairHeldEmphasis(view);
		completeLinkDestination(view);
	}

	/* Runs on the initial mount and on every re-mount after a detach/reattach
	 * (e.g. Vue <KeepAlive>): the view — with its scroller and content DOM — is
	 * rebuilt, so the click forwarders and annotation state must be (re)applied. */
	protected override onEditorMounted(): void {
		super.onEditorMounted();
		// Clicking a mention selects the whole token (capture, to beat CM's own
		// caret placement).
		this.view?.contentDOM.addEventListener('pointerdown', this._onMentionPointerDown, true);
		// Clicking an annotation's count badge opens it (the consumer decides how);
		// the tinted text itself stays plain-clickable for caret placement.
		this.view?.contentDOM.addEventListener('click', this._onAnnotationBadgeClick);
		this._syncAnnotations();
		this._syncVariables();
		// Emit one state snapshot on mount so a consumer's toolbar initializes to the
		// real state (e.g. undo/redo disabled with no history yet) instead of its
		// default, without waiting for the first edit or selection change.
		this._emitState();
	}

	private _syncVariables(): void {
		this.view?.dispatch({ effects: setVariables.of(this.variables) });
	}


	private _syncAnnotations(): void {
		// Annotations only render when the consumer opts in via `annotatable`.
		// addToHistory:false keeps this consumer-driven re-anchoring (and the sentinel
		// changes the filter appends) out of the text-edit undo stack — otherwise the
		// first undo after load would strip the annotations instead of a real edit.
		this.view?.dispatch({
			effects: setAnnotations.of(this.annotatable ? this.annotations : []),
			annotations: Transaction.addToHistory.of(false),
		});
	}

	/** A click on an annotation's count badge emits annotation-click
	 *  with the id(s) it covers (a merged badge carries several) and the badge's
	 *  viewport rect, so the consumer can anchor its own note UI to the badge. The
	 *  tinted text stays plain-clickable for caret placement. */
	private _onAnnotationBadgeClick = (event: MouseEvent): void => {
		const badge = (event.target as HTMLElement | null)?.closest?.('.cm-annotation-badge') as HTMLElement | null;
		if (!badge) return;
		const ids = (badge.dataset.annotations ?? '').split(' ').filter(Boolean);
		if (!ids.length) return;
		event.preventDefault();
		this.dispatchEvent(new CustomEvent('annotation-click', {
			detail: { ids, rect: badge.getBoundingClientRect() },
			bubbles: true,
			composed: true,
		}));
	};


	/* # Headless command API */

	toggleBold(): void {
		if (this.view) toggleInlineWrap(this.view, '**', 'StrongEmphasis');
	}

	toggleItalic(): void {
		if (this.view) toggleInlineWrap(this.view, '*', 'Emphasis');
	}

	toggleInlineCode(): void {
		if (this.view) toggleInlineWrap(this.view, '`', 'InlineCode');
	}

	toggleStrikethrough(): void {
		if (this.view) toggleInlineWrap(this.view, '~~', 'Strikethrough');
	}

	/** Marks the selection as `==text==`, or unmarks the run the caret is in.
	 *  Does nothing with `no-text-highlight`. */
	toggleTextHighlight(): void {
		if (this.view && !this.noTextHighlight) toggleInlineWrap(this.view, '==', 'TextHighlight');
	}

	toggleHeading(level: HeadingLevel): void {
		if (this.view) cmToggleHeading(this.view, level);
	}

	/** Set the block to a heading level (0 = paragraph) without toggling, for a
	 *  picker where choosing a level always applies it. */
	setHeading(level: HeadingLevel): void {
		if (this.view) cmSetHeading(this.view, level);
	}

	toggleBulletList(): void {
		if (this.view) cmToggleBulletList(this.view);
	}

	/** Turn the selected lines into GFM task items (`- [ ] `), or back into
	 *  bullets when they all are tasks. Checking a box is not a command. */
	toggleTaskList(): void {
		if (this.view) cmToggleTaskList(this.view);
	}

	/** Set the list type, replacing any existing list ('none' strips it), for an
	 *  exclusive list picker. A task keeps its checkbox only within its own type:
	 *  switching to bullet or ordered takes the box along with the marker. */
	setList(type: ListType): void {
		if (this.view) cmSetList(this.view, type);
	}

	toggleQuote(): void {
		if (this.view) cmToggleQuote(this.view);
	}

	toggleLink(href = ''): void {
		if (this.view) cmToggleLink(this.view, href);
	}

	toggleCodeBlock(): void {
		if (this.view) cmToggleCodeBlock(this.view);
	}

	/** Nest the selected list item(s) under the preceding item at the same level.
	 *  Only list items move, and only as far as that parent's content column, so a
	 *  first or standalone item can't be over-indented into an indented code block. */
	indent(): void {
		if (this.view) cmIndentListItems(this.view);
	}

	/** Un-nest the selected list item(s) by one level (the inverse of indent()). */
	outdent(): void {
		if (this.view) cmOutdentListItems(this.view);
	}

	/** Undo the last change. History is built in, so Cmd/Ctrl+Z works too. */
	undo(): void {
		if (this.view) {
			cmUndo(this.view);
			this.view.focus();
		}
	}

	/** Redo the last undone change (Cmd/Ctrl+Shift+Z / Ctrl+Y also work). */
	redo(): void {
		if (this.view) {
			cmRedo(this.view);
			this.view.focus();
		}
	}

	/** Drop the undo/redo history, leaving the document untouched. Use after a
	 *  consumer-driven discard so a later undo can't step back into the
	 *  thrown-away edits. Reconfiguring the history compartment off and back on
	 *  re-initializes it with empty stacks. */
	clearHistory(): void {
		const view = this.view;
		if (!view) return;
		view.dispatch({ effects: this._historyCompartment.reconfigure([]) });
		view.dispatch({ effects: this._historyCompartment.reconfigure(history()) });
		this._emitState();
	}

	/** Carries the annotations of a cut along to a paste of the same text. */
	private _clipboard = new AnnotationClipboard();

	/** Set by Cmd/Ctrl+Shift+V, read by the paste that follows it. */
	private _plainPaste: PlainPaste | null = null;

	/** Copy the current selection to the clipboard, sentinel-free. No-op when the
	 *  selection is empty or the clipboard is unavailable (e.g. permission denied). */
	async copy(): Promise<void> {
		if (!this.view) return;
		if (this.view.state.selection.main.empty) return;
		const text = this._clipboard.selectedText(this.view);
		this._clipboard.forget();
		try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked */ }
		// The await can outlive the element (disconnect destroys the view), so guard.
		this.view?.focus();
	}

	/** Cut the current selection to the clipboard and remove it from the document.
	 *  Its annotations are remembered so a paste back into this editor moves them
	 *  along. No-op when the selection is empty. */
	async cut(): Promise<void> {
		// Cut mutates (it removes the selection), so it's a no-op on a read-only editor.
		if (!this.view || this.view.state.readOnly) return;
		if (this.view.state.selection.main.empty) return;
		const text = this._clipboard.selectedText(this.view);
		this._clipboard.rememberCut(this.view);
		try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked */ }
		if (!this.view) return;
		this.view.dispatch(this.view.state.replaceSelection(''));
		this.view.focus();
	}

	/** Paste clipboard text at the caret, replacing any selection. Sentinels that
	 *  rode in from another editor are stripped. When the text matches a cut made in
	 *  this editor, its annotations travel with it (a move); otherwise it's plain
	 *  text. No-op when the clipboard is empty or unreadable. */
	async paste(): Promise<void> {
		if (!this.view) return;
		let raw: string;
		try { raw = await navigator.clipboard.readText(); } catch { return; /* clipboard blocked */ }
		if (this.view) this._clipboard.paste(this.view, raw);
		this.view?.focus();
	}

	/** Puts `text` at the caret, in place of the selection when there is one, and
	 *  leaves the caret after it, with focus on the editor. Plain text: markdown
	 *  in it stays as written and is styled like anything typed. Does nothing on
	 *  a read-only editor. */
	insertAtCursor(text: string): void {
		if (!this.view || this.view.state.readOnly) return;
		const clean = stripSentinels(text);
		if (clean) this.view.dispatch({ ...this.view.state.replaceSelection(clean), userEvent: 'input' });
		this.view.focus();
	}

	/** Applies changes that come from outside, such as what a collaborator types.
	 *  Unlike `replaceRange()`, the caret and the selection stay where they are
	 *  (they move along with the text), the focus stays where it is, and the
	 *  changes stay out of the user's undo history. The offsets are CLEAN, all in
	 *  the text before any of the changes, and must not overlap. Fires no `input`,
	 *  and works on a read-only editor too: the text is not the user's edit. */
	applyChanges(changes: readonly TextChange[]): void {
		const view = this.view;
		if (!view || changes.length === 0) return;
		const doc = view.state.doc.toString();
		const sentinels = sentinelPositions(doc);
		const cleanLength = doc.length - sentinels.length;
		const specs = changes
			.toSorted((a, b) => a.from - b.from)
			.map((change) => {
				const from = Math.max(0, Math.min(change.from, cleanLength));
				const to = Math.max(from, Math.min(change.to ?? from, cleanLength));
				const docFrom = cleanToDoc(sentinels, from);
				let docTo = from === to ? docFrom : cleanToDoc(sentinels, to);
				// An annotation edge right after the range stays.
				while (docTo > docFrom && doc[docTo - 1] === ANNOTATION_SENTINEL) docTo--;
				return { from: docFrom, to: docTo, insert: stripSentinels(change.insert ?? '') };
			});
		view.dispatch({ changes: specs, annotations: [Transaction.remote.of(true), Transaction.addToHistory.of(false)] });
	}

	/** Replaces the text between two offsets with `text`, and leaves the caret
	 *  after it. The offsets are CLEAN, the same coordinates `getSelection()` and
	 *  the annotations speak, so a consumer can act on what it read there. Both
	 *  are clamped into the text, and `to` below `from` counts as an insert at
	 *  `from`. Does nothing on a read-only editor. */
	replaceRange(from: number, to: number, text: string): void {
		if (!this.view || this.view.state.readOnly) return;
		const doc = this.view.state.doc.toString();
		const sentinels = sentinelPositions(doc);
		const cleanLength = doc.length - sentinels.length;
		const start = Math.max(0, Math.min(from, cleanLength));
		const end = Math.max(start, Math.min(to, cleanLength));
		const insert = stripSentinels(text);
		const docFrom = cleanToDoc(sentinels, start);
		const docTo = cleanToDoc(sentinels, end);
		this.view.dispatch({
			changes: { from: docFrom, to: docTo, insert },
			selection: { anchor: docFrom + insert.length },
			userEvent: 'input',
		});
		this.view.focus();
	}

	/** Escape hatch: run a command by name, so a toolbar can carry the name in its
	 *  markup instead of a method reference. Every toggle and setter above is reachable.
	 *
	 *  Toggles (no payload): `bold`, `italic`, `inlineCode`, `strikethrough`,
	 *  `textHighlight`, `bulletList`, `taskList`, `quote`, `codeBlock`, `heading` (payload: the
	 *  level, default 1), `link` (payload: the href).
	 *  Setters: `setHeading` (payload: the level, 0 for a paragraph), `setList`
	 *  (payload: 'none' | 'bullet' | 'ordered' | 'task').
	 *  The rest: `indent`, `outdent`, `undo`, `redo`, `copy`, `cut`, `paste`.
	 *
	 *  An unknown name warns rather than doing nothing quietly: a typo in a
	 *  toolbar is otherwise invisible. */
	runCommand(name: string, payload?: unknown): void {
		const level = (fallback: HeadingLevel): HeadingLevel => (typeof payload === 'number' ? payload : fallback) as HeadingLevel;
		switch (name) {
			case 'bold': this.toggleBold(); break;
			case 'italic': this.toggleItalic(); break;
			case 'inlineCode': this.toggleInlineCode(); break;
			case 'strikethrough': this.toggleStrikethrough(); break;
			case 'textHighlight': this.toggleTextHighlight(); break;
			case 'bulletList': this.toggleBulletList(); break;
			case 'taskList': this.toggleTaskList(); break;
			case 'quote': this.toggleQuote(); break;
			case 'codeBlock': this.toggleCodeBlock(); break;
			case 'heading': this.toggleHeading(level(1)); break;
			case 'setHeading': this.setHeading(level(0)); break;
			case 'setList': this.setList(typeof payload === 'string' ? payload as ListType : 'none'); break;
			case 'link': this.toggleLink(typeof payload === 'string' ? payload : ''); break;
			case 'indent': this.indent(); break;
			case 'outdent': this.outdent(); break;
			case 'undo': this.undo(); break;
			case 'redo': this.redo(); break;
			case 'copy': void this.copy(); break;
			case 'cut': void this.cut(); break;
			case 'paste': void this.paste(); break;
			default: setState(this, 'unknown-command', true);
		}
	}

	/** The formats active at the current selection (drives a toolbar's state). */
	getState(): RichTextEditorState {
		return {
			active: this.view ? readActiveFormats(this.view) : { ...EMPTY_FORMATS },
			empty: this.view ? this.view.state.selection.main.empty : true,
			canIndent: this.view ? cmCanIndent(this.view) : false,
			canOutdent: this.view ? cmCanOutdent(this.view) : false,
			canUndo: this.view ? undoDepth(this.view.state) > 0 : false,
			canRedo: this.view ? redoDepth(this.view.state) > 0 : false,
		};
	}

	/** The current selection in CLEAN (annotation-sentinel-free) coordinates plus
	 *  the quoted text: the anchor a consumer needs to attach a new annotation to
	 *  the selection (e.g. from a toolbar "comment" button). `empty` mirrors
	 *  getState().empty for gating that button.
	 *
	 *  `rect` is the selection's bounding box in viewport coordinates (or the
	 *  caret box when empty), so a consumer can anchor a popover to the selected
	 *  text itself instead of to its own button. Use it as a Floating UI virtual
	 *  anchor: `{ getBoundingClientRect: () => rect, contextElement: editorEl }`.
	 *  It is computed from CodeMirror's layout, so it is correct even when the
	 *  editor is not focused (clicking a toolbar button blurs the editor but the
	 *  selection state survives). `null` when there is no view or the selection
	 *  is scrolled out of sight. */
	getSelection(): { start: number; end: number; quote: string; empty: boolean; rect: DOMRect | null } {
		const view = this.view;
		if (!view) return { start: 0, end: 0, quote: '', empty: true, rect: null };
		const doc = view.state.doc.toString();
		const sel = view.state.selection.main;
		const start = docToClean(doc, sel.from);
		const end = docToClean(doc, sel.to);
		const a = view.coordsAtPos(sel.from);
		const b = view.coordsAtPos(sel.to);
		const rect =
			a && b
				? new DOMRect(
						Math.min(a.left, b.left),
						Math.min(a.top, b.top),
						Math.max(a.right, b.right) - Math.min(a.left, b.left),
						Math.max(a.bottom, b.bottom) - Math.min(a.top, b.top),
					)
				: null;
		return { start, end, quote: stripSentinels(doc).slice(start, end), empty: sel.empty, rect };
	}

	/** The annotations currently in the editor, in CLEAN coordinates, each quote
	 *  re-sliced from the current text, so a consumer can persist positions that
	 *  moved with edits (read this on save, then write the anchors back). */
	getAnnotations(): Annotation[] {
		const view = this.view;
		if (!view) return [];
		const clean = stripSentinels(view.state.doc.toString());
		return currentAnnotations(view.state).map((a) => ({
			id: a.id,
			start: a.from,
			end: a.to,
			quote: clean.slice(a.from, a.to),
		}));
	}

	/** The last state handed out, to keep from repeating it. The event drives a
	 *  toolbar's toggles, and moving the caret within one paragraph leaves every
	 *  one of them where it was: a consumer would re-render its whole bar on every
	 *  arrow key for nothing. */
	private _lastState: RichTextEditorState | null = null;

	private _emitState(): void {
		const state = this.getState();
		const last = this._lastState;
		if (
			last
			&& last.empty === state.empty
			&& last.canIndent === state.canIndent
			&& last.canOutdent === state.canOutdent
			&& last.canUndo === state.canUndo
			&& last.canRedo === state.canRedo
			&& (Object.keys(state.active) as (keyof RichTextEditorActiveFormats)[]).every((key) => last.active[key] === state.active[key])
		) return;
		this._lastState = state;
		this._toolbar.reflect(state);
		this.dispatchEvent(new CustomEvent('state-change', {
			detail: state,
			bubbles: true,
			composed: true,
		}));
	}


	/* # Typeaheads */

	/** The built-in mention as a typeahead: the `@` list fed by `mentionSource`,
	 *  writing the token. One object, so a choice can be told apart from a
	 *  consumer's own `@` list and fire the mention event. */
	private readonly _mentionTypeahead: Typeahead = ((host: NLDDRichTextEditor): Typeahead => ({
		trigger: '@',
		source: (query) => host.mentionSource?.(query) ?? [],
		insert: mentionInsert,
		get query() {
			return host.mentionQuery;
		},
		get emptyText() {
			return host.mentionEmptyText;
		},
	}))(this);

	private _typeaheadLists(): Typeahead[] {
		return this.mentionSource ? [this._mentionTypeahead, ...this.typeaheads] : this.typeaheads;
	}

	/** A choice from any list. Offsets in the events are clean, like
	 *  getSelection() and the annotations: the document carries sentinels the
	 *  value never shows. */
	private _onTypeaheadChosen(choice: TypeaheadChoice): void {
		if (!this.view) return;
		const doc = this.view.state.doc.toString();
		const from = docToClean(doc, choice.from);
		if (choice.typeahead === this._mentionTypeahead) {
			const { id, text } = choice.candidate;
			this._emitMention({ id, text, from, to: from + mentionToken(choice.candidate).length });
			return;
		}
		this.dispatchEvent(new CustomEvent('typeahead', {
			detail: { trigger: choice.trigger, candidate: choice.candidate, from, to: docToClean(doc, choice.to) },
			bubbles: true,
			composed: true,
		}));
	}

	private _emitMention(detail: MentionInsertedDetail): void {
		this.dispatchEvent(new CustomEvent('mention', {
			detail,
			bubbles: true,
			composed: true,
		}));
	}

	private _onMentionPointerDown = (event: PointerEvent): void => {
		const token = (event.target as HTMLElement | null)?.closest?.('.cm-md-mention-token');
		if (!token || !this.view) return;
		// Don't dispatch a selection on a read-only/disabled view — matches the drag
		// path, which guards its selection change on state.readOnly.
		if (this.view.state.readOnly) return;
		const range = mentionRangeAt(this.view.state, this.view.posAtDOM(token));
		if (!range) return;
		event.preventDefault();
		event.stopPropagation();
		this.view.dispatch({ selection: { anchor: range.from, head: range.to } });
		this.view.focus();
		// Hand off to the drag machinery: a plain release keeps the mention selected,
		// dragging past the threshold moves the whole token. Left button, no modifiers.
		if (event.button === 0 && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey) {
			this.view.plugin(dragMovePlugin)?.startFor(event, range.from, range.to);
		}
	};


	/* # For a host component */

	/** @internal Takes the images that are only in the clipboard: `name` gives
	 *  the name of the file it would make of one, or null, and `done` says
	 *  whether the paste went in, so it attaches them or forgets them. Set by
	 *  nldd-message-composer with `attachable`. */
	_imageTaker: ImageTaker | null = null;

	/** @internal Takes the controls in `container` as those of its toolbar, as
	 *  nldd-message-composer does with its `formatting-toolbar`; null lets go. */
	_bindToolbar(container: Element | null): void {
		this._toolbar.bind(container);
		if (this.hasUpdated) this._toolbar.reflect();
	}

	/** @internal Puts the caret in view again, as a component around the
	 *  editor does once it has the size a change gave it. */
	_revealCaret(): void {
		const view = this.view;
		const caret = view?.coordsAtPos(view.state.selection.main.head);
		if (!view || !caret) return;
		// Only the editor's own scroller: CodeMirror's scrollIntoView also
		// scrolls the page, and the field is in view already.
		const scroller = view.scrollDOM;
		const style = getComputedStyle(scroller);
		const box = scroller.getBoundingClientRect();
		// Clear of the padding and of the fade, which falls over the text while
		// there is more to scroll; past the last line, that is the end.
		const fade = scrollFadeMaskSize(scroller);
		const top = box.top + Math.max(parseFloat(style.paddingTop), fade);
		const bottom = box.bottom - Math.max(parseFloat(style.paddingBottom), fade);
		if (caret.bottom > bottom) scroller.scrollTop += caret.bottom - bottom;
		else if (caret.top < top) scroller.scrollTop -= top - caret.top;
	}

	/** @internal Whether the text is more than the editor shows. */
	_textScrolls(): boolean {
		return overflowsBlock(this.view?.scrollDOM);
	}

	/** @internal Whether the text takes more than one line at the width it has
	 *  now: a host sets that width before it asks. */
	_textWraps(): boolean {
		const view = this.view;
		if (!view) return false;
		if (view.state.doc.lines > 1) return true;
		// By where the text starts and ends, not by its height: a heading or
		// `rows` makes one line taller.
		const start = view.coordsAtPos(0, 1);
		const end = view.coordsAtPos(view.state.doc.length, -1);
		if (!start || !end) return false;
		return end.top - start.top > view.defaultLineHeight / 2;
	}


	/* # Send */

	/** @internal Set by a component that takes this editor in and sends for it,
	 *  as nldd-message-composer: Enter then leaves the text as it is, and that
	 *  component tidies it once its checks let it go out. */
	_senderTidies = false;

	/** @internal The `send-key` of such a component: with `mod-enter` only
	 *  Cmd/Ctrl+Enter sends. */
	_sendKey: SendKey = 'enter';

	/** @internal The text there is to send: without the pairs pressed on and
	 *  left empty, also with the caret still in one, links without an address
	 *  and blocks without text. See rich-text-editor.outgoing.ts. */
	_sendable(): string {
		if (!this.view || this.view.state.readOnly) return this.value;
		// A composer asks it several times for each key: it walks the whole text.
		const editing = this.view.plugin(linkDestination)?.editing ?? null;
		const last = this._lastSendable;
		if (last && last.state === this.view.state && last.editing === editing && last.value === this.value) return last.text;
		// The address being typed counts with the scheme it gets on the send.
		const scheme = pendingDestinationChanges(this.view);
		const state = scheme.length ? this.view.state.update({ changes: scheme }).state : this.view.state;
		const changes = sendChanges(state);
		const text = scheme.length || changes ? stripSentinels((changes ? changes.apply(state.doc) : state.doc).toString()) : this.value;
		this._lastSendable = { state: this.view.state, editing, value: this.value, text };
		return text;
	}

	/** What _sendable() gave last, and what it gave it for. */
	private _lastSendable: { state: EditorState; editing: unknown; value: string; text: string } | null = null;

	/** @internal Does what a blur does to the text before its value goes out
	 *  without one, such as with Enter that sends or a press on a button that
	 *  takes no focus. When it is sent, what _sendable() leaves out goes too. */
	_settle(sending = false): void {
		if (!this.view) return;
		// The address being typed gets its scheme first, as _sendable() counts it.
		completeLinkDestination(this.view);
		const changes = sending && !this.view.state.readOnly ? sendChanges(this.view.state) : null;
		if (changes) this.view.dispatch({ changes, userEvent: 'input.send' });
		// Pairs pressed on and left empty are nothing to send.
		else dropEmptyPairs(this.view);
		// The text can stay, and the next word goes after the space.
		repairHeldEmphasis(this.view, false);
	}

	/** Enter asked to send, with `enter-sends`. The text stays: whoever sends clears it. */
	private _emitSend(): void {
		if (!this._senderTidies) this._settle(true);
		this.dispatchEvent(new CustomEvent('send', {
			detail: { value: this.value },
			bubbles: true,
			composed: true,
		}));
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-rich-text-editor': NLDDRichTextEditor;
	}
}
