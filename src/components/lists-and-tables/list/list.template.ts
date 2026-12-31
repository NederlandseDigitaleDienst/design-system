import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { ListType } from './list.js';

export interface ListTemplateProps {
	itemsLabel: string;
	hasOwnLabel: boolean;
	hasToolbar: boolean;
	type: ListType;
	isEmpty: boolean;
	hasItems: boolean;
	hasEmptyState: boolean;
	hasNoResultsState: boolean;
}

export const template = ({
	itemsLabel,
	hasOwnLabel,
	hasToolbar,
	type,
	isEmpty,
	hasItems,
	hasEmptyState,
	hasNoResultsState,
}: ListTemplateProps) => {
	const isNavigation = type === 'navigation';
	const isListbox = type === 'listbox';
	// Navigation: the host carries role="navigation" with its own label; an
	// extra aria-label on the inner role="list" would make the landmark name
	// and the inner list name stack in screen-reader announcements.
	const skipItemsLabel = isNavigation || (isListbox && !hasOwnLabel);
	// Role on .list__items: role="listbox" in listbox mode, role="tree" for a
	// tree, else role="list".
	// The empty-state (a non-option) is now a SIBLING of .list__items inside
	// .list__main, so .list__items only ever contains options/items — the role
	// can be set unconditionally per type (it's hidden when empty anyway).
	const itemsRole = isListbox
		? 'listbox'
		: type === 'tree'
			? 'tree'
			: type === 'radiogroup'
				? 'radiogroup'
				: 'list';
	// Two ways to show nothing, and they are not the same thing. Rows that exist
	// but are all filtered away is "no results": the way back is the
	// toolbar, so that stays. No rows at all is "empty": there is nothing
	// to search or filter, so the controls go with it. A list that loads its rows
	// later is empty for a moment; that is the consumer's to cover, with a
	// loading state in [slot="empty"].
	const isNoResults = isEmpty && hasItems;
	// A slot with nothing in it is nothing to show either: the surface would be a
	// bare box, which reads as a skeleton that never loaded.
	const noResultsFallsBack = isNoResults && !hasNoResultsState && hasEmptyState;
	const showNoResults = isNoResults && hasNoResultsState;
	const showEmpty = (!isNoResults && isEmpty && hasEmptyState) || noResultsFallsBack;
	const showMain = !isEmpty || showEmpty || showNoResults;
	return html`
		<div class="list">
			<div class="list__header">
				<div class="list__toolbar"
					?hidden=${!hasToolbar || !hasItems}
				>
					<slot name="toolbar"></slot>
				</div>
			</div>
			<div class="list__main"
				?hidden=${!showMain}
			>
				<div class="list__items"
					role=${itemsRole}
					aria-label=${ifDefined(skipItemsLabel ? undefined : itemsLabel)}
					?hidden=${isEmpty}
				>
					<slot></slot>
				</div>
				<div class="list__empty"
					?hidden=${!showEmpty && !showNoResults}
				>
					<slot
						name="empty"
						?hidden=${!showEmpty}
					></slot>
					<slot
						name="no-results"
						?hidden=${!showNoResults}
					></slot>
				</div>
			</div>
		</div>
		<div class="list__polite-announcer"
			role="status"
			aria-live="polite"
			aria-atomic="true"
		></div>
		<div class="list__assertive-announcer"
			role="alert"
			aria-live="assertive"
			aria-atomic="true"
		></div>
	`;
};
