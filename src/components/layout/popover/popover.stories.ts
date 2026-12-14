import { html, nothing } from 'lit';
import { useArgs } from 'storybook/preview-api';
import './popover.js';
import '../container/container.js';
import '../../actions/button/button.js';
import '../../actions/button-group/button-group.js';
import '../../actions/icon-button/icon-button.js';
import '../../forms/form/form.js';
import '../../forms/form-field/form-field.js';
import '../../forms/form-actions/form-actions.js';
import '../../inputs/text-field/text-field.js';
import '../../inputs/toggle-button/toggle-button.js';
import '../../content/rich-text/rich-text.js';
import '../../content/text/text.js';

/**
 * `nldd-popover` is een zwevend paneel dat niet modaal is, verankerd aan een
 * trigger-element. Gebruik hem voor korte informatie of een paar keuzes bij een
 * knop. Inhoud die niet mag sluiten bij een klik ernaast, zoals een formulier,
 * hoort in een `nldd-sheet`.
 *
 * ## Gebruik
 * ```html
 * <nldd-button
 * 	popovertarget="popover"
 * 	text="Open"
 * ></nldd-button>
 *
 * <nldd-popover
 * 	id="popover"
 * 	accessible-label="Voorbeeld"
 * >
 *   <nldd-container padding="16">
 *     <nldd-rich-text><p>Inhoud</p></nldd-rich-text>
 *   </nldd-container>
 * </nldd-popover>
 * ```
 */
