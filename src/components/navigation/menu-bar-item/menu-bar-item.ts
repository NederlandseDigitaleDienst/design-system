/**
 * Menu Bar Item Component (Lit + TypeScript)
 *
 * Interactive building block for use in a menu bar. Renders as an <a> (with
 * href) or a <button> (without href). Supports an icon, text, a disclosure
 * indicator, and an expandable popover through a slotted `<nldd-menu>` (or
 * another popover element).
 *
 * @element nldd-menu-bar-item
 * @keywords current
 * @attr {boolean} icon-only - Hide the text visually (always). The text then shows as a tooltip on hover and focus.
 * @attr {string} text - Text of the item
 * @attr {string} icon - Optional icon name (nldd-icon)
 * @attr {boolean} expandable - Show the disclosure icon and open the slotted `<nldd-menu>` on click. The control then says `aria-haspopup="menu"`, except for a menu with `variant="navigation"`: that is a list of links, so the control only says `aria-expanded`.
 * @attr {string} haspopup - aria-haspopup value (e.g. "menu", "dialog")
 * @attr {string} accessible-label - Override aria-label
 * @attr {string} current-type - aria-current value when current is true ('page', 'step', 'location', 'true'). Default: 'page'
 * @attr {'icon'|'text'} content-priority - Decides what stays visible in compact mode: 'icon' hides the text, 'text' hides the icon. A bar is compact on a narrow screen and also at 200% zoom on a desktop, so with 'icon' the text is gone there too and shows as a tooltip instead.
 * @attr {boolean} expanded - Whether the matching popover is open; sets aria-expanded on the button when expandable or haspopup is set. Tracked automatically for a slotted `<nldd-menu>`.
 * @attr {boolean} open - Whether the linked popover or menu is open
 * @attr {boolean} current - Mark as the active or current item
 * @attr {string} href - Optional link URL. Without href it renders as a button.
 * @attr {boolean} disabled - Turn interaction off. Avoid it where you can; the design guidelines say why.
 *
 * @fires select - On a click on a non-expandable button item (bubbles, composed)
 *
 * @slot icon - Takes the place of the icon: an `nldd-avatar` for the person who is signed in, for instance. It gets the size of an icon, and follows `content-priority` and `icon-only` as the icon does. Wins over `icon`.
 * @slot - Content of the expandable popover. Wrap items in an `<nldd-menu>` so
 *   this component does not have to duplicate the menu API (variant,
 *   accessible-label, translations, filterFn and so on). Event listeners on
 *   items work directly, because nothing is cloned anymore.
 */

import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { styleState } from '../../../utilities/element-state.js';
import { menuBarItemStyles } from './menu-bar-item.styles.js';
import { template } from './menu-bar-item.template.js';
import '../../content/icon/icon.js';
import '../../actions/menu/menu.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { OverlayInvoker, type InvokableOverlay } from '../../../utilities/overlay-invoker.js';

/**
 * Minimal typed interface for nldd-menu.
 * Double-cast (as unknown as) is required because querySelector returns Element,
 * and this custom element class is not registered in HTMLElementTagNameMap
 * for this component's compilation unit.
 */
interface PopoverMenu extends HTMLElement {
	anchorElement: Element | null;
	anchorOffset: number;
	showPopover(): void;
	hidePopover(): void;
}

@customElement('nldd-menu-bar-item')
export class NLDDMenuBarItem extends LitElement {
	static override styles = menuBarItemStyles;

	/** @internal Set by nldd-menu-bar and nldd-top-navigation-bar on a narrow
	 *  screen: turns on content-priority. No attribute: the styles read it as
	 *  `:state(compact)`. */
	@property({ attribute: false })
	compact = false;

	@property({ type: Boolean, attribute: 'icon-only', reflect: true })
	iconOnly = false;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	icon = '';

	@property({ type: Boolean, reflect: true })
	expandable = false;

