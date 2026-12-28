import { html, nothing } from 'lit';
import './stepper.js';
import '../../layout/container/container.js';
import '../../content/text/text.js';

/**
 * `nldd-stepper` is een numerieke control met knoppen om de waarde te verhogen en te verlagen.
 */
export default {
	title: 'Components/Inputs/Stepper',
	component: 'nldd-stepper',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/stepper/stepper.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md'],
			description: 'Grootte van de stepper',
			table: { defaultValue: { summary: 'md' } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			description: 'Naam van de stepper voor een schermlezer. Zonder krijgt hij een algemene naam',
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
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			description: 'Naam waaronder de waarde in het formulier wordt meegestuurd',
		},
		value: {
			control: { type: 'number' },
			description: 'Huidige waarde',
			table: { defaultValue: { summary: 0 } },
		},
		min: {
			control: { type: 'number' },
			description: 'Minimale waarde',
			table: { defaultValue: { summary: 0 } },
		},
		max: {
			control: { type: 'number' },
			description: 'Maximale waarde',
			table: { defaultValue: { summary: 'Infinity' } },
		},
		step: {
			control: { type: 'number' },
			description: 'Stapgrootte',
			table: { defaultValue: { summary: 1 } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: { defaultValue: { summary: false } },
		},
	},
	args: {
		size: 'md',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		invalid: false,
		value: 5,
		min: 0,
		max: 10,
		step: 1,
		disabled: false,
	},
};

const Template = ({ size, accessibleDescription, invalid, value, min, max, step, disabled }: Record<string, any>) => html`
	<nldd-container
		layout="row"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-text style="min-width: 2ch;" text="${value}"></nldd-text>
		<nldd-stepper
			size=${size}
			accessible-description=${accessibleDescription || nothing}
			?invalid=${invalid}
			value=${value}
			min=${min}
			max=${max}
			step=${step}
			?disabled=${disabled}
			@change=${(e: any) => {
				const display = e.target.previousElementSibling;
				if (display) display.textContent = e.detail.value;
			}}
		></nldd-stepper>
	</nldd-container>
`;

export const Standaard = {
	render: Template,
	args: {},
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="5"></nldd-text>
			<nldd-stepper
				value="5" min="0" max="10" size="xs"
				@change=${(e: any) => { e.target.previousElementSibling.textContent = e.detail.value; }}
			></nldd-stepper>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="5"></nldd-text>
			<nldd-stepper
				value="5" min="0" max="10" size="sm"
				@change=${(e: any) => { e.target.previousElementSibling.textContent = e.detail.value; }}
			></nldd-stepper>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="5"></nldd-text>
			<nldd-stepper
				value="5" min="0" max="10" size="md"
				@change=${(e: any) => { e.target.previousElementSibling.textContent = e.detail.value; }}
			></nldd-stepper>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="0"></nldd-text>
			<nldd-stepper
				value="0" min="0" max="10" size="md"
				@change=${(e: any) => { e.target.previousElementSibling.textContent = e.detail.value; }}
			></nldd-stepper>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="10"></nldd-text>
			<nldd-stepper
				value="10" min="0" max="10" size="md"
				@change=${(e: any) => { e.target.previousElementSibling.textContent = e.detail.value; }}
			></nldd-stepper>
		</nldd-container>
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-text style="min-width: 2ch;" text="5"></nldd-text>
			<nldd-stepper
				value="5"
				min="0"
				max="10"
				size="md"
				disabled
			></nldd-stepper>
		</nldd-container>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
