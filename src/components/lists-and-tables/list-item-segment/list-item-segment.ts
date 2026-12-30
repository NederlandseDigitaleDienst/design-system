import { LitElement } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { isPointerMode } from '../../../utilities/input-modality.js';
import { listItemSegmentStyles } from './list-item-segment.styles.js';
import { template, type ListItemSegmentControl } from './list-item-segment.template.js';
import type { ListContext, NLDDList } from '../list/list.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { downloadLinkHintKey, markDownloadTarget } from '../../../utilities/link-hint.js';
import { nlddListItemSegmentTranslations } from './list-item-segment.i18n.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { PressFeedback } from '../../../utilities/press-feedback.js';
import { anchorPopoverTarget, popoverTargetOf } from '../../../utilities/overlay-invoker.js';

export type ListItemSegmentWidth = 'fit-content' | 'full';

/**
 * A segment inside an `nldd-list-item`: it groups a run of cells
 * and makes just that run clickable. Use it when a row needs more than one
 * segment: a tree row whose chevron expands while the label toggles a checkbox,
 * or a row that navigates with a separate button beside it.
 *
 * Put it in the row where its cells would go: the item has one flat slot, and a
 * segment takes the place of the cells it covers. Where the divider
 * starts or stops is marked on the cells themselves (`divider-start` /
 * `divider-end`), not by the slot a segment sits in.
 *
 * A row is EITHER row-level interactive (`href` / `button` / `checkbox` on the
 * `nldd-list-item`) OR segmented (one or more of these). Both at once nests
 * a control inside a control, which is invalid HTML; the item DEV-warns.
 *
 * Unlike the row-wide action this does not bleed outward: a segment sits
 * between siblings, so an outward inset would overlap them. It owns its inline
 * padding and never drops below the row's control size, so an icon-only one still
 * meets the WCAG 2.5.8 target size. Do not add spacer cells inside it for room
 * or hit area, because that doubles the space.
 *
 * In a `type="listbox"` list the segment renders as a plain container (no
 * control, not focusable) and DEV-warns: an `option` may not contain
 * interactive descendants. The cells render unchanged, so nothing shifts.
 *
 * @element nldd-list-item-segment
 * @keywords current
 *
 * @attr {'fit-content'|'full'} width - `full` lets the segment grow to fill the row (default: 'fit-content')
 * @attr {boolean} button - Renders the segment as a `<button>`. Last of the three: `href` and `checkbox` both win over it.
 * @attr {boolean} checkbox - Makes the segment a `role="checkbox"` control. Wins over `button`, loses to `href`.
 * @attr {boolean} expandable - The segment opens something, also while it is closed: without `expanded` it says "collapsed" instead of nothing. This is how markup writes a closed disclosure, since an attribute can only be there or not.
 * @attr {boolean} disclosure - Marks the segment as the row's disclosure control: `aria-expanded` comes from the parent item's `expanded`, so the state lives in one place. A slotted `nldd-icon-cell` rotates a quarter turn while the row is open, as a `chevron-right` before the row's content does in a tree; a `chevron-down` flips to point up, as on every other disclosure, which suits a chevron at the end of the row
 * @attr {'menu'|'listbox'|'dialog'|'tree'|'grid'} popup-type - Type of popup this segment opens: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid'. Becomes aria-haspopup on the control and makes aria-expanded permanent, so a row of identical "more" segments says what it opens before anything is open. An nldd-menu or nldd-popover anchored here sets it itself from the first render.
 * @attr {string} popovertarget - ID of a popover this segment toggles, looked up in the tree of the segment; the inner button gets the element. The IDL counterparts `popoverTargetElement` and `popoverTargetAction` work across shadow boundaries, as on nldd-icon-button. An nldd-menu or nldd-popover it points at is also positioned against this control, so it needs no `anchor`.
 * @attr {string} accessible-label - Accessible name for the control. Set it when the segment holds only an icon, or when the cell text does not describe the action.
 * @attr {'page'|'step'|'location'|'date'|'time'|'true'} current-type - The `aria-current` value of a `current` segment (default 'page'). Use 'location' for a table of contents, whose rows point at sections of the page you are on.
 * @attr {boolean} checked - Checked state of a `checkbox` segment; it toggles on activation
 * @attr {boolean} expanded - Disclosure state, reflected as `aria-expanded` on the control, and painted: the segment stays lit a step above hover for as long as what it opened is on screen, so a menu reads as hanging off this row rather than floating over the list. Set it on the segment that opens something (a tree row's chevron, a menu). Leave it off entirely when the segment discloses nothing: an absent attribute emits no aria-expanded.
 * @attr {boolean} current - Marks the segment as the current one, with `aria-current` set to `current-type`. The row it sits in paints itself as the current row from it, so on a segmented row this is the only place it has to be set.
 * @attr {string} href - Renders the segment as an `<a>` with this URL. Wins over `checkbox` and `button`.
 * @attr {string} target - Link target forwarded to the `<a>`; only applies with `href`. With '_blank' a visually hidden "opent in nieuw tabblad" announcement is added. An `href` to another origin than the page (another website, a subdomain too) adds a visually hidden "andere website", in one sentence with the new-tab announcement when both apply; there is no way to switch it off. With `accessible-label` the hint goes into the label.
 * @attr {string} rel - Link rel forwarded to the `<a>`, only with `href`; with target '_blank', 'noopener noreferrer' is added to whatever you set
 * @attr {string} download - Saves the file the link points at instead of opening it; only used with href. Without a value the browser takes the name from the URL, with one that is the file name. A browser ignores it for a URL on another origin and opens the file there. Adds a visually hidden "downloadt bestand" for screen readers. Leave `target` off: a download opens no tab.
 * @attr {boolean} disabled - Switches the segment off: a `button` or `checkbox` segment stops responding and dims, a `href` segment gets `aria-disabled` and its click is blocked (a link cannot be disabled natively). The arrow keys skip a row whose only segment is off.
 *
 * Divider markers, set on a CELL inside the segment rather than on the segment itself:
 * @childattr {boolean} divider-start - The row's divider starts at this cell instead of at its first text or title cell.
 * @childattr {boolean} divider-end - The row's divider stops after this cell.
 *
 * @slot - The cells that belong to this segment
 *
 * @fires change - On a `checkbox` segment after it toggles; detail: { checked: boolean }
 */
