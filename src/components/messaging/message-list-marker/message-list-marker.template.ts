import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import type { NLDDMessageListMarker } from './message-list-marker.js';
import { dateTimeValue } from '../../../utilities/language-format.js';

// SAFETY: the only tags unsafeStatic ever sees. A heading-level outside the map
// renders a <span>, so no tag name is derived from input.
const HEADING_TAGS: Record<number, ReturnType<typeof unsafeStatic>> = {
	1: unsafeStatic('h1'),
	2: unsafeStatic('h2'),
	3: unsafeStatic('h3'),
	4: unsafeStatic('h4'),
	5: unsafeStatic('h5'),
	6: unsafeStatic('h6'),
};

function renderSystem(component: NLDDMessageListMarker): TemplateResult {
	const time = component._time;
	return html`
		<p class="message-list-marker message-list-marker--system">
			<span class="message-list-marker__text">
				${component._text}
			</span>
			${time ? html`<time class="message-list-marker__time" datetime=${dateTimeValue(component.datetime)}>${time}</time>` : nothing}
		</p>
	`;
}

function renderText(component: NLDDMessageListMarker): TemplateResult {
	const tag = component.headingLevel ? HEADING_TAGS[component.headingLevel] : undefined;
	// Without text there is nothing to go to: no heading then.
	return tag && component._text
		? staticHtml`<${tag} class="message-list-marker__text">${component._text}</${tag}>`
		: html`<span class="message-list-marker__text">${component._text}</span>`;
}

export function messageListMarkerTemplate(component: NLDDMessageListMarker): TemplateResult {
	if (component.variant === 'system') return renderSystem(component);
	const line = component._hasLine ? html`<span class="message-list-marker__line"></span>` : nothing;
	// No separator role: its children are presentational, so a screen reader
	// would lose the moment.
	return html`
		<div class="message-list-marker ${classMap({ 'has-line': component._hasLine })}">
			${line}
			${renderText(component)}
			${line}
		</div>
	`;
}
