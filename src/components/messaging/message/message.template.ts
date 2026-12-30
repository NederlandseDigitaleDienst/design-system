import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ref } from 'lit/directives/ref.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { NLDDMessage } from './message.js';
import { sanitizeUrl } from '../../../utilities/url-sanitizer.js';
import { dateTimeValue } from '../../../utilities/language-format.js';
import { MAX_ROWS } from '../../../utilities/embedded-editor.js';
import { MESSAGE_ACTIONS, RATINGS, REACTION_EMOJI, type MessageAction, type MessageActionLayout, type MessageReaction } from './message.actions.js';

/** Beside the message they are as light as can be; in the row, the buttons of an answer. */
function appearanceOf(component: NLDDMessage): 'neutral-base' | 'neutral-transparent' {
	return component.showActions ? 'neutral-base' : 'neutral-transparent';
}

/** The name, as a link or a button where it shows: a hidden one takes no focus. */
function renderAuthor(component: NLDDMessage): TemplateResult | typeof nothing {
	const { author } = component;
	if (!author) return nothing;
	const bubble = component._shownVariant !== 'plain';
	const hidden = component.continued || (bubble && (component.outgoing || component._hidesAuthor));
	const href = sanitizeUrl(component.authorHref);
	// Plain text until the button is loaded, so the name is there from the start.
	if (!hidden && (href || component.authorButton) && customElements.get('nldd-button')) {
		return html`
			<span class="message__author">
				<span class="message__author-button"
					@pointerenter=${component._findAuthorPopover}
					@focusin=${{ handleEvent: component._findAuthorPopover, capture: true }}
				>
					<nldd-button
						appearance="neutral-transparent"
						size="inherit"
						text=${author}
						href=${href || nothing}
						@click=${href ? nothing : component._handleAuthorClick}
					></nldd-button>
				</span>
			</span>
		`;
	}
	return html`<span class="message__author">${author}</span>`;
}

function renderHeader(component: NLDDMessage, time: string): TemplateResult {
	return html`
		<div class="message__header"
			id="header"
		>
			${renderAuthor(component)}
			${component.authorRole ? html`
				<span class="message__author-tag">
					<nldd-tag
						size="sm"
						color="neutral"
						text=${component.authorRole}
					></nldd-tag>
				</span>
			` : nothing}
			${component.ai ? html`
				<span class="message__author-tag"
					aria-hidden="true"
				>
					<nldd-tag
						size="sm"
						color="neutral"
						text=${component._t('components.message.ai-label')}
					></nldd-tag>
				</span>
				<span class="message__author-tag-text">${component._t('components.message.ai-accessible-label')}</span>
			` : nothing}
			${component._isEdited ? html`<span class="message__header-edited-label">${component._t('components.message.edited-label')}</span>` : nothing}
			${time ? html`<time class="message__header-time" datetime=${dateTimeValue(component.datetime)}>${time}</time>` : nothing}
		</div>
	`;
}

function renderButton(component: NLDDMessage, action: MessageAction): TemplateResult {
	if (action === 'copy') {
		return html`
			<div class="message__copy-button">
				${component._copy.renderButton(appearanceOf(component))}
			</div>
		`;
	}
	if (action === 'rate') {
		return html`${RATINGS.map(({ rating, icon, text }) => html`
			<nldd-toggle-button
				appearance=${appearanceOf(component)}
				size="sm"
				icon=${icon}
				accessible-label=${component._t(text)}
				?selected=${component.rating === rating}
				data-rating=${rating}
				@change=${component._handleRating}
			></nldd-toggle-button>
		`)}`;
	}
	const { icon, text } = MESSAGE_ACTIONS[action];
	if (action === 'react') {
		return html`
			<div class="message__react-button">
				<nldd-tooltip text=${component._t(text)}>
					<nldd-icon-button
						appearance=${appearanceOf(component)}
						size="sm"
						icon=${icon}
						accessible-label=${component._actionLabel(component._t(text))}
						tooltip-timing="never"
						popup-type="dialog"
						?expanded=${component._reactionsOpen && !component._reactionsFromRow}
						@pointerenter=${component._prepareReactions}
						@focusin=${component._prepareReactions}
						@click=${component._handleReactClick}
					></nldd-icon-button>
				</nldd-tooltip>
			</div>
		`;
	}
	// The tooltip says what it does; the name says whose message too.
	return html`
		<nldd-tooltip text=${component._t(text)}>
			<nldd-icon-button
				appearance=${appearanceOf(component)}
				size="sm"
				icon=${icon}
				accessible-label=${component._actionLabel(component._t(text))}
				tooltip-timing="never"
				data-action=${action}
				@click=${component._handleAction}
			></nldd-icon-button>
		</nldd-tooltip>
	`;
}

