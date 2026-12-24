/**
 * Nederlandse Digitale Dienst Message List Marker Component (Lit + TypeScript)
 *
 * A point in the timeline of an nldd-message-list, between its messages: a
 * moment, where the new messages start, or something that happened, such as
 * someone who was added. The list starts a new run after it, so the message
 * after it shows its author again.
 *
 * `moment` is a moment in the conversation, and writes it itself from
 * `datetime`, in the language of the page. A date alone is the day:
 * "Vandaag", "Gisteren", or the date, with the year when it is not this year,
 * on a line. A date and time adds the time, "Vandaag 14:32", centered without
 * a line: it comes more often, and lines would crowd the conversation. Use the
 * day for the first message of a day, and the day and time where the
 * conversation picks up again after a pause, as a chat app does. "Vandaag"
 * and "Gisteren" move on by themselves at midnight. `new` is a line in the
 * accent color with "Nieuw", above the first message the reader has not seen.
 * Give both a `heading-level`, one below the title of the conversation, so a
 * screen reader can jump from moment to moment, and to what is new.
 *
 * `system` is small text without a line, centered, for what the app says
 * about the conversation, not a person: "Noor Bakker is toegevoegd". It is no
 * heading. With `datetime` its time follows it.
 *
 * `text` replaces what the marker writes itself.
 *
 * @element nldd-message-list-marker
 * @keywords dag, datum, nieuw, ongelezen, gebeurtenis, scheiding, divider
 * @related nldd-messenger, nldd-message-list, nldd-message, nldd-message-composer, nldd-message-quote, nldd-divider
 *
 * @attr {'moment'|'new'|'system'} variant - What it marks: `moment` (the default), the day of `datetime` on a line, or its day and time without one; `new`, a line in the accent color with "Nieuw" above the first unread message; `system`, centered text without a line for what happened, such as someone who was added
 * @attr {string} text - What it says. Replaces the moment that `moment` writes from `datetime`, and "Nieuw". Needed for `system`.
 * @attr {1|2|3|4|5|6} heading-level - Makes a `moment` or `new` marker a heading of this level (1 to 6), one below the title of the conversation. A `system` marker is no heading.
 * @attr {string} datetime - For `moment`, an ISO date (`2026-12-10`) for the day, or a date and time (`2026-12-10T14:32`) for the day and the time, or a `Date` in the property, which at midnight is the day for `moment`: it writes "Vandaag", "Gisteren" or the date. For `system`, when it happened: its time follows the text.
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { dateTimeFormat, dateTimeValue, hasTime, parseDateTime } from '../../../utilities/language-format.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddMessageListMarkerTranslations } from './message-list-marker.i18n.js';
import { messageListMarkerStyles } from './message-list-marker.styles.js';
import { messageListMarkerTemplate } from './message-list-marker.template.js';

export type MessageListMarkerVariant = 'moment' | 'new' | 'system';
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** How many days `date` lies before today, where you are. */
const daysAgo = (date: Date): number => Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY_MS);

@customElement('nldd-message-list-marker')
export class NLDDMessageListMarker extends withTranslations(LitElement, nlddMessageListMarkerTranslations) {
	static override styles = messageListMarkerStyles;

	@property({ type: String, converter: reflectNonDefault('moment'), reflect: true })
	variant: MessageListMarkerVariant = 'moment';

	@property({ type: String })
	text = '';

	@property({ type: Number, reflect: true, attribute: 'heading-level' })
	headingLevel: HeadingLevel | null = null;

	@property({ type: String })
	datetime: string | Date = '';

	private _midnightTimer = 0;

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the day may have changed while it was out, and the
		// render sets the timer up again.
		if (this.hasUpdated) this.requestUpdate();
	}

	/** @internal `datetime` as text. For `moment` a `Date` at midnight is its
	 *  day; elsewhere it is the moment, also at 00:00. */
	get _dateTime(): string {
		return dateTimeValue(this.datetime, this.variant === 'moment');
	}

	override willUpdate(): void {
		// Null and undefined, which a framework passes on, are no moment.
		this.datetime ??= '';
	}

	override updated(): void {
		this._watchMidnight();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		clearTimeout(this._midnightTimer);
		this._midnightTimer = 0;
	}

	/** Renders once more at the next midnight while it writes a day relative to
	 *  today, or one that becomes so. */
	private _watchMidnight(): void {
		clearTimeout(this._midnightTimer);
		this._midnightTimer = 0;
		if (this.variant !== 'moment' || this.text || !this.isConnected) return;
		const date = parseDateTime(this._dateTime);
		if (!date || Math.abs(daysAgo(date)) > 1) return;
		const now = new Date();
		const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
		this._midnightTimer = window.setTimeout(() => this.requestUpdate(), midnight - now.getTime());
	}

	/** @internal What it says: `text`, or what it writes itself. */
	get _text(): string {
		if (this.text) return this.text;
		if (this.variant === 'new') return this._t('components.message-list-marker.new-label');
		if (this.variant === 'moment') return this._moment;
		return '';
	}

	/** @internal The day of `datetime`, and its time when it has one, as the language of the page writes it. */
	get _moment(): string {
		const date = parseDateTime(this._dateTime);
		if (!date) return '';
		const clock = hasTime(this._dateTime) ? { hour: '2-digit', minute: '2-digit' } as const : {};
		const time = 'hour' in clock ? dateTimeFormat(this, clock).format(date) : '';
		const now = new Date();
		const ago = daysAgo(date);
		if (ago === 0) return time ? this._t('components.message-list-marker.today-time-label', { time }) : this._t('components.message-list-marker.today-label');
		if (ago === 1) return time ? this._t('components.message-list-marker.yesterday-time-label', { time }) : this._t('components.message-list-marker.yesterday-label');
		const year = date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' as const };
		return dateTimeFormat(this, { day: 'numeric', month: 'long', ...year, ...clock }).format(date);
	}

	/** @internal Whether it draws a line: for a day and for `new`, not for a moment with a time. */
	get _hasLine(): boolean {
		if (this.variant === 'new') return true;
		return this.variant === 'moment' && (!this._dateTime || (!hasTime(this._dateTime) && parseDateTime(this._dateTime) !== null));
	}

	/** @internal The time of a `system` marker, as the language of the page writes it. */
	get _time(): string {
		if (this.variant !== 'system' || !hasTime(this._dateTime)) return '';
		const date = parseDateTime(this._dateTime);
		if (!date) return '';
		return dateTimeFormat(this, { hour: '2-digit', minute: '2-digit' }).format(date);
	}

	override render() {
		return messageListMarkerTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-message-list-marker': NLDDMessageListMarker;
	}
}
