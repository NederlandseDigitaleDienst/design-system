import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { computePosition, flip, shift, offset, size, autoUpdate, type Placement } from '@floating-ui/dom';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { menuStyles } from './menu.styles.js';
import { menuTemplate, type MenuVariant } from './menu.template.js';
import { nlddMenuTranslations } from './menu.i18n.js';
import '../../content/icon/icon.js';
import '../../content/keyboard-shortcut/keyboard-shortcut.js';
import '../../status-and-feedback/inline-dialog/inline-dialog.js';
import { isKeyboardMode, isTapMode, isTouchMode } from '../../../utilities/input-modality.js';
import { FocusReturn } from '../../../utilities/focus-return.js';
import { ancestorsAcross } from '../../../utilities/ancestor-walk.js';
import { OverlayInvoker, TriggerAria, watchTrigger, type InvokableOverlay } from '../../../utilities/overlay-invoker.js';
import { queryBreakpoints } from '../../../utilities/breakpoints.js';
import { clearClosedPopover, settleClosedPopover } from '../../../utilities/popover-scroll-height.js';
import { ScrollFadeController } from '../../../utilities/scroll-fade.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { NLDDMenuItem } from './menu-item.js';
import { MenuPointerController, menuElementFromPoint } from './menu.pointer.js';
import { SubmenuLevel } from './menu.chain.js';
import { MenuRanking, itemNamed, matchesQuery } from './menu.search.js';
import { SafeTriangleController, rectContainsPoint, type Point } from './menu.safe-triangle.js';
import { NLDDMenuGroup } from './menu-group.js';
import { NLDDMenuDivider } from './menu-divider.js';
import { nextTabbableAfter, tabbablesIn } from '../../../utilities/tab-order.js';
import { setState } from '../../../utilities/element-state.js';
import '../../../utilities/custom-element.js';

export { NLDDMenuItem } from './menu-item.js';
export { NLDDMenuGroup } from './menu-group.js';
export { NLDDMenuDivider } from './menu-divider.js';

// # nldd-menu

/** The name of what a menu hangs off. A field that anchors its list to an
 *  element inside its own shadow root (nldd-token-field) has the name on its
 *  host, so a nameless anchor in a shadow root asks the host. The property is
 *  read before the attribute: nldd-form-field sets `accessibleLabel` as one. */
function nameOfAnchor(anchor: Element): string {
	const name = ((anchor as Element & { accessibleLabel?: string }).accessibleLabel
		|| anchor.getAttribute('accessible-label')
		|| anchor.getAttribute('aria-label')
		|| anchor.getAttribute('text')
		|| (anchor.shadowRoot ? '' : anchor.textContent)
		|| '').trim();
	if (name) return name;
	const root = anchor.getRootNode();
	return root instanceof ShadowRoot ? nameOfAnchor(root.host) : '';
}

/** How long the options have to stay the same before their number is said. */
const ANNOUNCE_RESULTS_DELAY_MS = 500;
/** A submenu opens when the pointer has not moved over its item for this long. */
const HOVER_REST_MS = 40;
/** Or when it moves slower than this, about 100 pixels a second. */
const HOVER_SLOW_PX_PER_MS = 0.1;
/** Or, at the latest, when it has stayed on the item this long. */
const HOVER_OPEN_MAX_MS = 150;

/** The menu an element is in, through the shadow roots on the way up. */
function menuAround(node: Node): NLDDMenu | null {
	for (const at of ancestorsAcross(node)) {
		if (at instanceof NLDDMenu) return at;
	}
	return null;
}

/**
 * A floating menu component using the Popover API.
 * Positioned relative to an anchor element using Floating UI.
 *
 * Supports filtering, keyboard navigation, and highlight management.
 * Use nldd-menu-item and nldd-menu-divider as children.
 *
 * A chosen item blinks once before the menu closes, as a native menu on
 * macOS does, so you see what you picked. After a tap there is no hover to
 * blink from, so the item lights up from the press and holds a moment
 * instead, without going dark in between. `select`
 * fires at once: the action does not wait for the blink. With
 * `prefers-reduced-motion` there is no blink, and the menu closes at once
 * after a click; a tap still holds, since that is no motion. A press on the
 * menu's control during the blink or hold ends it and opens the menu again,
 * since the menu was already on its way out. Set `no-blink` where the
 * choice shows beside the menu the moment it is made, as a listbox's field
 * shows it. A menu that scrolls
 * fades at the edge where more items wait.
 *
 * Note: Only type="button" items are supported when used inside nldd-combo-box-field.
 * Radio and checkbox types may be used in standalone menus.
 *
 * @element nldd-menu
 * @keywords context menu, dropdown menu, selected, current
 * @related nldd-popover, nldd-split-button, nldd-dropdown
 *
 * @attr {'menu'|'listbox'|'navigation'|'popover'} variant - What the menu is (default 'menu'). `menu` is a menu of actions: `role="menu"` with menu items, for things you do. `listbox` is the popup of a combobox: `role="listbox"` with options, focus stays in the field. `navigation` is a submenu in a site navigation: a list of links (`role="list"`, each item a list item around a real link), because a screen reader treats a menu as an application and reads a list of links as what it is. Every item takes an `href`. Tab reaches each link, the arrow keys, Home and End move between them, Escape closes and returns focus to the trigger, and the menu closes when focus leaves it. The trigger says `aria-expanded` and promises no menu. Checkbox and radio items, shortcuts and `filter()` belong to actions and warn in development here. A submenu of a navigation menu is a navigation menu too. The variant sets `role="listitem"` on its items and groups, and takes it off again when it changes back, also where you had set that role yourself. `popover` holds content of your own instead of items, such as a row of buttons: `role="dialog"`, named like a menu, and its opener says `aria-haspopup="dialog"`. Otherwise it works as a menu: as a submenu it opens beside its item on md and up and slides in with a back button on sm, and on its own it stays beside its control on sm too. The arrow keys and the letters are the content's; Escape goes back a level, and Tab moves through the content. It keeps its padding; call `close()` when a choice in it is made. A plain menu in it closes on a choice of its own, and a submenu of the popover closes the whole chain with it, as any submenu does.
 * @attr {boolean} no-blink - Closes the menu at once after a choice, without the blink. For a menu whose choice shows at once next to it, such as a token that writes the value it holds: the blink would confirm what is already in view, while the anchor changes under it. A submenu follows the menu it opens from.
 * @attr {string} width - Explicit width, pinned exactly. Without it the menu sizes to its content between a minimum and a viewport-aware maximum (min(100vw - inset, 640px)).
 * @attr {'top'|'top-start'|'top-end'|'bottom'|'bottom-start'|'bottom-end'|'left'|'left-start'|'left-end'|'right'|'right-start'|'right-end'} placement - Side of the anchor it opens on, and how it lines up there (default: 'bottom-start'). On sm a menu with submenus opens on the side with the most room instead, so the levels that slide in stay in one place; a menu without keeps its side, and flips when it does not fit.
 * @attr {string} accessible-label - Name of the menu or listbox for assistive technology, on the element that has the role. Without it the menu takes the name of its anchor (the `accessible-label`, `aria-label`, `text` or text of the button or field it hangs off), and a submenu the text of the item that opens it, so a listbox under a search field is "Zoeken" rather than nameless (WCAG 4.1.2). The list of an nldd-combo-box or nldd-token-field takes the name of the field.
 * @attr {number} max-items - Maximum number of visible items before scrolling. Sets --_menu-max-items internally. Default: 0 (no limit).
 * @attr {string} empty-text - Text of the default empty-state dialog. Falls back to Dutch i18n "Geen opties beschikbaar".
 * @attr {string} empty-supporting-text - Supporting text of the default empty-state dialog.
 * @attr {string} anchor - ID of the anchor element. Positions the menu against it AND makes it a toggle: the menu listens on document click and opens/closes itself when the click lands on the anchor. Use this for a trigger that is not an nldd component, such as a plain `<button>`. An nldd-button, nldd-icon-button, nldd-split-button or nldd-list-item-segment needs no anchor: put the menu in its `popup` slot, or point its `popovertarget` at the menu, and it anchors and opens the menu itself. For suggestions under a search field, use the `suggestions` slot of nldd-search-field. For another menu you open yourself, set the `anchorElement` property instead. It positions the same way, without the toggle.
 * @attr {Function} filterFn - Custom filter function (query, item) => boolean.
 * @attr {object} translations - Override one or more translation keys.
 *
 * @slot - nldd-menu-item and nldd-menu-divider elements; with `variant="popover"` content of your own.
 * @slot header - Free content shown above the items, outside `role="menu"` (so it may hold non-menuitem content such as an avatar + name, buttons or links, reached with Tab and skipped by arrow navigation). The region is unpadded; control spacing with your own content (e.g. an `nldd-container`). Root-only: never rendered in a submenu. Example: an account identity header (nldd-identity).
 * @slot footer - Free content shown below the items, outside `role="menu"` (same rules as `header`; also unpadded and root-only). Example: a short note or a link.
 * @slot empty - Shown while no items are visible, also when items come or go in an open menu. Defaults to `nldd-inline-dialog` driven by `empty-text` / `empty-supporting-text`. Slot content overrides the default dialog entirely.
 */
export class NLDDMenu extends withTranslations(LitElement, nlddMenuTranslations) {
	static override styles = menuStyles;

	/**
	 * What the menu is, which sets its roles and part of its keyboard. See the
	 * `variant` attribute in the docblock above.
	 */
	@property({ reflect: true, converter: reflectNonDefault<MenuVariant>('menu') })
	variant: MenuVariant = 'menu';

	@property({ type: Boolean, reflect: true, attribute: 'no-blink' })
	noBlink = false;