@customElement('nldd-list-item-segment')
export class NLDDListItemSegment extends withTranslations(LitElement, nlddListItemSegmentTranslations) {
	static override styles = [listItemSegmentStyles];

	@property({ reflect: true, converter: reflectNonDefault<ListItemSegmentWidth>('fit-content') })
	width: ListItemSegmentWidth = 'fit-content';

	@property({ type: Boolean, reflect: true })
	button = false;

	@property({ type: Boolean, reflect: true })
	checkbox = false;

	/**
	 * The segment opens something, also while it is closed. Without it an absent
	 * `expanded` means "discloses nothing", and `false` can only be set as a
	 * property, which a framework that writes attributes cannot do.
	 */
	@property({ type: Boolean, reflect: true })
	expandable = false;

	/**
	 * Marks this segment as the row's disclosure control: it takes `aria-expanded`
	 * from the parent item's `expanded` instead of its own. Use it on a tree row's
	 * chevron, so the open/closed state is written once (on the row, where it also
	 * drives the children group) rather than kept in step in two places.
	 *
	 * A slotted `nldd-icon-cell` turns with that state, without any consumer
	 * CSS: a `chevron-right` a quarter, so it points down while the row is open,
	 * and a `chevron-down` half, so it points up.
	 */
	@property({ type: Boolean, reflect: true })
	disclosure = false;

	/**
	 * Type of popup this segment opens: 'menu' | 'listbox' | 'dialog' | 'tree' |
	 * 'grid'. Becomes aria-haspopup on the control and makes aria-expanded
	 * permanent, so a row of identical "more" segments announces what it opens
	 * before anything is open. An nldd-menu or nldd-popover anchored here sets it
	 * itself from the first render.
	 */
	@property({ attribute: 'popup-type', reflect: true })
	popupType?: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid';

	/** ID of a popover this segment toggles; forwarded to the inner button. */
	@property({ reflect: true })
	popovertarget?: string;

	/**
	 * Direct element reference to that popover, for one living in another tree
	 * (an nldd-menu reparented to the body). IDL-only, like the counterpart on
	 * nldd-icon-button, so the browser still treats this segment's button as the
	 * popover's invoker.
	 */
	@property({ attribute: false })
	popoverTargetElement: Element | null = null;

