/**
 * The order of the components in the sidebar of /componenten/, by the group of
 * their stories title. Each array is a set of components that belong together;
 * the sets go from the largest to the smallest. The site shows no line between
 * them. A component with stories and no place here fails site.test.mjs.
 */
export const COMPONENT_ORDER = {
	Actions: [
		['button', 'icon-button', 'split-button'],
		['button-group', 'button-bar', 'toolbar'],
		['menu'],
	],
	Content: [
		['title', 'text', 'rich-text', 'blockquote', 'code-viewer'],
		['icon', 'image', 'attachment', 'avatar', 'avatar-group', 'identity'],
		['tag', 'token', 'term', 'keyboard-shortcut', 'tooltip'],
		['accordion', 'admonition'],
		['visually-hidden'],
	],
	Forms: [['form', 'form-section', 'form-field', 'form-field-row', 'validation-list', 'form-actions']],
	Inputs: [
		['text-field', 'multi-line-text-field', 'number-field', 'stepper', 'password-field', 'one-time-code-field', 'search-field', 'file-field'],
		['dropdown', 'combo-box', 'token-field'],
		['checkbox', 'checkbox-field', 'checkbox-group', 'radio-button', 'radio-button-field', 'radio-button-group', 'switch', 'switch-field'],
		['segmented-control', 'toggle-button', 'toggle-button-group', 'swatch-picker', 'slider'],
		['date-field', 'date-picker', 'time-field', 'time-picker'],
		['rich-text-editor', 'code-editor'],
	],
	Layout: [
		['shell', 'page'],
		['navigation-split-view', 'bar-split-view', 'side-by-side-split-view', 'stacked-split-view', 'split-view-divider'],
		['hero', 'simple-section', 'sidebar-section', 'one-half-one-half-section', 'one-third-two-thirds-section', 'two-thirds-one-third-section', 'full-bleed-section'],
		['page-footer'],
		['sheet', 'popover', 'window'],
		['card', 'box', 'container'],
		['collection', 'kanban'],
		['spacer', 'divider'],
	],
	'Lists & Tables': [
		['list', 'list-item', 'list-item-segment', 'table'],
		['cell', 'text-cell', 'title-cell', 'description-cell', 'icon-cell', 'step-cell', 'reorder-handle-cell', 'spacer-cell'],
	],
	Messaging: [['messenger', 'message-composer', 'message-list', 'message-list-marker', 'message', 'message-quote']],
	Navigation: [
		['top-navigation-bar', 'top-title-bar', 'menu-bar', 'menu-bar-item'],
		['tab-bar', 'document-tab-bar'],
		['search'],
		['link', 'link-group'],
		['breadcrumbs', 'pagination', 'skip-link'],
	],
	'Status & Feedback': [
		['badge'],
		['progress-bar', 'progress-circle', 'activity-indicator', 'step-bar'],
		['status-bar', 'banner', 'notification'],
		['inline-dialog', 'modal-dialog', 'just-in-time-education'],
	],
};