	/**
	 * Explicit width, pinned exactly (sets --_menu-width and clamps min/max to it).
	 * Leave unset to let the menu size to its content between a minimum and a
	 * viewport-aware maximum of min(100vw - inset, 640px).
	 */
	@property({ type: String })
	width = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('bottom-start') })
	placement: Placement = 'bottom-start';

	@property({ attribute: 'accessible-label' })
	accessibleLabel = '';

	/**
	 * The anchor as an element reference. Positions the menu exactly like the
	 * `anchor` attribute, but does NOT turn the anchor into a toggle: clicking
	 * it does not open the menu. Use this whenever you drive open/close yourself
	 * (`showPopover()` / `hidePopover()`), which is what nldd-combo-box and
	 * nldd-token-field do: their input must stay an input, not a menu button.
	 */
	@property({ attribute: false })
	anchorElement: Element | null = null;

	/**
	 * @internal Shows the items in place instead of in a popover, for a field
	 * that puts its options in a sheet of its own. What opens, positions and
	 * closes the popover then does nothing; filtering, the highlight, the empty
	 * text and what a screen reader hears work as they do in the popover.
	 */
	get _inline(): boolean {
		return this.hasAttribute('data-inline');
	}

	set _inline(inline: boolean) {
		if (inline === this._inline) return;
		if (inline && this.matches(':popover-open')) this.hidePopover();
		this.toggleAttribute('data-inline', inline);
		if (inline) {
			this.removeAttribute('popover');
			this._startInline();
		} else {
			this._itemsObserver.disconnect();
			this._clearHighlight();
			this.setAttribute('popover', '');
			this._claimItems();
		}
	}

	/**
	 * @internal The field was opened with a tap, and its options are chosen with
	 * one: a tap then highlights nothing.
	 */
	get _byTap(): boolean {
		return this.hasAttribute('data-by-tap');
	}

	set _byTap(byTap: boolean) {
		this.toggleAttribute('data-by-tap', byTap);
	}

	/** @internal Puts a check mark on the chosen option, as it always does inline. */
	get _marksChoice(): boolean {
		return this._withCheckMark;
	}

	set _marksChoice(marks: boolean) {
		if (marks === this._withCheckMark) return;
		this._withCheckMark = marks;
		this._claimItems();
	}

	private _withCheckMark = false;

	/** @internal More than one option can be chosen, as in nldd-token-field. */
	@property({ attribute: false })
	_multiple = false;

	/** The enter and move events a tap brings along are not a pointer moving. */
	private get _ignoresHover(): boolean {
		return isTouchMode() || (this._byTap && isTapMode());
	}

	/** What an open does for a popover, without the placing. */
	private _startInline(): void {
		this._pointerAtRest = true;
		this._updateGroupVisibility();
		this._updateDividerVisibility();
		this._updateEmptyState();
		this._claimItems();
		this._itemsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
	}

	/**
	 * Maximum number of visible items before the menu scrolls.
	 * Sets --_menu-max-items internally. Default: 0 (no limit).
	 */
	@property({ type: Number, attribute: 'max-items' })
	maxItems = 0;

	@property({ reflect: true, attribute: 'empty-text', converter: reflectNonDefault<string>('') })
	emptyText = '';

	/**
	 * @internal Distance in px between the anchor and the menu, along the placement
	 * side; negative pulls the menu in. Set by a component that hangs a menu
	 * off itself and draws its own edge inside its box, such as
	 * nldd-menu-bar-item, whose indicator stops short of the item. Not an
	 * attribute: the anchor knows that inset, the consumer does not. Set it on
	 * every open: the menu puts it back to 0 when it closes.
	 */
	@property({ attribute: false })
	anchorOffset = 0;

	@property({ reflect: true, attribute: 'empty-supporting-text', converter: reflectNonDefault<string>('') })
	emptySupportingText = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	anchor = '';

	/**
	 * @internal Development only.
	 *
	 * Renders a translucent SVG overlay showing the safe triangle's current
	 * shape. Reflected as `debug-safe-triangle` so it can be toggled at
	 * runtime in DevTools, but it must not be enabled in shipped code: the
	 * overlay attaches a popover to `document.body` and is intended purely
	 * as a development aid.
	 */
	@property({ type: Boolean, reflect: true, attribute: 'debug-safe-triangle' })
	debugSafeTriangle = false;

	/**
	 * Custom filter function. Defaults to a substring match, whatever its case or accents,
	 * on text, value, and aliases attributes.
	 */
	@property({ attribute: false })
	filterFn: (query: string, item: NLDDMenuItem) => boolean = matchesQuery;

	@state()
	private _isEmpty = false;

	/** Whether the `header` / `footer` slots have meaningful content, driving
	 * whether their (root-only) region renders. Set from slotchange + an initial
	 * sync in firstUpdated, mirroring nldd-inline-dialog. Not `private`: the
	 * template (a separate module) reads them via `this`. */
	@state()
	_hasHeader = false;

	@state()
	_hasFooter = false;

	// — Submenu chain ——
	// The open submenus are levels: see menu.chain.ts. These fields are what
	// the levels and the rest of the menu read.

	/** The submenu open from one of this menu's own items, and that item.
	 *  null while none is open. @internal */
	_activeSubmenu: NLDDMenu | null = null;
	/** @internal */
	_activeSubmenuOpener: NLDDMenuItem | null = null;
	/** The level of that submenu. @internal */
	_activeLevel: SubmenuLevel | null = null;
	/** Signal that this menu is hiding itself to make room for a deeper drill-in
	 * level. Its parent's onToggle should skip the normal close cleanup
	 * (re-parent + re-show) so the chain stays in deeper-level state. */
	_drillInHidingForDeeper = false;
	/** Root-owned registry of every level open in this chain, in open order.
	 * Lives on the root only; submenus reach it via `_chainRoot`. Drives
	 * `_collapseChain()`, so collapsing the whole stack never depends on
	 * `_activeSubmenu`/`_parentMenu`, which real interaction can leave
	 * stale. @internal */
	_openChain: SubmenuLevel[] = [];
	/** Back-reference to the chain's root, set on every submenu when it
	 * opens. Lets `_collapseChain()` find the registry without walking
	 * the (possibly stale) parent links. null on the root. @internal */
	_chainRoot: NLDDMenu | null = null;
	/** When this menu is itself a submenu, points to the parent menu that
	 * opened it. Set by the parent's _handleSubmenuOpen. null on the root.
	 * @internal */
	_parentMenu: NLDDMenu | null = null;

	/** The menu-item that triggered this submenu, used to label the back
	 * button in drill-in mode.
	 * @internal */
	@state()
	_parentItem: NLDDMenuItem | null = null;

	private _isOpen = false;

	/** Watches the items while the menu is open. A closed one looks when it opens. */
	private _itemsObserver = new MutationObserver((records) => this._handleItemsChange(records));

	/** Groups the menu hid because nothing in them is shown, so that a group the
	 *  page hid itself stays hidden. */
	private _emptyGroups = new WeakSet<Element>();

	private _focusReturn = new FocusReturn();
	/** Filtered to a few items while scrolled, the menu would keep its fade. The
	 *  scroller is as high as the items, so its size says when they fit. */
	private _fade = new ScrollFadeController(this, () => this.shadowRoot!.querySelector<HTMLElement>('.menu__scroller'));
	/** Tracked so the pointerdown re-sync moves along when the anchor changes. */
	private _previousAnchorForResync: Element | null = null;
	/** Set on the root when a pointer gesture (outside/anchor pointerdown
	 * or confirmed tap) collapsed the chain, or when a pointerdown landed
	 * on the anchor while the menu was open (covers native light-dismiss).
	 * The trailing `click` of that same gesture consumes it in
	 * `_handleDocumentClick` and must NOT reopen. The flag is gesture-correlated, so
	 * it's reliable on touch regardless of pointerup→click timing.
	 * The document listener that spends it is only there while it is set.
	 * @internal */
	get _collapsedByPointerGesture(): boolean {
		return this._pointerGestureMarker;
	}

	set _collapsedByPointerGesture(value: boolean) {
		if (value === this._pointerGestureMarker) return;
		this._pointerGestureMarker = value;
		// Added after the anchor's own document listener, so the anchor still
		// reads the marker before this one spends it.
		if (value && this.isConnected) document.addEventListener('click', this._handleDocumentClick);
		else document.removeEventListener('click', this._handleDocumentClick);
	}

	private _pointerGestureMarker = false;
	private _cleanupAutoUpdate: (() => void) | null = null;

	/** Resolved empty text: emptyText attribute takes precedence, then i18n fallback. */
	get _resolvedEmptyText(): string {
		return this.emptyText || this._t('components.menu.empty-text');
	}

	/** Accessible name for the drill-in back button. Prefixes the parent
	 * item's label with the localised "back" word so AT announces "Back:
	 * Bestand" instead of an ambiguous "Bestand, button". Only used when
	 * this menu is itself a submenu in drill-in mode. */
	get _resolvedBackLabel(): string {
		const back = this._t('components.menu.back-action');
		const parent = this._parentItem?.text ?? '';
		return parent ? `${back}: ${parent}` : back;
	}

	// — Status messages (WCAG 4.1.3) ———————————————————————————————————————————
	//
	// Drill-in mode swaps the whole view (parent hides, submenu shows, or
	// vice versa). Focus moves to the new view's first item / opener, so AT
	// announces *an* element — but not that the view itself changed. The
	// polite live region in the shadow DOM (see menu.template) carries that
	// explicit status. Cascade mode keeps both views visible: nothing is
	// swapped, so it never announces.

	/** Double-rAF handle for the announcement awaiting flush, so a rapid
	 * follow-up transition can cancel the stale one instead of stacking it. */
	private _announceRaf = 0;
	/** Message currently queued (not yet flushed to the region). Used to
	 * drop a doubled event in the same tick while still allowing the same
	 * text to be re-announced on a later, genuine transition. */
	private _pendingAnnouncement = '';
	/** Holds a results announcement until the options stop changing. */
	private _announceResultsTimer = 0;

	/**
	 * Write `message` to this menu's polite live region. Clears first, then
	 * sets on a double rAF: the empty→text transition is what makes screen
	 * readers reliably re-announce unchanged-looking content across engines.
	 *
	 * Spam control without muting real navigation: a doubled event in the
	 * same tick (identical message still pending) is dropped; a *different*
	 * message arriving first cancels the stale pending one (rapid navigation
	 * announces only the level you land on); once flushed, the same text may
	 * be announced again for a later genuine transition (e.g. re-entering a
	 * submenu after going back).
	 * @internal
	 */
	_announce(message: string): void {
		if (!message) return;
		if (this._announceRaf && message === this._pendingAnnouncement) return;
		const region = this.shadowRoot?.querySelector<HTMLElement>('.menu__announcer');
		if (!region) return;
		if (this._announceRaf) cancelAnimationFrame(this._announceRaf);
		this._pendingAnnouncement = message;
		region.textContent = '';
		this._announceRaf = requestAnimationFrame(() => {
			this._announceRaf = requestAnimationFrame(() => {
				this._announceRaf = 0;
				this._pendingAnnouncement = '';
				region.textContent = message;
			});
		});
	}

	// — Lifecycle ——————————————————————————————————————————————————————————————

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('anchorOffset') && this._isOpen) void this.reposition();
		if (changedProperties.has('width')) {
			if (this.width) {
				// An explicit width pins the menu to exactly that size — clamp the
				// content-driven min/max to it too, so callers that need an exact
				// width (e.g. combo-box matching its input) aren't widened by the
				// default minimum or capped by the default maximum.
				this.style.setProperty('--_menu-width', this.width);
				this.style.setProperty('--_menu-min-width', this.width);
				this.style.setProperty('--_menu-max-width', this.width);
			} else {
				this.style.removeProperty('--_menu-width');
				this.style.removeProperty('--_menu-min-width');
				this.style.removeProperty('--_menu-max-width');
			}
		}
		if (changedProperties.has('maxItems')) {
			if (this.maxItems > 0) {
				this.style.setProperty('--_menu-max-items', String(this.maxItems));
			} else {
				this.style.removeProperty('--_menu-max-items');
			}
		}
		if (changedProperties.has('variant')) {
			this._claimItems();
			if (changedProperties.get('variant') !== undefined) this._syncAnchorPopupState(this._isOpen);
		}
		// A new anchor arrives closed and unlabeled — seed it right away rather
		// than at its first open. Covers the popup slot (where the invoking
		// control assigns `anchorElement` on slotchange, which may land after
		// our firstUpdated) and a runtime `anchor` swap.
		if (changedProperties.has('anchor') || changedProperties.has('anchorElement')) {
			this._watchAnchorPress();
			this._syncAnchorPopupState(this._isOpen);
		}
	}

	// — Anchor ————————————————————————————————————————————————————————————————

	/**
	 * Whether the invoking control should treat this menu as open on a
	 * pointerdown. In drill-in mode the root is hidden while a submenu shows,
	 * and the same pointerdown on the anchor collapses that submenu before the
	 * control looks, so `:popover-open` alone would make its click reopen the
	 * main level.
	 * @internal
	 */
	invokerIsOpen(): boolean {
		return this.matches(':popover-open') || this._openChain.length > 0 || this._collapsedByPointerGesture;
	}

	/** @internal A menu confirming a choice is on its way out: a press on its
	 *  trigger ends the blink and opens it again, rather than closing it. */
	invokerPressReopens(): boolean {
		const root = this._chainRoot ?? this;
		return [root, ...root._openChain.map((level) => level.submenu)].some((menu) => menu._finishBlink);
	}

	/** @internal Opens the menu for the control that invokes it. */
	invokerOpen(): void {
		if (!this.matches(':popover-open')) this.showPopover();
	}

	/** @internal Closes the menu and every submenu, for the control that
	 *  invokes it: the control is a toggle for the whole stack. */
	invokerClose(): void {
		if (this._drillInMode && this._openChain.length > 0) this._collapseChain();
		else if (this.matches(':popover-open')) this.hidePopover();
	}

	/**
	 * Called by the invoking control once it has handled its click. The gesture
	 * marker is normally cleared by the document click, but a control that stops
	 * its click (nldd-split-button) keeps that from ever arriving, and a marker
	 * left behind makes `invokerIsOpen()` report open on every later press.
	 * @internal
	 */
	invokerGestureEnd(): void {
		this._collapsedByPointerGesture = false;
	}

	/** @internal */
	_getAnchorEl(): Element | null {
		if (this.anchorElement) return this.anchorElement;
		if (this.anchor) return document.getElementById(this.anchor);
		return null;
	}

	/** @internal The name of the element with the menu or listbox role: its
	 *  own, else the name of what it hangs off. */
	get _listLabel(): string {
		if (this.accessibleLabel) return this.accessibleLabel;
		if (this._parentItem?.text) return this._parentItem.text;
		const anchor = this._getAnchorEl();
		return anchor ? nameOfAnchor(anchor) : '';
	}

	/**
	 * Pick the drill-in side (above vs below the anchor) purely from the
	 * available viewport space around the anchor, never from content
	 * size. Content-independent so every level of the chain resolves to
	 * the same side and a bigger submenu scrolls internally rather than
	 * flipping the whole stack. Keeps the configured alignment suffix
	 * (`-start` / `-end`) from `placement`.
	 */
	private _resolveDrillInPlacement(anchorEl: Element): string {
		const base = this.placement || 'bottom-start';
		const align = base.includes('-') ? base.slice(base.indexOf('-')) : '';
		const rect = anchorEl.getBoundingClientRect();
		const margin = this._cssPx('--_menu-viewport-margin');
		const spaceBelow = window.innerHeight - rect.bottom - margin;
		const spaceAbove = rect.top - margin;
		const side = spaceBelow >= spaceAbove ? 'bottom' : 'top';
		return `${side}${align}`;
	}

	/**
	 * Reflect this menu's open state on the anchor so an anchor button (or
	 * any element exposing an `expanded` IDL property) shows the active
	 * "is-expanded" visual while we're open. Skip menu-items as anchors:
	 * they manage their own `_submenuOpen` lifecycle and don't have an
	 * `expanded` property. Also default `popupType` to 'menu' / 'listbox'
	 * (matching this menu's variant) when the anchor supports it and the
	 * consumer hasn't already chosen a value, so screen readers announce
	 * the popup role without each consumer having to set it manually.
	 *
	 * Finally, drive the anchor's `popoverTargetAction` so the browser's
	 * native invoker action always matches the current state explicitly:
	 * `'hide'` while open, `'show'` while closed. We avoid `'toggle'` on
	 * purpose: toggle re-evaluates the popover's live state at click time
	 * and would re-open the menu if it had just been light-dismissed
	 * milliseconds earlier (the source of the "menu briefly closes and
	 * reopens" bug). With explicit show/hide, the worst case is a no-op
	 * (e.g. `'hide'` on an already-closed menu), never a spurious open.
	 *
	 * The invoker association (`popoverTargetElement`) is set elsewhere
	 * (persistently on anchor change rather than per-toggle), so the
	 * browser's light-dismiss exclusion is in place from the very first
	 * click instead of only after the menu has already opened once.
	 */
	/**
	 * Re-read the real popover state and push it to the anchor.
	 *
	 * Everything about the anchor (`expanded`, `aria-expanded`, and which way
	 * `popoverTargetAction` points) hangs off our own `toggle` event. That is
	 * enough while the menu opens and closes on its own, but not when something
	 * else closes it: opening a modal dialog empties the top layer, and Safari
	 * does not fire `toggle` for the popovers it drops. The anchor then keeps
	 * saying "open" while the menu is gone, and its next click asks the browser
	 * to hide an already-hidden popover. That is a no-op, so the button looks dead.
	 *
	 * Called on the anchor's own pointerdown, and on its Enter and Space, before
	 * the click resolves the invoker, so the action is decided on the truth
	 * rather than on a state update that never arrived. Also on reconnect: a
	 * popover removed from the DOM closes without a `toggle` too.
	 */
	private _resyncAnchorFromPopoverState = (): void => {
		// Nor does a `toggle` come for a submenu, whose level would keep the
		// anchor saying open.
		if (this._resyncOpenState()) this._collapseChain();
	};

	/**
	 * Also on every connect after the first render: `disconnectedCallback` takes
	 * the listener off the anchor, and a move changes neither `anchor` nor
	 * `anchorElement`, so `updated` would not put it back.
	 */
	private _watchAnchorPress(): void {
		this._unwatchAnchorPress();
		const anchor = this._getAnchorEl();
		anchor?.addEventListener('pointerdown', this._resyncAnchorFromPopoverState, true);
		anchor?.addEventListener('keydown', this._resyncOnAnchorKey, true);
		this._previousAnchorForResync = anchor;
	}

	private _unwatchAnchorPress(): void {
		this._previousAnchorForResync?.removeEventListener('pointerdown', this._resyncAnchorFromPopoverState, true);
		this._previousAnchorForResync?.removeEventListener('keydown', this._resyncOnAnchorKey, true);
		this._previousAnchorForResync = null;
	}

	/** The keyboard press of the anchor: Enter and Space activate it. */
	private _resyncOnAnchorKey = (event: Event): void => {
		const { key } = event as KeyboardEvent;
		if (key === 'Enter' || key === ' ') this._resyncAnchorFromPopoverState();
	};

	/** Takes the open state from the popover itself, for a menu that closed
	 *  without a `toggle`. Returns true when it undid an open that was left
	 *  wired. A level of the chain calls it on a submenu it collapses that was
	 *  already hidden: its `hidePopover()` then fires no `toggle` either.
	 *  @internal */
	_resyncOpenState(): boolean {
		const reallyOpen = this.matches(':popover-open');
		if (reallyOpen === this._isOpen) return false;
		this._isOpen = reallyOpen;
		this._syncAnchorPopupState(reallyOpen);
		if (reallyOpen) return false;
		// No `toggle` comes to undo the open: the next one would wire it twice.
		this._tearDownOpen();
		return true;
	}

	/** Writes the open state, the popup type and the click action onto the
	 *  anchor. No attributes on a plain anchor: a combo box anchors its listbox
	 *  to the field, which carries its own combobox ARIA. */
	private _triggerAria = new TriggerAria({ attributes: false, popoverTargetAction: true });

	private _syncAnchorPopupState(isOpen: boolean): void {
		// A navigation menu is a disclosure: the trigger says expanded or not,
		// and promises no menu.
		const popupType = this.variant === 'navigation' ? '' : this.variant === 'listbox' ? 'listbox' : this.variant === 'popover' ? 'dialog' : 'menu';
		this._triggerAria.sync(this._getAnchorEl(), { open: isOpen, popupType });
	}

	// — Event handlers ————————————————————————————————————————————————————————

	/** A click spends the gesture marker, wherever it lands: it never leaks
	 *  past a single gesture. */
	private _handleDocumentClick = (): void => {
		this._collapsedByPointerGesture = false;
	};

	/** Makes the element named by `anchor` a toggle for this menu, as a
	 *  design-system control is for a menu in its popup slot. Not for an
	 *  `anchorElement`: whoever set that opens the menu. */
	private _anchorInvoker = new OverlayInvoker(this, { anchorFor: () => null });
	private _stopWatchingAnchor: (() => void) | null = null;

	// — Hover and the safe triangle (cascade only) ——————————————————————————
	// See menu.safe-triangle.ts for the wedge that keeps a submenu open on a
	// diagonal route to it.

	/** The item whose submenu opens once the pointer comes to rest on it. */
	private _hoverOpenItem: NLDDMenuItem | null = null;
	private _hoverOpenTimer: number | null = null;
	/** When the submenu opens however the pointer keeps moving. */
	private _hoverOpenDeadline = 0;
	private _lastHoverMove: { x: number; y: number; t: number } | null = null;

	/** @internal */
	readonly _safeTriangle = new SafeTriangleController(this);

	/** @internal For the safe triangle: the item whose submenu is open. */
	get safeTriangleOpener(): NLDDMenuItem | null {
		return this._activeSubmenuOpener;
	}

	/** @internal For the safe triangle. */
	highlightOpener(): void {
		if (this._activeSubmenuOpener) this._setHighlight(this._activeSubmenuOpener);
	}

	/** @internal For the safe triangle: whether a point is in `submenu` or a
	 *  submenu below it, so a cursor that went on into a deeper submenu still
	 *  reads as arrived rather than re-pinning a stale apex. */
	isPointInSubmenus(p: Point, submenu: HTMLElement): boolean {
		let menu: NLDDMenu | null = submenu as NLDDMenu;
		while (menu) {
			if (rectContainsPoint(menu.getBoundingClientRect(), p)) return true;
			menu = menu._activeSubmenu;
		}
		return false;
	}

	/** Items came or moved under a pointer that may be lying still: on open, on
	 *  an arrow key that scrolls, or on a filter. The browser reports that as the
	 *  pointer entering an item, so until it moves it does not count. */
	private _pointerAtRest = false;

	private _handleMenuItemMouseenter = (event: MouseEvent): void => {
		if (this._pointerAtRest) return;
		// Touch suppress: synthesised mouseenter from touch (e.g. lifting
		// after a scroll gesture on a long menu) shouldn't paint a highlight.
		if (this._ignoresHover) return;
		const item = (event.target as Element).closest('nldd-menu-item') as NLDDMenuItem | null;
		if (!item) return;
		this._activateItem(item);
	};

	/**
	 * Item-activation logic shared between the native `mouseenter` capture
	 * handler and the safe triangle's `releaseAt` (sideways exit, direction
	 * reversal, stall dismissal). Those paths know which item is under the
	 * cursor, so they don't need to synthesize a MouseEvent just to re-enter
	 * the handler. Factoring out the body keeps the entry contracts honest:
	 * the recovery sites pass an already-resolved item rather than relying
	 * on `event.target` semantics they'd have to fake.
	 */
	private _activateItem(item: NLDDMenuItem): void {
		if (item.disabled || item.hasAttribute('hidden')) return;

		// The mouseenter listener is registered with capture:true, so it fires
		// for events targeted at items in descendant submenus too. Bail out
		// for those — the descendant menu has its own listener that will
		// handle them. (Synthetic callers can hit this branch when the item
		// under the cursor belongs to a nested menu.)
		if (item.closest('nldd-menu') !== this) return;

		// Hover-triangle guard: while the user is on a path toward the active
		// submenu, peer items don't get highlighted and don't schedule
		// hover-opens. Without this, the highlight flickers across every item
		// the cursor brushes past on its diagonal route to the submenu.
		if (this._safeTriangle.movingToward && item !== this._activeSubmenuOpener) return;

		this._setHighlight(item);

		if (this._drillInMode) return; // Touch / narrow viewport: no hover-open.

		// Settled on a peer item (not the active submenu's opener) — close the
		// active submenu immediately. If this peer itself has a submenu, the
		// hover-open below will then schedule its own.
		if (this._activeSubmenu && item !== this._activeSubmenuOpener) {
			(this._activeSubmenu as HTMLElement).hidePopover?.();
		}

		// Always cancel any pending hover-open from a previous item — moving
		// the cursor onto a peer (with or without submenu) means the previous
		// item's submenu should not open. Then wait for the pointer to come to
		// rest on the new item, if it has a submenu.
		this._cancelHoverOpen();
		if (item._hasSubmenu && this._activeSubmenuOpener !== item) this._scheduleHoverOpen(item);
	}

	/** @internal For the safe triangle: the cursor has turned away from the
	 * submenu, or stalled, at `p`. An item of this menu there takes over, as its
	 * mouseenter would have while the cursor was protected. Anything else in or
	 * out of this menu (a divider, the padding, the page) leaves the items. A
	 * point in another menu is that menu's to handle: a menu is an auto
	 * popover, so the only other one open is a submenu in this chain. */
	releaseAt(p: Point): void {
		const el = menuElementFromPoint(p.x, p.y);
		const menu = el?.closest('nldd-menu');
		if (menu && menu !== this) return;
		const item = el?.closest('nldd-menu-item') as NLDDMenuItem | null;
		if (item) this._activateItem(item);
		else this._leaveItems();
	}

	/** The pointer is over none of this menu's items: nothing stays open or
	 *  highlighted for an item it has left. */
	private _leaveItems(): void {
		this._cancelHoverOpen();
		(this._activeSubmenu as HTMLElement | null)?.hidePopover?.();
		if (this.variant !== 'listbox') this._clearHighlight();
	}

	/** Padding, dividers, header and footer are still inside the menu, so
	 * mouseleave doesn't fire there: once the pointer is over none of the items,
	 * drop the highlight, the pending hover-open and the open submenu. */
	private _handleMouseover = (event: MouseEvent): void => {
		if (this._pointerAtRest || isTouchMode() || this.variant === 'listbox') return;
		if (event.composedPath().some((node) => node instanceof Element && node.localName === 'nldd-menu-item')) return;
		// On its way to the open submenu, the pointer may cross padding; the
		// safe triangle decides when it has turned away (releaseAt).
		if (this._safeTriangle.movingToward) return;
		this._leaveItems();
	};

	private _handleMouseleave = (): void => {
		if (this.variant !== 'listbox') this._clearHighlight();
		this._cancelHoverOpen();
		// The submenu does not close here: the cursor may be on its way to it.
		// The safe triangle knows, and closes it through releaseAt once the
		// cursor has turned away.
	};

	/**
	 * Opens the item's submenu once the pointer comes to rest on it: it stops
	 * ({@link HOVER_REST_MS} without a move), slows below
	 * {@link HOVER_SLOW_PX_PER_MS}, or has stayed on the item for
	 * {@link HOVER_OPEN_MAX_MS}. A pointer passing over the menu on its way
	 * somewhere does none of that, so it opens nothing.
	 */
	private _scheduleHoverOpen(item: NLDDMenuItem): void {
		this._hoverOpenItem = item;
		this._hoverOpenDeadline = performance.now() + HOVER_OPEN_MAX_MS;
		this._waitForRest();
	}

	/** (Re)starts the wait for the pointer to rest, never past the deadline. */
	private _waitForRest(): void {
		if (this._hoverOpenTimer !== null) clearTimeout(this._hoverOpenTimer);
		const wait = Math.min(HOVER_REST_MS, this._hoverOpenDeadline - performance.now());
		this._hoverOpenTimer = window.setTimeout(() => this._openHoverItem(), Math.max(0, wait));
	}

	private _handleHoverMove = (event: MouseEvent): void => {
		if (this._pointerAtRest) {
			// WebKit also sends a move of 0 px when the list scrolls under the pointer.
			if (!event.movementX && !event.movementY) return;
			this._pointerAtRest = false;
			// Its mouseenter was passed over, so the item takes over now.
			const entered = (event.target as Element).closest('nldd-menu-item') as NLDDMenuItem | null;
			if (entered && !this._ignoresHover) this._activateItem(entered);
		}
		const item = this._hoverOpenItem;
		if (!item || !event.composedPath().includes(item)) return;
		const last = this._lastHoverMove;
		this._lastHoverMove = { x: event.clientX, y: event.clientY, t: event.timeStamp };
		if (last) {
			const elapsed = event.timeStamp - last.t;
			const distance = Math.hypot(event.clientX - last.x, event.clientY - last.y);
			// A move of 0 px, as a repeated event can be, is no slowing down: it waits for rest.
			if (elapsed > 0 && distance > 0 && distance / elapsed < HOVER_SLOW_PX_PER_MS) {
				this._openHoverItem();
				return;
			}
		}
		this._waitForRest();
	};

	private _openHoverItem(): void {
		const item = this._hoverOpenItem;
		this._cancelHoverOpen();
		item?._handleClick();
	}

	private _cancelHoverOpen(): void {
		if (this._hoverOpenTimer !== null) clearTimeout(this._hoverOpenTimer);
		this._hoverOpenTimer = null;
		this._hoverOpenItem = null;
		this._lastHoverMove = null;
	}

	private _handleMenuItemFocused = (event: Event): void => {
		const item = (event.target as Element).closest('nldd-menu-item') as NLDDMenuItem | null;
		if (!item || item.disabled || item.hasAttribute('hidden')) return;
		// Same caveat as _handleMenuItemMouseenter: this listener catches
		// focused events that bubble up from descendant submenus too. Skip
		// those so we don't highlight items that aren't ours.
		if (item.closest('nldd-menu') !== this) return;
		this._setHighlight(item);
	};

	/**
	 * Drill-in mode is the touch-friendly rendering: a submenu replaces its
	 * parent's view by anchoring to the root anchor (so visually it stacks
	 * over the parent) and gets a back-button header. Otherwise (cascade)
	 * the submenu opens beside its parent item.
	 *
	 * Detection is based on pointer type and viewport width: touch devices
	 * and narrow viewports drill in, everything else cascades. No consumer
	 * override; the choice is environment-driven.
	 *
	 * Cached MediaQueryList shared across instances, because `matchMedia()` returns
	 * a live object and re-evaluating it for every mouseenter/submenu-open
	 * is wasteful.
	 */
	private static _drillInModeQuery: MediaQueryList | null = null;
	private static _getDrillInModeQuery(): MediaQueryList {
		if (NLDDMenu._drillInModeQuery === null) {
			// Use the shared breakpoint constant so the JS-side threshold can't
			// drift from the CSS-side one (spacer.styles.ts and friends pull
			// from the same source).
			NLDDMenu._drillInModeQuery = matchMedia(`(pointer: coarse), (max-width: ${queryBreakpoints.smMax})`);
		}
		return NLDDMenu._drillInModeQuery;
	}

	get _drillInMode(): boolean {
		return NLDDMenu._getDrillInModeQuery().matches;
	}

	/** Walks the parent-menu chain up to the root (the menu that wasn't
	 * opened by another menu and has no _parentMenu). */
	get _rootMenu(): NLDDMenu {
		let m: NLDDMenu = this;
		while (m._parentMenu) m = m._parentMenu;
		return m;
	}

	/** True when this menu is itself a submenu (was opened by another menu's
	 * item). The root menu returns false. */
	get _isSubmenu(): boolean {
		return this._parentMenu !== null;
	}

	/**
	 * Open a submenu in response to one of this menu's items dispatching
	 * `submenu-open`, as a new level of the chain (menu.chain.ts).
	 */
	private _handleSubmenuOpen: EventListener = (event): void => {
		// Only handle events from items that are direct children of this menu.
		// Items inside a sub-submenu fire their own submenu-open which bubbles
		// here too — we let that one bubble past, our descendant menu handles it.
		const { item, submenu } = (event as CustomEvent<{ submenu: NLDDMenu, item: NLDDMenuItem }>).detail;
		if (item.closest('nldd-menu') !== this) return;
		event.stopPropagation();
		// Same submenu already open — bail before re-running the open path. Without
		// this, hover-opening then clicking the same opener (or rapid double-click)
		// would stack a second `toggle` listener; `showPopover()` is a no-op on an
		// already-open popover so both listeners would survive and double-fire on
		// the next close.
		if (this._activeSubmenu === submenu) return;
		new SubmenuLevel(this, item, submenu, this._drillInMode).open();
	};

	/** Close this submenu when the back button is clicked, returning to the
	 * parent view (which is still open as a popover behind this one in
	 * drill-in mode).
	 * @internal */
	_handleBack = (): void => {
		(this as HTMLElement).hidePopover?.();
	};

	/** Cursor moved onto the drill-in back button. Clear any item highlight
	 * so we don't show two "active" elements at once (back button + first
	 * item that was auto-highlighted on open).
	 * @internal */
	_handleBackMouseenter = (): void => {
		this._clearHighlight();
	};

	// — Pointer gestures ————————————————————————————————————————————————————
	// Press-drag-release, no press flash while scrolling, and a tap beside a
	// drill-in chain: see menu.pointer.ts.

	/** @internal */
	readonly _pointer = new MenuPointerController(this);

	/** @internal For the pointer gestures. */
	get _isMenuOpen(): boolean {
		return this._isOpen;
	}

	/** The window width when the menu opened, see `_handleWindowResize`. */
	private _openWindowWidth = 0;

	/** Close the menu on a window resize. Floating-UI's autoUpdate keeps
	 * the position in sync with scrolls (where users genuinely expect the
	 * menu to follow the anchor), but a full window resize is a layout-
	 * shifting interaction the user isn't currently tracking. It is better to
	 * dismiss with a clean slate than to chase the anchor across a
	 * reflow, repaint a flipped placement, or get stuck mid-flight when
	 * crossing the cascade ↔ drill-in viewport threshold. The window
	 * listener is wired only while we're open and torn down on close, so
	 * idle menus pay nothing.
	 *
	 * Only a change in width counts. On a phone a scroll collapses the
	 * browser's address bar, which resizes the window in height alone; a menu
	 * that closed on that would close under the finger scrolling it. */
	private _handleWindowResize = (): void => {
		if (window.innerWidth === this._openWindowWidth) return;
		this._collapseChain();
	};

	/**
	 * As a native menu on macOS, the chosen item blinks once and the menu
	 * closes after it, so you see what you picked. `select` has already gone
	 * out: the action does not wait for the blink. Every menu in the chain
	 * hears the event; the first one runs the blink and the rest leave it.
	 * In a menu that is not open, in a listbox, with `no-blink`, or after a click or key with
	 * reduced motion, it closes at once; a tap still holds. A `popover` closes
	 * only with `close()`, and so do the menus it hangs in. A choice in a plain
	 * submenu of a popover closes the chain, as any submenu does.
	 */
	private _handleSelect = (event: Event): void => {
		const item = event.target as HTMLElement;
		// Text selected in a field is no choice.
		if (!(event instanceof CustomEvent)) return;
		// A popover menu, this one or one it hangs in, closes only through close().
		// A plain menu inside it still closes on its own items.
		const path = event.composedPath();
		if (path.slice(0, path.indexOf(this) + 1).some((node) => node instanceof NLDDMenu && node.variant === 'popover')) return;
		// A select without a press first, from a screen reader or a script, is no tap.
		const pressedByTouch = this._pressedByTouch;
		this._pressedByTouch = false;
		if (this._blinkTimer || item.hasAttribute('confirming')) return;
		const button = item.localName === 'nldd-menu-item' ? item.shadowRoot?.querySelector('.menu__item') : null;
		// A listbox belongs to a field, which shows the choice itself and closes it.
		// Holding a tapped item lit is no motion, so only the blink gives way to
		// reduced motion.
		const reduceMotion = !pressedByTouch && matchMedia('(prefers-reduced-motion: reduce)').matches;
		const noBlink = (this._chainRoot ?? this).noBlink;
		if (!button || !this._isOpen || this.variant === 'listbox' || noBlink || reduceMotion) {
			this._collapseChain();
			return;
		}
		this._setHighlight(item as NLDDMenuItem);
		item.setAttribute('confirming', pressedByTouch ? 'touch' : '');
		let done = false;
		const close = (): void => {
			if (done) return;
			done = true;
			clearTimeout(this._blinkTimer);
			this._blinkTimer = 0;
			this._finishBlink = null;
			button.removeEventListener('animationend', close);
			item.removeAttribute('confirming');
			if (this.isConnected) this._collapseChain();
		};
		button.addEventListener('animationend', close);
		// No animationend when the animation never runs, as in a hidden tab, so
		// a fallback a little after the blink's own length in menu.styles.ts.
		// Also the mark that a blink runs: the highlight stays on the chosen item.
		const blink = (parseFloat(getComputedStyle(button).animationDuration) || 0) * 1000;
		this._blinkTimer = window.setTimeout(close, blink + 250);
		this._finishBlink = close;
	};

	private _blinkTimer = 0;
	/** Whether the last press in this menu was a touch, so a tap gets no blink. */
	private _pressedByTouch = false;
	private _notePress = (event: Event): void => {
		this._pressedByTouch = event.type === 'pointerdown' && (event as PointerEvent).pointerType === 'touch';
		if (!this._pressedByTouch || this._byTap) return;
		// The press highlight of a tap is :active, which ends when the finger
		// lifts, before the click selects: the item went dark between press and
		// hold. Highlighted from the press, it stays lit until the menu closes.
		const item = (event.target as Element | null)?.closest('nldd-menu-item') as NLDDMenuItem | null;
		if (item && !item.disabled && item.closest('nldd-menu') === this) this._setHighlight(item);
	};
	/** A press ends with its click, which reaches the menu after the item has
	 *  selected, or with a touch that scrolls instead, or when the menu closes.
	 *  A key press counts as a press of its own, so it clears the touch too.
	 *  A disabled item fires no click, so a tap on one lasts until then. */
	private _forgetPress = (event?: Event): void => {
		// A touch that turns into a scroll picked nothing, so nothing stays lit.
		if (event?.type === 'pointercancel' && this._pressedByTouch) this._clearHighlight();
		this._pressedByTouch = false;
	};
	private _finishBlink: (() => void) | null = null;

	/**
	 * A press on the anchor while a chosen item blinks: the menu is on its way
	 * out, so the press means "open it again". Finish the blink now, so the
	 * control sees a closed menu and its click opens it, instead of closing a
	 * menu that was about to close anyway.
	 */
	private _finishBlinkForAnchorPress(event: PointerEvent): boolean {
		const root = this._chainRoot ?? this;
		const anchorEl = root._getAnchorEl();
		const path = event.composedPath();
		if (!anchorEl || !path.includes(anchorEl) || path.includes(root)) return false;
		const blinking = [root, ...root._openChain.map((level) => level.submenu)].find((menu) => menu._finishBlink);
		if (!blinking) return false;
		blinking._finishBlink?.();
		return true;
	}

	/**
	 * Collapse the entire menu chain at once (root + every open submenu),
	 * with no "back one level" re-show. Used when the action is final:
	 * selecting an item, clicking the anchor, clicking/tapping outside, or
	 * a viewport resize.
	 *
	 * Driven by the root's `_openChain` registry of levels, so it never
	 * depends on `_activeSubmenu` /
	 * `_parentMenu` threading being intact at collapse time. Real
	 * interaction can leave those stale, which was the source of the
	 * recurring "anchor click doesn't close after the 2nd navigation"
	 * bug. Idempotent: every chain level's `select` listener may call it,
	 * but the first run empties the registry so the rest are no-ops.
	 */
	private _collapseChain = (): void => {
		const root = this._chainRoot ?? this;
		// Snapshot + clear first so the re-entrant cleanup splices are
		// no-ops and a trailing same-gesture call finds nothing to do.
		const chain = root._openChain;
		root._openChain = [];
		for (let i = chain.length - 1; i >= 0; i--) chain[i].collapse();
		if (root._isOpen) (root as HTMLElement).hidePopover?.();
	};

	/**
	 * Drill-in click-outside: collapse the entire chain.
	 *
	 * In drill-in mode only the deepest level is `:popover-open`, so popover
	 * light-dismiss would close just that level, and our onToggle cleanup
	 * would helpfully re-show the previous level. That's the wrong outcome
	 * for a click outside the menu: the user is dismissing the whole menu,
	 * not navigating one step back. Detect the outside click here and route
	 * to `_collapseChain`, which collapses every level at once.
	 *
	 * Cascade mode falls back to the native popover stack behavior: a click
	 * outside light-dismisses every popover down to the click target's
	 * closest ancestor popover, so no extra handling is needed there.
	 *
	 * For mouse/pen, pointerdown (capture) is the right hook: it fires
	 * before light-dismiss does its work, so by the time the toggle event
	 * fires our chain walk has already detached listeners and prevented
	 * the parent re-show.
	 *
	 * For touch, an outside pointerdown is ambiguous: it's also how a page
	 * scroll begins. Closing the chain on the scroll-start would be
	 * inconsistent with a root menu (which native light-dismiss leaves
	 * open while you scroll outside it) and annoying. So on touch we defer
	 * the decision: track the pointer and only chain-close on a confirmed
	 * tap (pointerup without crossing the scroll threshold); a scroll
	 * leaves the chain untouched, matching root-menu behavior.
	 */
	private _handleDocumentPointerdown = (event: PointerEvent): void => {
		if (this._finishBlinkForAnchorPress(event)) return;
		// Closed without a `toggle`, as Safari does when a modal dialog opens.
		this._resyncAnchorFromPopoverState();
		if (!this._isOpen) return;
		// Anchor pointerdown on a root menu while open: capture as a gesture
		// so the trailing click — fired after native popover light-dismiss
		// has already closed us — won't reopen us via `_handleDocumentClick`.
		// Drill-in submenus take a different path further down.
		if (!this._isSubmenu) {
			const anchorEl = this._getAnchorEl();
			const path = event.composedPath();
			// A menu in the popup slot of its control has that control in the
			// path of every press inside it, and a scroll leaves no click to
			// clear the marker.
			if (anchorEl && path.includes(anchorEl) && !path.includes(this)) {
				this._collapsedByPointerGesture = true;
				return;
			}
		}
		if (!this._drillInMode) return;
		// Only nested drill-in submenus need this: they form a hidden chain
		// of ancestors that won't auto-collapse on outside click. A root
		// menu has nothing to chain-close — popover light-dismiss + the
		// invoker's `popovertargetaction` handle outside / anchor clicks
		// natively. Without this guard a click on the anchor of a root
		// drill-in menu would fire chain-close → hide → auto-sync flips
		// `popovertargetaction` to 'show' → click default action reopens
		// (the "menu sluit en opent consistent weer" bug on small screens).
		if (!this._isSubmenu) return;
		// Walk this menu + every parent in the drill-in chain. If the
		// pointerdown landed inside any of them, it's an in-chain click
		// (e.g. on the back button, on the menu background, on an item)
		// and the existing handlers take care of it.
		const path = event.composedPath();
		let menu: NLDDMenu | null = this;
		while (menu) {
			if (path.includes(menu)) return;
			menu = menu._parentMenu;
		}
		// Touch: defer to a confirmed tap so a page-scroll started outside
		// the chain doesn't collapse it (consistent with the root menu,
		// which stays open while scrolling outside).
		if (event.pointerType === 'touch') {
			this._pointer.trackOutsideTap(event, () => {
				(this._chainRoot ?? this)._collapsedByPointerGesture = true;
				this._collapseChain();
			});
			return;
		}
		(this._chainRoot ?? this)._collapsedByPointerGesture = true;
		this._collapseChain();
	};

	// — Lifecycle callbacks ————————————————————————————————————————————————————

	private static _menuIdCounter = 0;

	override connectedCallback(): void {
		super.connectedCallback();
		if (!this.id) {
			// Auto-id so submenu openers can reference us via aria-controls.
			this.id = `nldd-menu-${NLDDMenu._menuIdCounter++}`;
		}
		if (this._inline) {
			this._startInline();
		} else if (!this.hasAttribute('popover')) {
			this.setAttribute('popover', '');
		}
		this.addEventListener('beforetoggle', this._handleBeforeToggle);
		this.addEventListener('toggle', this._handleToggle);
		this.addEventListener('keydown', this._handleKeydown);
		this.addEventListener('keyup', this._handleSpaceUp);
		this.addEventListener('focusout', this._handleFocusOut);
		this.addEventListener('mouseenter', this._handleMenuItemMouseenter, true);
		this.addEventListener('mouseover', this._handleMouseover);
		this.addEventListener('mousemove', this._handleHoverMove);
		this.addEventListener('mouseleave', this._handleMouseleave);
		this.addEventListener('menu-item-focused', this._handleMenuItemFocused);
		this.addEventListener('submenu-open', this._handleSubmenuOpen);
		this.addEventListener('select', this._handleSelect);
		this.addEventListener('pointerdown', this._notePress, true);
		this.addEventListener('keydown', this._notePress, true);
		this.addEventListener('pointercancel', this._forgetPress, true);
		this.addEventListener('click', this._forgetPress);
		// The anchor's click reads the gesture marker before the document click
		// that spends it, so this listener goes first.
		this._anchorInvoker.setOverlay(this as unknown as InvokableOverlay);
		this._stopWatchingAnchor = watchTrigger(this._anchorInvoker, () =>
			this.anchorElement || !this.anchor ? null : document.getElementById(this.anchor));
		if (this._pointerGestureMarker) document.addEventListener('click', this._handleDocumentClick);
		if (this.hasUpdated) {
			this._watchAnchorPress();
			// Removed from the DOM while open, the popover closed without a
			// `toggle`: the anchor would still say open.
			this._resyncAnchorFromPopoverState();
		}
	}

	override willUpdate(): void {
		if (this.hasUpdated) return;
		// Read off the light DOM, which stands before the first render. Setting it
		// in `firstUpdated` asks for a second render from inside the first.
		this._updateEmptyState();
	}

	override firstUpdated(): void {
		// Initial header/footer detection: slotchange fires for later changes, but
		// content assigned before this covers the first render (slot exists on the
		// root only). Read off the slots, so not before the first render, and
		// deferred out of the update cycle for the same reason as above.
		queueMicrotask(() => {
			this._onHeaderSlotChange();
			this._onFooterSlotChange();
		});
		// Give the anchor its aria-haspopup before any interaction. Deferred a
		// microtask because an `anchor="id"` target may render after us; a later
		// anchor still gets seeded from `updated()`. Mirrors nldd-popover.
		Promise.resolve().then(() => this._syncAnchorPopupState(this._isOpen));
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._finishBlink?.();
		this._finishBlink = null;
		clearTimeout(this._announceResultsTimer);
		this._announceResultsTimer = 0;
		this._itemsObserver.disconnect();
		// Close any open child submenu before tearing down — the submenu is a
		// document-anchored popover and would otherwise outlive its parent.
		// The toggle listener wired in _handleSubmenuOpen still fires from
		// the hidePopover, but the cleanup below has not run yet so its
		// state-clear path is safe.
		if (this._activeSubmenu) {
			(this._activeSubmenu as HTMLElement).hidePopover?.();
		}
		this.removeEventListener('beforetoggle', this._handleBeforeToggle);
		this.removeEventListener('toggle', this._handleToggle);
		this._unwatchAnchorPress();
		this.removeEventListener('keydown', this._handleKeydown);
		this.removeEventListener('keyup', this._handleSpaceUp);
		this._spaceLink = null;
		this.removeEventListener('focusout', this._handleFocusOut);
		clearTimeout(this._tabbingTimer);
		this._tabbing = false;
		this.removeEventListener('mouseenter', this._handleMenuItemMouseenter, true);
		this.removeEventListener('mouseover', this._handleMouseover);
		this.removeEventListener('mousemove', this._handleHoverMove);
		this.removeEventListener('mouseleave', this._handleMouseleave);
		this.removeEventListener('menu-item-focused', this._handleMenuItemFocused);
		this.removeEventListener('submenu-open', this._handleSubmenuOpen);
		this.removeEventListener('select', this._handleSelect);
		this.removeEventListener('pointerdown', this._notePress, true);
		this.removeEventListener('keydown', this._notePress, true);
		this.removeEventListener('pointercancel', this._forgetPress, true);
		this.removeEventListener('click', this._forgetPress);
		document.removeEventListener('click', this._handleDocumentClick);
		this._stopWatchingAnchor?.();
		this._stopWatchingAnchor = null;
		// Defensive: the pointerdown + resize listeners are added on open
		// and removed on close, but if the menu is torn down mid-open we'd
		// otherwise leak the global listeners.
		document.removeEventListener('pointerdown', this._handleDocumentPointerdown, true);
		this._pointer.stopOutsideTap();
		window.removeEventListener('resize', this._handleWindowResize);
		this._cancelHoverOpen();
		this._safeTriangle.stop();
		if (this._typeaheadTimer !== null) {
			clearTimeout(this._typeaheadTimer);
			this._typeaheadTimer = null;
		}
		this._cleanupAutoUpdate?.();
		this._cleanupAutoUpdate = null;
	}

	// — Internal helpers ——————————————————————————————————————————————————————

	/** @internal Also for a field that adds an option of its own around these. */
	_getVisibleItems(): NLDDMenuItem[] {
		// Light-DOM querySelectorAll returns ALL menu-item descendants — items
		// inside nested submenus included. Filter to items that belong directly
		// to this menu (closest enclosing nldd-menu === this), so navigation
		// and highlight management stay scoped to one level at a time.
		const items = Array.from(
			this.querySelectorAll('nldd-menu-item:not([hidden]):not([disabled])')
		).filter(item => item.closest('nldd-menu') === this) as NLDDMenuItem[];
		return this._ranking.inOrder(items);
	}

	/** The best matches first, while filter() has something to sort on. */
	private _ranking = new MenuRanking(this);

	/** @internal The option of this menu whose text was typed in full. */
	_itemNamed(text: string, chosenValue?: string): NLDDMenuItem | null {
		const own = Array.from(this.querySelectorAll<NLDDMenuItem>('nldd-menu-item')).filter(item => item.closest('nldd-menu') === this);
		return itemNamed(own, text, chosenValue);
	}

	private _getFocusedIndex(items: NLDDMenuItem[]): number {
		return items.findIndex(item => item.hasAttribute('data-focused'));
	}

	private _clearHighlight(): void {
		if (this._blinkTimer) return;
		// Same scope rule as _getVisibleItems — only clear highlights on items
		// that belong directly to this menu. Light-DOM querySelectorAll would
		// otherwise also clear items inside nested submenus, silently
		// corrupting their highlight state.
		Array.from(this.querySelectorAll('nldd-menu-item'))
			.filter(item => item.closest('nldd-menu') === this)
			.forEach(item => item.removeAttribute('highlighted'));
	}

	private _setHighlight(target: NLDDMenuItem | null): void {
		if (this._blinkTimer) return;
		this._clearHighlight();
		const resolved = target ?? this._ranking.best(this._getVisibleItems());
		resolved?.setAttribute('highlighted', '');
	}

	/**
	 * Items that come, go, hide or show while the menu is open, such as a
	 * server's answer to a keystroke. Only its own: a submenu watches its items
	 * itself, and the `hidden` on groups and dividers is written by the menu.
	 */
	private _handleItemsChange(records: MutationRecord[]): void {
		const own = records.filter(({ type, target }) => (target as Element).closest('nldd-menu') === this
			&& (type === 'childList' || (target as Element).localName === 'nldd-menu-item'));
		if (own.length === 0) return;
		if (own.some((record) => record.type === 'childList')) this._claimItems();
		this._ranking.refresh();
		this._updateGroupVisibility();
		this._updateEmptyState();
		this._updateDividerVisibility();
		void this.reposition();
	}

	private _updateEmptyState(): void {
		// "Empty" means nothing is shown, not nothing is navigable. Disabled items
		// still render (grayed out), so a menu whose items are all disabled is not
		// empty.
		// _getVisibleItems() drops [disabled] for keyboard nav, so it must not
		// decide the empty state, or a fully-disabled menu wrongly shows it.
		const shown = Array.from(
			this.querySelectorAll('nldd-menu-item:not([hidden])'),
		).filter(item => item.closest('nldd-menu') === this);
		this._isEmpty = shown.length === 0 && this.variant !== 'popover';
	}

	/** True when the named slot has non-whitespace content. assignedNodes (not
	 * assignedElements) so a bare text header counts; whitespace-only formatting
	 * nodes don't. */
	private _slotHasContent(name: string): boolean {
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
		return (slot?.assignedNodes({ flatten: true }) ?? []).some(n =>
			n.nodeType === Node.ELEMENT_NODE
			|| (n.nodeType === Node.TEXT_NODE && (n.textContent?.trim() ?? '') !== ''),
		);
	}

	_onHeaderSlotChange(): void {
		this._hasHeader = this._slotHasContent('header');
	}

	_onFooterSlotChange(): void {
		this._hasFooter = this._slotHasContent('footer');
	}

	private _updateDividerVisibility(): void {
		// Only the default-slot children form the item flow. Named-slot children
		// (header / footer / empty) sit in their own regions, so exclude them from
		// divider adjacency, or a header would count as the "first child" and swallow
		// a following divider.
		const children = (Array.from(this.children) as Element[]).filter(el => !el.hasAttribute('slot'));
		children.forEach(el => {
			const tag = el.tagName.toLowerCase();
			if (tag === 'nldd-menu-divider') el.removeAttribute('hidden');
			if (tag === 'nldd-menu-group') {
				el.removeAttribute('data-no-bottom-divider');
				el.removeAttribute('data-no-top-divider');
			}
		});

		const visible = children.filter(el => !el.hasAttribute('hidden'));

		// Pass 1: hide redundant explicit dividers (first/last, adjacent to
		// another divider, adjacent to a group's auto-divider).
		visible.forEach((el, index) => {
			if (el.tagName.toLowerCase() !== 'nldd-menu-divider') return;
			const prevTag = visible[index - 1]?.tagName.toLowerCase();
			const nextTag = visible[index + 1]?.tagName.toLowerCase();
			const isFirst = index === 0;
			const isLast = index === visible.length - 1;
			if (
				isFirst || isLast
				|| prevTag === 'nldd-menu-divider'
				|| prevTag === 'nldd-menu-group'
				|| nextTag === 'nldd-menu-group'
			) {
				el.setAttribute('hidden', '');
			}
		});

		// Pass 2: determine group bottom-divider against the post-pass-1
		// visible set. Without this re-filter a group followed by an
		// explicit divider that pass 1 hid (e.g. because the divider is
		// last, or the items after it are hidden) would still see the
		// divider as its "next" sibling and keep the bottom border.
		const remaining = visible.filter(el => !el.hasAttribute('hidden'));
		remaining.forEach((el, index) => {
			if (el.tagName.toLowerCase() !== 'nldd-menu-group') return;
			// Top divider: suppress when the group is the first item. CSS
			// :first-child can't do this once a `header` slot makes the header div
			// the first light-DOM child (the group is then no longer :first-child),
			// so drive it from the filtered item flow instead.
			if (index === 0) {
				el.setAttribute('data-no-top-divider', '');
			}
			const nextTag = remaining[index + 1]?.tagName.toLowerCase();
			const isLast = index === remaining.length - 1;
			if (isLast || nextTag === 'nldd-menu-group') {
				el.setAttribute('data-no-bottom-divider', '');
			}
		});
	}

	/** @internal Focus to where the menu starts: its first item, or the first
	 *  control of a popover. */
	_focusStart(): void {
		const first = this.variant === 'popover' ? this._popoverStart() : this._getVisibleItems()[0];
		first?.focus();
	}

	/** The first control of the content of a popover: on a phone the button
	 *  back to its menu comes before it, and Shift+Tab reaches that. */
	private _popoverStart(): HTMLElement | undefined {
		return tabbablesIn(this).find((element) => !this.shadowRoot!.contains(element));
	}

	// — Public API ————————————————————————————————————————————————————————————

	/**
	 * Closes the menu and every menu it hangs in or opens: the whole stack, as
	 * a chosen item does. For a choice in a `popover`, which has no items to
	 * close it.
	 */
	public close(): void {
		this._collapseChain();
	}

	/**
	 * Filter items based on a query string.
	 *
	 * Matching items are kept visible. Non-matching items are hidden. Matching
	 * items receive `query=<query>` so their text bolds the non-typed
	 * remainder (predictive completion, the ARIA APG pattern for combobox).
	 * The best matches come first, within their group: the text itself, then what
	 * starts with it, then the rest.
	 *
	 * When the query is empty, all items are shown and `query` is cleared.
	 *
	 * With `hide: false` nothing is hidden and every item gets the `query`, for
	 * a list someone else already filtered, such as a server answering per
	 * keystroke. Those stay in the order they were given. Text without the query in
	 * it is shown as it is.
	 */
	public filter(query: string, { hide = true }: { hide?: boolean } = {}): void {
		setState(this, 'filtered', true);
		// A space after the last word is someone still typing.
		query = query.trim();
		this._pointerAtRest = true;
		const allItems = Array.from(this.querySelectorAll('nldd-menu-item')) as NLDDMenuItem[];
		allItems.forEach(item => {
			const matches = !hide || !query || this.filterFn(query, item);
			item.toggleAttribute('hidden', !matches);
			item.query = (matches && query) ? query : '';
		});
		this._updateGroupVisibility({ showAll: true });
		this._ranking.rankOn(hide ? query : '');
		this._setHighlight(null);
		this._updateEmptyState();
		this._updateDividerVisibility();
		if (this._isOpen) this.reposition();
		// This did for what it hid and showed what the observer does, so only
		// items that came or went are left to it.
		this._handleItemsChange(this._itemsObserver.takeRecords().filter(({ type }) => type === 'childList'));
	}

	/**
	 * Says how many options a listbox shows, or its empty text when it shows
	 * none, in the live region that is always there.
	 *
	 * The field that owns the listbox calls this after a keystroke and when
	 * options arrive, since only the field knows that a search happened: the
	 * menu cannot tell a filter from any other change to its items. The count
	 * waits until the options stop changing for a moment, so a screen reader
	 * hears the number you land on and not every one on the way. A closed menu
	 * says nothing, as it shows nothing.
	 *
	 * @internal Called by nldd-combo-box and nldd-token-field.
	 */
	_announceResults(): void {
		clearTimeout(this._announceResultsTimer);
		this._announceResultsTimer = window.setTimeout(() => {
			this._announceResultsTimer = 0;
			if (!this.isConnected || !(this._inline || this.matches(':popover-open'))) return;
			const count = Array.from(this.querySelectorAll('nldd-menu-item:not([hidden])'))
				.filter((item) => item.closest('nldd-menu') === this).length;
			let text: string;
			if (count === 0) {
				const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="empty"]');
				const own = (slot?.assignedNodes({ flatten: true }) ?? []).map((node) => node.textContent ?? '').join(' ').trim();
				text = own || this._resolvedEmptyText;
			} else {
				text = count === 1
					? this._t('components.menu.one-result-text')
					: this._t('components.menu.results-text', { count });
			}
			this._announce(text);
		}, ANNOUNCE_RESULTS_DELAY_MS);
	}

	/**
	 * Hide each nldd-menu-group that shows no items: a labeled heading above an
	 * empty section reads as broken. A group that shows items again comes back
	 * when the menu hid it, and with `showAll`, for filter(), in any case.
	 */
	private _updateGroupVisibility({ showAll = false }: { showAll?: boolean } = {}): void {
		this.querySelectorAll('nldd-menu-group').forEach(group => {
			if (!group.querySelector('nldd-menu-item:not([hidden])')) {
				if (!group.hasAttribute('hidden')) this._emptyGroups.add(group);
				group.setAttribute('hidden', '');
			} else if (showAll || this._emptyGroups.has(group)) {
				this._emptyGroups.delete(group);
				group.removeAttribute('hidden');
			}
		});
	}

	/**
	 * Move both focus and highlight to the next, previous, or first visible item.
	 */
	public focusItem(direction: 'next' | 'prev' | 'first'): void {
		if (this._blinkTimer) return;
		const items = this._getVisibleItems();
		if (items.length === 0) return;

		let targetIndex: number;

		if (direction === 'first') {
			targetIndex = 0;
		} else {
			const current = items.findIndex(item =>
				item.hasAttribute('highlighted') || item.hasAttribute('data-focused')
			);
			if (direction === 'next') {
				targetIndex = current === -1 ? 0 : current < items.length - 1 ? current + 1 : 0;
			} else {
				targetIndex = current === -1 ? items.length - 1 : current > 0 ? current - 1 : items.length - 1;
			}
		}

		this._pointerAtRest = true;
		items.forEach(item => item.removeAttribute('highlighted'));
		items[targetIndex].setAttribute('highlighted', '');
		items[targetIndex].focus();
	}

	/**
	 * Move the highlight to the next or previous visible item without moving focus.
	 * Useful when keyboard navigation should keep focus on the input.
	 */
	public moveHighlight(direction: 'next' | 'prev'): void {
		if (this._blinkTimer) return;
		const items = this._getVisibleItems();
		if (items.length === 0) return;

		const current = items.findIndex(item => item.hasAttribute('highlighted'));
		let next: number;

		if (direction === 'next') {
			next = current === -1 ? items.indexOf(this._ranking.best(items)!) : current < items.length - 1 ? current + 1 : 0;
		} else {
			next = current === -1 ? items.length - 1 : current > 0 ? current - 1 : items.length - 1;
		}

		this._pointerAtRest = true;
		items.forEach(item => item.removeAttribute('highlighted'));
		items[next].setAttribute('highlighted', '');
		// Focus stays with the consumer here (the combo-box keeps it in the input),
		// so the browser does not scroll along like it does on the focus path.
		// `block: 'nearest'` does the minimum: nothing when the item is already
		// visible, one row when stepping just past an edge, and all the way back
		// to the other end on wrap-around.
		items[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	/** @internal Starts the highlight on this item and opens the list on it, for
	 *  the chosen option of nldd-combo-box. Like moveHighlight it leaves focus. */
	_startAt(item: NLDDMenuItem): void {
		item.setAttribute('highlighted', '');
		this._scrollToItem(item);
	}

	/** Returns the currently highlighted item, or null if none. */
	public getHighlighted(): NLDDMenuItem | null {
		return this.querySelector('nldd-menu-item[highlighted]') as NLDDMenuItem | null;
	}

	/** Read a px-valued CSS custom property as a number. `parseFloat`
	 * keeps fractional pixels; an unset/NaN value falls back to 0. */
	private _cssPx(name: string): number {
		const v = parseFloat(getComputedStyle(this).getPropertyValue(name));
		return Number.isNaN(v) ? 0 : v;
	}

	/** Recalculate position and size relative to the anchor element. */
	public async reposition(): Promise<void> {
		const anchorEl = this._getAnchorEl();
		// The open state follows the toggle event, which WebKit and Gecko fire
		// after a last resize of the hidden menu: measured at no height, it fits
		// below anything, and that pass would leave its max-height behind.
		if (!anchorEl || !this._isOpen || !this.matches(':popover-open')) return;

		const viewportMargin = this._cssPx('--_menu-viewport-margin');

		// Cascade-mode submenus: shift up by the menu's own padding so the
		// first submenu item lines up vertically with the parent opener item.
		// Without this, the submenu's top edge aligns with the opener and the
		// inner padding pushes the first item down, leaving a visible step.
		const submenuPadding = (this._isSubmenu && !this._drillInMode)
			? this._cssPx('--_menu-padding')
			: 0;

		// Drill-in: pick the side from the available space around the anchor —
		// recomputed every reposition, but content-independent so a larger submenu
		// never changes it (no mid-chain jump). `flip` is content-dependent and WOULD
		// jump the stack when a bigger submenu doesn't fit, so it's dropped here;
		// `size` caps the height and the menu scrolls internally instead.
		// Re-resolving each time (vs freezing) keeps it following the anchor on
		// scroll and re-picking the roomiest side after a close + reopen. Cascade
		// keeps `flip` (submenus open beside the opener, content-fit matters there).
		// A menu without submenus has no stack to keep still: it keeps its side, and
		// goes below or above where neither side of the anchor has the width for it.
		const drillIn = this._drillInMode && (this._isSubmenu || this.querySelector('nldd-menu') !== null);
		const effectivePlacement = drillIn
			? this._resolveDrillInPlacement(anchorEl)
			: this.placement;

		// Beside the anchor only the width counts: `shift` moves the menu up or down.
		const beside = this._drillInMode && /^(left|right)/.test(effectivePlacement);

		const { x, y, placement } = await computePosition(anchorEl, this, {
			placement: effectivePlacement as Placement,
			middleware: [
				offset({ mainAxis: this.anchorOffset, alignmentAxis: -submenuPadding }),
				...(drillIn ? [] : [flip({ padding: viewportMargin, crossAxis: !beside, fallbackAxisSideDirection: beside ? 'end' : 'none' })]),
				shift({ padding: viewportMargin }),
				size({
					padding: viewportMargin,
					apply: ({ availableHeight }: { availableHeight: number }) => {
						this.style.setProperty('--_menu-max-height', `${availableHeight}px`);
					},
				}),
			],
		});

		Object.assign(this.style, {
			left: `${x}px`,
			top: `${y}px`,
		});
		this._opensAbove = placement.startsWith('top');
	}

	/** Whether the last position, after a flip, put the menu above its anchor. */
	private _opensAbove = false;

	// — Private handlers ——————————————————————————————————————————————————————

	/** The link item Space went down on, chosen when Space comes up on it. */
	private _spaceLink: HTMLAnchorElement | null = null;

	private _handleSpaceUp = (event: KeyboardEvent): void => {
		if (event.key !== ' ' || !this._spaceLink) return;
		const link = this._spaceLink;
		this._spaceLink = null;
		const root = link.getRootNode() as ShadowRoot;
		if (root.activeElement === link) link.click();
	};

	private _handleKeydown = (event: KeyboardEvent): void => {
		// A key in a popover submenu is the popover's: the menu around it leaves it.
		const inner = event.composedPath().find((node): node is NLDDMenu => node instanceof NLDDMenu);
		if (inner && inner !== this && inner.variant === 'popover') return;
		if (this.variant === 'popover') {
			this._handlePopoverKeydown(event);
			return;
		}
		// A Tab from a submenu is the submenu's: it leaves the chain at its edge.
		if (event.key === 'Tab' && (!inner || inner === this) && this._tabOut(event)) return;
		// Only a navigation menu closes on a Tab out; see _handleFocusOut.
		if (event.key === 'Tab' && this.variant === 'navigation') this._markTabbing();
		const items = this._getVisibleItems();
		if (items.length === 0) return;

		// keydown bubbles up the flat tree, so this handler fires on every
		// ancestor menu in the chain. Bail when focus belongs to a descendant
		// submenu — that submenu's own handler already processed the key, and
		// processing it here too would advance navigation an extra step per
		// ancestor (or close an extra level on Escape).
		const focusedDescendant = this.querySelector<NLDDMenuItem>('nldd-menu-item[data-focused]');
		if (focusedDescendant && focusedDescendant.closest('nldd-menu') !== this) return;

		const index = this._getFocusedIndex(items);

		switch (event.key) {
			case 'ArrowDown': {
				event.preventDefault();
				event.stopPropagation();
				const next = index === -1 ? 0 : index < items.length - 1 ? index + 1 : 0;
				items[next].focus();
				break;
			}
			case 'ArrowUp': {
				event.preventDefault();
				event.stopPropagation();
				const prev = index === -1 ? items.length - 1 : index > 0 ? index - 1 : items.length - 1;
				items[prev].focus();
				break;
			}
			case 'Home': {
				event.preventDefault();
				event.stopPropagation();
				items[0].focus();
				break;
			}
			case 'End': {
				event.preventDefault();
				event.stopPropagation();
				items[items.length - 1].focus();
				break;
			}
			case 'ArrowRight': {
				// Open the focused item's submenu if it has one. Mode-agnostic:
				// the parent menu's _handleSubmenuOpen handler routes to cascade
				// or drill-in based on viewport.
				const focused = items[index];
				if (focused?._hasSubmenu) {
					event.preventDefault();
					event.stopPropagation();
					focused._handleClick();
					// Focus the first item in the submenu once it's open.
					requestAnimationFrame(() => {
						this._activeSubmenu?._focusStart();
					});
				}
				break;
			}
			case 'ArrowLeft': {
				// In a submenu (cascade or drill-in): close it and return focus
				// to the parent item. On the root menu, ArrowLeft is a no-op.
				if (this._isSubmenu) {
					event.preventDefault();
					event.stopPropagation();
					const parentItem = this._parentItem;
					(this as HTMLElement).hidePopover();
					parentItem?.focus();
				}
				break;
			}
			case 'Escape':
				this._closeByEscape(event);
				break;
			case 'Enter':
				// An option has no button in it that takes Enter itself.
				if (items[index]?._isOption) {
					event.preventDefault();
					items[index].select();
				}
				break;
			default: {
				// Typeahead (ARIA APG menu pattern): typing a single printable
				// character jumps to the next item whose visible text starts
				// with it. Repeated presses cycle through matches.
				// Not in a navigation menu: there the letter keys are the screen
				// reader's, for moving through links and headings.
				// A Space that starts nothing is a choice, not a search.
				const choosing = event.key === ' ' && !this._typeaheadBuffer;
				if (this.variant !== 'navigation' && event.key.length === 1 && !choosing && !event.ctrlKey && !event.metaKey && !event.altKey) {
					this._handleTypeahead(event, items, index);
				}
				// Space chooses a button item, but on a link the browser scrolls
				// the page instead. In a menu of actions every item is chosen the
				// same way, so a link item takes Space as a click too: on keyup,
				// as a button does, so moving away before letting go chooses nothing.
				if (event.key === ' ' && !event.defaultPrevented && items[index]?._isOption) {
					event.preventDefault();
					items[index].select();
				} else if (event.key === ' ' && !event.defaultPrevented && this.variant !== 'navigation') {
					const link = items[index]?.shadowRoot?.querySelector<HTMLAnchorElement>('a.menu__item');
					if (link) {
						event.preventDefault();
						if (!event.repeat) this._spaceLink = link;
					}
				}
			}
		}
	};

	/** The keys of a popover: Escape and Tab. The rest belong to its content. */
	private _handlePopoverKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape') {
			this._closeByEscape(event);
			return;
		}
		if (event.key !== 'Tab') return;
		const anchor = this._getAnchorEl() as HTMLElement | null;
		if (!anchor || !(this as HTMLElement).matches(':popover-open')) return;
		this._markTabbing();
		const tabbables = tabbablesIn(this);
		const active = tabbables.findIndex((el) => el.matches(':focus-within'));
		const atEdge = event.shiftKey ? active <= 0 : active === tabbables.length - 1;
		if (!atEdge) return;
		if (this._isSubmenu) this._leaveChainByTab(event);
		else this._leaveByTab(event, anchor);
	}

	/**
	 * Tab past the last item, or Shift+Tab before the first, of a menu that
	 * hangs off a control. The menu lives in the top layer, often in `<body>`,
	 * so left to the browser that Tab goes on from the end of the document and
	 * skips everything after the control. It closes the menu and goes on from
	 * the control instead: to what follows it, or back to it. Past the edge of
	 * a submenu the whole chain closes and the focus goes on from the control of
	 * the root. Between the items the browser moves the focus.
	 */
	private _tabOut(event: KeyboardEvent): boolean {
		const anchor = this._getAnchorEl() as HTMLElement | null;
		if (!anchor || !(this as HTMLElement).matches(':popover-open')) return false;
		if (this._isSubmenu) {
			// Counted with all Tab reaches: on a phone the button back comes first.
			// A deeper level that is open counts for itself.
			const tabbables = tabbablesIn(this).filter((el) => menuAround(el) === this);
			const active = tabbables.findIndex((el) => el.matches(':focus-within'));
			if (active === -1 || active !== (event.shiftKey ? 0 : tabbables.length - 1)) return false;
			return this._leaveChainByTab(event);
		}
		const items = this._getVisibleItems();
		const index = items.findIndex((item) => item.matches(':focus-within'));
		if (index === -1 || index !== (event.shiftKey ? 0 : items.length - 1)) return false;
		this._leaveByTab(event, anchor);
		return true;
	}

	/** Closes the menu, with the focus back on the item a submenu hangs off, so
	 *  the user stays where they were in the chain, or on the control. */
	private _closeByEscape(event: KeyboardEvent): void {
		event.preventDefault();
		event.stopPropagation();
		(this as HTMLElement).hidePopover();
		const focusTarget = this._isSubmenu ? this._parentItem : (this._getAnchorEl() as HTMLElement | null);
		focusTarget?.focus();
	}

	/** Closes the menu and goes on from `anchor`, the control it hangs off: to
	 *  what follows it, or back to it with Shift+Tab. */
	private _leaveByTab(event: KeyboardEvent, anchor: HTMLElement): void {
		event.preventDefault();
		event.stopPropagation();
		const next = event.shiftKey ? anchor : nextTabbableAfter(anchor, this);
		(this as HTMLElement).hidePopover();
		(next ?? anchor).focus();
	}

	/** Tab past the edge of a submenu: every menu of the chain closes, and the
	 *  focus goes on from the control the root hangs off, as from the root.
	 *  Left to the browser, it went to the next item of the parent, or to the
	 *  page on a narrow screen, with the submenu still open. */
	private _leaveChainByTab(event: KeyboardEvent): boolean {
		const root = this._rootMenu;
		const anchor = root._getAnchorEl() as HTMLElement | null;
		if (!anchor) return false;
		event.preventDefault();
		event.stopPropagation();
		// Closed first: on a phone an open level stands in <body>, after the control.
		root._collapseChain();
		const next = event.shiftKey ? anchor : nextTabbableAfter(anchor, root);
		(next ?? anchor).focus();
		return true;
	}

	/**
	 * A navigation menu closes when focus leaves it, the way a disclosure in a
	 * site navigation does: Tab past the last link and the menu is gone, with
	 * nothing left open over the page. An action menu keeps its own rules.
	 *
	 * Only when focus goes somewhere, or when Tab took it. Without a target it
	 * is the window losing focus or a press on something that takes none, and
	 * light dismiss covers those. Tab past the last link of the page has no
	 * target either, though, and that one does leave the menu.
	 *
	 * A popover closes only when Tab takes the focus out. Safari passes over the
	 * buttons in it on Tab, so the popover cannot tell from its own controls
	 * when Tab goes past the last one.
	 */
	private _handleFocusOut = (event: FocusEvent): void => {
		this._spaceLink = null;
		if (this.variant !== 'navigation' && this.variant !== 'popover') return;
		if (!(this as HTMLElement).matches(':popover-open')) return;
		const next = event.relatedTarget as Node | null;
		if (this.variant === 'popover' && !this._tabbing) return;
		if (next ? this.contains(next) || this._isAnchor(next) : !this._tabbing) return;
		// A submenu that Tab leaves for a place outside its chain takes the chain along.
		if (this._isSubmenu && this._tabbing) {
			const root = this._rootMenu;
			const chain = [root, ...root._openChain.map((level) => level.submenu)];
			if (!next || !(chain.some((menu) => menu.contains(next)) || root._isAnchor(next))) {
				root._collapseChain();
				return;
			}
		}
		(this as HTMLElement).hidePopover();
	};

	private _markTabbing(): void {
		this._tabbing = true;
		clearTimeout(this._tabbingTimer);
		this._tabbingTimer = setTimeout(() => { this._tabbing = false; });
	}

	/**
	 * Whether focus went to the control that opens this menu. Closing here
	 * would hand the click that follows a closed menu, and it would open it
	 * again; the toggle on the anchor does the closing. The node arrives
	 * retargeted, so an anchor inside a shadow root shows up as its host.
	 */
	private _isAnchor(node: Node): boolean {
		const anchor = this._getAnchorEl();
		if (!anchor) return false;
		return node === anchor || anchor.contains(node) || (anchor.getRootNode() as ShadowRoot).host === node;
	}

	/** True from a Tab keydown until the focus change it causes has happened. */
	private _tabbing = false;
	private _tabbingTimer?: ReturnType<typeof setTimeout>;

	private _typeaheadBuffer = '';
	private _typeaheadTimer: number | null = null;
	/** Reset the typeahead buffer after this much idle time. 500ms is the
	 * common ARIA APG / OS convention: long enough to type a 2-3 char prefix
	 * comfortably, short enough that an unrelated later keystroke starts a
	 * fresh search. */
	private static readonly _TYPEAHEAD_RESET_MS = 500;

	/**
	 * ARIA APG typeahead: characters typed within 500ms accumulate into a
	 * buffer; the menu jumps to the first item whose text starts with the
	 * buffer (case-insensitive).
	 *
	 * Single-char buffer (first press or after reset) cycles through matches:
	 * repeated presses of the same letter step through every item starting
	 * with it. Multi-char buffer matches from the currently-focused item, so
	 * extending the prefix while the current item still matches keeps focus
	 * stable instead of jumping forward.
	 */
	private _handleTypeahead(event: KeyboardEvent, items: NLDDMenuItem[], currentIndex: number): void {
		// Extend (or seed) the buffer and (re)arm the reset timer.
		if (this._typeaheadTimer !== null) {
			clearTimeout(this._typeaheadTimer);
		}
		this._typeaheadBuffer += event.key.toLowerCase();
		this._typeaheadTimer = window.setTimeout(() => {
			this._typeaheadBuffer = '';
			this._typeaheadTimer = null;
		}, NLDDMenu._TYPEAHEAD_RESET_MS);

		// Single char → cycle past the current item; multi char → start AT the
		// current item so a still-matching prefix doesn't move focus.
		const start = this._typeaheadBuffer.length === 1 && currentIndex >= 0
			? currentIndex + 1
			: Math.max(0, currentIndex);

		for (let i = 0; i < items.length; i++) {
			const idx = (start + i) % items.length;
			if (items[idx].text.toLowerCase().startsWith(this._typeaheadBuffer)) {
				event.preventDefault();
				event.stopPropagation();
				items[idx].focus();
				return;
			}
		}
	}

	// A popover paints at its default position the instant it opens, before our async
	// Floating UI reposition runs — a visible flash in the wrong place. Clearing
	// `positioned` here (beforetoggle fires *before* the popover is shown) keeps it
	// hidden via CSS until `_handleToggle` re-sets it once placed.
	/**
	 * Tells every item below this menu which menu owns it.
	 *
	 * An item carries no menu role until this has run, so it has to run wherever
	 * the set of items can change: when the variant changes, when the menu
	 * opens, and for items that arrive while it is already open, such as with
	 * an answer of the server.
	 *
	 * Items that arrive in an `nldd-menu-group` cause no slotchange here, since
	 * they are assigned to the group's slot. The items observer covers those.
	 *
	 * The same pass gives the menu's own items one check-mark column when any of
	 * them is a checkbox or radio, so the text of every group starts at the same
	 * place. A submenu's items are its own and are left to it.
	 */
	public _claimItems = (): void => {
		// A submenu of a navigation menu is navigation too. Set before the
		// items are claimed, so they get one answer and not two.
		if (this.variant === 'navigation') {
			(Array.from(this.querySelectorAll('nldd-menu')) as NLDDMenu[]).forEach(menu => { menu.variant = 'navigation'; });
		}
		const items = Array.from(this.querySelectorAll('nldd-menu-item')) as NLDDMenuItem[];
		items.forEach(item => {
			item.menuVariant = this.variant;
		});
		(Array.from(this.querySelectorAll('nldd-menu-divider, nldd-menu-group')) as (NLDDMenuDivider | NLDDMenuGroup)[])
			.forEach(part => { part.menuVariant = this.variant; });
		const own = items.filter(item => item.closest('nldd-menu') === this);
		const checkColumn = this.variant === 'menu' && own.some(item => item.type === 'checkbox' || item.type === 'radio');
		own.forEach(item => {
			item.checkColumn = checkColumn;
			item.marksSelected = this._inline || this._withCheckMark;
		});
	};

	private _handleBeforeToggle = (event: Event): void => {
		if ((event as ToggleEvent).newState !== 'open') {
			settleClosedPopover(this);
			return;
		}
		clearClosedPopover(this);
		this._pointerAtRest = true;
		this.removeAttribute('positioned');
		// A listbox leaves focus on its control, and a submenu hands it to its
		// parent item, so only a root menu that takes focus gives it back.
		if (this.variant !== 'listbox' && !this._isSubmenu) this._focusReturn.remember(this._getAnchorEl());
	};

	/** Undoes what an open wired up: on its `toggle`, and when the popover
	 *  closed without one. */
	private _tearDownOpen(): void {
		// The offset belongs to the anchor that opened the menu, which sets
		// it again on every open; another anchor starts from 0.
		this.anchorOffset = 0;
		this._itemsObserver.disconnect();
		this._cleanupAutoUpdate?.();
		this._cleanupAutoUpdate = null;
		window.removeEventListener('resize', this._handleWindowResize);
		document.removeEventListener('pointerdown', this._handleDocumentPointerdown, true);
		this._pointer.stopOutsideTap();
		this._clearHighlight();
	}

	private _handleToggle = async (event: Event): Promise<void> => {
		const toggleEvent = event as ToggleEvent;
		this._isOpen = toggleEvent.newState === 'open';
		if (!this._isOpen) {
			this._forgetPress();
			clearClosedPopover(this);
		}

		// Sync the anchor's "is-expanded" state so an anchor button (or any
		// element exposing an `expanded` property) shows the active visual
		// while we're open. Skip menu-items as anchors — submenu openers
		// manage their own `_submenuOpen` lifecycle and don't have an
		// `expanded` prop. Also opt the anchor into menu/listbox semantics
		// via `popupType` when it supports it and the consumer hasn't
		// already chosen a value, so screen readers announce the role.
		this._syncAnchorPopupState(this._isOpen);

		if (toggleEvent.newState !== 'open') {
			this._tearDownOpen();
			this._focusReturn.restore(this);
			return;
		}

		this._updateGroupVisibility();
		this._updateDividerVisibility();
		this._clearHighlight();
		this._updateEmptyState();
		this._claimItems();
		this._itemsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

		// Flip measures the menu as it stands: the height left over from the last
		// open would make it fit on a side it does not fit on now.
		this.style.removeProperty('--_menu-max-height');
		await this.reposition();
		this.setAttribute('positioned', ''); // placed — reveal it (see _handleBeforeToggle)
		const anchorEl = this._getAnchorEl();
		if (anchorEl) {
			this._cleanupAutoUpdate = autoUpdate(anchorEl, this, () => this.reposition());
		}
		// Wired only while open so idle menus pay nothing and we don't
		// accidentally close other menus on the page during a resize or
		// during an unrelated pointerdown elsewhere.
		this._openWindowWidth = window.innerWidth;
		window.addEventListener('resize', this._handleWindowResize, { passive: true });
		// Capture so we run before the popover light-dismiss algorithm
		// processes the pointerdown — gives us a chance to redirect the
		// dismissal into a chain-close in drill-in mode.
		document.addEventListener('pointerdown', this._handleDocumentPointerdown, true);

		await this.updateComplete;
		// A listbox is the popup of a field, which leads its scrolling.
		if (this.variant !== 'listbox') {
			this._scrollToItem(this._getVisibleItems().find(item => item.hasAttribute('selected')));
			const keyboard = isKeyboardMode();
			const items = this._getVisibleItems();
			const first = this.variant === 'popover' ? this._popoverStart() : undefined;
			if (keyboard && first) {
				first.focus({ preventScroll: true });
			} else if (keyboard && items.length > 0) {
				const start = items.find(item => item.hasAttribute('selected')) ?? items[0];
				this._setHighlight(start);
				start.focus({ preventScroll: true });
			} else {
				const menu = this.shadowRoot?.querySelector<HTMLElement>('.menu');
				menu?.classList.toggle('is-pointer-focus', !keyboard);
				menu?.focus();
			}
		}
	};

	/**
	 * Opens on the current choice, one and a half items in from the edge on the
	 * anchor's side: close to the button, with the choices before it still in
	 * view. Only the menu's own scroller moves: `scrollIntoView` would scroll
	 * the page behind it as well.
	 *
	 * @internal Also called by nldd-combo-box.
	 */
	_scrollToItem(selected: NLDDMenuItem | undefined): void {
		const scroller = this.shadowRoot?.querySelector<HTMLElement>('.menu__scroller');
		if (!scroller || !selected || scroller.scrollHeight <= scroller.clientHeight) return;
		const item = selected.getBoundingClientRect();
		const area = scroller.getBoundingClientRect();
		const lead = item.height * 1.5;
		scroller.scrollTop += this._opensAbove
			? item.bottom - (area.top + scroller.clientHeight - lead)
			: item.top - (area.top + lead);
	}

	override render() {
		return menuTemplate.call(this, this._isEmpty, this.variant);
	}
}

if (!customElements.get('nldd-menu')) {
	customElements.define('nldd-menu', NLDDMenu);
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-menu': NLDDMenu;
		'nldd-menu-item': NLDDMenuItem;
		'nldd-menu-divider': NLDDMenuDivider;
		'nldd-menu-group': NLDDMenuGroup;
	}
}
