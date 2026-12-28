import { html, nothing } from 'lit';
import './progress-circle.js';
import '../../layout/container/container.js';
import '../../content/icon/icon.js';

const SEMANTIC_COLORS = ['neutral', 'accent', 'success', 'warning', 'critical'] as const;

const RIJKSLEUREN = [
	'lintblauw', 'donkerblauw', 'hemelblauw', 'lichtblauw',
	'paars', 'violet',
	'robijnrood', 'roze', 'rood', 'oranje',
	'donkergeel', 'geel',
	'donkerbruin', 'bruin',
	'donkergroen', 'groen', 'mosgroen', 'mintgroen',
] as const;

const ALL_COLORS = [...SEMANTIC_COLORS, ...RIJKSLEUREN];

/**
 * `nldd-progress-circle` is een ronde voortgangsindicator met dezelfde
 * mogelijkheden als `nldd-progress-bar`: single-value of multi-segment, progress en distribution
 * varianten, 24 kleuren, indeterminate, en transitions tussen
 * determinate/indeterminate. Label staat onder de cirkel.
 */
export default {
	title: 'Components/Status & Feedback/Progress Circle',
	component: 'nldd-progress-circle',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/status-and-feedback/progress-circle/progress-circle.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['progress', 'distribution'],
			description: 'Semantiek voor ARIA en visualisatie',
			table: { defaultValue: { summary: 'progress' } },
		},
		color: {
			control: 'select',
			options: ALL_COLORS,
			description: 'Kleur van het single-segment',
			table: { defaultValue: { summary: 'accent' } },
		},
		size: {
			control: 'select',
			options: ['16', '20', '24', '28', '32', '40', '44', '48', '56', '64', '80', '96'],
			description: 'Diameter in px (zelfde set als nldd-icon)',
			table: { defaultValue: { summary: '28' } },
		},
		thickness: {
			control: 'select',
			options: ['sm', 'md'],
			description: 'Dikte van de lijn: `sm` zoals die van nldd-activity-indicator, `md` groeit mee met de grootte',
			table: { defaultValue: { summary: 'md' } },
		},
		iconAligned: {
			name: 'icon-aligned',
			description: 'Tekent de ring op 5/6 van `size`, gecentreerd, zodat hij uitlijnt met een icoon van dezelfde maat',
		},
		text: {
			control: 'text',
			description: 'Label onder de cirkel, en de naam voor een schermlezer',
		},
		hideText: {
			name: 'hide-text',
			control: 'boolean',
			description: 'Houdt het label uit beeld: `text` is dan alleen de naam voor een schermlezer',
			table: { defaultValue: { summary: false } },
		},
		valueText: {
			name: 'value-text',
			control: 'text',
			description: 'De waarde zoals hij in beeld staat en zoals een schermlezer hem hoort, in plaats van die uit `value-format`',
		},
		valueFormat: {
			name: 'value-format',
			control: 'select',
			options: ['percentage', 'absolute', 'fraction'],
			description: 'Format van de getoonde waarde',
			table: { defaultValue: { summary: 'percentage' } },
		},
		valueDisplay: {
			name: 'value-display',
			control: 'select',
			options: ['inline', 'tooltip', 'none'],
			description: 'Waar de waarde verschijnt: inline, tooltip of verborgen',
			table: { defaultValue: { summary: 'tooltip' } },
		},
		indeterminate: {
			control: 'boolean',
			description: 'Toont een draaiende indicator-animatie',
			table: { defaultValue: { summary: false } },
		},
		value: {
			control: { type: 'number', min: 0 },
			description: 'Waarde, voor een cirkel met één segment',
		},
		max: {
			control: { type: 'number', min: 1 },
			description: 'Totaalwaarde',
			table: { defaultValue: { summary: 100 } },
		},
	},
	args: {
		variant: 'progress',
		color: 'accent',
		size: '28',
		thickness: 'md',
		text: 'Bestanden uploaden',
		hideText: false,
		valueText: '',
		valueFormat: 'percentage',
		valueDisplay: 'tooltip',
		indeterminate: false,
		value: 60,
		max: 100,
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-progress-circle
		variant=${args.variant}
		color=${args.color}
		size=${args.size}
		thickness=${args.thickness}
		text=${args.text || nothing}
		?hide-text=${args.hideText}
		value-text=${args.valueText || nothing}
		value-format=${args.valueFormat}
		value-display=${args.valueDisplay}
		?indeterminate=${args.indeterminate}
		value=${args.value}
		max=${args.max}
	></nldd-progress-circle>
`;

export const Standaard = {
	render: Template,
};

export const Grootten = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
			vertical-alignment="center"
		>
			<nldd-progress-circle
				size="96"
				value="60"
				text="96"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="80"
				value="60"
				text="80"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				text="56"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="48"
				value="60"
				text="48"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="32"
				value="60"
				text="32"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="24"
				value="60"
				text="24"
			></nldd-progress-circle>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const Diktes = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
			vertical-alignment="center"
		>
			<nldd-progress-circle
				size="48"
				value="60"
				text="md"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="48"
				thickness="sm"
				value="60"
				text="sm"
			></nldd-progress-circle>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `thickness="sm"` is de lijn zo dik als die van `nldd-activity-indicator`. Gebruik dat waar de cirkel de plek van een activity indicator inneemt, zoals bij een bestand dat uploadt.',
			},
		},
	},
};

export const NaastEenIcoon = {
	name: 'Naast een icoon',
	render: () => html`
		<nldd-container
			layout="row"
			gap="8"
			vertical-alignment="center"
		>
			<nldd-icon
				icon="file-pdf"
				size="48"
				aria-hidden="true"
			></nldd-icon>
			<nldd-progress-circle
				size="48"
				thickness="sm"
				icon-aligned
				text="Offerte dak.pdf wordt geüpload"
				hide-text
				value="60"
				value-display="none"
			></nldd-progress-circle>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `icon-aligned` staat de ring op 5/6 van zijn vak, met dezelfde ruimte rondom als een icoon. Zo neemt de cirkel de plek van een icoon in zonder dat iets verspringt, zoals in `nldd-attachment`.',
			},
		},
	},
};

