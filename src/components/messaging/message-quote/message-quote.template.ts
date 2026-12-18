import { html, nothing, type TemplateResult } from 'lit';
import type { NLDDMessageQuote } from './message-quote.js';

export function messageQuoteTemplate(component: NLDDMessageQuote): TemplateResult {
	return html`
		<blockquote class="message-quote">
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
		</blockquote>
	`;
}
