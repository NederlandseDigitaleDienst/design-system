import { html, TemplateResult } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import type { NLDDDivider } from './divider.js';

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

function renderText(component: NLDDDivider): TemplateResult {
	const tag = component.headingLevel ? HEADING_TAGS[component.headingLevel] : undefined;
	return tag
		? staticHtml`<${tag} class="divider__text">${component.text}</${tag}>`
		: html`<span class="divider__text">${component.text}</span>`;
}

export function dividerTemplate(component: NLDDDivider): TemplateResult {
	if (!component.text) return html`<hr class="divider__line">`;

	// No separator role here: its children are presentational, so a screen
	// reader would lose the label.
	return html`
		<div class="divider">
			<span class="divider__line"></span>
			${renderText(component)}
			<span class="divider__line"></span>
		</div>
	`;
}