/**
 * The button of the menu. No tooltip of its own, as the icon says what it is:
 * only the outcome when copying was in it.
 */
function renderMoreButton(component: NLDDMessage): TemplateResult {
	const outcome = component._copiedFromMenu ? component._copy.announcement : '';
	const text = outcome || component._t('components.message.overflow-action');
	return html`
		<div class="message__more-button">
			<nldd-tooltip
				text=${outcome}
				?open=${Boolean(outcome)}
				@dismiss=${component._clearCopied}
			>
				<nldd-icon-button
					appearance=${appearanceOf(component)}
					size="sm"
					icon=${outcome && component._copy.state === 'success' ? 'check-mark' : 'more'}
					accessible-label=${outcome || component._actionLabel(text)}
					tooltip-timing="never"
					popup-type="menu"
					?expanded=${component._menuOpen}
					@click=${component._fillMenu}
					@focusout=${component._clearCopied}
				></nldd-icon-button>
			</nldd-tooltip>
		</div>
	`;
}

/** Beside a bubble, in the top corner of a plain message, or in a row under it. */
function renderActions(component: NLDDMessage, layout: MessageActionLayout): TemplateResult {
	return html`
		<div class="message__actions">
			${layout.buttons.map((action) => renderButton(component, action))}
			${layout.more ? renderMoreButton(component) : nothing}
			${component._actionList.includes('copy') ? html`
				<div class="message__copy-status"
					role="status"
				>
					${component._copy.announcement}
				</div>
			` : nothing}
		</div>
	`;
}

/** The field a message turns into with `editing`, with its two buttons. */
function renderEditor(component: NLDDMessage): TemplateResult {
	return html`
		<div class="message__editor"
			@keydown=${component._handleEditKeydown}
		>
			<div class="message__editor-field">
				<slot name="editor" @slotchange=${component._handleEditorSlotChange}></slot>
				${component._editor ? nothing : html`
					<nldd-multi-line-text-field
						rows="1"
						max-rows=${MAX_ROWS}
						accessible-label=${component._t('components.message.editor-accessible-label')}
						.value=${component._draft}
						@input=${component._handleEditInput}
					></nldd-multi-line-text-field>
				`}
			</div>
			<div class="message__editor-actions">
				<nldd-button
					appearance="accent-filled"
					size="sm"
					text=${component._t('components.message.save-edit-action')}
					@click=${component._saveEdit}
				></nldd-button>
				<nldd-button
					appearance="neutral-tinted"
					size="sm"
					text=${component._t('components.message.cancel-edit-action')}
					@click=${component._cancelEdit}
				></nldd-button>
			</div>
		</div>
	`;
}

/**
 * Under a message that did not arrive: what went wrong, and three buttons, to
 * retry, edit and delete. The line in view is hidden from a screen reader,
 * which hears it once from the status beside it, as the messenger does with
 * its line. The status is always there, so it is heard when the line comes.
 */