	@property({ type: String })
	haspopup = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ reflect: true, attribute: 'current-type', converter: reflectNonDefault<'page' | 'step' | 'location' | 'date' | 'time' | 'true'>('page') })
	currentType: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' = 'page';

	@property({ reflect: true, attribute: 'content-priority', converter: reflectNonDefault<string>('') })
	contentPriority = '';

	@property({ type: Boolean, reflect: true })
	expanded = false;

	@property({ type: Boolean, reflect: true })
	current = false;

	@property({ type: String })
	href = '';

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/**
	 * Direct element reference to the popover this item invokes. The IDL-only
	 * counterpart to `popovertarget` that works across shadow boundaries.
	 * Set by `nldd-menu` when this item is wired up as the menu's anchor
	 * so the browser recognizes the inner button as the menu's invoker
	 * and excludes the click from popover light-dismiss.
	 */
	@property({ attribute: false })
	popoverTargetElement: Element | null = null;

	/**
	 * Action the browser performs when the inner button is clicked,
	 * mirroring the standard `popovertargetaction` attribute. The menu
	 * keeps this in sync with its open state (`'hide'` while open,
	 * `'show'` while closed), so the browser's native invoker action
	 * always matches the intent of the click without racing.
	 */
	@property({ attribute: false })
	popoverTargetAction: 'toggle' | 'show' | 'hide' = 'toggle';

	// ## Menu popover state

	private _menu: PopoverMenu | null = null;
	/** Opens and closes the slotted menu against this item. */
	private _invoker: OverlayInvoker = new OverlayInvoker(this, {
		open: (menu): void => {
			(menu as unknown as PopoverMenu).anchorOffset = -this._indicatorInset();
			menu.showPopover();
		},
	});
	private _menuToggleHandler: ((event: Event) => void) | null = null;
	/** Re-renders when the menu's variant changes, since that decides whether
	 *  the control promises a menu (aria-haspopup) or only says expanded. */
	private _menuVariantObserver: MutationObserver | null = null;

	// ## Lifecycle

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('pointerdown', this._handlePointerdown);
		this.addEventListener('click', this._handleClick);
		// Pre-render snapshot — if children are already in light DOM by the
		// time we connect, wire them now. (querySelector returns the DOM
		// node even before the custom element has upgraded; the toggle
		// listener attaches to the stable DOM node and survives upgrade.)
		this._wireMenu();
	}

	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		if (changed.has('compact')) styleState(this, 'compact', this.compact);
		// The bar keeps the current item out of its overflow menu.
		if (changed.has('current') && this.hasUpdated) {
			(this.parentElement?.closest('nldd-menu-bar') as { _currentChanged?: () => void } | null)?._currentChanged?.();
		}
	}

	override firstUpdated(): void {
		// Once the shadow is rendered the slot's slotchange has fired and we
		// have a definitive view of the projected content; re-wire as a
		// safety net for any consumer who slotted the menu after
		// connectedCallback but before the first render.
		this._wireMenu();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('pointerdown', this._handlePointerdown);
		this.removeEventListener('click', this._handleClick);
		this._unwireMenu();
	}

	/** @internal Whether the icon slot is filled, so the icon area and the icon-only rules follow it. */
	@state()
	_hasSlottedIcon = false;

	/** @internal */
	_onIconSlotChange = (e: Event): void => {
		this._hasSlottedIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
		// A derived state for the host's own CSS, never written back into `icon`.
		this.toggleAttribute('data-has-icon', this._hasSlottedIcon);
	};

	_onSlotChange = (): void => {
		// Re-wire when a consumer swaps the slotted <nldd-menu> at runtime.
		this._wireMenu();
	};

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		const focusable = this.shadowRoot?.querySelector<HTMLElement>('button, a');
		focusable?.focus(options);
	}

	// ## Helpers

	private _findMenu(): PopoverMenu | null {
		return this.querySelector('nldd-menu') as unknown as PopoverMenu | null;
	}

	private _wireMenu(): void {
		const menu = this._findMenu();
		if (menu === this._menu) return;
		this._unwireMenu();
		if (!menu) return;
		this._menu = menu;
		this._menuToggleHandler = (event: Event) => {
			const isOpen = (event as ToggleEvent).newState === 'open';
			this.expanded = isOpen;
		};
		menu.addEventListener('toggle', this._menuToggleHandler);
		this._invoker.setOverlay(menu as unknown as InvokableOverlay);
		this._menuVariantObserver = new MutationObserver(() => this.requestUpdate());
		this._menuVariantObserver.observe(menu, { attributes: true, attributeFilter: ['variant'] });
		this.requestUpdate();
	}

	private _unwireMenu(): void {
		if (this._menu && this._menuToggleHandler) {
			this._menu.removeEventListener('toggle', this._menuToggleHandler);
		}
		this._menuVariantObserver?.disconnect();
		this._menuVariantObserver = null;
		this._invoker.setOverlay(null);
		this._menu = null;
		this._menuToggleHandler = null;
	}

	// ## Event handlers

	private _handlePointerdown = (event: PointerEvent): void => {
		this._invoker.handlePointerdown(event);
	};

	private _handleClick = (event: Event): void => {
		// A click in the menu belongs to its item, not to this one: toggling here
		// would cancel the link of an item with `href`, and a router with it.
		const menu = this._findMenu();
		if (menu && event.composedPath().includes(menu)) return;

		if (this.disabled) {
			event.preventDefault();
			event.stopPropagation();
			return;
		}

		if (this.expandable && this._findMenu()) {
			event.preventDefault();
			this._invoker.handleClick(event as MouseEvent);
			return;
		}

		if (!this.href) {
			event.preventDefault();
			this.dispatchEvent(new CustomEvent('select', {
				bubbles: true,
				composed: true,
				detail: { item: this },
			}));
		}
	};

	// ## Menu popover

	/** How far the indicator stops short of the item's top and bottom, so the
	 *  menu can open against the indicator instead of against the item. */
	private _indicatorInset(): number {
		const item = this.shadowRoot?.querySelector('.menu-bar-item');
		if (!item) return 0;
		const inset = parseFloat(getComputedStyle(item, '::before').top);
		return Number.isNaN(inset) ? 0 : inset;
	}

	override render() {
		return template(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-menu-bar-item': NLDDMenuBarItem;
	}
}
