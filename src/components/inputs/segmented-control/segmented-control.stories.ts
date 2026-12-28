import { html, nothing } from 'lit';
import './segmented-control.js';
import './../../content/icon/icon.js';
import '../../layout/container/container.js';
import '../../layout/spacer/spacer.js';

/**
 * `nldd-segmented-control` is een horizontale groep van wederzijds exclusieve (radio)
 * of meervoudig selecteerbare (checkbox) opties.
 */
export default {
	title: 'Components/Inputs/Segmented Control',
	component: 'nldd-segmented-control',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/segmented-control/segmented-control.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['text', 'icon', 'icon-and-text'],
			name: 'variant',
			description: 'Inhoudstype van alle items: tekst, icoon, of icoon en tekst.',
			table: { defaultValue: { summary: 'text' } },
		},
		appearance: {
			control: 'select',
			options: ['neutral-tinted', 'neutral-base'],
			description: 'Visuele stijl, inclusief kleur. `neutral-base` staat op een getint vlak.',
			table: { defaultValue: { summary: 'neutral-tinted' } },
		},
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg'],
			description: 'Grootte van de control',
			table: { defaultValue: { summary: 'md' } },
		},
		width: {
			control: 'text',
			description: 'Breedte: `full` vult de ruimte, `fit-content` maakt elk item zo breed als zijn inhoud, of een CSS-lengte (bv. "240px")',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label voor screen readers',
		},
		accessibleLabeledBy: {
			name: 'accessible-labeled-by',
			control: false,
			description: 'Id van een element elders op de pagina dat deze groep benoemt, zoals `aria-labelledby`.',
		},
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			description: 'Naam waaronder de keuze in het formulier wordt meegestuurd',
		},
		value: {
			control: 'text',
			description: 'Geselecteerde waarde (radio) of spatie-gescheiden waarden (checkbox)',
		},
		type: {
			control: 'select',
			options: ['radio', 'checkbox'],
			description: 'Type selectie: radio (enkelvoudig) of checkbox (meervoudig)',
			table: { defaultValue: { summary: 'radio' } },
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
		variant: 'text',
		appearance: 'neutral-tinted',
		size: 'md',
		width: '',
		accessibleLabel: '',
		accessibleLabeledBy: '',
		invalid: false,
		value: 'bold',
		type: 'radio',
		required: false,
		disabled: false,
	},
};

const Template = ({ variant, appearance, size, width, accessibleLabel, invalid, value, type, required, disabled }: Record<string, any>) => html`
	<nldd-segmented-control
		variant=${variant}
		appearance=${appearance}
		size=${size}
		width=${width || nothing}
		accessible-label=${accessibleLabel || nothing}
		?invalid=${invalid}
		value=${value}
		type=${type}
		?required=${required}
		?disabled=${disabled}
	>
		<nldd-segmented-control-item
			value="bold"
			text="Vet"
			icon="bold"
		></nldd-segmented-control-item>
		<nldd-segmented-control-item
			value="italic"
			text="Cursief"
			icon="italic"
		></nldd-segmented-control-item>
		<nldd-segmented-control-item
			value="underline"
			text="Onderstreept"
			icon="underlined"
		></nldd-segmented-control-item>
	</nldd-segmented-control>
`;

export const Standaard = {
	render: Template,
	args: { value: 'bold' },
};