function renderError(component: NLDDMessage): TemplateResult {
	const text = component._errorText;
	const retry = component._t('components.message.retry-action');
	const edit = component._t('components.message.to-edit-action');
	const remove = component._t('components.message.delete-action');
	return html`
		<div class="message__error">
			${component._isUnsent ? html`
				<div class="message__error-content">
					<span class="message__error-icon">
						<nldd-icon
							icon="error"
							color="critical"
						></nldd-icon>
					</span>
					<span class="message__error-text"
						aria-hidden="true"
					>
						${text}
					</span>
				</div>
				<div class="message__error-actions">
					${component._held ? nothing : html`
						<nldd-button
							appearance="neutral-base"
							size="xs"
							text=${retry}
							accessible-label=${component._actionLabel(retry)}
							data-action="retry"
							@click=${component._handleAction}
						></nldd-button>
					`}
					<nldd-button
						appearance="neutral-base"
						size="xs"
						text=${edit}
						accessible-label=${component._actionLabel(edit)}
						data-action="edit"
						@click=${component._handleAction}
					></nldd-button>
					<nldd-button
						appearance="destructive"
						size="xs"
						text=${remove}
						accessible-label=${component._actionLabel(remove)}
						data-action="delete"
						@click=${component._handleAction}
					></nldd-button>
				</div>
			` : nothing}
		</div>
		<span class="message__error-announcer"
			role="status"
		>
			${component._isUnsent ? text : ''}
		</span>
	`;
}

/**
 * Who gave an emoji. With `react` on interest in its button, as a click joins
 * in. Without it the click opens it, and it says that reacting is off, above
 * the names: a long list would push that out of view.
 */
function renderGivenBy(component: NLDDMessage, reaction: MessageReaction): TemplateResult {
	const canReact = component._canReact;
	return html`
		<nldd-popover
			slot=${canReact ? 'interest' : 'popup'}
			width="240px"
			accessible-label=${canReact ? nothing : component._reactionLabel(reaction)}
		>
			<nldd-container
				padding="12"
				gap="4"
			>
				<nldd-text
					color="secondary"
					size="sm"
					text=${`${reaction.emoji} ${component._emojiName(reaction.emoji)}`}
				></nldd-text>
				${canReact ? nothing : html`
					<nldd-text
						color="secondary"
						size="sm"
						text=${component._t('components.message.reactions-off-text')}
					></nldd-text>
				`}
				<nldd-text text=${component._givenBy(reaction)}></nldd-text>
			</nldd-container>
		</nldd-popover>
	`;
}

/**
 * The reactions under the message, each emoji with how many gave it, but no 1
 * under a bubble: with `react` a button that joins in or takes it back, and one
 * at the end that opens the six emoji. Your own bubble leaves that one out: you
 * seldom react to yourself, and the button beside the bubble still does it.
 */
function renderReactionRow(component: NLDDMessage): TemplateResult | typeof nothing {
	const reactions = component._reactions;
	if (!reactions.length || component._isUnsent) return nothing;
	const canReact = component._canReact;
	const canAdd = canReact && !(component.outgoing && component._shownVariant === 'bubble');
	const { icon, text } = MESSAGE_ACTIONS.react;
	return html`
		<div class="message__reactions"
			role="group"
			aria-label=${component._t('components.message.reactions-accessible-label')}
		>
			${repeat(reactions, (reaction) => reaction.emoji, (reaction) => canReact ? html`
				<nldd-toggle-button
					appearance="neutral-base"
					size="sm"
					text=${component._reactionText(reaction)}
					accessible-label=${component._reactionLabel(reaction)}
					value=${reaction.emoji}
					?selected=${Boolean(reaction.mine)}
					@change=${component._handleGivenReaction}
				>
					${renderGivenBy(component, reaction)}
				</nldd-toggle-button>
			` : html`
				<nldd-button
					appearance="neutral-base"
					size="sm"
					text=${component._reactionText(reaction)}
					accessible-label=${component._reactionLabel(reaction)}
				>
					${renderGivenBy(component, reaction)}
				</nldd-button>
			`)}
			${canAdd ? html`
				<div class="message__add-reaction-button">
					<nldd-tooltip text=${component._t(text)}>
						<nldd-icon-button
							appearance="neutral-base"
							size="sm"
							width="full"
							icon=${icon}
							accessible-label=${component._actionLabel(component._t(text))}
							tooltip-timing="never"
							popup-type="dialog"
							?expanded=${component._reactionsOpen && component._reactionsFromRow}
							@pointerenter=${component._prepareReactions}
							@focusin=${component._prepareReactions}
							@click=${component._handleReactClick}
						></nldd-icon-button>
					</nldd-tooltip>
				</div>
			` : nothing}
		</div>
	`;
}

