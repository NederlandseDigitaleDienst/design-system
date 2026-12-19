import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { NLDDMessenger } from './messenger.js';
import '../../content/text/text.js';

export function messengerTemplate(component: NLDDMessenger): TemplateResult {
	const { height, closed, _fills: fills, _shownAppearance: appearance, _statusText: status } = component;
	const modifiers = {
		'messenger--box': appearance !== 'simple',
		'messenger--box-tinted': appearance === 'box-tinted',
	};
	return html`
		<div class="messenger ${classMap(modifiers)}"
			style=${height && !fills ? styleMap({ height }) : nothing}
		>
			<div class="messenger__scroller ${classMap({ 'is-scrollable': component._isLow })}"
				@scroll=${component._handleScroll}
			>
				<slot></slot>
				<div class="messenger__footer">
					<div class="messenger__status ${classMap({ 'has-text': Boolean(status) })}">
						${status ? html`
							<nldd-text
								color=${component._unsent ? 'critical' : 'secondary'}
								size="sm"
								horizontal-alignment="center"
								text=${status}
								aria-hidden="true"
							></nldd-text>
						` : nothing}
						<span class="messenger__announcer"
							role="status"
						>
							${component._repeating ? '' : component._announced}
						</span>
					</div>
					<div class="messenger__closed-notice"
						?hidden=${!closed}
					>
						<slot name="closed"></slot>
					</div>
					<div class="messenger__field"
						?hidden=${closed}
					>
						<slot name="footer"></slot>
					</div>
				</div>
			</div>
		</div>
	`;
}
