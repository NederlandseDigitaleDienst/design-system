import { css, html, type TemplateResult } from 'lit';

/* One emoji as a person sees it: a flag, a keycap, or a picture with its skin
 * tone and what a joiner adds to it. A character that is text of its own, such
 * as © or a digit, only counts with the variation selector for an emoji. */
const PICTURE = '(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}(?=[\\uFE0F\\p{Emoji_Modifier}]))[\\uFE0F\\p{Emoji_Modifier}]*';
const EMOJI = new RegExp(`((?:\\p{Regional_Indicator}{2}|[0-9#*]\\uFE0F?\\u20E3|${PICTURE}(?:\\u200D\\p{Extended_Pictographic}[\\uFE0F\\p{Emoji_Modifier}]*)*[\\u{E0020}-\\u{E007F}]*))`, 'u');

/**
 * The text of a control, with each emoji in an element of its own, so
 * {@link emojiText} can put it in the middle of its place. A text without an
 * emoji comes back as it is, and so does what a framework sets that is no text,
 * such as a number: Lit renders it.
 */
export function withEmoji(text: string): string | Array<string | TemplateResult> {
	if (typeof text !== 'string') return text;
	const parts = text.split(EMOJI);
	if (parts.length === 1) return text;
	return parts.map((part, index) => index % 2
		? html`<span class="emoji"><span class="emoji__glyph">${part}</span></span>`
		: part);
}

/**
 * Chrome on a Mac with a Retina display reserves the width of a larger emoji
 * below 24px and draws a smaller one at its start, so an emoji on its own
 * stands left of the middle. Drawn at twice the size and scaled back it is as
 * wide as its place, and as large as in Safari.
 */
export const emojiText = css`
	@media (min-resolution: 1.5dppx) {
		.emoji {
			display: inline-block;
			position: relative;
			width: 1.25em;
			height: 1em;
			vertical-align: -0.2em;
		}

		.emoji__glyph {
			position: absolute;
			top: 50%;
			left: 50%;
			font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
			font-size: 2em;
			line-height: 1;
			white-space: nowrap;
			transform: translate(-50%, -50%) scale(0.6);
		}
	}
`;
