import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { iconStyles } from './icon.styles.js';
import { template } from './icon.template.js';
import { aliases } from './icon-aliases.js';
import { iconRegistry } from './icon-registry.js';
import { hasState, setState } from '../../../utilities/element-state.js';

export { aliases };

export const ICONS: string[] = [
	...iconRegistry.keys(),
	...Object.keys(aliases),
].sort();

export type IconSize = 'full' | 'inherit' | '16' | '20' | '24' | '28' | '32' | '40' | '44' | '48' | '56' | '64' | '80' | '96';

export type IconColor =
	/* Functional */
	| 'content' | 'secondary' | 'accent' | 'critical' | 'warning' | 'success'
	/* Descriptief — rijkskleuren */
	| 'lintblauw' | 'donkerblauw' | 'hemelblauw' | 'lichtblauw'
	| 'paars' | 'violet' | 'robijnrood' | 'roze'
	| 'rood' | 'oranje' | 'donkergeel' | 'geel'
	| 'donkerbruin' | 'bruin' | 'donkergroen' | 'groen' | 'mosgroen' | 'mintgroen';

/**
 * A customizable icon component that renders SVG icons from a predefined library.
 *
 * Icons are decorative by default: the host gets `aria-hidden="true"` automatically.
 * If you want the icon to be announced by assistive tech, set `aria-hidden="false"`
 * on the consumer side together with an `aria-label`.
 *
 * Sizing: the icon fills whatever sizes it: an `nldd-icon-cell`, a button, a
 * menu item. `size="full"` names that default explicitly. `size="inherit"` makes
 * it follow the surrounding text (1em), for an icon set inline in a sentence.
 * Any spacer-aligned number (16–96) pins a fixed dimension.
 *
 * Reach for `inherit` rather than a global `nldd-icon { width: 1em }` rule in
 * the consumer: such a rule wins over the component's own :host styling and so
 * also shrinks the icons that a cell or button was already sizing correctly.
 *
 * Color: by default the icon takes `--context-content-color`, the text color
 * that the surface, button, link or selected row around it passes on, as
 * `nldd-text` does. A parent of your own that sets `color` sets that context
 * too. Set `color` to one of the other functional semantics (`secondary`, `accent`, `critical`, `warning`, `success`), which
 * follow the surface as well, or a rijkskleur (`lintblauw`, `paars`, `groen`,
 * …). For a color the design system cannot know (the jacket
 * of a cable, a color someone picked), set `custom-color` to any CSS color.
 *
 * In dark mode the lines are a hairline thinner, because a light shape on a dark
 * surface looks heavier than the same shape the other way around.
 *
 * @element nldd-icon
 * @keywords pictogram, icoon
 *
 * @attr {string} color - Functional (`content`, the default, `secondary`, `accent`, `critical`, `warning`, `success`, the colors the surface passes on as `--context-content-*`) or rijkskleur (`lintblauw`, `donkerblauw`, `hemelblauw`, `lichtblauw`, `paars`, `violet`, `robijnrood`, `roze`, `rood`, `oranje`, `donkergeel`, `geel`, `donkerbruin`, `bruin`, `donkergroen`, `groen`, `mosgroen`, `mintgroen`).
 * @attr {string} custom-color - A color of its own, as any CSS color value ('#a90061', 'oklch(0.6 0.2 20)', 'var(--brand-cable-blue)'). For a color the design system cannot know. It wins over `color`.
 * @attr {string} size - `full` (the default) fills the container. `inherit` sizes the icon to the surrounding text (1em) and drops it onto that text's own line, for an icon set in a line of running text. Or a fixed spacer-aligned size in px (16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96).
 * @attr {boolean} tile - Draw the icon on a tile, a filled square. `color` and `custom-color` then paint the tile and the glyph takes the contrasting color, and `size` measures the tile: the glyph is four fifths of it. The corner is the tile times `--semantics-tiles-corner-ratio`, as on an organization `nldd-avatar` and `nldd-keyboard-shortcut`: square by default.
 * @attr {string} icon - The name of the icon to display. The same attribute every other component that renders an icon takes. Prefer an alias that names what the icon means here (`microphone-off`, `info`, `new-account`) over the name of the drawing; both show the same icon.
 *
 * @example
 * ```html
 * <nldd-icon icon="heart"></nldd-icon>
 * <nldd-icon
 * 	icon="trash"
 * 	size="24"
 * 	color="critical"
 * ></nldd-icon>
 * <nldd-icon
 * 	icon="leaf"
 * 	size="32"
 * 	color="mosgroen"
 * ></nldd-icon>
 * <nldd-icon
 * 	icon="circle-filled"
 * 	size="16"
 * 	custom-color="#3b82f6"
 * ></nldd-icon>
 * ```
 */
@customElement('nldd-icon')
export class NLDDIcon extends LitElement {
	static override styles = iconStyles;

	@property({ reflect: true, converter: reflectNonDefault<IconColor>('content') })
	color: IconColor = 'content';

	/** Handed to the styles as a custom property rather than read from the
	 *  attribute in CSS: `attr()` with a type is not available everywhere yet,
	 *  and this keeps one code path. */
	@property({ reflect: true, attribute: 'custom-color', converter: reflectNonDefault<string>('') })
	customColor = '';

	@property({ reflect: true, converter: reflectNonDefault<IconSize>('full') })
	size: IconSize = 'full';

	/**
	 * Draw the icon on a tile, a filled square, instead of on its own.
	 *
	 * It turns the color question around: `color` and `custom-color` paint the
	 * tile, and the glyph takes whatever contrasts with it. That pair is the
	 * reason this is an option here rather than a tile a consumer builds around
	 * an icon, because a hand-picked pair is the part nobody can check by eye.
	 *
	 * `size` then measures the tile, so the same size renders a smaller glyph
	 * with `tile` than without: four fifths of it.
	 */
	@property({ type: Boolean, reflect: true })
	tile = false;

	@property({ type: String })
	icon = 'circle-dashed';

	@state()
	private _iconSvg: string | null = null;

	override connectedCallback(): void {
		super.connectedCallback();
		if (!this.hasAttribute('aria-hidden')) {
			this.setAttribute('aria-hidden', 'true');
		}
		this._iconSvg = this._loadIcon(this.icon);
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('icon') && this.icon) {
			this._iconSvg = this._loadIcon(this.icon);
		}
		if (changedProperties.has('customColor')) {
			if (this.customColor) this.style.setProperty('--_icon-custom-color', this.customColor);
			else this.style.removeProperty('--_icon-custom-color');
		}
	}

	private _wasUnknown = false;

	/** A name set on a button ends up here, in a shadow root the checks stay out of. */
	private _syncHosts(): void {
		if (!import.meta.env?.DEV) return;
		let root = this.getRootNode();
		while (root instanceof ShadowRoot && root.host.localName.startsWith('nldd-')) {
			setState(root.host as HTMLElement, 'unknown-icon', hasState(root, 'unknown-icon'));
			root = root.host.getRootNode();
		}
	}

	private _loadIcon(name: string): string | null {
		const resolvedName = aliases[name] ?? name;
		const svg = iconRegistry.get(resolvedName);

		setState(this, 'unknown-icon', !svg);
		if (!svg || this._wasUnknown) this._syncHosts();
		this._wasUnknown = !svg;
		return svg ?? null;
	}

	override render() {
		return template(this._iconSvg);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-icon': NLDDIcon;
	}
}
