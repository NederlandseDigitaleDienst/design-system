import { html, nothing } from 'lit';
import './dropdown.js';
import '../../layout/container/container.js';

/**
 * `nldd-dropdown` is een visuele wrapper om een native `<select>` element.
 * Geef een native `<select>` als slotted child. Zo houdt de browser de volledige controle
 * over formulierverwerking, toegankelijkheid en keyboard navigatie.
 */
export default {
	title: 'Components/Inputs/Dropdown',
	component: 'nldd-dropdown',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/dropdown/dropdown.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md'],
			description: 'Grootte van het veld',
			table: { defaultValue: { summary: 'md' } },
		},
		width: {
			control: 'text',
			description: 'Vaste breedte als CSS-lengte (bv. "240px"). Leeg vult de ruimte',
		},

		accessibleLabel: {
			name: 'accessible-label',
			description: 'Naam van de keuzelijst voor een schermlezer, doorgegeven aan de `<select>`',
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
		valid: {
			control: 'boolean',
			description: 'Markeert het veld als geldig',
			table: { defaultValue: { summary: false } },
		},
		invalid: {
			control: 'boolean',
			description: 'Markeert het veld als ongeldig',
			table: { defaultValue: { summary: false } },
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
		size: 'md',
		width: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		valid: false,
		invalid: false,
		required: false,
		disabled: false,
	},
};

/** A dropdown is for a long list: with fewer options, show them all (see the design guidelines). */
const options = (selected = '') => [1, 2, 3, 4, 5, 6].map((option) => html`
	<option
		value="option-${option}"
		?selected=${`option-${option}` === selected}
	>Optie ${option}</option>
`);

const Template = ({ size, width, accessibleDescription, valid, invalid, required, disabled }: Record<string, any>) => html`
	<nldd-dropdown
		size=${size}
		width=${width}
		accessible-description=${accessibleDescription || nothing}
		?valid=${valid}
		?invalid=${invalid}
		?required=${required}
		?disabled=${disabled}
	>
		<select
			name="option"
			aria-label="Selecteer een optie"
		>
			<option value="" disabled selected>Selecteer een optie</option>
			${options()}
		</select>
	</nldd-dropdown>
`;

export const Standaard = {
	render: Template,
	args: {},
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-dropdown size="xs">
			<select
				name="option-xs"
				aria-label="Selecteer een optie"
			>
				<option value="" disabled selected>Selecteer een optie</option>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown size="sm">
			<select
				name="option-3"
				aria-label="Selecteer een optie"
			>
				<option value="" disabled selected>Selecteer een optie</option>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown size="md">
			<select
				name="option-1"
				aria-label="Selecteer een optie"
			>
				<option value="" disabled selected>Selecteer een optie</option>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown size="md">
			<select
				name="option-2"
				aria-label="Selecteer een optie"
			>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown
			size="md"
			valid
		>
			<select
				name="option-valid"
				aria-label="Selecteer een optie"
			>
				${options('option-1')}
			</select>
		</nldd-dropdown>
		<nldd-dropdown
			size="md"
			invalid
		>
			<select
				name="option-invalid"
				aria-label="Selecteer een optie"
			>
				<option value="" disabled selected>Selecteer een optie</option>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown
			size="md"
			disabled
		>
			<select
				name="option-4"
				aria-label="Selecteer een optie"
			>
				${options()}
			</select>
		</nldd-dropdown>
		<nldd-dropdown size="md">
			<select
				name="option-5"
				aria-label="Selecteer een categorie"
			>
				<optgroup label="Groep A">
					<option value="a1">A1</option>
					<option value="a2">A2</option>
				</optgroup>
				<optgroup label="Groep B">
					<option value="b1">B1</option>
					<option value="b2">B2</option>
				</optgroup>
			</select>
		</nldd-dropdown>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

const longOptions = html`
	<option value="a-1042" selected>Aanvraag A-1042, Dakisolatie, in behandeling bij team Uitvoering</option>
	<option value="a-1043">Aanvraag A-1043, Warmtepomp, afgerond</option>
`;

/**
 * Past de gekozen optie niet, dan vervaagt de tekst vlak voor de iconen.
 */
export const LangeOptie = {
	render: () => html`
	<nldd-container
		gap="16"
		max-width="20rem"
	>
		${['xs', 'sm', 'md'].map((size) => html`
			<nldd-dropdown size=${size}>
				<select
					name="aanvraag-${size}"
					aria-label="Aanvraag"
				>${longOptions}</select>
			</nldd-dropdown>
		`)}
		<nldd-dropdown invalid>
			<select
				name="aanvraag-invalid"
				aria-label="Aanvraag"
			>${longOptions}</select>
		</nldd-dropdown>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