	/** Action the browser performs on click, mirroring popovertargetaction. */
	@property({ attribute: false })
	popoverTargetAction: 'toggle' | 'show' | 'hide' = 'toggle';

	@property({ attribute: 'accessible-label' })
	accessibleLabel = '';

	/** The `aria-current` value of a current segment; see nldd-list-item's `current-type`. */
	@property({ reflect: true, attribute: 'current-type', converter: reflectNonDefault<'page' | 'step' | 'location' | 'date' | 'time' | 'true'>('page') })
	currentType: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' = 'page';

	@property({ type: Boolean, reflect: true })
	checked = false;

	/** Undefined (attribute absent) means "discloses nothing", no aria-expanded is emitted, unless the segment is `expandable`. */
	@property({ type: Boolean, reflect: true })
	expanded?: boolean;

	@property({ type: Boolean, reflect: true })
	current = false;

	@property({ reflect: true })
	href?: string;

	@property({ reflect: true })
	target?: string;

	@property({ reflect: true })
	rel?: string;

	/** Saves the file instead of opening it; only used when href is set. Empty
	 *  for the name from the URL, a name to save it under. */
	@property({ type: String })
	download: string | undefined = undefined;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** Set by the parent nldd-list-item, mirroring its list's type. */
	@state()
	_parentType = 'list';

	/** Set by the parent row when the list runs roving-tabindex navigation:
	 *  true makes this segment a tab stop within the current row, false keeps it
	 *  out of the tab order. Undefined leaves the native control alone. */
	@state()
	_tabbable?: boolean;

	/** Set by the parent nldd-list-item on a `disclosure` segment: the row's own
	 *  expanded state, which this segment announces. */
	@state()
	_rowExpanded?: boolean;

	@query('.list-item-segment')
	private _control?: HTMLElement;

	override connectedCallback() {
		super.connectedCallback();
		this.addEventListener('focusin', this._handleFocusIn);
		this.addEventListener('focusout', this._handleFocusOut);
		this.addEventListener('click', this._handleClick);
		// The release is watched on the window rather than here: a button let go
		// outside the segment fires nowhere near it, and the press feedback would
		// stay on.
		this.addEventListener('pointerdown', this._onPointerDown);
		this.addEventListener('mousedown', this._onMouseDown);
		// Moved in the DOM: the disconnect let go of the overlay, and nothing
		// renders again to take it back.
		if (this.hasUpdated) anchorPopoverTarget(this, popoverTargetOf(this, this.popovertarget, this.popoverTargetElement));
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		anchorPopoverTarget(this, null);
		this.removeEventListener('focusin', this._handleFocusIn);
		this.removeEventListener('focusout', this._handleFocusOut);
		this.removeEventListener('click', this._handleClick);
		this.removeEventListener('pointerdown', this._onPointerDown);
		this.removeEventListener('mousedown', this._onMouseDown);
		this._clearPressed();
	}

	override firstUpdated() {
		const list = this.closest<NLDDList>('nldd-list');
		if (list) this._listContext = { appearance: list.appearance, type: list.type };
	}

	/** @internal Set by the parent nldd-list-item, so a runtime type switch tracks. */
	set _listContext(context: ListContext) {
		this._parentType = context.type;
	}

	/** Whether the consumer asked for an interactive segment at all. */
	private get _wantsControl(): boolean {
		return Boolean(this.href) || this.button || this.checkbox;
	}

	/**
	 * Whether a press lights the segment. In a listbox the row is the option and
	 * every segment presses with it; elsewhere a segment without a link, button
	 * or checkbox does nothing when pressed, so it shows nothing either.
	 */
	private get _pressable(): boolean {
		return this._parentType === 'listbox' || this._wantsControl;
	}

	get _controlType(): ListItemSegmentControl {
		if (this._parentType === 'listbox' || !this._wantsControl) return 'plain';
		if (this.href) return 'link';
		if (this.checkbox) return 'checkbox';
		return 'button';
	}