/** The six emoji of `react`, without padding: the menu and the popover around them have it. */
function renderEmoji(component: NLDDMessage): TemplateResult {
	const own = component._ownReactions;
	return html`
		<nldd-container
			layout="grid"
			column-count="6"
			gap="4"
		>
			${REACTION_EMOJI.map(({ emoji, text }) => html`
				<nldd-toggle-button
					appearance="neutral-base"
					size="sm"
					width="full"
					text=${emoji}
					accessible-label=${component._t(text)}
					value=${emoji}
					?selected=${own.includes(emoji)}
					@change=${component._handleReaction}
				></nldd-toggle-button>
			`)}
		</nldd-container>
	`;
}

/** The six emoji of `react`, drawn the first time they can be wanted, beside the button that opens them. */
function renderEmojiMenu(component: NLDDMessage): TemplateResult | typeof nothing {
	if (!component._reactionsReady || component.reactionPopover || !component._canReact) return nothing;
	return html`
		<nldd-menu
			${ref(component._emojiMenu)}
			variant="popover"
			placement="top"
			accessible-label=${component._t('components.message.emoji-accessible-label')}
			@toggle=${component._handleEmojiToggle}
		>
			${renderEmoji(component)}
		</nldd-menu>
	`;
}

export function messageTemplate(component: NLDDMessage): TemplateResult {
	const time = component._time;
	const plain = component._shownVariant === 'plain';
	const bubble = !plain;
	const modifiers = {
		'message--bubble': bubble,
		'message--plain': plain,
	};
	// Plain, nothing but the name and the avatar says who wrote it.
	const hidesAuthor = bubble && component._hidesAuthor;
	const layout = component._actionLayout;
	// While editing, the field and its two buttons are all there is to do.
	const hasActions = !component.editing && (layout.buttons.length > 0 || layout.more);
	const row = component.showActions;
	const opened = component._menuOpen || component._reactionsOpen || component._tapped;
	const states = {
		'is-outgoing': component.outgoing,
		'is-continued': component.continued,
		'is-busy': component.busy,
		'is-unsent': component._isUnsent,
		'is-editing': component.editing,
		'is-deleted': component.deleted,
		'is-on-tinted': component._listOnTinted,
		// A bubble has its time in it, and a header only for who wrote it.
		'has-header': Boolean(component.author || component.ai || component.authorRole || (plain && (time || component._isEdited))),
		'has-metadata': Boolean(time || component._isEdited),
		'has-inline-metadata': component._metadataFits,
		// Shown: your own bubble has none, as its side says whose it is.
		'has-avatar': (component._hasAvatar || plain) && !hidesAuthor && !component._hidesAvatar && !(bubble && component.outgoing),
		'hides-author': hidesAuthor,
		'has-actions': hasActions && !row,
		'has-corner': plain && ((hasActions && !row) || component._hasCornerMetadata),
		'has-action-row': hasActions && row,
		'has-wide-actions': !row && layout.buttons.length + (layout.more ? 1 : 0) > 1,
		'is-highlighted': opened,
		'shows-actions': opened || component._copy.state !== 'idle' || component._speaking,
		'has-focus': component._focusIn,
		'is-pointed': component._pointed,
		'is-foldable': component._collapses && !component._expanded,
		'is-folded': component._collapses && !component._expanded && component._long,
		'has-footer': component._hasFooter && !component.deleted,
		'has-quote': component._hasQuote && !component.deleted,
		'has-attachments': component._hasAttachments && !component.deleted,
		'has-text': component._hasText || component.busy || component.deleted,
	};
	return html`
		<article class="message ${classMap({ ...modifiers, ...states })}"
			tabindex=${component._tabStop ? '0' : nothing}
			aria-labelledby="header"
			aria-busy=${component.busy ? 'true' : nothing}
		>
			<div class="message__avatar">
				<slot name="avatar" @slotchange=${component._handleNamedSlotChange}>
					${plain && !component._hidesAvatar ? html`
						<nldd-avatar
							name=${component.author || nothing}
							decorative
						></nldd-avatar>
					` : nothing}
				</slot>
			</div>
			<div class="message__body">
				${renderHeader(component, time)}
				<div class="message__main">
					<div class="message__content"
						style=${styleMap({ '--_message-bubble-metadata-room': component._metadataFits ? `${component._metadataRoom}px` : null })}
					>
						<div class="message__quote">
							<slot name="quote" @slotchange=${component._handleNamedSlotChange}></slot>
						</div>
						<div class="message__attachments">
							<slot name="attachments" @slotchange=${component._handleNamedSlotChange}></slot>
						</div>
						<div class="message__text-clip">
							<div class="message__text-content">
								<slot class="message__text"
									@slotchange=${component._handleSlotChange}
								></slot>
							</div>
						</div>
						${component._long && component._collapses ? html`
							<div class="message__expand-button">
								<nldd-button
									appearance="accent-transparent"
									size="sm"
									width="full"
									text=${component._t(component._expanded ? 'components.message.show-less-action' : 'components.message.show-more-action')}
									end-icon=${component._expanded ? 'chevron-up-small' : 'chevron-down-small'}
									?expanded=${component._expanded}
									@click=${component._toggleExpanded}
								></nldd-button>
							</div>
						` : nothing}
						${component.deleted ? html`
							<span class="message__deleted-text">
								${component._t('components.message.deleted-text')}
							</span>
						` : nothing}
						${bubble && (time || component._isEdited) ? html`
							<span class="message__bubble-metadata"
								aria-hidden="true"
							>
								${component._isEdited ? html`<span>${component._t('components.message.edited-label')}</span>` : nothing}
								${time ? html`<time datetime=${dateTimeValue(component.datetime)}>${time}</time>` : nothing}
							</span>
						` : nothing}
						${component.editing ? renderEditor(component) : nothing}
						${component.busy ? html`
							<span class="message__typing-indicator">
								<span class="message__typing-indicator-dots">
									<span class="message__typing-indicator-dot"></span>
									<span class="message__typing-indicator-dot"></span>
									<span class="message__typing-indicator-dot"></span>
								</span>${component.busyText
									? html`<span class="message__typing-indicator-status">${component.busyText}</span>`
									: html`<span class="message__typing-indicator-text">${component._t('components.message.busy-label')}</span>`}
							</span>
						` : nothing}
					</div>
					${plain || row || !hasActions ? nothing : renderActions(component, layout)}
					${bubble && (time || component._isEdited) ? html`
						<span class="message__bubble-width"
							aria-hidden="true"
						></span>
					` : nothing}
				</div>
				${component.editing ? nothing : renderReactionRow(component)}
				${renderError(component)}
				<div class="message__footer">
					<slot name="footer" @slotchange=${component._handleNamedSlotChange}></slot>
				</div>
				${row && hasActions ? renderActions(component, layout) : nothing}
			</div>
			${plain && ((!row && hasActions) || component._hasCornerMetadata) ? html`
				<div class="message__plain-corner">
					<div class="message__plain-corner-surface"></div>
					<div class="message__plain-corner-content">
						${component._hasCornerMetadata ? html`
							<span class="message__plain-corner-metadata"
								aria-hidden="true"
							>
								${component._isEdited ? html`<span>${component._t('components.message.edited-label')}</span>` : nothing}
								${time ? html`<time datetime=${dateTimeValue(component.datetime)}>${time}</time>` : nothing}
							</span>
						` : nothing}
						${!row && hasActions ? renderActions(component, layout) : nothing}
					</div>
				</div>
			` : nothing}
			<div class="message__menu-items">
				<slot name="menu" @slotchange=${component._handleNamedSlotChange}></slot>
			</div>
		</article>
		${renderEmojiMenu(component)}
	`;
}
