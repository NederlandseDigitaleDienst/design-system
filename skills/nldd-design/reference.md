<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: de JSDoc (@element / @attr / @slot / @fires / @method) van elk component in
  src/components, de geërfde attributen uit custom-elements.json, en de
  iconnamen uit content/icon/icons en icon-aliases.
  Hergenereren: npm run generate:component-reference
-->

# Componentreferentie — @nldd/design-system

Elk custom element met zijn attributen, slots, events en methoden. Dit is een offline snelreferentie; de levende documentatie met voorbeelden staat op [de website](https://design.digitaledienst.overheid.nl/componenten/), en de exacte types staan in de `.d.ts` bestanden van het pakket.

> Deze referentie komt uit de JSDoc van de componenten. Dat elk attribuut er in staat, wordt in CI afgedwongen: `npm run validate:component-api` vergelijkt de `@property`-decorators met de `@attr`-regels.

## Actions

### `<nldd-button>`

**Keywords:** knop.

**Related:** `<nldd-icon-button>`, `<nldd-link>`, `<nldd-split-button>`, `<nldd-toggle-button>`.

**Rules** (`nldd lint`)

- `action-exit-goes-away-from-primary` (hint): Move this away from the primary action, for example to the title bar, so a misclick does not cost what was entered.
- `button-appearance-renamed`: `inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`: they take their colors from `--context-content-color`. The old values do nothing. Rename them here and on every other button.
- `button-form-id-invalid`: The id in `form` is an element without a form, so this button submits nothing. An nldd-form only has one once it has rendered.
- `button-form-id-not-found`: Nothing in this root has the id in `form`, so this button submits nothing.
- `button-needs-name`: nldd-button needs `text` or `accessible-label`, otherwise it has no accessible name.
- `button-no-disabled` (hint): Leave the action available and say afterwards what is missing and how to fix it, in this view or the next.
- `button-no-filler-start` (hint): Start with the verb or noun that carries the meaning: people scan the first words.
- `button-no-highlight-border-no-effect`: `no-highlight-border` is gone and does nothing; remove it. A group that draws one border around its buttons, such as nldd-button-bar, drops theirs itself.
- `button-no-vague-text` (hint): Name the action, such as "Bewaar" or "Verwijder account": this text only makes sense after reading what is around it.
- `button-submit-needs-form`: Put this button in the form, or give the nldd-form an `id` and point `form` at it. As it stands it submits nothing.
- `button-submit-needs-imperative` (hint): This button does it right now, so use the imperative, such as "Log in", and keep the full verb for a button that leads somewhere.
- `card-clickable-no-control` (hint): Drop this control: the whole card already is one link and one tab stop.
- `card-no-loose-link` (hint): Set `href` and `accessible-label` on the card and drop this link: then each choice is one link and one tab stop.
- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `filter-no-clear-all` (hint): Let each nldd-token remove its own filter instead: one misclick here costs the whole selection, with no way back.
- `form-action-goes-in-form-actions` (hint): Put the actions in nldd-form-actions, which lines them up with the fields instead of the labels.
- `icon-not-found`: An icon set here does not exist. See the icon list in the reference.
- `interestfor-no-effect`: This control has both `interestfor` and a popover in its `interest` slot, and opens only the slotted one. Remove one.
- `interestfor-not-found`: `interestfor` names no nldd-popover in this tree, so nothing opens on interest.
- `link-file-needs-format` (hint): Name the format and the size in the link text, such as "Jaarverslag (pdf, 2 MB)".
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `link-no-vague-text` (hint): Make the destination or the subject the link text, such as "Lees meer over dakisolatie".
- `login-link-needs-full-verb` (hint): A link to the login screen does not log in itself, so use the full verb: "Inloggen".
- `modal-dialog-needs-two-actions`: One action leaves nothing to choose. Tell the user with an nldd-notification or an inline message, or give the dialog a real choice.
- `sheet-form-max-one-action` (hint): Keep one action under the form. The way out is `dismiss-text` on the title bar.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `title-end-max-one-action` (hint): Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.
- `toolbar-primary-needs-priority` (hint): Give the primary action the highest `priority`, so it is the last to move to the overflow.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'primary'\|'secondary'\|'destructive'\|'accent-filled'\|'accent-transparent'\|'neutral-tinted'\|'neutral-base'\|'neutral-transparent'\|'critical-tinted'\|'critical-transparent'\|'content-filled'\|'content-tinted'` | Visual style, color included: 'primary' \| 'secondary' \| 'destructive' \| 'accent-filled' \| 'accent-transparent' \| 'neutral-tinted' \| 'neutral-base' \| 'neutral-transparent' \| 'critical-tinted' \| 'critical-transparent' \| 'content-filled' \| 'content-tinted'. The content appearances take their colors from --context-content-color, for buttons on colored surfaces; content-filled uses the surface color (--context-background-color) as the label color, so a colored surface of your own sets that variable. |
| `size` | `'inherit'\|'xs'\|'sm'\|'md'\|'lg'` | Button size: 'inherit' \| 'xs' \| 'sm' \| 'md' \| 'lg' (default: 'md'). 'lg' uses larger text and 24px start/end icons. 'inherit' takes the font and line height of the text around it, for a button in a sentence or a name that opens something. It is as high as the line, so the lines stay where they are. A transparent appearance then stands in the text as text does, in its weight, and shows a surface on hover, on press and while `expanded`. The others keep the weight of a button. It is too low for a button on its own. |
| `width` | `string` | Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px') |
| `max-width` | `string` | Caps the width at this CSS length (e.g. '320px'). Combines with `width="full"`: the button follows its container up to the cap. A label that doesn't fit is truncated with an ellipsis, because a cap only means something if the content respects it. |
| `horizontal-alignment` | `'left'\|'center'\|'right'` | Horizontal alignment of the button content: 'left' \| 'center' \| 'right' (default: unset, centered). Most visible with width="full" or a fixed width. |
| `text` | `string` | Button text |
| `supporting-text` | `string` | Supporting text shown below the text (md/lg) or after it (sm/xs), in a secondary color. Part of the accessible name (unless `accessible-label` is set, which replaces the whole accessible name). |
| `start-icon` | `string` | Icon name for the start icon (before text) |
| `end-icon` | `string` | Icon name for the end icon (after text) |
| `expandable` | `boolean` | Whether the button has a icon to indicate it opens a menu or popover |
| `popup-type` | `'menu'\|'listbox'\|'dialog'\|'tree'\|'grid'` | Type of popup container this button opens: 'menu' \| 'listbox' \| 'dialog' \| 'tree' \| 'grid'. Sets aria-haspopup on the inner button and forces aria-expanded to always be present (true/false) so screen readers know the popup state. An nldd-menu or nldd-popover in the `popup` slot, or anchored to this button, sets it itself from the first render; set it only for another kind of popup. |
| `popovertarget` | `string` | ID of a popover element this button invokes, looked up in the tree of this button; the inner button gets the element. Use the popoverTargetElement property instead when the popover lives in another tree. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`. |
| `interestfor` | `string` | ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several controls, or a button in a `<p>`, where markup of your own in the button would break the paragraph. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button. |
| `accessible-label` | `string` | Accessible label for the button, overrides text for screen readers |
| `loading-text` | `string` | What the screen reader announces while `loading` is on, for a button that does more than load: "Aan het bewaren". Leave it out and the activity indicator says its translated "Laden". |
| `shortcut` | `string` | Keyboard shortcut hint shown as keycaps right after the text, e.g. 'Cmd+S'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name, as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable. Keep it for the few main actions of a screen (save, search); a hint on every button is noise. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `no-tab` | `boolean` | Takes the button out of the tab order (tabindex="-1"), for a control owned by a roving container (e.g. a button in a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `single-line` | `boolean` | When true, truncates overflowing text with an ellipsis instead of letting it wrap. Requires the button (or an ancestor) to constrain the width. |
| `expanded` | `boolean` | Whether the popover/menu controlled by this button is currently open. Forwarded as aria-expanded on the inner button; toggles the is-expanded visual state. |
| `loading` | `boolean` | Loading state (default: false). Shows an activity indicator over the visually hidden content, sets aria-busy on the inner control and blocks activation, without dropping the button from the tab order (unlike disabled). The content stays laid out, so the button keeps its width. Meant for an action that has to wait for the server, such as sending an application. For most actions, show the result right away and confirm in the background, as the design guidelines describe. |
| `form` | `string` | Id of the form this button submits or resets, for a button that sits outside it. Takes an `nldd-form` as well as a plain `<form>`. Without it the button acts on the form it stands in. The id is looked up in the button's own root, as the platform does it: a button inside a shadow tree does not reach a form in the document around it. An id that finds nothing, or an `nldd-form` that has not rendered its form yet, says so in development rather than letting the click do nothing. |
| `name` | `string` | Name this button adds to the form data when it is the one that submits, as on a native `<button>`: with two submit buttons the server sees which one was pressed. Only used with `type="submit"`. In a `submit` handler, read it with `new FormData(form, event.submitter)` before the handler returns: `event.submitter` is a temporary native button with this name and value, not this element, and it is gone after the event. Enter in a field sends the name of the first submit button in the form. |
| `value` | `string` | Value sent under `name`. Without a `name` nothing is sent. |
| `type` | `'button'\|'submit'\|'reset'` | Button type for form submission: 'button' \| 'submit' \| 'reset' (ignored when href is set) |
| `href` | `string` | When set, renders an <a> element instead of <button> |
| `target` | `string` | Link target (e.g. '_blank'); only used when href is set. With '_blank' the button adds a visually hidden "opens in new tab" announcement for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel attribute, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `disabled` | `boolean` | Disabled state. Avoid it: let the action run and say afterwards what is missing; the design guidelines say why. |
| `translations` | `object` | Override translation keys (e.g. the "opens in new tab" announcement); unset keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `text` | Slot for custom button content (e.g. text with inline markup). Wins over `text`. Provide accessible-label when the slotted content isn't plain text. |
| `start-icon` | Slot for a custom start icon (e.g. custom SVG). Wins over `start-icon`. |
| `end-icon` | Slot for a custom end icon (e.g. custom SVG). Wins over `end-icon`. |
| `popup` | A single `nldd-menu` or `nldd-popover` this button invokes. Slotting it auto-anchors the overlay to the button and toggles it on click (no id/anchor wiring). The overlay syncs `expanded` and `aria-haspopup` back onto the button. Add `expandable` for the disclosure chevron. Mirrors nldd-split-button; the manual `anchor`/`popovertarget` wiring keeps working when you don't slot an overlay. |
| `interest` | A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. The button keeps its own click, such as a share button that shows who already has access. A reaction you toggle is an nldd-toggle-button, which has this slot too. Focus stays on the button, the popover's content is read as the button's description, and Escape closes it. The pointer can move onto the popover without closing it. Information only: what hover opens cannot be reached with the keyboard, so put no link or button in it, and use the `popup` slot for content you act on. The popover needs no `accessible-label` here: its content is what is read. |

**Events**

| Event | Description |
| --- | --- |
| `click` | When button is clicked (not fired when disabled) |

### `<nldd-button-bar>`

A horizontal container for grouping buttons with a neutral background. Automatically propagates its size and appearance to all child nldd-button and nldd-icon-button elements. Renders nldd-button-bar-divider elements as internal dividers, so no separate component is needed. The bar is one surface for actions; on/off buttons do not go in it. For a row of toggles use nldd-toggle-button-group, and for one choice out of a few options on one surface nldd-segmented-control. An nldd-toggle-button placed here is shown as it is, and a warning says so in development.

**Keywords:** knoppenbalk.

**Related:** `<nldd-button-group>`, `<nldd-toolbar>`, `<nldd-toggle-button-group>`.

**Rules** (`nldd lint`)

- `button-appearance-renamed`: `inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`: they take their colors from `--context-content-color`. The old values do nothing. Rename them here and on every other button.
- `button-bar-no-toggle-button`: The bar is one surface for actions, and a selected toggle breaks it. Use nldd-toggle-button-group for a row of toggles, or nldd-segmented-control for one choice out of a few.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'primary'\|'secondary'\|'accent-filled'\|'neutral-tinted'\|'neutral-base'\|'content-filled'\|'content-tinted'` | Visual style of the buttons: 'primary' \| 'secondary' \| 'accent-filled' \| 'neutral-tinted' (default) \| 'neutral-base' \| 'content-filled' \| 'content-tinted'. The content appearances are for a colored surface. |
| `size` | `'xs'\|'sm'\|'md'\|'lg'` | Bar size: 'xs' \| 'sm' \| 'md' \| 'lg' (default: 'md'). At 'lg', icon-button children stack their label below the icon (mobile action-bar style). |
| `disabled` | `boolean` | Disabled state |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for nldd-button, nldd-icon-button and nldd-button-bar-divider elements |

### `<nldd-button-bar-divider>`

A vertical rule between groups of buttons in an `nldd-button-bar`. Purely presentational: no attributes, no slots. Place it between buttons.

### `<nldd-button-group>`

A container for grouping related buttons together, in a row or stacked. `auto`, the default, is a row, and a stack over the full width in a container of 30rem (480px) or less, the width of a phone, where two labels beside each other leave no room for either. A card or a dialog between 480px and the sm breakpoint keeps its row. The group is its own container, so it follows the width it was given rather than the width of the window: the same group is a row in a page and a stack in a sheet beside it. Being a container has one consequence to know: the width has to come from the parent, since a container may not size itself from what is inside it. In a parent that shrink-wraps its content (an inline-flex box, a float, a table cell, a flex item at `width: auto`) the group measures zero and its buttons are invisible. It says so once in development. Give the group or that parent a width. A stack fills the width with its buttons, except an `nldd-icon-button`, which keeps its own size: a bar with a single glyph in the middle is not a bigger target, only a wider one. With `width="full"` the buttons fill the row and share it equally. A button whose label does not fit its share takes the width it needs, and the others share what is left. A button that does not fit beside the others moves to the next line and fills it: two buttons stack, three end up as two over one. That replaces the 480px rule of `auto`, and the group is no container then. With `orientation="horizontal"` it stays a row, and a label that does not fit wraps instead. An `nldd-icon-button` takes no share of the row. The group sets its `size` on every button in it: buttons in one group are the same size. It holds three buttons at most and hides the rest.

**Keywords:** knoppengroep.

**Related:** `<nldd-button-bar>`, `<nldd-toolbar>`.

**Rules** (`nldd lint`)

- `action-exit-goes-away-from-primary` (hint): Move this away from the primary action, for example to the title bar, so a misclick does not cost what was entered.
- `button-group-button-size-no-effect`: A button has a size of its own, but the group sets its `size` on all its buttons. Set the size on the group.
- `button-group-max-three-buttons`: nldd-button-group holds three buttons at most; the rest are hidden.
- `button-group-needs-width`: The group is 0 wide, so its buttons are invisible. It takes its width from its parent (it is a container query while orientation is auto), and a parent that sizes itself from its content leaves nothing to take. Give the group or that parent a width, or set orientation="horizontal" so the group takes the width of its buttons.
- `form-action-goes-in-form-actions` (hint): Put the actions in nldd-form-actions, which lines them up with the fields instead of the labels.
- `form-actions-needs-button-group` (hint): Put the action in an nldd-button-group, also when there is only one.
- `title-end-max-one-action` (hint): Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'` | Button group size, set on every button in it: 'sm' \| 'md' (default: 'md') |
| `width` | `string` | 'full': the buttons fill the row in equal shares, and a button that does not fit moves to a line of its own (default: unset, each button as wide as its label) |
| `orientation` | `'auto'\|'horizontal'\|'vertical'` | Layout direction: 'auto' \| 'horizontal' \| 'vertical' (default: 'auto') |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for buttons (max 3) |

### `<nldd-icon-button>`

**Keywords:** icoonknop, knop.

**Related:** `<nldd-button>`.

**Rules** (`nldd lint`)

- `button-appearance-renamed`: `inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`: they take their colors from `--context-content-color`. The old values do nothing. Rename them here and on every other button.
- `button-no-disabled` (hint): Leave the action available and say afterwards what is missing and how to fix it, in this view or the next.
- `button-no-filler-start` (hint): Start with the verb or noun that carries the meaning: people scan the first words.
- `button-no-highlight-border-no-effect`: `no-highlight-border` is gone and does nothing; remove it. A group that draws one border around its buttons, such as nldd-button-bar, drops theirs itself.
- `button-no-vague-text` (hint): Name the action, such as "Bewaar" or "Verwijder account": this text only makes sense after reading what is around it.
- `card-clickable-no-control` (hint): Drop this control: the whole card already is one link and one tab stop.
- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `icon-button-needs-name`: nldd-icon-button needs `text` or `accessible-label`, otherwise it has no accessible name.
- `interestfor-no-effect`: This control has both `interestfor` and a popover in its `interest` slot, and opens only the slotted one. Remove one.
- `interestfor-not-found`: `interestfor` names no nldd-popover in this tree, so nothing opens on interest.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `row-action-goes-in-segment` (hint): Use an nldd-list-item-segment, so the hover looks like the rest of the row and not like a surface on top of it.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `title-end-max-one-action` (hint): Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'primary'\|'secondary'\|'destructive'\|'accent-filled'\|'accent-transparent'\|'neutral-tinted'\|'neutral-base'\|'neutral-transparent'\|'critical-tinted'\|'critical-transparent'\|'content-filled'\|'content-tinted'` | Visual style, color included: 'primary' \| 'secondary' \| 'destructive' \| 'accent-filled' \| 'accent-transparent' \| 'neutral-tinted' \| 'neutral-base' \| 'neutral-transparent' \| 'critical-tinted' \| 'critical-transparent' \| 'content-filled' \| 'content-tinted'. The content appearances take their colors from --context-content-color, for buttons on colored surfaces; content-filled uses the surface color (--context-background-color) for its icon. |
| `size` | `'xs'\|'sm'\|'md'\|'lg'` | Button size: 'xs' \| 'sm' \| 'md' \| 'lg' (default: 'md') |
| `width` | `string` | Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px') |
| `text` | `string` | Button text, used as aria-label and shown below the icon in lg size |
| `icon` | `string` | Icon name for the nldd-icon element. Defaults to a placeholder icon when neither this attribute nor the icon slot is set. |
| `expandable` | `boolean` | Whether the button opens a menu or popover and shows chevron next to the icon |
| `popup-type` | `'menu'\|'listbox'\|'dialog'\|'tree'\|'grid'` | Type of popup container this button opens: 'menu' \| 'listbox' \| 'dialog' \| 'tree' \| 'grid'. Sets aria-haspopup on the inner button and forces aria-expanded to always be present (true/false) so screen readers know the popup state. An nldd-menu or nldd-popover in the `popup` slot, or anchored to this button, sets it itself from the first render; set it only for another kind of popup. |
| `popovertarget` | `string` | ID of a popover element to toggle, looked up in the tree of this button; the inner <button> gets the element. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`. |
| `interestfor` | `string` | ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several controls, or a button in a `<p>`, where markup of your own in the button would break the paragraph. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button. |
| `accessible-label` | `string` | Accessible label for screen readers. Overrides text as aria-label and title tooltip. Use when the visible text alone lacks context for screen readers (e.g. text "Toon", accessible-label "Toon wachtwoord"). The text is still shown visually in lg size regardless. |
| `hide-lg-text` | `boolean` | In lg size, hides the text label and enlarges the icon by one step (28px) |
| `loading-text` | `string` | What the screen reader announces while `loading` is on, for a button that does more than load: "Aan het bewaren". Leave it out and the activity indicator says its translated "Laden". |
| `shortcut` | `string` | Keyboard shortcut hint shown in the tooltip after the text, e.g. 'Alt+P'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Presentatiemodus Alt P"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `no-tab` | `boolean` | Takes the button out of the tab order (tabindex="-1"), for a control owned by a roving container (an nldd-token in nldd-token-field, a button in a row of an nldd-list) that manages focus itself. Still mouse- and script-focusable. |
| `tooltip-placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | Forwarded to the inner nldd-tooltip's `placement` (default: 'bottom'), for a button with something below it that the tooltip would cover. |
| `tooltip-timing` | `string` | Forwarded to the inner nldd-tooltip's `timing`: 'delay' (the default, a 700 ms show-delay), 'instant', or 'never' (suppress the visual tooltip; screen readers still get the aria-label). Use 'never' when the surrounding context already explains the button (e.g. spin buttons in nldd-number-field, the chevron in nldd-split-button). |
| `expanded` | `boolean` | Whether the popover/menu controlled by this button is currently open. Forwarded as aria-expanded on the inner button; toggles the is-expanded visual state. |
| `loading` | `boolean` | Loading state (default: false). Shows an activity indicator over the visually hidden icon, sets aria-busy on the inner control and blocks activation, without dropping the button from the tab order (unlike disabled). Meant for an action that has to wait for the server, such as sending an application. For most actions, show the result right away and confirm in the background, as the design guidelines describe. |
| `name` | `string` | Name this button adds to the form data when it is the one that submits, as on a native `<button>`: with two submit buttons the server sees which one was pressed. Only used with `type="submit"`. In a `submit` handler, read it with `new FormData(form, event.submitter)` before the handler returns: `event.submitter` is a temporary native button with this name and value, not this element, and it is gone after the event. Enter in a field sends the name of the first submit button in the form. |
| `value` | `string` | Value sent under `name`. Without a `name` nothing is sent. |
| `type` | `'button'\|'submit'\|'reset'` | Button type for form submission: 'button' \| 'submit' \| 'reset' (ignored when href is set) |
| `href` | `string` | When set, renders an <a> element instead of <button> |
| `target` | `string` | Link target (e.g. '_blank'); only used when href is set. With '_blank' the "opens in new tab" announcement is folded into the aria-label for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel attribute, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `disabled` | `boolean` | Disabled state. Avoid it: let the action run and say afterwards what is missing; the design guidelines say why. |
| `translations` | `object` | Override translation keys (e.g. the "opens in new tab" announcement); unset keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | Slot for a custom icon (e.g. custom SVG). Wins over `icon`; falls back to a placeholder icon when neither is set. |
| `popup` | A single `nldd-menu` or `nldd-popover` this button invokes. Slotting it auto-anchors the overlay to the button and toggles it on click (no id/anchor wiring). The overlay syncs `expanded` and `aria-haspopup` back onto the button. Add `expandable` for the disclosure chevron. Mirrors nldd-split-button; manual `popovertarget` wiring keeps working without a slotted overlay. |
| `interest` | A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. It takes the place of the button's own tooltip, so let it say what the button does where the icon does not. The button keeps its own click. Focus stays on the button, the popover's content is read as the button's description (after `accessible-label`, which stays its name), and Escape closes it. Information only: put no link or button in it. The popover needs no `accessible-label` here. |

**Events**

| Event | Description |
| --- | --- |
| `click` | When button is clicked (not fired when disabled) |

### `<nldd-menu>`

A floating menu component using the Popover API. Positioned relative to an anchor element using Floating UI. Supports filtering, keyboard navigation, and highlight management. Use nldd-menu-item and nldd-menu-divider as children. A chosen item blinks once before the menu closes, as a native menu on macOS does, so you see what you picked. After a tap there is no hover to blink from, so the item lights up from the press and holds a moment instead, without going dark in between. `select` fires at once: the action does not wait for the blink. With `prefers-reduced-motion` there is no blink, and the menu closes at once after a click; a tap still holds, since that is no motion. A press on the menu's control during the blink or hold ends it and opens the menu again, since the menu was already on its way out. Set `no-blink` where the choice shows beside the menu the moment it is made, as a listbox's field shows it. A menu that scrolls fades at the edge where more items wait. Note: Only type="button" items are supported when used inside nldd-combo-box-field. Radio and checkbox types may be used in standalone menus.

**Keywords:** context menu, dropdown menu, selected, current.

**Related:** `<nldd-popover>`, `<nldd-split-button>`, `<nldd-dropdown>`.

**Rules** (`nldd lint`)

- `menu-item-destructive-goes-last` (hint): Put the destructive item last, behind an nldd-menu-divider, away from the actions people click through.
- `menu-navigation-no-filter`: filter() belongs to a menu of actions or options. A navigation menu is a short list of links and is not filtered.
- `menu-navigation-no-other-items`: variant="navigation" is a list of links. A checkbox or radio item, or a shortcut, belongs to an action menu and has no role to live in here. Use the default variant for actions.
- `menu-needs-two-actions` (hint): Use a plain button for a single action.
- `menu-no-manual-anchor` (hint): Nest it in the `popup` slot of the button, or point `popovertarget` on the button or list segment at its id: both anchor it and open it. `anchor` is for a trigger that is not an nldd component.
- `split-button-max-one-popup`: nldd-split-button opens one overlay: the one in the `popup` slot, or else the first. Remove the others.
- `split-button-needs-popup`: nldd-split-button has no menu, so its chevron opens nothing. Put an nldd-menu or nldd-popover in its `popup` slot, or point `popovertarget` at one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'menu'\|'listbox'\|'navigation'\|'popover'` | What the menu is (default 'menu'). `menu` is a menu of actions: `role="menu"` with menu items, for things you do. `listbox` is the popup of a combobox: `role="listbox"` with options, focus stays in the field. `navigation` is a submenu in a site navigation: a list of links (`role="list"`, each item a list item around a real link), because a screen reader treats a menu as an application and reads a list of links as what it is. Every item takes an `href`. Tab reaches each link, the arrow keys, Home and End move between them, Escape closes and returns focus to the trigger, and the menu closes when focus leaves it. The trigger says `aria-expanded` and promises no menu. Checkbox and radio items, shortcuts and `filter()` belong to actions and warn in development here. A submenu of a navigation menu is a navigation menu too. The variant sets `role="listitem"` on its items and groups, and takes it off again when it changes back, also where you had set that role yourself. `popover` holds content of your own instead of items, such as a row of buttons: `role="dialog"`, named like a menu, and its opener says `aria-haspopup="dialog"`. Otherwise it works as a menu: as a submenu it opens beside its item on md and up and slides in with a back button on sm, and on its own it stays beside its control on sm too. The arrow keys and the letters are the content's; Escape goes back a level, and Tab moves through the content. It keeps its padding; call `close()` when a choice in it is made. A plain menu in it closes on a choice of its own, and a submenu of the popover closes the whole chain with it, as any submenu does. |
| `no-blink` | `boolean` | Closes the menu at once after a choice, without the blink. For a menu whose choice shows at once next to it, such as a token that writes the value it holds: the blink would confirm what is already in view, while the anchor changes under it. A submenu follows the menu it opens from. |
| `width` | `string` | Explicit width, pinned exactly. Without it the menu sizes to its content between a minimum and a viewport-aware maximum (min(100vw - inset, 640px)). |
| `placement` | `'top'\|'top-start'\|'top-end'\|'bottom'\|'bottom-start'\|'bottom-end'\|'left'\|'left-start'\|'left-end'\|'right'\|'right-start'\|'right-end'` | Side of the anchor it opens on, and how it lines up there (default: 'bottom-start'). On sm a menu with submenus opens on the side with the most room instead, so the levels that slide in stay in one place; a menu without keeps its side, and flips when it does not fit. |
| `accessible-label` | `string` | Name of the menu or listbox for assistive technology, on the element that has the role. Without it the menu takes the name of its anchor (the `accessible-label`, `aria-label`, `text` or text of the button or field it hangs off), and a submenu the text of the item that opens it, so a listbox under a search field is "Zoeken" rather than nameless (WCAG 4.1.2). The list of an nldd-combo-box or nldd-token-field takes the name of the field. |
| `max-items` | `number` | Maximum number of visible items before scrolling. Sets --_menu-max-items internally. Default: 0 (no limit). |
| `empty-text` | `string` | Text of the default empty-state dialog. Falls back to Dutch i18n "Geen opties beschikbaar". |
| `empty-supporting-text` | `string` | Supporting text of the default empty-state dialog. |
| `anchor` | `string` | ID of the anchor element. Positions the menu against it AND makes it a toggle: the menu listens on document click and opens/closes itself when the click lands on the anchor. Use this for a trigger that is not an nldd component, such as a plain `<button>`. An nldd-button, nldd-icon-button, nldd-split-button or nldd-list-item-segment needs no anchor: put the menu in its `popup` slot, or point its `popovertarget` at the menu, and it anchors and opens the menu itself. For suggestions under a search field, use the `suggestions` slot of nldd-search-field. For another menu you open yourself, set the `anchorElement` property instead. It positions the same way, without the toggle. |
| `filterFn` | `Function` | Custom filter function (query, item) => boolean. |
| `translations` | `object` | Override one or more translation keys. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-menu-item and nldd-menu-divider elements; with `variant="popover"` content of your own. |
| `header` | Free content shown above the items, outside `role="menu"` (so it may hold non-menuitem content such as an avatar + name, buttons or links, reached with Tab and skipped by arrow navigation). The region is unpadded; control spacing with your own content (e.g. an `nldd-container`). Root-only: never rendered in a submenu. Example: an account identity header (nldd-identity). |
| `footer` | Free content shown below the items, outside `role="menu"` (same rules as `header`; also unpadded and root-only). Example: a short note or a link. |
| `empty` | Shown while no items are visible, also when items come or go in an open menu. Defaults to `nldd-inline-dialog` driven by `empty-text` / `empty-supporting-text`. Slot content overrides the default dialog entirely. |

### `<nldd-menu-divider>`

A horizontal rule between groups of items in an `nldd-menu`.

### `<nldd-menu-group>`

A labeled group of menu items inside an nldd-menu. Wraps its slotted items in `role="group"` with `aria-labelledby` pointing to the group's `text`, providing native ARIA group semantics that a flat title element can't deliver. The group renders an automatic divider above itself, except when it's the first child of the menu, so consumers don't need to manage separator placement around groups themselves. Spacing above the title is intentionally larger than below, to bind the title visually to the items it labels. Use the wrapper for grouping with a title; for ungrouped flat menus or a divider without a title, the existing `nldd-menu-item` + `nldd-menu-divider` flat structure keeps working unchanged.

**Rules** (`nldd lint`)

- `menu-needs-two-actions` (hint): Use a plain button for a single action.
- `tab-bar-overflow-needs-radio-group` (hint): Give the tab bar an nldd-menu-group in `slot="overflow"`, with a type="radio" item per tab.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Group title text shown above the items. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-menu-item children (the items belonging to this group). |

### `<nldd-menu-item>`

A single item within an nldd-menu.

**Rules** (`nldd lint`)

- `icon-not-found`: An icon set here does not exist. See the icon list in the reference.
- `language-name-needs-lang`: Set `lang`, so a screen reader pronounces the name in that language.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `logout-no-link` (hint): Make it a button: logging out happens at once.
- `menu-item-destructive-goes-last` (hint): Put the destructive item last, behind an nldd-menu-divider, away from the actions people click through.
- `menu-item-form-id-invalid`: The id in `form` is an element without a form, so this item submits nothing. An nldd-form only has one once it has rendered.
- `menu-item-form-id-not-found`: Nothing in this root has the id in `form`, so this item submits nothing.
- `menu-navigation-no-other-items`: variant="navigation" is a list of links. A checkbox or radio item, or a shortcut, belongs to an action menu and has no role to live in here. Use the default variant for actions.
- `menu-needs-two-actions` (hint): Use a plain button for a single action.
- `menu-no-late-submenu`: An nldd-menu child was added after mount. Submenu attachment is resolved once at firstUpdated, so this menu will not be treated as a submenu. Define the nldd-menu child before the item is connected to the DOM.
- `menu-no-manual-choice` (hint): Use type="radio" or type="checkbox" with `selected`, which gives the item the role and the state a screen reader reads out.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `toolbar-needs-two-actions` (hint): Use a plain button for a single action.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `destructive` | `boolean` | Marks the item as destructive (red text; red highlight bg). Use for irreversible actions like "Delete". Color is the only built-in signal, so per WCAG 1.4.1 the item's own label must convey the destructive nature (e.g. "Verwijder"). Don't rely on the red alone. Confirming the action (e.g. a follow-up dialog) is the consumer's responsibility. |
| `text` | `string` | Display text. Supports **bold** markdown syntax. |
| `details` | `string` | Secondary label shown on the right side. |
| `icon` | `string` | Icon name rendered before the text. An icon in the `icon` slot takes its place. |
| `accessible-label` | `string` | What a screen reader hears instead of the item's text, `details` and `shortcut` together, for when `details` says too little on its own: 'Start, 10 taken' for `text="Start"` with `details="10"`. Start it with the visible text, so voice control finds the item by what is on screen. |
| `shortcut` | `string` | Keyboard shortcut hint shown on the right, e.g. 'Cmd+E'. Display only (rendered via nldd-keyboard-shortcut). It does not bind the key, so wire up the handling in your app. Hidden on touch-only devices, where it isn't invokable. |
| `shortcut-mac` | `string` | / shortcut-windows / shortcut-linux - Per-OS overrides for `shortcut`, picked by detected OS (falls back to `shortcut`). |
| `query` | `string` | Query substring to bold-highlight in text. Set by menu's filter(); also settable by consumers. |
| `query-mark-mode` | `'match'\|'predictive'` | 'match' \| 'predictive' (default: 'predictive'). See text-cell for details. |
| `aliases` | `string` | Space-separated alternative search terms. |
| `selected` | `boolean` | Selected state for checkbox and radio types. |
| `form` | `string` | Id of the form a `submit` item submits, for an item that does not stand in it, which a menu usually does not. Takes an `nldd-form` as well as a plain `<form>`, looked up in the item's own root. |
| `name` | `string` | Name a `submit` item adds to the form data, with `value`, when it submits, as on nldd-button. |
| `value` | `string` | A value of the item's own, read off the item in a `select` handler. The default filter matches on it as well as on `text` and `aliases`. Only a `submit` item with a `name` sends it with a form. |
| `type` | `'button'\|'submit'\|'checkbox'\|'radio'` | Item type: 'button' \| 'submit' \| 'checkbox' \| 'radio'. Default: 'button'. A 'submit' item submits its form when chosen, always after `select`, so a logout or delete can be a POST without script: the form it stands in, or the one `form` names. Like a native button, it looks only in its own tree: a menu in a shadow root does not reach a form outside it. To stop it, cancel the form's `submit` event, which runs validation first. One checkbox or radio item gives every item in its menu the check-mark column, so the text of the whole menu starts at one line, as in a native menu. Submenus decide for themselves. |
| `href` | `string` | Optional link target. A plain button item with an href renders as an `<a>` so it is a real link (middle-click, open in new tab, copy link). Space chooses it like any other item, except in a `navigation` menu, where Space scrolls the page as on any link. Ignored for submenu openers, checkbox/radio items, and while disabled. |
| `target` | `string` | Where an item with an `href` opens (e.g. '_blank'); adjusts rel automatically. With '_blank' the item adds a visually hidden "opent in nieuw tabblad" for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply. |
| `rel` | `string` | Link rel of an item with an `href`; with target '_blank', 'noopener noreferrer' is added to whatever you set. |
| `disabled` | `boolean` | Disabled state. |
| `translations` | `object` | Override translation keys (the new-tab and other-website announcements); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | An icon of your own before the text, such as an `<img>`: one that is not in the icon set. Wins over `icon`. |

**Events**

| Event | Description |
| --- | --- |
| `select` | Fired when the item is clicked and not disabled. |

### `<nldd-split-button>`

A split button combines a primary action with a chevron that opens its alternatives. The main button performs the default action; the chevron opens a menu or popover of variants of that same action. The overlay is required. Put an `nldd-menu` or `nldd-popover` in the `popup` slot, as on nldd-button and nldd-icon-button:

```html
<nldd-split-button text="Bewaar">
  <nldd-menu slot="popup">
    <nldd-menu-item text="Opslaan als…"></nldd-menu-item>
  </nldd-menu>
</nldd-split-button>
```

The split button has no other slots, so an overlay without `slot="popup"` works too. When both hold one, the one in `popup` wins. For an overlay that lives elsewhere, point `popovertarget` at it instead. The chevron is the overlay's invoker: it anchors it, opens and closes it, and takes `aria-expanded` and `aria-haspopup` from it, exactly as an nldd-icon-button with a slotted overlay does. Its accessible name says which action it belongs to ("Meer opties voor Bewaar"). The API is narrower than nldd-button on purpose: a split button is an action with variants, so it has no supporting text, no end icon and no link target. Its label wraps when the button does not fit, as on nldd-button, and the chevron keeps its size beside it. Keep it short, so it stays on one line.

**Keywords:** dropdown button, knop.

**Related:** `<nldd-button>`, `<nldd-menu>`.

**Rules** (`nldd lint`)

- `button-appearance-renamed`: `inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`: they take their colors from `--context-content-color`. The old values do nothing. Rename them here and on every other button.
- `button-form-id-invalid`: The id in `form` is an element without a form, so this button submits nothing. An nldd-form only has one once it has rendered.
- `button-form-id-not-found`: Nothing in this root has the id in `form`, so this button submits nothing.
- `split-button-max-one-popup`: nldd-split-button opens one overlay: the one in the `popup` slot, or else the first. Remove the others.
- `split-button-needs-popup`: nldd-split-button has no menu, so its chevron opens nothing. Put an nldd-menu or nldd-popover in its `popup` slot, or point `popovertarget` at one.
- `split-button-no-other-children`: Only an nldd-menu or nldd-popover goes in nldd-split-button; anything else does not render. Set the label with `text` and the icon with `icon`.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'primary'\|'secondary'\|'accent-filled'\|'neutral-tinted'\|'neutral-base'\|'content-filled'\|'content-tinted'` | Visual style: 'primary' \| 'secondary' \| 'accent-filled' \| 'neutral-tinted' (default) \| 'neutral-base' \| 'content-filled' \| 'content-tinted'. 'primary' is 'accent-filled' and 'secondary' is 'neutral-tinted'. The content appearances are for a colored surface and take their colors from --context-content-color. There are no transparent appearances: the split button needs a surface of its own to show it is one control. |
| `size` | `'xs'\|'sm'\|'md'\|'lg'` | Button size: 'xs' \| 'sm' \| 'md' \| 'lg' (default: 'md') |
| `width` | `string` | Width mode: 'full' (stretches to container) or any CSS length; the main action button fills the available space |
| `text` | `string` | Button text for the primary action |
| `icon` | `string` | Icon name shown before the text on the primary action button |
| `popovertarget` | `string` | ID of an `nldd-menu` or `nldd-popover` elsewhere in this tree that the chevron opens, for an overlay that cannot be a child. A slotted overlay wins. |
| `loading-text` | `string` | What the screen reader announces while `loading` is on, as on nldd-button. |
| `shortcut` | `string` | Keyboard shortcut hint for the primary action, shown right after its text, e.g. 'Cmd+S'. Forwarded to the inner nldd-button; display only, wire up the handling in your app. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `loading` | `boolean` | Loading state of the main action, as on nldd-button. The chevron stays available. |
| `form` | `string` | Id of the form the main action submits or resets, for a split button outside it. Takes an `nldd-form` as well as a plain `<form>`, as on nldd-button. |
| `name` | `string` | Name the main action adds to the form data when it submits, as on nldd-button. Only used with `type="submit"`. |
| `value` | `string` | Value sent under `name`. Without a `name` nothing is sent. |
| `type` | `'button'\|'submit'\|'reset'` | What the main action does in a form: 'button' (default) \| 'submit' \| 'reset'. Ignored when `href` is set. |
| `href` | `string` | Turns the main action into a link, as on nldd-button. |
| `download` | `string` | Saves the file `href` points at instead of opening it, as on nldd-button. Only used with `href`. |
| `disabled` | `boolean` | Disabled state. Avoid it: let the action run and say afterwards what is missing; the design guidelines say why. |
| `translations` | `object` | Translations; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `popup` | The `nldd-menu` or `nldd-popover` the chevron opens. |
| _(default)_ | Fallback for the overlay when it has no `slot="popup"`. Anything that is not an `nldd-menu` or `nldd-popover` does nothing here. |

**Events**

| Event | Description |
| --- | --- |
| `action-click` | Fired when the main button is clicked |

### `<nldd-toolbar>`

A row of controls that belong to a whole screen or pane, with an overflow menu for what does not fit. The toolbar measures itself: as the row runs out of room, items move into that menu, the lowest `priority` first, and items that share a priority move together. So the order in the HTML says where an item sits, and `priority` says how long it stays. An item holding a control with its own overflow, such as nldd-tab-bar, first narrows down when its turn comes, so that control moves what does not fit into its own menu, and only then goes into the toolbar's menu. Every item carries its own alternative for the menu, an nldd-menu-item in its `overflow` slot. Without one the action is simply gone once the item overflows, which on a wide screen you never see; the item warns about it in development. The toolbar's own `overflow` slot holds the actions that live in the menu at every width.

**Keywords:** werkbalk.

**Related:** `<nldd-button-bar>`, `<nldd-button-group>`.

**Rules** (`nldd lint`)

- `rich-text-editor-command-needs-editor`: A control with `rich-text-editor-command` needs to be inside nldd-rich-text-editor, inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with an editor, or it drives no editor.
- `rich-text-editor-toolbar-goes-in-composer`: In an nldd-message-composer, put the toolbar in slot="formatting-toolbar" of the composer, not in the editor.
- `tab-bar-needs-priority` (hint): Give the tab bar a high `priority`, so it is the last to move to the overflow.
- `title-end-max-one-action` (hint): Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.
- `toolbar-bottom-needs-large` (hint): Set size="lg" on the bottom bar, which puts the labels under the icons and makes the actions fit next to the sections.
- `toolbar-control-size-no-effect`: The toolbar overwrites this size with its own. Set `size` on nldd-toolbar, which passes it to every control in it.
- `toolbar-in-pane-needs-container` (hint): Put the toolbar in an nldd-container with padding: the bar split view sets none itself.
- `toolbar-label-renamed`: The `label` attribute is now `accessible-label`. Rename it here and on every other nldd-toolbar.
- `toolbar-needs-two-actions` (hint): Use a plain button for a single action.
- `toolbar-second-needs-name` (hint): Give each toolbar an `accessible-label` when a page has more than one.
- `toolbar-show-item-labels-no-effect`: `show-item-labels` on nldd-toolbar and `label` on nldd-toolbar-item are gone and do nothing; remove them. For a label under an icon, use `size="lg"` on the toolbar.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'\|'lg'` | Toolbar size, propagated to all child controls: 'sm' \| 'md' \| 'lg' (default: 'md'). At 'sm' the controls stand 4px apart instead of 8px. At 'lg' the overflow button (and lg-capable children like nldd-icon-button) stack their label below the icon. |
| `accessible-label` | `string` | Accessible name of the toolbar. Only needed when multiple toolbars appear on the same page. |
| `translations` | `object` | Override translation keys (e.g. the overflow button label); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| `start` | nldd-toolbar-item and nldd-toolbar-title elements placed at the start |
| `center` | nldd-toolbar-item and nldd-toolbar-title elements placed at the center |
| `end` | nldd-toolbar-item and nldd-toolbar-title elements placed at the end |
| `overflow` | nldd-menu-item, nldd-menu-divider and nldd-menu-group elements always shown in the overflow menu |

### `<nldd-toolbar-item>`

One control in an nldd-toolbar, with its alternative for the overflow menu.

**Rules** (`nldd lint`)

- `tab-bar-needs-priority` (hint): Give the tab bar a high `priority`, so it is the last to move to the overflow.
- `tab-bar-overflow-needs-radio-group` (hint): Give the tab bar an nldd-menu-group in `slot="overflow"`, with a type="radio" item per tab.
- `toolbar-control-size-no-effect`: The toolbar overwrites this size with its own. Set `size` on nldd-toolbar, which passes it to every control in it.
- `toolbar-item-needs-overflow`: Give this item an alternative in `slot="overflow"`: on a narrow screen it moves to the overflow menu, and without one it is gone.
- `toolbar-needs-two-actions` (hint): Use a plain button for a single action.
- `toolbar-primary-needs-priority` (hint): Give the primary action the highest `priority`, so it is the last to move to the overflow.
- `toolbar-search-needs-limits` (hint): Give the toolbar item a `min-width` and a `max-width`, so the field shrinks along without becoming unreadable.
- `toolbar-show-item-labels-no-effect`: `show-item-labels` on nldd-toolbar and `label` on nldd-toolbar-item are gone and do nothing; remove them. For a label under an icon, use `size="lg"` on the toolbar.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | Fluid width: a percentage (e.g. '40%') or any CSS length (e.g. '240px'). Setting it (or min-width or max-width) makes the item fluid so it grows to fill the available space. |
| `min-width` | `string` | Minimum (fluid) width as a CSS length (e.g. '240px'). Setting it also makes the item fluid. |
| `max-width` | `string` | Maximum (fluid) width as a CSS length (e.g. '480px'). Setting it also makes the item fluid. |
| `priority` | `number` | Overflow order: items with a lower priority move into the overflow menu first (default 0). Items sharing a priority overflow together, regardless of position. |
| `hidden` | `boolean` | Set by nldd-toolbar, not a consumer attribute, when the item moves into the overflow menu. Toggled synchronously during measurement, so do not style against it. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The control shown in the toolbar (e.g. nldd-icon-button) |
| `overflow` | Required: nldd-menu-item / nldd-menu-divider / nldd-menu-group children, shown in the overflow menu when this item overflows. Without them the action is gone on a narrow toolbar, and the item warns in development. |

### `<nldd-toolbar-title>`

The title of an nldd-toolbar, with optional media before it and an action after it.

**Rules** (`nldd lint`)

- `toolbar-needs-two-actions` (hint): Use a plain button for a single action.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | Preferred (fluid) width as a CSS length or percentage; the title grows toward it and shrinks to min-width. |
| `min-width` | `string` | Minimum width as a CSS length (default: the width of its own text, up to `max-width`). Items move into the overflow menu before the title gets narrower than this; only when no item is left to move does the title truncate below it. Set `0` to let the title shrink first. |
| `max-width` | `string` | Maximum width as a CSS length (default: '240px'); the title text truncates with an ellipsis beyond it. The cap is lifted while the title is the sole toolbar element (it then stretches to fill the row). |
| `align` | `'left'\|'center'` | Text alignment: 'left' \| 'center' (default: 'left'). |
| `text` | `string` | Title text. |
| `supporting-text` | `string` | Secondary supporting text shown below the title. |
| `href` | `string` | Makes the mark and the name one link, for the place this window belongs to (usually the app's own start). The `action` slot stays outside it: a control inside a link is a control you cannot reach without following the link. |
| `target` | `string` | Where the link opens; only meaningful with `href`. `_blank` adds rel="noopener noreferrer" and a visually hidden "opens in a new tab" announcement. An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `translations` | `object` | Override translation keys (the new-tab announcement); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| `media` | Optional leading image before the title: a logo, a product mark, a file-type icon. Its height is capped to the title group so it cannot stretch the row; pick the size within that yourself. With no `text` the media stands alone and carries the name, so give it one (an `alt`, or an accessible label). |
| `action` | Optional trailing control (e.g. an xs nldd-icon-button), shown inline after the title and tuned to sit against it. Empty by default. |

## Content

### `<nldd-accordion>`

A stack of nldd-accordion-item elements, each a title that opens and closes its content in place. Fold away only short, additional content: an answer to a question, a detail most readers skip. Content folded in place costs orientation, since the page grows and shifts under the reader. Content that is long, holds a form or is a task of its own goes in rows of an nldd-list that each open an nldd-sheet; see the design guidelines on expand/collapse. The items join into one block: a border around them, a line between them, each title in a tinted bar and its content on the base surface. It looks like a `details` in nldd-rich-text, so in running text that is the lighter choice. With `exclusive` only one item is open at a time: opening one closes the other. Nothing else differs, so each item stays a native `details` with its keyboard, screen reader and find-in-page behavior.

**Keywords:** disclosure, uitklappen, inklappen.

**Related:** `<nldd-list>`, `<nldd-admonition>`, `<nldd-rich-text>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `exclusive` | `boolean` | Only one item is open at a time |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-accordion-item elements. |

### `<nldd-accordion-item>`

One item of an nldd-accordion: a title in a tinted bar that opens and closes the content below it. It is a native `details` inside, so the keyboard, a screen reader and find in page work as they do there, and find in page opens it. It starts closed, as a `details` does; add `open` to start open. The title is the name of the button that opens the item, so it is plain text and not a heading.

**Rules** (`nldd lint`)

- `accordion-item-needs-name`: An accordion item needs `text`: it is the name of the button that opens it, and the title a reader sees.
- `accordion-item-no-form` (hint): Do not fold a form away in place. Open it in an nldd-sheet from a row.
- `accordion-item-no-heading` (hint): Content with headings of its own is too long to fold in place. Open it in an nldd-sheet from a row.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Title in the bar |
| `open` | `boolean` | Whether the item is open |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The content: an nldd-rich-text, or an nldd-text for a single paragraph. |

**Events**

| Event | Description |
| --- | --- |
| `toggle` | When the item opens or closes, also when `open` is set from code, as nldd-accordion needs for `exclusive`, and once on load for an item that starts open, as a native details does; read `open` for the new state. |

### `<nldd-admonition>`

A note, tip or warning set apart in running text: what a `:::warning` becomes in a markdown page. It is content, not feedback. It says nothing when the page loads and cannot be dismissed, so a screen reader meets it in reading order as a note (`role="note"`), unless the page gives it a role of its own before it connects. For a notice that responds to what the user does or what changes, such as an error summary, use nldd-banner, which is a live region. The title sits in a bar tinted in the color of the variant, with the icon of the variant before it. The content sits below it on the base surface, inside a border of the same color, so the admonition reads as part of the text and not as a message. Without `text` there is no bar, and the icon stands before the content. A warning or a critical note says in its title what it is: the color and the icon are not read out. With `collapsible` the title bar opens and closes the content, as a native `details` does: the keyboard, a screen reader and find in page work as they do there, and find in page opens it. It starts open; add `collapsed` to start closed. Keep what you fold away short and additional: see the design guidelines on expand/collapse. A collapsible admonition needs `text`, and its title is the name of the button that opens it, so `heading-level` does not apply there. A markdown renderer does not make one by itself: `:::tip` is syntax of the parser, so the app maps each type to an admonition. The types of Docusaurus, remark-directive and markdown-it-container map as follows: `note` to `variant="neutral"`, `info` to `variant="accent"`, `tip` to `variant="success" icon="lightbulb-circle-filled"`, `warning` and `caution` to `variant="warning"`, and `danger` to `variant="critical"`. The label of the type, or the title given in the markdown, becomes `text`. One admonition does not hold another: an aside within an aside is a sign the text wants to be written differently.

**Keywords:** callout, note, opmerking, let op, disclosure, uitklappen.

**Related:** `<nldd-banner>`, `<nldd-inline-dialog>`, `<nldd-blockquote>`, `<nldd-accordion>`, `<nldd-rich-text>`.

**Rules** (`nldd lint`)

- `admonition-collapsed-no-effect`: `collapsed` does nothing unless the admonition is `collapsible` and has `text`.
- `admonition-collapsible-no-effect`: `collapsible` does nothing without `text`: there is no title bar to open and close the content with.
- `admonition-heading-level-no-effect`: `heading-level` does nothing on a collapsible admonition: its title is the name of the button that opens it, not a heading.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'neutral'\|'accent'\|'success'\|'warning'\|'critical'` | Color and default icon (default: 'neutral') |
| `text` | `string` | Title in the bar above the content. Without it there is no bar |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Renders the title as h1–h6; absent renders a p. Not with `collapsible` |
| `icon` | `string` | Icon override. Default per variant: neutral → info-circle-filled, accent → info-circle-filled, success → check-mark-circle-filled, warning → exclamation-triangle-filled, critical → exclamation-circle-filled |
| `collapsible` | `boolean` | The title bar opens and closes the content. Needs `text` |
| `collapsed` | `boolean` | Whether a collapsible admonition is closed |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The content: an nldd-rich-text, or an nldd-text for a single paragraph. |

**Events**

| Event | Description |
| --- | --- |
| `toggle` | When the user opens or closes a collapsible admonition; read `collapsed` for the new state. Setting `collapsed` does not fire it. |

### `<nldd-attachment>`

A file or an image that goes with something else, such as a message: a small tile, beside others like it. With `src` it is a square with a preview of the image, cropped to fill it, and the file name in a tooltip, with `supporting-text` after it. A screen reader hears the two from a hidden text, and `alt` after them. Without `src`, it is a wide tile with the icon of the format, the name and `supporting-text`. An image the browser cannot show, such as HEIC outside Safari, gets that tile too, so you can set `src` for every image. A name that does not fit is cut before its last characters, so its end and the extension stay in view, and shows whole in a tooltip. In nldd-message-composer it is a file the user added: put the attachments in its `attachments` slot, with `dismissible`. In nldd-message it is a file that was sent: put them in its `attachments` slot, with `href` so a click opens the file. One image on its own can be `size="lg"` there, which shows all of it. Without `alt` a screen reader hears only the file name, and `IMG_2041.jpg` says nothing about the photo. Set `describable` on an image the user adds: it gets an ALT button, which opens a sheet with the image, its name and a field for what is on it. Save sets `alt` and fires `describe`; the button then has a check. Send the `alt` along with the image, and leave `describable` off once it is sent. An image with `alt` that is not describable has an ALT button too, which shows the text in a popover, so whoever sees the image can read what the sender wrote. While a file uploads, set `loading`: a circle turns on the tile, and a screen reader hears which file. Set `progress` to how far it is, from 0 to 100, as it comes in, and the circle fills; an app that sends the file with `XMLHttpRequest` knows it from `upload.onprogress`. The cross of such a tile fires `dismiss` as always: stop the upload there. When it fails, set `invalid`: the tile is then always the wide one, so the reason in `error-text` can be read, and no link. With `retryable` it gets a button to try again after the reason. Not for a list of documents to read or download: that is nldd-list, with the name in the row. And not for an image that is content of the page: that is nldd-image.

**Keywords:** bijlage, bestand, file, image, afbeelding, upload, thumbnail, chat.

**Related:** `<nldd-message-composer>`, `<nldd-message>`, `<nldd-file-field>`, `<nldd-image>`.

**Rules** (`nldd lint`)

- `attachment-needs-alt` (hint): Give an image in a message the `alt` its sender wrote: without it a screen reader hears only the file name. Let them write it with `describable` on the attachment in the composer, and send it along.
- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'base'\|'tinted'` | Surface of the tile, with the border that goes with it: `tinted` (default) on a base surface, `base` on a tinted one. In an nldd-message the message sets it, after the surface the tile stands on. |
| `size` | `'md'\|'lg'` | Size of an image: 'md' is a square tile (default), 'lg' shows the whole image, up to 320 by 240 pixels. No effect on a file. |
| `text` | `string` | The file name, with its extension: the icon of the format follows from it |
| `supporting-text` | `string` | A second line under the name of a file, such as its size; for an image it follows the name in the tooltip, and for a screen reader |
| `error-text` | `string` | Why it failed, with `invalid`: a few words, since it stands on one line, also with the button of `retryable` after it, which gets a full stop before it when the text has none (default: "Uploaden mislukt", and "Mislukt" with that button) |
| `src` | `string` | The image to preview. Leave it out for a file that is no image. |
| `alt` | `string` | What the preview shows, for a screen reader, which hears it after the file name and `supporting-text`. Without it, it hears only those. On an image that is not `describable` it also adds an ALT button, which shows it in a popover. |
| `dismissible` | `boolean` | Adds a cross that fires `dismiss`. It stays in view, also without hover. |
| `describable` | `boolean` | Adds an ALT button to an image, which opens a sheet to write its `alt` in. It shows once the image has uploaded, not with `loading`. No effect on a file. |
| `retryable` | `boolean` | Adds "Probeer opnieuw" after the reason, a button that fires `retry`, with `invalid` only |
| `loading` | `boolean` | The file is uploading |
| `progress` | `number` | How far the upload is, from 0 to 100, with `loading`. Without it the circle turns. |
| `invalid` | `boolean` | The upload failed, or the file is not accepted |
| `href` | `string` | Where a click on the tile goes: the file itself |
| `target` | `string` | Link target, e.g. '_blank'; only with `href`. The link then says that it opens a new tab, as every link to another website says so. |
| `download` | `string` | Saves the file instead of opening it; only with `href`. The value is the file name it gets, and without one the browser takes it from the URL. Needed for a `blob:` URL, which is not opened. |
| `translations` | `object` | Override the texts of the buttons, the states and the link hints. Unset keys fall back to Dutch. |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | When the user presses the cross. It bubbles, so the composer around it can keep focus near. Remove the attachment yourself. |
| `retry` | When the user presses the button to try again. It bubbles. |
| `describe` | When the user saves the alt text of an image, which the attachment has set as `alt` (detail: { alt }). It bubbles. |

**Methods**

| Method | Description |
| --- | --- |
| `focus()` | Focuses the link to the file, or else the cross, or else the ALT button, or else the button to try again, or else a name that is cut short |

### `<nldd-avatar>`

Shows one person or organization as a compact, round (person) or rounded (organization) representation. The content follows a fixed fallback chain: an image when `src` loads, otherwise the initials (from `initials` or derived from `name`), and otherwise a fallback icon. `variant` sets both the shape and the fallback icon: `person` gives a circle with a person icon, `organization` a rounded square with a building icon. The shape belongs to the meaning and cannot be set on its own. Override the fallback icon with `icon` where that helps. Without `size` the avatar scales with its container, like `nldd-icon`; a fixed size (the same spacer-aligned scale, 16 through 96) is the exception. The initials and the icon scale along. Wide initials (WW, MMM) are scaled down automatically so they stay inside the shape. Four characters fit an organization acronym such as LVVN or JenV; they read well from 40px, so below that pick a shorter form. Accessibility: the host element carries the meaning. With a `name` (and without `decorative`) it gets `role="img"` with the name as its label. When the name already stands beside it as text, in an identity for instance, set `decorative` so the avatar stays hidden from assistive software. A dead `src` falls back to the initials or the icon, never to a broken-image icon. A badge in the `badge` slot shows the state of the person, such as online. It stands at the bottom right, within the width and height of the shape, and is part of the name: "Noor Bakker, Online", in the tooltip too. On a `decorative` avatar only the badge is heard, since the name stands beside it but the state does not. Show offline as an open dot (`outline`) where the difference matters, and leave the badge out where only who is online counts.

**Keywords:** profile picture, profielfoto.

**Related:** `<nldd-identity>`, `<nldd-avatar-group>`, `<nldd-badge>`, `<nldd-image>`.

**Rules** (`nldd lint`)

- `avatar-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-avatar.
- `avatar-group-no-small-target`: Avatars that are links or buttons overlap, so each keeps too small a target (WCAG 2.5.8). Use size 32 or larger.
- `avatar-in-menu-bar-needs-decorative` (hint): Set `decorative`: the name and the text of the item are already there.
- `avatar-in-menu-bar-needs-icon-aligned` (hint): Set `icon-aligned` and `color="content"`, so the avatar lines up with the icons next to it and takes their color.
- `avatar-needs-name`: An avatar with `href` or `button` needs `accessible-label` or `name`, or the control has no accessible name.
- `avatar-no-small-target`: A link or button under 24px is too small a target (WCAG 2.5.8) unless nothing else to click lies within 24px of its center. Use size 24 or larger.
- `avatar-type-renamed`: The `type` attribute is now `variant`. Rename it here and on every other nldd-avatar.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'person'\|'organization'` | `person` (the default: a circle, person icon) or `organization` (a rounded square, building icon) |
| `color` | `string` | `neutral` (the default, a neutral fill) or `content` (fill in the content color: the `--context-content-color` a surface, a button or a selected row sets; text in the contrast color, so the avatar can replace an icon in a button for instance) |
| `size` | `string` | `full` (the default) scales with the container, like nldd-icon; or a fixed size in px (spacer-aligned: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96). The initials and the icon scale along |
| `icon-aligned` | `boolean` | Shrinks the visible shape to 5/6 of the host, centered, so the avatar aligns optically with an icon on the same grid (an icon glyph has built-in margin) |
| `name` | `string` | Name of the person or organization; supplies the derived initials and the accessible label |
| `initials` | `string` | Explicit initials, at most 4 characters, such as `KvK` or `LVVN` (overrides what is derived from `name`; also for organization acronyms). Four characters read well from 40px; below that use a shorter form |
| `icon` | `string` | Overrides the fallback icon of the variant |
| `src` | `string` | Image source; falls back to initials or icon when it fails to load |
| `srcset` | `string` | Responsive source set for the image (the component sets `sizes` itself) |
| `button` | `boolean` | Makes the avatar a button; ignored when `href` is set |
| `accessible-label` | `string` | Name of the link or button; without it `name` is used |
| `decorative` | `boolean` | Hides the avatar from assistive software (use when the name already stands beside it as text) |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for an avatar that is a link or a button inside a roving container (a row of an nldd-list). Does nothing on a decorative avatar. |
| `tooltip-timing` | `string` | When the name appears as a tooltip on hover or focus: `delay` (the default, after 700ms), `instant`, or `never`. An avatar shows no text, so without a tooltip the name is readable by assistive software only. A `decorative` avatar shows none regardless: there the name already stands beside it as text |
| `href` | `string` | Makes the avatar a link to this URL; the shape itself becomes the link, so the hit area and the focus ring follow it. As a link or a button the avatar needs size 24 or larger (WCAG 2.5.8) |
| `target` | `string` | Link target for href (e.g. '_blank'); completes rel and announces "Opens in a new tab". An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel for href; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `badge` | An `nldd-badge` for the state of the person or organization, and nothing else. Give a dot an `accessible-label`, such as "Online". Use `size="sm"` on an avatar under 40px, and for a count under 64px, which else covers the initials, and no badge under 24px, where it covers too much. A `decorative` badge is not heard. |

### `<nldd-avatar-group>`

Shows several avatars as one group: they overlap, and each one gets a ring in the surface color so they stay apart where they meet. The ring uses the same mechanism as the badge, so on a colored surface you hand the color over through `--context-background-color`. Slot `nldd-avatar` elements, not bare `img`. An avatar already knows what to do with a dead image, when to fall back to initials, and how to show its name as a tooltip; a loose image would have to reproduce all of that and cannot do the last one. Set `decorative` when the names already stand beside the group as text; otherwise give every avatar a name, because the group itself describes nobody. An avatar keeps its badge in the group, and in the list behind the button the name has what the badge says after it. The size applies to the whole group: it is imposed on the avatars, a slotted `img` included. That keeps the row on one line whatever a consumer hands over. Avatars that are links or buttons need size 32 or larger: they overlap, so each keeps only part of its width as a target (WCAG 2.5.8). On sm the list behind the button is a bottom sheet with a title bar, which names the group (its `accessible-label`) and closes it. The row never overflows its container. Where there is no room for every avatar, the group shows as many as fit and puts the rest behind the "+N" button, as `max` does; `max` is then the most it shows, not a fixed count.

**Related:** `<nldd-avatar>`, `<nldd-identity>`.

**Rules** (`nldd lint`)

- `avatar-group-no-other-children`: nldd-avatar-group sizes, stacks and rings its avatars, and only an nldd-avatar carries the name that the tooltip and the overflow list read.
- `avatar-group-no-small-target`: Avatars that are links or buttons overlap, so each keeps too small a target (WCAG 2.5.8). Use size 32 or larger.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `string` | Diameter of each avatar in px (spacer-aligned: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96); default 40 |
| `max` | `number` | Shows at most this many avatars; the rest go behind a "+N" button that opens them as a list of names. A longer number is set smaller, and where it no longer fits the disc the button shows an ellipsis with the count in a tooltip (a number shows from size 24 with one digit, 40 with two, 56 with three and 80 with four) |
| `accessible-label` | `string` | Describes the group as a whole (e.g. "Editors"); without a label the group is not a landmark of its own and the avatars speak for themselves |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | One or more `nldd-avatar` elements |

### `<nldd-blockquote>`

Shows a quote with an optional source attribution. The quote is at most 30em wide, measured in its own letters, so a line holds about the same number of characters at every size, custom sizes included. Within that, it takes the width of its parent.

**Keywords:** citaat.

**Related:** `<nldd-admonition>`, `<nldd-rich-text>`, `<nldd-message-quote>`.

**Rules** (`nldd lint`)

- `blockquote-custom-size-invalid`: This is not a size the quote can use, so it keeps its own size at this breakpoint. Use a length such as "32px" or "2rem", not a keyword.
- `blockquote-custom-size-no-effect`: This custom size is smaller than the quote's own size at this breakpoint and shows at that size.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `string` | Size of the quote: 'md' (default) or 'lg', for a quote that stands out on its own, such as on a landing page. Only the quote grows, and its distance from the border with it, three quarters of its line height; the attribution and the border stay as they are |
| `sm-custom-size` | `string` | A size of your own for the quote at sm, any CSS length (e.g. '32px', '2rem', 'clamp(1.5rem, 4vw, 3rem)'), for a quote that stands out on its own, such as on a landing page. For a larger quote, try `size="lg"` first. Set per breakpoint on purpose: a breakpoint without one keeps the size from `size`, so a quote made large for a wide screen never breaks a narrow one. Never smaller than the size from `size` at the same breakpoint: a smaller value shows at that size, and a fixed length that is smaller says so in development (a relative value, such as vw, em or a percentage, is not checked there; the floor still holds). Only the quote grows, with its line height, the space between paragraphs and its distance from the border; the attribution and the border stay as they are. An invalid value falls back to `size` |
| `md-custom-size` | `string` | The same, at md |
| `lg-custom-size` | `string` | The same, at lg |
| `cite` | `string` | URL of the source (forwarded to the <blockquote> element) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The paragraph or paragraphs of the quote; prefer <p> elements |
| `attribution` | Optional source attribution (author, title, and so on). An nldd-identity is allowed here; the leading em dash is then left out. |

**Plain HTML it styles:** `<p>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-code-viewer>`

A read-only block of code/text built on a non-editable CodeMirror 6 view. Visually pairs with nldd-code-editor (same engine, same token palette). Whitespace is preserved; long lines scroll horizontally by default. Set `wrap` to break long lines onto the next visual line. The viewer grows with its content. Set `max-height` to show a long file in a frame of its own: the block grows up to that height and scrolls beyond it. A scroller that overflows, in either direction, is a tab stop with a role and a name, so the keyboard reaches what a pointer can scroll to. Set `language` to one of the supported grammars (yaml, json, javascript, typescript, css, html, xml, bash, markdown, rust, gherkin, toml, sql, python) to highlight the content. Without `language` the content renders plain. Grammars are loaded lazily on first use, so a page that never sets `language` ships zero grammar code. A value the reader fills in is written in the code itself, as `<org-id>`; the design guidelines say why. The viewer does not mark it. Set `diff` when the content is a unified diff, as git and pull request tools hand it out. The viewer shows the code it changes: an added line green and a removed line red, a column with the old and one with the new line number, a column with the `+` or `−`, and the `@@` header of each hunk between them. Within a removed line that is directly followed by an added one, the words that differ are marked, unless more than half of the line changed. File headers (`diff --git`, `---`, `+++`) are left out: name the file in the page around the viewer, and give each file of a multi-file diff a viewer of its own. `language` still highlights the code. A screen reader hears a summary first ("2 regels toegevoegd, 1 regel verwijderd") and "Toegevoegd" or "Verwijderd" with the line number before each changed line. A selection copies the code; the copy button copies the diff. Token colors are the `--semantics-code-syntax-*` custom properties (shared with the editor via the CodeMirror highlight style). Override them per-instance to swap the theme.

**Keywords:** code block, syntax highlighting.

**Related:** `<nldd-code-editor>`.

**Rules** (`nldd lint`)

- `code-viewer-diff-lines-invalid`: Lines of the diff fall outside the line counts of their @@ header and are not shown. Check the counts in the hunk headers.
- `code-viewer-max-height-invalid`: `max-height` is not a CSS length, so it is ignored. Give it a unit, such as "400px" or "50vh".
- `code-viewer-merge-package-not-found`: The word marks of a diff need @codemirror/merge, which did not load, so the diff shows without them.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'box-tinted'\|'box-base'\|'simple'` | Visual style. The two `box` values are a framed card with rounded corners, padding, fill, and a 1px border ring, and differ in which surface they fill with; `box-tinted` is the default. `simple` drops the entire frame. Use it when embedding inside a parent surface. |
| `max-height` | `string` | Tallest the block may get, as a CSS length (e.g. '400px', '50vh'). Beyond it the content scrolls vertically. Unset means no cap. |
| `language` | `string` | Grammar to highlight with. Empty disables highlighting. |
| `diff` | `boolean` | The content is a unified diff: shown with line colors, old and new line numbers, and the changed words marked. |
| `no-copy` | `boolean` | Hide the copy-to-clipboard button (shown by default). It is not there either where the browser does not allow copying: without https, and in an iframe of another site without `allow="clipboard-write"`. |
| `line-numbers` | `boolean` | Shows a column with the number of each line, the same column a diff has. Screen readers skip it and a copy leaves it out. No effect with `diff`, which numbers its lines itself. |
| `wrap` | `boolean` | Wrap long lines instead of horizontal scroll |
| `translations` | `object` | Override translation keys (e.g. the copy button labels and the scroll-region label); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for the code/text content (also the copy source) |

### `<nldd-icon>`

A customizable icon component that renders SVG icons from a predefined library. Icons are decorative by default: the host gets `aria-hidden="true"` automatically. If you want the icon to be announced by assistive tech, set `aria-hidden="false"` on the consumer side together with an `aria-label`. Sizing: the icon fills whatever sizes it: an `nldd-icon-cell`, a button, a menu item. `size="full"` names that default explicitly. `size="inherit"` makes it follow the surrounding text (1em), for an icon set inline in a sentence. Any spacer-aligned number (16–96) pins a fixed dimension. Reach for `inherit` rather than a global `nldd-icon { width: 1em }` rule in the consumer: such a rule wins over the component's own :host styling and so also shrinks the icons that a cell or button was already sizing correctly. Color: by default the icon takes `--context-content-color`, the text color that the surface, button, link or selected row around it passes on, as `nldd-text` does. A parent of your own that sets `color` sets that context too. Set `color` to one of the other functional semantics (`secondary`, `accent`, `critical`, `warning`, `success`), which follow the surface as well, or a rijkskleur (`lintblauw`, `paars`, `groen`, …). For a color the design system cannot know (the jacket of a cable, a color someone picked), set `custom-color` to any CSS color.

**Keywords:** pictogram, icoon.

**Rules** (`nldd lint`)

- `icon-box-renamed`: The `box` attribute is now `tile`. Rename it here and on every other nldd-icon.
- `icon-color-renamed`: `color="primary-content"` is now `color="content"`, the default, and `secondary-content` is now `secondary`, as on `nldd-text`. The old values do nothing. Rename them here and on every other nldd-icon.
- `icon-name-renamed`: The `name` attribute is now `icon`. Rename it here and on every other nldd-icon.
- `icon-not-found`: An icon set here does not exist. See the icon list in the reference.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `string` | Functional (`content`, the default, `secondary`, `accent`, `critical`, `warning`, `success`, the colors the surface passes on as `--context-content-*`) or rijkskleur (`lintblauw`, `donkerblauw`, `hemelblauw`, `lichtblauw`, `paars`, `violet`, `robijnrood`, `roze`, `rood`, `oranje`, `donkergeel`, `geel`, `donkerbruin`, `bruin`, `donkergroen`, `groen`, `mosgroen`, `mintgroen`). |
| `custom-color` | `string` | A color of its own, as any CSS color value ('#a90061', 'oklch(0.6 0.2 20)', 'var(--brand-cable-blue)'). For a color the design system cannot know. It wins over `color`. |
| `size` | `string` | `full` (the default) fills the container. `inherit` sizes the icon to the surrounding text (1em) and drops it onto that text's own line, for an icon set in a line of running text. Or a fixed spacer-aligned size in px (16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96). |
| `tile` | `boolean` | Draw the icon on a tile, a filled square. `color` and `custom-color` then paint the tile and the glyph takes the contrasting color, and `size` measures the tile: the glyph is four fifths of it. The corner is the tile times `--semantics-tiles-corner-ratio`, as on an organization `nldd-avatar` and `nldd-keyboard-shortcut`: square by default. |
| `icon` | `string` | The name of the icon to display. The same attribute every other component that renders an icon takes. Prefer an alias that names what the icon means here (`microphone-off`, `info`, `new-account`) over the name of the drawing; both show the same icon. |

### `<nldd-identity>`

An editorial line that shows authors or editors: optional avatar or avatars, a name line and supporting text (a role or a date, for instance). Every part is optional. The name line and the supporting text come in as an attribute, which the component draws as a `<p>`, or as a `<p>` of your own in the slot. Use the slot for richer content and put it in that `<p>`: a `<time datetime="…">` for a machine-readable date, or an `nldd-link` to the author's profile. Text with a plain link, bold or code in it goes in the slot as an `nldd-text` with the `<p>` in it, which brings the inline styles of nldd-text. Slotted content replaces the matching attribute. Each of the two chooses for itself, so a `<p>` with a link in `text` can go with plain `supporting-text`. The element in a slot takes the text style of the identity, an nldd-text too: a font, margin or other style the page sets on it does not apply, and nor does a `size`, `color` or `weight` on the nldd-text. The name line, the supporting text and the links in them take their colors from the surface the identity stands on, such as the accent content area of `nldd-hero`. On such a colored surface, slot the avatar and give it `color="content"`: the neutral fill hardly stands out there in the dark scheme. An avatar from `avatar-src` is always neutral. One avatar you slot as it is, and identity gives it its size. For more than one, slot an `nldd-avatar-group`: that overlaps them and draws the ring in the surface color. Identity does not build that group itself, because the avatars are the consumer's light DOM and a group can only style what arrives as its own child. On a colored surface, pass that color on through `--context-background-color` so the ring follows it. Set the avatars to decorative (or an `img` to `alt=""`) when the names already stand in the text. To show whether someone is online, slot the avatar with an `nldd-badge` in its `badge` slot. The avatar stays decorative: only the badge is then heard, before the name. On narrow widths (an sm container, 640px and under) with more than one avatar the row of avatars moves above the names, so the text keeps the full width. With one avatar the identity stays on a single line. For a single avatar you can also hand over `avatar-src` (with an optional `avatar-srcset`) as an attribute instead of slotting; its size is fixed at 40px. Slotted avatars take precedence over `avatar-src`.

**Keywords:** avatar, auteur, afzender.

**Related:** `<nldd-avatar>`, `<nldd-avatar-group>`, `<nldd-badge>`.

**Rules** (`nldd lint`)

- `slot-needs-element`: A slot for text takes the element that carries it: a `<p>`, or a heading in the default slot of nldd-title and nldd-title-cell. In a cell or nldd-identity, text with a link, bold or code goes in an nldd-text with the `<p>` in it. Put inline markup inside that element, and plain text in the attribute. A cell that holds a control or another component and no text is an nldd-cell.
- `text-slotted-style-no-effect` (hint): In a slot of a cell or nldd-identity, an nldd-text takes the text style of that place, so a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` of your own does nothing. Set `size`, `color` or `hyphens` on the cell.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Name line (e.g. "Jan Jansen and Piet Pietersen"); the fallback when the text slot is empty |
| `supporting-text` | `string` | Supporting text under the name line (a role or a date, for instance); the fallback when the supporting-text slot is empty |
| `avatar-src` | `string` | Source of a single avatar (an alternative to the avatars slot); ignored as soon as the avatars slot is filled |
| `avatar-srcset` | `string` | Responsive source set for the avatar-src image |
| `avatar-alt` | `string` | Alt text for the avatar-src image; empty means decorative |

**Slots**

| Slot | Description |
| --- | --- |
| `avatars` | One avatar (`nldd-avatar` or `img`), or an `nldd-avatar-group` for more |
| `text` | A `<p>` of your own for a name line that is more than text (with a link to the author's profile, for instance), or an nldd-text with a `<p>` in it for text with a link, bold or code |
| `supporting-text` | A `<p>` of your own for supporting text that is more than text (with a time element, for instance), or an nldd-text with a `<p>` in it for text with a link, bold or code |

**Plain HTML it styles:** `<img>`, `<p>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-image>`

Wraps a native `<img>` with design-system styling: corner radius variants, aspect-ratio reservation, object-fit/position control, optional caption + credit. Renders as `<figure>` + `<figcaption>` only when a caption or credit is set. Otherwise it renders just the image, with no extra wrapping. Hybrid source: the `src` attribute renders an internal `<img>`. To use a custom `<img>` or `<picture>` (e.g. with art-direction sources), slot it into the default slot and we'll style and wrap it like our own image. Without an image (no `src`, `srcset`, `lqip` or slotted media) it shows a neutral area with an image icon, in the box, shape and caption a real image would get: a place where an image belongs, for a prototype or a pattern, or an image someone forgot. Without `aspect-ratio` that area is 16/9. While the built-in `<img>` loads without an `lqip`, the same area shows without the icon, and it goes once the image is in.

**Keywords:** afbeelding, foto.

**Related:** `<nldd-avatar>`.

**Rules** (`nldd lint`)

- `image-needs-alt`: A non-decorative image needs a non-empty `alt`. Set `decorative` if the image conveys no information.
- `image-shape-renamed`: `shape="square"` and `shape="rounded"` are now `shape="rectangle"`, the default, which takes `--semantics-images-corner-radius`. Rename it here and on every other nldd-image, or leave `shape` out.
- `image-slotted-needs-alternative`: The slotted image has no text alternative. Give the `<img>` an `alt` (empty when the image conveys no information), or give the `<svg>` `role="img"` and an `aria-label`, `aria-labelledby` or `<title>`.
- `image-width-invalid`: `width` is not a positive number or a CSS length. Falling back to "full".

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `shape` | `'rectangle'\|'circle'` | Shape of the image (default: 'rectangle'). 'rectangle' takes `--semantics-images-corner-radius`, as an image in nldd-rich-text does. 'circle' makes a circle of a square image and an ellipse of any other |
| `width` | `number\|string\|'full'` | Display width, never wider than the parent. `full` (default) fills the parent. A number is pixels and also sets the `<img>` layout-hint width; any other CSS length (`20rem`, `50%`) only sets the width, so reserve space with `height` or `aspect-ratio`. Written as an inline `max-width` on the host, so it holds against a rule from a parent such as `nldd-rich-text`, and against one of your own. |
| `height` | `number` | Height in pixels as a layout hint for the `<img>`, not a display height. With a `width` in pixels the browser takes the ratio of the two and reserves the space before the image loads; the shown height follows from the width. With any other `width` it does nothing: reserve space with `aspect-ratio` instead. |
| `aspect-ratio` | `string` | Aspect ratio in CSS form (e.g. "16/9", "1/1", "4/3"). "16:9" colon notation is also accepted for convenience. |
| `src` | `string` | Image URL |
| `srcset` | `string` | Responsive source set |
| `sizes` | `string` | Source sizes hint |
| `alt` | `string` | Alt text for the image from `src`. Required unless `decorative`; slotted media carries its own. |
| `object-fit` | `'cover'\|'contain'\|'fill'\|'scale-down'\|'none'` | default: 'cover' |
| `object-position` | `'center'\|'top'\|'bottom'\|'left'\|'right'` | default: 'center' |
| `lqip` | `string` | Loading preview (LQIP, low-quality image placeholder) as a CSV string `"base,c1,c2,c3,c4,c5,c6"`: seven 0-255 bytes, each packing an 8-bit Oklab triplet (2 bits L, 3 bits a, 3 bits b). The first is the base color shown outside the cell gradients; the other six are per-cell colors in row-major 3×2 order. Generate via the encoder in `lqip-encoder.ts` or via the LQIP-encoder example on `/componenten/image/`. Extends Lean Rada's CSS-only LQIP (https://leanrada.com/notes/css-only-lqip/) with per-cell hue. Lean's original format encodes grayscale cells only, while ours encodes a color per cell so multi-color subjects survive the preview. |
| `decoding` | `'async'\|'sync'\|'auto'` | Decoding hint (default: 'async') |
| `fetchpriority` | `'high'\|'low'\|'auto'` | Fetch priority hint |
| `caption` | `string` | Caption text shown below the image |
| `credit` | `string` | Smaller credit/attribution text shown beside the caption |
| `decorative` | `boolean` | Decorative image: alt is forced empty + aria-hidden |
| `loading` | `'lazy'\|'eager'` | Loading strategy (default: 'lazy'). Lazy defers fetch until the image is near the viewport, the right choice for below-the-fold content. Set to 'eager' on images that appear in the initial viewport, especially the LCP candidate (hero illustration, top-of-list thumbnail); leaving them lazy silently regresses Core Web Vitals because the LCP fetch waits for the intersection observer. Pair with `fetchpriority="high"` on the LCP image for the strongest signal. |
| `translations` | `object` | Override translation keys (e.g. the message shown when the image fails to load); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Custom `<img>`, `<picture>` or inline `<svg>` (overrides the src-based default). An inline svg keeps its own colors and scales by its viewBox, so a drawing gets the same box, ratio and caption as a photo. Slotted media carries its own text alternative: an `alt` on the img (empty when it conveys nothing), or `role="img"` with an `aria-label`, `aria-labelledby` or `<title>` on the svg. The internal `error` listener is attached only to the built-in `<img>`, so slotted content does not trigger the error-state overlay automatically. Consumers slotting their own image are responsible for handling its error state (e.g. swapping the slot content or styling a fallback). |
| `caption` | Rich caption content (overrides the `caption` attribute) |

**CSS properties**

| Property | Description |
| --- | --- |
| `--context-image-height` | Height of the image. A parent that gives the image a fixed box, such as the media area of nldd-hero, sets it to `100%`, so the image fills that box instead of taking the height of the photo |

**Plain HTML it styles:** `<img>`, `<picture>`, `<source>`, `<svg>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-keyboard-shortcut>`

Shows a key combination (such as Cmd+K or Ctrl+Shift+P) in one combined container with a semantic <kbd> element per key. On touch-only devices (no hover-capable input) the shortcut is hidden by default, because it cannot be invoked there. Use the `always-visible` attribute when the shortcut is purely informative and should stay visible. For cross-platform shortcuts you can set `mac-keys`, `windows-keys` and `linux-keys`. The component picks the right one from the detected OS, with `keys` as the fallback for unknown platforms. On macOS the modifiers show as their symbols, in the order of a macOS menu: `Cmd+Shift+Z` becomes ⇧⌘Z. Write them as Cmd (or Command, Meta), Option (or Alt, Opt), Shift and Ctrl (or Control), or as the symbols. So do the other keys a macOS menu writes as a symbol: Enter (or Return) ↩, Tab ⇥, Escape (or Esc) ⎋, Backspace ⌫, Delete ⌦ and the arrows (ArrowUp or Up) ↑ ↓ ← →. Those are the names of `event.key`: Backspace is the key a Mac calls Delete, and Delete the one it calls Forward Delete. A screen reader reads the name (Command, Return, Delete), not the symbol.

**Keywords:** kbd, hotkey, sneltoets.

**Rules** (`nldd lint`)

- `keyboard-shortcut-appearance-renamed`: `appearance="box"` and `appearance="simple"` are now `keycap` and `text`, and the old values do nothing. Rename them here and on every other nldd-keyboard-shortcut.
- `keyboard-shortcut-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-keyboard-shortcut.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `string` | 'keycap' (default) shows each key as a keycap with a fill and a highlight edge, side by side without a '+'. 'text' shows the keys as plain text: lighter, for inline use such as in a menu item. As text the keys are joined by '+' (Ctrl+K), except on macOS. |
| `color` | `string` | 'neutral' (default) uses the component colors of its own. 'content' lets the keys and separators follow the content color of the context, with a translucent contrast fill and highlight edge. Useful on a filled surface color or a highlighted row. |
| `size` | `'sm'\|'md'\|'inherit'` | Size: 'sm' \| 'md' \| 'inherit' (default: 'md'). 'inherit' takes the font-size from the container; with keycaps they then scale along in em. |
| `keys` | `string` | Keys separated by '+' (e.g. 'Cmd+K' or 'Ctrl+Shift+P'). End with '++' for a literal '+' key: 'Ctrl++' becomes 'Ctrl' + '+' ('Ctrl+++' works too). For more complex cases, such as a combo with several '+' keys, use the default slot with your own <kbd> elements instead of the keys attribute. |
| `mac-keys` | `string` | Optional override for macOS (iPhone/iPad/iPod included). |
| `windows-keys` | `string` | Optional override for Windows. |
| `linux-keys` | `string` | Optional override for Linux/ChromeOS. |
| `always-visible` | `boolean` | Show on touch-only devices too, where shortcuts cannot be invoked. |
| `debug-os` | `'mac'\|'windows'\|'linux'\|'other'` | Development aid: overrides the OS detection for this instance, so you can show several platform variants side by side in documentation. Not meant for production use; leave it empty (default) so the real OS detection applies. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Optional custom <kbd> elements. Ignored when keys is set. |

### `<nldd-rich-text>`

A container for rich text content that automatically applies responsive typography. Uses no shadow DOM so styles apply to all nested elements. Import nldd-rich-text.css globally in your application. The rich text lays out its direct children in a grid: the vertical rhythm between headings, paragraphs and lists, and the width zones below, apply to those children only. A single wrapper `div` without `class`, `style`, `role` or `data-rich-text-width`, as a markdown renderer or a component root produces it, is passed through with `display: contents`, so its children count as direct. Any other wrapper becomes a single grid item, and the paragraphs inside it lose their spacing. The content is HTML made of block elements, so whoever produces it, a server, a CMS or a markdown renderer, wraps text in a `p`. Bare text or an inline element such as `strong` or `a` as a direct child lands in a column of 0px, one word per line. Plain text, where a component has no attribute for it, goes in nldd-text. The headings keep one size on every width, the one they have on a phone. A heading in running text sits in a column as wide as a line of reading, on any screen, so its relation to the text beside it does not change and it has no reason to grow. Growing, an h2 on a wide screen was more than twice the size of the text, and an article broke into blocks at every heading. Page and section titles do grow: use nldd-title for those. Children are placed in three zones. A child belongs to the text unless it is listed, so it reads at the `main` size and is never wider than a line: text (headings, paragraphs, lists, blockquote, div/section) and every component that is not named below, such as nldd-box, nldd-card, nldd-banner, nldd-list and a button, and code (pre, nldd-code-viewer), which scrolls inside its block when a line is longer. Media, tables and a step bar (img, figure, video, iframe, table, nldd-table, nldd-image, nldd-step-bar) get the `wide` accent. What needs the room gets the `full` span: hr, nldd-collection and nldd-container. A child takes the room it needs inside its zone (`justify-self: start`), so the room is available without being forced. Overridable per child with `data-rich-text-width="main" | "wide" | "full"`. In the left-aligned layout, wide and full read as a bleed to the right; with `centered` they are symmetrical. An element with `data-mention` reads as a mention: the name in the mention color with the @ icon in front of it. Use `<a href="…" data-mention>` when the person has a page to go to: it becomes the tinted token nldd-rich-text-editor shows, and the tint is what says you can follow it. Use `<span data-mention>` when not: it keeps the color and the icon, without the tint. Write the name without the `@`: the rich text draws it. A mention in the editor's value, `[@Name](user:id)`, comes out of a markdown renderer as a link to `user:id`, which goes nowhere, so turn it into one of these yourself. A `details` is a bordered block with rounded corners. Its `summary` is a tinted bar as high as an md control, with a chevron at the end that points down while it is closed and up once it is open, and the whole bar shows hover and press. Open, the content sits on the base surface below a line, where the browser supports `::details-content`; elsewhere it stays on the tinted surface. Details that follow each other join into one block; give them the same `name` and only one opens at a time. They stay native, so the keyboard, a screen reader and find in page work as they do anywhere, and find in page opens the one it finds in. When printed they are open, where the browser supports `::details-content`; elsewhere a closed one prints closed. Keep what you fold away short and additional: see the design guidelines on expand/collapse.

**Keywords:** prose, markdown, typography, opgemaakte tekst, disclosure, details.

**Related:** `<nldd-text>`, `<nldd-title>`, `<nldd-accordion>`, `<nldd-admonition>`.

**Rules** (`nldd lint`)

- `rich-text-color-no-effect`: `color` is gone. `color="content"` was the default, so remove it. `color="inherit"` took the CSS `color` around it, so this text may have changed color: where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.
- `rich-text-no-inline-content`: Bare text or an inline element is a direct child, and each one lands in a column of 0px. Wrap it in a block element such as `p` where the content is made, or put plain text in nldd-text.
- `toc-heading-needs-id` (hint): Give every h2 an `id`, so the table of contents can jump to it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `'full'\|'fit-content'` | 'full' (default, fills the parent) \| 'fit-content', as wide as the text in it and no wider than the parent, for a surface that follows its text: an nldd-message sets it in a bubble. There are no width zones then, and a definition list has each value under its name. A component that measures itself has no width to give (an nldd-table, nldd-list, nldd-container, nldd-card and the like): with one in it the width stays full. |
| `spacing` | `'flat'\|'tight'\|'snug'\|'loose'` | Spacing between elements: 'flat' \| 'tight' \| 'snug' (default) \| 'loose' |
| `centered` | `boolean` | Centers the main column inside the container; without it, content is left-aligned |
| `hyphens` | `boolean` | Opt-in automatic hyphenation for running text (p, li, dd, td). Needs a correct `lang` on the page (`lang="nl"` on `<html>`, for instance): without language information the browser does not hyphenate. Without this attribute, a word wider than the column still breaks between two letters, in p, li, dt and dd, so no text runs out of it. In a table a column is never narrower than 120px, about 15 characters, or its longest word: the table scrolls instead. Inline `code` breaks as the text around it does, at its own hyphens and never by syllable, so a column with code in it is as wide as its longest piece, and a long URL makes the table scroll as a URL outside code does. Headings are hyphenated regardless of this attribute, but only a word of at least 12 letters, as in `nldd-title`, so a short word moves to the next line whole. A soft hyphen (`&shy;`) adds a place to break of your own. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Plain HTML it styles:** `<p>`, `<h1>`, `<h2>`, `<h3>`, `<h4>`, `<h5>`, `<h6>`, `<a>`, `<strong>`, `<b>`, `<em>`, `<i>`, `<u>`, `<s>`, `<del>`, `<ins>`, `<code>`, `<kbd>`, `<samp>`, `<var>`, `<small>`, `<mark>`, `<q>`, `<cite>`, `<abbr>`, `<sub>`, `<sup>`, `<br>`, `<span>`, `<ul>`, `<ol>`, `<li>`, `<dl>`, `<dt>`, `<dd>`, `<blockquote>`, `<pre>`, `<figure>`, `<figcaption>`, `<img>`, `<picture>`, `<source>`, `<table>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>`, `<td>`, `<caption>`, `<hr>`, `<div>`, `<section>`, `<details>`, `<summary>`, `<video>`, `<iframe>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-tag>`

A compact property that has been assigned to something: a category, a type, a role, a certification. What it says changes only when someone edits the content. A tag is not interactive. Do not use it for a state the system keeps itself, such as "Active" or "Expired", because that is `nldd-badge`. If the user can remove the thing or click it, it is `nldd-token`.

**Keywords:** chip, pill, label, label.

**Related:** `<nldd-badge>`, `<nldd-token>`.

**Rules** (`nldd lint`)

- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `tag-goes-below-title` (hint): Put the tags below the title, in its slot or after it: the reader needs the subject before the metadata means anything.
- `tag-icon-only-needs-name`: An icon-only tag without an `accessible-label` has no accessible name. Add `accessible-label` so screen readers can announce it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'text'\|'icon'\|'icon-and-text'` | What is visible: 'text' \| 'icon' \| 'icon-and-text'. Unset → detected from which of text/icon is present. |
| `color` | `'neutral'\|'accent'\|'success'\|'warning'\|'critical'\|'lintblauw'\|'donkerblauw'\|'hemelblauw'\|'lichtblauw'\|'paars'\|'violet'\|'robijnrood'\|'roze'\|'rood'\|'oranje'\|'donkergeel'\|'geel'\|'donkerbruin'\|'bruin'\|'donkergroen'\|'groen'\|'mosgroen'\|'mintgroen'` | Color variant. Semantic: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'critical'. Rijkshuisstijl colors: 'lintblauw' \| 'donkerblauw' \| 'hemelblauw' \| 'lichtblauw' \| 'paars' \| 'violet' \| 'robijnrood' \| 'roze' \| 'rood' \| 'oranje' \| 'donkergeel' \| 'geel' \| 'donkerbruin' \| 'bruin' \| 'donkergroen' \| 'groen' \| 'mosgroen' \| 'mintgroen'. (default: 'neutral') |
| `size` | `'sm'\|'md'` | Tag size: 'sm' \| 'md' (default: 'md') |
| `text` | `string` | Tag text. Content in the default slot wins. |
| `icon` | `string` | Icon before the text |
| `accessible-label` | `string` | Accessible label for screen readers. Use this on icon-only tags without visible text. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Tag text. Wins over `text`. |
| `icon` | Custom icon before the text. Wins over `icon`. |

### `<nldd-term>`

A term in running text with an explanation behind it, such as a legal term from a glossary. The term stays part of the sentence, marked with a dotted underline, and opens its definition in a popover on a click, a tap, Enter or Space. On sm the popover is a bottom sheet, which covers the sentence. The popover of `definition` then names the term in a small title, which moves into a top title bar with a "Sluit" button once a long definition scrolls. The term is the control: it carries the button role and its expanded state, so a term injected into content needs no ARIA of your own. Focus moves into the popover when it opens, so its content is read, and returns to the term when it closes. Mark only the first occurrence of a concept in a question or section. The underline is the only sign that the term is a control, so it cannot get lighter or go away. A text that marks every occurrence gets busy. A short definition goes in `definition`, as text: <p>De <nldd-term definition="Degene die het doel van en de middelen voor de verwerking vaststelt." source="Artikel 4 AVG" source-href="…">verwerkingsverantwoordelijke</nldd-term> bepaalt of een DPIA nodig is.</p> A `source` shows under the definition, as a link with `source-href`. A definition with more paragraphs or links is an nldd-popover of your own, outside the sentence, that `popovertarget` points at. Every term for the same concept can point at the same popover: it opens against the term you clicked. Markup in the term itself would break: a `<p>` inside a `<p>` closes the paragraph, and the definition would fall out of the term. Give a source in that popover the shape the term gives it: after an `nldd-spacer size="8"`, an nldd-text with `size="sm"` and `color="secondary"`, with "Bron:" and an nldd-link. <p>De <nldd-term popovertarget="verwerkingsverantwoordelijke"> verwerkingsverantwoordelijke</nldd-term> bepaalt of een DPIA nodig is.</p> <nldd-popover id="verwerkingsverantwoordelijke" accessible-label="Verwerkingsverantwoordelijke">…</nldd-popover>

**Keywords:** definition, abbreviation, glossary, begrip, definitie.

**Related:** `<nldd-tooltip>`.

**Rules** (`nldd lint`)

- `term-max-one-definition`: nldd-term has both `definition` and `popovertarget`, and shows only the popover. Remove one.
- `term-needs-definition`: nldd-term has no definition, so it opens nothing. Set `definition`, or `popovertarget` to the id of an nldd-popover.
- `term-popovertarget-not-found`: No nldd-popover with the id in `popovertarget` in the tree of this nldd-term.
- `term-source-href-no-effect`: nldd-term has `source-href` without `source`, so there is no link to show. Add `source`.
- `term-source-no-effect`: nldd-term has `source` next to `popovertarget`, and shows only the popover. Put the source in the popover.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `definition` | `string` | The definition, as plain text. The term shows it in a popover of its own, named after the term. Ignored when `popovertarget` is set. |
| `source` | `string` | Where the definition comes from, such as a glossary or an article of law, as plain text. Shown under the definition in the term's own popover. Ignored when `popovertarget` is set. |
| `source-href` | `string` | Link for `source`. Without `source` it has no effect. |
| `popovertarget` | `string` | ID of an nldd-popover with the definition, looked up in the tree of this term. Positioned against the term when it opens, so it needs no `anchor`, and it can be shared by every term for the same concept. Wins over `definition`. |
| `translations` | `object` | Override translation keys (the label before the source). |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The term, as plain text. Whitespace around it is dropped, so the underline ends where the word does. It also names the popover that `definition` opens. |

### `<nldd-text>`

One run of body text at a size from the type scale. It is what you reach for where an app would otherwise write a bare `<p>` and inherit whatever the page happens to set: a line under a title, a sentence on a surface, a caption. Every combination it offers exists as a token, so it cannot invent typography: it only names what the scale already has. The three axes are the same three the tokens carry: size, weight and line height. Plain text goes in `text`, and the component draws a `<p>` for it. Text with a link, a `<strong>` or a tag goes in the slot, in a `<p>` of your own, or a `<span>` where the text is no paragraph, such as a label or a number. What is in the slot is in the HTML before any script runs; `text` is drawn in the browser. On a page of a website that has to read without script, use the slot. The element in the slot takes the text style of the component: a font, margin or other style the page sets on it does not apply. Not for headings, which is `nldd-title`, and not for a block of prose with its own rhythm, spacing and media widths, which is `nldd-rich-text`. This is one run of text and nothing around it. For large letters that are not a heading, such as a number or a statement on a landing page, take a display size: `display-6` to `display-1` are the sizes of `nldd-title`, with its weight, typeface and line height, and they follow the breakpoint as a title does. `weight` and `line-height` belong to the body sizes and do nothing at a display size. For a statement larger than `display-1`, give each breakpoint a size of its own with `sm-custom-size`, `md-custom-size` and `lg-custom-size`. Color follows the context channel a list item, menu or table sets on its content, so text inside a row travels with that row as it is hovered or selected. Standalone that channel is unset and the semantic color answers. A line stops at `--semantics-text-max-width`, 40em, so it holds the same number of characters at every size and a wide column does not turn one sentence into a ruler. Override that variable, or `max-width` on the element, where a line is meant to run the full width: a label in a table cell, a value beside its own heading. Text breaks at spaces and hyphens. A word wider than the line, such as a long compound, a URL or a code, breaks between two letters, so no text runs out of a narrow box. Set `hyphens` to break long words by syllable instead, with a hyphen. A display size always does that for a word of at least 12 letters. A soft hyphen (`&shy;`) in the text marks a break of your own at any size. Inline `<code>` breaks as the text does, at its own hyphens, and is never hyphenated by syllable: a hyphen the browser adds would read as code.

**Keywords:** tekst.

**Related:** `<nldd-title>`, `<nldd-rich-text>`.

**Rules** (`nldd lint`)

- `form-field-help-text-style-no-effect` (hint): nldd-form-field gives its help text the look of help text, so a `size`, `color` or `weight` of your own does nothing.
- `text-color-inherit-no-effect`: `color="inherit"` is gone, so this text no longer takes the CSS `color` around it and may have changed color. Where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.
- `text-custom-size-invalid`: This is not a size the text can use, so it keeps its size from `size` at this breakpoint. Use a length such as "96px" or "6rem", not a keyword.
- `text-custom-size-no-effect`: This custom size is smaller than `display-1` at this breakpoint and shows as `display-1`. Use `size` for text up to `display-1`.
- `text-line-height-no-effect`: `line-height` belongs to the body sizes; a display size has its own line height. Remove it.
- `text-needs-element`: nldd-text takes its text in a `<p>` of its own, or a `<span>` where it is no paragraph, or plain text in `text`.
- `text-slotted-style-no-effect` (hint): In a slot of a cell or nldd-identity, an nldd-text takes the text style of that place, so a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` of your own does nothing. Set `size`, `color` or `hyphens` on the cell.
- `text-weight-no-effect`: `weight` belongs to the body sizes; a display size has its own weight. Remove it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'\|'secondary'\|'accent'\|'success'\|'warning'\|'critical'` | Text color: 'content' (the default) \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'critical'. Each follows the surface the text sits on, through the `--context-content-*` it passes on; an area of your own that sets `color` sets `--context-content-color` too. |
| `size` | `'xxs'\|'xs'\|'sm'\|'md'\|'lg'\|'display-6'\|'display-5'\|'display-4'\|'display-3'\|'display-2'\|'display-1'` | Text size: 'xxs' \| 'xs' \| 'sm' \| 'md' \| 'lg' on the body scale (default: 'md'), or 'display-6' to 'display-1' for large letters that are not a heading, from small to large |
| `sm-custom-size` | `string` | A size of your own at sm, any CSS length (e.g. '56px', '3.5rem', 'clamp(3rem, 8vw, 7rem)'), for a statement larger than `display-1`. A var() works when the variable holds a length; one that is not defined leaves the text without its size, the floor included. Set per breakpoint on purpose: a breakpoint without one keeps the size from `size`, so text made large for a wide screen never breaks a narrow one. Never smaller than `display-1` at the same breakpoint: a smaller value shows as `display-1`, and a fixed length that is smaller says so in development (a relative value, such as vw, em or a percentage, is not checked there; the floor still holds). Takes the weight, typeface and line height of `display-1`. An invalid value falls back to `size` |
| `md-custom-size` | `string` | The same, at md |
| `lg-custom-size` | `string` | The same, at lg |
| `weight` | `'regular'\|'medium'\|'bold'` | Font weight: 'regular' \| 'medium' \| 'bold' (default: 'regular'). With 'bold' a slotted `<strong>` no longer stands out: there is nothing bolder in the scale. |
| `line-height` | `'flat'\|'tight'\|'snug'\|'loose'` | Line height: 'flat' \| 'tight' \| 'snug' \| 'loose' (default: 'snug') |
| `horizontal-alignment` | `'left'\|'center'\|'right'` | Where the text stands in the width it gets: 'left' \| 'center' \| 'right' (default: 'left'). Moves the block, which is no wider than 40em, and aligns the lines in it the same way unless `text-align` says otherwise. |
| `text-align` | `'left'\|'center'\|'right'` | How the lines stand in the block: 'left' \| 'center' \| 'right'. Unset it follows `horizontal-alignment`. Set `left` on a block in the center with more than two or three lines: they read better from one edge. |
| `text` | `string` | The text, when it is plain text. The component draws it as a `<p>`. Content in the slot wins. |
| `hyphens` | `boolean` | Breaks a word of at least 6 letters by syllable, with a hyphen, as `hyphens` on nldd-rich-text does. Needs a `lang` on the page (`lang="nl"` on `<html>`): without one the browser does not hyphenate, and a long word still breaks between two letters. A display size hyphenates regardless of this attribute. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Text that is more than plain text, in a `<p>` of your own, or a `<span>` for text that is no paragraph (a label, a number). Inline elements in it look as they do in nldd-rich-text: `<strong>` and `<b>` take the bold weight from the scale, `<em>` and `<i>` are italic, `<a>` is an underlined link, `<code>` sits on a tinted surface in the monospace font, `<mark>` is highlighted, `<q>` is quoted in italics, and an element with `data-mention` is a mention (`<a href="…" data-mention>` as the tinted token, `<span data-mention>` without the tint; write the name without the `@`). Components such as `nldd-tag` are left alone. That styling comes from a global stylesheet, `dist/css/text.css` or `global.css`, which includes it: a shadow root cannot reach inside a slotted element. |

**Plain HTML it styles:** `<p>`, `<span>`, `<strong>`, `<b>`, `<em>`, `<i>`, `<a>`, `<code>`, `<mark>`, `<q>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-title>`

A title bar with an optional overline, title, and supporting text on the left, and a slot at the end of the title line on the right. The title comes from `text`, with `heading-level` for its place in the heading structure. The level also sets the size: an h2 looks like `display-2`. Set `size` where the look should differ from the level, such as a section heading that is smaller than its place. A heading of your own in the default slot sets the level the same way, so `<h2>` there looks like `display-2` without a `heading-level`. A title without a level is no heading and shows as body text, whatever its `size`: give it a level, or for large letters that are not a heading use nldd-text with a display size. `overline` and `supporting-text` go above and below it. Each of the three has a slot in the same place for content that is more than text. The slot takes the element the attribute draws: a heading, or a `<p>` for a title that is no heading, and a `<p>` for the overline and the supporting text. Put inline markup inside that element. A filled slot takes the place of the attribute. Each of the three chooses for itself, so a heading in the slot can go with plain `supporting-text`. Both grow and shrink with the size of the title, and keep to the width of a line of reading (40em), with balanced lines. The supporting text is a line or two, not a paragraph. What is in a slot is in the HTML the server sends; what comes from an attribute is drawn in the browser. On a page of a website, which search engines, link previews and reader mode read without script, put the heading in the default slot. In an application `text` with `heading-level` is enough. Inline elements in a slotted heading or `<p>` (a link, strong, em, code, mark, q) look as they do in nldd-text. A shadow root cannot reach inside a slotted element, so that styling comes from a global stylesheet: `dist/css/title.css`, or `global.css`, which includes it. A word too long for the line is hyphenated by syllable, with the `lang` of the page: only a word of at least 12 letters, with at least 5 on each side, so a short word moves to the next line whole. A soft hyphen (`&shy;`) adds a place to break of your own, also where the browser has no dictionary for the language: `overheids&shy;informatie`, or `\u00AD` in a string set from script, where an entity is not read. Most browsers then break that word only there; Safari may still pick a syllable of its own. The overline and the supporting text are not hyphenated: a word wider than their line breaks between two letters, as in `nldd-text`.

**Keywords:** heading, kop, koptekst.

**Related:** `<nldd-text>`, `<nldd-rich-text>`.

**Rules** (`nldd lint`)

- `accordion-item-no-heading` (hint): Content with headings of its own is too long to fold in place. Open it in an nldd-sheet from a row.
- `card-title-needs-level` (hint): Set `heading-level`: the title of a card that is a choice is a heading, directly below the page title or the section heading.
- `form-title-goes-in-form-section` (hint): Put the title in the header slot of an nldd-form-section around the fields it is about: the section puts the distances of a form around it.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `row-navigation-no-heading` (hint): Use the `text` of an nldd-text-cell: a row is not a heading.
- `slot-needs-element`: A slot for text takes the element that carries it: a `<p>`, or a heading in the default slot of nldd-title and nldd-title-cell. In a cell or nldd-identity, text with a link, bold or code goes in an nldd-text with the `<p>` in it. Put inline markup inside that element, and plain text in the attribute. A cell that holds a control or another component and no text is an nldd-cell.
- `slot-text-needs-element`: Text straight in a slot is what the attribute is for. Put it in `text`, or in a `<p>` or heading in the slot.
- `tag-goes-below-title` (hint): Put the tags below the title, in its slot or after it: the reader needs the subject before the metadata means anything.
- `title-color-no-effect`: `color` is gone. `color="content"` was the default, so remove it. `color="inherit"` took the CSS `color` around it, so this text may have changed color: where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.
- `title-custom-size-invalid`: This is not a size the title can use, so it keeps its size from the scale at this breakpoint. Use a length such as "96px" or "6rem", not a keyword.
- `title-custom-size-no-effect`: This custom size is smaller than `display-1` at this breakpoint and shows as `display-1`. Use `heading-level` or `size` for headings up to `display-1`.
- `title-end-max-one-action` (hint): Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.
- `title-needs-heading-level`: A title without `heading-level` is not a heading, and shows as body text. Give it a level, or for large letters that are not a heading use nldd-text with a display size.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.
- `title-no-full-stop` (hint): Drop the full stop: a heading has none, also when it is a sentence.
- `title-no-question` (hint): Give the answer as the heading, such as "De beoordeling duurt zes weken" for "Hoe lang duurt het?".
- `title-size-renamed`: The sizes of a title are `display-1` to `display-6` now, and a number is ignored. Rename it here and on every other nldd-title.
- `title-subtitle-slot-renamed`: The subtitle slot is now supporting-text, and what is in the old one is not shown. Rename it here and on every other nldd-title.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `string` | Visual size of the title, when it should differ from its level: 'display-1' to 'display-6', from large to small (default: the display size of the level). Has no effect without a level |
| `sm-custom-size` | `string` | A size of your own at sm, any CSS length (e.g. '56px', '3.5rem', 'clamp(3rem, 8vw, 7rem)'), for a statement larger than `display-1`. A var() works when the variable holds a length; one that is not defined leaves the title without its size, the floor included. For headings use `size`; if a design does not fit the scale, raise it as an issue. Set per breakpoint on purpose: a breakpoint without one keeps the size from `size`, so a title made large for a wide screen never breaks a narrow one. Never smaller than `display-1` at the same breakpoint: a smaller value shows as `display-1`, and a fixed length that is smaller says so in development (a relative value, such as vw, em or a percentage, is not checked there; the floor still holds). Takes the weight, typeface and line height of `display-1`. An invalid value falls back to `size` |
| `md-custom-size` | `string` | The same, at md |
| `lg-custom-size` | `string` | The same, at lg |
| `text` | `string` | Title text. Content in the default slot takes its place. |
| `supporting-text` | `string` | Text below the title. Content in the supporting-text slot takes its place. |
| `overline` | `string` | Text above the title. Content in the overline slot takes its place. |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Renders text as h1–h6, and sets the default size. Absent renders a p in body text, unless the default slot brings its own heading. |

**Slots**

| Slot | Description |
| --- | --- |
| `overline` | Overline that is more than text, in a `<p>` of its own as the attribute draws it. Takes the place of the overline attribute. |
| _(default)_ | A heading (`h1`–`h6`) of your own for a title that is more than text, such as a link, or a `<p>` for a title that is no heading. Takes the place of text. |
| `supporting-text` | Supporting text that is more than text, in a `<p>` of its own as the attribute draws it. Takes the place of the supporting-text attribute. |
| `end` | One small thing at the end of the title line: a status badge, a version, or a small button, meant for a narrow place such as a pane. For a button take an nldd-icon-button (a plus, or a chevron that expands and collapses) or an nldd-button with `size="sm"` and a short text ("Bewerk", "Nieuw"), with a title that says what it is about. It keeps its width, and the title gets what is left. On a wide screen it ends up far from the title, so a button there, or one that needs more text, goes below the title, on its own or in an nldd-toolbar. More than one action always goes in an nldd-toolbar below the title: the line has no room for a row of buttons on a narrow screen, and a toolbar moves what does not fit to its overflow menu. |

**Plain HTML it styles:** `<h1>`, `<h2>`, `<h3>`, `<h4>`, `<h5>`, `<h6>`, `<p>`, `<a>`, `<strong>`, `<b>`, `<em>`, `<i>`, `<code>`, `<mark>`, `<q>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-token>`

A self-contained piece of data the user is handling: a person in an address field, an active filter value. Alone among the three it can be operated, so it is optionally dismissable or interactive through a contextual menu. For something you only read, reach for `nldd-tag` (a trait someone assigned) or `nldd-badge` (a state or a count the system keeps).

**Keywords:** chip, pill, label, label.

**Related:** `<nldd-badge>`, `<nldd-tag>`.

**Rules** (`nldd lint`)

- `filter-token-needs-dismiss` (hint): Set control="dismiss": each token is its own way back.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `token-strip-needs-wrap` (hint): Set layout="wrap" on the strip: the default stacks the tokens under each other.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Token text. Content in the default slot wins. |
| `dismiss-text` | `string` | Accessible label for the dismiss button. Unset, it names the token: `Verwijder "{text}"`, so a row of tokens does not read as a row of identical buttons. |
| `control` | `'none' \| 'dismiss' \| 'menu'` | Control type (default: 'none') |
| `menu-text` | `string` | Accessible label for the menu button. Unset, it is `Toon opties voor "{text}"`. |
| `roving` | `boolean` | Inside a roving-focus container (e.g. nldd-token-field): the host is the single tab stop, so the trailing control is not separately tabbable. |
| `disabled` | `boolean` | Disabled state. Avoid it where you can; the design guidelines say why. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Token text. Wins over `text`. |
| `menu` | An nldd-menu or nldd-popover that the token opens from its menu button (control="menu"). A menu holds actions or a choice of values; a popover holds what a menu cannot, such as a field to edit the value in. The button says which kind it opens. |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | When the dismiss button is clicked |

### `<nldd-tooltip>`

A wrapper that shows a tooltip on hover or focus of its child element. It uses `display: contents`, so it does not affect the child's layout.

**Keywords:** hint.

**Related:** `<nldd-popover>`, `<nldd-just-in-time-education>`, `<nldd-term>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `placement` | `'top'\|'bottom'\|'left'\|'right'` | Position: 'top' \| 'bottom' \| 'left' \| 'right' (default: 'bottom'; automatically 'top' on touch devices) |
| `text` | `string` | Tooltip text |
| `shortcut` | `string` | Keyboard shortcut hint shown in parentheses after the text, e.g. 'Cmd+P'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key. Joins the description of a light-DOM trigger. Hidden on touch-only devices, where it isn't invokable. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `timing` | `string` | When the tooltip appears on hover: 'instant' shows it right away, without a show delay or a fade, also on the way out. 'delay' (the default) shows it after the standard show delay (700ms). 'never' never shows it: hover and focus events are ignored, aria-describedby is suppressed, and a tooltip that is already visible disappears. The hide delay and the touch suppression stay in force under every value. Focus shows it at once, but only after a key press: focus after a click or a tap does not, nor focus that assistive software or the app moves there after one. |
| `open` | `boolean` | Forces the tooltip visible, whatever hover or focus does. Use it for programmatic feedback ("Copied", for instance). Reset it to false to restore the hover behavior. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The element the tooltip is shown for |

**CSS properties**

| Property | Description |
| --- | --- |
| `--context-tooltip-pointer-events` | Set it to `none` on the trigger when triggers sit close together, as in nldd-swatch-picker: a click on the tooltip then reaches the control underneath instead of selecting the trigger, and the pointer cannot rest on the tooltip itself. Unset, the tooltip takes the pointer as usual |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | When a user presses Escape while `open=true`. Does not bubble, so a banner or notification around the tooltip does not take it for its own. The consumer owns the open lifecycle from there (we cannot clear `open` on our own), so this event is the consumer's chance to set `open` back to `false`. WCAG 1.4.13: a persistent hover or focus overlay has to be dismissible without moving focus. |

### `<nldd-visually-hidden>`

Text a screen reader reads and the screen does not show. It stays in the accessibility tree and in the reading order, and takes no room on the page. For a name that is visually redundant: the header of a column of checkboxes, where the checkboxes say enough to anyone who can see them but a screen reader needs the column's name to say what each checkbox does, or the "(opent in een nieuw venster)" after a link whose icon already says it. Not for repairing structure that is missing. Hidden text that describes how something is laid out ("subpagina van Aanvragen") stands in for semantics the markup should carry, and only a screen reader gets the stand-in. Not for a status either: a status that matters to a screen reader matters to anyone, so show it, as text with `role="status"` or as an `nldd-notification`. And not for the name of a component that takes `accessible-label`: give it that. Nothing in it should take focus. A control inside would be reached with Tab and be nowhere on the screen.

**Keywords:** sr-only, screen reader only, verborgen tekst, schermlezer.

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The text, read by a screen reader and not shown. |

## Forms

### `<nldd-form>`

Nederlandse Digitale Dienst Form Component Plain custom element (extends HTMLElement, no Lit), required for light-DOM autofill. Renders a real `<form>` element in the LIGHT DOM around its children. Chrome's autofill engine looks for native `<input>` elements that have a `<form>` ancestor in the light DOM; with shadow-DOM inputs it can't find them, so we keep this component shadow-less. **Differs from other `nldd-*` components:** - No shadowRoot: all children live in the light DOM (inside the inner `<form>`) - No Lit: a plain HTMLElement with manual attribute mirroring - **Requires a global stylesheet import**: the vertical rhythm rules live in `dist/css/form.css` (or `global.css`), not in a component-specific shadow stylesheet. Import it as part of your app's global CSS bundle. **When a field turns red:** on submit the form marks every control the browser rejects with `invalid`, and clears it again once the value passes. Setting `invalid` yourself is fine, but do it on submit, not while someone is still typing, or a field turns red over a value that is not finished yet. **Two usage modes:** 1. **Auto-wrap** (default): write children directly. Component creates a `<form>` element and migrates children into it via MutationObserver. Simplest API. 2. **User-provided form** (framework-friendly): write your own `<form>` as direct child. Component detects it, takes over attribute mirroring, and skips the migration. Children stay where your framework puts them, so there is no DOM shuffling to conflict with React/Vue/Angular reconciliation. **Framework interop:** In auto-wrap mode every direct child is moved into the inner form through a MutationObserver. That works fine for most React/Vue use cases, because frameworks only mutate the DOM when their virtual DOM changes. For edge cases (animation libraries that track DOM position, SSR hydration mismatches, frameworks that actively check sibling positions) use **user-provided form** mode instead. For programmatic manipulation, use the `form` getter so you work with the inner `<form>` element directly (see the last example).

**Keywords:** formulier.

**Rules** (`nldd lint`)

- `accordion-item-no-form` (hint): Do not fold a form away in place. Open it in an nldd-sheet from a row.
- `button-submit-needs-form`: Put this button in the form, or give the nldd-form an `id` and point `form` at it. As it stands it submits nothing.
- `form-action-goes-in-form-actions` (hint): Put the actions in nldd-form-actions, which lines them up with the fields instead of the labels.
- `form-field-no-own-label-alignment` (hint): Set `label-alignment` on nldd-form, which passes it to every field and to the actions, so the buttons line up with the fields.
- `form-title-goes-in-form-section` (hint): Put the title in the header slot of an nldd-form-section around the fields it is about: the section puts the distances of a form around it.
- `modal-dialog-no-form` (hint): Do work that needs its context in an nldd-sheet, which keeps the page visible and has room for the fields.
- `sheet-title-bar-needs-anchor` (hint): Put an nldd-title above the form and point `collapse-anchor` at it: the bar stays quiet until the heading scrolls away.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `label-alignment` | `'top'\|'right'\|'left'` | Default `label-alignment` for descendant nldd-form-field, nldd-form-field-row and nldd-form-actions ('top' \| 'right' \| 'left'). A `label-alignment` of its own on the descendant wins. A field inside a row keeps its label on top. |
| `name` | `string` | Form name |
| `autocomplete` | `'on'\|'off'` | 'on' \| 'off' (form-level autofill toggle) |
| `target` | `string` | Submit target ('_self' \| '_blank' \| ...) |
| `method` | `'get'\|'post'\|'dialog'` | HTTP method ('get' \| 'post' \| 'dialog') |
| `action` | `string` | URL endpoint for submission |
| `enctype` | `string` | Encoding type for submission |
| `novalidate` | `boolean` | Skip native browser validation |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `form` | `HTMLFormElement \| null` | The inner `<form>` element (read-only). Use it for `form.checkValidity()`, direct DOM manipulation, or as the target for framework-managed children. |

**Plain HTML it styles:** `<form>`. `nldd lint --pure` reports plain HTML only where no component styles it.

**Events**

| Event | Description |
| --- | --- |
| `submit` | — |
| `reset` | — |

### `<nldd-form-actions>`

A layout wrapper for the action buttons at the bottom of a form (typically a submit button or a button group). Follows the same responsive layout as `nldd-form-field`: with `label-alignment="right"` or `"left"` the content gets the same indent as the fields above it, thanks to a `::before` pseudo-element that acts as the spacer column where the label would sit. Inherits `label-alignment` from a wrapping `nldd-form`. A `label-alignment` of its own wins.

**Keywords:** formulierknoppen.

**Rules** (`nldd lint`)

- `action-exit-goes-away-from-primary` (hint): Move this away from the primary action, for example to the title bar, so a misclick does not cost what was entered.
- `form-actions-needs-button-group` (hint): Put the action in an nldd-button-group, also when there is only one.
- `sheet-form-max-one-action` (hint): Keep one action under the form. The way out is `dismiss-text` on the title bar.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `label-alignment` | `'top'\|'right'\|'left'` | 'top' (default) \| 'right' \| 'left'. A value of its own wins over the one of a wrapping nldd-form. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The nldd-button-group with the actions, and under it, if the form needs one, a note about them in an nldd-text, such as how the form keeps what was filled in. Stacked from top to bottom; put an nldd-spacer between the group and the note. |

### `<nldd-form-field>`

A field around one input: its label, supporting label, optional badge, validation and help text. It finds the input among its children, hands it the label as its accessible name and gives it an id, so you write no `for` or `id` yourself. An input that is defined later, as the autoloader does, or that appears later inside a wrapper, is found when it arrives. The input is the first one it finds, leaving out what sits in an nldd-toolbar inside the field: a toolbar works on the field, such as the formatting bar above an nldd-rich-text-editor, and is never the field itself. A native `for` cannot cross a shadow boundary, so a click on the label focuses the input from script. Mark the optional fields with `optional`, not the required ones; the design guidelines say why. Put the requirements on a value in an nldd-validation-list inside the same field. What only your server knows, such as a password found in a breach, the app names in `unmet` on the input itself: see nldd-validation-list. The field hands the list its input, and the list adds its items on screen to the accessible description of that input itself. A list with a `for` of its own describes the control it names instead. The list is a direct child of the field, also when the input sits in a wrapper: a list deeper down is not the field's, and the field does not touch it. Plain help text goes in `help-text`. Help text with more in it, such as a link, goes in an nldd-text in the `help-text` slot. That nldd-text takes the look of help text, as the attribute does, so every help text looks the same: a size, color or weight of its own does nothing there. A field is about one control. A question that takes more than one, such as a radio group with an "Anders" text field, is a `group`: the field is then the group, named by its label, and describes itself rather than its first control. Short fields side by side, such as a postcode and a house number, each with a label of their own, are fields in an nldd-form-field-row. More than one question are more fields. An answer that is already known and cannot change is text in a field without a `label`, with what to say about it in `help-text`. The accessible name is the label, followed by "optioneel" when the field is `optional`. The accessible description follows the order on screen: the supporting label, then what is wrong, then the help text, from the slot or `help-text`. The supporting label and `help-text` are text in the field itself. A control that carries its own role, such as a radio group or a native input, and a field that is a `group`, can only take text as `aria-description`, which a browser reads only while no element describes it: not while an error shows, and not beside help text in the slot. Put the supporting label in that help text then.

**Keywords:** veld, label.

**Rules** (`nldd lint`)

- `form-field-group-needs-label`: A group field needs a `label`: it is the name of the group, and without one the field takes no role and its controls stand loose.
- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.
- `form-field-help-text-needs-text`: The `help-text` slot of nldd-form-field takes an nldd-text: the field gives it the look of help text, and it styles a link in it.
- `form-field-help-text-style-no-effect` (hint): nldd-form-field gives its help text the look of help text, so a `size`, `color` or `weight` of your own does nothing.
- `form-field-max-one-input`: nldd-form-field holds more than one control, and names and describes only the first. Make it a `group` when the controls answer one question, or give each question a field of its own.
- `form-field-needs-input`: nldd-form-field holds no form input, so the label cannot name anything or move focus into it.
- `form-field-no-manual-for-id` (hint): Drop `for`: nldd-form-field finds the input among its children and connects the list itself.
- `form-field-no-marker-in-label` (hint): Set `optional` on the fields that may stay empty, which shows the badge, and write no marker in the label.
- `form-field-no-name-in-parts` (hint): Ask for the full name in one field, and for the form of address separately if you need it.
- `form-field-no-optional-and-required`: Drop `required`, or `optional`: the field cannot be both.
- `form-field-no-own-label-alignment` (hint): Set `label-alignment` on nldd-form, which passes it to every field and to the actions, so the buttons line up with the fields.
- `form-field-optional-label-no-effect`: `optional-label` is gone. The text of the optional badge is the translation key `components.form-field.optional-label` now. Set it in `translations` or with `setTranslations()`.
- `form-field-validation-no-multiple-controls`: A validation list without `for` in a group field has rules that read a value: it reads the first control. Set `for` on the list to the control it is about.
- `label-no-all-caps` (hint): Write this label in sentence case: capitals weaken the word shape and make scanning harder.
- `text-field-needs-type` (hint): Set the `type` that fits, `email` or `tel`, which brings the right keyboard and validation.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `label-alignment` | `'top'\|'right'\|'left'` | 'top' (default) \| 'right' \| 'left'. A value of its own wins over the one of a wrapping nldd-form. |
| `label` | `string` | Field label text. Omit for no-label layout. Supports **bold** markdown syntax, for the word to type in a confirmation; the accessible name of the control takes the text without the markers. |
| `supporting-label` | `string` | Short supporting text below the label. Same typography as optional badge. Supports **bold** markdown syntax. Read as part of the accessible description of the input, first, before the validation and the help text. |
| `optional` | `boolean` | Shows an optional badge next to the label, and adds it to the accessible name of the input. Its text is the translation key `components.form-field.optional-label` ("Optioneel"); the name is `components.form-field.optional-accessible-label` ("{label}, optioneel"). |
| `help-text` | `string` | Help text below the input, as plain text. Supports **bold** markdown syntax. Read as part of the accessible description of the input, after the supporting label and the validation. Help text with a link, or text that every screen reader has to read, goes in the `help-text` slot, which takes its place: on a control with a role of its own and on a `group`, `help-text` is an `aria-description`, which not every screen reader reads. |
| `group` | `boolean` | One question answered with more than one control, such as a radio group with an "Anders" text field. The field is then a group named by the label, as a fieldset with a legend is, and each control names itself. Without a `label` it takes no role. A radio group or a checkbox group is a group of its own already and needs no `group`. Fields side by side that each need a visible label go in an nldd-form-field-row. |
| `translations` | `object` | Override translation keys, such as the text of the optional badge; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The slotted input (e.g. nldd-text-field) and its nldd-validation-list. |
| `help-text` | Help text with more than plain text in it, such as a link: an nldd-text with a `<p>` in it. It takes the look of help text, whatever `size`, `color` or `weight` it has. Takes the place of `help-text`. |

### `<nldd-form-field-row>`

Short fields side by side that answer one question together, such as a postcode and a house number. Each field is an nldd-form-field with its own label above its box. What is said about them stands under the whole row, so a narrow field never has to hold a long message. The validation lists and the help text are children of the row, not of the fields in it. One with `for` is about the control with that id: it describes that control alone, and a list judges as soon as that control is `invalid`. One without `for` is about the row as a whole, such as an address that does not exist: a list judges as soon as any control in the row is `invalid`. A message under the row names the field it is about, because its place no longer says so: "Vul een huisnummer in", not "Dit is verplicht". The fields in a row have no validation list or help text of their own, and their labels stand above their boxes, whatever `label-alignment` the form has. The row is for fields that fit side by side on a phone as well; it wraps them only as a last resort. A row needs no label. Under a heading that says what it is about, such as "Je woning", the labels of its fields say enough, and the row adds no layer: no role and no name. Give it a `label` when its fields say little on their own, such as Dag, Maand and Jaar under "Geboortedatum". The row is then a group named by that label, as a fieldset with a legend is, and what is said about the row as a whole describes the group. Without a label, that goes to the first field.

**Keywords:** velden naast elkaar, postcode, huisnummer, adres.

**Related:** `<nldd-form-field>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `label-alignment` | `'top'\|'right'\|'left'` | 'top' (default) \| 'right' \| 'left'. Where the label of the row stands, as on nldd-form-field: beside the fields, it is the column the labels of the form stand in. A value of its own wins over the one of a wrapping nldd-form. The fields in the row keep their labels on top. |
| `label` | `string` | Name of the row as a group, above its fields. Omit when the labels of the fields say enough, such as under a heading. |
| `supporting-label` | `string` | Short supporting text below the label of the row. Supports **bold** markdown syntax. Read as part of the accessible description of the group. |
| `optional` | `boolean` | Shows an optional badge next to the label of the row, and adds it to the name of the group. Mark an optional field in the row on that field instead. |
| `help-text` | `string` | Help text below the row, about the row as a whole, as plain text. Supports **bold** markdown syntax. Help text with a link goes in the `help-text` slot, which takes its place. |
| `translations` | `object` | Override translation keys, the ones of nldd-form-field (the text of the optional badge); unset keys fall back to Dutch |
| `for` | `string` | On help text in the row: the id of the control it is about. It describes that control alone, and stands with the validation lists. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The nldd-form-field elements, side by side, and the nldd-validation-list elements, which stand under them. |
| `help-text` | Help text with more than plain text in it, such as a link: an nldd-text with a `<p>` in it, under the row. Takes the place of `help-text`. With `for`, about that one control. |

### `<nldd-form-section>`

A part of a form: a header, and the fields under it in the rhythm of a form. The section owns the distances: between the header and the fields, between the fields, and, in an nldd-form, between one section and the next. That last distance is set by the form, on a section that is a direct child of its form element: a section in a wrapper of its own gets the distance of a field. What stands in the header is yours, such as an nldd-title, with a text under it or a button beside it, and so is the space between those. A section is no group. A question that takes more than one control is an nldd-form-field with `group`; a section holds questions, and its title is a heading, which a screen reader user can jump to. Give that nldd-title the `heading-level` that fits the page. Outside a form, use an nldd-container.

**Keywords:** formuliersectie.

**Rules** (`nldd lint`)

- `form-section-text-no-effect`: `text` and `supporting-text` on nldd-form-section are gone. Put an nldd-title in its header slot, with the `heading-level` that fits the page.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Slots**

| Slot | Description |
| --- | --- |
| `header` | What stands above the fields, such as an nldd-title with a `heading-level`. Takes an element: bare text in it counts as no header. |
| _(default)_ | The fields of this part of the form. |

### `<nldd-validation-item>`

One requirement of a value, with the rule that checks it. Give every item an id that names its field as well as its rule: an id has to be unique in the whole document, and `length` is the first thing three fields in one form will all reach for. Write the text as the requirement ("Minimaal 8 tekens"), not as the command ("Gebruik minimaal 8 tekens"): before a verdict it stands there as what the field wants, after one as what the value does not meet.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `hint` | `boolean` | Show this item before there is a verdict, whatever the list says. |
| `minlength` | `number` | Fewest characters the value may have. Not held against an empty value unless the field is required. |
| `maxlength` | `number` | Most characters the value may have. |
| `match` | `string` | Regular expression the value has to contain. Not anchored, unlike the native `pattern`: `[A-Z]` means "has a capital in it". Not held against an empty value unless the field is required. |
| `required` | `boolean` | The value may not be empty. Without it, and without `required` on the control, an empty value passes every rule in the list, as it does for the native `pattern` and `minlength`. The control is read by its `required` property or attribute; one that only says `aria-required` needs this item. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The text of the requirement. |

### `<nldd-validation-list>`

Nederlandse Digitale Dienst Validation List (Lit + TypeScript) Everything a value has to satisfy, in one list. A requirement you can state up front is an item with a rule, and it checks itself while you type. One only a server can decide is an item without a rule, and the app names it in `unmet` on the control. The list has two modes and `judging` is the switch. Before a verdict it shows its hints, which are the requirements of the field. After one it shows everything the value does not satisfy, and the hints are gone. It throws that switch itself the moment its control turns `invalid`, so when the field is judged is the consumer's decision, and the right moment is on submit. Hints are off by default. A phone number does not need its format spelled out before anyone has typed, while the rules for a password do. There are no checkmarks. The control already shows a validation icon of its own, and repeating that per line says the same thing three times. A field can be `invalid` while no item fails: the browser rejects `naam@` as an e-mail address, and a `match="@"` item passes it. The list then says what it can itself, so a field never turns red without a reason under it. It reads the control's `validity` and names what is wrong (an invalid e-mail or web address, an empty required field, too short, too long, too low, too high), and says "Dit klopt nog niet." when it cannot tell. An item of your own that fails always wins over this line. The line is an nldd-validation-item the list adds to its own children while it is needed, so the control can point at it as at every other item: a line in the list's shadow root would be out of its reach. The list describes its control itself with the items on screen, whether it sits in an nldd-form-field or stands on its own with `for`. Its part comes after the supporting label of a field and before its help text, the order they stand in on screen.

**Keywords:** error message, form validation, foutmelding, validatie.

**Rules** (`nldd lint`)

- `form-field-no-manual-for-id` (hint): Drop `for`: nldd-form-field finds the input among its children and connects the list itself.
- `validation-item-unmet-no-effect`: This item has a rule of its own and is also named in `unmet`. The rule decides, and the name is ignored: it is a snapshot of the previous check and cannot be newer than the value. Drop it from `unmet`, or take the rule off the item.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `hint` | `boolean` | Show every item before there is a verdict, as the requirements of the field. Overridable per item. |
| `judging` | `boolean` | Drop the hints, because this field has been judged. Turned on by the list itself once its control is `invalid`, and settable by hand. What turns red follows `invalid`, not this. |
| `for` | `string` | Id of the control this list is about, which it reads and describes with its items on screen, inside an nldd-form-field or outside one. Not needed for the input of the field it sits in, which the field hands over. |
| `translations` | `object` | Override translation keys (the line the list shows when the field is invalid and no item fails); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-validation-item elements. |

## Inputs

### `<nldd-checkbox>`

The element itself is the checkbox. A `<label>` names it and switches it, with `for` or around it, as with a native one. A checkbox with its label beside it is nldd-checkbox-field. <nldd-checkbox id="theme"></nldd-checkbox> <label for="theme">Thema</label>

**Keywords:** selectievakje, vinkje, toggle, toggles.

**Related:** `<nldd-radio-button>`, `<nldd-switch>`.

**Rules** (`nldd lint`)

- `checkbox-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-checkbox.
- `row-checkbox-needs-decorative` (hint): Set `decorative`: the row is the checkbox, and this one only shows its state.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control in the color of the text around it, with the mark in the surface color (`--context-background-color`). A colored surface of your own sets that variable. For a control on a colored surface, such as the content area of nldd-hero, where the accent would not stand out. Without it the control uses the accent. |
| `accessible-label` | `string` | Accessible label, set as aria-label on this element: it is the checkbox. Not needed when a `<label>` points at it. |
| `decorative` | `boolean` | Renders the box only: no role, no focus, no name/value, nothing announced. For a control that owns the state elsewhere, such as a list row that is itself the checkbox; a second checkbox in there would nest a control inside a control. |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `checked` | `boolean` | Checked state |
| `indeterminate` | `boolean` | Indeterminate state (takes precedence over checked visually) |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `string` | Value for form submission |
| `required` | `boolean` | Required state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `change` | Fired when the checkbox state changes; detail: { checked: boolean, value: string } |

### `<nldd-checkbox-field>`

A checkbox with an inline label for use in forms. Options that belong under this one are nldd-checkbox-fields of their own, each with `slot="children"`, as rows nest in nldd-list-item. They indent to line up with the label, and are a group named after this option. This checkbox then follows them: checked when all of them are, indeterminate when some are, and unchecked when none are. Checking or unchecking it does the same to every option under it that is not disabled, nor under a disabled one; those fire no `change` of their own then, so listen on this one or higher up. When a disabled option keeps it indeterminate and the rest are already checked, a click unchecks them instead. Its own `change` fires when they change its state, so a box further up follows too. In an nldd-checkbox-group, the options under it belong to the group as well. Form-associated: participates in native form submission under `name` with `value` when checked (the inner nldd-checkbox sits in the shadow root and never joins the consumer's form; the field submits on its behalf).

**Keywords:** selectievakje, vinkje, toggle, toggles.

**Related:** `<nldd-radio-button-field>`, `<nldd-switch-field>`.

**Rules** (`nldd lint`)

- `checkbox-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-checkbox.
- `checkbox-field-child-needs-slot`: nldd-checkbox-field only renders nldd-checkbox-fields with `slot="children"`, the options under it. Anything else in it does not render.
- `filter-no-options-as-fields` (hint): Make the options rows of an nldd-list, with `checkbox` on the row: the whole row is the target and there is nothing to submit.
- `label-no-all-caps` (hint): Write this label in sentence case: capitals weaken the word shape and make scanning harder.
- `login-remember-me-needs-checked` (hint): Set `checked`: staying signed in is the right default, and who does not want it turns it off.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control and its label in the color of the text around it, for a field on a colored surface such as the content area of nldd-hero. Passed to the control inside. |
| `label` | `string` | Label text for the checkbox. Supports **bold** markdown syntax, for the word that tells the options apart; the accessible name takes the text without the markers. Text only: a link or an nldd-term about the choice goes in the help text of the nldd-form-field around it. |
| `checked` | `boolean` | Checked state |
| `indeterminate` | `boolean` | Indeterminate state |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `string` | Value for form submission |
| `required` | `boolean` | Required state. In an nldd-checkbox-group, set by the group, it asks for at least one checked box in the group, not for this one. |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `children` | nldd-checkbox-field elements with the options under this one. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When checked state changes; detail: { checked: boolean, value: string } |

### `<nldd-checkbox-group>`

Groups nldd-checkbox-field elements as nldd-radio-button-group groups radio buttons: the same layout, one name for all of them, and a group that a screen reader announces with its label. Each checkbox is a stop of its own for Tab, as checkboxes are; the arrow keys belong to a radio group. Use inside nldd-form-field, which provides the group label. `required` asks for at least one checked box, not for every box: while none is checked, each field reports a missing value, and as soon as one is checked, none does. Nothing announces it per box, since no single box is required, and ARIA has no `aria-required` for a group: say it in the label or the help text, or mark the other questions optional.

**Keywords:** selectievakjes, toggle, toggles.

**Related:** `<nldd-radio-button-group>`, `<nldd-token-field>`.

**Rules** (`nldd lint`)

- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `accessible-label` | `string` | Accessible name for the group, set as aria-label on the group |
| `accessible-labeled-by` | `string` | Id of an external label element, set as aria-labelledby on the group |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Forwarded to all nldd-checkbox-field elements in the group; clearing it leaves them the name they had |
| `required` | `boolean` | At least one box in the group has to be checked. Set on every field in the group, nested ones included, whether it is on or off: in a group, the group decides. |
| `disabled` | `boolean` | Disables all fields in the group |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Slot for nldd-checkbox-field elements. Options nested in the `children` slot of a field belong to the group too; see nldd-checkbox-field. |

**Events**

| Event | Description |
| --- | --- |
| `change` | Bubbles up from the field that changed; detail: { checked: boolean, value: string } |

### `<nldd-code-editor>`

A monospace editor for code, YAML, JSON and other technical content, built on CodeMirror 6 (via NLDDCodeMirrorElement). Visually pairs with nldd-code-viewer for a matching read-only surface. Framed like the other input fields by default: border ring, fill, inner padding, radius and a focus ring. `embedded` drops all of that, for an editor inside a composition that owns its own chrome and focus treatment; the caret is then a prominent accent as the focus cue. Embedded, it has no surrounding space of its own: let a layout container own the spacing and forward clicks with `focusFromPoint()` so clicking the padding still starts editing. `focusAtEnd()` focuses it with the caret after the last character, for a field that opens with text to change in it. Optional `language` enables lazy syntax highlighting; `line-numbers` adds a gutter (click a number to move the caret to that line).

**Related:** `<nldd-code-viewer>`, `<nldd-rich-text-editor>`.

**Rules** (`nldd lint`)

- `editor-appearance-no-effect`: An editor is framed by default and `appearance="input-field"` does nothing; remove it.
- `editor-appearance-renamed`: `appearance="simple"` is now the boolean `embedded`. Replace it here and on every other editor.
- `editor-needs-name`: An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `resize` | `'none'\|'vertical'\|'auto'` | 'none' (fixed) \| 'vertical' (drag) \| 'auto' (grow, default) |
| `rows` | `number` | Minimum visible rows (the floor in every resize mode). Default: 6. |
| `placeholder` | `string` | Placeholder text shown while empty |
| `language` | `string` | Highlight grammar (yaml, json, javascript, typescript, css, html, xml, bash, markdown, rust, gherkin, toml, sql, python). Empty disables highlighting. |
| `embedded` | `boolean` | Drops the frame, fill, padding and focus ring, for an editor inside a composition that provides them |
| `accessible-label` | `string` | Accessible label forwarded to the editor. Set automatically by nldd-form-field. |
| `line-numbers` | `boolean` | Show a line-number gutter |
| `wrap` | `boolean` | Wrap long lines instead of horizontal scroll |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Field name for form submission |
| `input-id` | `string` | Sets the id on the editable element. Set automatically by nldd-form-field. |
| `value` | `string` | Editor content |
| `required` | `boolean` | Required state |
| `readonly` | `boolean` | Readonly state (focusable and selectable, not editable) |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the content changes (detail: { value }) |
| `change` | When the content is committed on blur (detail: { value }) |

**Methods**

| Method | Description |
| --- | --- |
| `focusAtEnd()` | Focuses the editor with the caret after the last character, as it is after typing the text. For a field that opens with text to change in it, such as a message being edited. |

### `<nldd-combo-box>`

A text input with autocomplete dropdown via nldd-menu. Add a slotted nldd-menu with nldd-menu-item children to provide options. Typing searches in the text, the `value` and the `aliases` of the options, whatever the case or accents: "belgie" finds "België". The best match comes first: the text itself, then what starts with it, then the rest. Groups keep their place, and with `no-filter` so does every option. With a mouse or a keyboard an option is highlighted, at first the best match, and Enter picks it. Opened with a tap, nothing is highlighted until an arrow key: you tap the option, and the current one has a check mark. After typing, a screen reader hears how many options are shown ("2 resultaten"), or the empty text when none are, also for options that a server sends in later. Only the number it lands on: it waits until the options settle. The slotted nldd-menu keeps its default focus behavior (menu container receives focus) so that typing keeps focus on the input. The picker button moves focus to the menu explicitly on activation. On sm the options open in a sheet instead of under the field, where the on-screen keyboard would cover them. A tap on the field opens it, or typing; focus alone does not. The sheet has the accessible name of the field as its title, a search field of its own and the options with a check mark on the current one, and closes on a choice. With `allow-custom` the typed text stands above the options as a choice of its own. After a tap, Enter only puts the on-screen keyboard away, to show the options, and chooses nothing. Closing it otherwise leaves the value as it was. The markup, the value and the events are the same: `input` says what is typed in the sheet, while `text` stays what the field shows. Note: Only nldd-menu-item type="button" is supported. Radio and checkbox types are not supported in this context.

**Keywords:** autocomplete, typeahead, select, keuzelijst, suggesties.

**Related:** `<nldd-dropdown>`, `<nldd-token-field>`, `<nldd-search-field>`.

**Rules** (`nldd lint`)

- `combo-box-needs-name`: nldd-combo-box needs `accessible-label` or a labeled nldd-form-field around it, or it has no accessible name.
- `combo-box-popover-not-found`: This browser has no Popover API, so the dropdown does not open.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'` | Size: 'sm' \| 'md' (default: 'md') |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. |
| `text` | `string` | The text shown in the input. May differ from `value` (e.g. value="nl" → text="Nederland"). Set this when pre-populating an existing record. If left empty and `value` matches a slotted menu item, the matching item's `text` is used automatically. |
| `placeholder` | `string` | Placeholder text for the input |
| `accessible-label` | `string` | Accessible label forwarded as aria-label to the input. Required for screen reader accessibility. |
| `no-filter` | `boolean` | Leaves the options as they are while typing, for a list your server already filtered per keystroke. Without it the field hides options that do not contain the typed text, which also hides a server match on, say, an e-mail address. |
| `max-items` | `number` | Maximum visible items before scrolling (default: 8) |
| `valid` | `boolean` | Marks the field as valid |
| `invalid` | `boolean` | Marks the field as invalid |
| `name` | `string` | Input name for form submission |
| `value` | `string` | The selected form value |
| `minlength` | `number` | Fewest characters the value may have. |
| `maxlength` | `number` | Most characters the value may have. |
| `pattern` | `string` | Regular expression the value has to match, as the native `pattern`. |
| `allow-custom` | `boolean` | Allow committing free-typed values that match no option (Enter/blur). Default false: only menu options are accepted. With or without it, typing an option's label in full picks that option on leaving the field, ignoring case, accents and the spaces around it; with two such labels, the one already chosen, or else the first one. |
| `required` | `boolean` | Required state |
| `autocomplete` | `string` | Browser autofill hint. Default 'off' to prevent the native autofill panel from competing with the menu dropdown. Set to a valid token (e.g. 'country', 'organization') when browser autofill is desired. |
| `no-spellcheck` | `boolean` | Disables browser spellchecking on the inner input |
| `readonly` | `boolean` | Read-only state: the value stays readable, selectable and in the tab order, but the menu does not open and there is nothing to clear. The input drops its combobox role and the aria that goes with it, so assistive technology is not told about a list it cannot open. Use this where the value belongs to the record rather than to the form, e.g. the product an asset is an instance of. |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | An nldd-menu element with nldd-menu-item and nldd-menu-divider children |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the input value changes; detail: { value: string } |
| `change` | When an option is selected or a custom value is committed; detail: { value: string } |

### `<nldd-date-field>`

A text field for a date, with an optional calendar in a popover. The value is always ISO (yyyy-mm-dd); on screen it shows the Dutch notation (dd-mm-yyyy). Typing is not masked: input is accepted generously (`31-12-2026`, `31/12/2026`, `31122026`, ISO too) and normalized only when the field is left. Masking per keystroke makes the caret jump, makes backspace unpredictable and confuses screen readers. After a choice in the calendar the chosen day stays lit a moment before the calendar closes, so you see what you picked. The value and `change` do not wait for it. Error messages belong to nldd-form-field, not here. This field reflects only `invalid` / `valid`, like nldd-text-field. `value` holds a valid date or nothing, so an empty field and one with text that is no date both read as ''. `validity` tells them apart: `badInput` for text that is no date, `rangeUnderflow` / `rangeOverflow` for a date outside `min` / `max`, and with `range` and `required` `valueMissing` for a period with only a start. A form does not submit then, and nldd-form marks the field invalid. Without a submit, as in a filter that applies at once, the moment is yours: `field.invalid = !field.validity.valid` on `change`, with a message of your own in the nldd-form-field.

**Keywords:** datum, time, tijd, datetime.

**Related:** `<nldd-date-picker>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'md'\|'sm'` | 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `width` | `string` | Width. By default exactly wide enough for a date plus the icons; 'full' fills the container; 'fit-content' drops the room for the validation icon and grows again as soon as the field turns valid or invalid; or pass your own CSS length. |
| `placeholder` | `string` | Placeholder text. Do not put a format here; use the supporting label of nldd-form-field for that. |
| `accessible-label` | `string` | Accessible label for the internal input. Set automatically by nldd-form-field. |
| `no-picker` | `boolean` | Hides the calendar button. It is shown by default. |
| `valid` | `boolean` | Marks the field as valid. |
| `invalid` | `boolean` | Marks the field as invalid. |
| `name` | `string` | Name for form submission. |
| `input-id` | `string` | Sets the id on the internal input. Set automatically by nldd-form-field. |
| `value` | `string` | The date as ISO (yyyy-mm-dd). With `range` an ISO 8601 interval: `yyyy-mm-dd/yyyy-mm-dd`. Empty when there is no valid date. |
| `range` | `boolean` | Pick a period: two inputs and a calendar in range mode. |
| `min` | `string` | Earliest allowed date as ISO (yyyy-mm-dd). |
| `max` | `string` | Latest allowed date as ISO (yyyy-mm-dd). |
| `required` | `boolean` | Required state. |
| `autocomplete` | `string` | Autocomplete hint, for example 'bday'. |
| `readonly` | `boolean` | Read-only state. |
| `disabled` | `boolean` | Disabled state. |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `picker` | Your own nldd-date-picker instead of the default calendar. The field keeps setting `value`, `min`, `max` and `range`; use the slot for what only a calendar knows: `week-numbers`, `first-day-of-week`, `is-date-unavailable` and its own translations. |

**Events**

| Event | Description |
| --- | --- |
| `input` | On every change. detail: { value } with the ISO date, or '' while there is no valid date. |
| `change` | When the value is committed. detail: { value } with the ISO date, or ''. |

### `<nldd-date-picker>`

A calendar for picking a date or a period. The component works on its own (inline on a page, in a filter area) and also sits in the popover of nldd-date-field. Values are always ISO (yyyy-mm-dd). With `range` the user picks a start and an end date in two steps. Arrow keys move by day and by week, Home and End to the edges of the week, PageUp and PageDown by month, and with Shift by year; Enter and Space pick. The month title is a live region, so a screen reader hears which month has focus while paging. Dates that `isDateUnavailable` rules out stay reachable by keyboard, so an arrow key never silently skips a run of them.

**Keywords:** calendar, kalender, datum, time, tijd, datetime, selected, current.

**Related:** `<nldd-date-field>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | Width: `full` (fills the container) or a CSS length (e.g. `560px`). Empty (default) is the intrinsic width of seven day cells; the cells stretch along with the width you pass. |
| `accessible-label` | `string` | Accessible name of the calendar. |
| `week-numbers` | `boolean` | Shows ISO week numbers in a column on the left. |
| `first-day-of-week` | `number` | First day of the week, 0 is Sunday. Default 1 (Monday). |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission; the picker submits on its own, so it works in a form without an nldd-date-field. A single date submits as ISO, a period as an ISO 8601 interval `start/end`, and as empty until both ends are set. |
| `value` | `string` | The chosen date as ISO (yyyy-mm-dd). Only without `range`. |
| `start` | `string` | Start of the period as ISO. Only with `range`. |
| `end` | `string` | End of the period as ISO. Only with `range`. |
| `range` | `boolean` | Pick a period instead of a single date. |
| `min` | `string` | Earliest allowed date: ISO, or `today` with an offset (`today-18y`). |
| `max` | `string` | Latest allowed date: ISO, or `today` with an offset (`today+1y`). |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `isDateUnavailable` | `(iso: string) => boolean` | Marks individual dates as not selectable, for example weekends or public holidays. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When a date or a complete period has been chosen. detail: { value } or { start, end }. |
| `input` | Also on the intermediate step of a period, when only the start date is set. |

### `<nldd-dropdown>`

A visual wrapper around a native `<select>` element. The consumer provides a native `<select>` as a slotted child. This way the browser retains full control over form submission, accessibility and keyboard navigation, including `<optgroup>`, `data-*` attributes and dynamic changes to options. With a mouse or trackpad the open list looks like nldd-menu, in the colors of the theme. Touch keeps the picker of the device, and so does a browser that does not let a page style the list. The look comes from the global stylesheet, `dist/css/dropdown.css` or `global.css`, which includes it. A dropdown hides its options, so it is the last resort for a choice from a fixed set. Show a handful of options with nldd-segmented-control, nldd-toggle-button-group or nldd-radio-button-group, and let the user type in nldd-combo-box when there are many, a list of countries included. The design guidelines explain the order.

**Keywords:** select, picker, keuzelijst.

**Related:** `<nldd-combo-box>`, `<nldd-radio-button-group>`, `<nldd-segmented-control>`.

**Rules** (`nldd lint`)

- `dropdown-max-fifteen-options` (hint): With many options typing is faster than scrolling: use nldd-combo-box.
- `dropdown-needs-six-options` (hint): With a handful of options, show them all with nldd-segmented-control, nldd-toggle-button-group or nldd-radio-button-group.
- `dropdown-select-needs-name`: The slotted `<select>` has no accessible name. Add an `aria-label` or `aria-labelledby` attribute to the `<select>` element.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'xs'\|'sm'\|'md'` | Size: 'xs' \| 'sm' \| 'md' (default: 'md') |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. Where nothing gives it a width to fill, as in an nldd-form-field-row, it is as wide as its longest option. |
| `accessible-label` | `string` | Accessible name, forwarded as aria-label to the slotted select |
| `valid` | `boolean` | Marks the field as valid |
| `invalid` | `boolean` | Marks the field as invalid |
| `required` | `boolean` | Required state, handed to the slotted <select>. A `required` on the <select> itself is left alone. |
| `disabled` | `boolean` | Disabled state; also forwarded to the slotted select |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `value` | `string` | The value of the slotted select. Setting it before the select or its option is there applies it once that option arrives, unless someone picks an option first. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | A native `<select>` element with `<option>` and/or `<optgroup>` children |

**Plain HTML it styles:** `<select>`, `<option>`, `<optgroup>`. `nldd lint --pure` reports plain HTML only where no component styles it.

**Events**

| Event | Description |
| --- | --- |
| `change` | The native change of the slotted select, left to bubble, so a listener on the select, on the dropdown or higher up all hear it. Read the choice from `value`. |

### `<nldd-file-field>`

A file picker that reads as one control. Empty, the whole tinted surface is one button with one sentence centered in it, "Bestand kiezen of sleep het hierheen", its first part accented, so a press anywhere on it opens the file dialog. Once a file is chosen, the surface shows it with the icon of its format, its name, a button to choose another and a dismiss button to clear it again. A long name is cut in the middle, so its start and its end stay in view ("Screenshot 20…at 13.12.21.png"); it then shows whole in a tooltip, and a screen reader reads it whole either way. It wraps a hidden native `<input type="file">`, which is what makes the picker open at all: a file dialog only opens from a user gesture on a real input. Files can be dropped on the whole field. A drop goes through the same input, so it fires the same `change` with the same detail and submits the same way as a pick. `accept` and `multiple` hold for a drop too, which the native input does not do: a drop that does not fit is refused as a whole, the previous choice stays, and the field says why for a few seconds: "Sleep één bestand", or what `accept` takes, named from it ("Alleen PDF"; "Bestandstype past niet" where a type in it has no name). The message stays for a few seconds and then gives way to the field again. While it shows, the message is a button of its own over the whole field, "Alleen PDF, sluit melding, Bijlage" to a screen reader: a press on it, or Enter, Space or Escape, dismisses it and puts focus on the button of the field again. A field that had focus when the message came gives it to the message, so focus does not fall back to the page. With `multiple`, a dropped folder is read down to the files in it, its subfolders included, and mixed with loose files in one drop if need be. The field then names the folder ("site (124 bestanden)", also "site (1 bestand)" for one), `paths` says where each file sat ("site/css/main.css"), and a form submits each file with its path as its name, as a native folder input does, so two files with one name in different folders stay apart. `accept` holds for every file in it. Without `multiple` a folder is refused ("Sleep bestand, geen map"): one file cannot be a folder. Only a drop tells a folder apart, not the drag. A folder that takes longer than a second to read shows the field empty with an `nldd-activity-indicator` ("Laden" in an area, the circle alone otherwise), as what was chosen gives way to it. An empty or unreadable folder is refused as any other drop, and the previous choice comes back after the message. `directory` offers a folder in the file dialog too. A dialog picks files or a folder, never both, so with it the field says "Bestanden of map kiezen" and a click opens a menu with both where it lands, as a context menu does; the keyboard opens it under the button. An area has room for both, so there it shows "Bestanden kiezen" and "Map kiezen" as two buttons with the drop hint under them, and the surface around them only takes a drop. "Wijzigen" opens the menu under itself. A folder is many files, so `directory` takes several without `multiple`. Safari on iOS picks a folder as well; a browser that cannot opens a dialog for files instead. While files are dragged over the page, every field marks itself as a place to put them, and the field under the pointer says it will take them (a field with a file: that they replace it), or turns critical and refuses already when the number or the type rules them out. A file dropped next to a field no longer makes the browser open it and leave the page; a drop that another drop zone or an editable field takes is left alone. On a device without hover there is no dragging, so the field there drops the hint. A control reserves the height of every text it can show itself, so it is as tall empty as with a file. The name takes the lines that leaves it, and is cut in the middle only once those are full. A narrow field makes more room: below 320px "Wijzigen" and "Wis selectie" go in one menu behind "Toon opties" and a folder is counted as "site (3)", below 240px it leaves out the icon of the format. A refused drop says why in place of the name and the buttons, and an area shows its upload icon in red with it, as it did while the drop was refused. The surface deliberately does not look like an input field. A border with field semantics promises you can type into it; here you can only press it or drop a file on it, so it has the border of a tinted surface instead of `--semantics-input-fields-*`. Several files are summarized, not listed: "3 bestanden" with a single cross that clears all of them. Every pick replaces the whole FileList, and rebuilding it to add or drop one file means going through DataTransfer, which does not deduplicate (even the same File object twice yields two entries), and a File has no id, so deduplicating would come down to guessing from name, size and last-modified. A list with a cross per file would promise an edit the platform does not support. A page that does want to show the files renders its own list from the `File[]` in the change event. `variant="area"` lays the same field out as a tall surface, for a page where handing in files is the main task. Empty, it shows an upload icon, the sentence and the types it takes ("Toegestaan: PDF of JPG"), named from `accept`; with a file, the icon of its format (a folder for a folder, a stack for several files), its name and the buttons "Wijzigen" and "Wis selectie" stacked in the middle. Both states have the same height, so the page does not move when a file is chosen: 160px, 120px at `size="sm"`, and a step more with `directory`, whose buttons take a row of their own. Where those buttons no longer fit side by side, below 360px or 300px at `size="sm"`, it is one step taller again.

**Keywords:** upload, file input, dropzone, bestand, uploaden.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `string` | 'control' (default): a row the height of a field. 'area': a tall surface with the upload icon and the accepted types when empty, and the file icon, name and buttons stacked once chosen; both states keep the same height |
| `size` | `'md'\|'sm'` | Field size: 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `width` | `string` | Optional fixed width (a CSS length, e.g. "360px"), for a field that matters less than what is around it, such as the attachments of a message. Never wider than its container. Default: stretches to fill the container. |
| `accessible-label` | `string` | Accessible label forwarded to the inner input. Set automatically by nldd-form-field. |
| `valid` | `boolean` | Marks the field as valid; shows a check icon on the right, like nldd-dropdown |
| `invalid` | `boolean` | Marks the field as invalid; shows an alert icon on the right, like nldd-dropdown |
| `name` | `string` | Name for form submission |
| `input-id` | `string` | Sets the id on the native input. Set automatically by nldd-form-field. |
| `accept` | `string` | Comma-separated list of accepted file types, forwarded to the input (e.g. ".pdf,image/*") |
| `multiple` | `boolean` | Allows choosing more than one file, and dropping a folder |
| `directory` | `boolean` | Offers a folder beside files, since one dialog picks either: choosing and changing open a menu with both, and an area shows a button for each. Takes several files, as `multiple` does |
| `required` | `boolean` | Marks the field required (invalid while no file is chosen) |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `files` | `File[]` | The chosen files. Read-only: browsers forbid setting a file input's value, so there is no `value` attribute and no way to preselect a file. |
| `paths` | `string[]` | Where each of `files` sat, in the same order: its name, or for a file from a dropped folder the path from that folder down. Read-only. |

**Events**

| Event | Description |
| --- | --- |
| `input` | Right before `change`, with the same detail |
| `change` | When the chosen files change, including a clear; detail: { files: File[], paths: string[] } |

### `<nldd-multi-line-text-field>`

**Keywords:** textarea, tekstvak.

**Related:** `<nldd-text-field>`, `<nldd-rich-text-editor>`.

**Rules** (`nldd lint`)

- `multi-line-text-field-button-size-no-effect`: The button in the `button` slot has a size of its own, but the field sets it: `sm` in a field of `md`, `xs` in one of `sm`. Leave the size off the button.
- `multi-line-text-field-needs-name`: nldd-multi-line-text-field needs `accessible-label`, `input-id` or a labeled nldd-form-field around it, or it has no accessible name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'md'\|'sm'` | 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `resize` | `'none'\|'vertical'\|'auto'` | 'none' \| 'vertical' \| 'auto' (default). 'auto' grows with content (native field-sizing), no manual handle. |
| `rows` | `number` | Initial visible rows (minimum height). Default: 3. |
| `max-rows` | `number` | Most visible rows: past them the text scrolls inside the field, and fades at the edge where more text waits. For a field that must not grow with its text, such as a comment under a list. Below `rows` it wins: the field then also starts at `max-rows`. Default: 0, no limit (the field grows and the page scrolls). |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. |
| `placeholder` | `string` | Placeholder text |
| `accessible-label` | `string` | Accessible label forwarded to the inner textarea. Set automatically by nldd-form-field. |
| `counter` | `boolean` | Shows how many characters are left under the text, with `maxlength`. The field then lets you type past the limit: the count turns into how many are too many, and the field is invalid with `tooLong` until the text is short enough. Without `counter`, `maxlength` stops typing at the limit, as on a native textarea. |
| `valid` | `boolean` | Marks the field as valid |
| `invalid` | `boolean` | Marks the field as invalid |
| `name` | `string` | Textarea name for form submission |
| `input-id` | `string` | Sets the id on the native textarea. Set automatically by nldd-form-field. |
| `value` | `string` | The textarea value |
| `keyboard` | `'none'\|'text'\|'decimal'\|'numeric'\|'tel'\|'search'\|'email'\|'url'` | Which virtual keyboard a phone or tablet raises, forwarded as `inputmode`: 'none' \| 'text' \| 'decimal' \| 'numeric' \| 'tel' \| 'search' \| 'email' \| 'url'. It changes nothing about what the field accepts, and nothing at all on a desktop. |
| `enter-key` | `'enter'\|'done'\|'go'\|'next'\|'previous'\|'search'\|'send'` | What the Enter key of the virtual keyboard says, forwarded as `enterkeyhint`: 'enter' \| 'done' \| 'go' \| 'next' \| 'previous' \| 'search' \| 'send'. In a field where Enter starts a new line, leave it alone. |
| `minlength` | `number` | Fewest characters the value may have. |
| `maxlength` | `number` | Most characters the value may have. Typing stops there, unless `counter` is set. |
| `required` | `boolean` | Required state |
| `autocomplete` | `string` | Autocomplete hint |
| `no-spellcheck` | `boolean` | Disables browser spellchecking on the inner textarea |
| `readonly` | `boolean` | Readonly state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `button` | One `nldd-button`, `nldd-icon-button` or `nldd-toggle-button` in a row under the text, inside the border: the one action of a form that is only this field (post a reply, add a note), or an aid for filling in the field, such as an `nldd-toggle-button` that starts and stops dictation. The field passes on its corner, so the button's corners follow the field's. The field sets its `size`, `sm` in a field of `md` and `xs` in one of `sm`; a `size` of your own is overwritten. A disabled field disables the button too. Give it `type="submit"` in a form, and its own `text`. A form with more fields keeps its buttons in `nldd-form-actions`. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When value changes |
| `change` | When value is committed (blur) |

**Methods**

| Method | Description |
| --- | --- |
| `focusAtEnd()` | Focuses the field with the caret after the last character, as it is after typing the text. For a field that opens with text to change in it, such as a message being edited. Takes the options of `focus()`, such as `preventScroll`. |

### `<nldd-number-field>`

A numeric input field with decrement and increment buttons.

**Keywords:** getal.

**Related:** `<nldd-slider>`, `<nldd-stepper>`.

**Rules** (`nldd lint`)

- `number-field-hide-spin-buttons-renamed`: `hide-spin-buttons` is now `spin-buttons="none"`, and the attribute does nothing. Replace it here and on every other nldd-number-field.
- `number-field-needs-name`: nldd-number-field needs `accessible-label` or a labeled nldd-form-field around it, or a screen reader cannot announce its purpose.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `spin-buttons` | `'end'\|'split'\|'none'` | Where the decrement and increment buttons go: 'end' (the default) puts them side by side at the end, so the value lines up at the start with the other fields in a form; 'split' puts decrement at the start and increment at the end, with the value centered between them, for a short counter such as a quantity; 'none' leaves them out. |
| `size` | `'sm'\|'md'` | Size: 'sm' \| 'md' (default: 'md') |
| `width` | `string` | Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px'). Without it the value gets room for the longest number from `min` to `max`, with the decimals of `step`, and at least 56px (80px with `spin-buttons="none"`), the same in every browser |
| `accessible-label` | `string` | Accessible label (aria-label) forwarded to the native input |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `number` | Current value. Leave it out for an empty field, which submits an empty string and takes `min` and `max` as no reason to be invalid: only `required` asks for a value, as with a native number input. As a property, `null` is empty. In an empty field + and - are both enabled, and start at 0, or at the nearer end of the range when 0 lies outside it (`min="1"` starts at 1). |
| `min` | `number` | Minimum value (default: -Infinity) |
| `max` | `number` | Maximum value (default: Infinity) |
| `step` | `number` | Step size (default: 1) |
| `required` | `boolean` | A value has to be filled in. An empty field is then invalid. |
| `readonly` | `boolean` | Readonly state: the value shows and submits but cannot be changed. The +/- buttons are hidden, and the field keeps its width |
| `disabled` | `boolean` | Disabled state. The +/- buttons are hidden, and the field keeps its width |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the value changes (typing, +/- button, or on-commit correction); not for typing that reads as the same number, such as `1.0` after `1`. detail: { value: number \| null }, null when the field is empty |
| `change` | When the value is committed (blur/Enter or +/- button), clamped to [min, max]; an emptied field, or text that is no number (such as `-` or `1e`), commits as empty: null. From empty, + and - start at 0, or at the nearer end of the range when 0 lies outside it. When the committed value differs from the typed value, a matching input event is fired immediately before this one. detail: { value: number \| null } |

### `<nldd-one-time-code-field>`

A field for a code someone receives once and types over: by text message, by email, from an authenticator app or on a letter. It shows a box per character, but it is one native input underneath, so pasting the whole code, the code a phone offers from a text message (`autocomplete="one-time-code"`), a screen reader and voice control all work as on any other field. The characters are monospace, so 0 and O, or 1, l and I, read apart. Typing fills the boxes from the left. The arrow keys, Home, End and a click move the caret from box to box, empty ones too; End goes to the box after the last character. In a filled box it stands after the character: Backspace empties that box, without moving the rest up, so you type the right one straight in. A pasted code drops whatever is not part of one, so "123 456" or "123-456" becomes "123456", and a whole code replaces what was there. From a pasted sentence, such as a text message, the field takes the last word that is as long as the code, so "Your code is 123456" fills in "123456". Once every box is full the field fires `complete`, and again after a correction that leaves it full. Submitting then is up to your app: send the form, or wait for a button, but never both, or a correction submits twice. Not for a PIN or a password, which must not be readable on screen: use `nldd-password-field`. Put the field in an `nldd-form-field`, whose label says where the code comes from ("Code uit de sms").

**Keywords:** otp, otc, pin, verification code, eenmalige code, verificatiecode.

**Related:** `<nldd-password-field>`.

**Rules** (`nldd lint`)

- `one-time-code-field-format-invalid`: `format` needs a `#` for each box, such as `###-###`; without one the field ignores it.
- `one-time-code-field-length-no-effect`: `format` sets the length, so `length` does nothing here. Remove `length`.
- `one-time-code-field-uppercase-no-effect`: `uppercase` only does something with `type="alphanumeric"`; a numeric code has no letters. Remove it, or set the type.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `length` | `number` | How many characters the code has (default: 6). |
| `format` | `string` | The shape of a code that is printed in groups, such as '###-###' or '#### ####': each `#` is a box, anything else a separator you see but a screen reader does not hear. The number of `#` is then the length, so `format` wins over `length`. The value never holds a separator: '123-234' is submitted as '123234'. Leave it out for a code without groups, as most codes from a text message are. |
| `size` | `'sm'\|'md'\|'lg'` | 'sm' \| 'md' (default) \| 'lg'. 'lg' has boxes 56px tall with larger characters, for a page where the code is the only thing to do, such as signing in. Where the boxes do not fit the width, the field steps down a size, to md and then sm: a code never wraps onto a second line. Where not even sm fits, the field shows the code in a text field of its own size. |
| `centered` | `boolean` | Puts the boxes in the middle of the row, as on a sign-in page where the code is the only field. The field keeps the full width of the row, so it still sees when the boxes no longer fit and steps down a size; centering it from outside, with the alignment of its parent, would shrink it to its boxes and take that away. |
| `accessible-label` | `string` | Accessible label forwarded to the inner input. Set automatically by nldd-form-field. |
| `uppercase` | `boolean` | Turns letters into capitals as they are typed or pasted, in the boxes and in the value. Only with `type="alphanumeric"`, and only for a code where case does not matter, as with most activation codes. Leave it off for a code that tells "a" from "A", such as some recovery codes: a value turned into capitals would no longer match. |
| `invalid` | `boolean` | Marks the field as invalid |
| `name` | `string` | Input name for form submission |
| `input-id` | `string` | Sets the id on the native input. Set automatically by nldd-form-field. |
| `value` | `string` | The code |
| `type` | `'numeric'\|'alphanumeric'` | What the code holds: 'numeric' (default, digits only, raises the number keyboard) \| 'alphanumeric' (letters and digits) |
| `required` | `boolean` | Required state. A code that is not complete counts as invalid too. |
| `readonly` | `boolean` | Readonly state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the code changes; detail: { value: string } |
| `change` | When the code is committed; detail: { value: string } |
| `complete` | When every box is filled; detail: { value: string } |

### `<nldd-password-field>`

A password input field with visibility toggle and validation states.

**Keywords:** wachtwoord.

**Related:** `<nldd-one-time-code-field>`, `<nldd-text-field>`.

**Rules** (`nldd lint`)

- `password-field-hide-button-accessible-label-no-effect`: `hide-button-accessible-label` is gone. The accessible name of the button that hides the password is the translation key `components.password-field.hide-accessible-label` now. Set it in `translations` or with `setTranslations()`.
- `password-field-hide-button-text-no-effect`: `hide-button-text` is gone. The text of the button that hides the password is the translation key `components.password-field.hide-action` now. Set it in `translations` or with `setTranslations()`.
- `password-field-show-button-accessible-label-no-effect`: `show-button-accessible-label` is gone. The accessible name of the button that shows the password is the translation key `components.password-field.show-accessible-label` now. Set it in `translations` or with `setTranslations()`.
- `password-field-show-button-text-no-effect`: `show-button-text` is gone. The text of the button that shows the password is the translation key `components.password-field.show-action` now. Set it in `translations` or with `setTranslations()`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'md'\|'sm'` | 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. |
| `placeholder` | `string` | Placeholder text |
| `accessible-label` | `string` | Accessible label forwarded to the inner input. Set automatically by nldd-form-field. |
| `valid` | `boolean` | Marks the field as valid |
| `invalid` | `boolean` | Marks the field as invalid |
| `masked` | `boolean` | Whether the password is masked (default: true) |
| `name` | `string` | Input name for form submission |
| `input-id` | `string` | Sets the id on the native input. Set automatically by nldd-form-field. |
| `value` | `string` | The input value |
| `minlength` | `number` | Fewest characters the value may have. |
| `maxlength` | `number` | Most characters the value may have. |
| `pattern` | `string` | Regular expression the value has to match, as the native `pattern`. |
| `required` | `boolean` | Required state |
| `autocomplete` | `string` | Autocomplete hint |
| `readonly` | `boolean` | Readonly state |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the input value changes ({ detail: { value } }) |
| `change` | When the input value is committed ({ detail: { value } }) |

### `<nldd-radio-button>`

WAI-ARIA: put the buttons of one group in a container with role="radiogroup" and a name of its own. A screen reader counts the options from that container, so a bare <fieldset> (which is a group, not a radiogroup) leaves them uncounted. nldd-radio-button-group does this for you. Radio buttons with the same name, in the same form and the same tree, form one group the way native radios do: checking one unchecks the others, the arrow keys move between them, Tab stops at the group once, and a screen reader hears each one's place in it. The element itself is the radio, because an input per shadow root would leave every button a group of one. The shape is all this component draws. A radio with a label beside it is nldd-radio-button-field. <fieldset role="radiogroup" aria-labelledby="options-label"> <legend id="options-label">Kies een optie</legend> <nldd-radio-button name="options" value="1" accessible-label="Optie 1"></nldd-radio-button> <nldd-radio-button name="options" value="2" accessible-label="Optie 2"></nldd-radio-button> </fieldset>

**Keywords:** keuzerondje, toggle, toggles.

**Related:** `<nldd-checkbox>`, `<nldd-switch>`.

**Rules** (`nldd lint`)

- `radio-button-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-radio-button.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control in the color of the text around it, with the mark in the surface color (`--context-background-color`). A colored surface of your own sets that variable. For a control on a colored surface, such as the content area of nldd-hero, where the accent would not stand out. Without it the control uses the accent. |
| `accessible-label` | `string` | Accessible label, set as aria-label on this element: it is the radio. |
| `decorative` | `boolean` | Renders the shape only: no role, no focus, no name/value, nothing announced. For a control that owns the state elsewhere, such as a list row or an nldd-radio-button-field that is itself the radio; putting a second radio in there would nest a control inside a control. |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `checked` | `boolean` | Checked state |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Radio group name for form submission; ties the buttons of one group together |
| `value` | `string` | Value submitted with the form when this radio button is checked |
| `required` | `boolean` | Required state. What it asks is whether anything in the group is checked, as a native radio does. |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When checked state changes; detail: { checked: boolean, value: string, name: string } |

### `<nldd-radio-button-field>`

A radio button with an inline label. Use inside nldd-radio-button-group, which sets the name and labels the group. Fields that stand on their own group by name, the way native radios do: checking one unchecks the others, the arrow keys move between them and Tab stops at the group once. Put them in a container with role="radiogroup", or a screen reader has nothing to count them from. The field is the radio: it carries the role, the state, the label it is announced by and the focus, and the nldd-radio-button inside only draws the shape. A radio of its own in there would be a second control inside a control, and a group of one to count. Form-associated: the checked field submits its `value` under `name`. Unchecking siblings is the group's job, so exactly one value per group reaches the form.

**Keywords:** keuzerondje, toggle, toggles.

**Related:** `<nldd-checkbox-field>`, `<nldd-switch-field>`.

**Rules** (`nldd lint`)

- `label-no-all-caps` (hint): Write this label in sentence case: capitals weaken the word shape and make scanning harder.
- `radio-button-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-radio-button.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control and its label in the color of the text around it, for a field on a colored surface such as the content area of nldd-hero. Passed to the control inside. |
| `label` | `string` | Label text for the radio button. Supports **bold** markdown syntax, for the word that tells the options apart; the accessible name takes the text without the markers. Text only: a link or an nldd-term about the choice goes in the help text of the nldd-form-field around it. |
| `checked` | `boolean` | Checked state |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Radio group name for form submission; ties the fields of one group together. Set automatically by nldd-radio-button-group. |
| `value` | `string` | Value for form submission |
| `required` | `boolean` | Required state. What it asks is whether anything in the group is checked, as a native radio does. Set automatically by nldd-radio-button-group. |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When checked state changes; detail: { checked: boolean, value: string } |

### `<nldd-radio-button-group>`

Groups nldd-radio-button-field elements, handles keyboard navigation, and forwards name and disabled state to all child fields. Use inside nldd-form-field which provides the group label.

**Keywords:** keuzerondjes, toggle, toggles.

**Related:** `<nldd-checkbox-group>`, `<nldd-dropdown>`, `<nldd-segmented-control>`, `<nldd-swatch-picker>`.

**Rules** (`nldd lint`)

- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.
- `radio-button-group-needs-name`: nldd-radio-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `accessible-label` | `string` | Accessible name for the group, set as aria-label on the group |
| `accessible-labeled-by` | `string` | Id of an external label element, set as aria-labelledby on the group |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Forwarded to all slotted nldd-radio-button-field elements |
| `required` | `boolean` | Marks the group as required |
| `disabled` | `boolean` | Disables all slotted fields |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Slot for nldd-radio-button-field elements |

**Events**

| Event | Description |
| --- | --- |
| `change` | Bubbles up from the checked field; detail: { checked: boolean, value: string } |

### `<nldd-rich-text-editor>`

A hybrid markdown editor built on CodeMirror 6 (via NLDDCodeMirrorElement): the document stays plain markdown text, but formatting is shown inline (bold is bold, headings are larger, links are colored) while the syntax markers stay visible, only dimmed (the iA Writer / Kirby approach). No WYSIWYG tree, so the data stays portable. Framed like the other input fields by default. `embedded` drops the frame, fill, padding and focus ring, for an editor inside a composition (e.g. a message field) that owns its chrome and focus; the caret is then a prominent accent. A toolbar is markup: put an nldd-toolbar in the `toolbar` slot, or anywhere on the page inside an element with `rich-text-editor-for` set to the editor's id, and give each control a `rich-text-editor-command`. The editor runs the command, gives focus back to the text and keeps the control's state: `selected` on a toggle, a menu item or a segmented-control item, the list type on a segmented control, and `disabled` where the command cannot run. Controls without the attribute, such as a send button, are left alone. There is no built-in toolbar: which controls, in what order, is the app's. A consumer can also drive formatting itself via the command methods (toggleBold/toggleItalic/toggleInlineCode/toggleStrikethrough/ toggleTextHighlight/ toggleHeading/toggleBulletList/toggleTaskList/toggleQuote/toggleLink/runCommand to toggle, and setHeading/setList for picker-style "set" semantics), reads the active formats with getState(), listens to the state-change event to render toggle states, forwards padding clicks with focusFromPoint() and puts the caret after the last character with focusAtEnd(). Cmd/Ctrl+B/I/E/K are bound out of the box. Enter in a list or a quote puts the next marker down, and Enter on an empty item ends the list, or steps one level out of a nested one. A marker typed where the editor already put one does not stack: `- ` on a fresh `- `, or right after the bullet of an item with text, stays one bullet, `2. ` on `2. ` stays `2. `, `> ` on `> ` one quote. `1. ` on a later number starts a numbered list under the item above, and a marker of the other kind takes the place of the editor's: `1. ` on `- ` makes a numbered list at that level. Spaces typed before a marker nest it one level under the item above, at the indent markdown needs (2 spaces under `- `, 3 under `1. `); Cmd/Ctrl+] does the same, and so does a space typed before the marker of an item that is there already, the way to nest on a phone: each space one level deeper, next to a nested item above first and then under it. Backspace right after a marker is the way back: a nested item steps one level out, an item on the first level leaves the list. Cmd/Ctrl+Z brings back what was typed. Pasted text and a value the app sets stay as they are. With the marks hidden (the default) a task item (`- [ ]`, `- [x]`) reads as a box in the place of its bullet, and like every other mark shows its markdown on the line the caret is on. A click on the box checks or unchecks it without moving the caret. Cmd/Ctrl+Shift+Enter does the same for the tasks on the lines of the selection, in both syntax modes. The box is no tab stop: Tab leaves the editor. A screen reader reads "Taak, open" or "Taak, afgerond" in its place. A code block that names its language after the backticks is highlighted in it, as in nldd-code-viewer; the grammar loads with the first such block. Its opening line is the head of the block, with a "Kopieer" button at the right edge that copies the code without its fences and says "Gekopieerd" or "Kopiëren mislukt", as the code viewer does: the outcome stays while the pointer or the focus is on the button, and goes when you leave it, press Escape or go on in the editor. In an editable editor the button is no tab stop (select and copy is the keyboard route); read-only or disabled it can be focused. Where the browser does not allow copying (without https, or in an iframe of another site without `allow="clipboard-write"`) there is no button. Commands keep focus on the editor. An inline toggle wraps the selected text (whitespace at its edges stays outside the markers), unwraps a run the caret is in, and with the caret at the very end of a run steps out of it. Bold that a typed space has broken (`**woord **`) keeps its styling while the caret is inside; the space moves outside the markers when the caret leaves. insertAtCursor(text) puts text at the caret and replaceRange(from, to, text) writes at the same clean offsets getSelection() reads. applyChanges(changes) takes text from outside, such as what a collaborator types, without moving the caret or entering the user's undo history. An @-mention typeahead (mentionSource) collapses to an atomic token, further typeahead lists on their own trigger (typeaheads) write what you tell them to, and a W3C-style annotation overlay (annotations) marks ranges with a light tint and a count badge without touching the underlying text. To show the value, render the markdown into nldd-rich-text, which uses the same type, bold and code as the editor. A mention is stored as `[@Name](user:id)`: turn it into `<a href="…" data-mention>Name</a>` (or a `span` when there is no page for the person), without the `@`. A link reads as the same token there; a span keeps the color and the icon without the tint. `==text==` marks text, as a highlighter does: for what someone still has to fill in or look at, not for a remark (that is an annotation). It is no CommonMark or GFM, so the renderer needs it too: markdown-it-mark in markdown-it, the `mark` extension in Python-Markdown's pymdown-extensions. It renders to `<mark>`, which nldd-rich-text shows in the same color. The `==` opens and closes as `_` does, so never inside a word: `a==b` stays text. A field whose renderer does not read it sets `no-text-highlight`. A variable is data the app already has, named in the text as `{{key}}`, as in a mail merge: `Je begint op {{startdatum}}.` The editor shows the value from `variables` in its place, and the stored text keeps the key, so it stays right when the value changes. A variable is one fixed piece, as a mention is: the caret steps over it, the first Backspace or Delete next to it selects it and the second removes it, and to change it you put another in its place. The app fills in the values when it renders the text, with Mustache for example. Not with a template engine that runs code, such as Jinja: the text is the user's. A variable goes in like any other text: from a typeahead whose `insert` writes `{{key}}`, with insertAtCursor(), or typed whole, when its closing braces make it one. A link destination typed without a scheme gets one when the caret leaves it: `[tekst](google.com)` becomes `[tekst](https://google.com)`, an email address gets `mailto:`. A link pasted or dropped whole gets it at once. Whatever ends its first part in a dot and letters, as a host does, gets `https://`, also `handleiding.md`, which may be a file or a site (`.md` is a top-level domain): a relative path to a file starts with `/`, `./`, `#` or `?`. Any other path (`contact`, `docs/handleiding`, `v1.2`) stays relative, `http:` or `file:` is written out, and a merge field (`{{url}}`) and a value the app sets stay as they are. The open-link badge reads every destination that way, so a renderer should too: an older value can still hold `google.com`, which a browser reads as a path under the page. A line indented four spaces stays text, unlike CommonMark, where it starts a code block: in a field for prose that is pasted or indented text, and code takes a fence. That holds whatever the line starts with, so ` - punt` is no list and ` # kop` no heading; in a list the four spaces count from the text of the item. Turn indented code off in the renderer too, so the page shows what the editor showed: `md.disable('code')` in markdown-it and markdown-it-py, for example. Text pasted at the start of a line becomes the markdown it looks like: the indent all its lines share goes, a bullet from Word or Outlook (`•` and a tab) becomes `- `, and a pasted list nests the way typing does (with indent of its own one level under the item above, without it at the level of the empty item it lands on). A list of several lines pasted at the end of a line with text starts on the next line. Cmd/Ctrl+Z brings back the text as pasted, and Cmd/Ctrl+Shift+V pastes it as it is. Nothing changes in a code block. Formatted text, from a page, a mail or a document, keeps its formatting: the editor writes it as Markdown, with its code, bold, italic, links, lists, quotes, headings and tables. That includes a list from Word or Outlook, the bold and italic Google Docs writes in its styles, and the boxes of a task list; a heading, quote, table or list pasted among text gets lines of its own, so the text around it stays out of it, and one cell of a spreadsheet comes in as its text. Bold in a heading or a header cell goes. Code from a code editor comes in as it is, also with bold or italic in its colors, and so does text whose formatting says nothing more. So does all text in code, and with Cmd/Ctrl+Shift+V. A code block keeps its lines, also from a site that writes each line as an element of its own, without a label or copy button next to the code. Line breaks in text that keeps them, as a message in a chat, stay lines, and a code block in a pasted list item keeps its indent. Nothing in what is pasted runs or loads: a link that would run comes in as its text. An image that is only in the clipboard comes in as its alt text, or in nldd-message-composer with `attachable` as a file it attaches.

**Keywords:** wysiwyg, rich text editor, markdown, teksteditor, message composer, chat, bericht.

**Related:** `<nldd-multi-line-text-field>`, `<nldd-code-editor>`, `<nldd-rich-text>`, `<nldd-message-composer>`.

**Rules** (`nldd lint`)

- `editor-appearance-no-effect`: An editor is framed by default and `appearance="input-field"` does nothing; remove it.
- `editor-appearance-renamed`: `appearance="simple"` is now the boolean `embedded`. Replace it here and on every other editor.
- `editor-needs-name`: An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).
- `rich-text-editor-command-needs-editor`: A control with `rich-text-editor-command` needs to be inside nldd-rich-text-editor, inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with an editor, or it drives no editor.
- `rich-text-editor-command-not-found`: runCommand() got a name that is not a command.
- `rich-text-editor-for-needs-editor`: `rich-text-editor-for` needs the id of an nldd-rich-text-editor on this page, or its controls drive no editor.
- `rich-text-editor-toolbar-goes-in-composer`: In an nldd-message-composer, put the toolbar in slot="formatting-toolbar" of the composer, not in the editor.
- `rich-text-editor-typeahead-query-invalid`: The query of this typeahead is not a valid regular expression; the default is used.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `resize` | `'none'\|'vertical'\|'auto'` | 'none' (fixed) \| 'vertical' (drag) \| 'auto' (grow, default) |
| `rows` | `number` | Minimum visible rows (the floor in every resize mode). Default: 6. |
| `max-rows` | `number` | Most visible rows: past them the text scrolls inside the editor, under its toolbar, which stays in view, and fades at the edge where more text waits. For a field that must not grow with its text, such as a message field or a comment under a list. Below `rows` it wins: the editor then also starts at `max-rows`. Default: 0, no limit (the editor grows and the page scrolls). |
| `placeholder` | `string` | Placeholder text shown while empty |
| `embedded` | `boolean` | Drops the frame, fill, padding and focus ring, for an editor inside a composition that provides them |
| `accessible-label` | `string` | Accessible label forwarded to the editor. Set automatically by nldd-form-field. |
| `wrap` | `boolean` | Wrap long lines (default true; prose wraps) |
| `syntax` | `string` | 'hidden' (default) or 'visible'. 'visible': every formatting mark stays in view, dimmed, a bullet as the character you typed (`-`, `*` or `+`), for people who write markdown. 'hidden': the marks of bold, italic, strikethrough, highlight, inline code, links and the `#` of a heading are hidden and come back where the caret or the selection touches that construct, so the text reads closer to the result while what you edit is still the markdown. A bullet reads as a dot, and shows its character on the line the caret is on. A quote reads as a line on the left per level, at the level the result gives each line, as in nldd-rich-text, with the spaces after a `>` beyond the first hidden and a missing one made room for, so every level is the same step; with the caret anywhere in it, its `>` marks and spaces show instead. A `---` line reads as a divider until the caret is on it, and a code block loses its closing ``` line until the caret is in it, since its own tint and edge already say what it is. Its opening line stays as the head of the block, with only the backticks hidden: the language as a label on the left, the copy button on the right. The numbers of a numbered list stay, in the color of the text: they are content. Read-only and disabled hide every mark, which makes a clean read view. The value is plain markdown either way. |
| `annotatable` | `boolean` | Enable the annotation overlay (off by default). Annotations only render when this is set. |
| `enter-sends` | `boolean` | Enter sends: the editor fires `send` instead of starting a new line, and Shift+Enter starts one, continuing a list or a quote. Not in a code block, where Enter stays a new line, not while a typeahead is open or a composition is under way, and not on a touch screen, whose keyboard has no Shift: there the send button sends. Cmd/Ctrl+Enter sends too, also from a code block and with a typeahead open. Set automatically by nldd-message-composer and nldd-message, whose `send-key` can leave Enter a new line. |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Field name for form submission |
| `input-id` | `string` | Sets the id on the editable element. Set automatically by nldd-form-field. |
| `value` | `string` | Editor content (markdown). A value the app sets is kept as it is: the editor keeps the numbers of a numbered list in sequence while the user edits that list, not when the value is set. Only the part that differs changes, so the caret and the selection stay with their text, and the change stays out of the undo history. |
| `required` | `boolean` | Required state |
| `no-spellcheck` | `boolean` | Turns spellchecking off. It is on by default, like the other text fields, and leaves out what is not running text: inline code and code blocks, the address of a link and a bare URL (the link text is checked), and mentions. Autocorrect and autocapitalize follow the user's own settings, as in the other fields, also with `no-spellcheck`. Two limits come from the browser: text that was already there is checked once you edit near it, not when the editor opens (the editor lives in a shadow root; Firefox only checks around the caret), and markup that changes how a line is built, such as starting a list item, hides the underlines on that line until you type on. |
| `no-text-highlight` | `boolean` | Turns `==text highlight==` off, for a field whose markdown renderer does not read it: `==` stays plain text and the `textHighlight` command does nothing (a control for it is disabled). |
| `readonly` | `boolean` | Readonly state (focusable and selectable, not editable) |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override the editor's assistive-tech strings (the open-in-new-tab link badge, the annotation count badge, the label of a task's box, the copy button of a code block and the text of a variable without a value). Unset keys fall back to Dutch. |
| `rich-text-editor-command` | `string` | The command a control runs on its editor: a name from `runCommand()`, with an argument after a colon (`setHeading:2`, `setList:task`). On an nldd-toggle-button, nldd-button, nldd-icon-button, `<button>` or nldd-menu-item, also in a toolbar's overflow menu. On an nldd-segmented-control the command takes the value of the chosen item: `rich-text-editor-command="setList"` with items `none`, `bullet`, `ordered` and `task`, where a second click on the list that is on turns it off. Works inside the editor (its `toolbar` slot), inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with the editor. The editor sets `selected` and `disabled` on it, so do not set those yourself. Disabled: undo and redo without history, indent and outdent where the list item cannot move, copy and cut without a selection, the inline formats in code and the block formats in a code block, and everything but copy in a read-only editor. `setHeading` steps out of a code block first, so "Paragraaf" is the way out. |
| `rich-text-editor-for` | `string` | Set on any element that holds controls for an editor elsewhere on the page, such as an nldd-toolbar in a bar of the page: the editor's id. Its controls with `rich-text-editor-command` drive that editor. The id is looked up in the document, not in a shadow root. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `mentionSource` | `MentionSource` | Consumer-supplied @-mention candidate source (property only). Without it, @-typeahead is inert. |
| `mentionQuery` | `string` | What may follow the `@` of a mention, as a regular expression source (property only). Default: letters with any accent, digits, `_`, `.`, `+` and `-`. Allow one space to search on a full name, as in `@sam jansen`. |
| `mentionEmptyText` | `Function` | What to say when the @-list has no candidates, called with the typed query (property only). Without it the list says "Typ om te zoeken" or "Niets gevonden", both translatable. Return null to close the list without a word. |
| `typeaheads` | `Typeahead[]` | Your own typeahead lists next to the @-mention (property only): each a trigger character (`#`, `:`, `/`) that opens its list at a line start, after whitespace or after an opening bracket or quote, also with `**`, `_`, `~~` or `==` in between (`(@sam`, `**@sam`), not inside a word, a `source` that returns candidates for the text typed after it, an optional `query` (a regular expression for what may follow the trigger, such as a space in a full name), an optional `emptyText` (what to say when there are no candidates, instead of the translated default) an optional `insert` that decides what a choice writes (by default the trigger, the text and a space) and an optional `showTrigger` (false leaves the trigger off the rows). Lists on one trigger are merged in order. A screen reader hears how many candidates there are when the list opens or changes length, and the empty text when there are none. A candidate is `{ id, text, supportingText? }` and can carry an `avatar` (its row then takes two lines, the supporting text under the text; `avatar.name` or `avatar.initials` set the initials when `text` is not the name), an `icon` or a `symbol` for its row. |
| `annotations` | `Annotation[]` | Consumer-supplied annotation overlay (property only). Anchored by offset and mapped through edits; the text stays clean. Requires `annotatable`. Assign a NEW array to apply changes (Lit dirty-checks by identity, so in-place mutation like `.push()` won't re-render): `editor.annotations = [...editor.annotations, next]`. |
| `variables` | `RichTextEditorVariable[]` | Data the text can name as `{{key}}` (property only): each `{ key, label, value? }`. The editor shows the value in the place of the key, with the label on hover, as one piece the caret steps over and a second Backspace removes; without a value it says "Startdatum nog niet ingevuld". The stored text keeps the key. A key that is not listed stays text. Assign a new array to apply a change. |

**Slots**

| Slot | Description |
| --- | --- |
| `toolbar` | An nldd-toolbar above the text, inside the frame. Its controls with `rich-text-editor-command` drive this editor. Sticks to the top of the scroll container, below the page's own bars (`--context-inset-top`), while the editor grows past it; in an `embedded` editor it keeps 8px from that edge while it sticks. No line under it: while it sticks, the text fades under it. With `max-rows` it stays above the text, which scrolls under it and fades there. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the user changes the content (detail: { value }). Setting `value` or calling `applyChanges()` does not fire it. |
| `change` | When the content is committed on blur (detail: { value }) |
| `state-change` | When the selection or content changes (detail: RichTextEditorState), for toolbar toggle state |
| `mention` | When an @-mention is inserted (detail: MentionInsertedDetail with id, text, from, to; clean offsets, like getSelection()) |
| `typeahead` | When a candidate from one of the `typeaheads` is chosen (detail: TypeaheadChosenDetail with trigger, candidate, from, to; clean offsets) |
| `send` | With `enter-sends`, when Enter asks to send the text (detail: { value }). The editor first settles the text as a blur does, so it renders the way it looked: a space at the edge of bold goes out of it, and a link address being typed gets its `https://`. It also tidies what nobody means to send: a pair pressed on and left empty goes, a link without an address keeps its text, a link without text gets its address (`<https://…>` with a scheme, `[/pad](/pad)` without, its address as written), a bullet, numbered item, task, heading or quote without text goes, line and all (with text the editor shows under it, also after an empty line, that text joins it, and a task keeps its box), and so do empty lines at the start and the end. A `-` or `1.` typed on its own, without a space, goes as text. A readonly editor tidies nothing. In nldd-message-composer and nldd-message it leaves the text as it is, and they tidy it once their checks let it go out. Clearing it is up to whoever sends. |
| `annotation-click` | When an annotation's count badge is clicked (detail: { ids: string[], rect: DOMRect }); rect is the badge's viewport box so a consumer can anchor its own note UI to it |

**Methods**

| Method | Description |
| --- | --- |
| `focusAtEnd()` | Focuses the editor with the caret after the last character, as it is after typing the text. For a field that opens with text to change in it, such as a message being edited. |

### `<nldd-search-field>`

A search input with a leading search icon, an optional dismiss button, and an optional search button. For suggestions while someone types, put an nldd-menu in the `suggestions` slot with only the items that fit; the field does not filter. It opens once someone typed and there are items, also when they come in later from a server. No suggestion is active at first, so Enter searches for the typed text; after an arrow key it chooses the active one. A choice fires `select` on the menu item and leaves the value alone: the app says what it means, such as adding a filter and clearing the field. Where the choice is the value, use nldd-combo-box. For results in an overlay of their own, use nldd-search.

**Keywords:** zoeken, zoekveld, suggesties, typeahead.

**Related:** `<nldd-combo-box>`, `<nldd-text-field>`, `<nldd-search>`.

**Rules** (`nldd lint`)

- `search-field-search-button-renamed`: `search-button` takes `secondary` or `primary` now, the appearances of nldd-button. Rename it here and on every other nldd-search-field.
- `search-field-show-search-button-renamed`: The `show-search-button` attribute is now `search-button`, which also takes the appearance of the button. Rename it here and on every other nldd-search-field.
- `toolbar-search-needs-limits` (hint): Give the toolbar item a `min-width` and a `max-width`, so the field shrinks along without becoming unreadable.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'` | Field size: 'sm' \| 'md' (default: 'md') |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. |
| `placeholder` | `string` | Placeholder text for the input |
| `accessible-label` | `string` | Accessible name (aria-label) of the native input. Falls back to `placeholder`, and keeps it when a value is typed. That works while the placeholder names the field ('Zoek een gebruiker'); set this when the placeholder is an example instead ('bijv. Jansen'). Without a visible label the placeholder is the only text on screen, so a name of your own starts with it: someone who works the computer by voice says what they see, and a name that leaves it out does not answer (WCAG 2.5.3). |
| `search-button` | `'secondary'\|'primary'` | Shows a search button on the right, in the appearance you name: 'secondary' (also with no value) \| 'primary'. Leave it out for no button: Enter searches as well. 'primary' is for a page where searching is the main task, such as a search page; in a header or above a list the quiet one fits. |
| `shortcut` | `string` | Keyboard shortcut hint shown at the right end of the empty field, e.g. 'Cmd+K' or '/'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up focusing the field in your app. Hidden while the field has focus or a value, and on touch-only devices. Joins the field's description for screen readers. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Input name for form submission |
| `value` | `string` | The search value |
| `minlength` | `number` | Fewest characters the value may have. |
| `maxlength` | `number` | Most characters the value may have. |
| `pattern` | `string` | Regular expression the value has to match, as the native `pattern`. |
| `required` | `boolean` | Required state |
| `no-spellcheck` | `boolean` | Disables browser spellchecking on the inner input |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `suggestions` | An nldd-menu with an nldd-menu-item per suggestion. Listen to `select` on the items for the choice. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the input value changes; detail: { value: string } |
| `change` | When the input value is committed; detail: { value: string } |
| `search` | When search is submitted via Enter or the search button; detail: { value: string } |

### `<nldd-segmented-control>`

A horizontal group of mutually exclusive (radio) or multi-select (checkbox) options. Exports both NLDDSegmentedControl and NLDDSegmentedControlItem.

**Keywords:** selected.

**Related:** `<nldd-radio-button-group>`, `<nldd-toggle-button-group>`, `<nldd-tab-bar>`.

**Rules** (`nldd lint`)

- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.
- `segmented-control-needs-name`: nldd-segmented-control needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.
- `segmented-control-required-no-effect`: `required` on a checkbox group is announced but not enforced: HTML has no way to say "at least one of these", so the form still submits with nothing selected. Check it yourself on submit, or use radio mode.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'text'\|'icon'\|'icon-and-text'` | Content type for all items: 'text' \| 'icon' \| 'icon-and-text' (default: 'text') |
| `appearance` | `'neutral-tinted'\|'neutral-base'` | Visual style, color included: 'neutral-tinted' \| 'neutral-base' (default: 'neutral-tinted'). neutral-base is for a tinted surface. For a quiet row without a track, use nldd-toggle-button-group with type="radio" and a transparent appearance. |
| `size` | `'sm'\|'md'\|'lg'` | Control size: 'sm' \| 'md' \| 'lg' (default: 'md') |
| `width` | `string` | Width mode: 'full' (stretches to container), 'fit-content' (per-item content size), or any CSS length (e.g. '240px') |
| `accessible-label` | `string` | Accessible name for the group, set as aria-label |
| `accessible-labeled-by` | `string` | Id of an external label element, set as aria-labelledby on the group |
| `invalid` | `boolean` | Marks the group as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `string` | Selected value for radio type |
| `type` | `'radio'\|'checkbox'` | Selection mode: 'radio' \| 'checkbox' (default: 'radio'). |
| `required` | `boolean` | Marks the group as required. Enforced in radio mode; in checkbox mode only announced. |
| `disabled` | `boolean` | Disabled state for all items |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `values` | `string[]` | Selected values for checkbox type (property binding only, not an attribute) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-segmented-control-item elements |

**Events**

| Event | Description |
| --- | --- |
| `input` | Right before `change`, with the same detail |
| `change` | When selection changes; detail: { value: string } for radio, detail: { values: string[] } for checkbox |

### `<nldd-segmented-control-item>`

**Rules** (`nldd lint`)

- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Text label (shown for variant "text" and "icon-and-text"; used as aria-label and tooltip for variant "icon") |
| `icon` | `string` | Icon name for nldd-icon |
| `shortcut` | `string` | Keyboard shortcut hint shown in the tooltip, e.g. 'Cmd+B'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Vet Cmd B"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `selected` | `boolean` | Whether this item is selected (set by parent) |
| `value` | `string` | Value for this item |
| `required` | `boolean` | Required state of the native checkbox. In radio mode the group carries the constraint. |
| `disabled` | `boolean` | Disabled state |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | Slot for a custom icon (e.g. custom SVG). Wins over `icon`. |

**Events**

| Event | Description |
| --- | --- |
| `item-change` | When item is activated; detail: { value: string, checked: boolean } |

### `<nldd-slider>`

A value picked along a track, by dragging its thumb, pressing the track or with the arrow keys. With `range` it picks a range instead, with a thumb for each end. The names follow Apple's: the track, the thumb, and the minimum track, the part filled up to the thumb, or between the thumbs of a range. A slider is for a value that may be roughly right, such as a filter ("a price between …"). For a value that has to be exact, an `nldd-number-field` is easier: a thumb is hard to put on one number, the more so with a hand that is not steady. It is built on native range inputs, so the keyboard (arrows, Page Up and Page Down, Home and End), touch, the form and a screen reader work as they do for any slider. A range is two of them over each other, each with its own name for a screen reader ("Prijs, minimum"), and a press on the track moves the nearer thumb there. A thumb dragged or moved with an arrow key (also with Shift) past the other one becomes that end of the range, and focus goes with it, so its name still says which end it is. Home, End, Page Up and Page Down stop at the other thumb, so they never turn the range around. Where the thumbs lie on one value, the first move picks one, to the left the start one. The value shows in a tooltip above the thumb while the pointer is over the slider or its icons, while a thumb has keyboard focus and while it or an icon is pressed; with `tooltip-timing="never"` it does not, for a slider whose value already shows elsewhere. Where the two tooltips of a range would overlap, they show as one ("200 – 1.200"). `formatValue` turns a number into the text of the tooltip and of what a screen reader hears, such as `(value) => \`€ ${value}\``; without it the number is written in the language of the page (`lang`), and in Dutch where none is set. `histogram` draws counts as bars above the track, such as how many results there are at each price, so the range can be chosen with the spread in view. Give one count per bucket: n counts split min to max into n equal buckets of (max - min) / n, the first count for the first bucket. Only the proportions matter (the highest count is the full height), a 0 is an empty bucket, and 20 to 40 buckets read best, whatever the `step`. A bar whose middle lies within the chosen value or range is colored. The bars are decoration for a screen reader: say what they show in the text around it. A larger step than the arrow keys take is a tenth of the range, and at least one `step`: what Page Up and Page Down do, what Shift with an arrow key does (a Mac keyboard has no Page Up), and what a click on `start-icon` or `end-icon` does. The icons stay out of the tab order and out of the accessibility tree, because the keyboard already has those keys. In a range they only explain the ends, since a click could not say which thumb to move. In a form a slider submits its value under `name`; a range submits both ends under it, the start first.

**Keywords:** schuifregelaar.

**Related:** `<nldd-number-field>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'xs'\|'sm'\|'md'` | Slider size: 'xs' \| 'sm' \| 'md' (default: 'md'), with the height of the other controls of that size. Set automatically by nldd-form-field. |
| `start-icon` | `string` | Icon at the start of the track, such as a quiet speaker for a volume. A click on it moves the value a tenth of the range down (not in a range). |
| `end-icon` | `string` | Icon at the end of the track. A click on it moves the value a tenth of the range up (not in a range). |
| `accessible-label` | `string` | Accessible name; a range adds "minimum" and "maximum" to it for its thumbs. Set automatically by nldd-form-field. |
| `histogram` | `string` | Counts drawn as bars above the track, one per bucket of (max - min) / n, comma- or space-separated; as a property, an array of numbers. The bars within the chosen value or range are colored. |
| `tooltip-timing` | `string` | When the value shows above the thumb: 'instant' (the default: on hover, keyboard focus and while dragging) or 'never', for a slider whose value shows elsewhere, such as in fields above it |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `number` | The value (default: the middle between min and max) |
| `start-value` | `number` | The start of a range (default: min) |
| `end-value` | `number` | The end of a range (default: max) |
| `range` | `boolean` | Picks a range, with a thumb for each end: `start-value` and `end-value` in place of `value` |
| `min` | `number` | Smallest value (default: 0) |
| `max` | `number` | Largest value (default: 100) |
| `step` | `number` | Step between values (default: 1) |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `formatValue` | `(value: number) => string` | Turns a value into the text of its tooltip and of what a screen reader hears |

**Events**

| Event | Description |
| --- | --- |
| `input` | While a thumb moves; detail: { value } or, with `range`, { startValue, endValue } |
| `change` | When a thumb is let go, or a key moved it; detail as for input |

### `<nldd-stepper>`

A numeric control with increment and decrement buttons.

**Related:** `<nldd-number-field>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'xs'\|'sm'\|'md'` | Size: 'xs' \| 'sm' \| 'md' (default: 'md') |
| `accessible-label` | `string` | Accessible name for the spinbutton; falls back to a generic label |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission; the value is submitted under this name |
| `value` | `number` | Current value |
| `min` | `number` | Minimum value (default: 0) |
| `max` | `number` | Maximum value (default: Infinity) |
| `step` | `number` | Step size (default: 1) |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | Right before `change`, with the same detail |
| `change` | When the value changes; detail: { value: number } |

### `<nldd-swatch-picker>`

A row of swatches to choose one from: a color, or an image of a pattern or a material. The row wraps onto the next line when the swatches do not fit. It is a radio group: Tab enters and leaves it in one stop, the arrow keys choose, and the value goes with a form under `name`. The chosen swatch gets a border in the accent color and a check mark in its corner, so the color or the image stays in view. Put it in an `nldd-form-field`, which names the group. Every swatch needs a name, since a color or an image says nothing to a screen reader. A swatch with a category `color` takes the name of that color from the translations ("Rood"); one with a `custom-color` or an `image` has to say it in `text`. The name shows as a tooltip. Exports both NLDDSwatchPicker and NLDDSwatchPickerItem.

**Keywords:** color, color picker, kleur, kleurkiezer, selected.

**Related:** `<nldd-radio-button-group>`.

**Rules** (`nldd lint`)

- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.
- `swatch-picker-needs-name`: nldd-swatch-picker needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'xs'\|'sm'\|'md'` | Swatch size, on the control scale: 'xs' (24px) \| 'sm' (34px) \| 'md' (44px) (default: 'md') |
| `accessible-label` | `string` | Accessible name for the group, set as aria-label. In an nldd-form-field the field names it. |
| `accessible-labeled-by` | `string` | Id of an external label element, set as aria-labelledby on the group |
| `invalid` | `boolean` | Marks the group as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `string` | Value of the chosen swatch |
| `required` | `boolean` | Something has to be chosen |
| `disabled` | `boolean` | Disabled state for all swatches |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-swatch-picker-item elements |

**Events**

| Event | Description |
| --- | --- |
| `input` | Right before `change`, with the same detail |
| `change` | When the choice changes; detail: { value: string } |

### `<nldd-swatch-picker-item>`

**Rules** (`nldd lint`)

- `swatch-picker-item-fill-no-effect`: An nldd-swatch-picker-item shows one of `color`, `custom-color` or `image`: an image covers a color, and a category `color` wins over `custom-color`. Keep one.
- `swatch-picker-item-needs-name`: An nldd-swatch-picker-item with a `custom-color` or an `image` has no accessible name. Add `text`; only a category `color` brings a name of its own.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'lintblauw'\|'donkerblauw'\|'hemelblauw'\|'lichtblauw'\|'paars'\|'violet'\|'robijnrood'\|'roze'\|'rood'\|'oranje'\|'donkergeel'\|'geel'\|'donkerbruin'\|'bruin'\|'donkergroen'\|'groen'\|'mosgroen'\|'mintgroen'` | Category color: 'lintblauw' \| 'donkerblauw' \| 'hemelblauw' \| 'lichtblauw' \| 'paars' \| 'violet' \| 'robijnrood' \| 'roze' \| 'rood' \| 'oranje' \| 'donkergeel' \| 'geel' \| 'donkerbruin' \| 'bruin' \| 'donkergroen' \| 'groen' \| 'mosgroen' \| 'mintgroen'. Brings its name along, so `text` is optional. |
| `custom-color` | `string` | Any CSS color of your own (e.g. '#7a1f3d' or 'var(--brand-color)'), for a color outside the categories. Needs `text`. |
| `text` | `string` | Name of the swatch, for screen readers and the tooltip. Overrides the name of a category `color`. |
| `image` | `string` | URL of an image that fills the swatch, for a pattern or a material. Needs `text`. |
| `image-srcset` | `string` | Sources of the image at other pixel densities, with x descriptors (e.g. '/oak.jpg 1x, /oak@2x.jpg 2x'). The swatch has a fixed size, so there are no widths to choose from. |
| `selected` | `boolean` | Whether this swatch is chosen (set by the picker) |
| `value` | `string` | Value for this swatch |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys (the names of the category colors); unset keys fall back to Dutch. |

### `<nldd-switch>`

A toggle control for on/off settings. Prefer nldd-switch-field for labeled usage. It combines the switch with a visible label. The element itself is the switch. A `<label>` names it and switches it, with `for` or around it, as with a native control. Without one, set accessible-label.

**Keywords:** toggle, toggles, schakelaar.

**Related:** `<nldd-checkbox>`, `<nldd-radio-button>`, `<nldd-toggle-button>`.

**Rules** (`nldd lint`)

- `switch-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-switch.
- `switch-needs-name`: nldd-switch needs `accessible-label`, a `<label>` or a labeled nldd-form-field around it, or use nldd-switch-field. Without one it has no accessible name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control in the color of the text around it, with the mark in the surface color (`--context-background-color`). A colored surface of your own sets that variable. For a control on a colored surface, such as the content area of nldd-hero, where the accent would not stand out. Without it the control uses the accent. |
| `size` | `'xs'\|'sm'` | Switch size: 'xs' \| 'sm' (default: 'sm') |
| `accessible-label` | `string` | Accessible label, set as aria-label on this element: it is the switch. Required unless a `<label>` points at it. |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `checked` | `boolean` | Whether the switch is on/off |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission; nothing is submitted when the switch is off |
| `value` | `string` | Value submitted with the form when the switch is on (default: 'on') |
| `required` | `boolean` | Required state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When the switch state changes; detail: { checked: boolean, value: string } |

### `<nldd-switch-field>`

A switch toggle with an inline label for use in forms.

**Keywords:** toggle, toggles, schakelaar.

**Related:** `<nldd-checkbox-field>`, `<nldd-radio-button-field>`.

**Rules** (`nldd lint`)

- `label-no-all-caps` (hint): Write this label in sentence case: capitals weaken the word shape and make scanning harder.
- `switch-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-switch.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'` | 'content' draws the control and its label in the color of the text around it, for a field on a colored surface such as the content area of nldd-hero. Passed to the control inside. |
| `label` | `string` | Label text for the switch. Supports **bold** markdown syntax, for the word that tells the options apart; the accessible name takes the text without the markers. Text only: a link or an nldd-term about the choice goes in the help text of the nldd-form-field around it. |
| `checked` | `boolean` | Checked state |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission |
| `value` | `string` | Value for form submission |
| `required` | `boolean` | Required state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When checked state changes; detail: { checked: boolean, value: string } |

### `<nldd-text-field>`

**Keywords:** textbox, invoerveld, tekstveld.

**Related:** `<nldd-multi-line-text-field>`, `<nldd-number-field>`, `<nldd-search-field>`, `<nldd-combo-box>`.

**Rules** (`nldd lint`)

- `text-field-button-size-no-effect`: The button in the `button` slot has a size of its own, but the field sets it: `sm` in a field of `md`, `xs` in one of `sm`. Leave the size off the button.
- `text-field-format-invalid`: `format` needs a `#` for each character, such as `#### ##`; without one the field ignores it.
- `text-field-format-separator-invalid`: `format` has a letter or a digit, which could be part of the value, so the field ignores it. Write a `#` for each character of the value, also for one that is always the same.
- `text-field-needs-type` (hint): Set the `type` that fits, `email` or `tel`, which brings the right keyboard and validation.
- `text-field-no-keyboard-with-type`: `keyboard` contradicts `type`, which already raises a keyboard of its own. Drop one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'md'\|'sm'` | 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `width` | `string` | Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container. |
| `placeholder` | `string` | Placeholder text |
| `accessible-label` | `string` | Accessible label forwarded to the inner input. Set automatically by nldd-form-field. |
| `valid` | `boolean` | Marks the field as valid |
| `invalid` | `boolean` | Marks the field as invalid |
| `name` | `string` | Input name for form submission |
| `input-id` | `string` | Sets the id on the native input. Set automatically by nldd-form-field. |
| `value` | `string` | The input value |
| `type` | `'text'\|'email'\|'tel'\|'url'` | Input type: 'text' \| 'email' \| 'tel' \| 'url' |
| `keyboard` | `'none'\|'text'\|'decimal'\|'numeric'\|'tel'\|'search'\|'email'\|'url'` | Which virtual keyboard a phone or tablet raises, forwarded as `inputmode`: 'none' \| 'text' \| 'decimal' \| 'numeric' \| 'tel' \| 'search' \| 'email' \| 'url'. It changes nothing about what the field accepts, and nothing at all on a desktop. Reach for it where the value is digits but not a quantity you would step (a house number, a postcode, a rack unit): 'numeric'. The keyboard for 'tel', 'email' and 'url' already follows from `type`. |
| `enter-key` | `'enter'\|'done'\|'go'\|'next'\|'previous'\|'search'\|'send'` | What the Enter key of the virtual keyboard says, forwarded as `enterkeyhint`: 'enter' \| 'done' \| 'go' \| 'next' \| 'previous' \| 'search' \| 'send'. It only labels the key; what Enter does is still up to the form, and on a desktop it changes nothing. |
| `minlength` | `number` | Fewest characters the value may have. |
| `maxlength` | `number` | Most characters the value may have. |
| `pattern` | `string` | Regular expression the value has to match, as the native `pattern`. |
| `format` | `string` | Shows a long number or code in groups, such as '#### ##' for a postcode: each `#` is a character, anything else a separator. The field takes every notation, with or without the separators, and groups the text when the focus leaves it, never while someone types. The value never holds a separator or a space: 'NL91 ABNA 0417 1643 00' is submitted as 'NL91ABNA0417164300'. `pattern`, `minlength` and `maxlength` are about that value, so write them without separators; characters past `maxlength` are not cut off, but make the field invalid. A shorter value fills the first groups, and what is longer than the format follows the last group without a break. So write out the longest value the field takes: '#### #### #### #### #### #### #### #### ##' for an IBAN, which has 18 characters in the Netherlands and up to 34 elsewhere. A separator cannot be a letter or a digit. Not for an amount, which is grouped from the right: use `nldd-number-field`. Not for a code someone receives once: use `nldd-one-time-code-field`. |
| `required` | `boolean` | Required state |
| `autocomplete` | `string` | Autocomplete hint |
| `no-spellcheck` | `boolean` | Disables browser spellchecking on the inner input |
| `readonly` | `boolean` | Readonly state |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `button` | One `nldd-button`, `nldd-icon-button` or `nldd-toggle-button` at the end of the field: the one action of a form that is only this field (sign up with an email address, redeem a code), or an aid for filling in the field, such as an `nldd-toggle-button` that starts and stops dictation. The field passes on its corner, so the button's corners follow the field's. The field sets its `size`, `sm` in a field of `md` and `xs` in one of `sm`, so it sits inside the border; a `size` of your own is overwritten. A disabled field disables the button too. Give it `type="submit"` in a form, and its own `text`. A form with more fields keeps its buttons in `nldd-form-actions`. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When input value changes |
| `change` | When input value is committed |

### `<nldd-time-field>`

A text field for a time. The value is always 24-hour `HH:mm`, which is how Dutch shows it too, so unlike nldd-date-field there is nothing to convert. Typing is not masked: input is accepted generously and normalized only when the field is left. Error messages belong to nldd-form-field, not here. This field reflects only `invalid` / `valid`, like nldd-text-field. `value` holds a valid time or nothing, so an empty field and one with text that is no time both read as ''. `validity` tells them apart: `badInput` for text that is no time, `rangeUnderflow` / `rangeOverflow` for a time outside `min` / `max`. A form does not submit then, and nldd-form marks the field invalid. Without a submit, as in a filter that applies at once, the moment is yours: `field.invalid = !field.validity.valid` on `change`, with a message of your own in the nldd-form-field. What you do in the picker is a preview until you leave it. The field shows the time right away but commits it on close. "Klaar" and Enter keep the choice, and so does a click outside once you have picked something. Escape puts the old time back. On sm, where the picker is a bottom sheet, "Klaar" sits in its title bar and the sheet offers no cancel: as with a native wheel, you turn back to change your mind. The built-in wheels show 7 rows, and fewer, down to 3, when the picker would otherwise run off the window; they grow back when the window does. On an empty field the wheels open at `min`, or otherwise at the current time rounded to `step`, which does not fill in the field yet.

**Keywords:** tijd, date, datum, datetime.

**Related:** `<nldd-time-picker>`.

**Rules** (`nldd lint`)

- `time-picker-in-field-no-effect`: `value`, `min`, `max` and `step` do nothing on a time picker in the `picker` slot of a time field: the field sets them. Set them on the field.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'md'\|'sm'` | 'md' (default) \| 'sm'. Set automatically by nldd-form-field. |
| `width` | `string` | Width. By default exactly wide enough for a time plus the validation icon; 'full' fills the container; 'fit-content' drops the room for the validation icon and grows again as soon as the field turns valid or invalid; or pass your own CSS length. |
| `placeholder` | `string` | Placeholder text. Do not put a format here; use the supporting label of nldd-form-field for that. |
| `accessible-label` | `string` | Accessible label for the internal input. Set automatically by nldd-form-field. |
| `no-picker` | `boolean` | Hides the picker button. It is shown by default. |
| `valid` | `boolean` | Marks the field as valid. |
| `invalid` | `boolean` | Marks the field as invalid. |
| `name` | `string` | Name for form submission. |
| `input-id` | `string` | Sets the id on the internal input. Set automatically by nldd-form-field. |
| `value` | `string` | The time as `HH:mm` (24-hour). Empty when there is no valid time. |
| `min` | `string` | Earliest allowed time as `HH:mm`. Also the base that `step` counts from. |
| `max` | `string` | Latest allowed time as `HH:mm`. |
| `step` | `number` | Step in minutes (default 1). Decides which times are valid, what rounding snaps to, and how far the arrow keys jump. |
| `required` | `boolean` | Required state. |
| `autocomplete` | `string` | Autocomplete hint. |
| `readonly` | `boolean` | Read-only state. |
| `disabled` | `boolean` | Disabled state. |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `picker` | Your own nldd-time-picker instead of the default one. The field keeps setting `value`, `min`, `max` and `step`; use the slot for what only a picker knows, such as its own translations. |

**Events**

| Event | Description |
| --- | --- |
| `input` | On every change. detail: { value } with `HH:mm`, or '' while there is no valid time. |
| `change` | When the value is committed: on leaving the field, and on closing the picker in a way that keeps the choice. detail: { value } with `HH:mm`, or ''. |

### `<nldd-time-picker>`

Two columns, hours and minutes, that slide like a wheel past the selection in the middle. The component works on its own (inline on a page, in a filter area) and also sits in the popover of nldd-time-field. There the field sets `value`, `min`, `max` and `step`; set them on the field. Values are always 24-hour `HH:mm`. Scrolling is choosing: whatever comes to rest in the middle is the value. The keyboard drives that same selection, because that is what a wheel is: hour and minute are each a spinbutton. The columns underneath are aria-hidden, so the same values are not read out twice.

**Keywords:** tijd, date, datum, datetime, selected.

**Related:** `<nldd-time-field>`.

**Rules** (`nldd lint`)

- `time-picker-in-field-no-effect`: `value`, `min`, `max` and `step` do nothing on a time picker in the `picker` slot of a time field: the field sets them. Set them on the field.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `rows` | `number` | Height of the columns in rows (default 7, minimum 3). The chosen value always sits in the middle, so an odd number shows whole rows and an even number cuts off half a row at the top and bottom. |
| `width` | `string` | Width: `full` fills the container, or pass your own CSS length. |
| `accessible-label` | `string` | Accessible name of the picker. |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission; the picker submits on its own, so it works in a form without an nldd-time-field. Submits the chosen time as `HH:mm`. |
| `value` | `string` | The chosen time as `HH:mm` (24-hour), written exactly so: unlike `min` and `max`, it is what the picker reports back. In nldd-time-field the field writes it. |
| `min` | `string` | Earliest allowed time as `HH:mm`, read as generously as nldd-time-field reads it (`9:00` too). Also the base that `step` counts from. |
| `max` | `string` | Latest allowed time as `HH:mm`, read as generously as `min`. |
| `step` | `number` | Step in minutes (default 1). Decides which minutes are in the column. |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Events**

| Event | Description |
| --- | --- |
| `input` | On every change: scrolling, the arrow keys. detail: { value } with `HH:mm`. |
| `change` | When the choice is confirmed: a click on a value or on the selection, or Enter. detail: { value } with `HH:mm`. Scrolling only fires `input`, because otherwise a field showing the picker in a popover would commit as soon as you stopped scrolling. |

### `<nldd-toggle-button>`

A selectable button that toggles between selected and unselected. Available as a button (aria-pressed), a checkbox, or a radio. The label stays the same in both states: the state is in aria-pressed (or checked) and in the border and tint, so a screen reader says "Favoriet, pressed". A label that changes with the state ("Volgen", then "Ontvolgen") says what the button does next; that is an nldd-button whose text you change, not a toggle. In radio mode the button itself is the radio: it carries the role, the state and its place in the group. A native radio in a shadow root of its own would be a group of one, counted as "1 of 1" and stopped at by Tab.

**Keywords:** toggle, aan-uitknop, selected.

**Related:** `<nldd-switch>`, `<nldd-button>`.

**Rules** (`nldd lint`)

- `button-bar-no-toggle-button`: The bar is one surface for actions, and a selected toggle breaks it. Use nldd-toggle-button-group for a row of toggles, or nldd-segmented-control for one choice out of a few.
- `interestfor-no-effect`: This control has both `interestfor` and a popover in its `interest` slot, and opens only the slotted one. Remove one.
- `interestfor-not-found`: `interestfor` names no nldd-popover in this tree, so nothing opens on interest.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `toggle-button-icon-variant-needs-icon`: nldd-toggle-button with variant="icon" has no `icon` and no slot="icon" content, so a placeholder icon is shown.
- `toggle-button-needs-name`: nldd-toggle-button needs `text` or `accessible-label`, otherwise it has no accessible name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'text' \| 'icon' \| 'icon-and-text'` | What renders: text, icon, or both. Unset → auto-detect from text/icon attributes. |
| `appearance` | `'neutral-tinted' \| 'neutral-base' \| 'neutral-transparent' \| 'accent-transparent'` | Visual style, color included (default: 'neutral-tinted'). Selected has a border and a light tint in each of them, which leaves the colors of an emoji or a flag as they are; the transparent ones are for a toggle among transparent buttons, and with a selected-icon they stay quiet when on. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Button size (default: 'md') |
| `width` | `string` | Width mode: 'full' (stretches to container) or any CSS length (e.g. '240px') |
| `text` | `string` | Button text |
| `icon` | `string` | Icon name for nldd-icon |
| `selected-icon` | `string` | Icon shown instead of `icon` while selected, such as `check-mark` for `plus` or `heart-filled` for `heart`. The appearances with a surface get their border and tint when on, as without one. The transparent appearances stay quiet when on with a selected-icon: the change of shape says it is on. Without one, or with `variant="text"` where the icon does not render, they get the border and tint too, so the state always shows. |
| `interestfor` | `string` | ID of an nldd-popover that describes this button and opens on interest, as the `interest` slot does, for a popover that stands elsewhere: one shared by several buttons, such as who reacted in a row of reactions. Looked up in the tree of this button. A popover in the `interest` slot wins. Keep `accessible-label` on that popover: it names the popover where it stands, and is left out while it describes this button. |
| `accessible-label` | `string` | Accessible label; required for icon-only usage |
| `shortcut` | `string` | Keyboard shortcut hint shown in the tooltip, e.g. 'Cmd+B'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up the handling in your app. Part of the accessible name ("Vet Cmd B"), as in nldd-menu-item. Hidden on touch-only devices, where it isn't invokable. |
| `shortcut-mac` | `string` | Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`). |
| `shortcut-windows` | `string` | Override of `shortcut` on Windows (falls back to `shortcut`). |
| `shortcut-linux` | `string` | Override of `shortcut` on Linux (falls back to `shortcut`). |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `selected` | `boolean` | Selected state |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Name for form submission (checkbox/radio) |
| `value` | `string` | Value for form submission (checkbox/radio) |
| `type` | `'button' \| 'checkbox' \| 'radio'` | What the button is: a button with aria-pressed, a native checkbox, or a radio (default: 'button') |
| `required` | `boolean` | A checkbox has to be selected. On its own it asks for this button; in an nldd-toggle-button-group, which sets it on its buttons, for any button of the group. |
| `disabled` | `boolean` | Disabled state |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | Slot for a custom icon (e.g. custom SVG). Wins over `icon` and `selected-icon`. |
| `interest` | A single `nldd-popover` that describes this button and opens on interest instead of on a click: when the pointer rests on the button, when it gets keyboard focus, and on a long press on touch. It takes the place of the tooltip of an icon-only button, so let it say what the button does where the icon does not. The button keeps its own click, such as a reaction that you toggle and that shows who reacted. Focus stays on the button, the popover's content is read as the button's description, and Escape closes it. Information only: put no link or button in it. The popover needs no `accessible-label` here. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When selection changes; detail: { selected: boolean, value: string }. With `type="button"` or `"checkbox"` it is cancelable: `preventDefault()` keeps the old state, so the app decides, for instance once a server has accepted the change. Set `selected` yourself then. A radio is always chosen, since its group has already moved on. |

### `<nldd-toggle-button-group>`

Groups nldd-toggle-button elements and manages selection, keyboard navigation, and forwarding of type, name, appearance, size, and disabled state to all buttons. For type="radio" (single-select), arrow keys navigate between buttons and automatically select the focused one. For type="checkbox" (multi-select), multiple buttons can be selected simultaneously.

**Keywords:** selected.

**Related:** `<nldd-segmented-control>`, `<nldd-button-bar>`.

**Rules** (`nldd lint`)

- `form-field-group-no-single-group` (hint): This control is a group of its own already. Without `group`, the field names it; with `group` around it, a screen reader hears a group in a group.
- `toggle-button-group-needs-name`: nldd-toggle-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.
- `toggle-button-group-required-no-effect`: `required` on a checkbox group is announced but not enforced: HTML has no way to say "at least one of these", so the form still submits with nothing selected. Check it yourself on submit, or use radio mode.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'neutral-tinted' \| 'neutral-base' \| 'neutral-transparent' \| 'accent-transparent'` | Forwarded to all buttons (default: 'neutral-tinted') |
| `size` | `'xs' \| 'sm' \| 'md'` | Forwarded to all buttons (default: 'md') |
| `accessible-label` | `string` | Accessible name for the group (aria-label) |
| `accessible-labeled-by` | `string` | ID of an external label element (aria-labelledby) |
| `invalid` | `boolean` | Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it. |
| `name` | `string` | Forwarded to all buttons |
| `type` | `'button' \| 'checkbox' \| 'radio'` | Selection mode (default: 'checkbox') |
| `required` | `boolean` | Marks the group as required: at least one button has to be selected. Enforced in both radio and checkbox mode. |
| `disabled` | `boolean` | Disables all buttons |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-toggle-button elements |

**Events**

| Event | Description |
| --- | --- |
| `change` | Bubbles up from the changed button; detail: { selected: boolean, value: string } |

### `<nldd-token-field>`

A multi-select input that looks like a normal input field: chosen values show as dismissible tokens in a wrapping row, followed by an inline text input that stretches to fill the remaining space and wraps to a new line (growing the field) when it no longer fits. Options are supplied as a slotted nldd-menu, exactly like nldd-combo-box; the menu filters as you type, with a chevron picker button, arrow-key roving across the tokens and ElementInternals form participation. Options can arrive after the keystroke, from a server you query per keystroke. Slot them into the menu when they come in: if the user is still in the field and the keystroke found nothing to show, the menu opens then. After Escape, or once the user left the field, it stays shut. It searches and sorts the options as nldd-combo-box does, and highlights none after opening with a tap. On sm the options open in a sheet instead of under the field, where the on-screen keyboard would cover them. A tap on the field opens it, or typing; focus alone does not. The sheet has the accessible name of the field as its title, a search field of its own and all options, with a check mark on the chosen ones. A tap adds an option or takes it away, at once, and the sheet stays open until "Klaar". With `allow-custom` the typed text stands above the options, to add with a tap, and a comma adds it as well. Text that was not added goes when the sheet closes. A field without a menu has no sheet. After typing, a screen reader hears how many options are shown ("2 resultaten"), or the empty text when none are, also for options that a server sends in later. Only the number it lands on: it waits until the options settle.

**Keywords:** labels.

**Related:** `<nldd-combo-box>`, `<nldd-checkbox-group>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `placeholder` | `string` | Placeholder shown in the input |
| `accessible-label` | `string` | Accessible label forwarded as aria-label to the input |
| `no-filter` | `boolean` | Leaves the options as they are while typing, for a list your server already filtered per keystroke. Without it the field hides options that do not contain the typed text, which also hides a server match on, say, an e-mail address. |
| `token-control` | `string` | Trailing control per token: 'dismiss' (default, a ✕ that removes it) or 'menu' (a ⌄ opening a per-token action menu supplied by the template prototypes) |
| `valid` | `boolean` | Marks the field valid (shows the valid icon) |
| `invalid` | `boolean` | Marks the field invalid (shows the invalid icon) |
| `name` | `string` | Name for form submission |
| `values` | `string` | Initial token values as a comma-separated string (e.g. "nl, be, de"). Not reflected; the live value is the `.values` array property. Values can't contain commas. |
| `type` | `string` | Input type forwarded to the inner input (e.g. 'email') |
| `allow-custom` | `boolean` | Allow free-typed values (not just menu options). Typing an option's label in full adds that option, with its value, ignoring case, accents and the spaces around it; with two such labels, the first one. |
| `required` | `boolean` | Marks the field required (invalid when it has no tokens) |
| `autocomplete` | `string` | Autocomplete hint forwarded to the inner input |
| `no-spellcheck` | `boolean` | Disables browser spellchecking on the inner input |
| `readonly` | `boolean` | Readonly: static tokens, no input/picker, read-only surface |
| `disabled` | `boolean` | Disabled state |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | An nldd-menu with nldd-menu-item options; each item's `value`/`text` supplies a token's value and its display label. |
| `template` | `nldd-token` prototypes supplying each token's action menu when token-control="menu": a keyless one is the shared default, a `data-value="X"` one overrides value X. Only the prototype's nested `nldd-menu` is used today; its other props are ignored. |

**Events**

| Event | Description |
| --- | --- |
| `change` | When the selected values change; detail: { values: string[] } |
| `input` | When the input text changes; detail: { value: string } |
| `token-action` | When a token's menu action is chosen (token-control="menu"); detail: { value: string, action: string } |

## Layout

### `<nldd-bar-split-view>`

A vertical split view with a main area and an unlimited number of bar panes. Each child determines its order per breakpoint via sm-order, md-order, and lg-order. Children without order attributes are sorted by DOM order. All bars are in normal flow at every breakpoint and stack vertically. A divider is drawn only where the main pane meets an adjacent bar (directly above and/or below main), at every breakpoint including sm. Two stacked bars on the same side never get a divider between them, so a toolbar and a tab-bar read as one visual unit. Consumers never manage dividers themselves. Give each bar a unique slot name (e.g. slot="toolbar", slot="status-bar"). Use slot="bar-1", slot="bar-2" if no meaningful name applies. The main pane always uses slot="main". An nldd-status-bar is a bar of its own and comes first, above the toolbar. Sets --context-background-color, which cascades to all descendants.

**Related:** `<nldd-navigation-split-view>`, `<nldd-side-by-side-split-view>`, `<nldd-stacked-split-view>`.

**Rules** (`nldd lint`)

- `bar-split-view-child-needs-slot`: Every child of nldd-bar-split-view needs a `slot`, or it does not render.
- `bar-split-view-visibility-renamed`: A pane of nldd-bar-split-view now takes `hide-below` and `hide-above`, as a cell does, and `above`, `below` and `only` do nothing: `above="md"` is `hide-below="md"`, `below="md"` is `hide-above="md"`, and `only="md"` is both. Change it here and on every other pane.
- `hide-above-lg-no-effect`: hide-above="lg" never hides anything: there is no breakpoint above lg. The smallest value that hides is "sm". Leave the attribute off if you meant "always visible".
- `hide-below-sm-no-effect`: hide-below="sm" never hides anything: there is no breakpoint below sm. The value names the breakpoint you hide below, so the smallest one that hides is "md". Leave the attribute off if you meant "always visible".
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.
- `toolbar-bottom-goes-after-main` (hint): Put the bar with hide-above="sm" after slot="main" in the HTML: on a phone it belongs at the bottom, within reach of a thumb.
- `toolbar-bottom-needs-large` (hint): Set size="lg" on the bottom bar, which puts the labels under the icons and makes the actions fit next to the sections.
- `toolbar-in-pane-needs-container` (hint): Put the toolbar in an nldd-container with padding: the bar split view sets none itself.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Background color variant (default: inherit) |
| `hide-below` | `string` | Hides this pane below this breakpoint: `sm` \| `md` \| `lg`, or a length in px, rem or em that the view's width is compared with. The same attribute as on a cell: `hide-below="md"` is hidden in sm and shown from md up. `sm` is the open edge and never hides. |
| `hide-above` | `string` | Hides this pane above this breakpoint: `sm` \| `md` \| `lg`, or a length. `hide-above="sm"` is shown in sm only. `lg` is the open edge and never hides. Together with `hide-below` it keeps a pane to one breakpoint: `hide-below="md" hide-above="md"` shows it in md only. |
| `sm-order` | `number` | Position of this pane at sm (lower comes first) |
| `md-order` | `number` | Position of this pane at md (lower comes first) |
| `lg-order` | `number` | Position of this pane at lg (lower comes first) |

**Slots**

| Slot | Description |
| --- | --- |
| `main` | Central pane for primary content |
| `*` | Any other unique slot name creates a bar pane |

### `<nldd-box>`

Use a box to visually group related components in a distinct, contained region. Boxes draw attention to a set of controls or content that belong together, helping users understand their relationship at a glance.

**Keywords:** surface, panel, vlak.

**Related:** `<nldd-container>`, `<nldd-card>`.

**Rules** (`nldd lint`)

- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'tinted'\|'base'\|'accent-tinted'\|'critical'` | Which surface this box draws, named as it is on nldd-shell, nldd-page and nldd-card. It starts tinted where a card starts base: a box is there to stand out from the page, a card to sit on it. - `tinted` (default): a box on a plain page background. - `base`: a box on an already-tinted parent (the border ring gets +2 palette steps so it still reads against a card-on-card). - `accent-tinted`: a tint of the theme's accent, with the contrast of `tinted`, for a box that belongs to the service rather than to the page. - `critical`: a region whose actions are destructive or irreversible (a "danger zone"), tinted and outlined in critical. It carries no ARIA of its own: unlike nldd-banner this is not an announcement but a permanent part of the page, so the heading and the button labels have to name the danger. Color is a reinforcement, never the only signal (WCAG 1.4.1). The box draws the surface and nothing else: it has no padding of its own, the same way nldd-card has none. Put an nldd-container inside it and let that set the inset, so one component owns spacing wherever it is used. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Place components inside the box, usually wrapped in an nldd-container that carries the padding |

### `<nldd-card>`

A visually bounded card with optional header, body and footer sections. The card is elevated by default. Padding is left to nested containers. With `href` the whole card becomes a link (an overlay anchor across the card), with `button` a button (an overlay button that fires a plain, composed `click`, so a click listener or htmx attribute on the card itself works directly, and Enter/Space work natively). `href` wins when both are set. Nested interactive content, footer buttons for instance, has to be lifted above it with `position: relative; z-index: 1` to stay clickable. A card that is a link or button steps its surface and border one shade up on hover and one more while pressed, as a neutral-base button does; content lifted above the overlay does not set it off. On a touch screen there is no hover, and a touch that turns into a scroll lets go of the pressed shade. Put no card in a card: a card is one thing you go to or choose. To group content visually, use `nldd-box` or a layout of your own instead.

**Keywords:** tile, kaart.

**Related:** `<nldd-box>`, `<nldd-collection>`.

**Rules** (`nldd lint`)

- `card-clickable-needs-name`: A card that is a link or button needs `accessible-label`: the control has no text of its own.
- `card-clickable-no-control` (hint): Drop this control: the whole card already is one link and one tab stop.
- `card-no-card`: Move this nldd-card out of the nldd-card around it: a card is one thing to go to or choose. To group content visually, use nldd-box or a layout of your own.
- `card-no-loose-link` (hint): Set `href` and `accessible-label` on the card and drop this link: then each choice is one link and one tab stop.
- `card-title-needs-level` (hint): Set `heading-level`: the title of a card that is a choice is a heading, directly below the page title or the section heading.
- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'base'\|'tinted'\|'accent-tinted'` | Surface color of the card: `base` (default) on a plain page background, `tinted` when the card should stand out against a base surface, `accent-tinted` for a tint of the theme's accent with the contrast of `tinted` |
| `button` | `boolean` | Makes the whole card a button; ignored when `href` is set |
| `accessible-label` | `string` | Accessible name of the card; with `href`/`button` it names the link or button, otherwise the card region |
| `href` | `string` | Makes the whole card a link to this URL (empty = no link) |
| `target` | `string` | Link target for href (e.g. '_blank'); adjusts rel automatically and adds an "opent in nieuw tabblad" announcement for '_blank'. An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel for href; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `translations` | `object` | Override translation keys (e.g. the "opent in nieuw tabblad" announcement) |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Header content (e.g. nldd-title) |
| _(default)_ | Body content |
| `footer` | Footer content (e.g. nldd-button-group), always at the bottom |

### `<nldd-collection>`

A container for displaying collections of items. Supports grid, stack, lanes and horizontal scroll layouts. Use it for a set of equal blocks, usually `nldd-card`s, instead of a CSS grid of your own: the collection sets the columns from `item-min-width` and the available width, and the gap per breakpoint. A grid keeps as many columns as fit, also when there are fewer items, so a page of results lines up with the next. For a fixed set of a few cards without paging, such as three points on a landing page, use `nldd-container layout="grid"` instead: its empty columns collapse, so the cards fill the row. With `show-load-more`, a grid, lanes or stack shows `max-items` items and a button for the next ones. Without it every item shows, so an app that pages itself, with its own button in the `footer` slot, needs neither. In horizontal scroll, the prev/next controls and the edge fade appear only when the items overflow the container. Use horizontal scroll for items that together serve one purpose, such as the events of one agenda; it is not a carousel for unrelated highlights, which the design guidelines advise against. With `lazy-load` beside `show-load-more`, the next items load as soon as the load-more button comes into view.

**Keywords:** grid, gallery, verzameling, raster.

**Related:** `<nldd-card>`, `<nldd-list>`, `<nldd-table>`.

**Rules** (`nldd lint`)

- `collection-item-width-renamed`: The `item-width` attribute is now `item-min-width`. Rename it here and on every other nldd-collection.
- `collection-max-items-no-effect`: `max-items` only works with `show-load-more`, and not in horizontal scroll: every item shows. Render fewer items, or add `show-load-more`.
- `collection-no-child-with-role`: The collection is a list and makes each child a list item, but this child has a role of its own, which would be lost. It stays as it is, so the list now holds something that is no list item. Put the content in an nldd-card, or wrap it in a div.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `layout` | `'grid'\|'stack'\|'lanes'\|'horizontal-scroll'` | Layout mode: 'grid' \| 'stack' \| 'lanes' \| 'horizontal-scroll' (default: 'grid') |
| `item-min-width` | `string` | Smallest width an item takes (e.g. '280px', '20rem'). In grid and lanes the minimum column width: columns are at least this wide and grow to fill the row. In horizontal scroll the flex-basis: items never shrink below it, and grow up to `item-max-width` when they fit. No effect in stack. Never forces horizontal overflow, the value is clamped to the container width. |
| `item-max-width` | `string` | Largest width an item takes in horizontal scroll (e.g. '400px', '25rem'), so one or two items that fit do not stretch across the container. Defaults to 480px; `item-max-width="100%"` lets items fill the container, as they did before the default. Never narrower than `item-min-width`, which wins when it is wider, and never wider than the container. No effect in grid, lanes and stack: a grid leaves empty columns rather than stretching an item, and its right edge stays aligned with the content around it. |
| `gap` | `string` | Gap between items, as a step of the spacing scale ('0', '2', '4', '6', '8', '10', '12', '16', '20', '24', '28', '32', '40', '44', '48', '56', '64', '80', '96'). Overrides the responsive default at every breakpoint; unset keeps the default. |
| `sm-gap` | `string` | Gap at sm, overriding `gap` there |
| `md-gap` | `string` | Gap at md, overriding `gap` there |
| `lg-gap` | `string` | Gap at lg, overriding `gap` there |
| `max-items` | `number` | Number of items that show at first, and that the load-more button adds (default: 24). Only with `show-load-more`, and not in horizontal scroll: every item shows otherwise. 0 or less counts as the default. An item that the app hides itself counts too, so render only the items that should show |
| `show-load-more` | `boolean` | Show load-more button in grid/stack (default: false) |
| `lazy-load` | `boolean` | Load the next items as soon as the load-more button comes into view. Needs `show-load-more` |
| `translations` | `object` | Translation overrides; unset keys fall back to Dutch. Available keys: 'components.collection.previous-action', 'components.collection.next-action', 'components.collection.load-more-action' |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for collection items |
| `footer` | Slot for custom footer content |

**Events**

| Event | Description |
| --- | --- |
| `load-more` | When the load-more button is clicked, or `lazy-load` loads the next items |

### `<nldd-container>`

A simple layout primitive: pick a layout mode, give it a gap, optionally align contents, and add padding. Padding can be set for all sides, per axis (inline/block), or per individual side. Specificity: per side > per axis > all sides. The container owns the space around and between its children; use `nldd-spacer` only for a one-off gap between two different things. A block that is placed in more than one context gets no padding of its own: whoever places it wraps it in a container, so the inset is not counted twice. Directly in an nldd-page it is the finer tool next to the sections: a section such as nldd-simple-section sets the reading width, the margins per breakpoint and the surface of a block of content, and here you set the space yourself. That fits a pane of an application, a sheet or a popover. Responsive padding and gap have sm/md/lg variants. Each variant emits both an @media (viewport) and @container (layout-container) query. When inside a layout-container the @container query wins; otherwise the @media query provides the viewport-based fallback. Layout modes: - `stack` (default): block items, stacked vertically. The "what you expect from DOM flow" mode. - `row`: flex row, no wrapping. Items shrink or overflow. - `wrap`: flex row, items wrap to new lines. - `grid`: CSS grid, auto-fit columns at min 280px wide. - `columns`: CSS multi-column flow, 280px minimum column width, items don't split across column breaks. Alignment maps to the layout's natural axis: - `stack`: vertical = main-axis (justify-content), horizontal = cross-axis (align-items) - `row` / `wrap`: horizontal = main-axis, vertical = cross-axis - `grid`: horizontal = justify-items, vertical = align-items (per cell) - `columns`: alignment props have no effect (CSS multicol doesn't expose alignment) Item order is set per-child via attributes on the slotted children themselves: `<child order="3">` for a fixed position, or `<child sm-order="N">` / `<child md-order="N">` / `<child lg-order="N">` to override per breakpoint (resolved against THIS container's width via @container queries, same scope as the responsive padding/gap). The container observes slot changes and child attribute mutations and bridges these to `--_container-slot-order` / `--_container-slot-sm-order` / etc. custom properties on each child's inline style, which the container's CSS then reads via `::slotted(*)` inside @container queries. Cascade: `sm-order` falls back to `order` falls back to `0` at sm (and analogously for md/lg). No-op for `layout="columns"` (CSS multicol has no per-item ordering hook). The `column-count` attribute (1-8) forces an exact column count for `layout="grid"` (overrides auto-fit) and `layout="columns"` (overrides the natural width-driven count). `sm-column-count` / `md-column-count` / `lg-column-count` resolve against this container's OWN width via an `@container (...)` query on the host, not against the viewport. That lets a footer in a narrow sidebar choose its own column count independent of the surrounding page width. `layout="lanes"` packs items into balanced columns using native CSS grid lanes where supported, falling back to CSS multicol (column-order) elsewhere. CSS-only, no JS. Honours `gap` on both axes and `column-count`. Note that nldd-collection's lanes falls back to its own grid rather than to multicol: that component pages, and multicol redistributes the whole set every time load-more adds to it.

**Keywords:** stack, flex, padding.

**Related:** `<nldd-box>`, `<nldd-spacer>`.

**Rules** (`nldd lint`)

- `container-no-mixed-gap` (hint): Space different components under each other with nldd-spacer, not with a gap on their container.
- `filter-token-needs-dismiss` (hint): Set control="dismiss": each token is its own way back.
- `token-strip-needs-wrap` (hint): Set layout="wrap" on the strip: the default stacks the tokens under each other.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `order` | `number` | Position of this child in the container |
| `sm-order` | `number` | Position of this child at sm |
| `md-order` | `number` | Position of this child at md |
| `lg-order` | `number` | Position of this child at lg |
| `layout` | `'stack'\|'row'\|'wrap'\|'grid'\|'columns'\|'lanes'` | 'stack' \| 'row' \| 'wrap' \| 'grid' \| 'columns' \| 'lanes' (default: 'stack') |
| `column-count` | `number` | Force N columns (1-8) for layout=grid/columns/lanes |
| `sm-column-count` | `number` | Column count when this container is sm-wide |
| `md-column-count` | `number` | Column count when this container is md-wide |
| `lg-column-count` | `number` | Column count when this container is lg-wide |
| `width` | `string` | 'full' (default, fills the parent) \| 'fit-content' \| a CSS length (e.g. '480px'). A container narrower than its parent stays where its parent puts it; use the parent's horizontal-alignment to move it. A 'fit-content' container takes its width from its content, so it cannot measure itself: its breakpoint padding, gap and column count follow the container around it. The same holds for a 'full' container inside a 'fit-content' one, since filling a parent that sizes to its content is sizing to the content too. |
| `min-width` | `string` | Minimum width as a CSS length (e.g. '280px') |
| `max-width` | `string` | Maximum width as a CSS length (e.g. '480px') |
| `min-height` | `string` | Minimum height as a CSS length (e.g. '240px'), padding included. Reserves the room that content still on its way will take; vertical-alignment then places the children within it. |
| `grow` | `boolean` | Takes the room its parent has left, such as the height of a short nldd-page; vertical-alignment then places the children within it. Unlike a section, a container only grows with this set, also as the last one in a page. |
| `gap` | `string` | Gap between children. One distance for all of them, so it fits children of one kind; for a stack of different kinds, space each seam with nldd-spacer instead. |
| `sm-gap` | `string` | Gap at sm breakpoint |
| `md-gap` | `string` | Gap at md breakpoint |
| `lg-gap` | `string` | Gap at lg breakpoint |
| `padding` | `string` | Padding for all sides |
| `padding-inline` | `string` | Padding for left and right |
| `padding-block` | `string` | Padding for top and bottom |
| `padding-top` | `string` | Padding top |
| `padding-right` | `string` | Padding right |
| `padding-bottom` | `string` | Padding bottom |
| `padding-left` | `string` | Padding left Breakpoints for the sm/md/lg padding attributes below: sm is up to 640px, md is 641px to 1007px, lg is 1008px and up. Each is emitted as both an |
| `sm-padding` | `string` | Padding for all sides at sm |
| `sm-padding-inline` | `string` | Padding left and right at sm |
| `sm-padding-block` | `string` | Padding top and bottom at sm |
| `sm-padding-top` | `string` | Padding top at sm |
| `sm-padding-right` | `string` | Padding right at sm |
| `sm-padding-bottom` | `string` | Padding bottom at sm |
| `sm-padding-left` | `string` | Padding left at sm |
| `md-padding` | `string` | Padding for all sides at md |
| `md-padding-inline` | `string` | Padding left and right at md |
| `md-padding-block` | `string` | Padding top and bottom at md |
| `md-padding-top` | `string` | Padding top at md |
| `md-padding-right` | `string` | Padding right at md |
| `md-padding-bottom` | `string` | Padding bottom at md |
| `md-padding-left` | `string` | Padding left at md |
| `lg-padding` | `string` | Padding for all sides at lg |
| `lg-padding-inline` | `string` | Padding left and right at lg |
| `lg-padding-block` | `string` | Padding top and bottom at lg |
| `lg-padding-top` | `string` | Padding top at lg |
| `lg-padding-right` | `string` | Padding right at lg |
| `lg-padding-bottom` | `string` | Padding bottom at lg |
| `lg-padding-left` | `string` | Padding left at lg |
| `horizontal-alignment` | `'left'\|'center'\|'right'` | 'left' \| 'center' \| 'right' |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | 'top' \| 'center' \| 'bottom' |
| `hide-on` | `'touch'\|'pointer'` | 'touch' \| 'pointer'. Takes the container and all it holds away, for screen readers as well, on a device that only has touch (`touch`) or on one with a mouse or trackpad (`pointer`), the same test that hides keyboard shortcuts. For what only works with one of the two, such as a setting about hover. Not for content: what one visitor gets, the other should get too. |
| `list` | `boolean` | Makes the children a list for assistive technology: `role="list"` on the container and `role="listitem"` on each child, so a screen reader says how many there are and lets you skip them (WCAG 1.3.1). For a row of tags or a group of cards or tiles that are alike. A child with a role of its own keeps it. Nothing changes visually. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Container content |

### `<nldd-divider>`

A rule that visually separates sections of content. With `text` the rule carries a label in its middle that says what starts there, or what the two sides are to each other: "Afgerond" above what is done, "of" between two ways to sign in. Between the messages of an nldd-message-list, a day or "Nieuw" is an nldd-message-list-marker. A label that names what comes after it, such as "Afgerond", is a heading: give it a `heading-level`, one below the heading above it, and a screen reader can jump to it. "of" names nothing, and stays text. Use an nldd-title for the heading of a section of a page.

**Keywords:** separator, hr, scheidingslijn, label, nieuw, of.

**Related:** `<nldd-spacer>`, `<nldd-message-list-marker>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'neutral'\|'accent'` | Color of the rule and its label: 'neutral' (the default), or 'accent' for a place that asks for attention |
| `text` | `string` | Label in the middle of the rule |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Renders the label as h1–h6, for a label that names what comes after it; absent renders it as text. The look stays the same. |

### `<nldd-full-bleed-section>`

A section that spans the full width without horizontal padding. Useful for background colors, images, or other content that runs edge to edge. Vertical padding and gap are responsive. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page.

**Related:** `<nldd-simple-section>`, `<nldd-hero>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `section-no-own-columns` (hint): Swap the section instead of building columns in it, such as nldd-two-thirds-one-third-section.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface background ('inherit' default; 'base' and 'tinted' paint and cascade a surface). |
| `width` | `string` | Body max-width: 'full' removes the constraint so the section spans the full available width. Any CSS length (e.g. '480px') overrides the default max-width. |
| `height` | `string` | Minimum section height (any CSS length, e.g. '400px', '100dvh') (mirrors width, which sets the body max-width). |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `padding-block` | `string` | Block (top and bottom) padding override (token 0-96; '0' strips it). |
| `padding-top` | `string` | Top padding override. |
| `padding-bottom` | `string` | Bottom padding override. |
| `sm-padding-block` | `string` | Responsive block padding (sm/md/lg, also per edge: {sm,md,lg}-padding-{top,bottom}). |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Content above the main content |
| _(default)_ | Main content |
| `footer` | Content below the main content |

### `<nldd-hero>`

The section that says what a page is for: it names the main goal of what you can find there, draws the eye and is the visual welcome. It has a media area and a content area (the main) that can stand in eleven positions. The areas are rectangular; `corner` rounds one corner of each. Use it on pages where a visitor first has to know where they are, such as a home or a topic page; where the title already does that, a section with a title is enough. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page. The image in a hero sets the mood and is never the main content, so the content area always stands on it. Over an image the content area keeps a section gap from its edges, so it reads as a content area on the image rather than a frame cut out of it; with `main-width="full"` it is a strip across the whole image, the same gap from the sides. On mobile the image comes first and the content area below it, indented by the section gap and overlapping the image by 48px. For an image beside text without that relation, use a section with an image beside text instead. Without media the main fills the whole area. With `main-background="base"` the content area gets the highlight border of a card, with or without media, so its edge shows where it stands on the base surface. The hero is the head of a page and sits right under the top bar, so on md and lg its top padding is half that of the other page sections: the full distance is meant to separate two sections, and under the top bar it reads as a gap. On sm the top keeps the full distance, as the other sections do. The bottom keeps the full distance to the section below. Set `padding-top` to place a hero elsewhere. By default the content area falls over the bottom of the image and runs on below it (`main-position="overlap-left"`, `overlap-center` or `overlap-right`), so the image keeps its height whatever the content. The other positions keep the content area on the image, for a short content area or one that stands at the top or along a side. The height of a hero comes from its image: `media-aspect-ratio`, or a fixed `media-height`. The `height` of the other page sections is not used here: as a minimum height for the whole hero it stretched the content area once that sat below the image. A hero given `height` says so in development. The content area takes the accent color of the theme, closest to its reference color in both modes, with a pure white or black content color that it passes on, so the text, links and icons on it keep their contrast. `main-background="base"` gives it the base surface instead. A Rijkshuisstijl color per hero is gone: the theme picks the color for the whole site, and a hero given one says so in development.

**Related:** `<nldd-full-bleed-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-corner-invalid`: This is not a corner, so the hero chooses one. Use "top-left", "top-right", "bottom-left" or "bottom-right", or leave the value empty.
- `hero-corner-no-full-width`: `corner` with width="full" runs the hero to the edge of the screen. A shape with a rounded corner always keeps a margin around it; leave width="full" off or drop the corner.
- `hero-corner-under-panel-no-effect`: This corner sits under the content area, so the rounded corner does not show. Choose a corner the content area leaves free, or leave the value empty to let the hero choose.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `hero-height-no-effect`: `height` is not used on a hero, whose height comes from its image. Use `media-height` for a fixed height, or `media-aspect-ratio`.
- `hero-layout-renamed`: `layout` is gone from nldd-hero: `main-position` now says both where the content area stands and whether it overlaps. layout="contained" keeps its position (no `main-position` is "bottom-left"); layout="overlap" becomes "overlap-left", "overlap-center" or "overlap-right", after the horizontal side of `main-position`.
- `hero-main-width-invalid`: `main-width` is not "auto", "full" or a CSS width, and falls back to "auto", which follows the content between 480px and 640px.
- `hero-overlap-needs-taller-panel`: With an overlap position the content area is shorter than `overlap-size` and ends inside the image. Give it more content or a smaller `overlap-size`, or put it in a position on the image (`bottom-left` and so on).
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface behind the hero (section API) |
| `main-background` | `'accent'\|'base'` | Surface color of the content area: 'accent' (default), the accent color of the theme, or 'base', the base surface |
| `corner` | `string` | Rounds one corner of the media area, in the shape language of the Rijkshuisstijl: 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right', or empty (or 'auto') to let the hero choose a corner the content area leaves free. With media it applies in every position: with a content area that overlaps the image takes the corner of `bottom-left`, `bottom-center` or `bottom-right`, and the content area keeps its distance from the edge and stays square; a centered content area gets its corner on the side of the corner of the image. A content area on the image stands against its edge, so a `main-width` in percent (33.33%, 50%) is a share of the image, and gets a corner at half the radius, the one pointing into the image, with more padding along its two sides so the content keeps its distance to the curve. A content area along the same edge as the rounded corner of the image stops before the curve, at the content area's padding from it; a content area along a full side, a `main-width="full"` strip and the content area on mobile stay square. On mobile a bottom corner moves to the top, and the content area stands under the image, as wide as it, instead of overlapping it. Without media the content area is the whole hero: the corner applies in every position, at half the radius, and the hero chooses top-right, or top-left for a content area on the right. The radius comes from the ribbon width: 1.5X on sm, 2X on md and lg, and is never more than a third of the shortest side of the area it rounds, so a low hero keeps a corner rather than a drop. Says so in development when the chosen corner sits under the content area, or with `width="full"` |
| `main-position` | `'overlap-left'\|'overlap-center'\|'overlap-right'\|'top-left'\|'top-center'\|'top-right'\|'left'\|'right'\|'bottom-left'\|'bottom-center'\|'bottom-right'` | Where the content area stands, and how it relates to the image (default: 'overlap-left'). The 'overlap-' positions let it fall `overlap-size` over the bottom of the image and run on below as far as its content needs, so the image keeps its height whatever the content; the image then has a fixed height (320px on md, 400px on lg) unless `media-height` or `media-aspect-ratio` is set, and a content area shorter than `overlap-size` ends inside the image and says so in development. The other positions keep the content area on the image; 'left'/'right' span its full height |
| `width` | `string` | Body max-width; 'full' removes the bound (section API) |
| `media-height` | `string` | Fixed height of the media area, any CSS length (e.g. '320px', '40vh'); wins over media-aspect-ratio. An invalid value falls back to the ratio |
| `media-aspect-ratio` | `string` | Aspect ratio of the media area (CSS form, '16/9' or '16:9'); default '21/9'. On md/lg it sets the height of the hero, on sm the height of the media area |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `main-width` | `string` | Width of the content area (default: 'auto'). 'auto' follows the content, between 480px and 640px and never wider than the image allows: a short title gets a narrow content area, a paragraph runs on to a readable line length. 'full' makes a strip across the whole image, at the top or the bottom, and is ignored with 'left'/'right'. Any CSS width (e.g. '560px', '60%') sets it exactly on md and lg, still never wider than the image allows; an invalid value falls back to 'auto' |
| `overlap-size` | `string` | With an overlap position: how far the content area falls over the bottom of the image, any CSS length (default: 160px). The overlap stays the same whatever the height of the image; a content area shorter than this ends inside the image |
| `padding-block` | `string` | Block padding override, also per edge and responsive (section API) |
| `media-src` | `string` | Source of the media area (an alternative to the media slot); ignored as soon as the media slot is filled |
| `media-srcset` | `string` | Responsive source set for media-src |
| `media-sizes` | `string` | Source sizes hint for media-src |
| `media-alt` | `string` | Alt text for media-src; empty means decorative |
| `height` | `string` | — |
| `padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | — |
| `padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | — |
| `sm-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the sm range; wins there over the padding attributes without a breakpoint. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `media` | Image or illustration (img or nldd-image); fills the area and is clipped. |
| _(default)_ | What goes in the content area (nldd-title and nldd-rich-text, for instance) |

**Plain HTML it styles:** `<img>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-kanban>`

Columns side by side, with items you move between them. Kanban is Japanese for a visible board, so it is any board where an item's column is one of its values: a status, but also a team or a phase. Put `nldd-kanban-column`s in it, and the items in those, usually an `nldd-card` each. The board scrolls sideways once its columns do not fit, and a column scrolls on its own once its items do not fit the height you give the board. An item moves in three ways, and all three fire the same `move`: - **Dragging.** Pick up the whole item and drop it in a column. A press that does not move is still a click, so an item that is a link or a button keeps working. Released outside the board, the item goes back to its place, which a note above it says once it stays out a moment. On a touch screen you hold the item a moment before it lifts, so a swipe still scrolls. - **Keyboard.** With focus on an item, or on something inside it, Alt with the up or down arrow moves it within its column, and Alt with the left or right arrow to the column beside it. - **`moveItem()`.** WCAG 2.5.7 asks for a way that does not drag. Give each item a menu "Verplaatsen naar" with the other columns (`columns` lists them) and call `moveItem()` from it. The menu is yours; the board only moves. With `readonly` nothing moves: no dragging and no Alt with the arrows, while the items still work, so a card still opens. Use it for someone who may only look, or a board that is closed. `moveItem()` still moves, so your app can still show a move someone else made. An attempt to move an item, dragging it past a click or Alt with an arrow, shows "Dit bord is alleen-lezen" at the item, says it to a screen reader and fires `move-denied`, so your app can say why in an `nldd-notification`. Say it above the board too: only your app knows the reason, and then nobody has to try. The board moves nothing itself. `move` says which item goes where, and your app moves it in its data, or in the DOM, in the handler: the app owns the order, so a framework that renders the columns never fights the board over them. `toIndex` is the place the item takes in `toColumn`, counted without the item itself, so `splice(fromIndex, 1)` on the one list and `splice(toIndex, 0, item)` on the other is the whole move. Move it synchronously in the handler: the board puts focus back on the item right after, and a screen reader hears where it landed.

**Keywords:** board, bord.

**Rules** (`nldd lint`)

- `kanban-move-item-invalid`: moveItem() needs an item in one of the board's columns and a column of the board.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `height` | `string` | Fixed height as a CSS length (e.g. '480px'): every column takes it, and scrolls its items once they do not fit. To fill a page or a pane, set the height in your layout instead (flex, or `height: 100%`) |
| `accessible-label` | `string` | Accessible name of the board (default: "Bord") |
| `readonly` | `boolean` | Items cannot be dragged or moved with the keyboard; they still work, and `moveItem()` still moves |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The columns: `nldd-kanban-column` |

**Events**

| Event | Description |
| --- | --- |
| `move` | An item moves: `{ item, fromColumn, fromIndex, toColumn, toIndex }`, where a column is its `value` (or its `text` without one) |
| `move-denied` | An item a `readonly` board does not move was dragged or moved with the keyboard: `{ item }` |

**Methods**

| Method | Description |
| --- | --- |
| `moveItem(item, toColumn, toIndex?)` | Moves an item to a column, given as its `value` or as the element, at `toIndex` or at the end; fires `move` and says where it landed. Returns whether it moved. |

### `<nldd-kanban-column>`

One column of an `nldd-kanban`: a header and the items under it. The items are whatever you put in the column, usually an `nldd-card` each; the board moves them between columns. Without a `header` slot the column shows its `text` and the number of items. With one, the header is yours: an `nldd-title`, a button to add an item, a badge. `text` stays the column's name either way: it is what a screen reader hears when an item moves here ("Verplaatst naar In behandeling"), so set it, or `accessible-label`, also when the header comes from the slot. The column scrolls on its own once its items do not fit the height of the board, and fades at the top or the bottom while there is more to scroll to.

**Rules** (`nldd lint`)

- `kanban-column-needs-name`: nldd-kanban-column needs `text` or `accessible-label`; it is what a screen reader hears when an item moves to it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | The column's name, shown in the header and used as its accessible name |
| `accessible-label` | `string` | Accessible name in place of `text`, for a column whose header comes from the slot |
| `value` | `string` | What the column stands for in your data, such as a status; `move` reports it as `fromColumn` and `toColumn` |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | The header, in place of `text` and the count |
| _(default)_ | The items |
| `footer` | Right under the last item, such as a button to add one; it scrolls along with the items |

### `<nldd-navigation-split-view>`

A four-column layout with a primary sidebar, secondary sidebar, main content area, and inspector. The sidebars show navigation or lists, the main area shows primary content, and the inspector shows additional details or properties of the selection. Panes are shown automatically when content is slotted into them. When they stop fitting, panes drop in a fixed order: the inspector goes first, then the primary sidebar collapses into the secondary sidebar. If that still does not fit, the view stacks and shows one pane at a time: main when it has content, otherwise the secondary sidebar, otherwise the primary sidebar.

**Keywords:** master-detail, zijbalk.

**Related:** `<nldd-side-by-side-split-view>`, `<nldd-stacked-split-view>`, `<nldd-bar-split-view>`.

**Rules** (`nldd lint`)

- `navigation-split-view-sidebar-renamed`: The sidebar attributes now start with `primary-`, because a split view can have two, and the old names do nothing. Rename it here and on every other nldd-navigation-split-view.
- `navigation-split-view-sidebar-slot-renamed`: The sidebar slot is now primary-sidebar, and what is in the old one is not shown. Rename it here and on every other nldd-navigation-split-view.
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `pane-page-needs-name` (hint): Give this page an `accessible-label`, so it becomes a named region, or landmarks="page" if it holds the main content.
- `pane-title-bar-needs-back` (hint): Set `back-text` to the name of the previous pane: on a smaller screen that pane goes away, and this is the way back to it.
- `pane-title-bar-needs-level` (hint): Set heading-level="2" on the title bar of a pane beside the main content: the screen has one h1.
- `split-view-needs-main-page`: Set landmarks="page" on the page in the pane with the main content, or the screen offers no main landmark or two.
- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `inspector-as-sheet` | `boolean` | Always show the inspector as a sheet regardless of available space |
| `primary-sidebar-as-sheet` | `boolean` | Always show the primary sidebar as a sheet, keeping main visible at full width |
| `inspector-auto-hidden` | `boolean` | Inspector hidden to free up space for other panes (read-only, set by the split view) |
| `inspector-accessible-label` | `string` | Accessible name for the inspector sheet dialog (default: 'Details') |
| `primary-sidebar-accessible-label` | `string` | Accessible name for the primary sidebar sheet dialog (default: 'Navigatie') |
| `empty` | `boolean` | This pane says nothing is chosen yet, such as "Kies een dossier". Stacked, the view shows the pane before it instead. Set it on the element in `main` or `secondary-sidebar`. |

**Slots**

| Slot | Description |
| --- | --- |
| `primary-sidebar` | Left pane for primary navigation |
| `secondary-sidebar` | Second pane for secondary navigation (shown when slotted) |
| `main` | Center pane for primary content |
| `inspector` | Right pane for details or properties |

**Events**

| Event | Description |
| --- | --- |
| `open` | A sheet opened: the inspector or the primary sidebar. `detail: { pane: 'inspector' \| 'primary-sidebar' }`. Does not bubble. An overlay in a pane, such as an nldd-popover, fires an `open` of its own that does reach the view, without this `pane`. |
| `close` | That sheet closed, by Escape, a press on the backdrop, the dismiss button of an nldd-top-title-bar or a method, or because the inspector fits as a column again. `detail: { pane: 'inspector' \| 'primary-sidebar' }`. Does not bubble. |

**Methods**

| Method | Description |
| --- | --- |
| `showInspectorSheet()` | Opens the inspector as a sheet (async); only has effect when inspector-auto-hidden or inspector-as-sheet is active |
| `hideInspectorSheet()` | Closes the inspector sheet |
| `showPrimarySidebarSheet()` | Opens the primary sidebar as a sheet (async); only has effect when primary-sidebar-as-sheet is active |
| `hidePrimarySidebarSheet()` | Closes the primary sidebar sheet |

### `<nldd-one-half-one-half-section>`

A section with two equal columns side by side. The columns stand side by side on a page of 50rem (800px) or wider and stack below that, at the same width for every section with two columns. Padding and gap are responsive. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page.

**Related:** `<nldd-simple-section>`, `<nldd-one-third-two-thirds-section>`, `<nldd-two-thirds-one-third-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface background ('inherit' default; 'base' and 'tinted' paint and cascade a surface). |
| `width` | `string` | Body max-width: 'full' removes the constraint so the section spans the full available width. Any CSS length (e.g. '480px') overrides the default max-width. |
| `height` | `string` | Minimum section height (any CSS length, e.g. '400px', '100dvh') (mirrors width, which sets the body max-width). |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `padding-block` | `string` | Block (top and bottom) padding override (token 0-96; '0' strips it). |
| `padding-top` | `string` | Top padding override. |
| `padding-bottom` | `string` | Bottom padding override. |
| `sm-padding-block` | `string` | Responsive block padding (sm/md/lg, also per edge: {sm,md,lg}-padding-{top,bottom}). |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Where the shorter column sits next to the longer one ('top' default). Only where the columns stand side by side; stacked, they follow each other. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Content above the columns |
| _(default)_ | Left column (1/2), alternative for slot="left" |
| `left` | Left column (1/2) |
| `right` | Right column (1/2) |
| `footer` | Content below the columns |

### `<nldd-one-third-two-thirds-section>`

A section with a 1/3 sidebar on the left and 2/3 main content on the right. The columns stand side by side on a page of 50rem (800px) or wider and stack below that, at the same width for every section with two columns. Padding and gap are responsive. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page.

**Related:** `<nldd-simple-section>`, `<nldd-one-half-one-half-section>`, `<nldd-two-thirds-one-third-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface background ('inherit' default; 'base' and 'tinted' paint and cascade a surface). |
| `width` | `string` | Body max-width: 'full' removes the constraint so the section spans the full available width. Any CSS length (e.g. '480px') overrides the default max-width. |
| `height` | `string` | Minimum section height (any CSS length, e.g. '400px', '100dvh') (mirrors width, which sets the body max-width). |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `padding-block` | `string` | Block (top and bottom) padding override (token 0-96; '0' strips it). |
| `padding-top` | `string` | Top padding override. |
| `padding-bottom` | `string` | Bottom padding override. |
| `sm-padding-block` | `string` | Responsive block padding (sm/md/lg, also per edge: {sm,md,lg}-padding-{top,bottom}). |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Where the shorter column sits next to the longer one ('top' default). Only where the columns stand side by side; stacked, they follow each other. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Content above the columns |
| `left` | Left column (1/3) |
| _(default)_ | Right column (2/3), alternative for slot="right" |
| `right` | Right column (2/3) |
| `footer` | Content below the columns |

### `<nldd-page>`

A page layout with optional sticky header and footer. Without either, the host is the scroll container and both are in normal flow. A sticky bar stands outside what scrolls, so it stays still when Safari lets the content bounce past its end: .page__scroll takes over scrolling, with the sticky footer below it. A sticky header is absolute over it, padded by the measured header height. That padding freezes once you scroll, so a collapsing bar cannot drag the content up under the cursor. In root-scroll mode (--context-scroll-mode: root, derived upstream by nldd-shell) the page stops owning a scroller: the document scrolls and the sticky header/footer stick against the document, offset by --context-inset-top/bottom. The mode is read on connect/resize and reflected to [data-scroll] so the CSS can branch. The sticky bars bounce with the document there; see nldd-shell to let the page scroll instead. The page passes those insets on to its own content, with its sticky header and footer added: anything sticky inside (an nldd-sidebar-section, a sticky table head) reads --context-inset-top / --context-inset-bottom and clears every bar above and below it without being told a number. The heights are measured, because a top title bar shrinks as you scroll past its anchor. While the page owns the scroller, only its own sticky header counts: the chrome around the page and its sticky footer sit outside that scroller and cover none of its content. A page carries the landmarks of a document: its header is the banner, its content the main landmark, its footer the contentinfo. A document has one of each, so a page that sits beside another one cannot have them. Such a page renders a section and a plain div instead, which drops all three at once: a header inside sectioning content is no longer a banner. With `accessible-label` that section is a named region, so there is still one landmark to jump to; without a name it is no landmark at all, which beats an unnamed one. `landmarks` says which of the two a page is, and `auto` (the default) reads it off where the page sits: - in an overlay (nldd-sheet, nldd-modal-dialog, nldd-window, nldd-popover) a region, because the overlay is not the document; - in a pane of nldd-navigation-split-view, nldd-side-by-side-split-view or nldd-stacked-split-view a region, because those place pages beside each other; - anywhere else the page, including the `main` slot of an nldd-bar-split-view, which stacks bars around a single content area. So an app shell has no main until you say which pane holds the primary content, with `landmarks="page"` on that one page. Only the application knows which pane that is. Two pages that both render a main is invalid HTML, and the page says so in development. A step deeper in the same surface is a page beside the one it starts from, in the same parent and slot, not a second sheet on top of the first. Give each page an `id` and the deeper one a `parent`, and hide all but one with `hidden`: <nldd-sheet> <nldd-page id="opdracht">…</nldd-page> <nldd-page id="kiezer" parent="opdracht" hidden>…</nldd-page> </nldd-sheet> A page with `parent` gives the nldd-top-title-bar in its header a back button, also in a split view's pane that hides it otherwise, with the title of that parent page (its title bar's `text`, or else its `accessible-label`), unless the bar has a `back-text` of its own. Which page is in view stays yours: on `back`, read `parent` of the page it comes from, hide that page, show the parent and put focus back on the control that opened the step. Keep the pages in the DOM with `hidden` rather than rendering one at a time, or the step finds no parent to take the title from.

**Keywords:** pagina.

**Related:** `<nldd-shell>`, `<nldd-window>`, `<nldd-sheet>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-content-goes-in-section` (hint): Put this in a section, such as nldd-simple-section, which sets the width and the white space, or in an nldd-container to set the space yourself.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-footer-needs-slot`: Set slot="footer": the page gives the footer its place and it sets its own width and spacing.
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `page-no-second-main`: A second page renders a main landmark, which a document may have only one of. Leave `landmarks` at "auto" on pages in a pane or an overlay, or set landmarks="region" on the ones that are not the document's page.
- `page-parent-not-found`: `parent` needs the id of an nldd-page beside this one, or the step has no page to go back to.
- `pane-page-needs-name` (hint): Give this page an `accessible-label`, so it becomes a named region, or landmarks="page" if it holds the main content.
- `pane-title-bar-needs-level` (hint): Set heading-level="2" on the title bar of a pane beside the main content: the screen has one h1.
- `popover-no-steps`: A step with `parent` sits in an nldd-popover, which hides its title bar and so its back button. Put the steps in an nldd-sheet.
- `section-goes-in-page`: Put this section in an nldd-page: a section lays out by the width of the page, and the page makes its content the main landmark, scrolls it and tells sticky content where the bars are.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `sheet-title-bar-needs-anchor` (hint): Put an nldd-title above the form and point `collapse-anchor` at it: the bar stays quiet until the heading scrolls away.
- `skip-link-goes-around-header` (hint): Wrap the bar in an nldd-skip-link in `slot="header"`, so a keyboard user can go straight to the content.
- `split-view-needs-main-page`: Set landmarks="page" on the page in the pane with the main content, or the screen offers no main landmark or two.
- `subpage-needs-breadcrumbs` (hint): Add an nldd-breadcrumbs to the footer: a page below the home has a back button and a breadcrumb.
- `top-title-bar-anchor-no-effect`: `collapse-anchor` has no effect without `sticky-header` on the nldd-page: the bar scrolls away before it turns compact.
- `website-no-sticky-header`: A website lets its header scroll away: a fixed one takes room from the content.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Use a gray background instead of white |
| `sticky-header` | `boolean` | Sticky header |
| `sticky-footer` | `boolean` | Sticky footer |
| `accessible-label` | `string` | Name of the landmark this page is: the region it becomes beside another page, or its main landmark |
| `landmarks` | `'auto'\|'page'\|'region'` | Whether this page carries the document's landmarks: 'auto' (default) derives it from where the page sits, 'page' keeps banner, main and contentinfo, 'region' drops all three |
| `parent` | `string` | Id of the page beside this one that this page is a step of. The back button of its title bar shows that page |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Header content. Put a `nldd-top-title-bar` straight in this slot, not in a container: the page measures the bar there, so an anchor scrolled to stays clear of it |
| _(default)_ | Main content (scrollable) |
| `footer` | Footer content |

**CSS properties**

| Property | Description |
| --- | --- |
| `--context-inset-top` | Height of every bar above the content, sticky header included. Read it as `top` of anything sticky inside the page |
| `--context-inset-bottom` | Height of every bar that covers the end of the content: those below the page and its sticky footer while the document scrolls, and none while the page scrolls in its pane. Read it as `bottom` of anything sticky inside the page |
| `--context-scroller-height` | Height of the area the content scrolls in, for sticky content that caps its own height. The height of the page's own scroller while it scrolls in its pane, and `100dvh` while the document scrolls |

### `<nldd-page-footer>`

The footer band at the bottom of a page. Hosts three optional rows in a fixed order: breadcrumbs (top), consumer-defined main content (middle), and a legal-bar (bottom). Dividers are drawn automatically between non-empty rows. Establishes its own container query (`page-footer-container`) so the responsive padding and gap react to the footer's own width, not the viewport. It goes in the `footer` slot of nldd-page, which makes it the contentinfo landmark, or drops it for a page that does not carry the landmarks of the document. The footer itself has no role, so it never nests a second one. The host has `id="page-footer"` so a skip-link can target it directly. Use the sub-components `nldd-page-footer-legal-bar` and `nldd-page-footer-legal-bar-item` for the bottom row.

**Keywords:** footer, voettekst.

**Rules** (`nldd lint`)

- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-footer-needs-slot`: Set slot="footer": the page gives the footer its place and it sets its own width and spacing.
- `page-footer-no-duplicate-id`: Another element already has id="page-footer". Set a unique id on this instance so skip links target the right one.
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `subpage-needs-breadcrumbs` (hint): Add an nldd-breadcrumbs to the footer: a page below the home has a back button and a breadcrumb.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `no-ribbon` | `boolean` | Leaves out the ribbon under the footer, and the room it takes, as `no-logo` does on nldd-top-navigation-bar. The ribbon belongs to the house style of the Rijksoverheid, so a site outside it, or one anyone may run, turns it off. An empty footer then takes no height at all. |
| `width` | `string` | Body max-width, mirroring a page section: 'full' removes the constraint so the content spans the full width; any CSS length (e.g. '480px') overrides the default max-width. |

**Slots**

| Slot | Description |
| --- | --- |
| `breadcrumbs` | `nldd-breadcrumbs` for the top row. |
| _(default)_ | Main footer content (typically a container with a grid of link columns). |
| `legal-bar` | `nldd-page-footer-legal-bar` for the bottom row. |

### `<nldd-page-footer-legal-bar>`

Holds the legal links row at the bottom of a `nldd-page-footer`. Items in `start` render flush-left, items in `end` flush-right, separated by spacing only (no separators). On narrow containers the two groups wrap to their own rows with `start` above `end`.

**Rules** (`nldd lint`)

- `page-footer-needs-privacy-link` (hint): Add a direct link "Privacy": European privacy regulators ask for one on every page.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `accessible-label` | `string` | Override the nav's aria-label. Defaults to the i18n value (NL: "Juridische links"). |
| `translations` | `object` | Override translation keys; unset keys fall back to the Dutch default. |

**Slots**

| Slot | Description |
| --- | --- |
| `start` | Items rendered flush-left (e.g. © notice, version). |
| `end` | Items rendered flush-right (e.g. privacy, accessibility). |

### `<nldd-page-footer-legal-bar-item>`

A single entry in an `nldd-page-footer-legal-bar`. Renders as a link when `href` is set, as plain text otherwise. Uses the content color (not the link color) so the legal bar reads as a subdued utility row.

**Rules** (`nldd lint`)

- `navigation-no-vague-label` (hint): Name the subject or the goal instead, such as "Ondersteuning" for "Service", so nobody has to guess what is behind it.
- `page-footer-needs-privacy-link` (hint): Add a direct link "Privacy": European privacy regulators ask for one on every page.
- `page-footer-no-vague-about` (hint): Call it "Over deze website": "Over" could just as well be about the organization.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Item label. Content in the default slot wins. |
| `href` | `string` | Link target. When omitted, the item renders as plain text. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Item label. Wins over `text`. |

### `<nldd-popover>`

A non-modal floating panel anchored to a trigger element. Built on the native Popover API (popover="auto") with Floating UI for positioning. The browser handles opening, toggling and light dismiss; this component only handles positioning and focus. The recommended use is through popovertarget, so the browser owns the toggle. An nldd-button, nldd-icon-button, nldd-split-button or nldd-list-item-segment also positions the popover against itself, so the popover needs no `anchor`: <nldd-button popovertarget="info-popover">Info</nldd-button> <nldd-popover id="info-popover" accessible-label="Info"> <nldd-container> <p>Content of the popover.</p> </nldd-container> </nldd-popover> To open it from your own state instead, bind `open` together with the close event: the popover clears `open` itself on light dismiss, Escape or a click on its anchor. It needs that anchor to open against. For a custom focus target inside the popover, put `autofocus` on the child you want. Without it, or while that child is hidden, the popover host itself takes focus. Content taller than the room the window leaves scrolls in the popover, with a fade at the edge where more content waits: at the bottom while you can scroll down, at the top once you have scrolled. On md and up the popover closes with Escape or a click outside it, and that click goes on to what it lands on, as with any native popover: the page has no backdrop and stays in use, so a click on another control does what it says in one go. It needs no close button of its own. Tab goes round in the popover, as in an nldd-sheet: past its last control it goes on at the first. With nothing to focus in it, Tab closes it. nldd-just-in-time-education is the exception, a manual popover that stays until it is dismissed. Put a form in an nldd-sheet: a form often grows, with its validation messages for instance, and a sheet has the room for that. In the `interest` slot of an nldd-button or nldd-icon-button, or named by `interestfor` on those or on an nldd-link, the popover describes that control instead: it opens when the pointer rests on the control, when the control gets keyboard focus, and on a long press on touch, and the control keeps its own click. Focus stays on the control, the control gets no expanded state, and the popover's content is read as its description. It holds information only, no link or button. In the slot it needs no `accessible-label`; one that `interestfor` names keeps its label, which is left out while it describes. On sm the popover is a bottom sheet with a dimmed backdrop, which closes with Escape or a tap outside it, and slides down as it goes. It is a manual popover there and closes itself, so a close request from the system, such as the back gesture on Android, leaves it open; a `popover` you set yourself is kept. That tap stops at the backdrop, as on every native sheet: the dimming says the page is out of play. Where that is not enough, give its content a title bar of its own, as in a sheet: an nldd-page with an nldd-top-title-bar and a `dismiss-text`. The popover catches the dismiss of that bar and closes. It draws no bar itself. On md and up that title bar is hidden: anchored beside its trigger, the popover closes with Escape or a click outside it and needs no bar to say what it is. This holds for an nldd-top-title-bar anywhere in the popover, also in the header of an nldd-page. Set `md-title-bar` to keep it there too. An nldd-sheet always shows its bar.

**Keywords:** flyout, popup, overlay.

**Related:** `<nldd-sheet>`, `<nldd-modal-dialog>`, `<nldd-window>`, `<nldd-tooltip>`, `<nldd-menu>`.

**Rules** (`nldd lint`)

- `interestfor-no-effect`: This control has both `interestfor` and a popover in its `interest` slot, and opens only the slotted one. Remove one.
- `popover-anchor-not-found`: Anchor element not found. Set `anchor` or `anchorElement` before calling show().
- `popover-needs-name`: nldd-popover needs `accessible-label`, or a screen reader announces it without a name.
- `popover-no-steps`: A step with `parent` sits in an nldd-popover, which hides its title bar and so its back button. Put the steps in an nldd-sheet.
- `popover-width-invalid`: This `width` is not supported and is ignored: the popover is an inline-size query container, so its width cannot come from its own content. Give it a CSS length instead.
- `split-button-max-one-popup`: nldd-split-button opens one overlay: the one in the `popup` slot, or else the first. Remove the others.
- `split-button-needs-popup`: nldd-split-button has no menu, so its chevron opens nothing. Put an nldd-menu or nldd-popover in its `popup` slot, or point `popovertarget` at one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | Width as a CSS length (default: 320px). A content-based size (`fit-content`, `min-content`, `max-content`, `auto`) is refused: the popover is an inline-size container so slotted components can adapt to it, and its width cannot then come from that same content. Such a value is ignored, with a warning in DEV. |
| `sm-full-height` | `boolean` | On an sm viewport (where the popover renders as a bottom sheet) fills the whole available height instead of shrinking to its content. No effect on md and up (anchored mode). Opt-in for content-heavy cases such as search results or long detail views; content-sized is the default, following the Apple and Material convention. |
| `centered` | `boolean` | Centers both axes on the viewport. Overridable per axis: `centered top="0"` is centered horizontally, aligned to the top. Mirrors CSS `place-items: center` with `align-items`/`justify-items` overrides. |
| `placement` | `'top'\|'top-start'\|'top-end'\|'bottom'\|'bottom-start'\|'bottom-end'\|'left'\|'left-start'\|'left-end'\|'right'\|'right-start'\|'right-end'` | Side of the anchor it opens on, and how it lines up there (default: 'bottom-start') |
| `top` | `string` | CSS top position. When set (on its own, or together with other edge attributes or `centered`) Floating UI's anchor positioning is skipped and the popover stands free on the screen. The `anchor` is still needed for the ARIA link on the trigger. No effect on sm, where the bottom sheet wins. |
| `right` | `string` | CSS right position. See `top` for the semantics. |
| `bottom` | `string` | CSS bottom position. See `top` for the semantics. |
| `left` | `string` | CSS left position. See `top` for the semantics. |
| `accessible-label` | `string` | (required) Accessible name (aria-label). Falls back to the i18n default ('Popover') when unset. Always give a unique, describing name. |
| `role` | `string` | ARIA role (default: 'dialog'). For informational content (a tooltip callout, a rich-text help panel) without a dialog interaction pattern, set `role="region"`. For menu-style triggers, `role="menu"` plus `aria-haspopup="menu"` on the anchor. The popover never overwrites a role that was set explicitly. |
| `md-title-bar` | `boolean` | Keeps an nldd-top-title-bar in the popover on md and up, where it is hidden by default. For a bar whose dismiss button does what nothing else in the popover does. |
| `anchor` | `string` | ID of the trigger element, used for positioning |
| `open` | `boolean` | Whether the popover is open. Set it to open or close the popover, as an alternative to show() and hide(); opening needs an anchor, and without one it stays unset. The popover clears it itself when it closes another way (Escape, a click outside), so bind it together with the close event. |
| `translations` | `object` | Override translation keys; unset keys fall back to the Dutch default. |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `anchorElement` | `Element\|null` | Programmatic anchor (takes precedence over the anchor attribute) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Free content (an nldd-container with a form or info, for instance) |

**Events**

| Event | Description |
| --- | --- |
| `open` | When the popover opens |
| `close` | When the popover closes. Does not bubble: overlays nest, and a listener on the sheet or window around this one should not hear it close. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the popover |
| `hide()` | Closes the popover; as a bottom sheet on sm, after it has slid down |
| `toggle()` | Toggles the popover |
| `reposition()` | Recalculates the position relative to the anchor |

### `<nldd-sheet>`

An overlay component that slides in from the side or bottom of the screen. Based on the native <dialog> element for built-in accessibility, focus management, and Escape key support. On small (sm) viewports the sheet always renders as a bottom sheet, regardless of the configured placement. Render the sheet at the document root (teleport/portal it to `document.body`), never inside a split view's content flow: as a slotted flex child it would steal the height of the pane it lands in. A sheet holds a whole nldd-page: an nldd-top-title-bar in its header slot, the content, and a footer when there are actions. The page behaves as it does anywhere else, with only the middle scrolling, and the text of the bar is also the sheet's accessible name. Do not build a header of your own. Open no sheet from a sheet: put the next step beside the first as an nldd-page with `parent`, which gives its title bar a back button. Open and close it with `open`, bound to your state together with the close event: the sheet clears `open` itself when the user closes it. show() and hide() do the same for code without a binding. Keep the sheet in the DOM rather than mounting it when it opens, or the animations are skipped.

**Keywords:** modal, drawer, side panel, bottom sheet, overlay, paneel, lade.

**Related:** `<nldd-modal-dialog>`, `<nldd-popover>`, `<nldd-window>`.

**Rules** (`nldd lint`)

- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `sheet-form-max-one-action` (hint): Keep one action under the form. The way out is `dismiss-text` on the title bar.
- `sheet-full-height-no-effect`: A sheet is full height by default and `full-height` does nothing; remove it.
- `sheet-height-invalid`: Invalid `height`. Falling back to full height. Use "full", "fit-content", or a valid CSS length (such as "50dvh" or "480px").
- `sheet-needs-dismiss`: Set `dismiss-text` on the title bar, so the sheet has a visible way out.
- `sheet-needs-name`: No `accessible-label` and no nldd-top-title-bar with text inside. Screen readers will announce this dialog with a generic name. Give the title bar a text, or set `accessible-label`.
- `sheet-no-nested`: An nldd-sheet opens over another nldd-sheet. Show the next step in the same sheet, as an nldd-page with `parent`.
- `sheet-title-bar-needs-anchor` (hint): Put an nldd-title above the form and point `collapse-anchor` at it: the bar stays quiet until the heading scrolls away.
- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | Custom width for side sheets (left/right) as a CSS length (e.g. '480px', '32rem'). Applied from the md breakpoint up; ignored on sm (bottom sheet) and for `placement="bottom"`. Clamped to `100vw - 2 * inset` so the sheet always fits. |
| `height` | `string` | Custom height for bottom sheets (and for any sheet on sm viewports, where all placements collapse to bottom). Accepts: `'full'` (default: viewport minus top-inset, identical to omitting the attribute), `'fit-content'` (collapse to content size), or any CSS length/percentage (e.g. `'50dvh'`, `'480px'`, `'50%'`). Always clamped to `100dvh - top-inset` so the sheet can't extend past the dismiss-tap area. No effect on side sheets at md+. |
| `placement` | `'left'\|'right'\|'bottom'` | Sheet position: 'left' \| 'right' \| 'bottom' (default: 'right') |
| `accessible-label` | `string` | Accessible name for the dialog, forwarded as aria-label. Unset, the sheet takes the text of the nldd-top-title-bar inside it, and without one it is called 'Venster'. |
| `no-light-dismiss` | `boolean` | A click on the backdrop does not close the sheet. For a sheet where dismissing by accident costs work, such as a form with filled-in fields. Escape and the dismiss button keep working. |
| `open` | `boolean` | Whether the sheet is open. Set it to open or close the sheet, as an alternative to show() and hide(). The sheet clears it itself when it closes another way (Escape, the backdrop, the close button of its title bar), so bind it together with the close event. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Sheet content |
| `notifications` | Where the notifications area lands while this overlay is open, so a notification is not left inert behind it. Filled by the package; leave it alone. |

**Events**

| Event | Description |
| --- | --- |
| `open` | Fired when the sheet is opened |
| `close` | Fired when the sheet is fully closed. Does not bubble: overlays nest, and a listener on one sheet asking about that sheet should not also hear the form it opened. The dismiss button of an nldd-top-title-bar inside it fires `dismiss`, which bubbles; this component catches that itself, closes and fires `close`. Listen to `close` alone, or one click runs your handler twice. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the sheet |
| `hide()` | Closes the sheet with a closing animation |

### `<nldd-shell>`

The required root shell of a Nederlandse Digitale Dienst application. Always contains a split view or an nldd-page as direct content. The document font comes from the package stylesheet (`@nldd/design-system/styles`), not from this component: it gives `body` the body font and content color as soon as a shell is on the page, inside `@layer reset` so any rule of your own wins. Import only the tokens (`/styles/theme-base`) and text you write in the light DOM keeps the browser default. Set background="tinted" to give the whole application a tinted background. All descendants read --context-background-color via --_shell-background-color automatically. Individual components can override locally with their own background attribute. The same background color is forced on `document.body` so that browser- chrome surfaces (iOS overscroll bounce, status bar, page-margin areas) blend with the app instead of revealing the user-agent's default white. Cleared when the shell disconnects. The app scrolls the DOCUMENT (root mode) or lets each `nldd-page` scroll inside its pane (nested mode). The mode is derived from the outermost horizontal split view: one column means the document scrolls, several columns mean the panes do. An app without such a split view is a single column at every width and therefore scrolls the document too. Nested scrolling would cost it the rubber-band and the collapsing browser toolbar on iOS for nothing. Set `--context-scroll-mode` on the `nldd-shell` itself to override the derived mode, in a media query when it differs by width; an inherited value loses from it. The shell reads it as it comes into the page and on a resize, so have it there before that. `nested` suits a screen whose sticky footer has to stay still: while the document scrolls, Safari bounces the footer along. In nested scroll mode `overscroll-behavior: none` is set on `document.documentElement` and `document.body` while the shell is connected. Combined with `overscroll-behavior: contain` on `nldd-page`'s scroll target, this prevents iOS rubber-band on the viewport when scroll gestures land outside an `nldd-page` (e.g. on a top-bar). In root scroll mode the document itself is the scroller, so this is lifted to let the native rubber-band happen, except while an nldd-messenger in view fills its page: the document has nothing to scroll then, and Safari would bounce the field along with it. Cleared on last disconnect.

**Related:** `<nldd-page>`.

**Rules** (`nldd lint`)

- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'base'\|'tinted'` | Background color (cascades to descendants) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for the application content |

**CSS properties**

| Property | Description |
| --- | --- |
| `--context-scroll-mode` | `root` while the document scrolls, `nested` while each page scrolls in its pane. Set it on the `nldd-shell` itself to override the derived mode |

### `<nldd-side-by-side-split-view>`

A horizontal split view with multiple equal panes side by side. The number of panes is set via the `panes` attribute. Each pane automatically gets a numbered slot: pane-1, pane-2, etc. Panes that do not fit the available width are automatically hidden, from right to left: `pane-1` is the last to go. Put the main content in `pane-1` and an inspector or detail in the last pane.

**Keywords:** master-detail.

**Related:** `<nldd-navigation-split-view>`, `<nldd-stacked-split-view>`, `<nldd-bar-split-view>`.

**Rules** (`nldd lint`)

- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Use a tinted background color (cascades to descendants) |
| `panes` | `number` | Number of panes (default: 2) |

**Slots**

| Slot | Description |
| --- | --- |
| `pane-1` | First pane |
| `pane-2` | Second pane |
| `pane-n` | Each subsequent pane based on the `panes` attribute |

### `<nldd-sidebar-section>`

A page section with a left sidebar alongside the main content. The sidebar stands on the left, and there is no way to put it on the right. It comes before the main in the source, so a keyboard and a screen reader reach it first; on the left, what you see follows that order on every width. On the right, a wide section would show the main first and then go back to the sidebar. WCAG does not forbid that, but W3C advises a focus order that follows what you see. On a narrow section the order already matches, with the button that opens the sheet under the title. It is also the same on every site that uses NLDD, so a visitor finds a table of contents in one place, whether they look or listen. Content that goes with the main but is no navigation, such as related links, goes under the main. - **Wide (section >= 1008px):** two columns. The sidebar is a sticky, scrollable box (max-width 320px) beside the main content. It takes the surface of the section around it and is edged by a divider line, so it reads as a block without drawing the eye away from the main. Its sticky top/bottom insets default to 16px; override with `sticky-top` / `sticky-bottom` so it clears other sticky page elements (e.g. a sticky header). - **Narrow (section < 1008px):** the sidebar collapses behind a sheet (a left panel on md+ viewports, a bottom sheet on mobile), and the host reflects a `collapsed` attribute. The consumer owns the trigger: place any chrome (a button, a chosen-filters bar, …) wherever you want, show it only while collapsed with `sidebar-section-only="collapsed"` on it, and call `show()` / `toggle()` to open the sheet. Bind `aria-expanded` via the `open`/`close` events. The sheet gets a sticky title bar by default, with the `sidebar-label` as title and a "Sluit" button. Replace it through the `sheet-top-title-bar` slot. A link in the sheet to a place on the page beside it, such as a row of a table of contents, closes the sheet first and then scrolls to that place and moves focus there, with a temporary tab stop as a skip link does. Left to the browser, the page would scroll under a sheet that is still open, and on closing the browser gives focus back to the trigger without scrolling to it, so focus ends up out of sight. A link that opens elsewhere (another page, a new tab, a modifier key, a `download`) or points into the sidebar itself is left alone, as is a click the consumer has already handled with `preventDefault()`. The address gets the fragment through `replaceState`, without a new history entry and without a `hashchange` event or a `:target` match: a router that listens for those does not see the jump. The sidebar content lives in `slot="sidebar"`. Its slot outlet moves between the box (expanded) and the sheet (collapsed) so there is a single, never-duplicated copy: the light DOM (and its state) is preserved across the switch. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page, not the viewport. A page in a narrow split-view pane collapses the sidebar to the sheet just like a narrow window, and the sidebar never stacks above or crowds the main. Set `no-collapse` to opt out: a narrow section then stacks the sidebar (full-width) above the main instead of using a sheet. A resize across the breakpoint switches a frame after it paints, so the old layout shows for one frame. Inherits block `padding` and `height` from PageSectionMixin.

**Keywords:** zijbalk.

**Related:** `<nldd-simple-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `filter-no-options-as-fields` (hint): Make the options rows of an nldd-list, with `checkbox` on the row: the whole row is the target and there is nothing to submit.
- `filter-sheet-needs-done` (hint): Set the sheet's close button to "Klaar" through `translations`: a filter works at once, so there is nothing to abort.
- `filter-sidebar-needs-skip-link` (hint): Put an nldd-skip-link above the filters, with an `href` to the results, so a keyboard user need not pass every filter.
- `filter-token-needs-dismiss` (hint): Set control="dismiss": each token is its own way back.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `sidebar-section-needs-label` (hint): Set `sidebar-label`: it names the sidebar and titles the sheet it becomes.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.
- `toc-heading-needs-id` (hint): Give every h2 an `id`, so the table of contents can jump to it.
- `toc-row-needs-location`: Set current-type="location": this row points at part of this page, and a screen reader otherwise calls it the current page.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `sidebar-section-only` | `'collapsed'\|'expanded'` | Set on anything inside the section, at any depth: shows that element only while the sidebar is a sheet (`collapsed`), such as the button that opens it, or only while it is a box beside the main (`expanded`), such as a heading the sheet's title bar repeats. Put it on an nldd-spacer next to such an element too, so the space goes with it. |
| `width` | `string` | Body max-width: 'full' removes the constraint; any CSS length overrides the default. |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `sticky-top` | `string` | Sticky top inset on lg (CSS length; default = 16px). |
| `sticky-bottom` | `string` | Sticky bottom inset on lg (CSS length; default = 16px). |
| `sidebar-label` | `string` | Accessible name for the sidebar (the aside landmark on lg and the sheet on sm/md). Default 'Zijbalk'. |
| `no-collapse` | `boolean` | Opt out of the sheet: a narrow section stacks the sidebar above the main instead of collapsing. `collapsed` then stays false. |
| `collapsed` | `boolean` | Read-only, reflected: true while the sidebar is a sheet (the section is narrower than lg). Target it via CSS to reveal sheet-only chrome. |
| `translations` | `object` | Override translation keys (sheet title fallback, dismiss label); unset keys fall back to Dutch. |
| `background` | `'base' \| 'inherit' \| 'tinted'` | — |
| `height` | `string` | — |
| `padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | — |
| `padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | — |
| `padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | — |
| `sm-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the sm range; wins there over the padding attributes without a breakpoint. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Main content |
| `sidebar` | Sidebar content (sticky box when expanded, a left/bottom sheet when collapsed). The box and the sheet add no padding of their own, so wrap the content in a padded container (e.g. nldd-container) for inset spacing. |
| `sheet-top-title-bar` | Replaces the sheet's default title bar (when collapsed). Empty falls back to an `nldd-top-title-bar` with the `sidebar-label` as title and a "Sluit" button. |
| `header` | Content above the columns |
| `footer` | Content below the columns |

**Events**

| Event | Description |
| --- | --- |
| `open` | The sidebar sheet opened. |
| `close` | The sidebar sheet closed. |
| `collapse-change` | The collapsed state flipped because the section's width crossed the lg breakpoint; `{ collapsed }`. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the sidebar sheet (collapsed only; no-op on lg). |
| `hide()` | Closes the sidebar sheet. |
| `toggle()` | Opens or closes the sidebar sheet (collapsed only). |

### `<nldd-simple-section>`

A basic section with responsive padding and gap. Contains optional header and footer slots. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page. Use one section per content block and repeat the section rather than building columns inside one: the section sets the reading width and the padding itself. For two columns there are nldd-one-half-one-half-section, nldd-two-thirds-one-third-section, nldd-one-third-two-thirds-section and nldd-sidebar-section. Give a section its surface with `background` instead of a background color of your own; that is how the components inside know which surface they are on.

**Keywords:** sectie.

**Related:** `<nldd-one-half-one-half-section>`, `<nldd-one-third-two-thirds-section>`, `<nldd-two-thirds-one-third-section>`, `<nldd-full-bleed-section>`, `<nldd-sidebar-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `section-no-own-columns` (hint): Swap the section instead of building columns in it, such as nldd-two-thirds-one-third-section.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface background ('inherit' default; 'base' and 'tinted' paint and cascade a surface). |
| `width` | `string` | Body max-width: 'full' removes the constraint so the section spans the full available width. Any CSS length (e.g. '480px') overrides the default max-width. |
| `height` | `string` | Minimum section height (any CSS length, e.g. '400px', '100dvh') (mirrors width, which sets the body max-width). |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `padding-block` | `string` | Block (top and bottom) padding override (token 0-96; '0' strips it). |
| `padding-top` | `string` | Top padding override. |
| `padding-bottom` | `string` | Bottom padding override. |
| `sm-padding-block` | `string` | Responsive block padding (sm/md/lg, also per edge: {sm,md,lg}-padding-{top,bottom}). |
| `horizontal-alignment` | `'left'\|'center'\|'right'` | Where the body's children sit across the body ('left' default). Use it to place something narrower than the body, such as a container with a max-width. |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Where the body's children sit down the section ('top' default). Only visible when the section is taller than its content. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Content above the main content |
| _(default)_ | Main content |
| `footer` | Content below the main content |

### `<nldd-spacer>`

Add explicit space between elements. Components here have no margins of their own: all whitespace is set by a spacer. A spacer is fixed space between two different things. For padding around an area, or the gaps between the children of one area, use `nldd-container` with `padding` and `gap` instead. A `gap` sets one distance for every child, which is right while the children are of one kind: a row of buttons, a set of cards, the fields of a form. Put different kinds under each other and the right distance differs per seam, so set each one where it happens with a spacer. A heading over a list is the common case: the space under the heading should be smaller than the space above it, which keeps the heading with what it labels. A gap cannot tell the two apart, and evening them out reads as a strip of loose lines. Use a single `size` attribute for whitespace that's the same at every viewport. Combine with `sm-size`, `md-size` and/or `lg-size` to override the size at specific breakpoints. A mobile-first cascade is intentionally avoided, so each breakpoint that needs a different value declares it explicitly: - `size` applies at every breakpoint that has no per-viewport override. - `sm-size` overrides at sm (max-width: 640px). - `md-size` overrides at md (641px–1007px). - `lg-size` overrides at lg (min-width: 1008px). Use `flexible` (in any of the four attributes) to fill the remaining space in a flex container.

**Keywords:** gap, whitespace, witruimte, ruimte.

**Related:** `<nldd-container>`, `<nldd-divider>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `string` | Base spacer size. 'flexible' or one of the fixed tokens (2–96). Default: '16'. |
| `sm-size` | `string` | Spacer size at sm breakpoint (max-width: 640px). |
| `md-size` | `string` | Spacer size at md breakpoint (641px–1007px). |
| `lg-size` | `string` | Spacer size at lg breakpoint (min-width: 1008px). |
| `direction` | `'horizontal'\|'vertical'\|'both'` | Direction: 'horizontal' \| 'vertical' \| 'both' (default: 'both') |

### `<nldd-split-view-divider>`

A divider line between panes in a split view. The divider runs from edge to edge in the direction perpendicular to the orientation. An optional drag handle indicates that the divider is draggable (future functionality).

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `orientation` | `'vertical'\|'horizontal'` | Orientation: 'vertical' \| 'horizontal' |
| `has-drag-handle` | `boolean` | Show a drag handle |

### `<nldd-stacked-split-view>`

A vertical split view with multiple stacked panes. The number of panes is set via the `panes` attribute. Each pane automatically gets a numbered slot: pane-1, pane-2, etc. Panes that do not fit the available height are automatically hidden.

**Keywords:** master-detail.

**Related:** `<nldd-navigation-split-view>`, `<nldd-side-by-side-split-view>`, `<nldd-bar-split-view>`.

**Rules** (`nldd lint`)

- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Use a tinted background color (cascades to descendants) |
| `panes` | `number` | Number of panes (default: 2) |

**Slots**

| Slot | Description |
| --- | --- |
| `pane-1` | First pane |
| `pane-2` | Second pane |
| `pane-n` | Each subsequent pane based on the `panes` attribute |

### `<nldd-two-thirds-one-third-section>`

A section with 2/3 main content on the left and a 1/3 sidebar on the right. The columns stand side by side on a page of 50rem (800px) or wider and stack below that, at the same width for every section with two columns. Padding and gap are responsive. Like every section it goes in an nldd-page, never in another section, and lays out by the width of that page.

**Related:** `<nldd-simple-section>`, `<nldd-one-half-one-half-section>`, `<nldd-one-third-two-thirds-section>`.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `hero-goes-first` (hint): Make nldd-hero the first section, which says what the site is for.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-no-own-background` (hint): Use `background` on the section: it cascades the surface to what is inside it.
- `title-needs-level` (hint): Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'inherit'\|'base'\|'tinted'` | Surface background ('inherit' default; 'base' and 'tinted' paint and cascade a surface). |
| `width` | `string` | Body max-width: 'full' removes the constraint so the section spans the full available width. Any CSS length (e.g. '480px') overrides the default max-width. |
| `height` | `string` | Minimum section height (any CSS length, e.g. '400px', '100dvh') (mirrors width, which sets the body max-width). |
| `grow` | `boolean` | Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow. |
| `padding-block` | `string` | Block (top and bottom) padding override (token 0-96; '0' strips it). |
| `padding-top` | `string` | Top padding override. |
| `padding-bottom` | `string` | Bottom padding override. |
| `sm-padding-block` | `string` | Responsive block padding (sm/md/lg, also per edge: {sm,md,lg}-padding-{top,bottom}). |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Where the shorter column sits next to the longer one ('top' default). Only where the columns stand side by side; stacked, they follow each other. |
| `sm-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `sm-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the sm range; wins there over `sm-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the md range; wins there over the padding attributes without a breakpoint. |
| `md-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `md-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the md range; wins there over `md-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-block` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top and bottom padding in the lg range; wins there over the padding attributes without a breakpoint. |
| `lg-padding-top` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Top padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |
| `lg-padding-bottom` | `'0' \| '10' \| '12' \| '16' \| '2' \| '20' \| '24' \| '28' \| '32' \| '4' \| '40' \| '44' \| '48' \| '56' \| '6' \| '64' \| '8' \| '80' \| '96'` | Bottom padding in the lg range; wins there over `lg-padding-block` and the padding attributes without a breakpoint. |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | Content above the columns |
| _(default)_ | Left column (2/3), alternative for slot="left" |
| `left` | Left column (2/3) |
| `right` | Right column (1/3) |
| `footer` | Content below the columns |

### `<nldd-window>`

A floating window based on the native <dialog> element, positionable through CSS values. Always modal. No header of its own: consumers use nldd-page with a sticky header inside for a title bar. The text of the nldd-top-title-bar in that header is also the window's accessible name. Open and close it with `open`, bound to your state together with the close event: the window clears `open` itself when the user closes it. show() and hide() do the same for code without a binding. Keep the window in the DOM rather than mounting it when it opens, or the animations are skipped.

**Keywords:** modal, overlay, venster.

**Related:** `<nldd-modal-dialog>`, `<nldd-sheet>`, `<nldd-popover>`, `<nldd-page>`.

**Rules** (`nldd lint`)

- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `window-needs-name`: No `accessible-label` and no nldd-top-title-bar with text inside. Screen readers will announce this window with a generic name. Give the title bar a text, or set `accessible-label`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `scheme` | `'inherit'\|'light'\|'dark'` | Color scheme (default 'inherit'). |
| `width` | `string` | CSS width (default: 640px) |
| `height` | `string` | CSS height (default: content height) |
| `centered` | `boolean` | Centers both axes on the viewport. Overridable per axis: `centered top="0"` is horizontally centered, top aligned. Mirrors CSS `place-items: center` with `align-items`/`justify-items` overrides. |
| `top` | `string` | CSS top position of the top edge (e.g. '0', '100px') |
| `right` | `string` | CSS right value |
| `bottom` | `string` | CSS bottom value |
| `left` | `string` | CSS left position of the left edge |
| `accessible-label` | `string` | Accessible name (aria-label). Unset, the window takes the text of the nldd-top-title-bar inside it, and without one the i18n default ('Venster'). Each window needs a unique, descriptive name, from either. |
| `no-light-dismiss` | `boolean` | A click on the backdrop does not close the window. For windows where dismissing by accident costs work: a process of several steps, a form with filled-in fields. Escape and the dismiss button keep working. |
| `open` | `boolean` | Whether the window is open. Set it to open or close the window, as an alternative to show() and hide(). The window clears it itself when it closes another way (Escape, the backdrop, the close button of its title bar), so bind it together with the close event. |
| `translations` | `object` | Override translation keys; unset keys fall back to the Dutch default. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Complete window content (e.g. nldd-page) |
| `notifications` | Where the notifications area lands while this overlay is open, so a notification is not left inert behind it. Filled by the package; leave it alone. |

**Events**

| Event | Description |
| --- | --- |
| `open` | When the window opens |
| `close` | When the window has fully closed. Does not bubble: overlays can sit inside each other, and a listener on one window should not also hear the form that opened it. The dismiss button of an nldd-top-title-bar inside it fires `dismiss`, which bubbles; this component catches that itself, closes and fires `close`. Listen to `close` alone, or one click runs your handler twice. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the window |
| `hide()` | Closes the window |

## Lists & tables

### `<nldd-cell>`

A generic cell for wrapping arbitrary content in a list item. Controls vertical alignment and sizing without imposing content opinions. For more than a line of text, such as paragraphs or markup, put an `nldd-rich-text` in it rather than loose text in the row. `vertical-alignment="center"` (default) stretches the cell to fill the full row height and centers its content within that space. Use `min-height` to set a minimum centered region. For strict top alignment without a minimum height, use `vertical-alignment="top"`.

**Rules** (`nldd lint`)

- `row-action-goes-in-segment` (hint): Use an nldd-list-item-segment, so the hover looks like the rest of the row and not like a surface on top of it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | 'full' \| 'fit-content' \| CSS length (e.g. '120px', '10rem'). Default: 'fit-content' |
| `min-width` | `string` | Minimum width as CSS length (e.g. '80px', '5rem') |
| `max-width` | `string` | Maximum width as CSS length (e.g. '200px', '20rem') |
| `min-height` | `string` | Minimum height as CSS length (e.g. '44px', '3rem') |
| `horizontal-alignment` | `'left' \| 'center' \| 'right'` | Horizontal alignment of slotted content (default: 'left') |
| `vertical-alignment` | `'top' \| 'center' \| 'bottom'` | Vertical alignment of slotted content (default: 'center') |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `row-header` | `boolean` | In an `nldd-table`, makes this cell the header of its row (role="rowheader" instead of "cell"). Semantics only: the cell looks the same. Ignored in a header row. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Default slot for any content (buttons, switches, icons, etc.) |

### `<nldd-description-cell>`

A cell component for displaying a title-description pair in lists. `vertical-alignment="center"` (default) stretches the cell to fill the full row height and centers its content within that space. Use `min-height` to set a minimum centered region. For strict top alignment without a minimum height, use `vertical-alignment="top"`. A cell of `width="full"` takes the room the row has left, but not less than 160px, so its text stays readable: about 20 characters. In a row too narrow for that the row runs wider than its box, which is the sign to hide a cell at that width (`hide-below`) or to combine two. In `nldd-table` the columns set the width, so a cell there has no floor. A `width="fit-content"` cell is as wide as its text on one line, and never narrower than its longest word. `min-width` always wins: `0` lets the cell shrink freely, so a long URL breaks; `min-content` keeps the longest word whole; `max-content` keeps the text on one line. A `max-width` below 160px lowers the floor with it. Text breaks at spaces and hyphens. A word wider than the cell breaks between two letters, without a hyphen. Set `hyphens` to break long words by syllable instead. The cell gives the element in a slot its font and color, and styles nothing inside it. For a link, code or bold text in the description, put an `nldd-text` in the slot, with a `<p>` in it: that brings the inline styles of nldd-text, in the text style of the cell. A `size`, `color` or `weight` on the nldd-text does nothing there.

**Rules** (`nldd lint`)

- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `text-slotted-style-no-effect` (hint): In a slot of a cell or nldd-identity, an nldd-text takes the text style of that place, so a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` of your own does nothing. Set `size`, `color` or `hyphens` on the cell.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | 'full' \| 'fit-content' \| CSS length (e.g. '200px', '20rem'). Default: 'full' |
| `min-width` | `string` | Minimum width: a CSS length (e.g. '80px', '5rem'), or `min-content` or `max-content`. Wins over the default floor, `width` and `max-width` |
| `max-width` | `string` | Maximum width as CSS length (e.g. '300px', '20rem') |
| `min-height` | `string` | Minimum height as CSS length (e.g. '44px', '3rem') |
| `vertical-alignment` | `'top' \| 'center' \| 'bottom'` | Vertical alignment (default: 'center') |
| `hyphens` | `boolean` | Breaks a word of at least 6 letters by syllable, with a hyphen, as `hyphens` on nldd-text does. Needs a `lang` on the page (`lang="nl"` on `<html>`): without one the browser does not hyphenate, and a long word still breaks between two letters. Reaches the text in the two slots, an `nldd-text` in them too, which takes the text style of the cell. |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `row-header` | `boolean` | In an `nldd-table`, makes this cell the header of its row (role="rowheader" instead of "cell"). Semantics only: the cell looks the same. Ignored in a header row. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| `title` | The label displayed above the description |
| `description` | The description content |

### `<nldd-icon-cell>`

A cell component for displaying icons in lists with configurable alignment and size. Set `icon` to render an `nldd-icon` by name, or slot custom content as an escape hatch for non-standard iconography.

**Rules** (`nldd lint`)

- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `row-link-needs-chevron` (hint): End the row with an nldd-icon-cell with icon="chevron-right", which says there is more behind it without the word "openen".
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content' \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'critical'` | Color variant of the icon (default: 'content') |
| `size` | `'16'\|'20'\|'24'\|'32'` | Size: '16' \| '20' \| '24' \| '32' (default: '24') |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Vertical alignment: 'top' \| 'center' \| 'bottom' (default: 'center') |
| `icon` | `string` | Icon name (renders `<nldd-icon>`). Content in the default slot wins. |
| `disclosure` | `boolean` | Marks this icon as the chevron of a row or segment that opens and closes: the row turns it with `expanded`. |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Custom icon content, for iconography outside the icon set. Wins over `icon`. |

### `<nldd-list>`

A container for `nldd-list-item` elements. The `type` attribute switches the list's a11y role and behavior: - `list` (default): `role="list"`, items `role="listitem"`. Reorderable allowed. - `radiogroup`: `role="radiogroup"`, for a set of `nldd-list-item radio` rows: one choice, laid out as rows so each option can carry a count or a second line. The rows step out of the accessibility tree themselves (`role="none"`), so the radios are the group's own children. The arrows move focus here and activation checks, rather than the selection following focus as it does in `nldd-radio-button-group`. - `tree`: `role="tree"`, items `role="treeitem"`. Branch rows put their child rows in their own `slot="children"`, which the item renders as a `role="group"`. Level, position and set size are NOT authored: the nesting represents the hierarchy, so assistive technology derives them. A branch row must carry `expanded`; the group is hidden while it is false. Visual indentation is the consumer's: repeat a spacer-cell per level. Comes with its own keyboard, see "Tree" below. - `navigation`: host `role="navigation"`, items with `selected` get `aria-current="page"` on their inner `<a>` or `<button>`. Sub-pages go in their parent row's `slot="children"`, which the item renders as a list inside the list item, so a screen reader hears the level and how many there are. They are always shown and the arrows walk them like any other row; a spacer-cell alone indents but says nothing. Visual indentation is still the consumer's. - `form`: rows that are not actions themselves: the controls inside them are. A row of a label and a field, a switch, a menu button, or a value you cannot change at all. Semantically the same as `list` (`role="list"`, `role="listitem"`), and everything visual is unchanged; what falls away is the keyboard of a list you walk through. No arrow navigation, so no promise of it either, and no tab stop on the row: Tab goes straight to the controls, in source order, the way it does in any form. Rows that ARE actions (`href`, `button`, `checkbox`, or a segment) contradict that and warn in development. SwiftUI draws the same line between `List` and `Form`, for the same reason. - `listbox`: the results of an nldd-search: `role="listbox"`, items `role="option"`. The search moves the active option and follows it; the list has no keyboard of its own, so it only works in an nldd-search. Selection state is consumer-managed: the list never mutates `selected` itself. A list you walk through answers to the arrow keys, and there is no attribute to switch that on. Whether the keys do something is not a property of one list: it is what a reader may assume about all of them, and a per-list setting made that unknowable from the outside. It follows the type, which you can see before you touch a key. - ArrowUp / ArrowDown: move focus between the rows there is something to do with. A row of nothing but text is skipped, because focus that leads nowhere is a dead end. - Home / End: the first / last of those rows. - Tab: the list is ONE tab stop, so Tab moves past it rather than through it. Within the current row Tab walks that row's own controls: a chevron beside a checkbox, a menu button at the end. The same controls in the other rows are held out of the tab order (`tabindex="-1"`, or `no-tab` on a design-system control that keeps its tab stop in its own shadow root), and so are this row's once focus leaves the list, so tabbing back in lands on the row again. - Escape: out of a control the row holds, back onto the row. One level up, where Shift+Tab is one step back. On the row itself the list claims nothing, so Escape carries on to whatever holds the list, and a control showing a menu keeps the first press for closing that menu. While focus sits in a control a row holds, the list stands down: those keys are the control's, and a list that took them anyway would pull focus out of a combo box or a text field mid-word. What the row IS (its own link, button or segments) keeps answering here. Arrows move focus only; selection stays consumer-managed. Three types answer differently, and all three say so on screen before you touch a key: a listbox is walked from the field of the nldd-search around it, a reorderable list moves rows with the arrows, and a form has no rows to move between at all. A tree adds to that keyboard, and counts the rows of an open branch as part of the order the arrows walk: - ArrowRight: opens a closed branch; on an open one it steps to its first child. - ArrowLeft: closes an open branch; on a leaf it steps out to the parent row. - Enter: follows the row (its own link or button, or on a segmented branch the first action that is not the chevron). A branch with only a chevron folds instead. - Space: open and close, the same as Right and Left. Only while focus sits on the row itself: a row that is its own control, and a segmented action you tabbed into, handle both keys themselves. Opening and closing runs through the row's own disclosure control: the segment marked `disclosure`, or the row itself when it is a button. The list activates that control rather than writing `expanded`, so the state keeps being set in one place: the consumer's handler. A row that is a link is never activated this way, since that would navigate away. The tree is one tab stop. Focus lands on the row itself when the row has no control of its own, because that is where `treeitem` sits and it makes assistive technology announce the row rather than a button inside it. Tab then walks the controls of THAT row (a chevron beside a checkbox, say) and leaves the list after the last one. A deliberate deviation: strictly speaking a row with several controls is a `treegrid`, not a `tree`. We keep the tree semantics (level and set size are what matters here, not rows and columns) and borrow the "Tab within the row" behavior from the grid pattern. Should a tree with real columns come up, that is when `treegrid` earns its own type. On reorder (type="list" + reorderable), the list dispatches `reorder` with `fromIndex` / `toIndex` and expects the consumer to mutate the DOM (or their data model that renders the DOM). Focus is restored to the moved item's drag handle via a single `requestAnimationFrame`. This assumes the consumer reorders **synchronously** in the event handler. Async renderers (React, Vue, …) that update the DOM on a later tick will miss the focus restore and should manage focus themselves after their render commits.

**Keywords:** disclosure, tree, lijst, uitklappen, selected, current.

**Related:** `<nldd-table>`, `<nldd-collection>`.

**Rules** (`nldd lint`)

- `list-arrow-navigation-no-effect`: `arrow-navigation` is the default now and the attribute does nothing; remove it.
- `list-box-renamed`: `box` is now `box-tinted`. Rename it here and on every other nldd-list.
- `list-form-no-action-rows`: type="form" says the rows are not actions and the controls inside them are, so its rows carry no keyboard of their own. This one is a link, a button, a checkbox or a set of segments. Use type="list" for rows you activate, and put the action in a cell if it belongs to a form row.
- `list-item-children-needs-tree`: `slot="children"` nests rows, which only carries meaning in an nldd-list with type="tree" or type="navigation". Elsewhere the group has no owner and assistive technology cannot read the hierarchy.
- `list-item-control-no-own-tab-stop`: A control in a list-item keeps its tab stop in its own shadow root and has no `no-tab`, so the row cannot take it out of the tab order and the arrow keys skip that row. If the rows of this list are not actions themselves, it is a form: set type="form" and the roving falls away. Otherwise give the component `no-tab`, or wrap the control in an nldd-list-item-segment.
- `list-item-needs-list`: nldd-list-item needs a parent nldd-list, which gives the row its type and keyboard behaviour.
- `list-item-segment-no-control-in-listbox`: A segment in a type="listbox" list renders as a plain container: an `option` may not contain interactive descendants. Move the segment out of the listbox, or drive selection from the option itself.
- `list-listbox-needs-search`: A `type="listbox"` list has no search field or keyboard of its own. Put it in an nldd-search, which finds and follows its options.
- `list-needs-empty-slot`: No items and nothing in [slot="empty"], so the list renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.
- `list-needs-name` (hint): Give the list an `accessible-label` that says what is in it, so several of them on a page can be told apart.
- `list-needs-no-results-slot`: Every item is hidden and nothing is in [slot="no-results"], so the list renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.
- `list-no-hidden` (hint): Leave the list in place and fill `slot="empty"` and `slot="no-results"`: hidden, the empty state goes with it.
- `list-reorderable-no-effect`: `reorderable` is only valid when type="list", and is ignored here.
- `navigation-no-vague-label` (hint): Name the subject or the goal instead, such as "Ondersteuning" for "Service", so nobody has to guess what is behind it.
- `row-action-goes-in-segment` (hint): Use an nldd-list-item-segment, so the hover looks like the rest of the row and not like a surface on top of it.
- `row-link-needs-chevron` (hint): End the row with an nldd-icon-cell with icon="chevron-right", which says there is more behind it without the word "openen".
- `row-navigation-no-heading` (hint): Use the `text` of an nldd-text-cell: a row is not a heading.
- `toc-heading-needs-id` (hint): Give every h2 an `id`, so the table of contents can jump to it.
- `toc-row-needs-location`: Set current-type="location": this row points at part of this page, and a screen reader otherwise calls it the current page.
- `variant-renamed`: The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'simple'\|'box-tinted'\|'box-base'` | Visual style (default 'simple'): `simple` is a plain vertical strip with no chrome, the two `box` values a framed card with rounded corners, fill and inset border ring. `box-tinted` for a list on a plain page, `box-base` for one on an already-tinted parent (the border ring gets +2 palette steps so it still reads against a card-on-card) |
| `dividers` | `'always'\|'on-touch'\|'never'` | When to draw the lines between the items (default 'always'). `on-touch` draws them only where the primary input is touch, under `(pointer: coarse)`: a pointer has the hover highlight to tell one row from the next and a finger has nothing, so the line earns its place in the one case and is clutter in the other. `never` hides them everywhere |
| `reorderable` | `boolean` | Enables drag-to-reorder and shows the items' reorder handles. Only valid with `type="list"`; there the arrow keys move rows instead of focus. |
| `accessible-label` | `string` | Accessible name: of the list in `type="list"`, of the group of results in `type="listbox"`, and of the navigation landmark in `type="navigation"`, so several navigation lists on a page can be told apart. Falls back to the i18n default. An `aria-label` or `aria-labelledby` set on the element itself wins. |
| `type` | `'list'\|'navigation'\|'listbox'\|'tree'\|'form'\|'radiogroup'` | A11y role and behavior (default 'list'). See the docblock above. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | List items (`nldd-list-item`) |
| `toolbar` | Controls above the items (filters, sort, counts, view toggles). Available for every type; collapses when empty. |
| `empty` | Shown when the list has no items at all. Empty by default: what an empty list should say is the app's to write, so put an `nldd-inline-dialog` here. There is nothing to search or filter in a list with no rows, so a `[slot="toolbar"]` is hidden along with them, and an unfilled slot takes the whole list off the page. A list that fetches its rows is in this state until they arrive: put an `nldd-inline-dialog variant="loading"` here to hold the place rather than have the controls appear a moment later. |
| `no-results` | Shown when the list has items but every one of them is `[hidden]`, which is what consumer-driven filtering leaves behind. A different state from `empty` and a different sentence: here the `[slot="toolbar"]` stays, because it is the way back to the rows. Falls back to `[slot="empty"]` when not given. |

**Events**

| Event | Description |
| --- | --- |
| `reorder` | Reorderable `type="list"`: `{ fromIndex, toIndex }` on drop |

### `<nldd-list-item>`

A row within an `nldd-list`. Renders as a link when `href` is set, as a checkbox when `checkbox` is set, as a button when `button` is set, or as a plain container otherwise. All cells and segments share one flat slot, in source order. With one action, make the row itself the control (`href`, `button`, `checkbox` or `radio`): the whole row is then one hit area. With two or more, give each its own `nldd-list-item-segment` and leave the row without an action of its own. Both at once nests a control inside a control, and the item warns about that in development. Two rules govern every row: 1. State fills always paint the WIDENED row geometry (the row box extended by the indicator inline inset on both sides), whether or not the row is interactive. Paint never differs between a selected plain row and a selected interactive row. 2. The widened strip belongs to the ROW, never to a segment. A row with any action (its own `href`/`button`/`checkbox`, or a slotted segment) pulls itself outward (`is-interactive` host class → negative inline margin) and pads the row block back by the same amount, so content stays on the grid. A row-wide action owns that padding itself, making the whole widened box one hit area; slotted segments stay in the grid, so their footprint is position-independent and tree columns line up at any depth. By default the divider starts at the row's first text or title cell, so the line lands on the words rather than on whatever leads up to them: an icon, an avatar, a checkbox, or the spacers a tree indents with. Rows of different shapes then still line their dividers up with each other, and a tree's dividers step inward with its indentation. Text inside an `nldd-list-item-segment` counts as the row's content, and the marker is that text cell rather than the action: the action carries its own inline padding, so its edge sits before the words. A row with no text or title cell keeps the full content width. Mark a cell with `divider-start` and/or `divider-end` to place it yourself instead. An explicit marker replaces the derived one entirely, so `divider-start` on the leading cell restores the full-width line. Multiple markers resolve as the union: first `divider-start` through last `divider-end`. A start past the last end is an authoring error: the item DEV-warns and falls back to the full content width. A branch row can disclose its children in two ways: a dedicated `nldd-list-item-segment[disclosure]` segment (only the chevron is clickable), or the row itself as the control (`button` + `expanded`, the whole row toggles). In the second case, mark the chevron's `nldd-icon-cell` with `disclosure` and the row turns it with `expanded`. That is the same affordance, without having to trade a clickable row for a turning chevron. `checkbox` makes the WHOLE row the control: the inner action becomes a `role="checkbox"` button carrying `aria-checked`, it toggles `checked` on activation and fires `change`. Slot an `nldd-checkbox decorative` (or any glyph) before the text: it only shows the state, since the row already conveys role and state, and a second focusable control would double the tab stops. Do NOT nest a real `<input type="checkbox">` in the action: interactive content inside a `<button>` is invalid HTML and AT announces the button, not the checked state. A `<label>` variant is not offered for the same reason it cannot work: label-to-input association walks the DOM tree, and a slotted input is not a descendant of a label in the shadow root. When it renders as a link, `target` and `rel` are forwarded to the inner `<a>` (e.g. `target="_blank" rel="noopener noreferrer"`). With `target="_blank"` the item also injects a visually hidden "opens in new tab" announcement for assistive technology (WCAG 2.1 SC 3.2.2), and an `href` to another website a visually hidden "andere website". An `nldd-icon-cell` with `external-link` is only the picture of that; the row says it either way. The item synchronizes its ARIA with its parent `nldd-list`'s `type`: - `list` parent → `role="listitem"` - `navigation` parent → `role="listitem"` + `aria-current` on the inner `<a>` / `<button>` when `current` or `selected`, with `current-type` as its value (`page` unless set) - `listbox` parent → `role="option"` + `aria-selected` reflecting `selected`. The nldd-search around it marks the active option (separate from `selected`), and points its field's `aria-activedescendant` at it.

**Keywords:** disclosure, rij, uitklappen, selected, current.

**Rules** (`nldd lint`)

- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `filter-sheet-needs-done` (hint): Set the sheet's close button to "Klaar" through `translations`: a filter works at once, so there is nothing to abort.
- `filter-sidebar-needs-skip-link` (hint): Put an nldd-skip-link above the filters, with an `href` to the results, so a keyboard user need not pass every filter.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `list-form-no-action-rows`: type="form" says the rows are not actions and the controls inside them are, so its rows carry no keyboard of their own. This one is a link, a button, a checkbox or a set of segments. Use type="list" for rows you activate, and put the action in a cell if it belongs to a form row.
- `list-item-children-needs-tree`: `slot="children"` nests rows, which only carries meaning in an nldd-list with type="tree" or type="navigation". Elsewhere the group has no owner and assistive technology cannot read the hierarchy.
- `list-item-divider-invalid`: `divider-start` lies past the last `divider-end`, so the divider falls back to the full content width.
- `list-item-expanded-navigation-no-effect`: `expanded` does nothing on a row with sub-pages in an nldd-list with type="navigation": they are always shown, so the attribute is ignored. Use type="tree" for sections that fold away.
- `list-item-expanded-needs-control`: `expanded` needs somewhere to live: make the row interactive (href, button or checkbox), or mark the segment that does the disclosing with `disclosure`.
- `list-item-label-needs-title`: `accessible-label` does not start with what the row shows. The label replaces the row's text for assistive technology, so someone who says the visible words to voice control finds nothing (WCAG 2.5.3). Start the label with the title, or leave it off and let the row's text be the name.
- `list-item-needs-list`: nldd-list-item needs a parent nldd-list, which gives the row its type and keyboard behaviour.
- `list-item-no-bare-text`: Bare text sits directly in a row. Wrap it in a cell, or it gets none of the typography, size and alignment, and falls back to the browser's button font in a clickable row.
- `list-item-no-nested-control`: A control sits in a row that is its own control (href, button, checkbox or radio). A control inside a control is invalid HTML and doubles the tab stop. With more than one action, give each its own nldd-list-item-segment and leave the row without an action.
- `list-item-no-other-children`: A row takes cells and segments. Anything else sits outside its layout.
- `row-action-goes-in-segment` (hint): Use an nldd-list-item-segment, so the hover looks like the rest of the row and not like a surface on top of it.
- `row-checkbox-needs-decorative` (hint): Set `decorative`: the row is the checkbox, and this one only shows its state.
- `row-link-needs-chevron` (hint): End the row with an nldd-icon-cell with icon="chevron-right", which says there is more behind it without the word "openen".
- `row-max-one-control`: A row is one control: keep one of `href`, `button`, `checkbox` and `radio`.
- `row-navigation-no-heading` (hint): Use the `text` of an nldd-text-cell: a row is not a heading.
- `row-no-control-around-segments`: Move the `href` or `button` to a segment: both together put a control in a control.
- `status-dot-needs-decorative` (hint): Set `decorative` on the dot and put the word next to it in an nldd-text-cell: the word carries the meaning.
- `toc-row-needs-location`: Set current-type="location": this row points at part of this page, and a screen reader otherwise calls it the current page.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'` | Row size (default: 'md'). Pushed onto the cells whose `size` means the same scale (nldd-text-cell, nldd-reorder-handle-cell), so it is written once per row instead of once per cell. A size set on the cell itself wins. Cells where `size` means something else (pixels on nldd-icon-cell / nldd-spacer-cell, a heading scale on nldd-title-cell) are left alone. |
| `button` | `boolean` | Renders the item as a `<button>`. Last of the three: `href` and `checkbox` both win over it. |
| `checkbox` | `boolean` | Makes the whole row a `role="checkbox"` control. Wins over `button`, loses to `href`. |
| `radio` | `boolean` | Makes the whole row one radio of a group: the action becomes a `role="radio"` button carrying `aria-checked`, and activation sets `checked` (never clears it) and fires `change`. Put the rows in an `nldd-list type="radiogroup"`, which is what makes them a set. Wins over `button`, loses to `href` and `checkbox`. The arrow keys move focus without checking, where a native radio group and `nldd-radio-button-group` check as they go: a row can carry more than a label, so stepping past one should not commit it. |
| `expandable` | `boolean` | The row opens something, also while it is closed: without `expanded` it says "collapsed" instead of nothing. This is how markup writes a closed disclosure, since an attribute can only be there or not. A row with children in a tree already is one. |
| `accessible-label` | `string` | Accessible name of the row's action (its link, button, checkbox or radio), for a row whose text does not say enough on its own. It replaces the content of the whole row for assistive technology, the supporting text and a status included, so set it only when the row has no text of its own, or put everything that matters in it. Start it with the row's visible title, so voice control finds the row by the words on screen (WCAG 2.5.3); development warns when it does not. The hint for another website or a new tab is added to it. |
| `current-type` | `'page'\|'step'\|'location'\|'date'\|'time'\|'true'` | The `aria-current` value a `current` or `selected` row puts on its action in a `navigation` parent (default 'page'). Use 'location' for a table of contents, whose rows point at sections of the page you are on. |
| `selected` | `boolean` | Marks the item as selected: it is one of the rows you picked. Selection is consumer-managed; the list never sets it. In a `navigation` parent it puts `aria-current` on the inner action, with `current-type` as its value; in a `listbox` parent it drives `aria-selected`. |
| `checked` | `boolean` | Checked state of a `checkbox` or `radio` row. A checkbox row toggles it on activation, a radio row only ever sets it |
| `expanded` | `boolean` | Disclosure state. Drives the `children` group's visibility AND supplies `aria-expanded`, to the row's own control when the row is interactive, or to the segment marked `disclosure`. Written once either way; the item DEV-warns when there is nowhere for it to live. |
| `current` | `boolean` | Marks the item as the one you are on: the page a menu row points at, the record a list has open. Exactly one row in a list carries it, where `selected` may be on many. It paints like `selected` at rest, a quiet fill on purpose: the page itself says where you are, in its title, heading and breadcrumb, so the fill is an extra that should not pull attention from the content, and an automated check that flags its contrast is expected. The fill alone stays under 3:1 (1.3:1 in light, 1.5:1 in dark), so a WCAG audit fails 1.4.1 and 1.4.11 on it unless the place also shows another way, such as in the page title or the breadcrumb. A table of contents that follows the scroll, as in the article page pattern, has no such other sign: expect the finding there, and name it as a deviation in the accessibility statement. It takes the highlighted fill while focus is anywhere in the row, including inside a nested `nldd-list-item-segment`, which is what a segmented row needs: the focus never reaches the row's own control, because there is none. In a `navigation` parent it puts `aria-current` on the inner action, with `current-type` as its value. On a segmented row set it on the segment that holds the link instead: the row reads `current` off its own segments and paints itself, so it is written once, where `aria-current` belongs. |
| `href` | `string` | Renders the item as an `<a>` with this URL. Wins over `checkbox` and `button`; without any of the three the item is a plain container with no action. |
| `target` | `string` | Link target forwarded to the `<a>` (e.g. '_blank'); only applies with `href`. With '_blank' a visually hidden "opens in new tab" announcement is added for assistive technology. An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel forwarded to the `<a>`, only with `href`; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `disabled` | `boolean` | Switches the row's own control off: a `button` or `checkbox` row stops responding and dims, a `href` row gets `aria-disabled` and its click is blocked (a link cannot be disabled natively). A row without a control of its own has nothing to switch off, and segments carry their own `disabled`. The arrow keys skip a disabled row. |
| `divider-start` | `boolean` | The divider starts at this cell instead of at the row's first text or title cell. On the leading cell it restores the full-width line. |
| `divider-end` | `boolean` | The divider stops after this cell. With several markers the line runs from the first start to the last end. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Cells and segments, in source order. Anything else, bare text included, gets none of a cell's typography, size and alignment, and warns in development. |
| `children` | Child rows of this row, in an `nldd-list type="tree"` or `type="navigation"`. In a tree they render as a `role="group"` below the row, hidden while `expanded` is false. In a navigation list they are the sub-pages: a `role="list"` inside this list item, always shown, and without the tree's keyboard. For sub-pages that fold away, use a tree. Either way the nesting IS the hierarchy, so a screen reader reads the level from it and nothing is authored. The group has no styling of its own: repeat a spacer-cell per level to indent, or show depth some other way. |

**Events**

| Event | Description |
| --- | --- |
| `change` | On a `checkbox` row after it toggles, and on a `radio` row when it becomes checked; detail: { checked: boolean } |

### `<nldd-list-item-segment>`

A segment inside an `nldd-list-item`: it groups a run of cells and makes just that run clickable. Use it when a row needs more than one segment: a tree row whose chevron expands while the label toggles a checkbox, or a row that navigates with a separate button beside it. Put it in the row where its cells would go: the item has one flat slot, and a segment takes the place of the cells it covers. Where the divider starts or stops is marked on the cells themselves (`divider-start` / `divider-end`), not by the slot a segment sits in. A row is EITHER row-level interactive (`href` / `button` / `checkbox` on the `nldd-list-item`) OR segmented (one or more of these). Both at once nests a control inside a control, which is invalid HTML; the item DEV-warns. Unlike the row-wide action this does not bleed outward: a segment sits between siblings, so an outward inset would overlap them. It owns its inline padding and never drops below the row's control size, so an icon-only one still meets the WCAG 2.5.8 target size. Do not add spacer cells inside it for room or hit area, because that doubles the space. In a `type="listbox"` list the segment renders as a plain container (no control, not focusable) and DEV-warns: an `option` may not contain interactive descendants. The cells render unchanged, so nothing shifts.

**Keywords:** current.

**Rules** (`nldd lint`)

- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `list-form-no-action-rows`: type="form" says the rows are not actions and the controls inside them are, so its rows carry no keyboard of their own. This one is a link, a button, a checkbox or a set of segments. Use type="list" for rows you activate, and put the action in a cell if it belongs to a form row.
- `list-item-segment-disclosure-needs-button`: Add `button`: `disclosure` only marks which control opens the branch, and without it there is no hover, focus or keyboard.
- `list-item-segment-expanded-no-effect`: `disclosure` takes aria-expanded from the row, so a screen reader never hears the `expanded` on this action. Drop one of the two.
- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `list-item-segment-no-control-in-listbox`: A segment in a type="listbox" list renders as a plain container: an `option` may not contain interactive descendants. Move the segment out of the listbox, or drive selection from the option itself.
- `list-item-segment-no-vague-label` (hint): Name the row in the label, such as "Acties voor Dossier D-318": in twenty rows this says the same thing twenty times.
- `row-no-control-around-segments`: Move the `href` or `button` to a segment: both together put a control in a control.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `'fit-content'\|'full'` | `full` lets the segment grow to fill the row (default: 'fit-content') |
| `button` | `boolean` | Renders the segment as a `<button>`. Last of the three: `href` and `checkbox` both win over it. |
| `checkbox` | `boolean` | Makes the segment a `role="checkbox"` control. Wins over `button`, loses to `href`. |
| `expandable` | `boolean` | The segment opens something, also while it is closed: without `expanded` it says "collapsed" instead of nothing. This is how markup writes a closed disclosure, since an attribute can only be there or not. |
| `disclosure` | `boolean` | Marks the segment as the row's disclosure control: `aria-expanded` comes from the parent item's `expanded`, so the state lives in one place. A slotted `nldd-icon-cell` rotates a quarter turn while the row is open, as a `chevron-right` before the row's content does in a tree; a `chevron-down` flips to point up, as on every other disclosure, which suits a chevron at the end of the row |
| `popup-type` | `'menu'\|'listbox'\|'dialog'\|'tree'\|'grid'` | Type of popup this segment opens: 'menu' \| 'listbox' \| 'dialog' \| 'tree' \| 'grid'. Becomes aria-haspopup on the control and makes aria-expanded permanent, so a row of identical "more" segments says what it opens before anything is open. An nldd-menu or nldd-popover anchored here sets it itself from the first render. |
| `popovertarget` | `string` | ID of a popover this segment toggles, looked up in the tree of the segment; the inner button gets the element. The IDL counterparts `popoverTargetElement` and `popoverTargetAction` work across shadow boundaries, as on nldd-icon-button. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`. |
| `accessible-label` | `string` | Accessible name for the control. Set it when the segment holds only an icon, or when the cell text does not describe the action. |
| `current-type` | `'page'\|'step'\|'location'\|'date'\|'time'\|'true'` | The `aria-current` value of a `current` segment (default 'page'). Use 'location' for a table of contents, whose rows point at sections of the page you are on. |
| `checked` | `boolean` | Checked state of a `checkbox` segment; it toggles on activation |
| `expanded` | `boolean` | Disclosure state, reflected as `aria-expanded` on the control, and painted: the segment stays lit a step above hover for as long as what it opened is on screen, so a menu reads as hanging off this row rather than floating over the list. Set it on the segment that opens something (a tree row's chevron, a menu). Leave it off entirely when the segment discloses nothing: an absent attribute emits no aria-expanded. |
| `current` | `boolean` | Marks the segment as the current one, with `aria-current` set to `current-type`. The row it sits in paints itself as the current row from it, so on a segmented row this is the only place it has to be set. |
| `href` | `string` | Renders the segment as an `<a>` with this URL. Wins over `checkbox` and `button`. |
| `target` | `string` | Link target forwarded to the `<a>`; only applies with `href`. With '_blank' a visually hidden "opent in nieuw tabblad" announcement is added. An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. With `accessible-label` the hint goes into the label. |
| `rel` | `string` | Link rel forwarded to the `<a>`, only with `href`; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `disabled` | `boolean` | Switches the segment off: a `button` or `checkbox` segment stops responding and dims, a `href` segment gets `aria-disabled` and its click is blocked (a link cannot be disabled natively). The arrow keys skip a row whose only segment is off. |
| `divider-start` | `boolean` | The row's divider starts at this cell instead of at its first text or title cell. |
| `divider-end` | `boolean` | The row's divider stops after this cell. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The cells that belong to this segment |

**Events**

| Event | Description |
| --- | --- |
| `change` | On a `checkbox` segment after it toggles; detail: { checked: boolean } |

### `<nldd-reorder-handle-cell>`

The grip that drags its row in a `reorderable` nldd-list, by pointer or with the arrow keys. Always vertically centered and sized to fit the handle. It carries `reorder-handle` by itself, so it shows only while the row is `reorderable` and needs nothing else:

```html
<nldd-list reorderable>
  <nldd-list-item>
    <nldd-reorder-handle-cell></nldd-reorder-handle-cell>
    <nldd-text-cell text="Item"></nldd-text-cell>
  </nldd-list-item>
</nldd-list>
```

Any other cell becomes the grip with `reorder-handle`, such as an nldd-cell with a control of your own.

**Keywords:** drag handle.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'sm'\|'md'` | Handle size: 'sm' \| 'md' (default: 'md') |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch. Sets the handle's accessible label. |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |

### `<nldd-spacer-cell>`

A cell component that provides fixed horizontal spacing within list items.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'2'\|'4'\|'6'\|'8'\|'10'\|'12'\|'16'\|'20'\|'24'\|'28'\|'32'\|'40'\|'44'\|'48'\|'56'\|'64'\|'80'\|'96'` | Spacer size in pixels: '2' \| '4' \| '6' \| '8' \| '10' \| '12' \| '16' \| '20' \| '24' \| '28' \| '32' \| '40' \| '44' \| '48' \| '56' \| '64' \| '80' \| '96' (default: '16') |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

### `<nldd-step-cell>`

A cell that draws steps under each other in an `nldd-list`: a vertical track with a dot per row, colored by how far along each step is. It is the vertical counterpart of `nldd-step-bar`, with the same `status` values. Other systems call this a stepper, a progress list or a timeline. The row's block padding belongs to the cell itself (via `--context-cell-padding-block`), so the line spans the cell's own box edge to edge and consecutive steps connect without gaps. By default the dot is small and empty, for steps without a number, such as the moments in the history of a case. With `size="md"` it grows big enough for a number or an icon. The size belongs to the lane rather than to the content: every dot in a list is the same size, or the track would jump. The dot says how far along a step is in color and shape only, so the cell also says it in words, as hidden text in front of the row: "Afgerond", "Huidige stap" or "Nog te doen", the same words as `nldd-step-bar`. A screen reader then hears "Afgerond, Je woning" for a link row, and the row needs no visible status of its own. Set `accessible-label` for a row where another word fits, such as "Afgewezen", and `decorative` where the word adds nothing: the row shows the status as text, or the rows are events and not steps. What stands in the dot, `text`, `icon` or what is slotted, is hidden from assistive tech: the list already says where a row is. A `level="none"` row is not a step and says nothing.

**Keywords:** current.

**Related:** `<nldd-step-bar>`.

**Rules** (`nldd lint`)

- `row-link-needs-chevron` (hint): End the row with an nldd-icon-cell with icon="chevron-right", which says there is more behind it without the word "openen".
- `step-cell-content-no-effect`: `text` and `icon` only fit in a full dot on a wide track (`size="md"` with `level="major"`); they are not shown here.
- `step-cell-marker-offset-invalid`: `marker-offset` is not a CSS length or percentage, so the dot falls back to `vertical-alignment`. Use a length such as "1rem" or a percentage such as "25%".
- `step-cell-variant-renamed`: The `variant` attribute is now `level`. Rename it here and on every other nldd-step-cell.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `level` | `'major' \| 'minor' \| 'none'` | What stands in the lane: a whole dot (`major`, the default), a smaller one for a row that belongs under the one above it (`minor`), or nothing at all (`none`) for a row that carries what a step holds rather than being a step. A `none` row keeps its `size` and its `status`, so it stays in the same lane and the track runs on in the right color |
| `status` | `'past' \| 'current' \| 'future'` | How far along this row is (default 'past'); the same values as `nldd-step-bar-item`. It colors the dot and the track around it: covered above where you are, still ahead below |
| `size` | `'sm' \| 'md'` | How wide the lane is and so how big the dot: `sm` (default, 16px) for steps without a number, `md` (24px) where a number or an icon has to fit. Every row in one list takes the same size, or the track jumps |
| `line` | `'auto' \| 'top' \| 'bottom' \| 'both' \| 'none'` | Which halves of the track you have covered, when `status` and `direction` get it wrong (default 'auto', which is what those two say). The halves you name are drawn as covered and the other one as still ahead, so `none` covers neither. Which halves are drawn at all stays with `position`, except that naming a half draws it: `line="both"` on a `first` row draws one above too. A row that opens a group of its own is the case for `both`, since the going carries on below it. A `level="none"` row has one line rather than two halves, and no point where a fill could change over, so there the status colors the whole of it and `line` overrules the whole of it. On a `current` row that leans the way the timeline runs: what belongs to a point usually comes after it, so going `down` the stretch reads as still ahead and going `up` as behind you |
| `vertical-alignment` | `'top' \| 'center' \| 'bottom'` | Where the dot stands in the row (default 'center'). `top` puts it against the row's top padding and `bottom` against its bottom padding, as a whole dot would stand, so a `minor` dot lines up with a `major` one. To line it up with what stands beside it, such as the first line of a text cell or a title, use `marker-offset`. The track runs to the middle of the dot either way, so consecutive rows still connect |
| `direction` | `'down' \| 'up'` | The direction the timeline moves forward in: `down` (default) puts the past above, `up` below. Only the current step has half a track, so this only has an effect there |
| `marker-offset` | `string` | How far below the top of the row's content the middle of the dot stands, as a CSS length or a percentage of the content's height: `0%` is its top, `50%` its middle and `100%` its bottom. For a row whose first line is not as high as a whole dot, such as a large title beside it: half the height of that line puts the dot beside it. Measured after the row's padding, so it stays right when `size` changes that padding. Prefer `rem` over `px`, so the dot moves along when someone sets a larger font size in the browser. Wins over `vertical-alignment`; an invalid value falls back to it and says so in development |
| `position` | `'first' \| 'between' \| 'last' \| 'only'` | Place of the row in the list as it stands on screen (default 'between'): decides whether the line continues above the dot, below it, or on both sides. `first` is the top row and only has a line below, `last` the bottom row and only has a line above, also with `direction="up"`: position is about where the row stands, `direction` about which way time runs. `only` is the single row in the series and gets a line on neither side: a track of one dot leads nowhere. On a `level="none"` row, which is nothing but line, `only` leaves it out altogether: the track ends above it |
| `text` | `string` | Number or short text in the dot |
| `icon` | `string` | Icon name in the dot; wins over `text` |
| `accessible-label` | `string` | What assistive tech hears in front of the row instead of the status, such as "Afgewezen" for a step that ended another way than its `status` says |
| `decorative` | `boolean` | Leaves out the words in front of the row; the dot and the track stay. For a timeline of events such as news, which are not steps, and for a row that shows its status as text. Not for steps without such a text: then only the color says how far along they are |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch. Sets the status that assistive tech hears |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Custom content in the dot (an alternative to `text` and `icon`) |

### `<nldd-table>`

Exports both NLDDTable and NLDDTableRow. A data table presented as a boxed surface (rounded corners, an inset border ring, a base or tinted fill) that aligns content into shared columns using a CSS grid + subgrid. Row dividers run full-bleed to the edges; the inline padding lives on the rows, so it insets the cell content but not the dividers. Column widths are defined ONCE on the table via the `columns` attribute (a CSS grid track list), like an HTML `<colgroup>`. Rows are `<nldd-table-row>` elements whose children are the existing `nldd-cell` family. Every row uses `grid-template-columns: subgrid`, so all rows snap to the same columns. A generic `nldd-cell` gets `width="full"`, so it fills its column, unless it sets a length of its own. Header: put one `<nldd-table-row slot="header">` in the `header` slot. Its cells become column headers (role="columnheader"). Row headers: give the cell that says what a row is about `row-header` (`nldd-cell`, `nldd-title-cell`, `nldd-text-cell`, `nldd-description-cell`). The row then gives it role="rowheader" instead of "cell", so a screen reader names the row along with every other cell in it, like `<th scope="row">`. The attribute goes on the cell, not as a column index on the row or table, so it survives columns hidden at a breakpoint and needs no counting. It changes the semantics only: the cell variant still decides the look. The cell above the row headers, in the header row, stays a columnheader. Headers that span rows or columns are not supported. Responsive: two complementary strategies. (1) Give columns a minimum width (e.g. `minmax(160px,1fr)`). The table is its own scroll container, so it scrolls horizontally when too narrow (no wrapper needed). (2) Drop columns at breakpoints: provide `sm-columns`/`md-columns`/ `lg-columns` (shorter track lists) and hide the dropped columns' cells with `hide-below`/`hide-above` at the matching breakpoint. The table picks the track list for its own width via the standard sm/md/lg breakpoints. A hidden cell is gone at that width, for every reader: drop a column only when what it says is also somewhere else, such as in the row header or on a detail page the row links to. Otherwise scroll, which every table already does (WCAG 1.4.10). Selection and sorting are intentionally NOT built in: add a column with an `nldd-cell` + `nldd-checkbox` for selection, and drive sorting from an external control (e.g. a dropdown).

**Keywords:** tabel, selected.

**Related:** `<nldd-list>`.

**Rules** (`nldd lint`)

- `table-needs-columns`: nldd-table needs `columns`, a CSS grid track list, or its cells do not line up.
- `table-needs-empty-slot`: No rows and nothing in [slot="empty"], so the table renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.
- `table-needs-name`: nldd-table needs `accessible-label`: role="table" takes its name from there.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'base'\|'tinted'` | Surface fill of the box (default 'base') |
| `columns` | `string` | CSS grid track list defining the columns once, e.g. "minmax(200px,1fr) 120px 80px" |
| `sm-columns` | `string` | Track list when the table is sm-wide (≤640px); falls back to `columns` |
| `md-columns` | `string` | Track list when the table is md-wide (641–1007px); falls back to `columns` |
| `lg-columns` | `string` | Track list when the table is lg-wide (≥1008px); falls back to `columns` |
| `selectable` | `boolean` | Opt into row selection: body rows expose aria-selected (true/false). Without it, rows omit aria-selected so a non-selectable table isn't announced as selectable. |
| `accessible-label` | `string` | Accessible name for the table. Strongly recommended, because role="table" needs a name. A missing label is DEV-warned and a generic fallback name is used. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `header` | One `<nldd-table-row slot="header">` carrying the column headers |
| _(default)_ | The body rows (`<nldd-table-row>`) |
| `empty` | Shown when the table has no body rows (the header is hidden too). Empty by default: what an empty table should say is the app's to write, so put an `nldd-inline-dialog` here. |
| `no-results` | Shown when the table has body rows but every one of them is `[hidden]`, which is what consumer-driven filtering leaves behind. A different state from `empty` and a different sentence: say that nothing matches and how to get rows back. Falls back to `[slot="empty"]` when not given. |

### `<nldd-table-row>`

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `selected` | `boolean` | Highlights the row (same treatment as nldd-list-item[selected]) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The row's cells (`nldd-cell` and variants), one per column |

### `<nldd-text-cell>`

A cell component for displaying text content in lists with configurable alignment, size and color. This is the most fundamental list cell component. `vertical-alignment="center"` (default) stretches the cell to fill the full row height and centers its content within that space. Use `min-height` to set a minimum centered region. For strict top alignment without a minimum height, use `vertical-alignment="top"`. Each text region (overline, main text, supporting text) takes plain text in its attribute, which the cell draws as a `<p>`, or a `<p>` of your own in its slot: the paragraph is then in the HTML before any script runs. Text with a link, bold or code in it goes in the slot as an `nldd-text` with the `<p>` in it, which brings the inline styles of nldd-text. Components such as `<nldd-tag>` or `<nldd-icon>` style themselves and can go in either. The slot wins over the attribute. Each region chooses for itself, so an attribute and a slot stand side by side: plain text in `overline`, an nldd-text with a link in the default slot. The element in a slot takes the text style of the cell, an nldd-text too: a font, margin or other style the page sets on it does not apply, and nor does a `size`, `color` or `weight` on the nldd-text. Set those on the cell. Note that `query` highlighting and `**bold**` parsing only apply to the attribute path; slotted content is rendered as-is. A cell of `width="full"` takes the room the row has left, but not less than 160px, so its text stays readable: about 20 characters. In a row too narrow for that the row runs wider than its box, which is the sign to hide a cell at that width (`hide-below`) or to combine two. In `nldd-table` the columns set the width, so a cell there has no floor. A `width="fit-content"` cell is as wide as its text on one line, and never narrower than its longest word. `min-width` always wins: `0` lets the cell shrink freely, so a long URL breaks; `min-content` keeps the longest word whole; `max-content` keeps the text on one line. A `max-width` below 160px lowers the floor with it. `fit-content` is for short text of a known length: a label, a status, an amount. A long value, such as a URL, goes in the `full` cell, beside a label of `fit-content`. The value then takes the room the label leaves and breaks within it, and the label only breaks between its words when the value would otherwise drop below its floor:

```html
<nldd-list-item>
  <nldd-text-cell width="fit-content" text="Bestand"></nldd-text-cell>
  <nldd-spacer-cell></nldd-spacer-cell>
  <nldd-text-cell text="https://mijndienst.example.nl/aanvragen/A-1042/besluit"></nldd-text-cell>
</nldd-list-item>
```

Text breaks at spaces and hyphens. A word wider than the cell breaks between two letters, without a hyphen. Set `hyphens` to break long words by syllable instead.

**Rules** (`nldd lint`)

- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `navigation-no-vague-label` (hint): Name the subject or the goal instead, such as "Ondersteuning" for "Service", so nobody has to guess what is behind it.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `slot-needs-element`: A slot for text takes the element that carries it: a `<p>`, or a heading in the default slot of nldd-title and nldd-title-cell. In a cell or nldd-identity, text with a link, bold or code goes in an nldd-text with the `<p>` in it. Put inline markup inside that element, and plain text in the attribute. A cell that holds a control or another component and no text is an nldd-cell.
- `slot-text-needs-element`: Text straight in a slot is what the attribute is for. Put it in `text`, or in a `<p>` or heading in the slot.
- `text-slotted-style-no-effect` (hint): In a slot of a cell or nldd-identity, an nldd-text takes the text style of that place, so a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` of your own does nothing. Set `size`, `color` or `hyphens` on the cell.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content'\|'secondary'\|'accent'\|'success'\|'warning'\|'critical'` | Text color variant: 'content' (the default) \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'critical'. All variants other than those two apply to all three text fields so the cell reads as a coherent state. |
| `size` | `'sm'\|'md'` | Cell size: 'sm' \| 'md' (default: 'md') |
| `width` | `string` | 'full' \| 'fit-content' \| CSS length (e.g. '200px', '20rem'). Default: 'full' |
| `min-width` | `string` | Minimum width: a CSS length (e.g. '80px', '5rem'), or `min-content` or `max-content`. Wins over the default floor, `width` and `max-width` |
| `max-width` | `string` | Maximum width as CSS length (e.g. '200px', '20rem') |
| `min-height` | `string` | Minimum height as CSS length (e.g. '44px', '3rem') |
| `horizontal-alignment` | `'left'\|'center'\|'right'` | Horizontal alignment: 'left' \| 'center' \| 'right' (default: 'left') |
| `vertical-alignment` | `'top'\|'center'\|'bottom'` | Vertical alignment: 'top' \| 'center' \| 'bottom' (default: 'center') |
| `text` | `string` | Main text content. Supports **bold** syntax for inline bold segments. Content in the default slot wins. |
| `supporting-text` | `string` | Optional supporting text displayed below the main content. Supports **bold**. Falls back to `supporting-text` slot. |
| `overline` | `string` | Optional overline text displayed above the main content. Supports **bold**. Falls back to `overline` slot. |
| `hyphens` | `boolean` | Breaks a word of at least 6 letters by syllable, with a hyphen, as `hyphens` on nldd-text does. Needs a `lang` on the page (`lang="nl"` on `<html>`): without one the browser does not hyphenate, and a long word still breaks between two letters. |
| `query` | `string` | Query substring to bold-highlight across text fields. Empty = no marking. |
| `query-mark-mode` | `'match'\|'predictive'` | 'match' \| 'predictive' (default: 'predictive') |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `row-header` | `boolean` | In an `nldd-table`, makes this cell the header of its row (role="rowheader" instead of "cell"). Semantics only: the cell looks the same. Ignored in a header row. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| `overline` | A `<p>` of your own for an overline that is more than text, or an nldd-text with a `<p>` in it for text with a link, bold or code. Wins over `overline`. |
| _(default)_ | (default) A `<p>` of your own for main text that is more than text, or an nldd-text with a `<p>` in it for text with a link, bold or code. Wins over `text`. |
| `supporting-text` | A `<p>` of your own for supporting text that is more than text, or an nldd-text with a `<p>` in it for text with a link, bold or code. Wins over `supporting-text`. |

**Plain HTML it styles:** `<p>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-title-cell>`

A cell component for displaying a title with optional overline and supporting text in lists. `vertical-alignment="center"` (default) stretches the cell to fill the full row height and centers its content within that space. Use `min-height` to set a minimum centered region. For strict top alignment without a minimum height, use `vertical-alignment="top"`. Each text region (overline, title, supporting text) takes plain text in its attribute, or the element itself in its slot: a heading (`h1`–`h6`) or a `<p>` for the title, a `<p>` for the other two, as the cell draws them for the attribute. Use the slot when you need inline elements like `<nldd-tag>`, `<nldd-icon>` or other components mixed with text, and put them in that element: the heading is then in the HTML before any script runs. The slot wins over the attribute, and `heading-level` only applies to the attribute. Each region chooses for itself, so an attribute and a slot stand side by side: plain text in `supporting-text`, a heading with a tag in the default slot. An overline or supporting text with a link, bold or code in it goes in its slot as an `nldd-text` with the `<p>` in it, which brings the inline styles of nldd-text. The element in a slot takes the text style of the cell, an nldd-text too: a font, margin or other style the page sets on it does not apply, and nor does a `size`, `color` or `weight` on the nldd-text. Note that `query` highlighting and `**bold**` parsing only apply to the attribute path; slotted content is rendered as-is. A cell of `width="full"` takes the room the row has left, but not less than 160px, so its text stays readable: about 20 characters. In a row too narrow for that the row runs wider than its box, which is the sign to hide a cell at that width (`hide-below`) or to combine two. In `nldd-table` the columns set the width, so a cell there has no floor. A `width="fit-content"` cell is as wide as its text on one line, and never narrower than its longest word. `min-width` always wins: `0` lets the cell shrink freely, so a long URL breaks; `min-content` keeps the longest word whole; `max-content` keeps the text on one line. A `max-width` below 160px lowers the floor with it. Text breaks at spaces and hyphens. A word wider than the cell breaks between two letters, without a hyphen. Set `hyphens` to break long words by syllable instead.

**Rules** (`nldd lint`)

- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `slot-needs-element`: A slot for text takes the element that carries it: a `<p>`, or a heading in the default slot of nldd-title and nldd-title-cell. In a cell or nldd-identity, text with a link, bold or code goes in an nldd-text with the `<p>` in it. Put inline markup inside that element, and plain text in the attribute. A cell that holds a control or another component and no text is an nldd-cell.
- `slot-text-needs-element`: Text straight in a slot is what the attribute is for. Put it in `text`, or in a `<p>` or heading in the slot.
- `text-slotted-style-no-effect` (hint): In a slot of a cell or nldd-identity, an nldd-text takes the text style of that place, so a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` of your own does nothing. Set `size`, `color` or `hyphens` on the cell.
- `title-cell-size-renamed`: The sizes of a title cell are `display-1` to `display-6` now, and a number is ignored. Rename it here and on every other nldd-title-cell.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'content' \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'critical'` | Text color variant (default: 'content'). `secondary` demotes the title to match the muted overline/supporting-text. `accent`, `success`, `warning` and `critical` tint all three regions so the cell reads as a coherent state. |
| `size` | `string` | Visual size of the title: 'display-1' to 'display-6', from large to small (unset: looks like 'display-5', and becomes 'display-6' in an `nldd-table-row`, where a title the size of the other cells reads better). Unlike nldd-title, `heading-level` does not set it: every row in a list looks the same, whatever its level |
| `width` | `string` | 'full' \| 'fit-content' \| CSS length (e.g. '200px', '20rem'). Default: 'full' |
| `min-width` | `string` | Minimum width: a CSS length (e.g. '80px', '5rem'), or `min-content` or `max-content`. Wins over the default floor, `width` and `max-width` |
| `max-width` | `string` | Maximum width as CSS length (e.g. '300px', '20rem') |
| `min-height` | `string` | Minimum height as CSS length (e.g. '44px', '3rem') |
| `horizontal-alignment` | `'left' \| 'center' \| 'right'` | Horizontal alignment (default: 'left') |
| `vertical-alignment` | `'top' \| 'center' \| 'bottom'` | Vertical alignment (default: 'center') |
| `text` | `string` | Title text content. Supports **bold** syntax for inline bold segments. Content in the default slot wins. |
| `supporting-text` | `string` | Optional supporting text displayed below the title. Supports **bold**. Falls back to `supporting-text` slot. |
| `overline` | `string` | Optional overline text displayed above the title. Supports **bold**. Falls back to `overline` slot. |
| `heading-level` | `number` | Heading level for the title element: 1–6 (default: none, renders a <p>) |
| `hyphens` | `boolean` | Breaks a word of at least 6 letters by syllable, with a hyphen, as `hyphens` on nldd-text does. Needs a `lang` on the page (`lang="nl"` on `<html>`): without one the browser does not hyphenate, and a long word still breaks between two letters. |
| `query` | `string` | Query substring to bold-highlight across text fields. Empty = no marking. |
| `query-mark-mode` | `'match'\|'predictive'` | 'match' \| 'predictive' (default: 'predictive') |
| `reorder-handle` | `boolean` | Makes this cell the grip that drags its row in a `reorderable` nldd-list. The cell shows only while the row is `reorderable`. |
| `row-header` | `boolean` | In an `nldd-table`, makes this cell the header of its row (role="rowheader" instead of "cell"). Semantics only: the cell looks the same. Ignored in a header row. |
| `hide-below` | `string` | Hides the element below this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. The value names the breakpoint you hide BELOW, so `hide-below="md"` is hidden in sm and visible from md up. `sm` is the open edge and never hides (DEV-warns). |
| `hide-above` | `string` | Hides the element above this breakpoint: `sm` \| `md` \| `lg`, or a CSS length. `hide-above="sm"` is hidden in md and lg. `lg` is the open edge and never hides (DEV-warns). |

**Slots**

| Slot | Description |
| --- | --- |
| `overline` | A `<p>` of your own for an overline that is more than text, or an nldd-text with a `<p>` in it for text with a link, bold or code. Wins over `overline`. |
| _(default)_ | (default) A heading (`h1`–`h6`) or `<p>` of your own for a title that is more than text. Wins over `text`. |
| `supporting-text` | A `<p>` of your own for supporting text that is more than text, or an nldd-text with a `<p>` in it for text with a link, bold or code. Wins over `supporting-text`. |

**Plain HTML it styles:** `<h1>`, `<h2>`, `<h3>`, `<h4>`, `<h5>`, `<h6>`, `<p>`. `nldd lint --pure` reports plain HTML only where no component styles it.

## Messaging

### `<nldd-message>`

One message in a conversation: who wrote it, when, and what. Put the text in it as an nldd-rich-text with `spacing="tight"`, also when it is one line: what someone writes can have line breaks, a link or a list, and an nldd-text with `text` draws it all as one line. An nldd-text is for a line the app writes itself, such as "We hebben je vraag ontvangen". Two variants. `bubble` (the default) puts the text on a surface of its own, as in the messaging apps: a message from someone else on the start side, one you sent (`outgoing`) on the end side in a background color of its own, which a theme sets (`--components-message-outgoing-background-color`), without an avatar. `plain` puts every message on the start side without a surface, under a line with the name and the time, as in Slack and Mattermost, and for the answer of an assistant. An nldd-message-list sets one for all its messages, and a message with a `variant` of its own wins from it: the question you ask an assistant as a bubble, its answer plain. A bubble is no wider than a line reads well, and leaves some room free on the other side, so you see whose it is: more for a message with `actions`, which stand there. It is as wide as its text, so an nldd-rich-text straight in it gets `width="fit-content"`, unless you set a `width`. In an nldd-message-list a message that follows one of the same author is `continued`: the list sets it, and the avatar and the line with the name and the time step aside, though a screen reader still hears them. A message has no room around itself: the list puts it between them, 12px, and 2px before a `continued` bubble or 4px before a `continued` plain one. In a list of your own, set that room there. `busy` is for an answer that is still coming in, or a person who is typing. The message says so to assistive software, which then waits for the text, and shows three dots, under the text once there is some, so a pause does not read as the end. Actions are hidden until it is done. While an assistant works on its answer, `busy-text` says what it does beside the dots, such as "Leest je vraag…" and then the source it consults: dots alone say nothing about a wait that takes long. A text of more than twenty lines folds, with the last lines fading out, and "Toon meer" under it shows the rest; "Toon minder" folds it again. It does not fold while it comes in, nor once an answer that came in `busy` is done, as it was read as it grew. It opens when the focus goes into the text, such as to a link in it, and when an nldd-message-list goes to it. The view stays where the reader is as it opens, also at the end of a list, and "Toon minder" stays where it was as it folds. `no-collapse` shows a message whole. For a person who is typing, put a message with `busy`, their `author` and no text where their message will come, and set `hidden` on it when they stop. In an nldd-message-list it grows in as it comes and out again, so the conversation slides instead of jumping. It stays three seconds before it goes, so a pause to think does not make it come and go; typing again in that time keeps it. When the message comes, put the text in it and take `busy` away: it becomes the message, and nothing moves. Taken out of the page, it goes at once. `unsent` is for a message of the user that did not arrive. It stays where it is, with a line under it in the color of an error, `error-text` (by default "Niet verstuurd"), and buttons under it: "Probeer opnieuw" fires `action` with `retry` (not while an nldd-messenger around it reconnects or is `closed`), "Bewerken" with `edit` and "Verwijder" with `delete`. Handle all three: send it again and take `unsent` away when it arrives, set `editing` on it, or take the message away. A saved edit can be sent at once; without a connection it keeps its new text and stays `unsent`, for "Probeer opnieuw" once the connection is back. Editing is there whatever its `actions` say, as nobody read it yet, and deleting and typing it again would come to the same. Its other actions and its reactions are hidden while it is `unsent`, and a screen reader hears the line once. Trying again by itself, and how often, is up to the app. `ai` labels a message an AI wrote, so nobody has to guess whether a person answered. `editing` turns the message into a field with its text, in its own place, as in Slack and Mattermost: you see what you edit among what was said around it, and what you were writing in the composer stays there. Set it on `edit`. The field grows with the text up to ten lines, with "Bewaar" and "Annuleer" under it. Enter saves and Shift+Enter starts a new line, as in the composer, with the same `send-key`, and Escape cancels. Saving fires `edit-save` with the text in `detail.value`, as the user typed it: put the new text in the message there. The message then takes `editing` away itself, unless you cancel the event, for instance when saving failed. Canceling fires `edit-cancel`, as does saving the same text. Empty text is not saved: delete the message instead. If your composer writes with an nldd-rich-text-editor, put one in `editor` as the message turns `editing`, and take it away on an `edit-save` you do not cancel and on `edit-cancel`: an editor in every message makes a long conversation slow to draw. Give it the toolbar of the composer, in its own `toolbar` slot: the message fills it with the text, as markdown, sets its toolbar to `sm` as the composer does, and uses it in place of its plain field, so a message is edited as it was written. A web address comes back between angle brackets, `<https://…>`, with `http://` before one that starts with `www.`. The text comes from what the message shows: a mention you render as a link or as text comes back as that, not as a mention. While it is `editing`, its actions, its reactions, its footer and the line of `unsent` step aside, and a bubble gives up its surface, so the field has the width it can get. Focus goes back to the message afterwards, so Tab goes on from there. What you can do with a message is a fixed set, each with its icon and its text, so it looks and reads the same in every app. List the ones that apply in `actions`, the most important first: the message draws them in that order, and the first ones stay in view as buttons. `react` always does, as people react most. `react` adds an emoji, `reply`, `copy`, `rate` says whether an answer was good or bad, `retry`, `read-aloud`, `share`, `forward`, `edit` and `delete`. Unset it is `copy`; empty there are none. Each fires `action` with its name in `detail.action`, and what follows is up to the app. Copying, adding an emoji and reading aloud the message does itself. It reads with the voice of the browser, in the language of the message, one message at a time; the item then stops it. Cancel `action` to read with a voice of your own. Beside a bubble there are two places, and in the top corner of a `plain` message four. `react`, `reply`, `copy` and `retry` can be a button there. What does not fit goes in a menu, which takes the last place: with `reply copy edit` a bubble shows `reply` and the menu. `react` keeps a place for itself wherever it is listed, so beside a bubble it leaves room for the menu alone. They show while the pointer is over the message or focus is in it, while the menu or popover of one is open, and on a touch screen after a tap on the message, until a tap on it again or beside it. A screen reader finds them at any time. Beside a bubble their room is kept, so nothing shifts. In a `plain` message they stand over the end of its first line, on its surface, which fades out around them: its text keeps its width. The message lights up with them, as a row of an nldd-list does, so you see which message they are for. With `show-actions` they stand in a row under the message instead, always in view, as under the answer of an assistant: four buttons, and the menu for the rest. `rate` is two buttons there, a thumb up and a thumb down that stay pressed, kept in `rating`; beside the message it is two choices in the menu. `read-aloud`, `share`, `forward`, `edit` and `delete` always go in the menu, and `delete` last, in red, under a divider. Actions of your own are nldd-menu-items in the `menu` slot: they go in the menu after the fixed ones, above `delete`. Choosing one fires its own `select`. `react` opens six emoji beside its button: an nldd-menu with `variant="popover"`. Choosing one adds it to `reactions`, or takes it out, and fires `action` with `reaction` and `selected` in its detail. For a popover of your own, such as one with more emoji, put its id in `reaction-popover`: the buttons to react open that one instead, and your app sets `reactions` when one is chosen. `copy` copies the text, without the author and the time. Formatted text goes along twice, with its formatting for an app like Word and as Markdown for a plain field: the `markdown` of the app, or else what the message makes of its text. The button says whether it worked, as that of nldd-code-viewer does; from the menu, the button of the menu says so. Leave `copy` out where copying makes no sense, such as on a fixed line of the app itself in an nldd-text. There is no button where there is no text, and none where the browser does not allow it: without https, and in an iframe of another site without `allow="clipboard-write"`. A reply shows the message it replies to in `quote`, above everything else in it: an nldd-message-quote with the author and the text of that message. Files and images that came with the message go in `attachments`, above the text, each an nldd-attachment with `href` to open it. Several stand side by side and wrap. One image on its own can have `size="lg"`. The text can be left out: there is then no button to copy either. The reactions others and the user gave are in `reactions`, a list of `{ emoji, count, mine, names }` in the order they were first given. The message shows them in a row under it, each emoji with how many gave it. Under a bubble the row overlaps its bottom edge, so the two read as one, and the number shows from two: in a conversation between two people a 1 says nothing. A `plain` message always has it. A screen reader hears it in both. With `react` each is a toggle button, on when `mine` is set: pressing it joins in or takes the reaction back, with the same `action` as an emoji of `react`. A button at the end of the row opens the six emoji, so there is one place to react where reactions are. An `outgoing` bubble leaves it out: people seldom react to themselves, and `react` beside the bubble does it. Without `react` each is a button that opens who gave it, with a line that says reacting is off. With it, who gave an emoji, from `names` and with "Jij" first, opens on interest: when the pointer rests on it, on keyboard focus, and on a long press on touch, and always adds up to the count, in one sentence: "Jij, Bram Jansen en nog 1 persoon" for one that `names` leaves out. What else belongs under the message and stays in view, such as the sources of an answer, goes in `footer`.

**Keywords:** chat, bericht, chatbericht, bubble, ballon, conversation, gesprek, typing, typt.

**Related:** `<nldd-messenger>`, `<nldd-message-list>`, `<nldd-message-composer>`, `<nldd-message-list-marker>`, `<nldd-message-quote>`, `<nldd-attachment>`.

**Rules** (`nldd lint`)

- `attachment-needs-alt` (hint): Give an image in a message the `alt` its sender wrote: without it a screen reader hears only the file name. Let them write it with `describable` on the attachment in the composer, and send it along.
- `editor-needs-name`: An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).
- `message-author-button-no-effect`: The name is a link with `author-href`, so `author-button` does nothing. Remove one.
- `message-author-interestfor-no-effect`: The name is plain text, which the keyboard cannot reach, so `author-interestfor` opens nothing. Set `author-href` or `author-button`.
- `message-author-interestfor-not-found`: `author-interestfor` names no nldd-popover in this tree, so nothing opens on interest.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'bubble'\|'plain'` | `bubble`: the text on a surface of its own, on the end side when `outgoing`. `plain`: on the start side without a surface, under the name and the time. Unset it follows the `variant` of the nldd-message-list around it, and is a bubble outside one. |
| `outgoing` | `boolean` | A message the user sent. As a `bubble` it goes on the end side in a background color of its own, which a theme sets, without an avatar. |
| `continued` | `boolean` | Follows a message of the same author. Set by nldd-message-list: the avatar and the line with the name and the time step aside. A `plain` one shows its time, and "Bewerkt" when it was `edited`, over its top corner on hover and focus, with its actions, also when it has none. |
| `author` | `string` | Who wrote the message. Shown above it, and the start of what a screen reader hears for it. |
| `author-href` | `string` | Makes the name a link to this URL, such as the profile of the author. Only where the name shows: not on a `continued` message, an `outgoing` bubble or in a list with `hide-authors`. An `href` to another origin than the page adds "andere website" for a screen reader. |
| `author-button` | `boolean` | Makes the name a button that fires `author-click`, to open a popover, a sheet or a window with who it is. Ignored when `author-href` is set. |
| `author-interestfor` | `string` | Id of an nldd-popover with who the author is, looked up in the tree of the message. It opens when the pointer rests on the name, on keyboard focus and on a long press; a click still does what the name does. For a name with `author-href` or `author-button`: plain text cannot be reached with the keyboard. It shows information only, no links or buttons. One popover can serve every message of the same author. |
| `author-role` | `string` | The role of the author, such as `Beheerder` or `Medewerker`. Shown as a tag beside the name, before the one of `ai`, and read with it. |
| `datetime` | `string` | When the message was sent, as an ISO date and time (`2026-12-10T14:32`), or as a `Date` in the property. Shown as the time in the language of the page, and not shown without one: in a bubble at its bottom, on the last line where it fits and on a line of its own where it does not; in a `plain` message in the header, after the author. |
| `ai` | `boolean` | The message was written by an AI. Shows a label beside the author. |
| `markdown` | `string` | The text of the message as the app keeps it, in Markdown. Editing starts from it, and copying writes it. Without it the message makes Markdown of the text in its slot, which can lose what Markdown cannot say, such as italic that starts inside a word. |
| `reactions` | `object` | The reactions to the message, in the order they were first given: a list of `{ emoji, count, mine, names }`, as JSON in the attribute. `mine` marks one the user gave: its button is on. `names` lists the others who gave it, shown on interest in that button, with how many more there are than it names; leave it out to show only how many. Set by the message when the user reacts. |
| `error-text` | `string` | What the line under an `unsent` message says, such as why it did not arrive (default: "Niet verstuurd") |
| `actions` | `string` | What you can do with the message, separated by spaces, the most important first: `react`, `reply`, `copy`, `rate`, `retry`, `read-aloud`, `share`, `forward`, `edit`, `delete` (default: `copy`). The first ones stand as buttons, `react` always; the rest goes in a menu, in the same order, with `delete` last. Empty for none. Hidden while `busy`. |
| `reaction-popover` | `string` | Id of an nldd-popover of your own that the buttons to react open, beside the message and at the end of its reactions, instead of the six emoji of the message. Looked up in the tree of the message, and opened at the button that was pressed. |
| `show-actions` | `boolean` | Puts the actions in a row under the message, always in view: four buttons and a menu for the rest. Without it they stand beside the message on hover and focus: two places beside a bubble and four in a `plain` message, the last a menu when there are more. |
| `busy-text` | `string` | While `busy`, what the answer is doing, beside the three dots, such as "Leest je vraag…" or the source it consults. In an nldd-message-list a screen reader hears it, at most once every few seconds. Reflected, so the list sees it also when the property is set |
| `no-collapse` | `boolean` | Shows a long text whole, without "Toon meer": for a message that should be read in full, such as an answer to a question the user just asked |
| `send-key` | `'enter'\|'mod-enter'` | The key that sends the text while `editing`: `enter` (the default) for Enter and Cmd/Ctrl+Enter, or `mod-enter` for Cmd/Ctrl+Enter alone, and Enter starts a new line. For an app where people write long messages. Set what your nldd-message-composer has. |
| `rating` | `'good'\|'bad'` | How the answer was rated with `rate`. Set by the message when one of the two is pressed, and pressed again to clear it. |
| `busy` | `boolean` | The text is still coming in. Assistive software waits for it, and three dots show under what there is. Actions stay hidden. |
| `unsent` | `boolean` | The message did not arrive. A line under it says so, with buttons that fire `action` with `retry`, `edit` and `delete`. Its other actions and its reactions are hidden. |
| `editing` | `boolean` | The message is a field with its text, with "Bewaar" and "Annuleer" under it. Turning it on moves the focus into the field; a message that loads with it takes none, so the page does not jump to it. Saving fires `edit-save`, canceling `edit-cancel`; both take it away. |
| `edited` | `boolean` | The message was changed after it was sent. Shows "Bewerkt" before the time, where the time stands: in a bubble at its bottom, in a `plain` message in the header, or over its top corner when it is `continued`. A screen reader hears it with the author and the time. |
| `deleted` | `boolean` | The message was deleted. It says "Dit bericht is verwijderd" in place of its text, keeps its author and time, and shows nothing else: no actions, reactions, quote, attachments, footer or "Bewerkt", and it is not `unsent` or `editing`. Take the text out as well: what is in its slots stays in the DOM, where anyone can read it. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The text of the message: an nldd-rich-text with `spacing="tight"`, or an nldd-text for a fixed line of the app itself |
| `avatar` | An nldd-avatar of the author, beside the message. Leave its `size` off: the message makes it 32px, on every screen. Not shown for an `outgoing` bubble. A `plain` message without one shows the initials of `author`, so every text starts in the same column. `no-avatars` on the list shows none. |
| `quote` | The message this one replies to, above its attachments and text: an nldd-message-quote. The message sets its `background`. |
| `attachments` | The files and images of the message, above its text: one or more nldd-attachments |
| `menu` | Actions of your own, as nldd-menu-items: in the menu of the message, after those of `actions` and above `delete`. Each fires its own `select`. |
| `editor` | The field to edit the message in while `editing`, in place of the plain one: an nldd-rich-text-editor, as in your nldd-message-composer. The message fills it with the text, sets its toolbar to `sm` as the composer does, and makes Enter save. Hidden while not editing |
| `footer` | What stands under the message and is always in view, such as the sources of an answer. Each element gets a row of its own; put buttons that stand side by side in an nldd-container. At the end side under an `outgoing` bubble |

**Events**

| Event | Description |
| --- | --- |
| `action` | An action of `actions` was chosen; detail: { action }, with `rating` for `rate` and `reaction` and `selected` for an emoji of `react`. Cancelable for those two: `preventDefault()` keeps `rating` and `reactions` as they were. Cancelable for `read-aloud` too, before the message reads its text with the voice of the browser: `preventDefault()` leaves it to your app. Not for `copy`, which the message does itself, nor for stopping a reading. |
| `author-click` | The name was pressed, with `author-button`; detail: { anchor }, the button, to give as `anchorElement` to the nldd-popover you open |
| `edit-save` | While `editing`, the user saved changed text, by Enter or "Bewaar" (detail: { value }). Put the new text in the message. Cancelable: cancel it to stay `editing`. Saving without text, on a message without attachments, fires no `edit-save` but `action` with `delete` when the message offers it (in `actions`, and always when `unsent`), so your app asks whether the message goes, as for that button; otherwise nothing happens. With attachments it saves the empty text. |
| `edit-cancel` | While `editing`, the user canceled, by Escape or "Annuleer", or saved the text unchanged. `editing` goes away. |

**Methods**

| Method | Description |
| --- | --- |
| `showReactions(anchor)` | Opens the popover of `react` at `anchor`. Without an anchor at the button of `react`. |
| `focus(options)` | Puts the focus on the message itself, so Tab goes on to its actions. For when what had the focus went with an action, such as the button that opened the menu after deleting the message. |

### `<nldd-message-composer>`

The field you write a message in, as in a chat: text, a send button, and room for what goes with a message. Plain text by default, in a textarea of its own that grows with the text and scrolls past ten lines, or past 40% of the nldd-messenger it is in (without one, of the nearest container with a size of its own, or the screen), so the messages stay in view. One line stands between the controls; text that does not fit there gets the full width, with the controls in a row under it, until it fits on one line again. Where the text has 20rem (320px) or more beside the controls, about 45 characters, or with only the send button, without controls in `start` and `end` or `attachable`, the text stays beside them, with the controls at the last line, until it would scroll there: then it gets the full width too, with the controls under it, so the scrollbar stands at the edge. It goes back beside them as soon as it would not scroll there. Formatted text pasted in it, from a page, a mail or a document, comes in as Markdown, which reads as plain text: a list stays a list, and a link keeps its address. Nothing gets a backslash, as the field shows its text as it is. Text without formatting comes in as it is. Put an nldd-rich-text-editor in it for formatting and mentions: the composer makes it `embedded`, gives it `enter-sends`, one row to start from and ten at most (`rows` and `max-rows`, unless you set them), and its own `accessible-label` and `placeholder`, and the editor takes the place of the textarea. Its controls go in an nldd-toolbar in `formatting-toolbar`, not in the `toolbar` of the editor: the composer hands them to its editor, sets the `size` of the toolbar to `sm`, the size of the other controls, and puts it above the text at the full width. It shows while there is text, and from when the focus comes in the text or the toolbar until it leaves the composer and a menu, popover or dialog it went into: empty and without focus, the composer is one row, as without an editor. A control such as the paperclip opens nothing. Tab goes from `start` to the text, which shows the toolbar, then to the toolbar and then to `end`. With only the send button the text stays beside it until it would scroll there, as in the plain field. With controls in `start` or `end`, the text gets the full width once the toolbar shows, and the controls go in a row under it, as in the chat apps with formatting; without a toolbar, the text goes above them when it does in the plain field. Past ten rows, or 40% of the messenger, the text scrolls inside the editor. The ring goes round the composer while the text has focus; a control in the toolbar has its own. Enter and Cmd/Ctrl+Enter send, and Shift+Enter starts a new line. With `send-key="mod-enter"` only Cmd/Ctrl+Enter sends; set it on the messages too, where the same key sends an edit. On a touch screen Enter starts a new line and the button sends, as in the messaging apps there: the keyboard has no Shift. In the editor Enter stays a new line in a code block, and chooses in an open typeahead list; Cmd/Ctrl+Enter sends from there too. Sending fires `send` with the text. The composer then empties the field, with an `input` for a binding of `value`, and puts focus in it, so the next message can follow; on a touch screen only when the focus was in the text, so a closed keyboard stays closed. Cancel the event to keep the text, for instance when sending failed. Empty text, or only spaces, is not sent: the press puts focus in the field. A press on another button, such as the paperclip, the cross of an attachment or Bold in the formatting toolbar, leaves the focus where it is, so on a phone it does not open the keyboard. In a form, sending submits the form, with the text under `name`, before the field is emptied. A form with another field that is not valid sends nothing: it shows what is wrong there, and the text stays. With `attachable` you can add files: with a paperclip before the text, by dropping them, and by pasting them, such as a screenshot. Inside an nldd-messenger the whole conversation takes a drop. All three fire `attach` with the files, and the composer does nothing else with them: show each as an nldd-attachment and upload it. Check the type and the size there, for every file: `accept` only filters the file picker, as on a native input, and what is dropped or pasted can be anything. A dropped folder is left out. With the files the focus goes to the text, so you can write what goes with them, but not when it is elsewhere on the page, such as in a message you are editing, nor on a touch screen. A control of your own in `attachment-action`, such as a plus with a menu, takes the place of the paperclip: call `showAttachmentPicker()` from it. Files and images the user adds go in `attachments`, each an nldd-attachment with `dismissible`. They stand in one row above the text, which scrolls sideways when they do not fit, so the field stays low however many there are. One you add later scrolls into view, and a screen reader hears how many there are. With an attachment there is something to send, so `send` then also fires without text, with an empty `value`. The composer does not keep the files: send them along and remove the attachments yourself, and cancel `send` while one is still `loading`. When a keyboard user removes one, focus goes to the next attachment, else to the one before it, and to the field after the only one. A screen reader hears the name of each attachment the user adds or removes, from its `text`: one for each file of an `attach` that you show within two seconds, and one that goes after its `dismiss`. A draft you put back and the attachments you clear after sending stay quiet. `maxlength` is the most characters a message may have. You can type and paste past it, so nothing is lost: the count shows under the field from 80% of the limit on, turns red past it with how many are too many, and a screen reader hears it when typing pauses. Past the limit the press sends nothing and puts focus in the field, and a screen reader hears the limit. With an nldd-rich-text-editor in it, the count is of its markdown. `invalid` is for a check of the app itself, such as a word that is not allowed. The border turns red and `error-text`, when set, stands under the field and describes it. The press sends nothing while it is `invalid`; take it away when the text changes. Set in a `send` listener that cancels it, or through a binding right after it, the focus goes to the text, unless the listener moves it elsewhere, and a screen reader hears it at once, as with each new `error-text` while the focus is in the composer. A message the server did not take is not the field's: it stands in the list, `unsent` on its nldd-message. `waiting` is for while an answer is still coming in, from an assistant or a process: the composer waits for it. With an empty field the send button becomes a stop button that fires `stop`. What you write meanwhile you can send, with Enter or the send button that comes back with the text: the app decides whether it goes after the answer or stops it, and cancels `send` when it can take nothing now, which keeps the text in the field. For half a second after it comes, the stop button takes no click of a mouse or a finger: the second click of a double click on send does not stop the answer. A key or a screen reader stops it at once. A press on the stop button leaves the focus where it is. Clear `waiting` when the answer is in: focus on the stop button then goes to the field, after a key or a mouse. After a tap it does not, as focus in the field would open the keyboard. The send button shows once there is text or an attachment: an empty field has nothing to send. It is disabled only with the composer. Other controls go in `start` (more options) and `end` (dictation, an emoji picker), where the composer sizes them to fit inside the border and disables them with itself. Those in `end` stand against the right edge while the field is empty, and move over for the send button when it comes. What else belongs to the message you are writing, such as the message you reply to, or suggestions for what to ask, goes in `top`. When a keyboard user dismisses the nldd-message-quote of a reply there and the app removes it, focus goes to the field. A message you edit is edited in its own place: see `editing` on nldd-message. Name it with `accessible-label`: a placeholder is no name, and a message field usually has no visible label.

**Keywords:** chat, message, bericht, berichtveld, composer, prompt, send, text editor, teksteditor, textarea.

**Related:** `<nldd-messenger>`, `<nldd-message-list>`, `<nldd-message>`, `<nldd-message-list-marker>`, `<nldd-message-quote>`, `<nldd-attachment>`, `<nldd-rich-text-editor>`, `<nldd-multi-line-text-field>`.

**Rules** (`nldd lint`)

- `editor-needs-name`: An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).
- `message-composer-button-size-no-effect`: A control in `attachment-action`, `start` or `end` has a size of its own, but the composer sets it to `sm`. Leave the size off the control.
- `rich-text-editor-command-needs-editor`: A control with `rich-text-editor-command` needs to be inside nldd-rich-text-editor, inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with an editor, or it drives no editor.
- `rich-text-editor-toolbar-goes-in-composer`: In an nldd-message-composer, put the toolbar in slot="formatting-toolbar" of the composer, not in the editor.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `placeholder` | `string` | Placeholder text, also passed to an nldd-rich-text-editor in it |
| `help-text` | `string` | A line under the field that stays, such as that the answers of an assistant can be wrong, with the field as its description, so a screen reader hears it once |
| `error-text` | `string` | What is wrong with the text, under the field while `invalid`, and its description |
| `attachable` | `boolean` | Lets the user add files, with a paperclip, by dropping and by pasting. Each fires `attach`. |
| `accessible-label` | `string` | The name of the field, also passed to an nldd-rich-text-editor in it. Needed: a message field rarely has a visible label. |
| `no-collapse` | `boolean` | With an nldd-rich-text-editor: keeps the formatting toolbar, and the row of controls under the text, also while it is empty and has no focus. For a composer that does not stand at the bottom of an nldd-messenger, such as on its own under the messages of a page: collapsed, it grows downward on focus and moves what stands under it. |
| `send-key` | `'enter'\|'mod-enter'` | The key that sends: `enter` (the default) for Enter and Cmd/Ctrl+Enter, or `mod-enter` for Cmd/Ctrl+Enter alone, and Enter starts a new line. For an app where people write long messages. Set the same on your nldd-messages. On a touch screen the button sends either way. |
| `waiting` | `boolean` | An answer is coming in: with an empty field the send button becomes a stop button that fires `stop`. Text written meanwhile can be sent. |
| `invalid` | `boolean` | The text does not pass a check of the app: the border turns red, `error-text` shows, and nothing is sent |
| `name` | `string` | Field name for form submission: the text, from the textarea or from an nldd-rich-text-editor in it |
| `value` | `string` | The text, with its line breaks. With an nldd-rich-text-editor in it, the editor's markdown. |
| `maxlength` | `number` | Most characters a message may have. Typing goes on past it; the count shows from 80% of it, and past it nothing is sent. Empty or 0 is no limit. |
| `accept` | `string` | The file types the picker of `attachable` offers, as on a native file input (e.g. 'image/*,.pdf') |
| `disabled` | `boolean` | Disabled state, also of the editor, the attachments and the controls in `start` and `end` |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | An nldd-rich-text-editor, in place of the plain textarea |
| `formatting-toolbar` | With an nldd-rich-text-editor, an nldd-toolbar with its controls, each with `rich-text-editor-command`: above the text, while there is text or once the focus is in the text or the toolbar. The composer sets its `size`. |
| `help-text` | In place of `help-text`, for a line with a link: an nldd-text with a `<p>` in it. It takes the look of the line, whatever `size` or `color` it has. |
| `top` | What belongs to the message you are writing, above the attachments and the text: the message you reply to, suggestions |
| `attachments` | The files and images that go with the message, above the text: one or more nldd-attachments |
| `attachment-action` | With `attachable`, a control in place of the paperclip, such as a plus with a menu that calls `showAttachmentPicker()`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets its `size`. Without `attachable` it is not shown. |
| `start` | Controls before the text, such as a menu with more options. A control that adds a file goes in `attachment-action`, with `attachable`. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`. |
| `end` | Controls before the send button, such as one that starts dictation. `nldd-icon-button`, `nldd-button` or `nldd-toggle-button`; the composer sets their `size`. |

**Events**

| Event | Description |
| --- | --- |
| `send` | When the user sends the text or the attachments, by Enter or the send button (detail: { value }, which is empty for attachments without text, also with only spaces). With an nldd-rich-text-editor in it, the value is tidied as that editor's `send` says. Cancelable: cancel it to keep the text in the field. |
| `attach` | When the user adds files, with `attachable`: picked, dropped or pasted (detail: { files, alts }, an array of File and what each shows). Show each as an nldd-attachment in `attachments`, with its alt as `alt`. An image that is only in the clipboard, which comes with formatted text pasted in the field, comes as a file too, named after the translation `pasted-image-file-name` with the extension of its type: `afbeelding.png`, then `afbeelding-2.png`, with that name in its place in the text and its alt text in `alts`. |
| `stop` | When the user presses the stop button, while `waiting` |
| `input` | When the user changes the text, and when a send empties it (detail: { value }) |

**Methods**

| Method | Description |
| --- | --- |
| `showAttachmentPicker()` | Opens the file picker of `attachable`. Only from a click or a key press, as the browser asks. |

### `<nldd-message-list>`

A conversation: nldd-message elements from old to new. On its own the list grows with its messages and the page scrolls, as for messages on a page about an application. In an nldd-messenger, with the nldd-message-composer under it, it always scrolls, in the height the messenger gives it: also when it comes in through a slot of an element of your own. Elsewhere `scrollable` makes it scroll, in a height you give it. It opens at the latest message. With an nldd-message-list-marker with `variant="new"`, and more new messages than fit under it, it opens with that marker at the top: the reader starts where they left off. Put the marker in with the messages, also when the list gets another conversation: one that comes after them moves nothing. It stays at the latest while new ones come in or an answer grows, as long as you are there: while the end of the latest message is in view, or within a line of it. A message of someone else that no longer fits in the view, such as a long answer, stops it at its start, so you read it from its first line. Scroll up further to read back and it leaves you where you are, also when something above grows, such as an image that loads. Once the latest message is out of view, a button goes back to it. Do messages of others come in meanwhile, the button says how many, "2 nieuwe berichten", and goes to the first of them, with its start at the top: you read on from there, and the button then goes to the latest. A message you send yourself (`outgoing`) always takes you to the latest, and so does one of yours that arrives after all as the latest, when you take its `unsent` away. Give it the latest messages, some 50, and older ones as they are asked for: every message takes time to draw, and a long history at once keeps a phone busy for seconds. Near the top it fires `load-more`, and so it does while the messages all fit in it, with nothing to scroll: put the older messages before the first one, with `loading-older` on while they come, and the messages you were reading stay in place. Add a message that comes in to the list, also one from a server, such as with `hx-swap="beforeend"` in htmx. A new list in its place starts the conversation again: the reader loses their place, and hears nothing of what came in. A reply links to the message it replies to: give each message an `id`, and the nldd-message-quote in the reply an `href` of `#` followed by that id, such as `href="#message-42"`. A click on the quote scrolls to the message, puts the focus on it, so Tab goes on to its actions, and rings it for a moment. Is it not there yet, the list fires `load-more` with its id in `detail.id`, and again as each batch of older messages comes in, until it is there. It stops looking when the reader scrolls themselves or presses in the list, when a batch brings no older messages (`loading-older` goes off and the first message is still the same), or when another conversation takes the place of this one. `goToMessage()` does the same from your own code, such as for a search result. The list is one stop for Tab: the newest message, also someone who is typing, or the one the user was at last. Tab goes on through what is in that message, such as its links, its files and its actions, and then out of the list; what is in the other messages is left out of the Tab order, and a screen reader still reads it. On a message, the arrows up and down go to the one before or after it, Home and End to the first and the last, and Escape on what is in a message goes back to the message. The list sets `tabindex="-1"` on the messages that are not the stop. When the message with the focus goes, the focus goes to the message with the same `id`, such as when your framework draws the list anew, and else to the one in its place, or before it at the end; someone who is typing is skipped. A message that is moved, or taken out and put back in the same task, keeps it. Give each message an `id` for this. A message that follows one of the same author, within five minutes when both have a `datetime`, is set `continued`: its avatar and its name step aside, so a run of messages reads as one. One with another `ai` or `author-role` starts a new run, so its label shows, and so does one after an nldd-message-list-marker: a moment, "Nieuw" above the first message the reader has not seen, or something that happened, such as someone who was added. See nldd-message-list-marker. It puts the room between its messages and markers, as they have none of their own: less before a message that follows one of the same author, and none above the first. A message of someone who is typing grows in and out with the room above it, so the conversation slides instead of jumping. `variant` says how all its messages look, also those that come in later. A message with a `variant` of its own wins from it: between the bubbles of the questions, the answer of an assistant is `plain`. In a personal conversation between two people the side of a bubble says who wrote it, and the title of the page who it is. Set `hide-authors` there. Leave it off in a group, also while one person has written: the list cannot tell, the app can. A screen reader hears a new message of someone else once, when it is complete: when it comes in, or when an answer that came in `busy` is done. It hears who wrote it as the header says it: the `author-role`, and with `ai` that an AI made it. Not the messages you send yourself (`outgoing`), not the older messages that load, and not every word of an answer while it grows. Nor what comes into a list with nothing to read yet, empty or with only someone who is typing: the list cannot tell a conversation that loads from one that starts, so that is the conversation opening. A first message that comes as someone who was typing, a `busy` message that gets its text, is heard. While such an answer comes in, it hears its `busy-text`, what the answer does: the latest, and the next not within three seconds. Name the conversation with `accessible-label`. When it does not scroll, it groups, announces and links to a quoted message as it does in a messenger, and scrolls the page there. What belongs to a pane of its own stays out: it opens where the page starts, follows no new message, has no button to the latest and fires `load-more` only for a quote.

**Keywords:** chat, gesprek, conversation, berichten, messages, log.

**Related:** `<nldd-messenger>`, `<nldd-message>`, `<nldd-message-composer>`, `<nldd-message-list-marker>`, `<nldd-message-quote>`.

**Rules** (`nldd lint`)

- `message-list-no-other-children`: nldd-message-list reads its messages and markers as its own children: one inside another element is not grouped, announced or reached with the arrow keys.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'bubble'\|'plain'` | How the messages look: `bubble` (the default) on a surface of their own, or `plain` without one, under the name and the time, as in a group. A message with a `variant` of its own wins from it. |
| `scrollable` | `boolean` | Scrolls its messages in the height it gets, instead of growing with them. In an nldd-messenger it always scrolls |
| `accessible-label` | `string` | The name of the conversation, such as who it is with |
| `hide-authors` | `boolean` | Shows no name and no avatar beside the bubbles, for a personal conversation between two people. A screen reader still hears the name, and the time and the `ai` label stay. A `plain` message keeps its name and avatar, as nothing else says who wrote it. |
| `no-avatars` | `boolean` | Shows no avatar beside any message, also when it has one in `avatar`, and a `plain` message no initials: its text starts at the edge, under its name and time. For a conversation where the name says enough, such as with one person or one team. |
| `loading-older` | `boolean` | Older messages are loading: shows an indicator above the first message |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-message elements, oldest first, with an nldd-message-list-marker between them for a moment, where the new messages start, or something that happened |

**Events**

| Event | Description |
| --- | --- |
| `load-more` | When the user scrolls near the oldest message, or all messages fit in the list, so there is nothing to scroll: put older ones before the first. `detail.id` is the id of the message a quote links to while it looks for one, and empty otherwise |

**Methods**

| Method | Description |
| --- | --- |
| `scrollToLatest()` | Scrolls to the latest message |
| `goToMessage(id)` | Scrolls to the message with this id, puts the focus on it and rings it for a moment; asks for older messages until it is there |

### `<nldd-message-list-marker>`

A point in the timeline of an nldd-message-list, between its messages: a moment, where the new messages start, or something that happened, such as someone who was added. The list starts a new run after it, so the message after it shows its author again. `moment` is a moment in the conversation, and writes it itself from `datetime`, in the language of the page. A date alone is the day: "Vandaag", "Gisteren", or the date, with the year when it is not this year, on a line. A date and time adds the time, "Vandaag 14:32", centered without a line: it comes more often, and lines would crowd the conversation. Use the day for the first message of a day, and the day and time where the conversation picks up again after a pause, as a chat app does. "Vandaag" and "Gisteren" move on by themselves at midnight. `new` is a line in the accent color with "Nieuw", above the first message the reader has not seen. Give both a `heading-level`, one below the title of the conversation, so a screen reader can jump from moment to moment, and to what is new. `system` is small text without a line, centered, for what the app says about the conversation, not a person: "Noor Bakker is toegevoegd". It is no heading. With `datetime` its time follows it. `text` replaces what the marker writes itself.

**Keywords:** dag, datum, nieuw, ongelezen, gebeurtenis, scheiding, divider.

**Related:** `<nldd-messenger>`, `<nldd-message-list>`, `<nldd-message>`, `<nldd-message-composer>`, `<nldd-message-quote>`, `<nldd-divider>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'moment'\|'new'\|'system'` | What it marks: `moment` (the default), the day of `datetime` on a line, or its day and time without one; `new`, a line in the accent color with "Nieuw" above the first unread message; `system`, centered text without a line for what happened, such as someone who was added |
| `text` | `string` | What it says. Replaces the moment that `moment` writes from `datetime`, and "Nieuw". Needed for `system`. |
| `datetime` | `string` | For `moment`, an ISO date (`2026-12-10`) for the day, or a date and time (`2026-12-10T14:32`) for the day and the time, or a `Date` in the property, which at midnight is the day for `moment`: it writes "Vandaag", "Gisteren" or the date. For `system`, when it happened: its time follows the text. |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Makes a `moment` or `new` marker a heading of this level (1 to 6), one below the title of the conversation. A `system` marker is no heading. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

### `<nldd-message-quote>`

The message a reply is to: its author and the start of its text, on a small surface of its own with an edge on the start side, as a blockquote has. It stands above the reply in the `quote` slot of an nldd-message, and above the text while you write it, in the `top` slot of an nldd-message-composer, so what you see while writing is what the reply shows. The text is plain text, without the formatting of the message: a quote is there to recognize the message, not to read it again. It is cut off after two lines; a screen reader hears it whole, after "Antwoord op" and the name, or after "Antwoord" without `author`, so it is not taken for part of the message around it. In an nldd-message, the message sets `background` after the surface the quote stands on, as it does for its attachments. With `href` it is a link to that message. Give each nldd-message an `id`, and the quote an `href` of `#` followed by the id of the message it quotes, such as `href="#message-42"`: in an nldd-message-list a click goes to the message there, also when it still has to load. See nldd-message-list. Above the field of a composer it needs none. Above the field it has `dismissible`: a cross in the quote, that fires `dismiss`. Remove the quote then, and with it the reply: the cross stands in what it stops.

**Keywords:** citaat, antwoord, reply.

**Related:** `<nldd-messenger>`, `<nldd-message-list>`, `<nldd-message>`, `<nldd-message-composer>`, `<nldd-message-list-marker>`, `<nldd-blockquote>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `background` | `'base'\|'tinted'` | Surface of the quote: `tinted` (default) on a base surface, `base` on a tinted one. In an nldd-message the message sets it. |
| `text` | `string` | The text of the message that is quoted, as plain text: cut off after two lines |
| `author` | `string` | Who wrote that message |
| `dismissible` | `boolean` | Adds a cross that fires `dismiss`, for the quote above the field of an nldd-message-composer: it stops the reply |
| `href` | `string` | Link to the message that is quoted, such as `#message-42`: an nldd-message-list goes to it |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | When the user presses the cross. It bubbles. Remove the quote yourself, and stop the reply. |

### `<nldd-messenger>`

A conversation and the field under it, in one frame: an nldd-message-list that scrolls, and an nldd-message-composer in `footer` that stays in view. Only the messages scroll. The page around them stays where it is when the conversation opens and when a message comes in, and the field stands still while Safari lets the messages bounce past their end. Where it stands says how it behaves. Straight in an nldd-page it is what the page is about: it takes the room the page has left and shows no frame. While it is in view, an nldd-shell around it keeps the document from bouncing: it has nothing to scroll then, and Safari would move the field along with it. The nldd-top-title-bar goes in the header of that page, which keeps the title, the back button and the landmarks. Anywhere else, such as a section of a contact page, it is a block with a border, 640px high and never more than 80% of the screen, so there is page left to scroll by on a phone. `height` and `appearance` change either of the two: `height="full"` for an element of your own between the page and the messenger, `appearance="simple"` in an nldd-card, which has a frame already. On a low screen, such as a phone in landscape or a page zoomed in far, there is no room for both. The messages and the field then scroll as one, so you can see what you type. So does a block lower than 240px. The messages and the field always stand 16px from its sides, in line with an nldd-top-title-bar above it, and the scrollbar at the edge. So it needs no container around it: not in a page, and not in a card, a sheet or a window. It opens at the latest message and follows new ones; see nldd-message-list. With `footer` empty it is a conversation you can only read, and nothing stands under the messages. One that could be answered and no longer can is `closed`. How the messages travel is up to the app; it says what state the conversation is in. While `reconnecting`, a line above the field says so, and sending keeps the text in the field: the `send` of the composer does not reach anything, not even a listener on the composer itself, such as `hx-trigger="send"`. The line then says in red that it was not sent, until the text changes or the connection is back. After 10 seconds the line says it cannot connect, with `reconnecting-failed-text` if the app has a way around it, such as a phone number. Once the connection is back, the line says so for 3 seconds in the color of success, and the user sends it again. "Probeer opnieuw" under a message that did not arrive is not there meanwhile, and comes back with the connection; a click right as it goes is held as sending is, and its `action` with `retry` does not reach anything. Editing and deleting it go on, as they need no connection: a saved edit keeps its new text and waits for "Probeer opnieuw", so send it only while the messenger is not `reconnecting` or `closed`. A `retry` on any other message, such as to regenerate an answer, reaches the app as it always does. A `closed` conversation goes on elsewhere or has ended, such as in another tab or by the other side: the field makes way for the reason in `closed-text`, and a button in `closed` can take it up again here. Focus in the field goes to that button, or to the messages without one. The field keeps what it held, and comes back with it when `closed` goes, with the focus if it was on that button. "Probeer opnieuw" is not there meanwhile either, and comes back when `closed` goes. A screen reader hears either line once, and again when the user sends or tries again while it holds. With `attachable` on the composer, a file can be dropped anywhere on the messenger: the composer takes it. Not while it is `closed`, as the field is not there to show it.

**Keywords:** chat, chatvenster, gesprek, conversation, berichten, messaging.

**Related:** `<nldd-message-list>`, `<nldd-message>`, `<nldd-message-composer>`, `<nldd-message-list-marker>`, `<nldd-message-quote>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `appearance` | `'simple'\|'box-base'\|'box-tinted'` | Visual style. `simple` has no frame and stands on the surface it is on. The two `box` values have a border, rounded corners and a fill, and differ in which surface they fill with. Unset it is `simple` where it fills the page, and `box-base` as a block. |
| `height` | `string` | 'full' takes the room that is left around it, and any CSS length (e.g. '480px') is the height of a block, up to 80% of the screen. Unset it is 'full' straight in an nldd-page, and a block of 640px anywhere else. |
| `reconnecting-failed-text` | `string` | What the line says once it has reconnected for 10 seconds, such as "Verbinden lukt niet. Bel 088 123 4567." (default: "Verbinden lukt niet. Probeer het later opnieuw.") |
| `closed-text` | `string` | Why the conversation is `closed`, such as "Je bent in een ander tabblad verdergegaan." (default: "Je kunt niet meer reageren.") |
| `reconnecting` | `boolean` | The connection is lost and the app is restoring it: a line above the field says so, and sending keeps the text in the field, with "Niet verstuurd" in red on the line |
| `closed` | `boolean` | The conversation goes on elsewhere or has ended: the field makes way for `closed-text`, and keeps its text. Also without a field, to say you can no longer reply |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The nldd-message-list, which scrolls here: straight in it, or through a slot of an element of your own. Something about the whole conversation, such as an nldd-banner, can go before it and stays in view. |
| `footer` | The nldd-message-composer, under the messages. Empty, it is a conversation you can only read. |
| `closed` | Under `closed-text` while `closed`: a button that takes the conversation up again here, such as "Hier verdergaan" |

## Navigation

### `<nldd-breadcrumbs>`

A trail of `nldd-breadcrumbs-item`s separated by `›`, rendered as a `<nav>` landmark wrapping a `<div role="list">` (with each item carrying `role="listitem"`). Explicit ARIA roles travel reliably across the slot boundary where the implicit `<ol>`/`<li>` mapping is inconsistent across AT + browser combos. The trail flows as text: when it doesn't fit, it wraps between items and within a long item, which breaks as the text of a button (a word of at least 12 letters by syllable). A chevron stays on the line of the last word of its item.

**Keywords:** breadcrumb, kruimelpad, current.

**Rules** (`nldd lint`)

- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `subpage-needs-breadcrumbs` (hint): Add an nldd-breadcrumbs to the footer: a page below the home has a back button and a breadcrumb.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `accessible-label` | `string` | Override the nav's aria-label. Defaults to the i18n value (NL: "Kruimelpad"). |
| `translations` | `object` | Override translation keys; unset keys fall back to the Dutch default. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | `nldd-breadcrumbs-item` children. |

### `<nldd-breadcrumbs-item>`

A single entry in an `nldd-breadcrumbs` list. Renders as a link when `href` is set, as plain text marked `aria-current="page"` when `current` is set, and as plain text otherwise. Each item renders its own trailing `›` separator; the last item in the list hides it via `:host(:last-of-type)`.

**Rules** (`nldd lint`)

- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Item label. Content in the default slot wins. |
| `current` | `boolean` | Marks this item as the current page (renders as plain text + `aria-current="page"`). Typical use is on the last item. |
| `href` | `string` | Link target. Ignored when `current` is set. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Item label. Wins over `text`. |

### `<nldd-document-tab-bar>`

A horizontal tab bar for document tabs with an automatic overflow button and an end slot for action buttons. Exports both NLDDDocumentTabBar and NLDDDocumentTabBarItem.

**Keywords:** tabbladen, selected, current.

**Related:** `<nldd-tab-bar>`.

**Rules** (`nldd lint`)

- `document-tab-bar-needs-name`: nldd-document-tab-bar needs `accessible-label` for a meaningful navigation landmark name; without one it falls back to a generic name.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `navigation` | `boolean` | Renders a nav landmark instead of tablist; use when items have hrefs |
| `accessible-label` | `string` | Accessible name for the navigation landmark |
| `translations` | `object` | Translation overrides; unset keys fall back to Dutch. Available keys: 'components.document-tab-bar.show-more-tabs-action' (default: 'Toon meer tabbladen') |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-document-tab-bar-item elements |
| `end` | Action buttons (e.g. new tab) |

**Events**

| Event | Description |
| --- | --- |
| `tab-change` | Fired when a tab is selected; detail: { item } |
| `tab-dismiss` | Fired when a tab is dismissed; detail: { item, nextItem } |
| `tab-empty` | Fired when the last tab is dismissed |
| `reorder` | Fired when a tab is moved, by dragging or with Shift+Arrow; detail: { fromIndex, toIndex } |

### `<nldd-document-tab-bar-item>`

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Primary text |
| `short-text` | `string` | Short primary text (visible below 200px width) |
| `supporting-text` | `string` | Supporting text |
| `short-supporting-text` | `string` | Short supporting text (visible below 200px width) |
| `selected` | `boolean` | Selected state (managed by nldd-document-tab-bar) |
| `href` | `string` | Optional link URL; renders an anchor instead of a div |

**Events**

| Event | Description |
| --- | --- |
| `select` | Fired when the item is activated; detail: { item } |
| `dismiss` | Fired when the dismiss button is clicked; detail: { item } |

### `<nldd-link>`

Hyperlink component with two modes: 1. **Standalone (sized)**: set `size="xs"|"sm"|"md"|"lg"` for menus, action areas or overviews. Fixed text size, `display: inline-flex` with `gap` for icon spacing. 2. **Inline (inherit)**: leave `size` out or set `size="inherit"` explicitly. The link inherits `font-size`, `line-height` and `font-family` from its surroundings. Text wraps naturally across lines (`display: inline`). Icons work here too; the natural whitespace between icon and text provides the spacing. For links in CMS or markdown output, where the `<a>` arrives as HTML, `<nldd-rich-text>` with a raw `<a>` remains the route to take. Put an `<a>` in the default slot and the component draws no link of its own: it gives yours its look instead. A page then has the link in its HTML before any script runs, for a search engine that does not render the page, a link preview or reader mode, and a router gets the click: put the `<Link>` of React Router or Next in it, which renders an `<a>` and navigates itself. Without that, every click on a link in a shadow root loads the whole page. <nldd-link size="md"><a href="/patronen">Patronen</a></nldd-link> Everything about the link goes on the `<a>`: `href`, `target`, `rel`, `download`, and its text. Those attributes, `text`, `start-icon` and `end-icon` do nothing on `nldd-link` then. An icon goes in the `<a>` as an nldd-icon, so it is part of what you click and inside the focus ring. `size`, `accessible-label`, `accessible-description`, `accessible-described-by`, `interestfor`, `no-tab` and `disabled` keep working: the component sets `aria-label`, the description, `tabindex` and `aria-disabled` on your `<a>`, and leaves an attribute you set yourself alone. With `target="_blank"` it adds `noopener noreferrer` to the `rel` of the `<a>`, as it does to its own. A disabled link ignores a click before your router sees it. The hint about another website, a new tab or a download goes on it as `aria-description`, so a screen reader reads it after the name, after the text of `accessible-description`. `accessible-described-by` points the `<a>` at the elements it names. Not as hidden text in the `<a>`: a framework that renders the `<a>` owns its children, and an extra one breaks hydration. One `<a>` per link. The look of the `<a>` comes from the global stylesheet, `dist/css/link.css` or `global.css`, which includes it, so the link looks right before the component loads, and without script.

**Keywords:** koppeling.

**Related:** `<nldd-button>`.

**Rules** (`nldd lint`)

- `card-clickable-no-control` (hint): Drop this control: the whole card already is one link and one tab stop.
- `card-no-loose-link` (hint): Set `href` and `accessible-label` on the card and drop this link: then each choice is one link and one tab stop.
- `download-target-no-effect`: `target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.
- `filter-no-clear-all` (hint): Let each nldd-token remove its own filter instead: one misclick here costs the whole selection, with no way back.
- `interestfor-not-found`: `interestfor` names no nldd-popover in this tree, so nothing opens on interest.
- `link-anchor-attributes-no-effect`: nldd-link holds an `<a>` of its own, so `href`, `target`, `rel`, `download`, `text`, `start-icon` and `end-icon` on nldd-link do nothing. Put them on the `<a>`, and an icon in it as nldd-icon.
- `link-file-needs-format` (hint): Name the format and the size in the link text, such as "Jaarverslag (pdf, 2 MB)".
- `link-max-one-anchor`: nldd-link holds more than one `<a>`. Give each link an nldd-link of its own.
- `link-needs-href`: Give it an `href`, or the `<a>` in it one, or use nldd-button when it performs an action: what looks like a link has to be one.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `link-no-vague-text` (hint): Make the destination or the subject the link text, such as "Lees meer over dakisolatie".
- `login-link-needs-full-verb` (hint): A link to the login screen does not log in itself, so use the full verb: "Inloggen".
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'inherit'\|'xs'\|'sm'\|'md'\|'lg'` | Text size: 'inherit' (the default) follows the surrounding text and lays the link out inline, so it wraps in running prose. 'xs' \| 'sm' \| 'md' \| 'lg' pin a size and switch to inline-flex, which baseline-aligns a start or end icon with an explicit gap. |
| `text` | `string` | Link text. Content in the default slot wins. |
| `start-icon` | `string` | Icon before the text |
| `end-icon` | `string` | Icon after the text |
| `interestfor` | `string` | ID of an nldd-popover that previews where the link goes, looked up in the tree of this link. It opens on interest instead of on a click: when the pointer rests on the link, when it gets keyboard focus, and on a long press on touch. A click or a tap still follows the link. Focus stays on the link, the popover's content is read as the link's description, and Escape closes it. The pointer can move onto the popover without closing it. Information only: put no link or button in it. Keep the popover outside the paragraph: a link stands in a `<p>`, and a `<p>` of your own inside it would close that paragraph. One popover can serve several links. Keep `accessible-label` on it: it is left out while the popover describes a link. |
| `accessible-label` | `string` | Accessible label for screen readers |
| `no-tab` | `boolean` | Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable. |
| `href` | `string` | Link target |
| `target` | `string` | Link target (e.g. '_blank'); adjusts rel automatically. With '_blank' the link adds a visually hidden "opent in nieuw tabblad" announcement for screen readers (WCAG 2.1 SC 3.2.2). An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. |
| `rel` | `string` | Link rel attribute; with target '_blank', 'noopener noreferrer' is added to whatever you set |
| `download` | `string` | Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab. |
| `disabled` | `boolean` | Disabled state. Avoid it where you can; the design guidelines say why. |
| `translations` | `object` | Override translation keys (e.g. the "opent in nieuw tabblad" announcement); unset keys fall back to Dutch. |
| `accessible-description` | `string` | A description in words, read after the name, role and state, as `aria-description` would. Extra information, never the name: a button with only an icon still needs its `accessible-label`. Not shown; prefer `accessible-described-by` to text that is on the page. That one wins when it finds an element, as `aria-describedby` wins from `aria-description`. |
| `accessible-described-by` | `string` | IDs of elements whose text describes this control, separated by spaces, as `aria-describedby` takes them. Looked up in the tree of this element and handed to the control inside, where an `aria-describedby` on the host would not reach. Read after the name, role and state, after the help and error text of an nldd-form-field. Looked up again on each render and when focus comes in, so an element added later counts from then on. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Link text. Wins over `text`. Or an `<a>` of your own, which takes the place of the link the component draws. |
| `start-icon` | Custom icon before the text. Wins over `start-icon`. |
| `end-icon` | Custom icon after the text. Wins over `end-icon`. |

**Plain HTML it styles:** `<a>`. `nldd lint --pure` reports plain HTML only where no component styles it.

### `<nldd-link-group>`

A set of related `nldd-link` elements, such as the links under the name of a service in a footer or the links to the other parts of a site. The links sit in a row that wraps onto the next line when they do not fit, or stacked with `orientation="vertical"`. With `horizontal-alignment="center"` the whole set is centered, line by line, so a short list reads as one cloud in the middle. The group is a `nav` landmark with the links as a list, so a screen reader says how many there are. Give it an `accessible-label` as soon as a page has more than one `nav`, so each landmark can be told apart. The group sets its `size` on every link in it: links in one group are the same size.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `'xs'\|'sm'\|'md'\|'lg'` | Text size, set on every link in it: 'xs' \| 'sm' \| 'md' \| 'lg' (default: 'md') |
| `horizontal-alignment` | `'left'\|'center'` | Alignment of the links: 'left' \| 'center' (default: 'left') |
| `orientation` | `'horizontal'\|'vertical'` | Layout direction: 'horizontal' (a row that wraps) \| 'vertical' (default: 'horizontal') |
| `accessible-label` | `string` | Accessible name of the nav landmark |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-link elements |

### `<nldd-menu-bar>`

Horizontal row of nldd-menu-bar-item elements with automatic overflow detection. Items that do not fit are hidden behind an overflow button with a popover menu. The `current` item always stays in the bar: if it would fall in the part that does not fit, the items before it go to the menu instead, all of them if the current item alone is wider than the bar. When an item in the menu becomes current, it swaps with the last item in the bar, as in nldd-tab-bar; one that is in the bar changes nothing about what is shown.

**Keywords:** menubalk, current.

**Related:** `<nldd-tab-bar>`, `<nldd-top-navigation-bar>`.

**Rules** (`nldd lint`)

- `menu-bar-needs-name`: No `accessible-label` set. A page with more than one nav landmark needs a unique label on each, so they can be told apart.
- `top-navigation-bar-max-three-items` (hint): Keep the bar to search, language and account: the pages together are the navigation.
- `top-navigation-bar-utility-needs-priority` (hint): Set content-priority="text", so "Zoeken" and "NL" stay readable on a narrow screen.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `compact` | `boolean` | Propagates the compact attribute to slotted items (activates content priority) |
| `accessible-label` | `string` | aria-label for the nav landmark |
| `overflow-text` | `string` | Text for the overflow button (default through i18n) |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-menu-bar-item elements |

### `<nldd-menu-bar-item>`

Interactive building block for use in a menu bar. Renders as an <a> (with href) or a <button> (without href). Supports an icon, text, a disclosure indicator, and an expandable popover through a slotted `<nldd-menu>` (or another popover element).

**Keywords:** current.

**Rules** (`nldd lint`)

- `avatar-in-menu-bar-needs-decorative` (hint): Set `decorative`: the name and the text of the item are already there.
- `avatar-in-menu-bar-needs-icon-aligned` (hint): Set `icon-aligned` and `color="content"`, so the avatar lines up with the icons next to it and takes their color.
- `language-item-needs-name`: Set an `accessible-label` such as "Taal: Nederlands (NL)": a screen reader otherwise spells out the letters.
- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `login-link-needs-full-verb` (hint): A link to the login screen does not log in itself, so use the full verb: "Inloggen".
- `navigation-no-vague-label` (hint): Name the subject or the goal instead, such as "Ondersteuning" for "Service", so nobody has to guess what is behind it.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `top-navigation-bar-max-three-items` (hint): Keep the bar to search, language and account: the pages together are the navigation.
- `top-navigation-bar-utility-needs-priority` (hint): Set content-priority="text", so "Zoeken" and "NL" stay readable on a narrow screen.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `icon-only` | `boolean` | Hide the text visually (always). The text then shows as a tooltip on hover and focus. |
| `text` | `string` | Text of the item |
| `icon` | `string` | Optional icon name (nldd-icon) |
| `expandable` | `boolean` | Show the disclosure icon and open the slotted `<nldd-menu>` on click. The control then says `aria-haspopup="menu"`, except for a menu with `variant="navigation"`: that is a list of links, so the control only says `aria-expanded`. |
| `haspopup` | `string` | aria-haspopup value (e.g. "menu", "dialog") |
| `accessible-label` | `string` | Override aria-label |
| `current-type` | `string` | aria-current value when current is true ('page', 'step', 'location', 'true'). Default: 'page' |
| `content-priority` | `'icon'\|'text'` | Decides what stays visible in compact mode: 'icon' hides the text, 'text' hides the icon. A bar is compact on a narrow screen and also at 200% zoom on a desktop, so with 'icon' the text is gone there too and shows as a tooltip instead. |
| `expanded` | `boolean` | Whether the matching popover is open; sets aria-expanded on the button when expandable or haspopup is set. Tracked automatically for a slotted `<nldd-menu>`. |
| `open` | `boolean` | Whether the linked popover or menu is open |
| `current` | `boolean` | Mark as the active or current item |
| `href` | `string` | Optional link URL. Without href it renders as a button. |
| `disabled` | `boolean` | Turn interaction off. Avoid it where you can; the design guidelines say why. |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | Takes the place of the icon: an `nldd-avatar` for the person who is signed in, for instance. It gets the size of an icon, and follows `content-priority` and `icon-only` as the icon does. Wins over `icon`. |
| _(default)_ | Content of the expandable popover. Wrap items in an `<nldd-menu>` so this component does not have to duplicate the menu API (variant, accessible-label, translations, filterFn and so on). Event listeners on items work directly, because nothing is cloned anymore. |

**Events**

| Event | Description |
| --- | --- |
| `select` | On a click on a non-expandable button item (bubbles, composed) |

### `<nldd-pagination>`

A pagination control for navigating between pages of content. Where there is no room for the page buttons it shows a `<select>`, with the same open list as nldd-dropdown.

**Keywords:** paginering, current.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `centered` | `boolean` | Centers the pagination in the container (host fills row, items grouped in the middle) |
| `href-pattern` | `string` | URL pattern with a {page} placeholder, renders links instead of buttons |
| `current` | `number` | Currently active page (1-based) |
| `total` | `number` | Total number of pages (recommended max: 200 for compact select performance) |
| `disabled` | `boolean` | Disabled state. Avoid it where you can; the design guidelines say why. |
| `translations` | `object` | Translations; unspecified keys fall back to Dutch |

**Events**

| Event | Description |
| --- | --- |
| `page-change` | On a page change (detail: { page: number, href?: string }). Only cancelable in href mode: preventDefault() blocks navigation (SPA). |

### `<nldd-search>`

Search in an overlay: a field at the top, room for filters under it, and the results below. From md it is a window near the top of the screen, on sm a bottom sheet that opens together with the on-screen keyboard. The overlay scrolls as a whole; the field stays in place. Put the button or the nldd-search-field that opens it in the `trigger` slot. A button opens it on a click. A field opens it on a click, on Enter and as soon as someone types, and what was typed goes along; focus alone does nothing, so Tab goes past it. Does the button stand somewhere else, such as an nldd-menu-bar-item in the bar of a website, leave the slot empty and call show() on its click. The app does the searching. Listen to `input` and show what matches: as nldd-list-item rows (with `href` or `button`) in one or more `<nldd-list type="listbox">` in the default slot. Several lists make groups; the arrow keys go through all of them. Hide a row that does not match with `hidden`, or render the rows anew. Set `loading` while results are fetched. Recent searches or pages go in the `suggestions` slot, as rows of a plain nldd-list: nothing is searched yet, so Tab goes through them like any list. For a recent search, set `value` and call focus(); for a page that opens without a reload, call hide(). The app keeps them, so think of who else uses the device, and give a way to clear them. Focus stays in the field. Once someone types, the first option is the active one, ArrowUp and ArrowDown move it, and Enter follows it. With an empty field there is no best match, so none is active until an arrow key. Escape empties the field, and closes the search when it is empty. Opened with a tap, no option is active until an arrow key: Enter then puts the on-screen keyboard away to show the results, and a tap opens one. For a field that filters a list or table on the page itself, use nldd-search-field.

**Keywords:** zoeken, zoekvenster, spotlight, command palette, listbox, overlay, sheet.

**Related:** `<nldd-search-field>`, `<nldd-combo-box>`, `<nldd-list>`, `<nldd-window>`, `<nldd-sheet>`.

**Rules** (`nldd lint`)

- `list-listbox-needs-search`: A `type="listbox"` list has no search field or keyboard of its own. Put it in an nldd-search, which finds and follows its options.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `width` | `string` | CSS width from md (default: 640px). Never wider than the screen. The window grows with its results, up to 640px high. |
| `placement` | `'floating'\|'top'` | Where the window stands from md: `floating` (default) a little below the top of the screen, for a search button; `top` against the top edge, over the bar, for a search field in that bar. On sm it is a bottom sheet either way. |
| `placeholder` | `string` | Placeholder of the field (default: a translated 'Zoeken') |
| `accessible-label` | `string` | Accessible name of the overlay and its field: what is searched, such as 'Zoek in de documentatie'. Without it, 'Zoeken'. |
| `open` | `boolean` | Whether the search is open. Set it to open or close the search, as an alternative to show() and hide(). The search clears it itself when it closes another way, so bind it together with the close event. |
| `loading` | `boolean` | Results are being fetched: shows an activity indicator while there are no results, instead of saying there are none. |
| `value` | `string` | The text in the field. It stays when the search closes, and is selected when it opens again. |
| `translations` | `object` | Override translation keys; unset keys fall back to the Dutch default. |

**Slots**

| Slot | Description |
| --- | --- |
| `trigger` | The nldd-button, nldd-icon-button or nldd-search-field that opens the search. It stays in its place on the page. |
| `filters` | Controls that narrow the results, under the field. They scroll along with the results. |
| _(default)_ | The results: one or more `<nldd-list type="listbox">`, with an nldd-title above each when there are groups. |
| `suggestions` | Shown while the field is empty and there are no results: what to start from, such as recent pages in an nldd-list or an nldd-link-group. Hide it with `hidden` while there is nothing in it. Without them the window is only the field, and the sheet, which has the room, asks for a search term. |
| `empty` | Shown when there is a query and nothing matches. By default it says there are no results. |
| `notifications` | Where the notifications area lands while this overlay is open, so a notification is not left inert behind it. Filled by the package; leave it alone. |

**Events**

| Event | Description |
| --- | --- |
| `input` | When the text in the field changes (detail: { value }). Show what matches it. |
| `search` | On Enter when no option is active (detail: { value }), such as to go to a page with all results. After opening with a tap that is every Enter, also with results on screen. |
| `choose` | When a result is chosen, by a click or Enter (detail: { item }). The search then closes; preventDefault() keeps it open. A click that opens a link in a new tab does not count. |
| `open` | When the search opens |
| `close` | When the search has fully closed. Does not bubble. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the search |
| `hide()` | Closes the search |
| `focus()` | Focuses the field while the search is open, such as after a button in the results that goes away, and else what opens it |

### `<nldd-skip-link>`

Accessibility pattern that lets keyboard users skip past content. Wraps content in a default slot. Not only for the header of a page. Any block with many stops that someone on a keyboard often wants to get past can have one: a set of filters, a long toolbar, a table of contents. Keep it to blocks like that; a skip link before every section is one more stop on the way, not one less. Without href it moves focus to the first rendered element after the skip link, so the next Tab lands on the first link or button in it. An element that is not rendered, such as a `<noscript>`, a `<script>` or anything hidden, is passed over. Make sure a rendered element follows the component, otherwise the skip link has no effect. With an `href` that points at an id on the same page, the link scrolls to that element and moves focus to it too. The target needs no `tabindex` of its own. An href to another page is left to the browser. Around the header of a page, in `slot="header"` of nldd-page or around an nldd-top-navigation-bar, it knows what follows, and its default text is "Ga naar de hoofdinhoud". Anywhere else it cannot know what it skips, and the default only says "Sla over". Name it there with `text`: "Sla filters over", "Sla inhoudsopgave over".

**Keywords:** overslaan, naar de inhoud.

**Rules** (`nldd lint`)

- `filter-sidebar-needs-skip-link` (hint): Put an nldd-skip-link above the filters, with an `href` to the results, so a keyboard user need not pass every filter.
- `skip-link-goes-around-header` (hint): Wrap the bar in an nldd-skip-link in `slot="header"`, so a keyboard user can go straight to the content.
- `skip-link-needs-target`: No rendered element follows the skip link, so it has nothing to move focus to. Put the content it skips to right after it, or point `href` at the id of the target.
- `skip-link-needs-text` (hint): Name what the skip link skips with `text`, such as "Sla filters over". Its default only says "Sla over".
- `skip-link-target-needs-focusable`: The target did not take focus, so the skip link did nothing. It is probably hidden or inert.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Text of the skip link. Name what is skipped. Falls back to "Ga naar de hoofdinhoud" around the header of a page, and to "Sla over" elsewhere. |
| `href` | `string` | Optional external target id. Without href it jumps to the first rendered element after the skip link. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Content that can be skipped |

### `<nldd-tab-bar>`

A horizontal navigation bar with mutually exclusive tabs. Exports both NLDDTabBar and NLDDTabBarItem. When the tabs do not fit, the ones that do not fit go behind a "Meer tabs" button at the end, in a menu. The current tab always stays in the bar: if it would fall in the part that does not fit, another tab goes to the menu in its place. While tabs are in the menu, the bar fills its container and the tabs in it share the width in proportion to their own. Choosing a tab in the bar changes nothing about what is shown; choosing one from the menu swaps it with the last tab in the bar, so the bar does not jump. `centered` has no effect then. In an nldd-toolbar the other items go to the toolbar's menu first, by their priority; when it is the bar's turn, it narrows down to the current tab beside its button, and only then moves into the toolbar's menu as a whole. Tabs are hidden, never moved, so a framework that renders them finds them where it put them. Only a tab that does not fit on its own is cut off.

**Keywords:** tabs, tabbladen, current.

**Related:** `<nldd-document-tab-bar>`, `<nldd-segmented-control>`, `<nldd-menu-bar>`.

**Rules** (`nldd lint`)

- `tab-bar-href-needs-navigation`: Tabs with `href` go to another page: add `navigation`, so the bar is a nav with aria-current="page" instead of a tablist, and set `current` on the tab of the page you are on.
- `tab-bar-needs-name`: nldd-tab-bar needs `accessible-label`, so a screen reader can say what the tabs are for.
- `tab-bar-needs-priority` (hint): Give the tab bar a high `priority`, so it is the last to move to the overflow.
- `tab-bar-overflow-needs-radio-group` (hint): Give the tab bar an nldd-menu-group in `slot="overflow"`, with a type="radio" item per tab.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'icon-and-text'\|'text'\|'icon'` | Visual mode: 'icon-and-text' \| 'text' \| 'icon'. When unset, the variant is inferred from each item's content. Drives the layout at every size. |
| `size` | `'md'\|'lg'` | Size: 'md' \| 'lg' (default: 'md'). 'lg' enlarges the touch target; the per-variant layout is preserved (icon-and-text stacks the icon over the text, text renders large text, icon renders a larger icon-only control). |
| `centered` | `boolean` | Centers the tabs in the container (host fills the row, tabs group in the middle) |
| `navigation` | `boolean` | Renders a nav landmark instead of tablist; use for href-based items that navigate between routes |
| `accessible-label` | `string` | Accessible name for the navigation region; defaults to 'Tabs' |
| `disabled` | `boolean` | Disables the whole bar: dims it, blocks pointer interaction, and takes the tabs out of the tab order. Avoid it where you can; the design guidelines say why. |
| `translations` | `object` | Override translation keys (e.g. the overflow button label); unset keys fall back to Dutch. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | nldd-tab-bar-item elements |

**Events**

| Event | Description |
| --- | --- |
| `tab-change` | When a tab is selected; detail: { item: NLDDTabBarItem } |

### `<nldd-tab-bar-item>`

**Rules** (`nldd lint`)

- `link-no-underscore-in-url` (hint): Use hyphens in this URL instead of underscores: a search engine reads an underscore as part of the word.
- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `tab-bar-href-needs-navigation`: Tabs with `href` go to another page: add `navigation`, so the bar is a nav with aria-current="page" instead of a tablist, and set `current` on the tab of the page you are on.
- `tab-bar-item-selected-renamed`: `selected` is now `current` and the old attribute does nothing; rename it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'icon-and-text'\|'text'\|'icon'` | Forces this presentation on this item, over the one from nldd-tab-bar |
| `size` | `'md'\|'lg'` | Size: 'md' (default) \| 'lg'. Set by nldd-tab-bar from its own size; 'lg' enlarges the touch target while keeping the variant layout. |
| `text` | `string` | Tab text; also the accessible name of an icon-only item |
| `icon` | `string` | Icon name for nldd-icon; an icon in the icon slot wins. The icon and icon-and-text variants fall back to a placeholder icon when neither is provided. |
| `controls` | `string` | Id of the element this tab shows, looked up in the tab's own tree. The tab announces it as the content it controls (`aria-controls`). Give that element `role="tabpanel"` and an `aria-labelledby` with the id of this item, which names it after the tab. No effect in a `navigation` bar. |
| `accessible-label` | `string` | Accessible name of the tab, instead of its `text` and its badge. Start it with the visible text, so voice control finds the tab by what is on screen. For a count, set `accessible-label` on the badge instead: the tab is then called "Start 10 taken". |
| `current` | `boolean` | The item you are on. A tab bar switching content manages it itself and renders it as `aria-selected`; a `navigation` bar leaves it to the consumer, since it follows the route, and renders it as `aria-current="page"`. Unlike a list row, which separates `current` from `selected` because it can be both at once, a tab bar has exactly one active item. |
| `href` | `string` | Optional link URL; renders an anchor instead of a button |

**Properties** (set in JavaScript, no matching attribute)

| Property | Type | Description |
| --- | --- | --- |
| `controlsElement` | `Element \| null` | The element this tab shows, for where an id does not reach: content in another shadow root, or content a framework renders after the tab (`controls` is looked up when the page loads and on every update of the tab, such as when it becomes current). Wins over `controls`. Browsers without element references (`ariaControlsElements`) get no relation. |

**Slots**

| Slot | Description |
| --- | --- |
| `icon` | Icon content, such as an `<img>`. Wins over `icon`. The overflow menu shows a copy, made again each time the menu opens, so a new `src` shows there too. |
| `badge` | An `nldd-badge` for a count or a dot, and nothing else. The tab puts it on the corner of the icon when only the icon shows or the text is below it, and after the text otherwise. It is part of the name of the tab: with `number="10"` and `accessible-label="10 taken"` on the badge, a screen reader hears "Start 10 taken". In the overflow menu its text or number stands at the end of the item; a dot does not show there, but is still in the name. Leave the badge out when there is nothing to count, since it shows a 0. |

**Events**

| Event | Description |
| --- | --- |
| `select` | When the item is activated; detail: { item: NLDDTabBarItem } |

### `<nldd-top-navigation-bar>`

The top bar of a page: a logo bar with the Rijkslogo and an optional wordmark, and below it the main bar with the website title, a back button, the global navigation and the utility navigation. On a narrow screen the global navigation moves into a menu sheet behind the menu button, and the ribbon stands alone: the wordmark is hidden, but still names the logo for a screen reader. The bar spans the window, so it follows the window's width (sm, md, lg) and not that of its parent: put it in a narrower box and it still lays out for the window. The top bar of a website, and of nothing else: put it in the `header` slot of an `nldd-page`. Do not combine it with a split view. A split view is the layout of an application, whose panes carry a bar of their own, usually an `nldd-toolbar`, and a site header above it gives a second layer of navigation and a second thing that scrolls. Does a page need a sidebar under this bar, use an `nldd-sidebar-section` inside that `nldd-page`.

**Keywords:** header, navbar, navigatiebalk.

**Related:** `<nldd-top-title-bar>`, `<nldd-menu-bar>`.

**Rules** (`nldd lint`)

- `back-link-no-vague-text` (hint): Name the page it goes to, such as "Aanvragen": it goes up a level, not back to where someone came from.
- `breadcrumbs-goes-in-footer` (hint): Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `skip-link-goes-around-header` (hint): Wrap the bar in an nldd-skip-link in `slot="header"`, so a keyboard user can go straight to the content.
- `skip-link-needs-text` (hint): Name what the skip link skips with `text`, such as "Sla filters over". Its default only says "Sla over".
- `subpage-needs-breadcrumbs` (hint): Add an nldd-breadcrumbs to the footer: a page below the home has a back button and a breadcrumb.
- `top-navigation-bar-max-three-items` (hint): Keep the bar to search, language and account: the pages together are the navigation.
- `top-navigation-bar-no-menu-row` (hint): Leave `global` empty and let the pages be the navigation: put the entries on the home page as `nldd-card` or `nldd-list`, and keep search and language in `utility`.
- `top-navigation-bar-no-same-href`: `logo-href` and `website-href` go to the same page; leave out `logo-href` so the start page is one link instead of two.
- `top-navigation-bar-utility-needs-priority` (hint): Set content-priority="text", so "Zoeken" and "NL" stay readable on a narrow screen.
- `website-no-sticky-header`: A website lets its header scroll away: a fixed one takes room from the content.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `no-logo` | `boolean` | Hides the whole logo bar, wordmark included. |
| `width` | `string` | Limits the bar content to a max-width so it lines up with the page sections. 'full' fills the entire width, or pass your own CSS length. |
| `logo-title` | `string` | Title of the wordmark next to the logo, from md up. Without it the logo stands alone. |
| `logo-subtitle` | `string` | Subtitle under the wordmark title. Only visible when there is a wordmark. |
| `logo-supporting-text-1` | `string` | First supporting line under the wordmark title. Only visible when there is a wordmark. |
| `logo-supporting-text-2` | `string` | Second supporting line under the wordmark title. Only visible when there is a wordmark. |
| `logo-href` | `string` | URL for the logo and wordmark. Without it they are not a link but an image with an accessible label. Leave it out when `website-href` already goes to the same page: two links to the start page side by side are two tab stops and the same link twice in a screen reader's list of links. |
| `website-title` | `string` | Name of the website or application, above the menu bar. Empty leaves the title line out. On a narrow screen it has a line of its own, centered (under the ribbon, or alone without a logo), and a long name wraps; on md and lg it sits beside the menu on one line, so keep it short enough to fit there. |
| `website-href` | `string` | URL for the website title. Without it the title stays plain text. |
| `back-text` | `string` | Text of the back button. The button appears as soon as back-text or back-href is set; without text it falls back to the translation ("Terug"). |
| `back-href` | `string` | URL of the back button. Without it a click fires the `back-click` event, so the consumer navigates itself. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `global` | The global navigation: an nldd-menu-bar with nldd-menu-bar-item elements. On narrow widths these items move into the menu sheet behind the menu button. |
| `utility` | The utility navigation, such as search and language: an nldd-menu-bar with nldd-menu-bar-item elements. Stays in the bar on every width. |

### `<nldd-top-title-bar>`

A toolbar for page and container headings with optional navigation and action buttons. The component has two states: - Default: the back button shows the previous page title as a text button - Compact (class `is-compact`): the back button is an icon button, a divider and the toolbar title are visible When `collapse-anchor` is set, the `is-compact` class is automatically applied as soon as the top of the anchor element reaches this bar's own top edge (the sticky header line). Measuring the bar rather than the page keeps it correct in both nested and root scroll modes; it also re-points at the live scroll target when the page switches mode. Without `collapse-anchor` the bar takes a static state: compact when `text` is set (so the title shows in the title-group), non-compact otherwise (so the `back-text` button stays visible). An anchored bar hides its own title from assistive technology. The anchor is the heading the title swaps in for, so both carry the same words: once you scroll past the heading, a screen reader would otherwise find the same title twice. Sighted readers see one at a time, and this makes that true for everyone. Anchor at the heading, then, and not at some other element that happens to sit at the right height: the bar hands its title over to it. An `nldd-title` anchor without a `heading-level` gets the bar's own, so the title it takes over is a heading of the same level. An anchor that is no heading at all, and holds none, would leave the page without one: the bar then keeps its own title for assistive technology and warns in development. A click or tap on the title of an anchored bar scrolls its page back to the top. It is a shortcut for pointer and touch: the title is hidden from assistive technology there, and a keyboard has Home. A bar that keeps its own title for assistive technology does not have it. The title stays on one line and is cut off with an ellipsis when it does not fit, which on a narrow screen or at 400% zoom is soon. The bar is therefore not the place for the full title: put that in an `nldd-title` at the top of the content, which wraps and always fits, and point `collapse-anchor` at it. A bar without an anchor holds the only copy of its title, so keep that one to a word or two.

**Keywords:** app bar, title bar, titelbalk.

**Related:** `<nldd-top-navigation-bar>`.

**Rules** (`nldd lint`)

- `back-link-no-vague-text` (hint): Name the page it goes to, such as "Aanvragen": it goes up a level, not back to where someone came from.
- `pane-title-bar-needs-back` (hint): Set `back-text` to the name of the previous pane: on a smaller screen that pane goes away, and this is the way back to it.
- `pane-title-bar-needs-level` (hint): Set heading-level="2" on the title bar of a pane beside the main content: the screen has one h1.
- `sheet-needs-dismiss`: Set `dismiss-text` on the title bar, so the sheet has a visible way out.
- `sheet-title-bar-needs-anchor` (hint): Put an nldd-title above the form and point `collapse-anchor` at it: the bar stays quiet until the heading scrolls away.
- `top-title-bar-anchor-needs-heading`: `collapse-anchor` points at an element that is no heading and holds none. The bar keeps its own title as the heading, so the page has one, but a screen reader now finds the title twice. Point the anchor at the nldd-title that starts the content.
- `top-title-bar-anchor-no-effect`: `collapse-anchor` has no effect without `sticky-header` on the nldd-page: the bar scrolls away before it turns compact.
- `top-title-bar-anchor-not-found`: `collapse-anchor` matches nothing yet. If it never renders, the bar keeps its own title and reads it out twice.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `text` | `string` | Title of the bar, rendered as the heading in the title group. One line, cut off with an ellipsis when it does not fit; see above for a title that can run long. |
| `supporting-text` | `string` | Text under the title. |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Heading level of the title: 1–6 (default: 1). Lower it where the bar is not the top of the page, such as a pane beside content that already has its h1. |
| `back-text` | `string` | Text of the back button and its accessible name. Empty hides the back button (and the divider), except in the header of an nldd-page with `parent`: the bar then takes the title of that parent page. |
| `back-href` | `string` | URL for the back button; renders a link and suppresses the `back` event. |
| `back-in-pane` | `boolean` | The back button goes to an earlier page in the same pane of an nldd-navigation-split-view, such as from a person to the address book they came from. The split view then leaves the button in view. Without it, the button is taken to lead to the pane before this one, and is hidden while that pane is in view. |
| `dismiss-text` | `string` | Text of the dismiss button. Empty hides that button. |
| `collapse-anchor` | `string` | Id of the element whose top edge triggers the compact state on scroll. Without it the state is static (see above). |

**Slots**

| Slot | Description |
| --- | --- |
| `toolbar` | Optional buttons to the left of the dismiss button |

**Events**

| Event | Description |
| --- | --- |
| `back` | Fired when the back button is clicked (not fired when back-href is set). It bubbles and is composed, so an ancestor hears it too, which is how nldd-navigation-split-view lets a consumer catch the back of any pane in one place. Listen in one place then: bound to both this bar and an ancestor, a single press runs the handler twice. |
| `dismiss` | Fired when the dismiss button is clicked. Bubbles and is composed, with the same caveat as `back`. |

## Status & feedback

### `<nldd-activity-indicator>`

Layout placeholder that fills its parent and centers an indeterminate activity indicator. By default the indicator is held back for 1000ms so brief loading states don't flash; once the delay passes it fades in. Set `timing="instant"` to skip the delay (the fade-in still plays). This is what embedding components such as `nldd-button` use for their loading state. Sizing: fills its parent where the parent lets it (a flex column such as `nldd-container`, a grid, or a fixed height) and centers itself there. Where the parent has no height of its own, give it one: a `min-height` matching the content you expect, such as `<nldd-container min-height="240px">`. As a safety net the host already takes the indicator's size (circle, plus the label with `show-text`) during the delay, so nothing shifts when it fades in; once `complete` is set it gives that space up. Label size follows `size`, not the surrounding text, so the circle and its label keep the same proportion everywhere: body-xs at 16 and 20, body-sm at 24 and 28, body-md from 32. Keep the label short; a longer explanation belongs in the area as regular text. The default indicator is a simple icon-sized circle in the `--context-content-color` that the surface, button or row around it sets, so a spinner in a selected row or a filled button takes that row's or button's color. An optional label sits below (hidden unless `show-text` is set). The indicator is always indeterminate; when you know the progress, show `nldd-progress-bar` or `nldd-progress-circle` instead. Icon alignment: the visible ring already sits at 5/6 of its box (the SVG's r=9 plus a 2-unit stroke in a 24 view-box, the same optical inset a filled icon glyph has), so a standalone spinner lines up with an icon or an `icon-aligned` `nldd-avatar` on the same grid, with no extra option needed (unlike `nldd-avatar`, which fills edge-to-edge and opts in via `icon-aligned`). Overlay mode: put content in the default slot and the indicator wraps it. It becomes a `position: relative` container, renders the spinner over a dimming backdrop (opt out with `no-backdrop`), and makes the content `inert` so its controls can't be focused or clicked. Toggle loading with `complete` (`?complete=${!isLoading}`). With no slotted content it stays the standalone placeholder described above. Reconnect behavior: every `connectedCallback` resets the timer and hides the indicator again. If a consumer toggles the element via a conditional render (remove + re-insert) the indicator disappears and re-fades after another delay. Keep the element mounted and toggle visibility / `hidden` instead if you want the timer to run only once. Accessibility: while connected and not `complete` the host is a polite live region (`role="status"`). The label (`text`, or the translated "Laden" fallback) always renders as the region's content (visually hidden when `show-text` is off, the default), so assistive tech announces the loading state when the indicator appears. Set `complete` (or unmount) to clear it.

**Keywords:** spinner, loader, loading, laadindicator, laden.

**Related:** `<nldd-progress-bar>`, `<nldd-progress-circle>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `size` | `string` | Circle diameter on the icon scale: 16,20,24,28,32,40,44,48,56,64,80,96 (default '32') |
| `text` | `string` | Label text. Falls back to the translated "Laden" when unset. |
| `no-backdrop` | `boolean` | Overlay mode dims and blurs the wrapped content with a frosted backdrop by default; set this to show only the indicator panel without dimming. No effect in standalone mode. |
| `show-text` | `boolean` | Show the label under the indicator (default false; the label still feeds the accessible name) |
| `timing` | `'delay'\|'instant'` | 'delay' (the default) waits 1000ms before showing (anti-flash); 'instant' shows immediately (the fade-in still plays). |
| `complete` | `boolean` | Mark the loader as finished while keeping the element mounted; clears aria-busy and hides the indicator. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Content to wrap (overlay mode); made inert while loading. Leave empty for the standalone placeholder. |

### `<nldd-badge>`

Shows the state of something, or how much of it there is: a status, a number of unread messages, a dot saying something is new. What it says is decided by the system, and it changes without anyone touching it. A badge is never interactive. It shows text, a number and/or an icon; with no content it becomes a dot. Put it in a corner of another element (an icon, for instance) or on its own. An open dot (`outline`) beside a filled one gives two states that also differ without color, such as offline and online. For a property someone assigns to something, such as a category, a role or a certification, use `nldd-tag`. For standalone data the user works with, such as a chosen person or an active filter, use `nldd-token`.

**Keywords:** count, dot, indicator, teller.

**Related:** `<nldd-token>`, `<nldd-tag>`.

**Rules** (`nldd lint`)

- `badge-color-renamed`: `color="inherit"` is now `color="content"`, and the old value does nothing. Rename it here and on every other nldd-badge.
- `status-dot-needs-decorative` (hint): Set `decorative` on the dot and put the word next to it in an nldd-text-cell: the word carries the meaning.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `'critical'\|'accent'\|'neutral'\|'warning'\|'success'\|'content'` | The meaning of the badge, the same set as nldd-status-bar, or 'content' to fill in the content color around it: the `--context-content-color` a surface, a button or a selected row sets. Default: 'critical'. A badge is a signal, not a category, so it has no Rijkshuisstijl colors: the theme picks the accent, and `custom-color` takes any other. Another value falls back to 'accent' and says so in development. |
| `custom-color` | `string` | A color of its own, as any CSS color value ('#a90061', 'oklch(0.6 0.2 20)', 'var(--brand-cable-blue)'). For a color the design system cannot know: the jacket of a cable, a color someone picked. It wins over `color`. Whatever it paints, the text and icon on top become white or black, whichever contrasts. The text on it is black or white, picked on the relative luminance of the fill, so it clears 4.5:1 whatever color you hand it. |
| `size` | `'sm'\|'md'` | Size: 'sm' \| 'md' (default: 'md') |
| `pulse` | `boolean` | Grows a ring out of the badge and fades it, for something happening right now (a live connection, an outage). Respects `prefers-reduced-motion`. |
| `outline` | `boolean` | Shows a dot as an open ring in its color, filled with the surface color. For the counterpart of a filled dot, such as offline beside online: the two then differ in more than color. Only for a dot; with text, a number or an icon it does nothing. |
| `text` | `string` | Text (takes precedence over number) |
| `number` | `number` | Numeric value. Shortened when it is over max |
| `max` | `number` | Value above which number is shown as "{max}+" (default: 99) |
| `icon` | `string` | Icon name. Icon-only renders as a square; with text or number the icon goes on the left. |
| `accessible-label` | `string` | What a screen reader hears instead of the text or number, such as '10 taken' for `number="10"`. Without it a screen reader hears what the badge shows, and a dot or a lone icon is the i18n default ("Notificatie"). |
| `decorative` | `boolean` | Hides the badge from assistive software (use when the text beside it says the same, such as a dot next to a status word) |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

### `<nldd-banner>`

An inline notification with a tinted background per variant. Use for persistent, page-level feedback (e.g. an error summary at the top of a form). Banner is more visually present than nldd-inline-dialog: the tinted color catches the eye. If you need a quieter component, pick a different one rather than overriding the banner's ARIA. Layout: icon left, text + supporting text + optional rich content + actions in the center, optional dismiss button right. Buttons wrap to a second row on narrow viewports via nldd-button-group's flex wrapping. role and aria-live are set automatically from the variant: - critical → role="alert" (interrupts screen reader) - others → role="status" aria-live="polite" Not overridable. If you need a less prominent component, use one. aria-atomic="true" is also set so that updates to the structured region (icon + heading + supporting-text + actions) are announced as one unit rather than as a partial subtree. Trade-off: any programmatic content mutation re-reads the entire banner. Banners are designed for short, heading-scale copy. If you slot in a paragraph of rich body text and then toggle variant or supporting-text at runtime, AT will re-announce the whole thing. Keep banner content concise, or render long-form messages in a different surface.

**Keywords:** alert, message bar, melding, mededeling.

**Related:** `<nldd-notification>`, `<nldd-status-bar>`, `<nldd-inline-dialog>`, `<nldd-admonition>`.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'neutral'\|'accent'\|'success'\|'warning'\|'critical'` | Color and default icon (default: 'neutral') |
| `size` | `'sm'\|'md'` | Banner size (default: 'md'). 'sm' tightens the padding to 8px, drops the icon to 24px and uses a smaller dismiss button, for a bar that sits between chrome and content rather than a standalone page-level notice. The typography is unchanged. |
| `text` | `string` | Main text (heading or paragraph, depending on heading-level) |
| `supporting-text` | `string` | Supporting text below the heading |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Renders text as h1–h6; absent renders a p |
| `icon` | `string` | Icon override. Default per variant: neutral → info-circle-filled, accent → info-circle-filled, success → check-mark-circle-filled, warning → exclamation-triangle-filled, critical → exclamation-circle-filled |
| `dismissible` | `boolean` | Show a close button in the top-right; emits `dismiss` when clicked |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Optional content between text and actions, for what does not fit in `text` or `supporting-text`, such as several paragraphs, a list or a link: an nldd-rich-text made of block elements such as `p`. |
| `actions` | nldd-button elements, wrapped in a horizontal nldd-button-group that makes them sm, at either banner size: an action beside a notice should not weigh as much as the buttons of the page. |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | Fired when the dismiss button is clicked. The consumer is responsible for removing/hiding the banner. |

### `<nldd-inline-dialog>`

An inline status component for empty state, confirmations and feedback. Fills the container and has no minimum width.

**Keywords:** callout, alert, message, melding.

**Related:** `<nldd-banner>`, `<nldd-admonition>`, `<nldd-modal-dialog>`.

**Rules** (`nldd lint`)

- `action-goes-on-button`: Put slot="actions" on each nldd-button, not on an element around them.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'alert'\|'success'\|'loading'` | Semantic variant. 'alert' / 'success' force a matching icon and color; 'loading' shows an nldd-activity-indicator (a role="status" spinner announcing "Laden") in place of the icon, for an empty state that is still loading. |
| `icon-color` | `'secondary'\|'accent'\|'critical'\|'warning'\|'success'` | 'secondary' \| 'accent' \| 'critical' \| 'warning' \| 'success'. Overrides the default and variant icon color. |
| `size` | `'md'\|'lg'` | Typography size: 'md' (default) keeps body-md text + body-sm supporting; 'lg' bumps both up a step. |
| `horizontal-alignment` | `'left'\|'center'` | Overrides the alignment of text, icon and actions. Unset (the default) derives it: content in the default slot means a task, which aligns left; a bare message stays centered. Centered, the actions stack at most 360px wide, even where two would fit side by side. Left-aligned, they sit in a row, each as wide as its label. |
| `text` | `string` | Main text (heading or paragraph, depending on heading-level) |
| `supporting-text` | `string` | Supporting text below the heading |
| `heading-level` | `1\|2\|3\|4\|5\|6` | Renders text as h1–h6; absent renders a p |
| `icon` | `string` | Name of the nldd-icon icon above the text; absent when not set. Ignored when variant is set. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Optional custom content between text and actions. Puts no space between its children, as a sheet or card does not: the app decides the distance. Put an nldd-spacer between different components, and a group of the same, such as form fields, in an nldd-container with layout="stack" and a gap. |
| `actions` | nldd-button elements (max 3), each with `slot="actions"`. The dialog puts them in a button group of its own, which sets the gap, the order and the stacking, so no element goes around them. A component of your own that renders a set of them returns a fragment, which adds nothing to the DOM. |

### `<nldd-just-in-time-education>`

A guided-discovery coach mark. Put a control (nldd-search-field, for instance) in the default slot. While `active` is set, the component lifts a callout (title + supporting text + dismiss) into the top layer through the Popover API (`popover="manual"`), anchored to the control with Floating UI. No backdrop, non-modal: the background stays interactive. The control itself stays where it is in the flow. Who closes the tip depends on what it is for: - Neither `light-dismiss` nor `dismissible`: the app, by unsetting `active`. For a tip that waits for something and stands on empty space, such as an empty state. The user cannot close it, not even by using the control. Set `active` from what the tip waits for (`tip.active = loaded && items.length === 0`), not from a click: someone who cancels still has an empty page. Wait until the data is loaded, or the tip flashes for someone who has items. - `light-dismiss`: for a tip that covers content. One click or tap elsewhere closes it -> close{ignored}, and so does Escape -> close{dismissed}. - `dismissible`: for a tip that has to be read and waits for nothing. It has a dismiss button, and Escape closes it while focus is in the tip -> close{dismissed}. A click elsewhere leaves it open. With either of the two, or both, using the control closes the tip as well -> close{completed}. `complete()` always closes with close{completed}, for an action that leaves nothing to set `active` from, such as a first search. The component remembers nothing, so the app keeps track of who had a tip that shows once. Leave the element in place without `active`, since the control is in it. Keep `supporting-text` to one short sentence. What needs more is a second tip, or belongs on the page itself.

**Keywords:** jit, coach mark, onboarding, tour, uitleg, rondleiding.

**Related:** `<nldd-tooltip>`, `<nldd-popover>`, `<nldd-inline-dialog>`.

**Rules** (`nldd lint`)

- `just-in-time-education-dismissable-renamed`: The `dismissable` attribute is now `dismissible`, and a click elsewhere no longer closes the tip. Add `light-dismiss` where it should.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `placement` | `'auto'\|'top'\|'bottom'\|'left'\|'right'` | 'auto' \| 'top' \| 'bottom' \| 'left' \| 'right' (default 'auto'). |
| `text` | `string` | Title of the callout. |
| `supporting-text` | `string` | Supporting text under the title. |
| `no-arrow` | `boolean` | Hide the arrow; the card then sits close against the control. |
| `arrow-length` | `string` | Arrow length, and therefore the distance between card and control, as a CSS length (e.g. `333px`, `30vh`). Empty = the DS default; anything under 40px is clamped. On an empty page, `160px` brings the text of a control in a corner closer to where people look. |
| `dismissible` | `boolean` | Show a dismiss button, so the user can close the coach mark. For a tip that has to be read and waits for nothing. Without it and without `light-dismiss` the app closes the coach mark, through `active`. |
| `light-dismiss` | `boolean` | One click or tap elsewhere closes the coach mark, and so does Escape. For a tip that covers content. Works with and without `dismissible`. |
| `active` | `boolean` | Show the coach mark. Driven by the app; false by default. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | The control the coach mark points at (stays in the normal flow). |

**Events**

| Event | Description |
| --- | --- |
| `close` | When the coach mark closes. detail: { reason: 'completed' \| 'dismissed' \| 'ignored' }. Does not bubble, like `close` on a dialog. |

### `<nldd-modal-dialog>`

A modal window with overlay backdrop, based on the native <dialog> element. Internally renders an <nldd-inline-dialog> for the visual structure. Use it only when there is no way back, and give it a real choice: a dialog with one button offers nothing to decide, so tell the user with an nldd-notification or an inline message instead. In a destructive dialog the safe way out comes first, as the primary button. Work that needs the page as context, such as editing, belongs in an nldd-sheet. The design guidelines say why. A dialog that opens with one action says so in development. Open and close it with `open`, bound to your state together with the close event: the dialog clears `open` itself when the user closes it. show() and hide() do the same for code without a binding. Keep the dialog in the DOM rather than mounting it when it opens, or the animations are skipped.

**Keywords:** dialog, alert dialog, confirm, overlay, dialoogvenster, bevestiging.

**Related:** `<nldd-sheet>`, `<nldd-window>`, `<nldd-popover>`, `<nldd-inline-dialog>`.

**Rules** (`nldd lint`)

- `action-goes-on-button`: Put slot="actions" on each nldd-button, not on an element around them.
- `modal-dialog-destructive-goes-last`: Put the way out above the destructive action: reaching it should not mean passing the button to avoid.
- `modal-dialog-destructive-needs-alert` (hint): Set variant="alert" on a dialog about a destructive action, which brings the icon and color that go with it.
- `modal-dialog-exit-needs-primary`: Give the way out appearance="primary": autopilot should end at the safe choice, not at the irreversible one.
- `modal-dialog-needs-two-actions`: One action leaves nothing to choose. Tell the user with an nldd-notification or an inline message, or give the dialog a real choice.
- `modal-dialog-no-form` (hint): Do work that needs its context in an nldd-sheet, which keeps the page visible and has room for the fields.
- `page-needs-shell` (hint): Put nldd-shell around it: the shell sets the background and decides who scrolls.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'alert'` | Forwarded to nldd-inline-dialog; 'alert' forces icon and color |
| `horizontal-alignment` | `'left'\|'center'` | Forwarded to nldd-inline-dialog. Unset derives it there: slotted content aligns left, a bare message stays centered. |
| `text` | `string` | Forwarded to nldd-inline-dialog; main text |
| `supporting-text` | `string` | Forwarded to nldd-inline-dialog; supporting text |
| `icon` | `string` | Forwarded to nldd-inline-dialog; absent when not set |
| `accessible-label` | `string` | Accessible name for the dialog (aria-label); falls back to text |
| `open` | `boolean` | Whether the dialog is open. Set it to open or close the dialog, as an alternative to show() and hide(). The dialog clears it itself when it closes another way (Escape, the backdrop), so bind it together with the close event. |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Optional custom content, forwarded to nldd-inline-dialog. Puts no space between its children, as a sheet or card does not: the app decides the distance. Put an nldd-spacer between different components, and a group of the same, such as form fields, in an nldd-container with layout="stack" and a gap. |
| `actions` | nldd-button elements, each with `slot="actions"`, forwarded to nldd-inline-dialog. The dialog puts them in a button group of its own, which sets the gap, the order and the stacking, so no element goes around them. A component of your own that renders a set of them returns a fragment, which adds nothing to the DOM. |
| `notifications` | Where the notifications area lands while this overlay is open, so a notification is not left inert behind it. Filled by the package; leave it alone. |

**Events**

| Event | Description |
| --- | --- |
| `open` | When the dialog is opened |
| `close` | When the dialog is fully closed. Does not bubble: overlays nest, and a listener on one dialog asking about that dialog should not also hear the form it opened. |

**Methods**

| Method | Description |
| --- | --- |
| `show()` | Opens the modal dialog |
| `hide()` | Closes the modal dialog with a closing animation |

### `<nldd-notification>`

A short message that arrives over the interface and leaves on its own: a save that worked, a request that failed. Not a banner, which stands in the page and stays there. This one floats, stacks, and goes away. It places itself. Write it wherever it belongs in your code and it moves to one shared area: top right from md, where it slides in from the right, and full width across the top below that, where it drops in from the top. Nothing about the position is settable, so notifications from anywhere in an application land in the same place and stack in the same order. A modal overlay is the one thing that moves it. An nldd-sheet, nldd-window or nldd-modal-dialog paints in the browser's top layer, above the whole page and out of reach of any z-index, and while one is open everything outside it is inert. So the area goes in: into the topmost overlay that is open, and back down as they close. A notification already on screen travels with it, and one raised from inside a sheet is readable and reachable where it is raised. More than one is a deck, not a list: the front one is readable and the older ones peek out below it, so a burst of messages takes the room of roughly one. The newest is in front. Behind it a notification is a bare surface, cut to the height of the one in front; dismiss the front and it slides up into the place that came free while its message fades in, because it was standing there all along. Under the front notification sits a strip as wide as the deck and as tall as the deck is when it fans out. Pointing at it fans the deck out to fill it, which is the only hint that there is more here than the message you can read; clicking it, or moving focus into the area, lays the whole deck out as a list. Clicking or tabbing away puts it back. The notification itself is not a button: a click on the message you are reading does nothing. Only the front of the deck counts down, and only while the deck is closed: open means someone is reading. The rest wait, so nothing disappears from under the one you are reading. `critical` never leaves on its own: a failure is worth reading, and the count-down would take it away while you were. That also keeps this within WCAG 2.2.1, which allows a time limit when what disappears is not essential. The clock pauses while a pointer moves over the notification and while focus is inside it, and resumes where it left off rather than starting over. A pointer that merely happens to rest where the notification appears does not count: it never moved, so nobody is reading. role follows the variant: `critical` becomes role="alert", the rest role="status". Focus never moves on its own. Escape dismisses the notification that focus is in. `NLDDNotification.show({ text, supportingText, variant, icon, duration, actions })` raises a notification without an element to manage: it creates one, shows it, and removes it once it is dismissed. An action is `{ text, onClick }`, at most 2, and a click on one also takes the notification away. It returns a handle with `dismiss()` and `update(options)`. An update changes the message, puts the notification in front and starts its clock over, so a status that changes often is one notification that keeps up instead of a new one sliding in each time; one that has already left arrives again. Use `show()` from a framework. Because a notification places itself, an element that a framework rendered is no longer where that framework left it: a keyed list (`v-for` with a `:key`) then fails on its next render, and a removed row leaves its notification on screen.

**Keywords:** toast, snackbar, melding.

**Related:** `<nldd-banner>`, `<nldd-status-bar>`, `<nldd-inline-dialog>`.

**Rules** (`nldd lint`)

- `notification-max-two-actions`: At most 2 actions: a message that needs three choices is a decision, and a decision belongs in a dialog that waits for it.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'neutral'\|'accent'\|'success'\|'warning'\|'critical'` | What kind of message this is; sets the icon color and the ARIA role (default: 'neutral') |
| `text` | `string` | The message |
| `supporting-text` | `string` | A second line under the message |
| `icon` | `string` | Icon override. Default per variant: neutral → info-circle-filled, accent → info-circle-filled, success → check-mark-circle-filled, warning → exclamation-triangle-filled, critical → exclamation-circle-filled |
| `duration` | `number` | Milliseconds before it leaves once it is front of the deck (default: 10000). `0` keeps it until dismissed, which is what `critical` does regardless. |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| `actions` | At most 2 nldd-button elements, under the text. More than 2 is refused with a DEV warning: a message that needs three choices is a dialog. |

**Events**

| Event | Description |
| --- | --- |
| `dismiss` | Fired when the notification is dismissed, by the button, by Escape, or by its own clock. The consumer removes it, unless it was raised with `show()`, which removes it itself. |

**Methods**

| Method | Description |
| --- | --- |
| `NLDDNotification.show(options)` | Static. Raises a notification from code and returns a handle with `dismiss()` and `update(options)`. See "From code" above. |

### `<nldd-progress-bar>`

Exports both NLDDProgressBar and NLDDProgressBarSegmentIndicator. A progress bar that supports a single value (loading-style) or multiple segments (multi-stage progress, or distribution like storage usage). The consumer provides raw values; the component computes percentages from `max`. Two variants: - `progress` (default): segments sum toward `max`; remaining space is empty track. ARIA reads "X% voltooid". - `distribution`: segments fill the bar; ARIA enumerates segments. If the sum of segment values exceeds `max`, segments are normalized proportionally to fit and a warning is logged.

**Keywords:** progress, loading bar, voortgang, voortgangsbalk.

**Related:** `<nldd-progress-circle>`, `<nldd-activity-indicator>`, `<nldd-step-bar>`.

**Rules** (`nldd lint`)

- `progress-accessible-label-no-effect`: `accessible-label` is gone from nldd-progress-bar and nldd-progress-circle. A screen reader hears the value as it shows: put a value of your own in `value-text`, and the name in `text`, with `hide-text` to keep it out of view.
- `progress-bar-segments-invalid`: The sum of the segment values exceeds `max`. Segments are normalized proportionally.
- `progress-bar-size-renamed`: The `size` attribute is now `thickness`, as on nldd-progress-circle. Rename it here and on every other nldd-progress-bar.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'progress'\|'distribution'` | Semantics for ARIA and visualization (default: 'progress') |
| `color` | `string` | Color for the single-segment shorthand (default: 'accent') |
| `thickness` | `'sm'\|'md'\|'lg'` | How thick the bar is: 4, 8 or 16px (default: 'md') |
| `text` | `string` | The label above the bar, and the name a screen reader hears for it |
| `hide-text` | `boolean` | Leaves the label out of view: `text` is then only the name for a screen reader |
| `value-text` | `string` | The value, as it shows and as a screen reader hears it, in place of the one `value-format` makes, such as "2 van 3 stappen". With named segments, or as a `distribution`, a screen reader hears the segments before it |
| `value-format` | `'percentage'\|'absolute'\|'fraction'` | Format of the value: what shows, and what a screen reader hears with "voltooid" after it (default: 'percentage') |
| `value-display` | `'inline'\|'tooltip'\|'none'` | Where the value shows: inline in the caption, in a tooltip on the bar, or hidden (default: 'inline'). Inline, the value stays on one line, at the end of the last line of the text, and the text breaks beside it, a word of at least 12 letters by syllable |
| `indeterminate` | `boolean` | Shows a sliding indicator animation (only without segments) |
| `value` | `number` | Single-segment shorthand (ignored when segment children are present) |
| `max` | `number` | Total value (default: 100) |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Place for nldd-progress-bar-segment-indicator elements |

### `<nldd-progress-bar-segment-indicator>`

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `string` | Color. Semantic (neutral, accent, success, warning, critical) or a Rijkskleur. Default 'accent'. With more than one segment, give each a Rijkskleur (or success, warning and critical where they mean that): `accent` can turn near-black or match another segment in a theme, and `neutral` disappears against the track. |
| `tooltip-text` | `string` | Override of the auto-generated tooltip text |
| `name` | `string` | Name for screenreader text (optional) |
| `value` | `number` | Share of the parent's total (default 0; <=0 hides segment) |

### `<nldd-progress-circle>`

Exports both NLDDProgressCircle and NLDDProgressCircleSegmentIndicator. A circular progress indicator that mirrors the API of nldd-progress-bar: single-value or multi-segment, progress or distribution variant, 24 colors, fade transitions between determinate/indeterminate, indeterminate indicator. Visual differences vs the bar: - SVG arcs instead of rectangular bars. - Label below the circle (not above). - No center text; the consumer can wrap the circle if needed. - One combined tooltip on the whole circle showing all segment info (no per-segment tooltips). - Indeterminate uses a rotating elastic arc (Material-style) instead of the bar's Knight Rider scanner.

**Keywords:** voortgang.

**Related:** `<nldd-progress-bar>`, `<nldd-activity-indicator>`.

**Rules** (`nldd lint`)

- `progress-accessible-label-no-effect`: `accessible-label` is gone from nldd-progress-bar and nldd-progress-circle. A screen reader hears the value as it shows: put a value of your own in `value-text`, and the name in `text`, with `hide-text` to keep it out of view.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'progress'\|'distribution'` | Semantics for ARIA and gap behavior (default: 'progress') |
| `color` | `string` | Color. Semantic (neutral, accent, success, warning, critical) or a Rijkskleur. Default 'accent'. |
| `size` | `string` | Circle diameter in px. Matches nldd-icon sizes: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96 (default: '28') |
| `thickness` | `'sm'\|'md'` | How thick the line is. `sm` is that of nldd-activity-indicator, a twelfth of the size, for a circle that takes the place of one; `md` grows from 3px at 16 to 8px at 96 (default: 'md') |
| `icon-aligned` | `boolean` | Draws the ring at 5/6 of `size`, centered, with the line as thick as at `size`, so it lines up with an icon on the same grid, as nldd-activity-indicator does and `icon-aligned` on nldd-avatar |
| `text` | `string` | The label below the circle, and the name a screen reader hears for it |
| `hide-text` | `boolean` | Leaves the label out of view: `text` is then only the name for a screen reader |
| `value-text` | `string` | The value, as it shows (inline or in the tooltip) and as a screen reader hears it, in place of the one `value-format` makes. With named segments, or as a `distribution`, a screen reader hears the segments before it |
| `value-format` | `'percentage'\|'absolute'\|'fraction'` | Format of the value: what shows, and what a screen reader hears with "voltooid" after it (default: 'percentage') |
| `value-display` | `'inline'\|'tooltip'\|'none'` | Where the value shows: inline below the label, in a tooltip, or hidden (default: 'tooltip') |
| `indeterminate` | `boolean` | Renders the rotating elastic arc animation |
| `value` | `number` | Single-segment shorthand (ignored when segment children exist) |
| `max` | `number` | Total value (default: 100) |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Place for nldd-progress-circle-segment-indicator elements |

### `<nldd-progress-circle-segment-indicator>`

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `color` | `string` | Color (semantic or Rijkskleur). Default 'accent'. With more than one segment, give each a Rijkskleur (or success, warning and critical where they mean that): `accent` can turn near-black or match another segment in a theme, and `neutral` disappears against the track. |
| `name` | `string` | Optional name used in the combined tooltip + screenreader text |
| `value` | `number` | Share of the parent's total (default 0; <=0 hides segment) |

### `<nldd-status-bar>`

A narrow, page-wide status bar (24px) with a deep background color per variant. Use it for persistent system state: an outage, planned maintenance, a draft view or a recording in progress. The bar deliberately shows no icon and supports text only. The text itself has to name the status ("Storing: …", "Gepland onderhoud …"), so the meaning does not follow from color alone (WCAG 1.4.1). Keep the text short: the bar shows one line and truncates with an ellipsis, certainly on narrower screens. For a long message with a lot of information only the essence belongs in the bar. Point to a separate page or sheet for the rest (through `href` or `button`, for instance), where the user can read on. The whole bar can be clickable: set `href` (renders an `<a>`) or `button` (renders a `<button>`; listen for the native `click` event). Without either the bar is static. On interaction a chevron appears as an affordance. One action per bar at most: more text, or more actions, go on the page or sheet it opens. nldd-banner is no alternative, since it belongs in the content of a page and not above the app. The bar is the first thing on the screen: above nldd-top-navigation-bar or nldd-top-title-bar, across the whole app, also when a split view shows several panes. It reports the state of the service, not of one page, so it never sits inside the content or below a top bar. In a website it goes first in the `header` slot of nldd-page. In an application with nldd-bar-split-view it goes first in the split view, as a bar of its own (`slot="status-bar"`), above the toolbar. Below a top bar, or below a toolbar in a bar of the split view it stands in, it says so in development. At the top of the page, in Safari, its color carries on above the page when the page is pulled down, and the ribbon of an nldd-top-navigation-bar below it then starts under the bar, as it does at rest. role and aria-live are set automatically from the variant: - critical → role="alert" (implies aria-live="assertive"; interrupts the screen reader) - others → role="status" aria-live="polite" Not overridable. If you need a quieter component, pick a different one. Use `critical` only for a real emergency: role="alert" interrupts the screen reader on every change of the content, so do not put text in it that changes regularly (a counting-down timer, for example).

**Keywords:** statusbalk, storing.

**Related:** `<nldd-banner>`, `<nldd-notification>`.

**Rules** (`nldd lint`)

- `status-bar-goes-above-top-bar`: The status bar sits below a top bar or toolbar. It belongs above it, as the first thing on the screen.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `variant` | `'neutral'\|'accent'\|'success'\|'warning'\|'critical'` | Color of the bar (default: 'neutral') |
| `text` | `string` | The status text (one line; truncated with an ellipsis) |
| `button` | `boolean` | Makes the whole bar a button; ignored when href is set |
| `href` | `string` | Makes the whole bar a link (renders an <a>) |
| `target` | `string` | Link target (e.g. '_blank'); only used with href |
| `rel` | `string` | Link rel, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set |

### `<nldd-step-bar>`

Shows where you are in a process of several steps: a row of discs with a number (or a check mark on what is done), a label under each and a line connecting them. Other systems call this a stepper or a progress indicator. Mark the step you are on with `status="current"`. The parent derives the rest from its position: `past` before it, `future` after. With none marked, no step is current and every step is still to do. With more than one, the last one wins and a warning goes to the console in a dev build: a flow that forgets to clear the previous step still points at the furthest one. A `status="past"` or `status="future"` on another step overrides what is derived for that step, for flows that jump back or skip a step. One attribute, the same three values as `nldd-step-cell`, so a flow reads in one vocabulary whether it runs across or down. A bar without a current step shows what is coming, for instance on the page before a process starts. Use that sparingly: what someone needs there is the button that starts the task, and a bar that shows no progress tells little. Mark a step as soon as the process has begun. Horizontal only, for 3 to 5 steps and 7 at most: each step needs room for its label, and with more of them you count instead of seeing at a glance how far you are. For more steps, or steps under each other, build an `nldd-list` with an `nldd-step-cell` and an `nldd-title-cell` per row: vertical steps usually carry more than a title, and a list row already does that. When the bar is no wider than the sm breakpoint, or than 120px per step, whichever is wider (a container query, so measured on the component itself rather than on the viewport), it folds into one line of text plus a segmented bar. A label of 12 letters or more that is too long for its step breaks at a syllable, in either form; a shorter word stays whole, and the count beside the title in the folded form stays on one line. The full list of steps stays in the DOM, only visually hidden, so assistive software hears no less than a wide screen shows. A step that is a link or a button is out of the tab order then: Tab would land on something you cannot see (WCAG 2.4.7). Accessibility: a `nav` with a label, holding a `role="list"` with a `role="listitem"` per step. The current step gets `aria-current="step"`, the only notion WAI-ARIA has for this. "Done" and "still to do" do not exist as ARIA tokens and travel along as visually hidden text instead.

**Keywords:** stappen, current.

**Related:** `<nldd-progress-bar>`, `<nldd-step-cell>`.

**Rules** (`nldd lint`)

- `step-bar-current-renamed`: `current` moved to the step. Set `status="current"` on the current nldd-step-bar-item instead.
- `step-bar-max-one-current`: More than one step has `status="current"`; the last one wins. Mark only the step you are on.
- `step-bar-max-seven-items` (hint): More than 7 steps do not fit a step bar. Put them under each other in an nldd-list with an nldd-step-cell per row.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `accessible-label` | `string` | Name of the nav; defaults to the i18n value ("Voortgang") |
| `translations` | `object` | Override translation keys; unset keys fall back to Dutch |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | `nldd-step-bar-item` children |

### `<nldd-step-bar-item>`

One step in an `nldd-step-bar`. `status="current"` marks the step you are on; the parent derives the status of the others and the number of each, which live here as internal state rather than as public API. `past` and `future` override what is derived for this step.

**Rules** (`nldd lint`)

- `slot-attribute-no-effect`: The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.
- `step-bar-max-one-current`: More than one step has `status="current"`; the last one wins. Mark only the step you are on.
- `step-bar-max-seven-items` (hint): More than 7 steps do not fit a step bar. Put them under each other in an nldd-list with an nldd-step-cell per row.

**Attributes**

| Attribute | Type | Description |
| --- | --- | --- |
| `status` | `'past' \| 'current' \| 'future'` | How far along this step is. `current` marks the step you are on (`aria-current="step"`) and the parent derives the others from it: with none marked every step is still to do, with more than one the last wins. `past` and `future` override what is derived for this step only |
| `text` | `string` | Label under the disc. Content in the default slot wins. |
| `icon` | `string` | Icon in the disc instead of the number or the check mark |
| `button` | `boolean` | Makes the step a button, for flows without a URL per step; ignored when `href` is set |
| `href` | `string` | Makes the step a link (back to a completed step, for instance) |

**Slots**

| Slot | Description |
| --- | --- |
| _(default)_ | Label. Wins over `text`. |

## Iconen

Geldige waarden voor `icon`, op `<nldd-icon>` en op elk component dat een icoon rendert (427 iconen + 383 aliassen). Verzin geen naam; kies er een uit deze set.

**Iconen**

`accessibility`, `antenna-radio-waves`, `apartment-building`, `apartment-building-2`, `app-window`, `arrow-2-counter-clockwise`, `arrow-clockwise`, `arrow-down`, `arrow-down-in-bucket`, `arrow-down-left-arrow-up-right`, `arrow-left`, `arrow-left-right`, `arrow-left-to-line`, `arrow-right`, `arrow-right-in-bucket`, `arrow-right-out-bucket`, `arrow-right-to-line`, `arrow-turn-up-left`, `arrow-turn-up-right`, `arrow-u-turn-backward`, `arrow-u-turn-forward`, `arrow-up`, `arrow-up-arrow-down`, `arrow-up-circle`, `arrow-up-out-bucket`, `arrow-up-right-arrow-down-left`, `at`, `bell`, `bicycle`, `binoculars`, `bird`, `bird-light`, `blocks-9`, `bold`, `book`, `book-badge-play`, `book-badge-plus`, `book-with-bookmark`, `bookmark`, `bookmark-filled`, `books-vertical`, `boxes-3`, `brackets-ellipsis`, `brackets-ellipsis-badge-plus`, `brain`, `brick-wall`, `bug`, `bullet-list`, `bus`, `bus-stop`, `business-suitcase`, `business-suitcase-light`, `calendar-event`, `car`, `caret-down`, `caret-down-extra-small`, `caret-down-small`, `caret-left`, `caret-left-extra-small`, `caret-left-small`, `caret-right`, `caret-right-extra-small`, `caret-right-small`, `caret-up`, `caret-up-extra-small`, `caret-up-small`, `centralized-structure`, `certificate`, `chart-bar-x-axis`, `chart-line-x-y-axis`, `check-mark`, `check-mark-circle`, `check-mark-circle-filled`, `check-mark-circle-light`, `check-mark-extra-small`, `check-mark-small`, `check-mark-square`, `checkbox-list`, `chevron-double-left`, `chevron-double-left-extra-small`, `chevron-double-left-small`, `chevron-double-right`, `chevron-double-right-extra-small`, `chevron-double-right-small`, `chevron-down`, `chevron-down-extra-small`, `chevron-down-small`, `chevron-left`, `chevron-left-chevron-right`, `chevron-left-extra-small`, `chevron-left-forward-slash-chevron-right`, `chevron-left-forward-slash-chevron-right-rectangle`, `chevron-left-small`, `chevron-left-to-line`, `chevron-left-to-line-extra-small`, `chevron-left-to-line-small`, `chevron-right`, `chevron-right-extra-small`, `chevron-right-small`, `chevron-right-to-line`, `chevron-right-to-line-extra-small`, `chevron-right-to-line-small`, `chevron-up`, `chevron-up-chevron-down`, `chevron-up-extra-small`, `chevron-up-small`, `circle`, `circle-circle`, `circle-circle-light`, `circle-dashed`, `circle-filled`, `circle-filled-extra-small`, `circle-filled-small`, `circle-grid-2x2-top-left-check-mark`, `circle-light`, `clipboard`, `clipboard-bullet-list`, `clipboard-pencil`, `clipboard-square`, `clock`, `clock-arrow-clockwise`, `clock-arrow-counter-clockwise`, `clock-light`, `cloud`, `cloud-arrow-down`, `cloud-arrow-up`, `color-chart`, `component`, `cookie`, `cpu`, `creditcard`, `cylinder-2-big-small-split`, `cylinder-split`, `cylinder-split-badge-lock`, `cylinder-split-slash`, `desk-with-screen`, `diamond`, `dismiss`, `dismiss-circle`, `dismiss-circle-filled`, `dismiss-extra-small`, `dismiss-small`, `display`, `ear`, `ear-slash`, `ellipsis`, `envelope`, `erlenmeyer-flask`, `erlenmeyer-flask-light`, `euro-sign`, `exclamation-2-circle`, `exclamation-2-circle-filled`, `exclamation-3-circle`, `exclamation-3-circle-filled`, `exclamation-circle`, `exclamation-circle-filled`, `exclamation-triangle`, `exclamation-triangle-filled`, `external-hard-drive`, `external-hard-drives`, `eye`, `eye-slash`, `eyeglasses`, `face-frowning`, `face-smiling`, `face-smiling-badge-plus`, `file`, `file-badge-arrow-down`, `file-badge-arrow-up`, `file-badge-minus`, `file-badge-plus`, `file-box`, `file-csv`, `file-gif`, `file-heic`, `file-jpg`, `file-markdown`, `file-odf`, `file-odg`, `file-odp`, `file-ods`, `file-odt`, `file-on-file`, `file-pdf`, `file-png`, `file-svg`, `file-text`, `file-text-badge-check-mark`, `file-text-badge-check-plus`, `file-text-on-file-text`, `file-text-pencil`, `file-tiff`, `file-webp`, `flag`, `flag-filled`, `flower`, `folder`, `folder-badge-plus`, `folder-on-folder`, `folder-open`, `foundation`, `foundation-light`, `gear`, `git-branch`, `git-commit`, `git-compare`, `git-fork`, `git-merge`, `git-pull-request`, `git-pull-request-closed`, `git-pull-request-draft`, `globe`, `globe-rack-server`, `gpu`, `hand`, `hand-thumbs-down`, `hand-thumbs-up`, `handshake`, `head-profile-with-brain`, `heading-1`, `heading-2`, `heading-3`, `heading-4`, `heading-5`, `heading-6`, `heart`, `heart-filled`, `highlighter`, `house`, `house-apartment-building`, `indent-decrease`, `indent-increase`, `info-circle`, `info-circle-filled`, `italic`, `kanban-columns`, `key`, `kvm-switch`, `languages`, `laptop`, `laptop-mobile`, `leaf`, `lifebuoy`, `lightbulb`, `lightbulb-circle`, `lightbulb-circle-filled`, `lightning`, `lightning-filled`, `link`, `link-badge-lock`, `lips`, `list`, `list-arrow-down`, `list-arrow-up`, `list-decreasing-lines`, `lock-closed`, `lock-open`, `magnifier`, `map`, `map-pin`, `map-pin-badge-minus`, `map-pin-badge-plus`, `map-pin-oval`, `markdown-rectangle`, `media-backward`, `media-backward-end`, `media-backward-end-filled`, `media-backward-filled`, `media-backward-frame`, `media-backward-frame-filled`, `media-forward`, `media-forward-end`, `media-forward-end-filled`, `media-forward-filled`, `media-forward-frame`, `media-forward-frame-filled`, `media-pause`, `media-pause-filled`, `media-play`, `media-play-filled`, `media-play-pause`, `media-play-pause-filled`, `media-stop`, `media-stop-filled`, `megaphone`, `memory-chip`, `message-rectangle-text`, `metro`, `microphone`, `microphone-filled`, `microphone-slash`, `microscope`, `minus`, `minus-circle`, `minus-extra-small`, `minus-small`, `mobile`, `moon`, `network-structure`, `network-switch`, `note`, `numbered-list`, `paintbrush`, `paper-plane`, `paperclip`, `paragraph-sign`, `parking-sign-square`, `pci-card`, `pencil`, `pencil-on-square`, `pencil-ruler`, `person`, `person-2`, `person-badge-gear`, `person-badge-minus`, `person-badge-plus`, `person-circle`, `person-circle-badge-plus`, `person-rolling-in-wheelchair`, `person-text-rectangle`, `person-walking`, `phone-horn`, `photo`, `photo-camera`, `photo-on-photo-angled`, `photo-slash`, `photo-stack`, `pipeline-corner-2`, `pipeline-machine-gear`, `pipeline-valve`, `plus`, `plus-small`, `point-bottom-left-to-point-top-right-s-curve-path`, `power-plug`, `power-plug-socket`, `printer`, `projection-screen`, `psu`, `puzzle-piece`, `puzzle-piece-badge-plus`, `puzzle-piece-filled`, `question-mark-circle`, `rack-server`, `rack-servers`, `radar`, `rectangle`, `rectangle-split-2x1`, `rectangle-split-2x3`, `rectangle-split-2x3-badge-arrow-down`, `rectangle-split-3x1`, `rectangle-stack`, `rectangle-stack-chevron-left-forward-slash-chevron-right`, `rectangle-stack-text`, `rss`, `scissor`, `score-meter`, `screwdriver-wrench`, `seal`, `seal-check-mark`, `seal-filled`, `seal-star`, `share-network`, `shield`, `shield-arrow-right-arrow-left`, `shield-check-mark`, `shield-lock`, `ship`, `ship-wheel`, `ship-wheel-badge-plus`, `shopping-cart`, `sidebar-left`, `sidebar-right`, `signpost`, `slash-circle`, `slash-circle-light`, `slider-horizontal-3`, `snowflake`, `sparkles`, `speaker`, `speaker-slash`, `speaker-volume-high`, `speaker-volume-low`, `speaker-volume-medium`, `square`, `square-1`, `square-arrow-down`, `square-arrow-right-top`, `square-arrow-up`, `square-grid-2x2`, `square-grid-2x2-pencil`, `square-grid-3x3`, `square-on-square`, `square-plus-on-square`, `ssd-hard-drive`, `star`, `star-filled`, `starburst-filled`, `strikethrough`, `subscript`, `sun`, `superscript`, `tag`, `tag-on-tag`, `task-list`, `taxi`, `terminal`, `text-format-size`, `text-quote`, `ticket`, `timer`, `train`, `tram`, `transceiver-module`, `trash`, `tray`, `tree-structure`, `triangle-square-circle`, `tulip`, `tulip-light`, `underlined`, `video-camera`, `viewfinder`, `viewfinder-line`, `waving-crossing-lines`, `wheat`, `wi-fi`, `wrench`

**Aliassen** (verwijzen naar een icoon hierboven)

`a11y`, `account`, `add`, `add-emoji`, `add-extension`, `add-location`, `add-module`, `add-plugin`, `add-small`, `add-user`, `ai`, `airco`, `alarm`, `alert`, `all-tasks`, `analytics`, `annotation`, `announcement`, `app`, `appearance`, `apps`, `archive`, `attach`, `attachment`, `back`, `backlog`, `backup-in-cloud`, `bar-chart`, `bike`, `blocked`, `blocked-light`, `blockquote`, `boat`, `bookmarked`, `books`, `brand`, `broadcast`, `broken-image`, `building`, `building-blocks`, `buildings`, `calendar`, `camera`, `cart`, `categories`, `centralized-network`, `certified`, `chart-x-y-axis-line`, `check-circle-filled`, `check-list`, `checkbox`, `checked`, `checked-extra-small`, `checked-small`, `checked-text-document`, `checklist`, `cli`, `close`, `close-circle`, `close-circle-filled`, `close-extra-small`, `close-small`, `cloud-download`, `cloud-upload`, `code`, `code-block`, `cognition`, `coins`, `collapse`, `columns-2`, `columns-3`, `comment`, `companies`, `company`, `console`, `contact-card`, `cooling`, `copy`, `countdown`, `csv-document`, `current-location`, `cut`, `cycling`, `dark-mode`, `database`, `database-slash`, `day`, `deaf`, `delete`, `deploy`, `design`, `diploma`, `directions`, `directories`, `directory`, `disabled-database`, `discover`, `dislike`, `dns`, `document`, `documents`, `doing`, `doing-light`, `done`, `done-light`, `download`, `download-document`, `download-from-cloud`, `download-table`, `duplicate`, `edit`, `edit-text-document`, `email`, `embed`, `energy`, `energy-filled`, `error`, `event`, `exit`, `exit-full-screen`, `expand`, `explore`, `export`, `extension`, `external-link`, `favorite`, `ferry`, `files`, `filter`, `firewall`, `fit-to-view`, `flagged`, `folders`, `forbidden`, `form`, `forward`, `forward-message`, `frowning`, `full-screen`, `future`, `gallery`, `gem`, `gif-document`, `git-repository`, `global-settings`, `graph`, `group`, `guide`, `happy`, `hard-drive`, `harvest`, `hearing`, `heic-document`, `help`, `hidden`, `hide`, `hierarchy`, `high-priority`, `high-priority-filled`, `high-volume`, `history`, `home`, `hyperlink`, `icon-placeholder`, `idea`, `identity-card`, `image`, `image-slash`, `image-stack`, `images`, `import`, `inbox`, `indent`, `info`, `information`, `invalid`, `inventory`, `inventory-alt`, `invisible`, `jpeg-document`, `jpg-document`, `k8s`, `kanban`, `kubernetes`, `lab`, `lab-light`, `label`, `labels`, `library`, `license`, `light-mode`, `like`, `line-chart`, `local-settings`, `location`, `lock`, `locked`, `locked-database`, `login`, `logout`, `love`, `low-priority`, `low-priority-filled`, `low-volume`, `magic`, `mail`, `markdown`, `markdown-document`, `medium-priority`, `medium-priority-filled`, `medium-volume`, `memory`, `menu`, `microphone-off`, `microphone-on`, `mind`, `module`, `monitoring`, `more`, `mouth`, `mute`, `namespace`, `network`, `network-interface-card`, `network-patch-mapping`, `new`, `new-account`, `new-book`, `new-directory`, `new-document`, `new-folder`, `new-k8s`, `new-kubernetes`, `new-namespace`, `new-text-document`, `nic`, `night`, `no-hearing`, `no-priority`, `no-volume`, `notification`, `notifications`, `now`, `odf-document`, `odg-document`, `odp-document`, `ods-document`, `odt-document`, `office`, `offices`, `open-directory`, `open-folder`, `open-new-page`, `outdent`, `paragraph`, `parking`, `paste`, `path`, `pause`, `pause-filled`, `pdf-document`, `phone`, `pipeline`, `pipeline-runner`, `play`, `play-filled`, `play-pause`, `play-pause-filled`, `plug-connected`, `plugin`, `plugin-filled`, `png-document`, `power`, `presentation`, `primary`, `print`, `privacy`, `processor`, `profile`, `promotion`, `protection`, `public-transport`, `public-transport-stop`, `public-transport-ticket`, `quality`, `question`, `ram`, `rated`, `rating`, `read`, `reading-list`, `redo`, `refresh`, `reload`, `remove`, `remove-document`, `remove-extra-small`, `remove-location`, `remove-small`, `remove-user`, `reply`, `responsive`, `sad`, `save`, `scan`, `search`, `secure`, `secure-link`, `secure-url`, `security`, `send`, `server`, `servers`, `settings`, `sfp`, `share`, `show`, `sitemap`, `slides`, `slideshow`, `smiling`, `sort`, `sort-ascending`, `sort-descending`, `stack`, `stack-code`, `stop`, `stop-filled`, `storage`, `subway`, `success`, `support`, `sustainability`, `svg-document`, `swap`, `switch`, `sync`, `system-color-mode`, `table`, `table-cells`, `tags`, `tasks`, `team`, `text-document`, `text-documents`, `themes`, `tif-document`, `tiff-document`, `time`, `time-light`, `to-do`, `to-do-light`, `todos`, `tools`, `traject`, `transit-ticket`, `translate`, `unavailable-database`, `underground`, `undo`, `unlocked`, `unsecure`, `upgrade`, `upload`, `upload-document`, `upload-to-cloud`, `url`, `user`, `user-admin`, `user-settings`, `users`, `valid`, `verified`, `visible`, `walking`, `warning`, `webp-document`, `wheelchair`, `wifi`, `work`, `work-light`, `workplace`, `write`