	private _handleClick = (e: Event) => {
		// A disabled <button> never gets here, but a link does: there is no such
		// thing as a disabled <a>, so the segment stops the navigation itself.
		if (this.disabled) {
			e.preventDefault();
			e.stopPropagation();
			return;
		}
		// Before the browser's own toggle, which runs after this listener: a
		// popover rendered after the segment was not there on its last render.
		if (this._control instanceof HTMLButtonElement) {
			this._control.popoverTargetElement = popoverTargetOf(this, this.popovertarget, this.popoverTargetElement);
			anchorPopoverTarget(this, this._control.popoverTargetElement);
		}
		// Safari and Firefox on Mac don't focus buttons on click. Force focus so
		// the :focus-visible styling below stays reliable.
		this._control?.focus();
		if (this._controlType !== 'checkbox') return;
		if (!e.composedPath().includes(this._control as EventTarget)) return;
		this.checked = !this.checked;
		this.dispatchEvent(new CustomEvent('change', {
			detail: { checked: this.checked },
			bubbles: true,
			composed: true,
		}));
	};

	private _handleFocusIn = () => {
		// Safari treats the programmatic focus above as focus-visible. Mark
		// pointer-originated focus so the CSS can suppress the ring; if JS fails
		// the class is never set and the ring shows — accessible by default.
		this._control?.classList.toggle('is-pointer-focus', isPointerMode());
	};

	private _handleFocusOut = () => {
		this._control?.classList.remove('is-pointer-focus');
	};

	/**
	 * Safari moves focus to the body on mousedown and only puts it on a button
	 * when the mouse comes up, so a row whose paint follows the focus in it
	 * flickers back to its resting state for as long as you hold the button
	 * down. Preventing the default stops that hand-off; we set the focus
	 * ourselves in the pointerdown above, and the click still fires.
	 */
	private _onMouseDown = (e: MouseEvent) => {
		if (e.button > 0 || this.disabled || !this._pressable) return;
		e.preventDefault();
	};

	private _onPointerDown = (e: PointerEvent) => {
		if (e.button > 0 || this.disabled || !this._pressable) return;
		this._pressFeedback.start(e);
		window.addEventListener('pointerup', this._clearPressed);
		window.addEventListener('pointercancel', this._clearPressed);
		// Safari does not focus a <button> on click, so a row whose paint follows
		// the focus in it (see nldd-list-item's current rules) would stay unlit
		// there while every other browser lights up. Focusing on the press makes
		// the three browsers agree; the ring stays hidden because this is a
		// pointer focus, which .is-pointer-focus already marks.
		this._control?.focus({ preventScroll: true });
	};

	private _pressFeedback = new PressFeedback(() => this._control);

	private _clearPressed = () => {
		window.removeEventListener('pointerup', this._clearPressed);
		window.removeEventListener('pointercancel', this._clearPressed);
		this._pressFeedback.clear();
	};

	/** Delegates focus to the inner control so consumers needn't reach into shadow DOM. */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this._control?.focus(options);
	}

	/** The open state has to reach the styles, and it lives in a property (the
	 *  row's, for a disclosure segment) that CSS cannot see. A host class is the
	 *  hook, the same mechanism nldd-list already uses for .is-boxed / .is-first. */
	override updated() {
		anchorPopoverTarget(this, popoverTargetOf(this, this.popovertarget, this.popoverTargetElement));
		this.classList.toggle('is-expanded', this._resolvedExpanded === true);
	}

	/** The state the control announces: the row's for a disclosure segment, and
	 *  "collapsed" rather than nothing for an `expandable` one. */
	private get _resolvedExpanded(): boolean | undefined {
		if (this.disclosure) return this._rowExpanded;
		return this.expandable ? this.expanded === true : this.expanded;
	}

	override render() {
		const hintKey = this._controlType === 'link' ? downloadLinkHintKey(this.href, this.target, this.download) : null;
		if (this._controlType === 'link') markDownloadTarget(this, this.download, this.target);
		return template(
			this._controlType,
			this.href,
			this.target,
			this.rel,
			this.download,
			this.checked,
			this._resolvedExpanded,
			this.current ? this.currentType : undefined,
			this.disabled,
			this.accessibleLabel,
			this._tabbable === undefined ? undefined : (this._tabbable ? '0' : '-1'),
			this.popupType,
			popoverTargetOf(this, this.popovertarget, this.popoverTargetElement),
			this.popoverTargetAction,
			hintKey ? this._t(`components.list-item-segment.${hintKey}`) : '',
		);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-list-item-segment': NLDDListItemSegment;
	}
}
