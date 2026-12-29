/**
 * Nederlandse Digitale Dienst Step Cell Component (Lit + TypeScript)
 *
 * A cell that draws steps under each other in an `nldd-list`: a vertical track
 * with a dot per row, colored by how far along each step is. It is the vertical
 * counterpart of `nldd-step-bar`, with the same `status` values. Other systems
 * call this a stepper, a progress list or a timeline. The row's block padding
 * belongs to the cell itself (via `--context-cell-padding-block`), so the line
 * spans the cell's own box edge to edge and consecutive steps connect without
 * gaps.
 *
 * By default the dot is small and empty, for steps without a number, such as
 * the moments in the history of a case. With `size="md"` it grows big enough
 * for a number or an icon. The size belongs to the lane rather than to the
 * content: every dot in a list is the same size, or the track would jump.
 *
 * The dot says how far along a step is in color and shape only, so the cell
 * also says it in words, as hidden text in front of the row: "Afgerond",
 * "Huidige stap" or "Nog te doen", the same words as `nldd-step-bar`. A screen
 * reader then hears "Afgerond, Je woning" for a link row, and the row needs no
 * visible status of its own. Set `accessible-label` for a row where another
 * word fits, such as "Afgewezen", and `decorative` where the word adds
 * nothing: the row shows the status as text, or the rows are events and not
 * steps. What stands in the dot, `text`, `icon` or what is slotted, is hidden
 * from assistive tech: the list already says where a row is. A `level="none"`
 * row is not a step and says nothing.
 *
 * @element nldd-step-cell
 * @keywords current
 * @related nldd-step-bar
 * @attr {'major' | 'minor' | 'none'} level - What stands in the lane: a whole dot (`major`, the default), a smaller one for a row that belongs under the one above it (`minor`), or nothing at all (`none`) for a row that carries what a step holds rather than being a step. A `none` row keeps its `size` and its `status`, so it stays in the same lane and the track runs on in the right color
 * @attr {'past' | 'current' | 'future'} status - How far along this row is (default 'past'); the same values as `nldd-step-bar-item`. It colors the dot and the track around it: covered above where you are, still ahead below
 * @attr {'sm' | 'md'} size - How wide the lane is and so how big the dot: `sm` (default, 16px) for steps without a number, `md` (24px) where a number or an icon has to fit. Every row in one list takes the same size, or the track jumps
 * @attr {'auto' | 'top' | 'bottom' | 'both' | 'none'} line - Which halves of the track you have covered, when `status` and `direction` get it wrong (default 'auto', which is what those two say). The halves you name are drawn as covered and the other one as still ahead, so `none` covers neither. Which halves are drawn at all stays with `position`, except that naming a half draws it: `line="both"` on a `first` row draws one above too. A row that opens a group of its own is the case for `both`, since the going carries on below it. A `level="none"` row has one line rather than two halves, and no point where a fill could change over, so there the status colors the whole of it and `line` overrules the whole of it. On a `current` row that leans the way the timeline runs: what belongs to a point usually comes after it, so going `down` the stretch reads as still ahead and going `up` as behind you
 * @attr {'top' | 'center' | 'bottom'} vertical-alignment - Where the dot stands in the row (default 'center'). `top` puts it against the row's top padding and `bottom` against its bottom padding, as a whole dot would stand, so a `minor` dot lines up with a `major` one. To line it up with what stands beside it, such as the first line of a text cell or a title, use `marker-offset`. The track runs to the middle of the dot either way, so consecutive rows still connect
 * @attr {'down' | 'up'} direction - The direction the timeline moves forward in: `down` (default) puts the past above, `up` below. Only the current step has half a track, so this only has an effect there
 * @attr {string} marker-offset - How far below the top of the row's content the middle of the dot stands, as a CSS length or a percentage of the content's height: `0%` is its top, `50%` its middle and `100%` its bottom. For a row whose first line is not as high as a whole dot, such as a large title beside it: half the height of that line puts the dot beside it. Measured after the row's padding, so it stays right when `size` changes that padding. Prefer `rem` over `px`, so the dot moves along when someone sets a larger font size in the browser. Wins over `vertical-alignment`; an invalid value falls back to it and says so in development
 * @attr {'first' | 'between' | 'last' | 'only'} position - Place of the row in the list as it stands on screen (default 'between'): decides whether the line continues above the dot, below it, or on both sides. `first` is the top row and only has a line below, `last` the bottom row and only has a line above, also with `direction="up"`: position is about where the row stands, `direction` about which way time runs. `only` is the single row in the series and gets a line on neither side: a track of one dot leads nowhere. On a `level="none"` row, which is nothing but line, `only` leaves it out altogether: the track ends above it
 * @attr {string} text - Number or short text in the dot
 * @attr {string} icon - Icon name in the dot; wins over `text`
 * @attr {string} accessible-label - What assistive tech hears in front of the row instead of the status, such as "Afgewezen" for a step that ended another way than its `status` says
 * @attr {boolean} decorative - Leaves out the words in front of the row; the dot and the track stay. For a timeline of events such as news, which are not steps, and for a row that shows its status as text. Not for steps without such a text: then only the color says how far along they are
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch. Sets the status that assistive tech hears
 *
 * @slot - Custom content in the dot (an alternative to `text` and `icon`)
 */
import { LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ReorderHandleMixin } from '../../../../utilities/reorder-handle-mixin.js';
import { customElement } from '../../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../../utilities/attribute-reflect.js';
import { VisibilityMixin } from '../../../../utilities/visibility-mixin.js';
import { stepCellStyles } from './step-cell.styles.js';
import { stepCellTemplate } from './step-cell.template.js';
import '../../../content/icon/icon.js';
import { setState } from '../../../../utilities/element-state.js';
import { withTranslations } from '../../../../utilities/translations-mixin.js';
import { nlddStepCellTranslations } from './step-cell.i18n.js';

type Status = 'past' | 'current' | 'future';
type Size = 'sm' | 'md';
type Level = 'major' | 'minor' | 'none';
type Direction = 'down' | 'up';
type Position = 'first' | 'between' | 'last' | 'only';
type Line = 'auto' | 'top' | 'bottom' | 'both' | 'none';
type VerticalAlignment = 'top' | 'center' | 'bottom';

const CSS_WIDE_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

@customElement('nldd-step-cell')
export class NLDDStepCell extends ReorderHandleMixin(VisibilityMixin(withTranslations(LitElement, nlddStepCellTranslations), 'cells-container')) {
	static override styles = stepCellStyles;

	/**
	 * What stands in the lane: a whole dot, a smaller one, or nothing.
	 *
	 * A rank rather than a measurement: the cell picks the sizes, so the scale
	 * can change later without every consumer following. `minor` is a row that
	 * belongs under the one above it, and its dot stays empty: a number would not
	 * fit and would make the row a step of its own, so carry that hierarchy in
	 * the row instead, with an `nldd-text-cell` rather than an `nldd-title-cell`.
	 * `none` is a row that carries what a step holds rather than being one.
	 */
	@property({ reflect: true, converter: reflectNonDefault<Level>('major') })
	level: Level = 'major';

	@property({ reflect: true, converter: reflectNonDefault<Status>('past') })
	status: Status = 'past';

	/** How wide the lane is, and with it how big the dot. One size per list: a
	 *  lane that changes width halfway bends the track. */
	@property({ reflect: true, converter: reflectNonDefault<Size>('sm') })
	size: Size = 'sm';

	/**
	 * Which halves of the track you have covered, for when the status gets it
	 * wrong.
	 *
	 * It reads one row at a time, and a row that opens a group of its own is
	 * not the end of the going: the step you are on sits inside it, further
	 * down. Nothing in the cell can see that, and a cell that read its
	 * neighbours would break the moment rows come and go. So the consumer says
	 * it, and says it for both halves at once: the ones named are covered and
	 * the other one is still ahead.
	 *
	 * This is about fill, not about place. Where you stand in the series is what
	 * `position` says, and that keeps deciding which halves are drawn. Naming a
	 * fill does not take a half away. It can add one, though: calling a half
	 * covered draws it, even where the position left it out.
	 */
	@property({ reflect: true, converter: reflectNonDefault<Line>('auto') })
	line: Line = 'auto';

	@property({ reflect: true, attribute: 'vertical-alignment', converter: reflectNonDefault<VerticalAlignment>('center') })
	verticalAlignment: VerticalAlignment = 'center';

	/** Which way the timeline moves forward. The cell only knows its own step, so
	 *  it cannot tell which neighbor came first: with `up` (newest at the top)
	 *  the traveled half of the track is the one below the marker. Only the
	 *  current step has a half-and-half track, so this is the only row where it
	 *  changes anything. */
	@property({ reflect: true, converter: reflectNonDefault<Direction>('down') })
	direction: Direction = 'down';

	@property({ reflect: true, attribute: 'marker-offset', converter: reflectNonDefault<string>('') })
	markerOffset = '';

	@property({ reflect: true, converter: reflectNonDefault<Position>('between') })
	position: Position = 'between';

	@property({ type: String })
	text = '';

	@property({ type: String })
	icon = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	decorative = false;

	/** Only a whole dot in a wide lane has room to read a number in: a minor one is
	 *  smaller still, and would claim to be a step of its own. */
	get showsContent(): boolean {
		return this.level === 'major' && this.size === 'md';
	}

	/** The status in words, for anyone who does not see the dot; empty when
	 *  there is nothing to say. */
	get statusText(): string {
		if (this.decorative) return '';
		return this.accessibleLabel?.trim() || this._t(`components.step-cell.status-${this.status}-label`).trim();
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		setState(this, 'hidden-content', Boolean(this.text || this.icon) && !this.showsContent);
		if (changed.has('markerOffset')) {
			const offset = (this.markerOffset ?? '').trim();
			// margin-top takes a length or a percentage, as the offset does, and also
			// `auto`, which is no position: that one is turned away by name.
			const valid = offset !== '' && !CSS_WIDE_KEYWORDS.has(offset.toLowerCase()) && offset.toLowerCase() !== 'auto' && CSS.supports('margin-top', offset);
			if (valid) this.style.setProperty('--_step-cell-marker-offset', offset);
			else this.style.removeProperty('--_step-cell-marker-offset');
			this.toggleAttribute('data-marker-offset', valid);
			setState(this, 'invalid-marker-offset', offset !== '' && !valid);
		}
	}

	override render() {
		return stepCellTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-step-cell': NLDDStepCell;
	}
}