export default {
	title: 'Components/Layout/Popover',
	component: 'nldd-popover',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/layout/popover/popover.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		width: '',
		smFullHeight: false,
		centered: false,
		placement: 'bottom-start',
		smAnchored: false,
		top: '',
		right: '',
		bottom: '',
		left: '',
		accessibleLabel: 'Toelichting bij Aanvraag A-1042',
		open: false,
	},
	argTypes: {
		width: {
			control: 'text',
			description: 'Breedte als CSS-lengte, bijvoorbeeld `400px`. Een breedte uit de inhoud (`fit-content`, `auto`) wordt genegeerd.',
			table: { defaultValue: { summary: '320px' } },
		},
		smFullHeight: {
			name: 'sm-full-height',
			control: 'boolean',
			description: 'Op sm, waar de popover een bottom sheet is, de volle hoogte vullen in plaats van mee te krimpen met de inhoud.',
			table: { defaultValue: { summary: false } },
		},
		centered: {
			control: 'boolean',
			description: 'Centreert de popover op het scherm, los van zijn anker. Een rand die je zet wint op zijn eigen as.',
			table: { defaultValue: { summary: false } },
		},
		placement: {
			control: 'select',
			options: [
				'bottom-start', 'bottom', 'bottom-end',
				'top-start', 'top', 'top-end',
				'right-start', 'right', 'right-end',
				'left-start', 'left', 'left-end',
			],
			description: 'Plaats ten opzichte van het anker.',
			table: { defaultValue: { summary: 'bottom-start' } },
		},
		smAnchored: {
			name: 'sm-anchored',
			control: 'boolean',
			description: 'Op sm bij zijn anker blijven in plaats van een bottom sheet te worden. Voor een popover met weinig erin, zoals een rij knoppen.',
			table: { defaultValue: { summary: false } },
		},
		top: {
			control: 'text',
			description: 'Afstand tot de bovenrand van het scherm. Met een rand of `centered` staat de popover los van zijn anker.',
		},
		right: {
			control: 'text',
			description: 'Afstand tot de rechterrand van het scherm. Zie `top`.',
		},
		bottom: {
			control: 'text',
			description: 'Afstand tot de onderrand van het scherm. Zie `top`.',
		},
		left: {
			control: 'text',
			description: 'Afstand tot de linkerrand van het scherm. Zie `top`.',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijke naam van de popover. Verplicht: zonder label heet elke popover "Popover".',
			table: { defaultValue: { summary: 'Popover' } },
		},
		open: {
			control: 'boolean',
			description: 'Of de popover open is. Aanzetten opent hem bij zijn anker; sluit hij zichzelf (Escape, een klik erbuiten, het anker), dan gaat `open` vanzelf weer uit.',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = ({ width, smFullHeight, centered, placement, smAnchored, top, right, bottom, left, accessibleLabel, open }: Record<string, any>) => {
	const [, updateArgs] = useArgs();
	return html`
		<nldd-button
			popovertarget="popover-default"
			text="Toelichting bekijken"
		></nldd-button>
		<nldd-popover
			width=${width || nothing}
			?sm-full-height=${smFullHeight}
			id="popover-default"
			?centered=${centered}
			placement=${placement}
			?sm-anchored=${smAnchored}
			top=${top || nothing}
			right=${right || nothing}
			bottom=${bottom || nothing}
			left=${left || nothing}
			accessible-label=${accessibleLabel}
			?open=${open}
			@open=${() => updateArgs({ open: true })}
			@close=${() => updateArgs({ open: false })}
		>
			<nldd-container padding="16">
				<nldd-rich-text>
					<p>Je aanvraag voor dakisolatie is in behandeling. Klik ernaast of druk op Esc om te sluiten.</p>
				</nldd-rich-text>
			</nldd-container>
		</nldd-popover>
	`;
};

export const Standaard = {
	render: Template,
};

/* eslint-disable lit-a11y/no-autofocus -- de popover leest [autofocus] als gedocumenteerde focus-target-API bij openen */
export const MetFormulier = {
	render: () => html`
		<nldd-button
			popovertarget="popover-form"
			text="Contactgegevens wijzigen"
		></nldd-button>

		<nldd-popover
			id="popover-form"
			accessible-label="Contactgegevens"
		>
			<nldd-container padding="16">
				<nldd-form novalidate>
					<nldd-form-field label="Naam">
						<nldd-text-field autofocus></nldd-text-field>
					</nldd-form-field>
					<nldd-form-field label="E-mail">
						<nldd-text-field type="email"></nldd-text-field>
					</nldd-form-field>
					<nldd-form-actions>
						<nldd-button-group>
							<nldd-button
								appearance="primary"
								type="submit"
								text="Bewaar"
							></nldd-button>
						</nldd-button-group>
					</nldd-form-actions>
				</nldd-form>
			</nldd-container>
		</nldd-popover>
	`,
	parameters: { controls: { disable: true } },
};
/* eslint-enable lit-a11y/no-autofocus */

export const OpSmBijZijnAnker = {
	name: 'Op sm bij zijn anker',
	render: () => html`
		<nldd-icon-button
			icon="add-emoji"
			text="Reageren"
			popovertarget="popover-sm-anchored"
			popup-type="dialog"
		></nldd-icon-button>
		<nldd-popover
			width="152px"
			id="popover-sm-anchored"
			sm-anchored
			accessible-label="Reacties"
		>
			<nldd-container
				padding="8"
				layout="grid"
				column-count="3"
				gap="4"
			>
				<nldd-toggle-button
					appearance="neutral-base"
					size="sm"
					width="full"
					text="👍"
					accessible-label="Duim omhoog"
				></nldd-toggle-button>
				<nldd-toggle-button
					appearance="neutral-base"
					size="sm"
					width="full"
					text="❤️"
					accessible-label="Hart"
				></nldd-toggle-button>
				<nldd-toggle-button
					appearance="neutral-base"
					size="sm"
					width="full"
					text="🎉"
					accessible-label="Feestknaller"
				></nldd-toggle-button>
			</nldd-container>
		</nldd-popover>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Op een telefoon wordt een popover een bottom sheet. Staat er weinig in, zoals deze knoppen, laat hem dan met `sm-anchored` bij zijn knop. Houd de sheet voor een lijst die scrolt, een veld of iets met een titel.' } },
	},
};

export const Plaatsingen = {
	render: () => html`
		<div style="display: flex; gap: 1rem; align-items: center; justify-content: center; min-height: 320px;">
			<nldd-button
				popovertarget="popover-placement-bottom-start"
				text="Onder, begin"
			></nldd-button>
			<nldd-popover
				id="popover-placement-bottom-start"
				placement="bottom-start"
				accessible-label="Onder, begin"
			>
				<nldd-container padding="16"><nldd-text text="placement=&quot;bottom-start&quot;"></nldd-text></nldd-container>
			</nldd-popover>

			<nldd-button
				popovertarget="popover-placement-top-start"
				text="Boven, begin"
			></nldd-button>
			<nldd-popover
				id="popover-placement-top-start"
				placement="top-start"
				accessible-label="Boven, begin"
			>
				<nldd-container padding="16"><nldd-text text="placement=&quot;top-start&quot;"></nldd-text></nldd-container>
			</nldd-popover>

			<nldd-button
				popovertarget="popover-placement-right"
				text="Rechts"
			></nldd-button>
			<nldd-popover
				id="popover-placement-right"
				placement="right"
				accessible-label="Rechts"
			>
				<nldd-container padding="16"><nldd-text text="placement=&quot;right&quot;"></nldd-text></nldd-container>
			</nldd-popover>

			<nldd-button
				popovertarget="popover-placement-left"
				text="Links"
			></nldd-button>
			<nldd-popover
				id="popover-placement-left"
				placement="left"
				accessible-label="Links"
			>
				<nldd-container padding="16"><nldd-text text="placement=&quot;left&quot;"></nldd-text></nldd-container>
			</nldd-popover>
		</div>
	`,
	parameters: { controls: { disable: true } },
};
