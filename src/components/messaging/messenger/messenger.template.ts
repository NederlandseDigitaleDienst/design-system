import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { NLDDMessenger } from './messenger.js';
import '../../content/text/text.js';

export function messengerTemplate(component: NLDDMessenger): TemplateResult {
	const { height, _fills: fills, _shownAppearance: appearance } = component;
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
	`;
}
