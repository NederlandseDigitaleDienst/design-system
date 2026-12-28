import { html, nothing } from 'lit';
import './progress-bar.js';
import '../../layout/container/container.js';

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
 * `nldd-progress-bar` toont voortgang of een verdeling. Eén waarde of meerdere
 * segmenten. Twee varianten: `progress` (segmenten tellen op naar `max`, rest is
 * track) en `distribution` (segmenten verdelen het totaal, zoals
 * opslaggebruik). Geef ruwe getallen mee. De percentages rekent het component zelf uit.
 */
export default {
	title: 'Components/Status & Feedback/Progress Bar',
	component: 'nldd-progress-bar',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/status-and-feedback/progress-bar/progress-bar.ts',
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
		thickness: {
			control: 'select',
			options: ['sm', 'md', 'lg'],
			description: 'Dikte van de bar: 4, 8 of 16px',
			table: { defaultValue: { summary: 'md' } },
		},
		text: {
			control: 'text',
			description: 'Label boven de bar (links), en de naam voor een schermlezer',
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
			table: { defaultValue: { summary: 'inline' } },
		},
		indeterminate: {
			control: 'boolean',
			description: 'Toont een schuivende indicator-animatie',
			table: { defaultValue: { summary: false } },
		},
		value: {
			control: { type: 'number', min: 0 },
			description: 'Waarde, voor een balk met één segment',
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
		thickness: 'md',
		text: 'Bestanden uploaden',
		hideText: false,
		valueText: '',
		valueFormat: 'percentage',
		valueDisplay: 'inline',
		indeterminate: false,
		value: 60,
		max: 100,
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-progress-bar
		variant=${args.variant}
		color=${args.color}
		thickness=${args.thickness}
		text=${args.text || nothing}
		?hide-text=${args.hideText}
		value-text=${args.valueText || nothing}
		value-format=${args.valueFormat}
		value-display=${args.valueDisplay}
		?indeterminate=${args.indeterminate}
		value=${args.value}
		max=${args.max}
	></nldd-progress-bar>
`;

export const Standaard = {
	render: Template,
};

export const Diktes = {
	render: () => html`
		<nldd-container gap="24">
			<nldd-progress-bar
				thickness="lg"
				value="80"
				text="Groot (16px)"
			></nldd-progress-bar>
			<nldd-progress-bar
				thickness="md"
				value="60"
				text="Middel (8px)"
			></nldd-progress-bar>
			<nldd-progress-bar
				thickness="sm"
				value="40"
				text="Klein (4px)"
			></nldd-progress-bar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const Kleuren = {
	render: () => html`
		<nldd-container gap="12">
			${ALL_COLORS.map(c => html`
				<nldd-progress-bar
					color=${c}
					value="65"
					text=${c}
				></nldd-progress-bar>
			`)}
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MeerdereSegmenten = {
	name: 'Voortgang in meerdere segmenten',
	render: () => html`
		<nldd-progress-bar
			variant="progress"
			max="100"
			text="Verwerking"
			value-text="2 van 3 stappen voltooid"
		>
			<nldd-progress-bar-segment-indicator
				value="40"
				color="success"
				name="Geüpload"
			></nldd-progress-bar-segment-indicator>
			<nldd-progress-bar-segment-indicator
				value="30"
				color="hemelblauw"
				name="Verwerken"
			></nldd-progress-bar-segment-indicator>
		</nldd-progress-bar>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Meerdere segmenten in `progress` variant tellen op naar `max`. De resterende ruimte blijft track. Met `name` per segment genereren wij een leesbare aria-valuetext.',
			},
		},
	},
};

export const VariantDistribution = {
	name: 'Variant distribution',
	render: () => html`
		<nldd-progress-bar
			variant="distribution"
			thickness="lg"
			max="500"
			text="Opslag"
			value-text="350 GB van 500 GB"
		>
			<nldd-progress-bar-segment-indicator
				value="200"
				color="hemelblauw"
				name="Foto's"
				tooltip-text="Foto's: 200 GB (40%)"
			></nldd-progress-bar-segment-indicator>
			<nldd-progress-bar-segment-indicator
				value="100"
				color="oranje"
				name="Video's"
				tooltip-text="Video's: 100 GB (20%)"
			></nldd-progress-bar-segment-indicator>
			<nldd-progress-bar-segment-indicator
				value="50"
				color="paars"
				name="Documenten"
				tooltip-text="Documenten: 50 GB (10%)"
			></nldd-progress-bar-segment-indicator>
		</nldd-progress-bar>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'In de `distribution`-variant zijn de segmenten categorieën die samen een totaal vormen (bijv. opslaggebruik), geen opeenvolgende voortgang. Ze meten tegen `max`: hier 350 van 500 GB, dus de rest blijft lege track. Gebruik Rijkshuisstijlkleuren om segmenten visueel te onderscheiden. Tooltips zijn per segment expliciet ingesteld om eenheden te tonen (GB). Zonder `tooltip-text` zou de auto-tekst alleen `Foto\'s: 40%` tonen.',
			},
		},
	},
};

export const ToestandIndeterminate = {
	name: 'Toestand indeterminate',
	render: () => html`
		<nldd-progress-bar
			indeterminate
			color="accent"
			text="Bezig met laden"
		></nldd-progress-bar>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Geen bekende voortgang. De balk toont een doorlopende schuivende indicator. Bij `prefers-reduced-motion` wordt de animatie vervangen door een rustige pulse.',
			},
		},
	},
};

export const Waardeformaten = {
	name: 'Waardeformaten (value-format)',
	render: () => html`
		<nldd-container gap="16">
			<nldd-progress-bar
				value="60"
				max="100"
				text="Percentage"
				value-format="percentage"
			></nldd-progress-bar>
			<nldd-progress-bar
				value="60"
				max="100"
				text="Absoluut"
				value-format="absolute"
			></nldd-progress-bar>
			<nldd-progress-bar
				value="60"
				max="100"
				text="Breuk"
				value-format="fraction"
			></nldd-progress-bar>
			<nldd-progress-bar
				value="60"
				max="100"
				text="Custom (value-text)"
				value-text="Bijna klaar"
			></nldd-progress-bar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const Waardeweergave = {
	name: 'Waardeweergave (value-display)',
	render: () => html`
		<nldd-container gap="16">
			<nldd-progress-bar
				value="60"
				text="Inline (boven de balk)"
				value-display="inline"
			></nldd-progress-bar>
			<nldd-progress-bar
				value="60"
				text="Tooltip (hover de balk)"
				value-display="tooltip"
			></nldd-progress-bar>
			<nldd-progress-bar
				value="60"
				text="Verborgen"
				value-display="none"
			></nldd-progress-bar>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: '`value-display` bepaalt waar de waarde verschijnt: `inline` boven de balk, in een `tooltip` (hover/focus de balk), of `none` (verborgen).',
			},
		},
	},
};

export const ZonderCaption = {
	render: () => html`
		<nldd-progress-bar
			value="40"
			value-display="none"
		></nldd-progress-bar>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `value-display="none"` verschijnt geen caption, alleen de balk. Handig voor inline gebruik.',
			},
		},
	},
};