export const Appearances = {
	render: () => html`
	<nldd-container
		gap="16"
		horizontal-alignment="left"
	>
		<div style="padding: 16px; border-radius: var(--primitives-corner-radius-md); background: var(--semantics-surfaces-base-background-color); --context-background-color: var(--semantics-surfaces-base-background-color);">
			<nldd-segmented-control
				appearance="neutral-tinted"
				value="lijst"
				accessible-label="Weergave (neutral-tinted)"
			>
				<nldd-segmented-control-item
					value="lijst"
					text="Lijst"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="kaart"
					text="Kaart"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
		</div>
		<div style="padding: 16px; border-radius: var(--primitives-corner-radius-md); background: var(--semantics-surfaces-tinted-background-color); --context-background-color: var(--semantics-surfaces-tinted-background-color);">
			<nldd-segmented-control
				appearance="neutral-base"
				value="lijst"
				accessible-label="Weergave (neutral-base)"
			>
				<nldd-segmented-control-item
					value="lijst"
					text="Lijst"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="kaart"
					text="Kaart"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
		</div>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: '<code>neutral-base</code> is voor een getint vlak. Wil je hem zonder strook, gebruik dan <code>nldd-toggle-button-group</code> met <code>type="radio"</code> en een transparante appearance.',
			},
		},
	},
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container
		horizontal-alignment="left"
	>
		<nldd-segmented-control
			value="bold"
			size="md"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			value="bold"
			size="sm"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			.values=${["bold", "italic"]}
			type="checkbox"
			size="md"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			value="bold"
			disabled
			size="md"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			value="bold"
			variant="icon"
			size="md"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			value="bold"
			variant="icon"
			size="sm"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-container
			gap="16"
			width="400px"
		>
			<nldd-segmented-control
				value="bold"
				width="full"
				size="md"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
			<nldd-segmented-control
				value="bold"
				width="full"
				size="sm"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
			<nldd-segmented-control
				.values=${["bold", "italic"]}
				type="checkbox"
				width="full"
				size="md"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
			<nldd-segmented-control
				value="bold"
				disabled
				width="full"
				size="md"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
			<nldd-segmented-control
				value="bold"
				variant="icon"
				width="full"
				size="md"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
			<nldd-segmented-control
				value="bold"
				variant="icon"
				width="full"
				size="sm"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
		</nldd-container>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

export const IcoonEnTekst = {
	render: () => html`
	<nldd-container
		horizontal-alignment="left"
	>
		<nldd-segmented-control
			value="bold"
			variant="icon-and-text"
			size="md"
			accessible-label="Tekststijl"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-segmented-control
			value="bold"
			variant="icon-and-text"
			size="sm"
			accessible-label="Tekststijl"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-container width="400px">
			<nldd-segmented-control
				value="bold"
				variant="icon-and-text"
				width="full"
				size="md"
				accessible-label="Tekststijl"
			>
				<nldd-segmented-control-item
					value="bold"
					text="Vet"
					icon="bold"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="italic"
					text="Cursief"
					icon="italic"
				></nldd-segmented-control-item>
				<nldd-segmented-control-item
					value="underline"
					text="Onderstreept"
					icon="underlined"
				></nldd-segmented-control-item>
			</nldd-segmented-control>
		</nldd-container>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

export const GrootteLg = {
	name: 'Grootte lg',
	render: () => html`
	<nldd-container
		gap="16"
		horizontal-alignment="left"
	>
		<nldd-segmented-control
			value="list"
			variant="text"
			size="lg"
			accessible-label="Weergave"
		>
			<nldd-segmented-control-item
				value="list"
				text="Lijst"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="grid"
				text="Raster"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="card"
				text="Kaart"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-segmented-control
			value="bold"
			variant="icon"
			size="lg"
			accessible-label="Tekststijl"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="underline"
				text="Onderstreept"
				icon="underlined"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-segmented-control
			value="list"
			variant="icon-and-text"
			size="lg"
			accessible-label="Weergave"
		>
			<nldd-segmented-control-item
				value="list"
				text="Lijst"
				icon="list"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="kaarten"
				text="Kaarten"
				icon="rectangle-stack"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="agenda"
				text="Agenda"
				icon="calendar-event"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

export const MetSneltoets = {
	name: 'Met shortcut',
	render: () => html`
	<nldd-container
		gap="16"
		horizontal-alignment="left"
	>
		<nldd-segmented-control
			type="checkbox"
			variant="icon"
			accessible-label="Nadruk"
		>
			<nldd-segmented-control-item
				value="bold"
				text="Vet"
				icon="bold"
				shortcut="Ctrl+B"
				shortcut-mac="Cmd+B"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="italic"
				text="Cursief"
				icon="italic"
				shortcut="Ctrl+I"
				shortcut-mac="Cmd+I"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="strikethrough"
				text="Doorhalen"
				icon="strikethrough"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
		<nldd-segmented-control
			value="list"
			accessible-label="Weergave"
		>
			<nldd-segmented-control-item
				value="list"
				text="Lijst"
				shortcut="Ctrl+1"
				shortcut-mac="Cmd+1"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="kaarten"
				text="Kaarten"
				shortcut="Ctrl+2"
				shortcut-mac="Cmd+2"
			></nldd-segmented-control-item>
			<nldd-segmented-control-item
				value="agenda"
				text="Agenda"
				shortcut="Ctrl+3"
				shortcut-mac="Cmd+3"
			></nldd-segmented-control-item>
		</nldd-segmented-control>
	</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};
