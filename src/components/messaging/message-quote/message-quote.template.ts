import { html, nothing, type TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { sanitizeUrl } from '../../../utilities/url-sanitizer.js';
import type { NLDDMessageQuote } from './message-quote.js';
import '../../actions/icon-button/icon-button.js';

function renderContent(component: NLDDMessageQuote): TemplateResult {
	const name = component.author
		? component._t('components.message-quote.reply-to-accessible-label', { author: component.author })
		: component._t('components.message-quote.reply-accessible-label');
	return html`
		<span class="message-quote__accessible-name">
			${name}
		</span>
		${component.author ? html`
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

function renderDismissButton(component: NLDDMessageQuote): TemplateResult | typeof nothing {
	if (!component.dismissible) return nothing;
	const text = component.author
		? component._t('components.message-quote.cancel-reply-to-action', { author: component.author })
		: component._t('components.message-quote.cancel-reply-action');
	return html`
		<div class="message-quote__dismiss-button">
			<nldd-icon-button
				appearance="neutral-base"
				size="xs"
				text=${text}
				icon="dismiss-small"
				tooltip-timing="never"
				@click=${component._handleDismiss}
			></nldd-icon-button>
		</div>
	`;
}

export function messageQuoteTemplate(component: NLDDMessageQuote): TemplateResult {
	const states = { 'is-dismissible': component.dismissible };
	const href = sanitizeUrl(component.href);
	return html`
		${href ? html`
			<a class="message-quote ${classMap(states)}"
				href=${href}
			>
				${renderContent(component)}
			</a>
		` : html`
			<blockquote class="message-quote ${classMap(states)}">
				${renderContent(component)}
			</blockquote>
		`}
		${renderDismissButton(component)}
	`;
}
