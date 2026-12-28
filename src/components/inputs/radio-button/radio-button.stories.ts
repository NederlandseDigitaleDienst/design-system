import { html, nothing } from 'lit';
import './radio-button.js';
import '../../layout/container/container.js';

/**
 * `nldd-radio-button` is één keuze uit een groep opties met dezelfde `name`,
 * waarvan er maar één tegelijk aan staat. Het component tekent alleen de vorm.
 * Voor een zichtbaar label ernaast is er `nldd-radio-button-field`, voor een
 * hele groep `nldd-radio-button-group`.
 *
 * ## Gebruik
 * ```html
 * <fieldset
 * 	role="radiogroup"
 * 	aria-labelledby="optie-label"
 * >
 *   <legend id="optie-label">Kies een optie</legend>
 *   <nldd-radio-button name="option" value="1" accessible-label="Optie 1"></nldd-radio-button>
 *   <nldd-radio-button name="option" value="2" accessible-label="Optie 2"></nldd-radio-button>
 * </fieldset>
 * ```
 */
export default {
	title: 'Components/Inputs/Radio Button',
	component: 'nldd-radio-button',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/radio-button/radio-button.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		color: {
			control: 'select',
			options: ['(auto)', 'content'],
			mapping: { '(auto)': '' },
			description: 'Met content krijgt de control de tekstkleur eromheen, voor een gekleurd vlak zoals het tekstvlak van een hero. Anders het accent.',
			table: { defaultValue: { summary: '(auto)' } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label voor screen readers',
		},
		accessibleDescription: {
			name: 'accessible-description',
			control: 'text',
			description: 'Toegankelijke beschrijving voor screen readers, gelezen na de naam, de rol en de toestand. Vervangt nooit het label.',
		},
		accessibleDescribedBy: {
			name: 'accessible-described-by',
			control: false,
			description: "Id's van elementen elders op de pagina die dit element beschrijven, zoals `aria-describedby`, maar doorgegeven aan de control binnenin. Gaat voor `accessible-description`.",
		},
		decorative: {
			control: 'boolean',
			description: 'Tekent de vorm zonder input: geen focus, geen naam/waarde, niets aangekondigd. Voor een control die zijn staat elders heeft, zoals een lijstrij die zelf de radio is.',
			table: { defaultValue: { summary: false } },
		},
		noTab: {
			name: 'no-tab',
			description: 'Haalt de radio button uit de tabvolgorde, voor een plek waar een ander element de focus regelt, zoals een rij van een `nldd-list` waarin je met de pijltjestoetsen loopt. Met de muis en vanuit code kan de focus er nog wel op',
		},
		checked: {
			control: 'boolean',
			description: 'Aangevinkte toestand',
			table: { defaultValue: { summary: false } },
		},
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			control: 'text',
			description: 'Naam voor formulierverwerking (groepeert radio buttons)',
		},
		value: {
			control: 'text',
			description: 'Waarde voor formulierverwerking',
		},
		required: {
			control: 'boolean',
			description: 'Verplichte staat.',
			table: { defaultValue: { summary: false } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: { defaultValue: { summary: false } },
		},

	},
	args: {
		color: '',
		accessibleLabel: 'Radio button',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		decorative: false,
		checked: false,
		invalid: false,
		name: 'demo',
		value: 'option-1',
		required: false,
		disabled: false,
	},
};

const Template = ({ color, accessibleLabel, accessibleDescription, decorative, checked, invalid, name, value, required, disabled }: Record<string, any>) => html`
	<nldd-radio-button
		color=${color || nothing}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		?decorative=${decorative}
		?checked=${checked}
		?invalid=${invalid}
		name=${name}
		value=${value}
		?required=${required}
		?disabled=${disabled}
	></nldd-radio-button>
`;

export const Standaard = {
	render: Template,
	args: {},
};

export const KleurContent = {
	name: 'Kleur content',
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="32"
			padding="24"
			style="--context-background-color: var(--semantics-surfaces-accent-filled-background-color); background-color: var(--semantics-surfaces-accent-filled-background-color); color: var(--semantics-content-on-accent-filled-color); --context-content-color: var(--semantics-content-on-accent-filled-color);"
		>
			<nldd-radio-button
				color="content"
				name="demo-kleur"
				value="1"
				accessible-label="Optie 1"
			></nldd-radio-button>
			<nldd-radio-button
				color="content"
				name="demo-kleur"
				value="2"
				checked
				accessible-label="Optie 2"
			></nldd-radio-button>
		</nldd-container>
	`,
};

/* Elke toestand krijgt een eigen naam. Op de docs-pagina staan deze voorbeelden
 * onder elkaar in één document, en radio buttons met dezelfde naam vormen daar
 * samen één groep: dan zou er van al deze demo's maar één aangevinkt kunnen
 * zijn en maar één te focussen met Tab. */
export const ToestandChecked = {
	name: 'Toestand checked',
	render: Template,
	args: { checked: true, name: 'demo-geselecteerd' },
};

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: Template,
	args: { disabled: true, name: 'demo-uitgeschakeld' },
};

export const ToestandCheckedEnDisabled = {
	name: 'Toestand checked en disabled',
	render: Template,
	args: { checked: true, disabled: true, name: 'demo-geselecteerd-uitgeschakeld' },
};

export const RadioGroep = {
	render: () => html`
	<fieldset
		role="radiogroup"
		aria-labelledby="radio-groep-label"
		style="border: none; padding: 0; margin: 0;"
	>
		<legend id="radio-groep-label" style="font-size: 16px; font-weight: 550; margin-bottom: 12px;">Kies een optie</legend>
		<nldd-container gap="12">
			<nldd-radio-button
				name="groep"
				value="1"
				checked
				accessible-label="Optie 1"
			></nldd-radio-button>
			<nldd-radio-button
				name="groep"
				value="2"
				accessible-label="Optie 2"
			></nldd-radio-button>
			<nldd-radio-button
				name="groep"
				value="3"
				accessible-label="Optie 3"
			></nldd-radio-button>
			<nldd-radio-button
				name="groep"
				value="4"
				disabled
				accessible-label="Optie 4 (uitgeschakeld)"
			></nldd-radio-button>
		</nldd-container>
	</fieldset>
`,
	parameters: { controls: { disable: true } },
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container
		layout="row"
		gap="32"
	>
		<nldd-radio-button accessible-label="Niet geselecteerd"></nldd-radio-button>
		<nldd-radio-button
			checked
			accessible-label="Geselecteerd"
		></nldd-radio-button>
		<nldd-radio-button
			disabled
			accessible-label="Uitgeschakeld"
		></nldd-radio-button>
		<nldd-radio-button
			checked
			disabled
			accessible-label="Geselecteerd en uitgeschakeld"
		></nldd-radio-button>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
