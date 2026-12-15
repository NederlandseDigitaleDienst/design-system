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
					<div class="messenger__status ${classMap({ 'has-text': Boolean(status) })}"
						role="status"
					>
						${status ? html`
							<nldd-text
								color="secondary"
								size="sm"
								horizontal-alignment="center"
								text=${status}
							></nldd-text>
						` : nothing}
					</div>
					<div class="messenger__closed"
						?hidden=${!closed}
					>
						<slot name="closed"></slot>
					</div>
					<div class="messenger__field"
						?hidden=${closed}
					>
						<slot name="footer">
							<nldd-text
								color="secondary"
								size="sm"
								horizontal-alignment="center"
								text=${component._t('components.messenger.read-only-text')}
							></nldd-text>
						</slot>
					</div>
				</div>
			</div>
		</div>
	`;
}
