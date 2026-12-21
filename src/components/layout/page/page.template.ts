import { nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { html as staticHtml, literal } from 'lit/static-html.js';
import type { NLDDPage } from './page.js';

/**
 * The page's own chrome carries the document landmarks: header is the banner,
 * main the main landmark, footer the contentinfo. A page that is not the
 * document's page swaps those for a section and a div, which drops all three at
 * once: a header inside sectioning content is no longer a banner.
 */
export function pageTemplate(component: NLDDPage): TemplateResult {
	const region = component._isRegion;
	const outer = region ? literal`section` : literal`div`;
	const body = region ? literal`div` : literal`main`;
	const label = component.accessibleLabel.trim() || nothing;
	const header = staticHtml`
		<header class="page__header ${classMap({ 'is-scrolled': component._scrolled })}">
			<slot name="header"></slot>
		</header>
	`;
	const footer = staticHtml`
		<footer class="page__footer ${classMap({ 'is-at-end': component._atEnd })}"
			@wheel=${component._handleFooterWheel}
			@keydown=${component._handleFooterKeydown}
		>
			<slot name="footer"></slot>
		</footer>
	`;
	// A sticky bar stands outside what scrolls, so it stays still when Safari
	// lets the content bounce. A header that is not sticky scrolls along.
	const headerScrolls = component.stickyFooter && !component.stickyHeader;

	return staticHtml`
		<${outer} class="page"
			aria-label=${region ? label : nothing}
		>
			${headerScrolls ? nothing : header}
			<div class="page__scroll ${classMap({ 'is-scroller': component._scrollsInside })}">
				${headerScrolls ? header : nothing}
				<${body} class="page__main"
					aria-label=${region ? nothing : label}
				>
					<slot></slot>
				</${body}>
				${component.stickyFooter ? nothing : footer}
			</div>
			${component.stickyFooter ? footer : nothing}
		</${outer}>
	`;
}
