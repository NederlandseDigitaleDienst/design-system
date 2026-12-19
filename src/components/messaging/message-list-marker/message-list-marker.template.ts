import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import type { NLDDMessageListMarker } from './message-list-marker.js';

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

function renderEvent(component: NLDDMessageListMarker): TemplateResult {
	const time = component._time;
	return html`
		<p class="message-list-marker message-list-marker--event">
			<span class="message-list-marker__text">
				${component._text}
			</span>
			${time ? html`<time class="message-list-marker__time" datetime=${component.datetime}>${time}</time>` : nothing}
		</p>
	`;
}

function renderText(component: NLDDMessageListMarker): TemplateResult {
	const tag = component.headingLevel ? HEADING_TAGS[component.headingLevel] : undefined;
	return tag
		? staticHtml`<${tag} class="message-list-marker__text">${component._text}</${tag}>`
		: html`<span class="message-list-marker__text">${component._text}</span>`;
}

export function messageListMarkerTemplate(component: NLDDMessageListMarker): TemplateResult {
	if (component.variant === 'event') return renderEvent(component);
	const line = component._hasLine ? html`<span class="message-list-marker__line"></span>` : nothing;
	const modifiers = {
		'message-list-marker--new': component.variant === 'new',
		'message-list-marker--moment': component.variant !== 'new',
	};
	// No separator role: its children are presentational, so a screen reader
	// would lose the moment.
	return html`
		<div class="message-list-marker ${classMap({ ...modifiers, 'has-line': component._hasLine })}">
			${line}
			${renderText(component)}
			${line}
		</div>
	`;
}