export const Kleuren = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="24"
		>
			${ALL_COLORS.map(c => html`
				<nldd-progress-circle
					color=${c}
					value="65"
					text=${c}
					size="56"
				></nldd-progress-circle>
			`)}
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MeerdereSegmenten = {
	name: 'Voortgang in meerdere segmenten',
	render: () => html`
		<nldd-progress-circle
			variant="progress"
			size="80"
			max="100"
			text="Verwerking"
		>
			<nldd-progress-circle-segment-indicator
				value="40"
				color="success"
				name="Geüpload"
			></nldd-progress-circle-segment-indicator>
			<nldd-progress-circle-segment-indicator
				value="30"
				color="hemelblauw"
				name="Verwerken"
			></nldd-progress-circle-segment-indicator>
		</nldd-progress-circle>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'In de `progress`-variant tellen segmenten op naar `max`. De resterende ruimte blijft het lege track-deel. De tooltip combineert alle segmenten plus de totale voortgang.',
			},
		},
	},
};

export const VariantDistribution = {
	name: 'Variant distribution',
	render: () => html`
		<nldd-progress-circle
			variant="distribution"
			size="80"
			max="500"
			text="Opslag (350 van 500 GB)"
		>
			<nldd-progress-circle-segment-indicator
				value="200"
				color="hemelblauw"
				name="Foto's"
			></nldd-progress-circle-segment-indicator>
			<nldd-progress-circle-segment-indicator
				value="100"
				color="oranje"
				name="Video's"
			></nldd-progress-circle-segment-indicator>
			<nldd-progress-circle-segment-indicator
				value="50"
				color="paars"
				name="Documenten"
			></nldd-progress-circle-segment-indicator>
		</nldd-progress-circle>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'In de `distribution`-variant zijn de segmenten categorieën binnen een totaal, geen voortgang. Net als progress meten ze tegen `max`: hier 350 van 500 GB, dus de rest blijft lege track. Gebruik Rijkshuisstijlkleuren om de segmenten te onderscheiden, geen `neutral`, want die valt weg tegen de track. Gaps tussen segmenten zijn 2px. Tooltip toont alle categorieën met percentages.',
			},
		},
	},
};

export const ToestandIndeterminate = {
	name: 'Toestand indeterminate',
	render: () => html`
		<nldd-progress-circle
			indeterminate
			color="accent"
			text="Bezig met laden"
		></nldd-progress-circle>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een vaste boog draait rond de cirkel. Bij `prefers-reduced-motion` wordt de animatie vervangen door een rustige pulse.',
			},
		},
	},
};

export const Waardeformaten = {
	name: 'Waardeformaten (value-format)',
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
			vertical-alignment="top"
		>
			<nldd-progress-circle
				size="56"
				value="60"
				max="100"
				text="Percentage"
				value-format="percentage"
				value-display="inline"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				max="100"
				text="Absoluut"
				value-format="absolute"
				value-display="inline"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				max="100"
				text="Breuk"
				value-format="fraction"
				value-display="inline"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				max="100"
				text="Custom (value-text)"
				value-text="Bijna klaar"
				value-display="inline"
			></nldd-progress-circle>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const Waardeweergave = {
	name: 'Waardeweergave (value-display)',
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
			vertical-alignment="top"
		>
			<nldd-progress-circle
				size="56"
				value="60"
				text="Inline (onder de label)"
				value-display="inline"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				text="Tooltip (hover de cirkel)"
				value-display="tooltip"
			></nldd-progress-circle>
			<nldd-progress-circle
				size="56"
				value="60"
				text="Verborgen"
				value-display="none"
			></nldd-progress-circle>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: '`value-display` bepaalt waar de waarde verschijnt: `inline` als secundaire tekst onder de label, in een `tooltip` (hover/focus de cirkel), of `none` (verborgen).',
			},
		},
	},
};

export const ZonderLabelInBeeld = {
	name: 'Zonder label in beeld',
	render: () => html`
		<nldd-progress-circle
			size="56"
			text="Offerte dak.pdf wordt geüpload"
			hide-text
			value="40"
			value-display="none"
		></nldd-progress-circle>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `hide-text` en `value-display="none"` staat alleen de cirkel in beeld. Een schermlezer hoort nog steeds `text` als naam, en de waarde.',
			},
		},
	},
};
