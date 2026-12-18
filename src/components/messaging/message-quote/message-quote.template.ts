import { html, nothing, type TemplateResult } from 'lit';
import type { NLDDMessageQuote } from './message-quote.js';

function renderContent(component: NLDDMessageQuote): TemplateResult {
	return html`
		${component.author ? html`
			<span class="message-quote__accessible-name">
				${component._t('components.message-quote.reply-to-accessible-label', { author: component.author })}
			</span>
			<span class="message-quote__author"
				aria-hidden="true"
			>
				${component.author}
			</span>
		` : nothing}
		<span class="message-quote__text">
			${component.text}
		</span>
	`;
}

export function messageQuoteTemplate(component: NLDDMessageQuote): TemplateResult {
	return component.href ? html`
		<a class="message-quote"
			href=${component.href}
		>
			${renderContent(component)}
		</a>
	` : html`
		<blockquote class="message-quote">
			${renderContent(component)}
		</blockquote>
	`;
}
