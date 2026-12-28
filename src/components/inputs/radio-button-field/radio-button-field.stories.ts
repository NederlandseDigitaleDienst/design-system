import { html, nothing } from 'lit';
import './radio-button-field.js';
import '../radio-button-group/radio-button-group.js';
import '../../forms/form-field/form-field.js';
import '../../layout/container/container.js';

/**
 * `nldd-radio-button-field` is een radio button met een inline label.
 * Gebruik binnen `nldd-radio-button-group` voor toetsenbordnavigatie en groepssemantiek.
 */
export default {
	title: 'Components/Inputs/Radio Button Field',
	component: 'nldd-radio-button-field',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/radio-button-field/radio-button-field.ts',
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
		label: {
			control: 'text',
			description: 'Label tekst',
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
			description: 'Naam van de groep, waaronder de keuze in het formulier wordt meegestuurd. Velden met dezelfde naam horen bij elkaar. Een `nldd-radio-button-group` zet dit vanzelf',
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
		label: 'Radio button field',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		checked: false,
		invalid: false,
		value: 'option-1',
		required: false,
		disabled: false,
	},
};

const Template = ({ color, label, accessibleDescription, checked, invalid, value, required, disabled }: Record<string, any>) => html`
	<nldd-radio-button-field
		color=${color || nothing}
		label=${label}
		accessible-description=${accessibleDescription || nothing}
		?checked=${checked}
		?invalid=${invalid}
		value=${value}
		?required=${required}
		?disabled=${disabled}
	></nldd-radio-button-field>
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
			<nldd-radio-button-field
				color="content"
				name="demo-kleur"
				value="post"
				label="Per post"
			></nldd-radio-button-field>
			<nldd-radio-button-field
				color="content"
				name="demo-kleur"
				value="mail"
				label="Per e-mail"
				checked
			></nldd-radio-button-field>
		</nldd-container>
	`,
};

export const VetInLabel = {
	name: 'Vet in het label',
	render: () => html`
	<nldd-form-field label="Waar stuur je het bericht heen?">
		<nldd-radio-button-group name="plek">
			<nldd-radio-button-field
				label="In de thread"
				value="thread"
				checked
			></nldd-radio-button-field>
			<nldd-radio-button-field
				label="In kanaal **Uitvoering**"
				value="kanaal"
			></nldd-radio-button-field>
		</nldd-radio-button-group>
	</nldd-form-field>
`,
	parameters: { controls: { disable: true } },
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="8">
		<nldd-radio-button-field
			label="Niet geselecteerd"
			value="1"
		></nldd-radio-button-field>
		<nldd-radio-button-field
			label="Geselecteerd"
			value="2"
			checked
		></nldd-radio-button-field>
		<nldd-radio-button-field
			label="Uitgeschakeld"
			value="3"
			disabled
		></nldd-radio-button-field>
		<nldd-radio-button-field
			label="Geselecteerd en uitgeschakeld"
			value="4"
			checked
			disabled
		></nldd-radio-button-field>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
