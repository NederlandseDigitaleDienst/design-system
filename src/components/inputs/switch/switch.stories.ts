import { html, nothing } from 'lit';
import './switch.js';
import '../../layout/container/container.js';

/**
 * `nldd-switch` is een schakelaar voor aan/uit-instellingen.
 */
export default {
	title: 'Components/Inputs/Switch',
	component: 'nldd-switch',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/switch/switch.ts',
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
		size: {
			control: 'select',
			options: ['xs', 'sm'],
			description: 'Grootte van de switch',
			table: { defaultValue: { summary: 'sm' } },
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
		noTab: {
			name: 'no-tab',
			description: 'Haalt de switch uit de tabvolgorde, voor een plek waar een ander element de focus regelt, zoals een rij van een `nldd-list` waarin je met de pijltjestoetsen loopt. Met de muis en vanuit code kan de focus er nog wel op',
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
			description: 'Naam waaronder de waarde in het formulier wordt meegestuurd. Staat de switch uit, dan gaat er niets mee',
		},
		value: {
			description: 'Waarde die wordt meegestuurd als de switch aan staat',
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
		size: 'sm',
		accessibleLabel: 'Switch',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		checked: false,
		invalid: false,
		required: false,
		disabled: false,
	},
};

const Template = ({ color, size, accessibleLabel, accessibleDescription, checked, invalid, required, disabled }: Record<string, any>) => html`
	<nldd-switch
		color=${color || nothing}
		size=${size}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		?checked=${checked}
		?invalid=${invalid}
		?required=${required}
		?disabled=${disabled}
	></nldd-switch>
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
			<nldd-switch
				color="content"
				accessible-label="Uit"
			></nldd-switch>
			<nldd-switch
				color="content"
				checked
				accessible-label="Aan"
			></nldd-switch>
		</nldd-container>
	`,
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-container
			layout="row"
			gap="32"
		>
			<nldd-switch
				accessible-label="Niet aan"
				size="sm"
			></nldd-switch>
			<nldd-switch
				accessible-label="Aan"
				size="sm"
				checked
			></nldd-switch>
			<nldd-switch
				accessible-label="Uitgeschakeld"
				size="sm"
				disabled
			></nldd-switch>
			<nldd-switch
				accessible-label="Aan en uitgeschakeld"
				size="sm"
				checked
				disabled
			></nldd-switch>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="32"
		>
			<nldd-switch
				accessible-label="Niet aan klein"
				size="xs"
			></nldd-switch>
			<nldd-switch
				accessible-label="Aan klein"
				size="xs"
				checked
			></nldd-switch>
			<nldd-switch
				accessible-label="Uitgeschakeld klein"
				size="xs"
				disabled
			></nldd-switch>
			<nldd-switch
				accessible-label="Aan en uitgeschakeld klein"
				size="xs"
				checked
				disabled
			></nldd-switch>
		</nldd-container>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
