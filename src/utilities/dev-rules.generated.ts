// Generated from src/rules/ by scripts/generate-lint-data.js. Do not edit.
import type { DevRule } from './dev-checks.js';

export const devRules: DevRule[] = [
	{
		"id": "accordion-item-needs-name",
		"message": "An accordion item needs `text`: it is the name of the button that opens it, and the title a reader sees.",
		"context": "nldd-accordion-item",
		"assert": "[text]:not([text=\"\"])",
		"properties": [
			"text"
		]
	},
	{
		"id": "action-goes-on-button",
		"message": "Put slot=\"actions\" on each nldd-button, not on an element around them.",
		"context": ":is(nldd-modal-dialog, nldd-inline-dialog) > [slot=\"actions\"]:not(nldd-button)"
	},
	{
		"id": "admonition-collapsed-no-effect",
		"message": "`collapsed` does nothing unless the admonition is `collapsible` and has `text`.",
		"context": "nldd-admonition[collapsed]:not([collapsible][text]:not([text=\"\"]))"
	},
	{
		"id": "admonition-collapsible-no-effect",
		"message": "`collapsible` does nothing without `text`: there is no title bar to open and close the content with.",
		"context": "nldd-admonition[collapsible]:not([text]:not([text=\"\"]))"
	},
	{
		"id": "admonition-heading-level-no-effect",
		"message": "`heading-level` does nothing on a collapsible admonition: its title is the name of the button that opens it, not a heading.",
		"context": "nldd-admonition[collapsible][text]:not([text=\"\"])[heading-level]:not([heading-level=\"\"])"
	},
	{
		"id": "avatar-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-avatar.",
		"context": "nldd-avatar[color=\"inherit\"]"
	},
	{
		"id": "avatar-group-no-other-children",
		"message": "nldd-avatar-group sizes, stacks and rings its avatars, and only an nldd-avatar carries the name that the tooltip and the overflow list read.",
		"context": "nldd-avatar-group",
		"report": ":has(> :not(nldd-avatar, template))"
	},
	{
		"id": "avatar-group-no-small-target",
		"message": "Avatars that are links or buttons overlap, so each keeps too small a target (WCAG 2.5.8). Use size 32 or larger.",
		"context": "nldd-avatar-group:is([size=\"\\31 6\"], [size=\"\\32 0\"], [size=\"\\32 4\"], [size=\"\\32 8\"])",
		"report": ":has(> nldd-avatar:is([href]:not([href=\"\"]), [button]))"
	},
	{
		"id": "avatar-needs-name",
		"message": "An avatar with `href` or `button` needs `accessible-label` or `name`, or the control has no accessible name.",
		"context": "nldd-avatar:is([href]:not([href=\"\"]), [button])",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [name]:not([name=\"\"])",
		"properties": [
			"accessibleLabel",
			"name"
		]
	},
	{
		"id": "avatar-no-small-target",
		"message": "A link or button under 24px is too small a target (WCAG 2.5.8) unless nothing else to click lies within 24px of its center. Use size 24 or larger.",
		"context": "nldd-avatar:is([href]:not([href=\"\"]), [button]):is([size=\"\\31 6\"], [size=\"\\32 0\"])"
	},
	{
		"id": "avatar-type-renamed",
		"message": "The `type` attribute is now `variant`. Rename it here and on every other nldd-avatar.",
		"context": "nldd-avatar[type]"
	},
	{
		"id": "badge-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-badge.",
		"context": "nldd-badge[color=\"inherit\"]"
	},
	{
		"id": "bar-split-view-child-needs-slot",
		"message": "Every child of nldd-bar-split-view needs a `slot`, or it does not render.",
		"context": "nldd-bar-split-view",
		"report": ":has(> :not([slot], template))"
	},
	{
		"id": "bar-split-view-visibility-renamed",
		"message": "A pane of nldd-bar-split-view now takes `hide-below` and `hide-above`, as a cell does, and `above`, `below` and `only` do nothing: `above=\"md\"` is `hide-below=\"md\"`, `below=\"md\"` is `hide-above=\"md\"`, and `only=\"md\"` is both. Change it here and on every other pane.",
		"context": "nldd-bar-split-view > :is([above], [below], [only]), [slot]:is([above], [below], [only])"
	},
	{
		"id": "blockquote-custom-size-invalid",
		"message": "This is not a size the quote can use, so it keeps its own size at this breakpoint. Use a length such as \"32px\" or \"2rem\", not a keyword.",
		"context": "nldd-blockquote:state(invalid-custom-size)"
	},
	{
		"id": "blockquote-custom-size-no-effect",
		"message": "This custom size is smaller than the quote's own size at this breakpoint and shows at that size.",
		"context": "nldd-blockquote:state(custom-size-below-floor)"
	},
	{
		"id": "button-appearance-renamed",
		"message": "`inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`: they take their colors from `--context-content-color`. The old values do nothing. Rename them here and on every other button.",
		"context": ":is(nldd-button, nldd-icon-button, nldd-split-button, nldd-button-bar):is([appearance=\"inherit-filled\"], [appearance=\"inherit-tinted\"])"
	},
	{
		"id": "button-bar-no-toggle-button",
		"message": "The bar is one surface for actions, and a selected toggle breaks it. Use nldd-toggle-button-group for a row of toggles, or nldd-segmented-control for one choice out of a few.",
		"context": "nldd-button-bar",
		"report": ":has(> nldd-toggle-button)"
	},
	{
		"id": "button-form-id-invalid",
		"message": "The id in `form` is an element without a form, so this button submits nothing. An nldd-form only has one once it has rendered.",
		"context": "nldd-button:state(form-target-not-a-form), nldd-split-button:state(form-target-not-a-form)"
	},
	{
		"id": "button-form-id-not-found",
		"message": "Nothing in this root has the id in `form`, so this button submits nothing.",
		"context": "nldd-button:state(no-form-target), nldd-split-button:state(no-form-target)"
	},
	{
		"id": "button-group-button-size-no-effect",
		"message": "A button has a size of its own, but the group sets its `size` on all its buttons. Set the size on the group.",
		"context": "nldd-button-group:state(own-size-overwritten)"
	},
	{
		"id": "button-group-max-three-buttons",
		"message": "nldd-button-group holds three buttons at most; the rest are hidden.",
		"context": "nldd-button-group",
		"count": {
			"of": "*",
			"max": 3
		}
	},
	{
		"id": "button-group-needs-width",
		"message": "The group is 0 wide, so its buttons are invisible. It takes its width from its parent (it is a container query while orientation is auto), and a parent that sizes itself from its content leaves nothing to take. Give the group or that parent a width, or set orientation=\"horizontal\" so the group takes the width of its buttons.",
		"context": "nldd-button-group:state(no-width)"
	},
	{
		"id": "button-needs-name",
		"message": "nldd-button needs `text` or `accessible-label`, otherwise it has no accessible name.",
		"context": "nldd-button",
		"assert": "[text]:not([text=\"\"]), [accessible-label]:not([accessible-label=\"\"]), :has(> [slot=\"text\"])",
		"properties": [
			"text",
			"accessibleLabel"
		]
	},
	{
		"id": "button-no-highlight-border-no-effect",
		"message": "`no-highlight-border` is gone and does nothing; remove it. A group that draws one border around its buttons, such as nldd-button-bar, drops theirs itself.",
		"context": "nldd-button[no-highlight-border], nldd-icon-button[no-highlight-border]"
	},
	{
		"id": "button-submit-needs-form",
		"message": "Put this button in the form, or give the nldd-form an `id` and point `form` at it. As it stands it submits nothing.",
		"context": "nldd-button[type=\"submit\"]",
		"assert": "nldd-form *, form *, [form]:not([form=\"\"])",
		"properties": [
			"form"
		]
	},
	{
		"id": "card-clickable-needs-name",
		"message": "A card that is a link or button needs `accessible-label`: the control has no text of its own.",
		"context": "nldd-card:is([href]:not([href=\"\"]), [button])",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "card-no-card",
		"message": "Move this nldd-card out of the nldd-card around it: a card is one thing to go to or choose. To group content visually, use nldd-box or a layout of your own.",
		"context": "nldd-card nldd-card"
	},
	{
		"id": "checkbox-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-checkbox.",
		"context": "nldd-checkbox[color=\"inherit\"], nldd-checkbox-field[color=\"inherit\"]"
	},
	{
		"id": "checkbox-field-child-needs-slot",
		"message": "nldd-checkbox-field only renders nldd-checkbox-fields with `slot=\"children\"`, the options under it. Anything else in it does not render.",
		"context": "nldd-checkbox-field",
		"report": ":has(> :not(nldd-checkbox-field[slot=\"children\"], template))"
	},
	{
		"id": "code-viewer-diff-lines-invalid",
		"message": "Lines of the diff fall outside the line counts of their @@ header and are not shown. Check the counts in the hunk headers.",
		"context": "nldd-code-viewer:state(diff-lines-dropped)"
	},
	{
		"id": "code-viewer-max-height-invalid",
		"message": "`max-height` is not a CSS length, so it is ignored. Give it a unit, such as \"400px\" or \"50vh\".",
		"context": "nldd-code-viewer:state(invalid-max-height)"
	},
	{
		"id": "code-viewer-merge-package-not-found",
		"message": "The word marks of a diff need @codemirror/merge, which did not load, so the diff shows without them.",
		"context": "nldd-code-viewer:state(no-diff-words)"
	},
	{
		"id": "collection-item-width-renamed",
		"message": "The `item-width` attribute is now `item-min-width`. Rename it here and on every other nldd-collection.",
		"context": "nldd-collection[item-width]"
	},
	{
		"id": "collection-max-items-no-effect",
		"message": "`max-items` only works with `show-load-more`, and not in horizontal scroll: every item shows. Render fewer items, or add `show-load-more`.",
		"context": "nldd-collection[max-items]:not([max-items=\"\"]):not([show-load-more]), nldd-collection[max-items]:not([max-items=\"\"])[layout=\"horizontal-scroll\"]"
	},
	{
		"id": "collection-no-child-with-role",
		"message": "The collection is a list and makes each child a list item, but this child has a role of its own, which would be lost. It stays as it is, so the list now holds something that is no list item. Put the content in an nldd-card, or wrap it in a div.",
		"context": "nldd-collection > :not([slot]):is(a, article, aside, button, details, dialog, fieldset, figure, footer, form, h1, h2, h3, h4, h5, h6, header, img, li, main, nav, ol, section, table, ul, [role]:not([role=\"\"]):not([role=\"listitem\"]))"
	},
	{
		"id": "combo-box-needs-name",
		"message": "nldd-combo-box needs `accessible-label` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-combo-box",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "combo-box-popover-not-found",
		"message": "This browser has no Popover API, so the dropdown does not open.",
		"context": "nldd-combo-box:state(no-popover)"
	},
	{
		"id": "description-no-effect",
		"message": "`accessible-description` is not read while `accessible-described-by` finds an element. Keep one.",
		"context": "[accessible-described-by]:not([accessible-described-by=\"\"])[accessible-description]:not([accessible-description=\"\"])"
	},
	{
		"id": "description-not-found",
		"message": "`accessible-described-by` names an ID that is not in this tree, so that description stays empty.",
		"context": "[accessible-described-by]:not([accessible-described-by=\"\"]):state(no-description-target)"
	},
	{
		"id": "document-tab-bar-needs-name",
		"message": "nldd-document-tab-bar needs `accessible-label` for a meaningful navigation landmark name; without one it falls back to a generic name.",
		"context": "nldd-document-tab-bar",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "download-target-no-effect",
		"message": "`target` does nothing with `download`, which saves the file instead of opening it. Remove one of the two.",
		"context": "nldd-link:state(download-with-target), nldd-button:state(download-with-target), nldd-icon-button:state(download-with-target), nldd-card:state(download-with-target), nldd-list-item:state(download-with-target), nldd-list-item-segment:state(download-with-target), nldd-attachment:state(download-with-target)"
	},
	{
		"id": "dropdown-select-needs-name",
		"message": "The slotted `<select>` has no accessible name. Add an `aria-label` or `aria-labelledby` attribute to the `<select>` element.",
		"context": "nldd-dropdown:state(unnamed-select)"
	},
	{
		"id": "editor-appearance-no-effect",
		"message": "An editor is framed by default and `appearance=\"input-field\"` does nothing; remove it.",
		"context": "nldd-rich-text-editor[appearance=\"input-field\"], nldd-code-editor[appearance=\"input-field\"]"
	},
	{
		"id": "editor-appearance-renamed",
		"message": "`appearance=\"simple\"` is now the boolean `embedded`. Replace it here and on every other editor.",
		"context": "nldd-rich-text-editor[appearance=\"simple\"], nldd-code-editor[appearance=\"simple\"]"
	},
	{
		"id": "editor-needs-name",
		"message": "An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).",
		"context": "nldd-code-editor, nldd-rich-text-editor",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [input-id]:not([input-id=\"\"]), nldd-message-composer[accessible-label]:not([accessible-label=\"\"]) > nldd-rich-text-editor, nldd-message > nldd-rich-text-editor[slot=\"editor\"]",
		"properties": [
			"accessibleLabel",
			"inputId"
		]
	},
	{
		"id": "form-field-group-needs-label",
		"message": "A group field needs a `label`: it is the name of the group, and without one the field takes no role and its controls stand loose.",
		"context": "nldd-form-field[group]",
		"assert": "[label]:not([label=\"\"])",
		"properties": [
			"label"
		]
	},
	{
		"id": "form-field-help-text-needs-text",
		"message": "The `help-text` slot of nldd-form-field takes an nldd-text: the field gives it the look of help text, and it styles a link in it.",
		"context": "nldd-form-field > [slot=\"help-text\"]:not(nldd-text)"
	},
	{
		"id": "form-field-help-text-renamed",
		"message": "`nldd-form-field-help-text` is gone. Put plain help text in `help-text` on the field, and help text with a link in an `nldd-text` with `slot=\"help-text\"`.",
		"context": "nldd-form-field-help-text"
	},
	{
		"id": "form-field-max-one-input",
		"message": "nldd-form-field holds more than one control, and names and describes only the first. Make it a `group` when the controls answer one question, or give each question a field of its own.",
		"context": "nldd-form-field:not([group]):state(multiple-inputs)"
	},
	{
		"id": "form-field-needs-input",
		"message": "nldd-form-field holds no form input, so the label cannot name anything or move focus into it.",
		"context": "nldd-form-field[label]:not([label=\"\"]):has(> :not([slot=\"help-text\"]))",
		"assert": ":has(:is(input:not([type=\"hidden\"]), nldd-checkbox, nldd-checkbox-field, nldd-checkbox-group, nldd-code-editor, nldd-combo-box, nldd-date-field, nldd-date-picker, nldd-dropdown, nldd-file-field, nldd-multi-line-text-field, nldd-number-field, nldd-one-time-code-field, nldd-password-field, nldd-radio-button, nldd-radio-button-field, nldd-radio-button-group, nldd-rich-text-editor, nldd-search-field, nldd-segmented-control, nldd-slider, nldd-stepper, nldd-swatch-picker, nldd-switch, nldd-switch-field, nldd-text-field, nldd-time-field, nldd-time-picker, nldd-toggle-button, nldd-toggle-button-group, nldd-token-field, select, textarea)), :state(has-input)",
		"properties": []
	},
	{
		"id": "form-field-no-optional-and-required",
		"message": "Drop `required`, or `optional`: the field cannot be both.",
		"context": "nldd-form-field[optional] > [required]"
	},
	{
		"id": "form-field-optional-label-no-effect",
		"message": "`optional-label` is gone. The text of the optional badge is the translation key `components.form-field.optional-label` now. Set it in `translations` or with `setTranslations()`.",
		"context": "nldd-form-field[optional-label]"
	},
	{
		"id": "form-field-validation-no-multiple-controls",
		"message": "A validation list without `for` in a group field has rules that read a value: it reads the first control. Set `for` on the list to the control it is about.",
		"context": "nldd-form-field[group]:state(list-reads-first-control)"
	},
	{
		"id": "form-section-text-no-effect",
		"message": "`text` and `supporting-text` on nldd-form-section are gone. Put an nldd-title in its header slot, with the `heading-level` that fits the page.",
		"context": "nldd-form-section:is([text], [supporting-text])"
	},
	{
		"id": "hero-corner-invalid",
		"message": "This is not a corner, so the hero chooses one. Use \"top-left\", \"top-right\", \"bottom-left\" or \"bottom-right\", or leave the value empty.",
		"context": "nldd-hero:state(corner-unknown)"
	},
	{
		"id": "hero-corner-no-full-width",
		"message": "`corner` with width=\"full\" runs the hero to the edge of the screen. A shape with a rounded corner always keeps a margin around it; leave width=\"full\" off or drop the corner.",
		"context": "nldd-hero:is([corner]:not([corner=\"\"]), [corner=\"\"])[width=\"full\"]"
	},
	{
		"id": "hero-corner-under-panel-no-effect",
		"message": "This corner sits under the content area, so the rounded corner does not show. Choose a corner the content area leaves free, or leave the value empty to let the hero choose.",
		"context": "nldd-hero:state(corner-covered)"
	},
	{
		"id": "hero-height-no-effect",
		"message": "`height` is not used on a hero, whose height comes from its image. Use `media-height` for a fixed height, or `media-aspect-ratio`.",
		"context": "nldd-hero[height]:not([height=\"\"])"
	},
	{
		"id": "hero-layout-renamed",
		"message": "`layout` is gone from nldd-hero: `main-position` now says both where the content area stands and whether it overlaps. layout=\"contained\" keeps its position (no `main-position` is \"bottom-left\"); layout=\"overlap\" becomes \"overlap-left\", \"overlap-center\" or \"overlap-right\", after the horizontal side of `main-position`.",
		"context": "nldd-hero[layout]"
	},
	{
		"id": "hero-main-width-invalid",
		"message": "`main-width` is not \"auto\", \"full\" or a CSS width, and falls back to \"auto\", which follows the content between 480px and 640px.",
		"context": "nldd-hero:state(invalid-main-width)"
	},
	{
		"id": "hero-overlap-needs-taller-panel",
		"message": "With an overlap position the content area is shorter than `overlap-size` and ends inside the image. Give it more content or a smaller `overlap-size`, or put it in a position on the image (`bottom-left` and so on).",
		"context": "nldd-hero:state(short-overlap-panel)"
	},
	{
		"id": "hide-above-lg-no-effect",
		"message": "hide-above=\"lg\" never hides anything: there is no breakpoint above lg. The smallest value that hides is \"sm\". Leave the attribute off if you meant \"always visible\".",
		"context": ":is(nldd-cell, nldd-description-cell, nldd-icon-cell, nldd-reorder-handle-cell, nldd-spacer-cell, nldd-step-cell, nldd-text-cell, nldd-title-cell)[hide-above=\"lg\"], nldd-bar-split-view > [hide-above=\"lg\"], [slot][hide-above=\"lg\"]"
	},
	{
		"id": "hide-below-sm-no-effect",
		"message": "hide-below=\"sm\" never hides anything: there is no breakpoint below sm. The value names the breakpoint you hide below, so the smallest one that hides is \"md\". Leave the attribute off if you meant \"always visible\".",
		"context": ":is(nldd-cell, nldd-description-cell, nldd-icon-cell, nldd-reorder-handle-cell, nldd-spacer-cell, nldd-step-cell, nldd-text-cell, nldd-title-cell)[hide-below=\"sm\"], nldd-bar-split-view > [hide-below=\"sm\"], [slot][hide-below=\"sm\"]"
	},
	{
		"id": "icon-box-renamed",
		"message": "The `box` attribute is now `tile`. Rename it here and on every other nldd-icon.",
		"context": "nldd-icon[box]"
	},
	{
		"id": "icon-button-needs-name",
		"message": "nldd-icon-button needs `text` or `accessible-label`, otherwise it has no accessible name.",
		"context": "nldd-icon-button",
		"assert": "[text]:not([text=\"\"]), [accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"text",
			"accessibleLabel"
		]
	},
	{
		"id": "icon-color-renamed",
		"message": "`color=\"primary-content\"` is now `color=\"content\"`, the default, and `secondary-content` is now `secondary`, as on `nldd-text`. The old values do nothing. Rename them here and on every other nldd-icon.",
		"context": "nldd-icon[color=\"primary-content\"], nldd-icon[color=\"secondary-content\"]"
	},
	{
		"id": "icon-name-renamed",
		"message": "The `name` attribute is now `icon`. Rename it here and on every other nldd-icon.",
		"context": "nldd-icon[name]"
	},
	{
		"id": "icon-not-found",
		"message": "An icon set here does not exist. See the icon list in the reference.",
		"context": ":state(unknown-icon)"
	},
	{
		"id": "image-needs-alt",
		"message": "A non-decorative image needs a non-empty `alt`. Set `decorative` if the image conveys no information.",
		"context": "nldd-image:state(no-alt)"
	},
	{
		"id": "image-shape-renamed",
		"message": "`shape=\"square\"` and `shape=\"rounded\"` are now `shape=\"rectangle\"`, the default, which takes `--semantics-images-corner-radius`. Rename it here and on every other nldd-image, or leave `shape` out.",
		"context": "nldd-image:is([shape=\"square\"], [shape=\"rounded\"])"
	},
	{
		"id": "image-slotted-needs-alternative",
		"message": "The slotted image has no text alternative. Give the `<img>` an `alt` (empty when the image conveys no information), or give the `<svg>` `role=\"img\"` and an `aria-label`, `aria-labelledby` or `<title>`.",
		"context": "nldd-image:state(slotted-without-alternative)"
	},
	{
		"id": "image-width-invalid",
		"message": "`width` is not a positive number or a CSS length. Falling back to \"full\".",
		"context": "nldd-image:state(invalid-width)"
	},
	{
		"id": "interestfor-no-effect",
		"message": "This control has both `interestfor` and a popover in its `interest` slot, and opens only the slotted one. Remove one.",
		"context": ":is(nldd-button, nldd-icon-button, nldd-toggle-button)[interestfor]:not([interestfor=\"\"])",
		"assert": ":not(:has(> nldd-popover[slot=\"interest\"]))",
		"properties": []
	},
	{
		"id": "interestfor-not-found",
		"message": "`interestfor` names no nldd-popover in this tree, so nothing opens on interest.",
		"context": ":is(nldd-button, nldd-icon-button, nldd-toggle-button, nldd-link):state(no-interest-target)"
	},
	{
		"id": "just-in-time-education-dismissable-renamed",
		"message": "The `dismissable` attribute is now `dismissible`, and a click elsewhere no longer closes the tip. Add `light-dismiss` where it should.",
		"context": "nldd-just-in-time-education[dismissable]"
	},
	{
		"id": "kanban-column-needs-name",
		"message": "nldd-kanban-column needs `text` or `accessible-label`; it is what a screen reader hears when an item moves to it.",
		"context": "nldd-kanban-column",
		"assert": "[text]:not([text=\"\"]), [accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"text",
			"accessibleLabel"
		]
	},
	{
		"id": "kanban-column-tag-renamed",
		"message": "This column is now `nldd-kanban-column`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-task-board-column, nldd-column-board-column"
	},
	{
		"id": "kanban-move-item-invalid",
		"message": "moveItem() needs an item in one of the board's columns and a column of the board.",
		"context": "nldd-kanban:state(invalid-move)"
	},
	{
		"id": "kanban-tag-renamed",
		"message": "This board is now `nldd-kanban`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-task-board, nldd-column-board"
	},
	{
		"id": "keyboard-shortcut-appearance-renamed",
		"message": "`appearance=\"box\"` and `appearance=\"simple\"` are now `keycap` and `text`, and the old values do nothing. Rename them here and on every other nldd-keyboard-shortcut.",
		"context": "nldd-keyboard-shortcut:is([appearance=\"box\"], [appearance=\"simple\"])"
	},
	{
		"id": "keyboard-shortcut-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-keyboard-shortcut.",
		"context": "nldd-keyboard-shortcut[color=\"inherit\"]"
	},
	{
		"id": "language-item-needs-name",
		"message": "Set an `accessible-label` such as \"Taal: Nederlands (NL)\": a screen reader otherwise spells out the letters.",
		"context": "nldd-menu-bar-item:is([text=\"NL\"], [text=\"EN\"], [text=\"DE\"], [text=\"FR\"])",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "language-name-needs-lang",
		"message": "Set `lang`, so a screen reader pronounces the name in that language.",
		"context": "nldd-menu-item:is([text=\"English\"], [text=\"Deutsch\"], [text=\"Français\"], [text=\"Español\"], [text=\"Frysk\"])",
		"assert": "[lang]:not([lang=\"\"])",
		"properties": [
			"lang"
		]
	},
	{
		"id": "link-anchor-attributes-no-effect",
		"message": "nldd-link holds an `<a>` of its own, so `href`, `target`, `rel`, `download`, `text`, `start-icon` and `end-icon` on nldd-link do nothing. Put them on the `<a>`, and an icon in it as nldd-icon.",
		"context": "nldd-link:has(> a:not([slot]))",
		"assert": ":not([href]:not([href=\"\"])):not([target]:not([target=\"\"])):not([rel]:not([rel=\"\"])):not([download]:not([download=\"\"])):not([text]:not([text=\"\"])):not([start-icon]:not([start-icon=\"\"])):not([end-icon]:not([end-icon=\"\"]))",
		"properties": []
	},
	{
		"id": "link-max-one-anchor",
		"message": "nldd-link holds more than one `<a>`. Give each link an nldd-link of its own.",
		"context": "nldd-link",
		"count": {
			"of": "a:not([slot])",
			"max": 1
		}
	},
	{
		"id": "link-needs-href",
		"message": "Give it an `href`, or the `<a>` in it one, or use nldd-button when it performs an action: what looks like a link has to be one.",
		"context": "nldd-link",
		"assert": "[href]:not([href=\"\"]), :has(> a:not([slot])[href]:not([href=\"\"]))",
		"properties": [
			"href"
		]
	},
	{
		"id": "list-arrow-navigation-no-effect",
		"message": "`arrow-navigation` is the default now and the attribute does nothing; remove it.",
		"context": "nldd-list[arrow-navigation]"
	},
	{
		"id": "list-box-renamed",
		"message": "`box` is now `box-tinted`. Rename it here and on every other nldd-list.",
		"context": "nldd-list[appearance=\"box\"]:not([background]:not([background=\"\"]))"
	},
	{
		"id": "list-form-no-action-rows",
		"message": "type=\"form\" says the rows are not actions and the controls inside them are, so its rows carry no keyboard of their own. This one is a link, a button, a checkbox or a set of segments. Use type=\"list\" for rows you activate, and put the action in a cell if it belongs to a form row.",
		"context": "nldd-list[type=\"form\"] > nldd-list-item",
		"report": ":is([href]:not([href=\"\"]), [button], [checkbox], :has(> nldd-list-item-segment))"
	},
	{
		"id": "list-item-children-needs-tree",
		"message": "`slot=\"children\"` nests rows, which only carries meaning in an nldd-list with type=\"tree\" or type=\"navigation\". Elsewhere the group has no owner and assistive technology cannot read the hierarchy.",
		"context": "nldd-list-item:has(> nldd-list-item[slot=\"children\"])",
		"assert": "nldd-list[type=\"tree\"] *, nldd-list[type=\"navigation\"] *",
		"properties": []
	},
	{
		"id": "list-item-control-no-own-tab-stop",
		"message": "A control in a list-item keeps its tab stop in its own shadow root and has no `no-tab`, so the row cannot take it out of the tab order and the arrow keys skip that row. If the rows of this list are not actions themselves, it is a form: set type=\"form\" and the roving falls away. Otherwise give the component `no-tab`, or wrap the control in an nldd-list-item-segment.",
		"context": "nldd-list:state(control-keeps-tab-stop)"
	},
	{
		"id": "list-item-divider-invalid",
		"message": "`divider-start` lies past the last `divider-end`, so the divider falls back to the full content width.",
		"context": "nldd-list-item:state(degenerate-divider)"
	},
	{
		"id": "list-item-expanded-navigation-no-effect",
		"message": "`expanded` does nothing on a row with sub-pages in an nldd-list with type=\"navigation\": they are always shown, so the attribute is ignored. Use type=\"tree\" for sections that fold away.",
		"context": "nldd-list-item:state(expanded-in-navigation)"
	},
	{
		"id": "list-item-expanded-needs-control",
		"message": "`expanded` needs somewhere to live: make the row interactive (href, button or checkbox), or mark the segment that does the disclosing with `disclosure`.",
		"context": "nldd-list-item:state(expanded-without-control)"
	},
	{
		"id": "list-item-label-needs-title",
		"message": "`accessible-label` does not start with what the row shows. The label replaces the row's text for assistive technology, so someone who says the visible words to voice control finds nothing (WCAG 2.5.3). Start the label with the title, or leave it off and let the row's text be the name.",
		"context": "nldd-list-item:state(label-without-title)"
	},
	{
		"id": "list-item-needs-list",
		"message": "nldd-list-item needs a parent nldd-list, which gives the row its type and keyboard behaviour.",
		"context": "nldd-list-item",
		"assert": "nldd-list nldd-list-item",
		"properties": []
	},
	{
		"id": "list-item-no-bare-text",
		"message": "Bare text sits directly in a row. Wrap it in a cell, or it gets none of the typography, size and alignment, and falls back to the browser's button font in a clickable row.",
		"context": "nldd-list-item:state(bare-text)"
	},
	{
		"id": "list-item-no-nested-control",
		"message": "A control sits in a row that is its own control (href, button, checkbox or radio). A control inside a control is invalid HTML and doubles the tab stop. With more than one action, give each its own nldd-list-item-segment and leave the row without an action.",
		"context": "nldd-list-item:state(nested-control)"
	},
	{
		"id": "list-item-no-other-children",
		"message": "A row takes cells and segments. Anything else sits outside its layout.",
		"context": "nldd-list-item",
		"report": ":has(> :not([slot], :is(nldd-cell, nldd-description-cell, nldd-icon-cell, nldd-reorder-handle-cell, nldd-spacer-cell, nldd-step-cell, nldd-text-cell, nldd-title-cell), nldd-list-item-segment, input[type=\"hidden\"], template))"
	},
	{
		"id": "list-item-reorderable-only-renamed",
		"message": "The `reorderable-only` attribute is now `reorder-handle`. Rename it here and on every other cell; nldd-reorder-handle-cell carries it by itself.",
		"context": "[reorderable-only]"
	},
	{
		"id": "list-item-segment-disclosure-needs-button",
		"message": "Add `button`: `disclosure` only marks which control opens the branch, and without it there is no hover, focus or keyboard.",
		"context": "nldd-list-item-segment[disclosure]",
		"assert": "[button]",
		"properties": [
			"button"
		]
	},
	{
		"id": "list-item-segment-expanded-no-effect",
		"message": "`disclosure` takes aria-expanded from the row, so a screen reader never hears the `expanded` on this action. Drop one of the two.",
		"context": "nldd-list-item-segment[disclosure]",
		"report": "[expanded=\"\"], [expanded]:not([expanded=\"\"])"
	},
	{
		"id": "list-item-segment-icon-needs-name",
		"message": "Give the segment an `accessible-label` that names the row: it holds only an icon.",
		"context": "nldd-list-item-segment:is([button], [href]:not([href=\"\"])):has(> nldd-icon-cell):not(:has(> :is(nldd-text-cell, nldd-title-cell, nldd-description-cell)))",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "list-item-segment-no-control-in-listbox",
		"message": "A segment in a type=\"listbox\" list renders as a plain container: an `option` may not contain interactive descendants. Move the segment out of the listbox, or drive selection from the option itself.",
		"context": "nldd-list[type=\"listbox\"] nldd-list-item-segment",
		"report": ":is([href]:not([href=\"\"]), [button], [checkbox])"
	},
	{
		"id": "list-listbox-needs-search",
		"message": "A `type=\"listbox\"` list has no search field or keyboard of its own. Put it in an nldd-search, which finds and follows its options.",
		"context": "nldd-list[type=\"listbox\"]",
		"assert": "nldd-search *",
		"properties": []
	},
	{
		"id": "list-needs-empty-slot",
		"message": "No items and nothing in [slot=\"empty\"], so the list renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.",
		"context": "nldd-list:not([type=\"listbox\"]):state(empty):not(:has(> [slot=\"empty\"]))"
	},
	{
		"id": "list-needs-no-results-slot",
		"message": "Every item is hidden and nothing is in [slot=\"no-results\"], so the list renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.",
		"context": "nldd-list:state(filtered):not(:has(> [slot=\"empty\"], > [slot=\"no-results\"]))"
	},
	{
		"id": "list-reorderable-no-effect",
		"message": "`reorderable` is only valid when type=\"list\", and is ignored here.",
		"context": "nldd-list[reorderable]",
		"report": "[type]:not([type=\"\"]):not([type=\"list\"])"
	},
	{
		"id": "menu-bar-needs-name",
		"message": "No `accessible-label` set. A page with more than one nav landmark needs a unique label on each, so they can be told apart.",
		"context": "nldd-menu-bar:state(unnamed)"
	},
	{
		"id": "menu-item-form-id-invalid",
		"message": "The id in `form` is an element without a form, so this item submits nothing. An nldd-form only has one once it has rendered.",
		"context": "nldd-menu-item:state(form-target-not-a-form)"
	},
	{
		"id": "menu-item-form-id-not-found",
		"message": "Nothing in this root has the id in `form`, so this item submits nothing.",
		"context": "nldd-menu-item:state(no-form-target)"
	},
	{
		"id": "menu-navigation-no-filter",
		"message": "filter() belongs to a menu of actions or options. A navigation menu is a short list of links and is not filtered.",
		"context": "nldd-menu[variant=\"navigation\"]:state(filtered)"
	},
	{
		"id": "menu-navigation-no-other-items",
		"message": "variant=\"navigation\" is a list of links. A checkbox or radio item, or a shortcut, belongs to an action menu and has no role to live in here. Use the default variant for actions.",
		"context": "nldd-menu[variant=\"navigation\"] nldd-menu-item",
		"report": ":is([type]:not([type=\"\"]):not([type=\"button\"]), [shortcut]:not([shortcut=\"\"]))"
	},
	{
		"id": "menu-no-late-submenu",
		"message": "An nldd-menu child was added after mount. Submenu attachment is resolved once at firstUpdated, so this menu will not be treated as a submenu. Define the nldd-menu child before the item is connected to the DOM.",
		"context": "nldd-menu-item:state(late-submenu)"
	},
	{
		"id": "message-author-button-no-effect",
		"message": "The name is a link with `author-href`, so `author-button` does nothing. Remove one.",
		"context": "nldd-message[author-button]",
		"assert": ":not([author-href]:not([author-href=\"\"]))",
		"properties": []
	},
	{
		"id": "message-author-interestfor-no-effect",
		"message": "The name is plain text, which the keyboard cannot reach, so `author-interestfor` opens nothing. Set `author-href` or `author-button`.",
		"context": "nldd-message[author-interestfor]:not([author-interestfor=\"\"])",
		"assert": ":is([author-href]:not([author-href=\"\"]), [author-button])",
		"properties": [
			"authorHref",
			"authorButton"
		]
	},
	{
		"id": "message-author-interestfor-not-found",
		"message": "`author-interestfor` names no nldd-popover in this tree, so nothing opens on interest.",
		"context": "nldd-message:state(no-interest-target)"
	},
	{
		"id": "message-composer-button-size-no-effect",
		"message": "A control in `attachment-action`, `start` or `end` has a size of its own, but the composer sets it to `sm`. Leave the size off the control.",
		"context": "nldd-message-composer:state(own-button-size-overwritten)"
	},
	{
		"id": "message-list-no-other-children",
		"message": "nldd-message-list reads its messages and markers as its own children: one inside another element is not grouped, announced or reached with the arrow keys.",
		"context": "nldd-message-list",
		"report": ":has(> :not(nldd-message, nldd-message-list-marker, template))"
	},
	{
		"id": "modal-dialog-destructive-goes-last",
		"message": "Put the way out above the destructive action: reaching it should not mean passing the button to avoid.",
		"context": "nldd-modal-dialog > [slot=\"actions\"][appearance=\"destructive\"] + [slot=\"actions\"]"
	},
	{
		"id": "modal-dialog-exit-needs-primary",
		"message": "Give the way out appearance=\"primary\": autopilot should end at the safe choice, not at the irreversible one.",
		"context": "nldd-modal-dialog:has(> [slot=\"actions\"][appearance=\"destructive\"]):not(:has(> [slot=\"actions\"][appearance=\"primary\"])) > [slot=\"actions\"]:not([appearance=\"destructive\"])"
	},
	{
		"id": "modal-dialog-needs-two-actions",
		"message": "One action leaves nothing to choose. Tell the user with an nldd-notification or an inline message, or give the dialog a real choice.",
		"context": "nldd-modal-dialog:has(> nldd-button[slot=\"actions\"]):not(:has(> [slot=\"actions\"]:not(nldd-button)))",
		"count": {
			"of": "nldd-button[slot=\"actions\"]",
			"min": 2
		}
	},
	{
		"id": "multi-line-text-field-button-size-no-effect",
		"message": "The button in the `button` slot has a size of its own, but the field sets it: `sm` in a field of `md`, `xs` in one of `sm`. Leave the size off the button.",
		"context": "nldd-multi-line-text-field:state(own-button-size-overwritten)"
	},
	{
		"id": "multi-line-text-field-needs-name",
		"message": "nldd-multi-line-text-field needs `accessible-label`, `input-id` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-multi-line-text-field",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [input-id]:not([input-id=\"\"])",
		"properties": [
			"accessibleLabel",
			"inputId"
		]
	},
	{
		"id": "navigation-split-view-sidebar-renamed",
		"message": "The sidebar attributes now start with `primary-`, because a split view can have two, and the old names do nothing. Rename it here and on every other nldd-navigation-split-view.",
		"context": "nldd-navigation-split-view:is([sidebar-accessible-label], [sidebar-as-sheet])"
	},
	{
		"id": "navigation-split-view-sidebar-slot-renamed",
		"message": "The sidebar slot is now primary-sidebar, and what is in the old one is not shown. Rename it here and on every other nldd-navigation-split-view.",
		"context": "nldd-navigation-split-view > [slot=\"sidebar\"]"
	},
	{
		"id": "notification-max-two-actions",
		"message": "At most 2 actions: a message that needs three choices is a decision, and a decision belongs in a dialog that waits for it.",
		"context": "nldd-notification",
		"count": {
			"of": "[slot=\"actions\"]",
			"max": 2
		}
	},
	{
		"id": "number-field-hide-spin-buttons-renamed",
		"message": "`hide-spin-buttons` is now `spin-buttons=\"none\"`, and the attribute does nothing. Replace it here and on every other nldd-number-field.",
		"context": "nldd-number-field[hide-spin-buttons]"
	},
	{
		"id": "number-field-needs-name",
		"message": "nldd-number-field needs `accessible-label` or a labeled nldd-form-field around it, or a screen reader cannot announce its purpose.",
		"context": "nldd-number-field",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "one-time-code-field-format-invalid",
		"message": "`format` needs a `#` for each box, such as `###-###`; without one the field ignores it.",
		"context": "nldd-one-time-code-field[format]:not([format=\"\"]):not([format*=\"#\"])"
	},
	{
		"id": "one-time-code-field-length-no-effect",
		"message": "`format` sets the length, so `length` does nothing here. Remove `length`.",
		"context": "nldd-one-time-code-field[format*=\"#\"][length]:not([length=\"\"])"
	},
	{
		"id": "one-time-code-field-uppercase-no-effect",
		"message": "`uppercase` only does something with `type=\"alphanumeric\"`; a numeric code has no letters. Remove it, or set the type.",
		"context": "nldd-one-time-code-field[uppercase]:not([type=\"alphanumeric\"])"
	},
	{
		"id": "page-footer-goes-in-page",
		"message": "Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.",
		"context": ":is(nldd-simple-section, nldd-full-bleed-section, nldd-sidebar-section, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-two-thirds-one-third-section, nldd-hero) nldd-page-footer, nldd-page > nldd-page-footer:not([slot=\"footer\"]), nldd-page > :not([slot=\"footer\"]) nldd-page-footer, body nldd-page-footer:not(nldd-page nldd-page-footer)"
	},
	{
		"id": "page-footer-needs-slot",
		"message": "Set slot=\"footer\": the page gives the footer its place and it sets its own width and spacing.",
		"context": "nldd-page > nldd-page-footer:not([slot=\"footer\"])"
	},
	{
		"id": "page-footer-no-duplicate-id",
		"message": "Another element already has id=\"page-footer\". Set a unique id on this instance so skip links target the right one.",
		"context": "nldd-page-footer:state(duplicate-id)"
	},
	{
		"id": "page-no-second-h1",
		"message": "Keep one h1 on a page and make this title an h2.",
		"context": ":is(nldd-simple-section, nldd-full-bleed-section, nldd-sidebar-section, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-two-thirds-one-third-section, nldd-hero):has(nldd-title[heading-level=\"\\31 \"], nldd-title > h1) ~ :is(nldd-simple-section, nldd-full-bleed-section, nldd-sidebar-section, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-two-thirds-one-third-section, nldd-hero):has(nldd-title[heading-level=\"\\31 \"], nldd-title > h1)"
	},
	{
		"id": "page-no-second-main",
		"message": "A second page renders a main landmark, which a document may have only one of. Leave `landmarks` at \"auto\" on pages in a pane or an overlay, or set landmarks=\"region\" on the ones that are not the document's page.",
		"context": "nldd-page:state(second-main)"
	},
	{
		"id": "password-field-hide-button-accessible-label-no-effect",
		"message": "`hide-button-accessible-label` is gone. The accessible name of the button that hides the password is the translation key `components.password-field.hide-accessible-label` now. Set it in `translations` or with `setTranslations()`.",
		"context": "nldd-password-field[hide-button-accessible-label]"
	},
	{
		"id": "password-field-hide-button-text-no-effect",
		"message": "`hide-button-text` is gone. The text of the button that hides the password is the translation key `components.password-field.hide-action` now. Set it in `translations` or with `setTranslations()`.",
		"context": "nldd-password-field[hide-button-text]"
	},
	{
		"id": "password-field-show-button-accessible-label-no-effect",
		"message": "`show-button-accessible-label` is gone. The accessible name of the button that shows the password is the translation key `components.password-field.show-accessible-label` now. Set it in `translations` or with `setTranslations()`.",
		"context": "nldd-password-field[show-button-accessible-label]"
	},
	{
		"id": "password-field-show-button-text-no-effect",
		"message": "`show-button-text` is gone. The text of the button that shows the password is the translation key `components.password-field.show-action` now. Set it in `translations` or with `setTranslations()`.",
		"context": "nldd-password-field[show-button-text]"
	},
	{
		"id": "popover-anchor-not-found",
		"message": "Anchor element not found. Set `anchor` or `anchorElement` before calling show().",
		"context": "nldd-popover:state(no-anchor)"
	},
	{
		"id": "popover-needs-name",
		"message": "nldd-popover needs `accessible-label`, or a screen reader announces it without a name.",
		"context": "nldd-popover:not([slot=\"interest\"])",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "popover-no-steps",
		"message": "A step with `parent` sits in an nldd-popover, which hides its title bar and so its back button. Put the steps in an nldd-sheet.",
		"context": "nldd-popover nldd-page[parent]:not([parent=\"\"])"
	},
	{
		"id": "popover-width-invalid",
		"message": "This `width` is not supported and is ignored: the popover is an inline-size query container, so its width cannot come from its own content. Give it a CSS length instead.",
		"context": "nldd-popover:is([width=\"auto\"], [width=\"fit-content\"], [width=\"min-content\"], [width=\"max-content\"], [width^=\"fit-content(\"])"
	},
	{
		"id": "progress-accessible-label-no-effect",
		"message": "`accessible-label` is gone from nldd-progress-bar and nldd-progress-circle. A screen reader hears the value as it shows: put a value of your own in `value-text`, and the name in `text`, with `hide-text` to keep it out of view.",
		"context": "nldd-progress-bar[accessible-label], nldd-progress-circle[accessible-label]"
	},
	{
		"id": "progress-bar-segments-invalid",
		"message": "The sum of the segment values exceeds `max`. Segments are normalized proportionally.",
		"context": "nldd-progress-bar:state(exceeds-max)"
	},
	{
		"id": "progress-bar-size-renamed",
		"message": "The `size` attribute is now `thickness`, as on nldd-progress-circle. Rename it here and on every other nldd-progress-bar.",
		"context": "nldd-progress-bar[size]"
	},
	{
		"id": "radio-button-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-radio-button.",
		"context": "nldd-radio-button[color=\"inherit\"], nldd-radio-button-field[color=\"inherit\"]"
	},
	{
		"id": "radio-button-group-needs-name",
		"message": "nldd-radio-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-radio-button-group",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [accessible-labeled-by]:not([accessible-labeled-by=\"\"])",
		"properties": [
			"accessibleLabel",
			"accessibleLabeledBy"
		]
	},
	{
		"id": "reorder-handle-cell-tag-renamed",
		"message": "`nldd-drag-handle-cell` is now `nldd-reorder-handle-cell`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-drag-handle-cell"
	},
	{
		"id": "rich-text-color-no-effect",
		"message": "`color` is gone. `color=\"content\"` was the default, so remove it. `color=\"inherit\"` took the CSS `color` around it, so this text may have changed color: where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.",
		"context": "nldd-rich-text[color]"
	},
	{
		"id": "rich-text-editor-attributes-renamed",
		"message": "`text-editor-for` and `text-editor-command` are now `rich-text-editor-for` and `rich-text-editor-command`, after nldd-rich-text-editor. Rename them here and on every other control.",
		"context": "[text-editor-for], [text-editor-command]"
	},
	{
		"id": "rich-text-editor-command-needs-editor",
		"message": "A control with `rich-text-editor-command` needs to be inside nldd-rich-text-editor, inside an element with `rich-text-editor-for`, or in the nldd-toolbar in `formatting-toolbar` of an nldd-message-composer with an editor, or it drives no editor.",
		"context": "[rich-text-editor-command]:not([rich-text-editor-command=\"\"])",
		"assert": "nldd-rich-text-editor [rich-text-editor-command]:not([rich-text-editor-command=\"\"]), [rich-text-editor-for]:not([rich-text-editor-for=\"\"]) [rich-text-editor-command]:not([rich-text-editor-command=\"\"]), [rich-text-editor-for]:not([rich-text-editor-for=\"\"])[rich-text-editor-command]:not([rich-text-editor-command=\"\"]), nldd-message-composer:has(> nldd-rich-text-editor) > nldd-toolbar[slot=\"formatting-toolbar\"] [rich-text-editor-command]:not([rich-text-editor-command=\"\"])",
		"properties": [
			"richTextEditorCommand",
			"richTextEditorFor"
		]
	},
	{
		"id": "rich-text-editor-command-not-found",
		"message": "runCommand() got a name that is not a command.",
		"context": "nldd-rich-text-editor:state(unknown-command)"
	},
	{
		"id": "rich-text-editor-command-renamed",
		"message": "The `highlight` command is now `textHighlight`, and the old name does nothing. Rename it here and on every other control.",
		"context": "[rich-text-editor-command=\"highlight\"]"
	},
	{
		"id": "rich-text-editor-tag-renamed",
		"message": "This editor is now `nldd-rich-text-editor`, beside nldd-rich-text that shows what it writes. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-text-editor"
	},
	{
		"id": "rich-text-editor-toolbar-goes-in-composer",
		"message": "In an nldd-message-composer, put the toolbar in slot=\"formatting-toolbar\" of the composer, not in the editor.",
		"context": "nldd-message-composer > nldd-rich-text-editor > nldd-toolbar[slot=\"toolbar\"]"
	},
	{
		"id": "rich-text-editor-typeahead-query-invalid",
		"message": "The query of this typeahead is not a valid regular expression; the default is used.",
		"context": "nldd-rich-text-editor:state(invalid-typeahead-query)"
	},
	{
		"id": "rich-text-no-inline-content",
		"message": "Bare text or an inline element is a direct child, and each one lands in a column of 0px. Wrap it in a block element such as `p` where the content is made, or put plain text in nldd-text.",
		"context": "nldd-rich-text:state(inline-content)"
	},
	{
		"id": "row-max-one-control",
		"message": "A row is one control: keep one of `href`, `button`, `checkbox` and `radio`.",
		"context": "nldd-list-item:is([href]:not([href=\"\"])[button], [href]:not([href=\"\"])[checkbox], [href]:not([href=\"\"])[radio], [button][checkbox], [button][radio], [checkbox][radio])"
	},
	{
		"id": "row-no-control-around-segments",
		"message": "Move the `href` or `button` to a segment: both together put a control in a control.",
		"context": "nldd-list-item:is([href]:not([href=\"\"]), [button]):has(> nldd-list-item-segment)"
	},
	{
		"id": "search-field-search-button-renamed",
		"message": "`search-button` takes `secondary` or `primary` now, the appearances of nldd-button. Rename it here and on every other nldd-search-field.",
		"context": "nldd-search-field[search-button=\"neutral-tinted\"], nldd-search-field[search-button=\"accent-filled\"]"
	},
	{
		"id": "search-field-show-search-button-renamed",
		"message": "The `show-search-button` attribute is now `search-button`, which also takes the appearance of the button. Rename it here and on every other nldd-search-field.",
		"context": "nldd-search-field[show-search-button]"
	},
	{
		"id": "section-goes-in-page",
		"message": "Put this section in an nldd-page: a section lays out by the width of the page, and the page makes its content the main landmark, scrolls it and tells sticky content where the bars are.",
		"context": ":is(nldd-full-bleed-section, nldd-hero, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-sidebar-section, nldd-simple-section, nldd-two-thirds-one-third-section)",
		"assert": "nldd-page *:not(nldd-shell > *, nldd-shell > :not(nldd-page) > *)",
		"properties": []
	},
	{
		"id": "section-no-section",
		"message": "Put this section next to the other one in nldd-page, not inside it: a section lays out by the width of the page.",
		"context": ":is(nldd-full-bleed-section, nldd-hero, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-sidebar-section, nldd-simple-section, nldd-two-thirds-one-third-section) :is(nldd-full-bleed-section, nldd-hero, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-sidebar-section, nldd-simple-section, nldd-two-thirds-one-third-section):not(:is(nldd-full-bleed-section, nldd-hero, nldd-one-half-one-half-section, nldd-one-third-two-thirds-section, nldd-sidebar-section, nldd-simple-section, nldd-two-thirds-one-third-section) nldd-page *)"
	},
	{
		"id": "segmented-control-needs-name",
		"message": "nldd-segmented-control needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-segmented-control",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [accessible-labeled-by]:not([accessible-labeled-by=\"\"])",
		"properties": [
			"accessibleLabel",
			"accessibleLabeledBy"
		]
	},
	{
		"id": "segmented-control-required-no-effect",
		"message": "`required` on a checkbox group is announced but not enforced: HTML has no way to say \"at least one of these\", so the form still submits with nothing selected. Check it yourself on submit, or use radio mode.",
		"context": "nldd-segmented-control[required]",
		"report": "[type=\"checkbox\"]"
	},
	{
		"id": "sheet-full-height-no-effect",
		"message": "A sheet is full height by default and `full-height` does nothing; remove it.",
		"context": "nldd-sheet[full-height]"
	},
	{
		"id": "sheet-height-invalid",
		"message": "Invalid `height`. Falling back to full height. Use \"full\", \"fit-content\", or a valid CSS length (such as \"50dvh\" or \"480px\").",
		"context": "nldd-sheet:state(invalid-height)"
	},
	{
		"id": "sheet-needs-dismiss",
		"message": "Set `dismiss-text` on the title bar, so the sheet has a visible way out.",
		"context": "nldd-sheet nldd-top-title-bar",
		"assert": "[dismiss-text]:not([dismiss-text=\"\"]), [back-text]:not([back-text=\"\"]), :has(> [slot=\"toolbar\"])",
		"properties": [
			"dismissText",
			"backText"
		]
	},
	{
		"id": "sheet-needs-name",
		"message": "No `accessible-label` and no nldd-top-title-bar with text inside. Screen readers will announce this dialog with a generic name. Give the title bar a text, or set `accessible-label`.",
		"context": "nldd-sheet:state(unnamed)"
	},
	{
		"id": "sheet-no-nested",
		"message": "An nldd-sheet opens over another nldd-sheet. Show the next step in the same sheet, as an nldd-page with `parent`.",
		"context": "nldd-sheet nldd-sheet"
	},
	{
		"id": "shell-tag-renamed",
		"message": "`nldd-app-view` is now `nldd-shell`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-app-view"
	},
	{
		"id": "skip-link-needs-target",
		"message": "No rendered element follows the skip link, so it has nothing to move focus to. Put the content it skips to right after it, or point `href` at the id of the target.",
		"context": "nldd-skip-link:state(no-target)"
	},
	{
		"id": "skip-link-target-needs-focusable",
		"message": "The target did not take focus, so the skip link did nothing. It is probably hidden or inert.",
		"context": "nldd-skip-link:state(target-not-focusable)"
	},
	{
		"id": "slot-attribute-no-effect",
		"message": "The attribute does nothing: the slot for the same content is filled, and what is in the slot wins. Remove one of the two.",
		"context": "nldd-button[text]:not([text=\"\"]):has(> [slot=\"text\"]), nldd-button[start-icon]:not([start-icon=\"\"]):has(> [slot=\"start-icon\"]), nldd-button[end-icon]:not([end-icon=\"\"]):has(> [slot=\"end-icon\"]), nldd-icon-button[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-menu-item[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-toggle-button[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-segmented-control-item[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-tag[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-link[start-icon]:not([start-icon=\"\"]):has(> [slot=\"start-icon\"]), nldd-link[end-icon]:not([end-icon=\"\"]):has(> [slot=\"end-icon\"]), nldd-tab-bar-item[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-menu-bar-item[icon]:not([icon=\"\"]):has(> [slot=\"icon\"]), nldd-tag[text]:not([text=\"\"]):has(> :not([slot])), nldd-link[text]:not([text=\"\"]):has(> :not([slot])), nldd-icon-cell[icon]:not([icon=\"\"]):has(> :not([slot])), nldd-token[text]:not([text=\"\"]):has(> :not([slot])), nldd-breadcrumbs-item[text]:not([text=\"\"]):has(> :not([slot])), nldd-page-footer-legal-bar-item[text]:not([text=\"\"]):has(> :not([slot])), nldd-step-bar-item[text]:not([text=\"\"]):has(> :not([slot])), nldd-text-cell[text]:not([text=\"\"]):has(> :not([slot])), nldd-title-cell[text]:not([text=\"\"]):has(> :not([slot]))"
	},
	{
		"id": "slot-needs-element",
		"message": "A slot for text takes the element that carries it: a `<p>`, or a heading in the default slot of nldd-title and nldd-title-cell. In a cell or nldd-identity, text with a link, bold or code goes in an nldd-text with the `<p>` in it. Put inline markup inside that element, and plain text in the attribute. A cell that holds a control or another component and no text is an nldd-cell.",
		"context": ":is(nldd-title, nldd-title-cell):has(> :not([slot]):not(h1, h2, h3, h4, h5, h6, p, template)), nldd-text-cell:has(> :not([slot]):not(p, nldd-text, template)), nldd-title:has(> :is([slot=\"overline\"], [slot=\"supporting-text\"]):not(p)), :is(nldd-title-cell, nldd-text-cell):has(> :is([slot=\"overline\"], [slot=\"supporting-text\"]):not(p, nldd-text)), nldd-identity:has(> :is([slot=\"text\"], [slot=\"supporting-text\"]):not(p, nldd-text))"
	},
	{
		"id": "slot-text-needs-element",
		"message": "Text straight in a slot is what the attribute is for. Put it in `text`, or in a `<p>` or heading in the slot.",
		"context": ":is(nldd-title, nldd-title-cell, nldd-text-cell):state(loose-text)"
	},
	{
		"id": "split-button-max-one-popup",
		"message": "nldd-split-button opens one overlay: the one in the `popup` slot, or else the first. Remove the others.",
		"context": "nldd-split-button",
		"count": {
			"of": "nldd-menu, nldd-popover",
			"max": 1
		}
	},
	{
		"id": "split-button-needs-popup",
		"message": "nldd-split-button has no menu, so its chevron opens nothing. Put an nldd-menu or nldd-popover in its `popup` slot, or point `popovertarget` at one.",
		"context": "nldd-split-button:not([popovertarget]:not([popovertarget=\"\"]))",
		"assert": ":has(> nldd-menu, > nldd-popover)",
		"properties": []
	},
	{
		"id": "split-button-no-other-children",
		"message": "Only an nldd-menu or nldd-popover goes in nldd-split-button; anything else does not render. Set the label with `text` and the icon with `icon`.",
		"context": "nldd-split-button",
		"report": ":has(> :not(nldd-menu, nldd-popover, template))"
	},
	{
		"id": "split-view-needs-main-page",
		"message": "Set landmarks=\"page\" on the page in the pane with the main content, or the screen offers no main landmark or two.",
		"context": "nldd-navigation-split-view:has(nldd-page)",
		"assert": ":has(nldd-page[landmarks=\"page\"])",
		"properties": []
	},
	{
		"id": "split-view-no-sheet",
		"message": "Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.",
		"context": ":is(nldd-navigation-split-view, nldd-bar-split-view, nldd-side-by-side-split-view, nldd-stacked-split-view) > nldd-sheet"
	},
	{
		"id": "split-view-pane-not-found",
		"message": "`nldd-split-view-pane` is gone: put what was in it straight in the split view, with the `slot` of the pane. In an nldd-navigation-split-view, set `empty` on a pane that says nothing is chosen yet.",
		"context": "nldd-split-view-pane"
	},
	{
		"id": "status-bar-goes-above-top-bar",
		"message": "The status bar sits below a top bar or toolbar. It belongs above it, as the first thing on the screen.",
		"context": "nldd-status-bar:state(below-top-bar)"
	},
	{
		"id": "step-bar-current-renamed",
		"message": "`current` moved to the step. Set `status=\"current\"` on the current nldd-step-bar-item instead.",
		"context": "nldd-step-bar[current]"
	},
	{
		"id": "step-bar-item-tag-renamed",
		"message": "`nldd-step-indicator-item` is now `nldd-step-bar-item`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-step-indicator-item"
	},
	{
		"id": "step-bar-max-one-current",
		"message": "More than one step has `status=\"current\"`; the last one wins. Mark only the step you are on.",
		"context": "nldd-step-bar",
		"count": {
			"of": "nldd-step-bar-item[status=\"current\"]",
			"max": 1
		}
	},
	{
		"id": "step-bar-tag-renamed",
		"message": "`nldd-step-indicator` is now `nldd-step-bar`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-step-indicator"
	},
	{
		"id": "step-cell-content-no-effect",
		"message": "`text` and `icon` only fit in a full dot on a wide track (`size=\"md\"` with `level=\"major\"`); they are not shown here.",
		"context": "nldd-step-cell:is([text]:not([text=\"\"]), [icon]:not([icon=\"\"]), :state(hidden-content))",
		"assert": "[size=\"md\"]:not([level=\"minor\"], [level=\"none\"])",
		"properties": []
	},
	{
		"id": "step-cell-marker-offset-invalid",
		"message": "`marker-offset` is not a CSS length or percentage, so the dot falls back to `vertical-alignment`. Use a length such as \"1rem\" or a percentage such as \"25%\".",
		"context": "nldd-step-cell:state(invalid-marker-offset)"
	},
	{
		"id": "step-cell-tag-renamed",
		"message": "`nldd-timeline-track-cell` is now `nldd-step-cell`. Rename the tag, its import and its class, here and on every page.",
		"context": "nldd-timeline-track-cell"
	},
	{
		"id": "step-cell-variant-renamed",
		"message": "The `variant` attribute is now `level`. Rename it here and on every other nldd-step-cell.",
		"context": "nldd-step-cell[variant]"
	},
	{
		"id": "swatch-picker-item-fill-no-effect",
		"message": "An nldd-swatch-picker-item shows one of `color`, `custom-color` or `image`: an image covers a color, and a category `color` wins over `custom-color`. Keep one.",
		"context": "nldd-swatch-picker-item[color]:not([color=\"\"])[custom-color]:not([custom-color=\"\"]), nldd-swatch-picker-item[image]:not([image=\"\"])[color]:not([color=\"\"]), nldd-swatch-picker-item[image]:not([image=\"\"])[custom-color]:not([custom-color=\"\"])"
	},
	{
		"id": "swatch-picker-item-needs-name",
		"message": "An nldd-swatch-picker-item with a `custom-color` or an `image` has no accessible name. Add `text`; only a category `color` brings a name of its own.",
		"context": "nldd-swatch-picker-item",
		"assert": "[color]:not([color=\"\"]), [text]:not([text=\"\"])",
		"properties": [
			"color",
			"text"
		]
	},
	{
		"id": "swatch-picker-needs-name",
		"message": "nldd-swatch-picker needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-swatch-picker",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [accessible-labeled-by]:not([accessible-labeled-by=\"\"])",
		"properties": [
			"accessibleLabel",
			"accessibleLabeledBy"
		]
	},
	{
		"id": "switch-color-renamed",
		"message": "`color=\"inherit\"` is now `color=\"content\"`, and the old value does nothing. Rename it here and on every other nldd-switch.",
		"context": "nldd-switch[color=\"inherit\"], nldd-switch-field[color=\"inherit\"]"
	},
	{
		"id": "switch-needs-name",
		"message": "nldd-switch needs `accessible-label`, a `<label>` or a labeled nldd-form-field around it, or use nldd-switch-field. Without one it has no accessible name.",
		"context": "nldd-switch",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), :state(labeled)",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "tab-bar-href-needs-navigation",
		"message": "Tabs with `href` go to another page: add `navigation`, so the bar is a nav with aria-current=\"page\" instead of a tablist, and set `current` on the tab of the page you are on.",
		"context": "nldd-tab-bar:not([navigation]):is(:has(nldd-tab-bar-item[href]:not([href=\"\"])), :state(link-tabs))"
	},
	{
		"id": "tab-bar-item-selected-renamed",
		"message": "`selected` is now `current` and the old attribute does nothing; rename it.",
		"context": "nldd-tab-bar-item[selected]"
	},
	{
		"id": "tab-bar-needs-name",
		"message": "nldd-tab-bar needs `accessible-label`, so a screen reader can say what the tabs are for.",
		"context": "nldd-tab-bar",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "table-needs-columns",
		"message": "nldd-table needs `columns`, a CSS grid track list, or its cells do not line up.",
		"context": "nldd-table",
		"assert": "[columns]:not([columns=\"\"])",
		"properties": [
			"columns"
		]
	},
	{
		"id": "table-needs-empty-slot",
		"message": "No rows and nothing in [slot=\"empty\"], so the table renders a blank area. Put an nldd-inline-dialog in that slot saying what is not there and what the next move is.",
		"context": "nldd-table:state(empty):not(:has(> [slot=\"empty\"])), nldd-table:state(filtered):not(:has(> [slot=\"empty\"], > [slot=\"no-results\"]))"
	},
	{
		"id": "table-needs-name",
		"message": "nldd-table needs `accessible-label`: role=\"table\" takes its name from there.",
		"context": "nldd-table",
		"assert": "[accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"accessibleLabel"
		]
	},
	{
		"id": "tag-icon-only-needs-name",
		"message": "An icon-only tag without an `accessible-label` has no accessible name. Add `accessible-label` so screen readers can announce it.",
		"context": "nldd-tag:state(unnamed)"
	},
	{
		"id": "term-max-one-definition",
		"message": "nldd-term has both `definition` and `popovertarget`, and shows only the popover. Remove one.",
		"context": "nldd-term[popovertarget]:not([popovertarget=\"\"])",
		"assert": ":not([definition]:not([definition=\"\"]))",
		"properties": []
	},
	{
		"id": "term-needs-definition",
		"message": "nldd-term has no definition, so it opens nothing. Set `definition`, or `popovertarget` to the id of an nldd-popover.",
		"context": "nldd-term",
		"assert": "[definition]:not([definition=\"\"]), [popovertarget]:not([popovertarget=\"\"])",
		"properties": [
			"definition",
			"popovertarget"
		]
	},
	{
		"id": "term-popovertarget-not-found",
		"message": "No nldd-popover with the id in `popovertarget` in the tree of this nldd-term.",
		"context": "nldd-term:state(no-popover-target)"
	},
	{
		"id": "term-source-href-no-effect",
		"message": "nldd-term has `source-href` without `source`, so there is no link to show. Add `source`.",
		"context": "nldd-term[source-href]:not([source-href=\"\"])",
		"assert": "[source]:not([source=\"\"])",
		"properties": [
			"source"
		]
	},
	{
		"id": "term-source-no-effect",
		"message": "nldd-term has `source` next to `popovertarget`, and shows only the popover. Put the source in the popover.",
		"context": "nldd-term[popovertarget]:not([popovertarget=\"\"])",
		"assert": ":not([source]:not([source=\"\"])):not([source-href]:not([source-href=\"\"]))",
		"properties": []
	},
	{
		"id": "text-color-inherit-no-effect",
		"message": "`color=\"inherit\"` is gone, so this text no longer takes the CSS `color` around it and may have changed color. Where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.",
		"context": "nldd-text[color=\"inherit\"]"
	},
	{
		"id": "text-custom-size-invalid",
		"message": "This is not a size the text can use, so it keeps its size from `size` at this breakpoint. Use a length such as \"96px\" or \"6rem\", not a keyword.",
		"context": "nldd-text:state(invalid-custom-size)"
	},
	{
		"id": "text-custom-size-no-effect",
		"message": "This custom size is smaller than `display-1` at this breakpoint and shows as `display-1`. Use `size` for text up to `display-1`.",
		"context": "nldd-text:state(custom-size-below-floor)"
	},
	{
		"id": "text-field-button-size-no-effect",
		"message": "The button in the `button` slot has a size of its own, but the field sets it: `sm` in a field of `md`, `xs` in one of `sm`. Leave the size off the button.",
		"context": "nldd-text-field:state(own-button-size-overwritten)"
	},
	{
		"id": "text-field-format-invalid",
		"message": "`format` needs a `#` for each character, such as `#### ##`; without one the field ignores it.",
		"context": "nldd-text-field[format]:not([format=\"\"]):not([format*=\"#\"])"
	},
	{
		"id": "text-field-format-separator-invalid",
		"message": "`format` has a letter or a digit, which could be part of the value, so the field ignores it. Write a `#` for each character of the value, also for one that is always the same.",
		"context": "nldd-text-field:state(format-with-letter-or-digit)"
	},
	{
		"id": "text-field-no-keyboard-with-type",
		"message": "`keyboard` contradicts `type`, which already raises a keyboard of its own. Drop one of the two.",
		"context": "nldd-text-field:state(keyboard-contradicts-type)"
	},
	{
		"id": "text-line-height-no-effect",
		"message": "`line-height` belongs to the body sizes; a display size has its own line height. Remove it.",
		"context": "nldd-text[size^=\"display-\"][line-height]:not([line-height=\"\"])"
	},
	{
		"id": "text-needs-element",
		"message": "nldd-text takes its text in a `<p>` of its own, or a `<span>` where it is no paragraph, or plain text in `text`.",
		"context": "nldd-text",
		"assert": "[text]:not([text=\"\"]), :has(> :is(p, span))",
		"properties": [
			"text"
		]
	},
	{
		"id": "text-weight-no-effect",
		"message": "`weight` belongs to the body sizes; a display size has its own weight. Remove it.",
		"context": "nldd-text[size^=\"display-\"][weight]:not([weight=\"\"])"
	},
	{
		"id": "time-picker-in-field-no-effect",
		"message": "`value`, `min`, `max` and `step` do nothing on a time picker in the `picker` slot of a time field: the field sets them. Set them on the field.",
		"context": "nldd-time-field > nldd-time-picker[slot=\"picker\"]:is([value]:not([value=\"\"]), [min]:not([min=\"\"]), [max]:not([max=\"\"]), [step]:not([step=\"\"]))"
	},
	{
		"id": "title-cell-size-renamed",
		"message": "The sizes of a title cell are `display-1` to `display-6` now, and a number is ignored. Rename it here and on every other nldd-title-cell.",
		"context": "nldd-title-cell[size=\"\\31 \"], nldd-title-cell[size=\"\\32 \"], nldd-title-cell[size=\"\\33 \"], nldd-title-cell[size=\"\\34 \"], nldd-title-cell[size=\"\\35 \"], nldd-title-cell[size=\"\\36 \"]"
	},
	{
		"id": "title-color-no-effect",
		"message": "`color` is gone. `color=\"content\"` was the default, so remove it. `color=\"inherit\"` took the CSS `color` around it, so this text may have changed color: where your own CSS sets `color` here, set `--context-content-color` too, then remove the attribute.",
		"context": "nldd-title[color]"
	},
	{
		"id": "title-custom-size-invalid",
		"message": "This is not a size the title can use, so it keeps its size from the scale at this breakpoint. Use a length such as \"96px\" or \"6rem\", not a keyword.",
		"context": "nldd-title:state(invalid-custom-size)"
	},
	{
		"id": "title-custom-size-no-effect",
		"message": "This custom size is smaller than `display-1` at this breakpoint and shows as `display-1`. Use `heading-level` or `size` for headings up to `display-1`.",
		"context": "nldd-title:state(custom-size-below-floor)"
	},
	{
		"id": "title-needs-heading-level",
		"message": "A title without `heading-level` is not a heading, and shows as body text. Give it a level, or for large letters that are not a heading use nldd-text with a display size.",
		"context": "nldd-title:not([heading-level]:not([heading-level=\"\"])):not(:has(> h1, > h2, > h3, > h4, > h5, > h6))"
	},
	{
		"id": "title-size-renamed",
		"message": "The sizes of a title are `display-1` to `display-6` now, and a number is ignored. Rename it here and on every other nldd-title.",
		"context": "nldd-title[size=\"\\31 \"], nldd-title[size=\"\\32 \"], nldd-title[size=\"\\33 \"], nldd-title[size=\"\\34 \"], nldd-title[size=\"\\35 \"], nldd-title[size=\"\\36 \"]"
	},
	{
		"id": "title-subtitle-slot-renamed",
		"message": "The subtitle slot is now supporting-text, and what is in the old one is not shown. Rename it here and on every other nldd-title.",
		"context": "nldd-title > [slot=\"subtitle\"]"
	},
	{
		"id": "toc-row-needs-location",
		"message": "Set current-type=\"location\": this row points at part of this page, and a screen reader otherwise calls it the current page.",
		"context": "nldd-sidebar-section nldd-list[type=\"navigation\"] nldd-list-item[href^=\"#\"]:not([href^=\"#/\"], [href=\"#\"], [current-type=\"location\"])"
	},
	{
		"id": "toggle-button-group-needs-name",
		"message": "nldd-toggle-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.",
		"context": "nldd-toggle-button-group",
		"assert": "[accessible-label]:not([accessible-label=\"\"]), [accessible-labeled-by]:not([accessible-labeled-by=\"\"])",
		"properties": [
			"accessibleLabel",
			"accessibleLabeledBy"
		]
	},
	{
		"id": "toggle-button-group-required-no-effect",
		"message": "`required` on a checkbox group is announced but not enforced: HTML has no way to say \"at least one of these\", so the form still submits with nothing selected. Check it yourself on submit, or use radio mode.",
		"context": "nldd-toggle-button-group[required]",
		"report": ":not([type=\"radio\"], [type=\"button\"])"
	},
	{
		"id": "toggle-button-icon-variant-needs-icon",
		"message": "nldd-toggle-button with variant=\"icon\" has no `icon` and no slot=\"icon\" content, so a placeholder icon is shown.",
		"context": "nldd-toggle-button[variant=\"icon\"]",
		"assert": "[icon]:not([icon=\"\"]), :has(> [slot=\"icon\"])",
		"properties": [
			"icon"
		]
	},
	{
		"id": "toggle-button-needs-name",
		"message": "nldd-toggle-button needs `text` or `accessible-label`, otherwise it has no accessible name.",
		"context": "nldd-toggle-button",
		"assert": "[text]:not([text=\"\"]), [accessible-label]:not([accessible-label=\"\"])",
		"properties": [
			"text",
			"accessibleLabel"
		]
	},
	{
		"id": "toolbar-control-size-no-effect",
		"message": "The toolbar overwrites this size with its own. Set `size` on nldd-toolbar, which passes it to every control in it.",
		"context": "nldd-toolbar:is(:not([size]:not([size=\"\"])), [size=\"md\"]) nldd-toolbar-item > [size]:not([size=\"\"]):not([size=\"md\"], [slot=\"overflow\"]), nldd-toolbar[size=\"sm\"] nldd-toolbar-item > [size]:not([size=\"\"]):not([size=\"sm\"], [slot=\"overflow\"]), nldd-toolbar[size=\"lg\"] nldd-toolbar-item > [size]:not([size=\"\"]):not([size=\"lg\"], [slot=\"overflow\"])"
	},
	{
		"id": "toolbar-item-needs-overflow",
		"message": "Give this item an alternative in `slot=\"overflow\"`: on a narrow screen it moves to the overflow menu, and without one it is gone.",
		"context": "nldd-toolbar-item",
		"assert": ":has(> [slot=\"overflow\"])",
		"properties": []
	},
	{
		"id": "toolbar-label-renamed",
		"message": "The `label` attribute is now `accessible-label`. Rename it here and on every other nldd-toolbar.",
		"context": "nldd-toolbar[label]"
	},
	{
		"id": "toolbar-show-item-labels-no-effect",
		"message": "`show-item-labels` on nldd-toolbar and `label` on nldd-toolbar-item are gone and do nothing; remove them. For a label under an icon, use `size=\"lg\"` on the toolbar.",
		"context": "nldd-toolbar[show-item-labels], nldd-toolbar-item[label]"
	},
	{
		"id": "top-navigation-bar-no-same-href",
		"message": "`logo-href` and `website-href` go to the same page; leave out `logo-href` so the start page is one link instead of two.",
		"context": "nldd-top-navigation-bar:state(same-href)"
	},
	{
		"id": "top-title-bar-anchor-needs-heading",
		"message": "`collapse-anchor` points at an element that is no heading and holds none. The bar keeps its own title as the heading, so the page has one, but a screen reader now finds the title twice. Point the anchor at the nldd-title that starts the content.",
		"context": "nldd-top-title-bar:state(anchor-not-heading)"
	},
	{
		"id": "top-title-bar-anchor-no-effect",
		"message": "`collapse-anchor` has no effect without `sticky-header` on the nldd-page: the bar scrolls away before it turns compact.",
		"context": "nldd-page:not([sticky-header]) > nldd-top-title-bar[collapse-anchor]:not([collapse-anchor=\"\"])"
	},
	{
		"id": "top-title-bar-anchor-not-found",
		"message": "`collapse-anchor` matches nothing yet. If it never renders, the bar keeps its own title and reads it out twice.",
		"context": "nldd-top-title-bar:state(no-anchor)"
	},
	{
		"id": "validation-item-unmet-no-effect",
		"message": "This item has a rule of its own and is also named in `unmet`. The rule decides, and the name is ignored: it is a snapshot of the previous check and cannot be newer than the value. Drop it from `unmet`, or take the rule off the item.",
		"context": "nldd-validation-list:state(rule-and-unmet)"
	},
	{
		"id": "variant-renamed",
		"message": "The `variant` attribute is now `appearance`. Rename it here and on every other element like this one.",
		"context": ":is(nldd-button, nldd-button-bar, nldd-icon-button, nldd-split-button, nldd-keyboard-shortcut, nldd-code-viewer, nldd-code-editor, nldd-rich-text-editor, nldd-list)[variant]"
	},
	{
		"id": "website-no-sticky-header",
		"message": "A website lets its header scroll away: a fixed one takes room from the content.",
		"context": "nldd-page[sticky-header]:has(nldd-top-navigation-bar)"
	},
	{
		"id": "window-needs-name",
		"message": "No `accessible-label` and no nldd-top-title-bar with text inside. Screen readers will announce this window with a generic name. Give the title bar a text, or set `accessible-label`.",
		"context": "nldd-window:state(unnamed)"
	},
	{
		"id": "invalid-value-activity-indicator-size",
		"message": "`size` on nldd-activity-indicator takes: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96.",
		"context": "nldd-activity-indicator[size]:not([size=\"16\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"64\"], [size=\"80\"], [size=\"96\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-activity-indicator-timing",
		"message": "`timing` on nldd-activity-indicator takes: delay, instant.",
		"context": "nldd-activity-indicator[timing]:not([timing=\"delay\"], [timing=\"instant\"])"
	},
	{
		"id": "invalid-value-admonition-variant",
		"message": "`variant` on nldd-admonition takes: accent, critical, neutral, success, warning.",
		"context": "nldd-admonition[variant]:not([variant=\"accent\"], [variant=\"critical\"], [variant=\"neutral\"], [variant=\"success\"], [variant=\"warning\"])"
	},
	{
		"id": "invalid-value-attachment-background",
		"message": "`background` on nldd-attachment takes: base, tinted.",
		"context": "nldd-attachment[background]:not([background=\"base\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-attachment-size",
		"message": "`size` on nldd-attachment takes: lg, md.",
		"context": "nldd-attachment[size]:not([size=\"lg\"], [size=\"md\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-avatar-variant",
		"message": "`variant` on nldd-avatar takes: organization, person.",
		"context": "nldd-avatar[variant]:not([variant=\"organization\"], [variant=\"person\"])"
	},
	{
		"id": "invalid-value-avatar-color",
		"message": "`color` on nldd-avatar takes: content, neutral.",
		"context": "nldd-avatar[color]:not([color=\"content\"], [color=\"neutral\"])"
	},
	{
		"id": "invalid-value-avatar-size",
		"message": "`size` on nldd-avatar takes: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96, full.",
		"context": "nldd-avatar[size]:not([size=\"16\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"64\"], [size=\"80\"], [size=\"96\"], [size=\"full\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-avatar-tooltip-timing",
		"message": "`tooltip-timing` on nldd-avatar takes: delay, instant, never.",
		"context": "nldd-avatar[tooltip-timing]:not([tooltip-timing=\"delay\"], [tooltip-timing=\"instant\"], [tooltip-timing=\"never\"])"
	},
	{
		"id": "invalid-value-badge-color",
		"message": "`color` on nldd-badge takes: accent, content, critical, neutral, success, warning.",
		"context": "nldd-badge[color]:not([color=\"accent\"], [color=\"content\"], [color=\"critical\"], [color=\"neutral\"], [color=\"success\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-badge-size",
		"message": "`size` on nldd-badge takes: md, sm.",
		"context": "nldd-badge[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-banner-variant",
		"message": "`variant` on nldd-banner takes: accent, critical, neutral, success, warning.",
		"context": "nldd-banner[variant]:not([variant=\"accent\"], [variant=\"critical\"], [variant=\"neutral\"], [variant=\"success\"], [variant=\"warning\"])"
	},
	{
		"id": "invalid-value-banner-size",
		"message": "`size` on nldd-banner takes: md, sm.",
		"context": "nldd-banner[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-bar-split-view-background",
		"message": "`background` on nldd-bar-split-view takes: base, inherit, tinted.",
		"context": "nldd-bar-split-view[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-blockquote-size",
		"message": "`size` on nldd-blockquote takes: lg, md.",
		"context": "nldd-blockquote[size]:not([size=\"lg\"], [size=\"md\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-box-background",
		"message": "`background` on nldd-box takes: accent-tinted, base, critical, tinted.",
		"context": "nldd-box[background]:not([background=\"accent-tinted\"], [background=\"base\"], [background=\"critical\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-button-appearance",
		"message": "`appearance` on nldd-button takes: accent-filled, accent-transparent, content-filled, content-tinted, critical-tinted, critical-transparent, destructive, neutral-base, neutral-tinted, neutral-transparent, primary, secondary.",
		"context": "nldd-button[appearance]:not([appearance=\"accent-filled\"], [appearance=\"accent-transparent\"], [appearance=\"content-filled\"], [appearance=\"content-tinted\"], [appearance=\"critical-tinted\"], [appearance=\"critical-transparent\"], [appearance=\"destructive\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"neutral-transparent\"], [appearance=\"primary\"], [appearance=\"secondary\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-button-size",
		"message": "`size` on nldd-button takes: inherit, lg, md, sm, xs.",
		"context": "nldd-button[size]:not([size=\"inherit\"], [size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-button-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-button takes: center, left, right.",
		"context": "nldd-button[horizontal-alignment]:not([horizontal-alignment=\"\"], [horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-button-popup-type",
		"message": "`popup-type` on nldd-button takes: dialog, grid, listbox, menu, tree.",
		"context": "nldd-button[popup-type]:not([popup-type=\"dialog\"], [popup-type=\"grid\"], [popup-type=\"listbox\"], [popup-type=\"menu\"], [popup-type=\"tree\"])"
	},
	{
		"id": "invalid-value-button-type",
		"message": "`type` on nldd-button takes: button, reset, submit.",
		"context": "nldd-button[type]:not([type=\"button\"], [type=\"reset\"], [type=\"submit\"])"
	},
	{
		"id": "invalid-value-button-bar-appearance",
		"message": "`appearance` on nldd-button-bar takes: accent-filled, content-filled, content-tinted, neutral-base, neutral-tinted, primary, secondary.",
		"context": "nldd-button-bar[appearance]:not([appearance=\"accent-filled\"], [appearance=\"content-filled\"], [appearance=\"content-tinted\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"primary\"], [appearance=\"secondary\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-button-bar-size",
		"message": "`size` on nldd-button-bar takes: lg, md, sm, xs.",
		"context": "nldd-button-bar[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-button-group-size",
		"message": "`size` on nldd-button-group takes: md, sm.",
		"context": "nldd-button-group[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-button-group-width",
		"message": "`width` on nldd-button-group takes: full.",
		"context": "nldd-button-group[width]:not([width=\"\"], [width=\"full\"])"
	},
	{
		"id": "invalid-value-button-group-orientation",
		"message": "`orientation` on nldd-button-group takes: auto, horizontal, vertical.",
		"context": "nldd-button-group[orientation]:not([orientation=\"auto\"], [orientation=\"horizontal\"], [orientation=\"vertical\"])"
	},
	{
		"id": "invalid-value-card-background",
		"message": "`background` on nldd-card takes: accent-tinted, base, tinted.",
		"context": "nldd-card[background]:not([background=\"accent-tinted\"], [background=\"base\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-cell-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-cell takes: center, left, right.",
		"context": "nldd-cell[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-cell takes: bottom, center, top.",
		"context": "nldd-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-checkbox-color",
		"message": "`color` on nldd-checkbox takes: content.",
		"context": "nldd-checkbox[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-checkbox-field-color",
		"message": "`color` on nldd-checkbox-field takes: content.",
		"context": "nldd-checkbox-field[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-code-editor-resize",
		"message": "`resize` on nldd-code-editor takes: auto, none, vertical.",
		"context": "nldd-code-editor[resize]:not([resize=\"auto\"], [resize=\"none\"], [resize=\"vertical\"])"
	},
	{
		"id": "invalid-value-code-viewer-appearance",
		"message": "`appearance` on nldd-code-viewer takes: box-base, box-tinted, simple.",
		"context": "nldd-code-viewer[appearance]:not([appearance=\"box-base\"], [appearance=\"box-tinted\"], [appearance=\"simple\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-collection-layout",
		"message": "`layout` on nldd-collection takes: grid, horizontal-scroll, lanes, stack.",
		"context": "nldd-collection[layout]:not([layout=\"grid\"], [layout=\"horizontal-scroll\"], [layout=\"lanes\"], [layout=\"stack\"])"
	},
	{
		"id": "invalid-value-collection-gap",
		"message": "`gap` on nldd-collection takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-collection[gap]:not([gap=\"0\"], [gap=\"10\"], [gap=\"12\"], [gap=\"16\"], [gap=\"2\"], [gap=\"20\"], [gap=\"24\"], [gap=\"28\"], [gap=\"32\"], [gap=\"4\"], [gap=\"40\"], [gap=\"44\"], [gap=\"48\"], [gap=\"56\"], [gap=\"6\"], [gap=\"64\"], [gap=\"8\"], [gap=\"80\"], [gap=\"96\"])"
	},
	{
		"id": "invalid-value-collection-sm-gap",
		"message": "`sm-gap` on nldd-collection takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-collection[sm-gap]:not([sm-gap=\"0\"], [sm-gap=\"10\"], [sm-gap=\"12\"], [sm-gap=\"16\"], [sm-gap=\"2\"], [sm-gap=\"20\"], [sm-gap=\"24\"], [sm-gap=\"28\"], [sm-gap=\"32\"], [sm-gap=\"4\"], [sm-gap=\"40\"], [sm-gap=\"44\"], [sm-gap=\"48\"], [sm-gap=\"56\"], [sm-gap=\"6\"], [sm-gap=\"64\"], [sm-gap=\"8\"], [sm-gap=\"80\"], [sm-gap=\"96\"])"
	},
	{
		"id": "invalid-value-collection-md-gap",
		"message": "`md-gap` on nldd-collection takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-collection[md-gap]:not([md-gap=\"0\"], [md-gap=\"10\"], [md-gap=\"12\"], [md-gap=\"16\"], [md-gap=\"2\"], [md-gap=\"20\"], [md-gap=\"24\"], [md-gap=\"28\"], [md-gap=\"32\"], [md-gap=\"4\"], [md-gap=\"40\"], [md-gap=\"44\"], [md-gap=\"48\"], [md-gap=\"56\"], [md-gap=\"6\"], [md-gap=\"64\"], [md-gap=\"8\"], [md-gap=\"80\"], [md-gap=\"96\"])"
	},
	{
		"id": "invalid-value-collection-lg-gap",
		"message": "`lg-gap` on nldd-collection takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-collection[lg-gap]:not([lg-gap=\"0\"], [lg-gap=\"10\"], [lg-gap=\"12\"], [lg-gap=\"16\"], [lg-gap=\"2\"], [lg-gap=\"20\"], [lg-gap=\"24\"], [lg-gap=\"28\"], [lg-gap=\"32\"], [lg-gap=\"4\"], [lg-gap=\"40\"], [lg-gap=\"44\"], [lg-gap=\"48\"], [lg-gap=\"56\"], [lg-gap=\"6\"], [lg-gap=\"64\"], [lg-gap=\"8\"], [lg-gap=\"80\"], [lg-gap=\"96\"])"
	},
	{
		"id": "invalid-value-combo-box-size",
		"message": "`size` on nldd-combo-box takes: md, sm.",
		"context": "nldd-combo-box[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-container-layout",
		"message": "`layout` on nldd-container takes: columns, grid, lanes, row, stack, wrap.",
		"context": "nldd-container[layout]:not([layout=\"columns\"], [layout=\"grid\"], [layout=\"lanes\"], [layout=\"row\"], [layout=\"stack\"], [layout=\"wrap\"])"
	},
	{
		"id": "invalid-value-container-gap",
		"message": "`gap` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[gap]:not([gap=\"0\"], [gap=\"10\"], [gap=\"12\"], [gap=\"16\"], [gap=\"2\"], [gap=\"20\"], [gap=\"24\"], [gap=\"28\"], [gap=\"32\"], [gap=\"4\"], [gap=\"40\"], [gap=\"44\"], [gap=\"48\"], [gap=\"56\"], [gap=\"6\"], [gap=\"64\"], [gap=\"8\"], [gap=\"80\"], [gap=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-gap",
		"message": "`sm-gap` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-gap]:not([sm-gap=\"0\"], [sm-gap=\"10\"], [sm-gap=\"12\"], [sm-gap=\"16\"], [sm-gap=\"2\"], [sm-gap=\"20\"], [sm-gap=\"24\"], [sm-gap=\"28\"], [sm-gap=\"32\"], [sm-gap=\"4\"], [sm-gap=\"40\"], [sm-gap=\"44\"], [sm-gap=\"48\"], [sm-gap=\"56\"], [sm-gap=\"6\"], [sm-gap=\"64\"], [sm-gap=\"8\"], [sm-gap=\"80\"], [sm-gap=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-gap",
		"message": "`md-gap` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-gap]:not([md-gap=\"0\"], [md-gap=\"10\"], [md-gap=\"12\"], [md-gap=\"16\"], [md-gap=\"2\"], [md-gap=\"20\"], [md-gap=\"24\"], [md-gap=\"28\"], [md-gap=\"32\"], [md-gap=\"4\"], [md-gap=\"40\"], [md-gap=\"44\"], [md-gap=\"48\"], [md-gap=\"56\"], [md-gap=\"6\"], [md-gap=\"64\"], [md-gap=\"8\"], [md-gap=\"80\"], [md-gap=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-gap",
		"message": "`lg-gap` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-gap]:not([lg-gap=\"0\"], [lg-gap=\"10\"], [lg-gap=\"12\"], [lg-gap=\"16\"], [lg-gap=\"2\"], [lg-gap=\"20\"], [lg-gap=\"24\"], [lg-gap=\"28\"], [lg-gap=\"32\"], [lg-gap=\"4\"], [lg-gap=\"40\"], [lg-gap=\"44\"], [lg-gap=\"48\"], [lg-gap=\"56\"], [lg-gap=\"6\"], [lg-gap=\"64\"], [lg-gap=\"8\"], [lg-gap=\"80\"], [lg-gap=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding",
		"message": "`padding` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding]:not([padding=\"0\"], [padding=\"10\"], [padding=\"12\"], [padding=\"16\"], [padding=\"2\"], [padding=\"20\"], [padding=\"24\"], [padding=\"28\"], [padding=\"32\"], [padding=\"4\"], [padding=\"40\"], [padding=\"44\"], [padding=\"48\"], [padding=\"56\"], [padding=\"6\"], [padding=\"64\"], [padding=\"8\"], [padding=\"80\"], [padding=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-inline",
		"message": "`padding-inline` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-inline]:not([padding-inline=\"0\"], [padding-inline=\"10\"], [padding-inline=\"12\"], [padding-inline=\"16\"], [padding-inline=\"2\"], [padding-inline=\"20\"], [padding-inline=\"24\"], [padding-inline=\"28\"], [padding-inline=\"32\"], [padding-inline=\"4\"], [padding-inline=\"40\"], [padding-inline=\"44\"], [padding-inline=\"48\"], [padding-inline=\"56\"], [padding-inline=\"6\"], [padding-inline=\"64\"], [padding-inline=\"8\"], [padding-inline=\"80\"], [padding-inline=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-block",
		"message": "`padding-block` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-top",
		"message": "`padding-top` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-right",
		"message": "`padding-right` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-right]:not([padding-right=\"0\"], [padding-right=\"10\"], [padding-right=\"12\"], [padding-right=\"16\"], [padding-right=\"2\"], [padding-right=\"20\"], [padding-right=\"24\"], [padding-right=\"28\"], [padding-right=\"32\"], [padding-right=\"4\"], [padding-right=\"40\"], [padding-right=\"44\"], [padding-right=\"48\"], [padding-right=\"56\"], [padding-right=\"6\"], [padding-right=\"64\"], [padding-right=\"8\"], [padding-right=\"80\"], [padding-right=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-bottom",
		"message": "`padding-bottom` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-container-padding-left",
		"message": "`padding-left` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[padding-left]:not([padding-left=\"0\"], [padding-left=\"10\"], [padding-left=\"12\"], [padding-left=\"16\"], [padding-left=\"2\"], [padding-left=\"20\"], [padding-left=\"24\"], [padding-left=\"28\"], [padding-left=\"32\"], [padding-left=\"4\"], [padding-left=\"40\"], [padding-left=\"44\"], [padding-left=\"48\"], [padding-left=\"56\"], [padding-left=\"6\"], [padding-left=\"64\"], [padding-left=\"8\"], [padding-left=\"80\"], [padding-left=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding",
		"message": "`sm-padding` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding]:not([sm-padding=\"0\"], [sm-padding=\"10\"], [sm-padding=\"12\"], [sm-padding=\"16\"], [sm-padding=\"2\"], [sm-padding=\"20\"], [sm-padding=\"24\"], [sm-padding=\"28\"], [sm-padding=\"32\"], [sm-padding=\"4\"], [sm-padding=\"40\"], [sm-padding=\"44\"], [sm-padding=\"48\"], [sm-padding=\"56\"], [sm-padding=\"6\"], [sm-padding=\"64\"], [sm-padding=\"8\"], [sm-padding=\"80\"], [sm-padding=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-inline",
		"message": "`sm-padding-inline` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-inline]:not([sm-padding-inline=\"0\"], [sm-padding-inline=\"10\"], [sm-padding-inline=\"12\"], [sm-padding-inline=\"16\"], [sm-padding-inline=\"2\"], [sm-padding-inline=\"20\"], [sm-padding-inline=\"24\"], [sm-padding-inline=\"28\"], [sm-padding-inline=\"32\"], [sm-padding-inline=\"4\"], [sm-padding-inline=\"40\"], [sm-padding-inline=\"44\"], [sm-padding-inline=\"48\"], [sm-padding-inline=\"56\"], [sm-padding-inline=\"6\"], [sm-padding-inline=\"64\"], [sm-padding-inline=\"8\"], [sm-padding-inline=\"80\"], [sm-padding-inline=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-block",
		"message": "`sm-padding-block` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-top",
		"message": "`sm-padding-top` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-right",
		"message": "`sm-padding-right` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-right]:not([sm-padding-right=\"0\"], [sm-padding-right=\"10\"], [sm-padding-right=\"12\"], [sm-padding-right=\"16\"], [sm-padding-right=\"2\"], [sm-padding-right=\"20\"], [sm-padding-right=\"24\"], [sm-padding-right=\"28\"], [sm-padding-right=\"32\"], [sm-padding-right=\"4\"], [sm-padding-right=\"40\"], [sm-padding-right=\"44\"], [sm-padding-right=\"48\"], [sm-padding-right=\"56\"], [sm-padding-right=\"6\"], [sm-padding-right=\"64\"], [sm-padding-right=\"8\"], [sm-padding-right=\"80\"], [sm-padding-right=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-container-sm-padding-left",
		"message": "`sm-padding-left` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[sm-padding-left]:not([sm-padding-left=\"0\"], [sm-padding-left=\"10\"], [sm-padding-left=\"12\"], [sm-padding-left=\"16\"], [sm-padding-left=\"2\"], [sm-padding-left=\"20\"], [sm-padding-left=\"24\"], [sm-padding-left=\"28\"], [sm-padding-left=\"32\"], [sm-padding-left=\"4\"], [sm-padding-left=\"40\"], [sm-padding-left=\"44\"], [sm-padding-left=\"48\"], [sm-padding-left=\"56\"], [sm-padding-left=\"6\"], [sm-padding-left=\"64\"], [sm-padding-left=\"8\"], [sm-padding-left=\"80\"], [sm-padding-left=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding",
		"message": "`md-padding` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding]:not([md-padding=\"0\"], [md-padding=\"10\"], [md-padding=\"12\"], [md-padding=\"16\"], [md-padding=\"2\"], [md-padding=\"20\"], [md-padding=\"24\"], [md-padding=\"28\"], [md-padding=\"32\"], [md-padding=\"4\"], [md-padding=\"40\"], [md-padding=\"44\"], [md-padding=\"48\"], [md-padding=\"56\"], [md-padding=\"6\"], [md-padding=\"64\"], [md-padding=\"8\"], [md-padding=\"80\"], [md-padding=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-inline",
		"message": "`md-padding-inline` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-inline]:not([md-padding-inline=\"0\"], [md-padding-inline=\"10\"], [md-padding-inline=\"12\"], [md-padding-inline=\"16\"], [md-padding-inline=\"2\"], [md-padding-inline=\"20\"], [md-padding-inline=\"24\"], [md-padding-inline=\"28\"], [md-padding-inline=\"32\"], [md-padding-inline=\"4\"], [md-padding-inline=\"40\"], [md-padding-inline=\"44\"], [md-padding-inline=\"48\"], [md-padding-inline=\"56\"], [md-padding-inline=\"6\"], [md-padding-inline=\"64\"], [md-padding-inline=\"8\"], [md-padding-inline=\"80\"], [md-padding-inline=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-block",
		"message": "`md-padding-block` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-top",
		"message": "`md-padding-top` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-right",
		"message": "`md-padding-right` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-right]:not([md-padding-right=\"0\"], [md-padding-right=\"10\"], [md-padding-right=\"12\"], [md-padding-right=\"16\"], [md-padding-right=\"2\"], [md-padding-right=\"20\"], [md-padding-right=\"24\"], [md-padding-right=\"28\"], [md-padding-right=\"32\"], [md-padding-right=\"4\"], [md-padding-right=\"40\"], [md-padding-right=\"44\"], [md-padding-right=\"48\"], [md-padding-right=\"56\"], [md-padding-right=\"6\"], [md-padding-right=\"64\"], [md-padding-right=\"8\"], [md-padding-right=\"80\"], [md-padding-right=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-container-md-padding-left",
		"message": "`md-padding-left` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[md-padding-left]:not([md-padding-left=\"0\"], [md-padding-left=\"10\"], [md-padding-left=\"12\"], [md-padding-left=\"16\"], [md-padding-left=\"2\"], [md-padding-left=\"20\"], [md-padding-left=\"24\"], [md-padding-left=\"28\"], [md-padding-left=\"32\"], [md-padding-left=\"4\"], [md-padding-left=\"40\"], [md-padding-left=\"44\"], [md-padding-left=\"48\"], [md-padding-left=\"56\"], [md-padding-left=\"6\"], [md-padding-left=\"64\"], [md-padding-left=\"8\"], [md-padding-left=\"80\"], [md-padding-left=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding",
		"message": "`lg-padding` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding]:not([lg-padding=\"0\"], [lg-padding=\"10\"], [lg-padding=\"12\"], [lg-padding=\"16\"], [lg-padding=\"2\"], [lg-padding=\"20\"], [lg-padding=\"24\"], [lg-padding=\"28\"], [lg-padding=\"32\"], [lg-padding=\"4\"], [lg-padding=\"40\"], [lg-padding=\"44\"], [lg-padding=\"48\"], [lg-padding=\"56\"], [lg-padding=\"6\"], [lg-padding=\"64\"], [lg-padding=\"8\"], [lg-padding=\"80\"], [lg-padding=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-inline",
		"message": "`lg-padding-inline` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-inline]:not([lg-padding-inline=\"0\"], [lg-padding-inline=\"10\"], [lg-padding-inline=\"12\"], [lg-padding-inline=\"16\"], [lg-padding-inline=\"2\"], [lg-padding-inline=\"20\"], [lg-padding-inline=\"24\"], [lg-padding-inline=\"28\"], [lg-padding-inline=\"32\"], [lg-padding-inline=\"4\"], [lg-padding-inline=\"40\"], [lg-padding-inline=\"44\"], [lg-padding-inline=\"48\"], [lg-padding-inline=\"56\"], [lg-padding-inline=\"6\"], [lg-padding-inline=\"64\"], [lg-padding-inline=\"8\"], [lg-padding-inline=\"80\"], [lg-padding-inline=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-block",
		"message": "`lg-padding-block` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-top",
		"message": "`lg-padding-top` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-right",
		"message": "`lg-padding-right` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-right]:not([lg-padding-right=\"0\"], [lg-padding-right=\"10\"], [lg-padding-right=\"12\"], [lg-padding-right=\"16\"], [lg-padding-right=\"2\"], [lg-padding-right=\"20\"], [lg-padding-right=\"24\"], [lg-padding-right=\"28\"], [lg-padding-right=\"32\"], [lg-padding-right=\"4\"], [lg-padding-right=\"40\"], [lg-padding-right=\"44\"], [lg-padding-right=\"48\"], [lg-padding-right=\"56\"], [lg-padding-right=\"6\"], [lg-padding-right=\"64\"], [lg-padding-right=\"8\"], [lg-padding-right=\"80\"], [lg-padding-right=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-container-lg-padding-left",
		"message": "`lg-padding-left` on nldd-container takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-container[lg-padding-left]:not([lg-padding-left=\"0\"], [lg-padding-left=\"10\"], [lg-padding-left=\"12\"], [lg-padding-left=\"16\"], [lg-padding-left=\"2\"], [lg-padding-left=\"20\"], [lg-padding-left=\"24\"], [lg-padding-left=\"28\"], [lg-padding-left=\"32\"], [lg-padding-left=\"4\"], [lg-padding-left=\"40\"], [lg-padding-left=\"44\"], [lg-padding-left=\"48\"], [lg-padding-left=\"56\"], [lg-padding-left=\"6\"], [lg-padding-left=\"64\"], [lg-padding-left=\"8\"], [lg-padding-left=\"80\"], [lg-padding-left=\"96\"])"
	},
	{
		"id": "invalid-value-container-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-container takes: center, left, right.",
		"context": "nldd-container[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-container-vertical-alignment",
		"message": "`vertical-alignment` on nldd-container takes: bottom, center, top.",
		"context": "nldd-container[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-container-hide-on",
		"message": "`hide-on` on nldd-container takes: pointer, touch.",
		"context": "nldd-container[hide-on]:not([hide-on=\"\"], [hide-on=\"pointer\"], [hide-on=\"touch\"])"
	},
	{
		"id": "invalid-value-date-field-size",
		"message": "`size` on nldd-date-field takes: md, sm.",
		"context": "nldd-date-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-description-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-description-cell takes: bottom, center, top.",
		"context": "nldd-description-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-divider-color",
		"message": "`color` on nldd-divider takes: accent, neutral.",
		"context": "nldd-divider[color]:not([color=\"accent\"], [color=\"neutral\"])"
	},
	{
		"id": "invalid-value-dropdown-size",
		"message": "`size` on nldd-dropdown takes: md, sm, xs.",
		"context": "nldd-dropdown[size]:not([size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-file-field-variant",
		"message": "`variant` on nldd-file-field takes: area, control.",
		"context": "nldd-file-field[variant]:not([variant=\"area\"], [variant=\"control\"])"
	},
	{
		"id": "invalid-value-file-field-size",
		"message": "`size` on nldd-file-field takes: md, sm.",
		"context": "nldd-file-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-form-label-alignment",
		"message": "`label-alignment` on nldd-form takes: top, right, left.",
		"context": "nldd-form[label-alignment]:not([label-alignment=\"top\"], [label-alignment=\"right\"], [label-alignment=\"left\"])"
	},
	{
		"id": "invalid-value-form-autocomplete",
		"message": "`autocomplete` on nldd-form takes: on, off.",
		"context": "nldd-form[autocomplete]:not([autocomplete=\"on\"], [autocomplete=\"off\"])"
	},
	{
		"id": "invalid-value-form-method",
		"message": "`method` on nldd-form takes: get, post, dialog.",
		"context": "nldd-form[method]:not([method=\"get\"], [method=\"post\"], [method=\"dialog\"])"
	},
	{
		"id": "invalid-value-form-actions-label-alignment",
		"message": "`label-alignment` on nldd-form-actions takes: left, right, top.",
		"context": "nldd-form-actions[label-alignment]:not([label-alignment=\"left\"], [label-alignment=\"right\"], [label-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-form-field-label-alignment",
		"message": "`label-alignment` on nldd-form-field takes: left, right, top.",
		"context": "nldd-form-field[label-alignment]:not([label-alignment=\"left\"], [label-alignment=\"right\"], [label-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-form-field-row-label-alignment",
		"message": "`label-alignment` on nldd-form-field-row takes: left, right, top.",
		"context": "nldd-form-field-row[label-alignment]:not([label-alignment=\"left\"], [label-alignment=\"right\"], [label-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-background",
		"message": "`background` on nldd-full-bleed-section takes: base, inherit, tinted.",
		"context": "nldd-full-bleed-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-padding-block",
		"message": "`padding-block` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-padding-top",
		"message": "`padding-top` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-padding-bottom",
		"message": "`padding-bottom` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-md-padding-block",
		"message": "`md-padding-block` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-md-padding-top",
		"message": "`md-padding-top` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-full-bleed-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-full-bleed-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-full-bleed-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-hero-main-background",
		"message": "`main-background` on nldd-hero takes: accent, base.",
		"context": "nldd-hero[main-background]:not([main-background=\"accent\"], [main-background=\"base\"])"
	},
	{
		"id": "invalid-value-hero-main-position",
		"message": "`main-position` on nldd-hero takes: bottom-center, bottom-left, bottom-right, left, overlap-center, overlap-left, overlap-right, right, top-center, top-left, top-right.",
		"context": "nldd-hero[main-position]:not([main-position=\"bottom-center\"], [main-position=\"bottom-left\"], [main-position=\"bottom-right\"], [main-position=\"left\"], [main-position=\"overlap-center\"], [main-position=\"overlap-left\"], [main-position=\"overlap-right\"], [main-position=\"right\"], [main-position=\"top-center\"], [main-position=\"top-left\"], [main-position=\"top-right\"])"
	},
	{
		"id": "invalid-value-hero-background",
		"message": "`background` on nldd-hero takes: base, inherit, tinted.",
		"context": "nldd-hero[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-hero-padding-block",
		"message": "`padding-block` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-hero-padding-top",
		"message": "`padding-top` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-hero-padding-bottom",
		"message": "`padding-bottom` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-hero-sm-padding-block",
		"message": "`sm-padding-block` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-hero-sm-padding-top",
		"message": "`sm-padding-top` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-hero-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-hero-md-padding-block",
		"message": "`md-padding-block` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-hero-md-padding-top",
		"message": "`md-padding-top` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-hero-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-hero-lg-padding-block",
		"message": "`lg-padding-block` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-hero-lg-padding-top",
		"message": "`lg-padding-top` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-hero-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-hero takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-hero[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-icon-color",
		"message": "`color` on nldd-icon takes: accent, bruin, content, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, oranje, paars, robijnrood, rood, roze, secondary, success, violet, warning.",
		"context": "nldd-icon[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"content\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"secondary\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-icon-size",
		"message": "`size` on nldd-icon takes: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96, full, inherit.",
		"context": "nldd-icon[size]:not([size=\"16\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"64\"], [size=\"80\"], [size=\"96\"], [size=\"full\"], [size=\"inherit\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-icon-button-appearance",
		"message": "`appearance` on nldd-icon-button takes: accent-filled, accent-transparent, content-filled, content-tinted, critical-tinted, critical-transparent, destructive, neutral-base, neutral-tinted, neutral-transparent, primary, secondary.",
		"context": "nldd-icon-button[appearance]:not([appearance=\"accent-filled\"], [appearance=\"accent-transparent\"], [appearance=\"content-filled\"], [appearance=\"content-tinted\"], [appearance=\"critical-tinted\"], [appearance=\"critical-transparent\"], [appearance=\"destructive\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"neutral-transparent\"], [appearance=\"primary\"], [appearance=\"secondary\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-icon-button-size",
		"message": "`size` on nldd-icon-button takes: lg, md, sm, xs.",
		"context": "nldd-icon-button[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-icon-button-popup-type",
		"message": "`popup-type` on nldd-icon-button takes: dialog, grid, listbox, menu, tree.",
		"context": "nldd-icon-button[popup-type]:not([popup-type=\"dialog\"], [popup-type=\"grid\"], [popup-type=\"listbox\"], [popup-type=\"menu\"], [popup-type=\"tree\"])"
	},
	{
		"id": "invalid-value-icon-button-tooltip-placement",
		"message": "`tooltip-placement` on nldd-icon-button takes: bottom, left, right, top.",
		"context": "nldd-icon-button[tooltip-placement]:not([tooltip-placement=\"bottom\"], [tooltip-placement=\"left\"], [tooltip-placement=\"right\"], [tooltip-placement=\"top\"])"
	},
	{
		"id": "invalid-value-icon-button-tooltip-timing",
		"message": "`tooltip-timing` on nldd-icon-button takes: delay, instant, never.",
		"context": "nldd-icon-button[tooltip-timing]:not([tooltip-timing=\"delay\"], [tooltip-timing=\"instant\"], [tooltip-timing=\"never\"])"
	},
	{
		"id": "invalid-value-icon-button-type",
		"message": "`type` on nldd-icon-button takes: button, reset, submit.",
		"context": "nldd-icon-button[type]:not([type=\"button\"], [type=\"reset\"], [type=\"submit\"])"
	},
	{
		"id": "invalid-value-icon-cell-color",
		"message": "`color` on nldd-icon-cell takes: accent, content, critical, secondary, success, warning.",
		"context": "nldd-icon-cell[color]:not([color=\"accent\"], [color=\"content\"], [color=\"critical\"], [color=\"secondary\"], [color=\"success\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-icon-cell-size",
		"message": "`size` on nldd-icon-cell takes: 16, 20, 24, 32.",
		"context": "nldd-icon-cell[size]:not([size=\"16\"], [size=\"20\"], [size=\"24\"], [size=\"32\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-icon-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-icon-cell takes: bottom, center, top.",
		"context": "nldd-icon-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-image-shape",
		"message": "`shape` on nldd-image takes: circle, rectangle.",
		"context": "nldd-image[shape]:not([shape=\"circle\"], [shape=\"rectangle\"])"
	},
	{
		"id": "invalid-value-image-object-fit",
		"message": "`object-fit` on nldd-image takes: contain, cover, fill, none, scale-down.",
		"context": "nldd-image[object-fit]:not([object-fit=\"contain\"], [object-fit=\"cover\"], [object-fit=\"fill\"], [object-fit=\"none\"], [object-fit=\"scale-down\"])"
	},
	{
		"id": "invalid-value-image-object-position",
		"message": "`object-position` on nldd-image takes: bottom, center, left, right, top.",
		"context": "nldd-image[object-position]:not([object-position=\"bottom\"], [object-position=\"center\"], [object-position=\"left\"], [object-position=\"right\"], [object-position=\"top\"])"
	},
	{
		"id": "invalid-value-image-decoding",
		"message": "`decoding` on nldd-image takes: async, auto, sync.",
		"context": "nldd-image[decoding]:not([decoding=\"async\"], [decoding=\"auto\"], [decoding=\"sync\"])"
	},
	{
		"id": "invalid-value-image-fetchpriority",
		"message": "`fetchpriority` on nldd-image takes: auto, high, low.",
		"context": "nldd-image[fetchpriority]:not([fetchpriority=\"auto\"], [fetchpriority=\"high\"], [fetchpriority=\"low\"])"
	},
	{
		"id": "invalid-value-image-loading",
		"message": "`loading` on nldd-image takes: eager, lazy.",
		"context": "nldd-image[loading]:not([loading=\"eager\"], [loading=\"lazy\"])"
	},
	{
		"id": "invalid-value-inline-dialog-variant",
		"message": "`variant` on nldd-inline-dialog takes: alert, loading, success.",
		"context": "nldd-inline-dialog[variant]:not([variant=\"\"], [variant=\"alert\"], [variant=\"loading\"], [variant=\"success\"])"
	},
	{
		"id": "invalid-value-inline-dialog-icon-color",
		"message": "`icon-color` on nldd-inline-dialog takes: accent, critical, secondary, success, warning.",
		"context": "nldd-inline-dialog[icon-color]:not([icon-color=\"\"], [icon-color=\"accent\"], [icon-color=\"critical\"], [icon-color=\"secondary\"], [icon-color=\"success\"], [icon-color=\"warning\"])"
	},
	{
		"id": "invalid-value-inline-dialog-size",
		"message": "`size` on nldd-inline-dialog takes: lg, md.",
		"context": "nldd-inline-dialog[size]:not([size=\"lg\"], [size=\"md\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-inline-dialog-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-inline-dialog takes: center, left.",
		"context": "nldd-inline-dialog[horizontal-alignment]:not([horizontal-alignment=\"\"], [horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"])"
	},
	{
		"id": "invalid-value-just-in-time-education-placement",
		"message": "`placement` on nldd-just-in-time-education takes: auto, bottom, left, right, top.",
		"context": "nldd-just-in-time-education[placement]:not([placement=\"auto\"], [placement=\"bottom\"], [placement=\"left\"], [placement=\"right\"], [placement=\"top\"])"
	},
	{
		"id": "invalid-value-keyboard-shortcut-appearance",
		"message": "`appearance` on nldd-keyboard-shortcut takes: keycap, text.",
		"context": "nldd-keyboard-shortcut[appearance]:not([appearance=\"keycap\"], [appearance=\"text\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-keyboard-shortcut-color",
		"message": "`color` on nldd-keyboard-shortcut takes: content, neutral.",
		"context": "nldd-keyboard-shortcut[color]:not([color=\"content\"], [color=\"neutral\"])"
	},
	{
		"id": "invalid-value-keyboard-shortcut-size",
		"message": "`size` on nldd-keyboard-shortcut takes: inherit, md, sm.",
		"context": "nldd-keyboard-shortcut[size]:not([size=\"inherit\"], [size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-keyboard-shortcut-debug-os",
		"message": "`debug-os` on nldd-keyboard-shortcut takes: mac, windows, linux, other.",
		"context": "nldd-keyboard-shortcut[debug-os]:not([debug-os=\"mac\"], [debug-os=\"windows\"], [debug-os=\"linux\"], [debug-os=\"other\"])"
	},
	{
		"id": "invalid-value-link-size",
		"message": "`size` on nldd-link takes: inherit, lg, md, sm, xs.",
		"context": "nldd-link[size]:not([size=\"inherit\"], [size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-link-group-size",
		"message": "`size` on nldd-link-group takes: lg, md, sm, xs.",
		"context": "nldd-link-group[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-link-group-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-link-group takes: center, left.",
		"context": "nldd-link-group[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"])"
	},
	{
		"id": "invalid-value-link-group-orientation",
		"message": "`orientation` on nldd-link-group takes: horizontal, vertical.",
		"context": "nldd-link-group[orientation]:not([orientation=\"horizontal\"], [orientation=\"vertical\"])"
	},
	{
		"id": "invalid-value-list-appearance",
		"message": "`appearance` on nldd-list takes: box-base, box-tinted, simple.",
		"context": "nldd-list[appearance]:not([appearance=\"box-base\"], [appearance=\"box-tinted\"], [appearance=\"simple\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-list-dividers",
		"message": "`dividers` on nldd-list takes: always, never, on-touch.",
		"context": "nldd-list[dividers]:not([dividers=\"always\"], [dividers=\"never\"], [dividers=\"on-touch\"])"
	},
	{
		"id": "invalid-value-list-type",
		"message": "`type` on nldd-list takes: form, list, listbox, navigation, radiogroup, tree.",
		"context": "nldd-list[type]:not([type=\"form\"], [type=\"list\"], [type=\"listbox\"], [type=\"navigation\"], [type=\"radiogroup\"], [type=\"tree\"])"
	},
	{
		"id": "invalid-value-list-item-size",
		"message": "`size` on nldd-list-item takes: md, sm.",
		"context": "nldd-list-item[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-list-item-current-type",
		"message": "`current-type` on nldd-list-item takes: date, location, page, step, time, true.",
		"context": "nldd-list-item[current-type]:not([current-type=\"date\"], [current-type=\"location\"], [current-type=\"page\"], [current-type=\"step\"], [current-type=\"time\"], [current-type=\"true\"])"
	},
	{
		"id": "invalid-value-list-item-segment-width",
		"message": "`width` on nldd-list-item-segment takes: fit-content, full.",
		"context": "nldd-list-item-segment[width]:not([width=\"fit-content\"], [width=\"full\"])"
	},
	{
		"id": "invalid-value-list-item-segment-popup-type",
		"message": "`popup-type` on nldd-list-item-segment takes: dialog, grid, listbox, menu, tree.",
		"context": "nldd-list-item-segment[popup-type]:not([popup-type=\"dialog\"], [popup-type=\"grid\"], [popup-type=\"listbox\"], [popup-type=\"menu\"], [popup-type=\"tree\"])"
	},
	{
		"id": "invalid-value-list-item-segment-current-type",
		"message": "`current-type` on nldd-list-item-segment takes: date, location, page, step, time, true.",
		"context": "nldd-list-item-segment[current-type]:not([current-type=\"date\"], [current-type=\"location\"], [current-type=\"page\"], [current-type=\"step\"], [current-type=\"time\"], [current-type=\"true\"])"
	},
	{
		"id": "invalid-value-menu-variant",
		"message": "`variant` on nldd-menu takes: listbox, menu, navigation, popover.",
		"context": "nldd-menu[variant]:not([variant=\"listbox\"], [variant=\"menu\"], [variant=\"navigation\"], [variant=\"popover\"])"
	},
	{
		"id": "invalid-value-menu-placement",
		"message": "`placement` on nldd-menu takes: bottom, bottom-end, bottom-start, left, left-end, left-start, right, right-end, right-start, top, top-end, top-start.",
		"context": "nldd-menu[placement]:not([placement=\"bottom\"], [placement=\"bottom-end\"], [placement=\"bottom-start\"], [placement=\"left\"], [placement=\"left-end\"], [placement=\"left-start\"], [placement=\"right\"], [placement=\"right-end\"], [placement=\"right-start\"], [placement=\"top\"], [placement=\"top-end\"], [placement=\"top-start\"])"
	},
	{
		"id": "invalid-value-menu-bar-item-current-type",
		"message": "`current-type` on nldd-menu-bar-item takes: date, location, page, step, time, true.",
		"context": "nldd-menu-bar-item[current-type]:not([current-type=\"date\"], [current-type=\"location\"], [current-type=\"page\"], [current-type=\"step\"], [current-type=\"time\"], [current-type=\"true\"])"
	},
	{
		"id": "invalid-value-menu-item-query-mark-mode",
		"message": "`query-mark-mode` on nldd-menu-item takes: match, predictive.",
		"context": "nldd-menu-item[query-mark-mode]:not([query-mark-mode=\"match\"], [query-mark-mode=\"predictive\"])"
	},
	{
		"id": "invalid-value-menu-item-type",
		"message": "`type` on nldd-menu-item takes: button, checkbox, radio, submit.",
		"context": "nldd-menu-item[type]:not([type=\"button\"], [type=\"checkbox\"], [type=\"radio\"], [type=\"submit\"])"
	},
	{
		"id": "invalid-value-message-variant",
		"message": "`variant` on nldd-message takes: bubble, plain.",
		"context": "nldd-message[variant]:not([variant=\"bubble\"], [variant=\"plain\"])"
	},
	{
		"id": "invalid-value-message-send-key",
		"message": "`send-key` on nldd-message takes: enter, mod-enter.",
		"context": "nldd-message[send-key]:not([send-key=\"enter\"], [send-key=\"mod-enter\"])"
	},
	{
		"id": "invalid-value-message-rating",
		"message": "`rating` on nldd-message takes: bad, good.",
		"context": "nldd-message[rating]:not([rating=\"\"], [rating=\"bad\"], [rating=\"good\"])"
	},
	{
		"id": "invalid-value-message-composer-send-key",
		"message": "`send-key` on nldd-message-composer takes: enter, mod-enter.",
		"context": "nldd-message-composer[send-key]:not([send-key=\"enter\"], [send-key=\"mod-enter\"])"
	},
	{
		"id": "invalid-value-message-list-variant",
		"message": "`variant` on nldd-message-list takes: bubble, plain.",
		"context": "nldd-message-list[variant]:not([variant=\"bubble\"], [variant=\"plain\"])"
	},
	{
		"id": "invalid-value-message-list-marker-variant",
		"message": "`variant` on nldd-message-list-marker takes: moment, new, system.",
		"context": "nldd-message-list-marker[variant]:not([variant=\"moment\"], [variant=\"new\"], [variant=\"system\"])"
	},
	{
		"id": "invalid-value-message-quote-background",
		"message": "`background` on nldd-message-quote takes: base, tinted.",
		"context": "nldd-message-quote[background]:not([background=\"base\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-messenger-appearance",
		"message": "`appearance` on nldd-messenger takes: box-base, box-tinted, simple.",
		"context": "nldd-messenger[appearance]:not([appearance=\"box-base\"], [appearance=\"box-tinted\"], [appearance=\"simple\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-modal-dialog-variant",
		"message": "`variant` on nldd-modal-dialog takes: alert, loading, success.",
		"context": "nldd-modal-dialog[variant]:not([variant=\"\"], [variant=\"alert\"], [variant=\"loading\"], [variant=\"success\"])"
	},
	{
		"id": "invalid-value-modal-dialog-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-modal-dialog takes: center, left.",
		"context": "nldd-modal-dialog[horizontal-alignment]:not([horizontal-alignment=\"\"], [horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"])"
	},
	{
		"id": "invalid-value-multi-line-text-field-size",
		"message": "`size` on nldd-multi-line-text-field takes: md, sm.",
		"context": "nldd-multi-line-text-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-multi-line-text-field-resize",
		"message": "`resize` on nldd-multi-line-text-field takes: auto, none, vertical.",
		"context": "nldd-multi-line-text-field[resize]:not([resize=\"auto\"], [resize=\"none\"], [resize=\"vertical\"])"
	},
	{
		"id": "invalid-value-multi-line-text-field-keyboard",
		"message": "`keyboard` on nldd-multi-line-text-field takes: decimal, email, none, numeric, search, tel, text, url.",
		"context": "nldd-multi-line-text-field[keyboard]:not([keyboard=\"decimal\"], [keyboard=\"email\"], [keyboard=\"none\"], [keyboard=\"numeric\"], [keyboard=\"search\"], [keyboard=\"tel\"], [keyboard=\"text\"], [keyboard=\"url\"])"
	},
	{
		"id": "invalid-value-multi-line-text-field-enter-key",
		"message": "`enter-key` on nldd-multi-line-text-field takes: done, enter, go, next, previous, search, send.",
		"context": "nldd-multi-line-text-field[enter-key]:not([enter-key=\"done\"], [enter-key=\"enter\"], [enter-key=\"go\"], [enter-key=\"next\"], [enter-key=\"previous\"], [enter-key=\"search\"], [enter-key=\"send\"])"
	},
	{
		"id": "invalid-value-notification-variant",
		"message": "`variant` on nldd-notification takes: accent, critical, neutral, success, warning.",
		"context": "nldd-notification[variant]:not([variant=\"accent\"], [variant=\"critical\"], [variant=\"neutral\"], [variant=\"success\"], [variant=\"warning\"])"
	},
	{
		"id": "invalid-value-number-field-spin-buttons",
		"message": "`spin-buttons` on nldd-number-field takes: end, none, split.",
		"context": "nldd-number-field[spin-buttons]:not([spin-buttons=\"end\"], [spin-buttons=\"none\"], [spin-buttons=\"split\"])"
	},
	{
		"id": "invalid-value-number-field-size",
		"message": "`size` on nldd-number-field takes: md, sm.",
		"context": "nldd-number-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-one-half-one-half-section-vertical-alignment",
		"message": "`vertical-alignment` on nldd-one-half-one-half-section takes: bottom, center, top.",
		"context": "nldd-one-half-one-half-section[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-background",
		"message": "`background` on nldd-one-half-one-half-section takes: base, inherit, tinted.",
		"context": "nldd-one-half-one-half-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-padding-block",
		"message": "`padding-block` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-padding-top",
		"message": "`padding-top` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-padding-bottom",
		"message": "`padding-bottom` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-md-padding-block",
		"message": "`md-padding-block` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-md-padding-top",
		"message": "`md-padding-top` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-half-one-half-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-one-half-one-half-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-half-one-half-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-vertical-alignment",
		"message": "`vertical-alignment` on nldd-one-third-two-thirds-section takes: bottom, center, top.",
		"context": "nldd-one-third-two-thirds-section[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-background",
		"message": "`background` on nldd-one-third-two-thirds-section takes: base, inherit, tinted.",
		"context": "nldd-one-third-two-thirds-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-padding-block",
		"message": "`padding-block` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-padding-top",
		"message": "`padding-top` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-padding-bottom",
		"message": "`padding-bottom` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-md-padding-block",
		"message": "`md-padding-block` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-md-padding-top",
		"message": "`md-padding-top` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-one-third-two-thirds-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-one-third-two-thirds-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-one-third-two-thirds-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-one-time-code-field-size",
		"message": "`size` on nldd-one-time-code-field takes: lg, md, sm.",
		"context": "nldd-one-time-code-field[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-one-time-code-field-type",
		"message": "`type` on nldd-one-time-code-field takes: alphanumeric, numeric.",
		"context": "nldd-one-time-code-field[type]:not([type=\"alphanumeric\"], [type=\"numeric\"])"
	},
	{
		"id": "invalid-value-page-background",
		"message": "`background` on nldd-page takes: base, inherit, tinted.",
		"context": "nldd-page[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-page-landmarks",
		"message": "`landmarks` on nldd-page takes: auto, page, region.",
		"context": "nldd-page[landmarks]:not([landmarks=\"auto\"], [landmarks=\"page\"], [landmarks=\"region\"])"
	},
	{
		"id": "invalid-value-password-field-size",
		"message": "`size` on nldd-password-field takes: md, sm.",
		"context": "nldd-password-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-popover-placement",
		"message": "`placement` on nldd-popover takes: bottom, bottom-end, bottom-start, left, left-end, left-start, right, right-end, right-start, top, top-end, top-start.",
		"context": "nldd-popover[placement]:not([placement=\"bottom\"], [placement=\"bottom-end\"], [placement=\"bottom-start\"], [placement=\"left\"], [placement=\"left-end\"], [placement=\"left-start\"], [placement=\"right\"], [placement=\"right-end\"], [placement=\"right-start\"], [placement=\"top\"], [placement=\"top-end\"], [placement=\"top-start\"])"
	},
	{
		"id": "invalid-value-progress-bar-variant",
		"message": "`variant` on nldd-progress-bar takes: distribution, progress.",
		"context": "nldd-progress-bar[variant]:not([variant=\"distribution\"], [variant=\"progress\"])"
	},
	{
		"id": "invalid-value-progress-bar-color",
		"message": "`color` on nldd-progress-bar takes: accent, bruin, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, neutral, oranje, paars, robijnrood, rood, roze, success, violet, warning.",
		"context": "nldd-progress-bar[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"neutral\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-progress-bar-thickness",
		"message": "`thickness` on nldd-progress-bar takes: lg, md, sm.",
		"context": "nldd-progress-bar[thickness]:not([thickness=\"lg\"], [thickness=\"md\"], [thickness=\"sm\"])"
	},
	{
		"id": "invalid-value-progress-bar-value-format",
		"message": "`value-format` on nldd-progress-bar takes: absolute, fraction, percentage.",
		"context": "nldd-progress-bar[value-format]:not([value-format=\"absolute\"], [value-format=\"fraction\"], [value-format=\"percentage\"])"
	},
	{
		"id": "invalid-value-progress-bar-value-display",
		"message": "`value-display` on nldd-progress-bar takes: inline, none, tooltip.",
		"context": "nldd-progress-bar[value-display]:not([value-display=\"inline\"], [value-display=\"none\"], [value-display=\"tooltip\"])"
	},
	{
		"id": "invalid-value-progress-bar-segment-indicator-color",
		"message": "`color` on nldd-progress-bar-segment-indicator takes: accent, bruin, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, neutral, oranje, paars, robijnrood, rood, roze, success, violet, warning.",
		"context": "nldd-progress-bar-segment-indicator[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"neutral\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-progress-circle-variant",
		"message": "`variant` on nldd-progress-circle takes: distribution, progress.",
		"context": "nldd-progress-circle[variant]:not([variant=\"distribution\"], [variant=\"progress\"])"
	},
	{
		"id": "invalid-value-progress-circle-color",
		"message": "`color` on nldd-progress-circle takes: accent, bruin, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, neutral, oranje, paars, robijnrood, rood, roze, success, violet, warning.",
		"context": "nldd-progress-circle[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"neutral\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-progress-circle-size",
		"message": "`size` on nldd-progress-circle takes: 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96.",
		"context": "nldd-progress-circle[size]:not([size=\"16\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"64\"], [size=\"80\"], [size=\"96\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-progress-circle-thickness",
		"message": "`thickness` on nldd-progress-circle takes: md, sm.",
		"context": "nldd-progress-circle[thickness]:not([thickness=\"md\"], [thickness=\"sm\"])"
	},
	{
		"id": "invalid-value-progress-circle-value-format",
		"message": "`value-format` on nldd-progress-circle takes: absolute, fraction, percentage.",
		"context": "nldd-progress-circle[value-format]:not([value-format=\"absolute\"], [value-format=\"fraction\"], [value-format=\"percentage\"])"
	},
	{
		"id": "invalid-value-progress-circle-value-display",
		"message": "`value-display` on nldd-progress-circle takes: inline, none, tooltip.",
		"context": "nldd-progress-circle[value-display]:not([value-display=\"inline\"], [value-display=\"none\"], [value-display=\"tooltip\"])"
	},
	{
		"id": "invalid-value-progress-circle-segment-indicator-color",
		"message": "`color` on nldd-progress-circle-segment-indicator takes: accent, bruin, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, neutral, oranje, paars, robijnrood, rood, roze, success, violet, warning.",
		"context": "nldd-progress-circle-segment-indicator[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"neutral\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-radio-button-color",
		"message": "`color` on nldd-radio-button takes: content.",
		"context": "nldd-radio-button[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-radio-button-field-color",
		"message": "`color` on nldd-radio-button-field takes: content.",
		"context": "nldd-radio-button-field[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-reorder-handle-cell-size",
		"message": "`size` on nldd-reorder-handle-cell takes: md, sm.",
		"context": "nldd-reorder-handle-cell[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-rich-text-width",
		"message": "`width` on nldd-rich-text takes: fit-content, full.",
		"context": "nldd-rich-text[width]:not([width=\"fit-content\"], [width=\"full\"])"
	},
	{
		"id": "invalid-value-rich-text-spacing",
		"message": "`spacing` on nldd-rich-text takes: flat, loose, snug, tight.",
		"context": "nldd-rich-text[spacing]:not([spacing=\"flat\"], [spacing=\"loose\"], [spacing=\"snug\"], [spacing=\"tight\"])"
	},
	{
		"id": "invalid-value-rich-text-editor-resize",
		"message": "`resize` on nldd-rich-text-editor takes: auto, none, vertical.",
		"context": "nldd-rich-text-editor[resize]:not([resize=\"auto\"], [resize=\"none\"], [resize=\"vertical\"])"
	},
	{
		"id": "invalid-value-rich-text-editor-syntax",
		"message": "`syntax` on nldd-rich-text-editor takes: hidden, visible.",
		"context": "nldd-rich-text-editor[syntax]:not([syntax=\"hidden\"], [syntax=\"visible\"])"
	},
	{
		"id": "invalid-value-search-placement",
		"message": "`placement` on nldd-search takes: floating, top.",
		"context": "nldd-search[placement]:not([placement=\"floating\"], [placement=\"top\"])"
	},
	{
		"id": "invalid-value-search-field-size",
		"message": "`size` on nldd-search-field takes: md, sm.",
		"context": "nldd-search-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-search-field-search-button",
		"message": "`search-button` on nldd-search-field takes: primary, secondary.",
		"context": "nldd-search-field[search-button]:not([search-button=\"\"], [search-button=\"primary\"], [search-button=\"secondary\"])"
	},
	{
		"id": "invalid-value-segmented-control-variant",
		"message": "`variant` on nldd-segmented-control takes: icon, icon-and-text, text.",
		"context": "nldd-segmented-control[variant]:not([variant=\"icon\"], [variant=\"icon-and-text\"], [variant=\"text\"])"
	},
	{
		"id": "invalid-value-segmented-control-appearance",
		"message": "`appearance` on nldd-segmented-control takes: neutral-base, neutral-tinted.",
		"context": "nldd-segmented-control[appearance]:not([appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-segmented-control-size",
		"message": "`size` on nldd-segmented-control takes: lg, md, sm.",
		"context": "nldd-segmented-control[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-segmented-control-type",
		"message": "`type` on nldd-segmented-control takes: checkbox, radio.",
		"context": "nldd-segmented-control[type]:not([type=\"checkbox\"], [type=\"radio\"])"
	},
	{
		"id": "invalid-value-sheet-placement",
		"message": "`placement` on nldd-sheet takes: bottom, left, right.",
		"context": "nldd-sheet[placement]:not([placement=\"bottom\"], [placement=\"left\"], [placement=\"right\"])"
	},
	{
		"id": "invalid-value-shell-background",
		"message": "`background` on nldd-shell takes: base, tinted.",
		"context": "nldd-shell[background]:not([background=\"base\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-side-by-side-split-view-background",
		"message": "`background` on nldd-side-by-side-split-view takes: base, inherit, tinted.",
		"context": "nldd-side-by-side-split-view[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-sidebar-section-background",
		"message": "`background` on nldd-sidebar-section takes: base, inherit, tinted.",
		"context": "nldd-sidebar-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-sidebar-section-padding-block",
		"message": "`padding-block` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-padding-top",
		"message": "`padding-top` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-padding-bottom",
		"message": "`padding-bottom` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-md-padding-block",
		"message": "`md-padding-block` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-md-padding-top",
		"message": "`md-padding-top` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-sidebar-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-sidebar-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-sidebar-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-simple-section takes: center, left, right.",
		"context": "nldd-simple-section[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-simple-section-vertical-alignment",
		"message": "`vertical-alignment` on nldd-simple-section takes: bottom, center, top.",
		"context": "nldd-simple-section[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-simple-section-background",
		"message": "`background` on nldd-simple-section takes: base, inherit, tinted.",
		"context": "nldd-simple-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-simple-section-padding-block",
		"message": "`padding-block` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-padding-top",
		"message": "`padding-top` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-padding-bottom",
		"message": "`padding-bottom` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-md-padding-block",
		"message": "`md-padding-block` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-md-padding-top",
		"message": "`md-padding-top` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-simple-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-simple-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-simple-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-slider-size",
		"message": "`size` on nldd-slider takes: md, sm, xs.",
		"context": "nldd-slider[size]:not([size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-slider-tooltip-timing",
		"message": "`tooltip-timing` on nldd-slider takes: instant, never.",
		"context": "nldd-slider[tooltip-timing]:not([tooltip-timing=\"instant\"], [tooltip-timing=\"never\"])"
	},
	{
		"id": "invalid-value-spacer-size",
		"message": "`size` on nldd-spacer takes: 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96, flexible.",
		"context": "nldd-spacer[size]:not([size=\"10\"], [size=\"12\"], [size=\"16\"], [size=\"2\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"4\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"6\"], [size=\"64\"], [size=\"8\"], [size=\"80\"], [size=\"96\"], [size=\"flexible\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-spacer-sm-size",
		"message": "`sm-size` on nldd-spacer takes: 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96, flexible.",
		"context": "nldd-spacer[sm-size]:not([sm-size=\"10\"], [sm-size=\"12\"], [sm-size=\"16\"], [sm-size=\"2\"], [sm-size=\"20\"], [sm-size=\"24\"], [sm-size=\"28\"], [sm-size=\"32\"], [sm-size=\"4\"], [sm-size=\"40\"], [sm-size=\"44\"], [sm-size=\"48\"], [sm-size=\"56\"], [sm-size=\"6\"], [sm-size=\"64\"], [sm-size=\"8\"], [sm-size=\"80\"], [sm-size=\"96\"], [sm-size=\"flexible\"])"
	},
	{
		"id": "invalid-value-spacer-md-size",
		"message": "`md-size` on nldd-spacer takes: 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96, flexible.",
		"context": "nldd-spacer[md-size]:not([md-size=\"10\"], [md-size=\"12\"], [md-size=\"16\"], [md-size=\"2\"], [md-size=\"20\"], [md-size=\"24\"], [md-size=\"28\"], [md-size=\"32\"], [md-size=\"4\"], [md-size=\"40\"], [md-size=\"44\"], [md-size=\"48\"], [md-size=\"56\"], [md-size=\"6\"], [md-size=\"64\"], [md-size=\"8\"], [md-size=\"80\"], [md-size=\"96\"], [md-size=\"flexible\"])"
	},
	{
		"id": "invalid-value-spacer-lg-size",
		"message": "`lg-size` on nldd-spacer takes: 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96, flexible.",
		"context": "nldd-spacer[lg-size]:not([lg-size=\"10\"], [lg-size=\"12\"], [lg-size=\"16\"], [lg-size=\"2\"], [lg-size=\"20\"], [lg-size=\"24\"], [lg-size=\"28\"], [lg-size=\"32\"], [lg-size=\"4\"], [lg-size=\"40\"], [lg-size=\"44\"], [lg-size=\"48\"], [lg-size=\"56\"], [lg-size=\"6\"], [lg-size=\"64\"], [lg-size=\"8\"], [lg-size=\"80\"], [lg-size=\"96\"], [lg-size=\"flexible\"])"
	},
	{
		"id": "invalid-value-spacer-direction",
		"message": "`direction` on nldd-spacer takes: both, horizontal, vertical.",
		"context": "nldd-spacer[direction]:not([direction=\"both\"], [direction=\"horizontal\"], [direction=\"vertical\"])"
	},
	{
		"id": "invalid-value-spacer-cell-size",
		"message": "`size` on nldd-spacer-cell takes: 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96, flexible.",
		"context": "nldd-spacer-cell[size]:not([size=\"10\"], [size=\"12\"], [size=\"16\"], [size=\"2\"], [size=\"20\"], [size=\"24\"], [size=\"28\"], [size=\"32\"], [size=\"4\"], [size=\"40\"], [size=\"44\"], [size=\"48\"], [size=\"56\"], [size=\"6\"], [size=\"64\"], [size=\"8\"], [size=\"80\"], [size=\"96\"], [size=\"flexible\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-split-button-appearance",
		"message": "`appearance` on nldd-split-button takes: accent-filled, content-filled, content-tinted, neutral-base, neutral-tinted, primary, secondary.",
		"context": "nldd-split-button[appearance]:not([appearance=\"accent-filled\"], [appearance=\"content-filled\"], [appearance=\"content-tinted\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"primary\"], [appearance=\"secondary\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-split-button-size",
		"message": "`size` on nldd-split-button takes: lg, md, sm, xs.",
		"context": "nldd-split-button[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-split-button-type",
		"message": "`type` on nldd-split-button takes: button, reset, submit.",
		"context": "nldd-split-button[type]:not([type=\"button\"], [type=\"reset\"], [type=\"submit\"])"
	},
	{
		"id": "invalid-value-split-view-divider-orientation",
		"message": "`orientation` on nldd-split-view-divider takes: horizontal, vertical.",
		"context": "nldd-split-view-divider[orientation]:not([orientation=\"horizontal\"], [orientation=\"vertical\"])"
	},
	{
		"id": "invalid-value-stacked-split-view-background",
		"message": "`background` on nldd-stacked-split-view takes: base, inherit, tinted.",
		"context": "nldd-stacked-split-view[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-status-bar-variant",
		"message": "`variant` on nldd-status-bar takes: accent, critical, neutral, success, warning.",
		"context": "nldd-status-bar[variant]:not([variant=\"accent\"], [variant=\"critical\"], [variant=\"neutral\"], [variant=\"success\"], [variant=\"warning\"])"
	},
	{
		"id": "invalid-value-step-bar-item-status",
		"message": "`status` on nldd-step-bar-item takes: current, future, past.",
		"context": "nldd-step-bar-item[status]:not([status=\"current\"], [status=\"future\"], [status=\"past\"])"
	},
	{
		"id": "invalid-value-step-cell-level",
		"message": "`level` on nldd-step-cell takes: major, minor, none.",
		"context": "nldd-step-cell[level]:not([level=\"major\"], [level=\"minor\"], [level=\"none\"])"
	},
	{
		"id": "invalid-value-step-cell-status",
		"message": "`status` on nldd-step-cell takes: current, future, past.",
		"context": "nldd-step-cell[status]:not([status=\"current\"], [status=\"future\"], [status=\"past\"])"
	},
	{
		"id": "invalid-value-step-cell-size",
		"message": "`size` on nldd-step-cell takes: md, sm.",
		"context": "nldd-step-cell[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-step-cell-line",
		"message": "`line` on nldd-step-cell takes: auto, both, bottom, none, top.",
		"context": "nldd-step-cell[line]:not([line=\"auto\"], [line=\"both\"], [line=\"bottom\"], [line=\"none\"], [line=\"top\"])"
	},
	{
		"id": "invalid-value-step-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-step-cell takes: bottom, center, top.",
		"context": "nldd-step-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-step-cell-direction",
		"message": "`direction` on nldd-step-cell takes: down, up.",
		"context": "nldd-step-cell[direction]:not([direction=\"down\"], [direction=\"up\"])"
	},
	{
		"id": "invalid-value-step-cell-position",
		"message": "`position` on nldd-step-cell takes: between, first, last, only.",
		"context": "nldd-step-cell[position]:not([position=\"between\"], [position=\"first\"], [position=\"last\"], [position=\"only\"])"
	},
	{
		"id": "invalid-value-stepper-size",
		"message": "`size` on nldd-stepper takes: md, sm, xs.",
		"context": "nldd-stepper[size]:not([size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-swatch-picker-size",
		"message": "`size` on nldd-swatch-picker takes: md, sm, xs.",
		"context": "nldd-swatch-picker[size]:not([size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-swatch-picker-item-color",
		"message": "`color` on nldd-swatch-picker-item takes: bruin, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, oranje, paars, robijnrood, rood, roze, violet.",
		"context": "nldd-swatch-picker-item[color]:not([color=\"\"], [color=\"bruin\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"violet\"])"
	},
	{
		"id": "invalid-value-switch-color",
		"message": "`color` on nldd-switch takes: content.",
		"context": "nldd-switch[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-switch-size",
		"message": "`size` on nldd-switch takes: sm, xs.",
		"context": "nldd-switch[size]:not([size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-switch-field-color",
		"message": "`color` on nldd-switch-field takes: content.",
		"context": "nldd-switch-field[color]:not([color=\"\"], [color=\"content\"])"
	},
	{
		"id": "invalid-value-tab-bar-variant",
		"message": "`variant` on nldd-tab-bar takes: icon, icon-and-text, text.",
		"context": "nldd-tab-bar[variant]:not([variant=\"\"], [variant=\"icon\"], [variant=\"icon-and-text\"], [variant=\"text\"])"
	},
	{
		"id": "invalid-value-tab-bar-size",
		"message": "`size` on nldd-tab-bar takes: lg, md.",
		"context": "nldd-tab-bar[size]:not([size=\"lg\"], [size=\"md\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-tab-bar-item-size",
		"message": "`size` on nldd-tab-bar-item takes: lg, md.",
		"context": "nldd-tab-bar-item[size]:not([size=\"lg\"], [size=\"md\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-tab-bar-item-variant",
		"message": "`variant` on nldd-tab-bar-item takes: icon-and-text, text, icon.",
		"context": "nldd-tab-bar-item[variant]:not([variant=\"icon-and-text\"], [variant=\"text\"], [variant=\"icon\"])"
	},
	{
		"id": "invalid-value-table-background",
		"message": "`background` on nldd-table takes: base, tinted.",
		"context": "nldd-table[background]:not([background=\"base\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-tag-variant",
		"message": "`variant` on nldd-tag takes: icon, icon-and-text, text.",
		"context": "nldd-tag[variant]:not([variant=\"\"], [variant=\"icon\"], [variant=\"icon-and-text\"], [variant=\"text\"])"
	},
	{
		"id": "invalid-value-tag-color",
		"message": "`color` on nldd-tag takes: accent, bruin, critical, donkerblauw, donkerbruin, donkergeel, donkergroen, geel, groen, hemelblauw, lichtblauw, lintblauw, mintgroen, mosgroen, neutral, oranje, paars, robijnrood, rood, roze, success, violet, warning.",
		"context": "nldd-tag[color]:not([color=\"accent\"], [color=\"bruin\"], [color=\"critical\"], [color=\"donkerblauw\"], [color=\"donkerbruin\"], [color=\"donkergeel\"], [color=\"donkergroen\"], [color=\"geel\"], [color=\"groen\"], [color=\"hemelblauw\"], [color=\"lichtblauw\"], [color=\"lintblauw\"], [color=\"mintgroen\"], [color=\"mosgroen\"], [color=\"neutral\"], [color=\"oranje\"], [color=\"paars\"], [color=\"robijnrood\"], [color=\"rood\"], [color=\"roze\"], [color=\"success\"], [color=\"violet\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-tag-size",
		"message": "`size` on nldd-tag takes: md, sm.",
		"context": "nldd-tag[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-text-color",
		"message": "`color` on nldd-text takes: accent, content, critical, secondary, success, warning.",
		"context": "nldd-text[color]:not([color=\"accent\"], [color=\"content\"], [color=\"critical\"], [color=\"secondary\"], [color=\"success\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-text-size",
		"message": "`size` on nldd-text takes: display-1, display-2, display-3, display-4, display-5, display-6, lg, md, sm, xs, xxs.",
		"context": "nldd-text[size]:not([size=\"display-1\"], [size=\"display-2\"], [size=\"display-3\"], [size=\"display-4\"], [size=\"display-5\"], [size=\"display-6\"], [size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], [size=\"xxs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-text-weight",
		"message": "`weight` on nldd-text takes: bold, medium, regular.",
		"context": "nldd-text[weight]:not([weight=\"bold\"], [weight=\"medium\"], [weight=\"regular\"])"
	},
	{
		"id": "invalid-value-text-line-height",
		"message": "`line-height` on nldd-text takes: flat, loose, snug, tight.",
		"context": "nldd-text[line-height]:not([line-height=\"flat\"], [line-height=\"loose\"], [line-height=\"snug\"], [line-height=\"tight\"])"
	},
	{
		"id": "invalid-value-text-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-text takes: center, left, right.",
		"context": "nldd-text[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-text-text-align",
		"message": "`text-align` on nldd-text takes: center, left, right.",
		"context": "nldd-text[text-align]:not([text-align=\"center\"], [text-align=\"left\"], [text-align=\"right\"])"
	},
	{
		"id": "invalid-value-text-cell-color",
		"message": "`color` on nldd-text-cell takes: accent, content, critical, secondary, success, warning.",
		"context": "nldd-text-cell[color]:not([color=\"accent\"], [color=\"content\"], [color=\"critical\"], [color=\"secondary\"], [color=\"success\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-text-cell-size",
		"message": "`size` on nldd-text-cell takes: md, sm.",
		"context": "nldd-text-cell[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-text-cell-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-text-cell takes: center, left, right.",
		"context": "nldd-text-cell[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-text-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-text-cell takes: bottom, center, top.",
		"context": "nldd-text-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-text-cell-query-mark-mode",
		"message": "`query-mark-mode` on nldd-text-cell takes: match, predictive.",
		"context": "nldd-text-cell[query-mark-mode]:not([query-mark-mode=\"match\"], [query-mark-mode=\"predictive\"])"
	},
	{
		"id": "invalid-value-text-field-size",
		"message": "`size` on nldd-text-field takes: md, sm.",
		"context": "nldd-text-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-text-field-type",
		"message": "`type` on nldd-text-field takes: email, tel, text, url.",
		"context": "nldd-text-field[type]:not([type=\"email\"], [type=\"tel\"], [type=\"text\"], [type=\"url\"])"
	},
	{
		"id": "invalid-value-text-field-keyboard",
		"message": "`keyboard` on nldd-text-field takes: decimal, email, none, numeric, search, tel, text, url.",
		"context": "nldd-text-field[keyboard]:not([keyboard=\"decimal\"], [keyboard=\"email\"], [keyboard=\"none\"], [keyboard=\"numeric\"], [keyboard=\"search\"], [keyboard=\"tel\"], [keyboard=\"text\"], [keyboard=\"url\"])"
	},
	{
		"id": "invalid-value-text-field-enter-key",
		"message": "`enter-key` on nldd-text-field takes: done, enter, go, next, previous, search, send.",
		"context": "nldd-text-field[enter-key]:not([enter-key=\"done\"], [enter-key=\"enter\"], [enter-key=\"go\"], [enter-key=\"next\"], [enter-key=\"previous\"], [enter-key=\"search\"], [enter-key=\"send\"])"
	},
	{
		"id": "invalid-value-time-field-size",
		"message": "`size` on nldd-time-field takes: md, sm.",
		"context": "nldd-time-field[size]:not([size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-title-size",
		"message": "`size` on nldd-title takes: display-1, display-2, display-3, display-4, display-5, display-6.",
		"context": "nldd-title[size]:not([size=\"display-1\"], [size=\"display-2\"], [size=\"display-3\"], [size=\"display-4\"], [size=\"display-5\"], [size=\"display-6\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-title-cell-color",
		"message": "`color` on nldd-title-cell takes: accent, content, critical, secondary, success, warning.",
		"context": "nldd-title-cell[color]:not([color=\"accent\"], [color=\"content\"], [color=\"critical\"], [color=\"secondary\"], [color=\"success\"], [color=\"warning\"])"
	},
	{
		"id": "invalid-value-title-cell-size",
		"message": "`size` on nldd-title-cell takes: display-1, display-2, display-3, display-4, display-5, display-6.",
		"context": "nldd-title-cell[size]:not([size=\"display-1\"], [size=\"display-2\"], [size=\"display-3\"], [size=\"display-4\"], [size=\"display-5\"], [size=\"display-6\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-title-cell-horizontal-alignment",
		"message": "`horizontal-alignment` on nldd-title-cell takes: center, left, right.",
		"context": "nldd-title-cell[horizontal-alignment]:not([horizontal-alignment=\"center\"], [horizontal-alignment=\"left\"], [horizontal-alignment=\"right\"])"
	},
	{
		"id": "invalid-value-title-cell-vertical-alignment",
		"message": "`vertical-alignment` on nldd-title-cell takes: bottom, center, top.",
		"context": "nldd-title-cell[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-title-cell-query-mark-mode",
		"message": "`query-mark-mode` on nldd-title-cell takes: match, predictive.",
		"context": "nldd-title-cell[query-mark-mode]:not([query-mark-mode=\"match\"], [query-mark-mode=\"predictive\"])"
	},
	{
		"id": "invalid-value-toggle-button-variant",
		"message": "`variant` on nldd-toggle-button takes: icon, icon-and-text, text.",
		"context": "nldd-toggle-button[variant]:not([variant=\"\"], [variant=\"icon\"], [variant=\"icon-and-text\"], [variant=\"text\"])"
	},
	{
		"id": "invalid-value-toggle-button-appearance",
		"message": "`appearance` on nldd-toggle-button takes: accent-transparent, neutral-base, neutral-tinted, neutral-transparent.",
		"context": "nldd-toggle-button[appearance]:not([appearance=\"accent-transparent\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"neutral-transparent\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-toggle-button-size",
		"message": "`size` on nldd-toggle-button takes: lg, md, sm, xs.",
		"context": "nldd-toggle-button[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-toggle-button-type",
		"message": "`type` on nldd-toggle-button takes: button, checkbox, radio.",
		"context": "nldd-toggle-button[type]:not([type=\"button\"], [type=\"checkbox\"], [type=\"radio\"])"
	},
	{
		"id": "invalid-value-toggle-button-group-appearance",
		"message": "`appearance` on nldd-toggle-button-group takes: accent-transparent, neutral-base, neutral-tinted, neutral-transparent.",
		"context": "nldd-toggle-button-group[appearance]:not([appearance=\"accent-transparent\"], [appearance=\"neutral-base\"], [appearance=\"neutral-tinted\"], [appearance=\"neutral-transparent\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-toggle-button-group-size",
		"message": "`size` on nldd-toggle-button-group takes: lg, md, sm, xs.",
		"context": "nldd-toggle-button-group[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], [size=\"xs\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-toggle-button-group-type",
		"message": "`type` on nldd-toggle-button-group takes: button, checkbox, radio.",
		"context": "nldd-toggle-button-group[type]:not([type=\"button\"], [type=\"checkbox\"], [type=\"radio\"])"
	},
	{
		"id": "invalid-value-token-control",
		"message": "`control` on nldd-token takes: dismiss, menu, none.",
		"context": "nldd-token[control]:not([control=\"dismiss\"], [control=\"menu\"], [control=\"none\"])"
	},
	{
		"id": "invalid-value-token-field-token-control",
		"message": "`token-control` on nldd-token-field takes: dismiss, menu.",
		"context": "nldd-token-field[token-control]:not([token-control=\"dismiss\"], [token-control=\"menu\"])"
	},
	{
		"id": "invalid-value-toolbar-size",
		"message": "`size` on nldd-toolbar takes: lg, md, sm.",
		"context": "nldd-toolbar[size]:not([size=\"lg\"], [size=\"md\"], [size=\"sm\"], nldd-toolbar *, nldd-button-bar *, nldd-button-group *, nldd-list-item *, nldd-avatar-group *, nldd-notification *)"
	},
	{
		"id": "invalid-value-toolbar-title-align",
		"message": "`align` on nldd-toolbar-title takes: center, left.",
		"context": "nldd-toolbar-title[align]:not([align=\"center\"], [align=\"left\"])"
	},
	{
		"id": "invalid-value-tooltip-placement",
		"message": "`placement` on nldd-tooltip takes: bottom, left, right, top.",
		"context": "nldd-tooltip[placement]:not([placement=\"bottom\"], [placement=\"left\"], [placement=\"right\"], [placement=\"top\"])"
	},
	{
		"id": "invalid-value-tooltip-timing",
		"message": "`timing` on nldd-tooltip takes: delay, instant, never.",
		"context": "nldd-tooltip[timing]:not([timing=\"delay\"], [timing=\"instant\"], [timing=\"never\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-vertical-alignment",
		"message": "`vertical-alignment` on nldd-two-thirds-one-third-section takes: bottom, center, top.",
		"context": "nldd-two-thirds-one-third-section[vertical-alignment]:not([vertical-alignment=\"bottom\"], [vertical-alignment=\"center\"], [vertical-alignment=\"top\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-background",
		"message": "`background` on nldd-two-thirds-one-third-section takes: base, inherit, tinted.",
		"context": "nldd-two-thirds-one-third-section[background]:not([background=\"base\"], [background=\"inherit\"], [background=\"tinted\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-padding-block",
		"message": "`padding-block` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[padding-block]:not([padding-block=\"0\"], [padding-block=\"10\"], [padding-block=\"12\"], [padding-block=\"16\"], [padding-block=\"2\"], [padding-block=\"20\"], [padding-block=\"24\"], [padding-block=\"28\"], [padding-block=\"32\"], [padding-block=\"4\"], [padding-block=\"40\"], [padding-block=\"44\"], [padding-block=\"48\"], [padding-block=\"56\"], [padding-block=\"6\"], [padding-block=\"64\"], [padding-block=\"8\"], [padding-block=\"80\"], [padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-padding-top",
		"message": "`padding-top` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[padding-top]:not([padding-top=\"0\"], [padding-top=\"10\"], [padding-top=\"12\"], [padding-top=\"16\"], [padding-top=\"2\"], [padding-top=\"20\"], [padding-top=\"24\"], [padding-top=\"28\"], [padding-top=\"32\"], [padding-top=\"4\"], [padding-top=\"40\"], [padding-top=\"44\"], [padding-top=\"48\"], [padding-top=\"56\"], [padding-top=\"6\"], [padding-top=\"64\"], [padding-top=\"8\"], [padding-top=\"80\"], [padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-padding-bottom",
		"message": "`padding-bottom` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[padding-bottom]:not([padding-bottom=\"0\"], [padding-bottom=\"10\"], [padding-bottom=\"12\"], [padding-bottom=\"16\"], [padding-bottom=\"2\"], [padding-bottom=\"20\"], [padding-bottom=\"24\"], [padding-bottom=\"28\"], [padding-bottom=\"32\"], [padding-bottom=\"4\"], [padding-bottom=\"40\"], [padding-bottom=\"44\"], [padding-bottom=\"48\"], [padding-bottom=\"56\"], [padding-bottom=\"6\"], [padding-bottom=\"64\"], [padding-bottom=\"8\"], [padding-bottom=\"80\"], [padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-sm-padding-block",
		"message": "`sm-padding-block` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[sm-padding-block]:not([sm-padding-block=\"0\"], [sm-padding-block=\"10\"], [sm-padding-block=\"12\"], [sm-padding-block=\"16\"], [sm-padding-block=\"2\"], [sm-padding-block=\"20\"], [sm-padding-block=\"24\"], [sm-padding-block=\"28\"], [sm-padding-block=\"32\"], [sm-padding-block=\"4\"], [sm-padding-block=\"40\"], [sm-padding-block=\"44\"], [sm-padding-block=\"48\"], [sm-padding-block=\"56\"], [sm-padding-block=\"6\"], [sm-padding-block=\"64\"], [sm-padding-block=\"8\"], [sm-padding-block=\"80\"], [sm-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-sm-padding-top",
		"message": "`sm-padding-top` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[sm-padding-top]:not([sm-padding-top=\"0\"], [sm-padding-top=\"10\"], [sm-padding-top=\"12\"], [sm-padding-top=\"16\"], [sm-padding-top=\"2\"], [sm-padding-top=\"20\"], [sm-padding-top=\"24\"], [sm-padding-top=\"28\"], [sm-padding-top=\"32\"], [sm-padding-top=\"4\"], [sm-padding-top=\"40\"], [sm-padding-top=\"44\"], [sm-padding-top=\"48\"], [sm-padding-top=\"56\"], [sm-padding-top=\"6\"], [sm-padding-top=\"64\"], [sm-padding-top=\"8\"], [sm-padding-top=\"80\"], [sm-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-sm-padding-bottom",
		"message": "`sm-padding-bottom` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[sm-padding-bottom]:not([sm-padding-bottom=\"0\"], [sm-padding-bottom=\"10\"], [sm-padding-bottom=\"12\"], [sm-padding-bottom=\"16\"], [sm-padding-bottom=\"2\"], [sm-padding-bottom=\"20\"], [sm-padding-bottom=\"24\"], [sm-padding-bottom=\"28\"], [sm-padding-bottom=\"32\"], [sm-padding-bottom=\"4\"], [sm-padding-bottom=\"40\"], [sm-padding-bottom=\"44\"], [sm-padding-bottom=\"48\"], [sm-padding-bottom=\"56\"], [sm-padding-bottom=\"6\"], [sm-padding-bottom=\"64\"], [sm-padding-bottom=\"8\"], [sm-padding-bottom=\"80\"], [sm-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-md-padding-block",
		"message": "`md-padding-block` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[md-padding-block]:not([md-padding-block=\"0\"], [md-padding-block=\"10\"], [md-padding-block=\"12\"], [md-padding-block=\"16\"], [md-padding-block=\"2\"], [md-padding-block=\"20\"], [md-padding-block=\"24\"], [md-padding-block=\"28\"], [md-padding-block=\"32\"], [md-padding-block=\"4\"], [md-padding-block=\"40\"], [md-padding-block=\"44\"], [md-padding-block=\"48\"], [md-padding-block=\"56\"], [md-padding-block=\"6\"], [md-padding-block=\"64\"], [md-padding-block=\"8\"], [md-padding-block=\"80\"], [md-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-md-padding-top",
		"message": "`md-padding-top` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[md-padding-top]:not([md-padding-top=\"0\"], [md-padding-top=\"10\"], [md-padding-top=\"12\"], [md-padding-top=\"16\"], [md-padding-top=\"2\"], [md-padding-top=\"20\"], [md-padding-top=\"24\"], [md-padding-top=\"28\"], [md-padding-top=\"32\"], [md-padding-top=\"4\"], [md-padding-top=\"40\"], [md-padding-top=\"44\"], [md-padding-top=\"48\"], [md-padding-top=\"56\"], [md-padding-top=\"6\"], [md-padding-top=\"64\"], [md-padding-top=\"8\"], [md-padding-top=\"80\"], [md-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-md-padding-bottom",
		"message": "`md-padding-bottom` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[md-padding-bottom]:not([md-padding-bottom=\"0\"], [md-padding-bottom=\"10\"], [md-padding-bottom=\"12\"], [md-padding-bottom=\"16\"], [md-padding-bottom=\"2\"], [md-padding-bottom=\"20\"], [md-padding-bottom=\"24\"], [md-padding-bottom=\"28\"], [md-padding-bottom=\"32\"], [md-padding-bottom=\"4\"], [md-padding-bottom=\"40\"], [md-padding-bottom=\"44\"], [md-padding-bottom=\"48\"], [md-padding-bottom=\"56\"], [md-padding-bottom=\"6\"], [md-padding-bottom=\"64\"], [md-padding-bottom=\"8\"], [md-padding-bottom=\"80\"], [md-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-lg-padding-block",
		"message": "`lg-padding-block` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[lg-padding-block]:not([lg-padding-block=\"0\"], [lg-padding-block=\"10\"], [lg-padding-block=\"12\"], [lg-padding-block=\"16\"], [lg-padding-block=\"2\"], [lg-padding-block=\"20\"], [lg-padding-block=\"24\"], [lg-padding-block=\"28\"], [lg-padding-block=\"32\"], [lg-padding-block=\"4\"], [lg-padding-block=\"40\"], [lg-padding-block=\"44\"], [lg-padding-block=\"48\"], [lg-padding-block=\"56\"], [lg-padding-block=\"6\"], [lg-padding-block=\"64\"], [lg-padding-block=\"8\"], [lg-padding-block=\"80\"], [lg-padding-block=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-lg-padding-top",
		"message": "`lg-padding-top` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[lg-padding-top]:not([lg-padding-top=\"0\"], [lg-padding-top=\"10\"], [lg-padding-top=\"12\"], [lg-padding-top=\"16\"], [lg-padding-top=\"2\"], [lg-padding-top=\"20\"], [lg-padding-top=\"24\"], [lg-padding-top=\"28\"], [lg-padding-top=\"32\"], [lg-padding-top=\"4\"], [lg-padding-top=\"40\"], [lg-padding-top=\"44\"], [lg-padding-top=\"48\"], [lg-padding-top=\"56\"], [lg-padding-top=\"6\"], [lg-padding-top=\"64\"], [lg-padding-top=\"8\"], [lg-padding-top=\"80\"], [lg-padding-top=\"96\"])"
	},
	{
		"id": "invalid-value-two-thirds-one-third-section-lg-padding-bottom",
		"message": "`lg-padding-bottom` on nldd-two-thirds-one-third-section takes: 0, 10, 12, 16, 2, 20, 24, 28, 32, 4, 40, 44, 48, 56, 6, 64, 8, 80, 96.",
		"context": "nldd-two-thirds-one-third-section[lg-padding-bottom]:not([lg-padding-bottom=\"0\"], [lg-padding-bottom=\"10\"], [lg-padding-bottom=\"12\"], [lg-padding-bottom=\"16\"], [lg-padding-bottom=\"2\"], [lg-padding-bottom=\"20\"], [lg-padding-bottom=\"24\"], [lg-padding-bottom=\"28\"], [lg-padding-bottom=\"32\"], [lg-padding-bottom=\"4\"], [lg-padding-bottom=\"40\"], [lg-padding-bottom=\"44\"], [lg-padding-bottom=\"48\"], [lg-padding-bottom=\"56\"], [lg-padding-bottom=\"6\"], [lg-padding-bottom=\"64\"], [lg-padding-bottom=\"8\"], [lg-padding-bottom=\"80\"], [lg-padding-bottom=\"96\"])"
	},
	{
		"id": "invalid-value-window-scheme",
		"message": "`scheme` on nldd-window takes: dark, inherit, light.",
		"context": "nldd-window[scheme]:not([scheme=\"dark\"], [scheme=\"inherit\"], [scheme=\"light\"])"
	}
];
