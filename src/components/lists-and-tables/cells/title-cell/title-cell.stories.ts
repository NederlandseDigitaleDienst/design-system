import { html, nothing } from 'lit';
import './title-cell.js';
import '../../../content/tag/tag.js';
import '../../../layout/container/container.js';
import '../../list/list.js';
import '../../list-item/list-item.js';
import '../../../content/text/text.js';
import '../../../layout/spacer/spacer.js';

/**
 * `nldd-title-cell` is een cel voor een titel in een lijst, met een optionele
 * overline en ondersteunende tekst.
 */
export default {
	title: 'Components/Lists & Tables/Cells/Title Cell',
	component: 'nldd-title-cell',
	tags: ['autodocs'],
	args: {
		color: 'content',
		size: '',
		width: '',
		minWidth: '',
		maxWidth: '',
		minHeight: '',
		horizontalAlignment: 'left',
		verticalAlignment: 'center',
		hideAbove: '',
		hideBelow: '',
		text: 'Titelcel',
		supportingText: '',
		overline: '',
		headingLevel: undefined,
	},
	argTypes: {
		color: {
			control: 'select',
			options: ['content', 'secondary', 'accent', 'success', 'warning', 'critical'],
			description: 'Tekstkleurvariant. `secondary` maakt de titel rustiger; `accent`, `success`, `warning` en `critical` kleuren alle drie de gebieden.',
			table: { defaultValue: { summary: 'content' } },
		},
		size: {
			control: 'select',
			options: ['(auto)', 'display-1', 'display-2', 'display-3', 'display-4', 'display-5', 'display-6'],
			mapping: { '(auto)': '' },
			description: 'Visuele grootte van de titel. Zonder is hij `display-5`, en `display-6` in een tabelrij.',
			table: { defaultValue: { summary: '(auto)' } },
		},
		width: {
			control: 'text',
			description: "'full', 'fit-content', of een CSS-lengte (bv. '200px', '20rem')",
			table: { defaultValue: { summary: 'full' } },
		},
		minWidth: {
			name: 'min-width',
			control: 'text',
			description: "Minimale breedte als CSS-lengte (bv. '80px', '5rem')",
		},
		maxWidth: {
			name: 'max-width',
			control: 'text',
			description: "Maximale breedte als CSS-lengte (bv. '300px', '20rem')",
		},
		minHeight: {
			name: 'min-height',
			control: 'text',
			description: "Minimale hoogte als CSS-lengte (bv. '44px', '3rem')",
		},
		horizontalAlignment: {
			name: 'horizontal-alignment',
			control: 'select',
			options: ['left', 'center', 'right'],
			description: 'Horizontale uitlijning van de tekst',
			table: { defaultValue: { summary: 'left' } },
		},
		verticalAlignment: {
			name: 'vertical-alignment',
			control: 'select',
			options: ['top', 'center', 'bottom'],
			description: 'Verticale uitlijning van de cel',
			table: { defaultValue: { summary: 'center' } },
		},
		hideAbove: {
			name: 'hide-above',
			control: 'text',
			description: 'Verberg wanneer cells-container breder is dan deze CSS-lengte (bv. "1200px")',
		},
		hideBelow: {
			name: 'hide-below',
			control: 'text',
			description: 'Verberg wanneer cells-container smaller is dan deze CSS-lengte (bv. "320px", "20rem")',
		},
		text: {
			control: 'text',
			description: 'Titeltekst. Ondersteunt **vet**-markeringen. Valt terug op de default-slot als deze leeg is.',
		},
		supportingText: {
			control: 'text',
			name: 'supporting-text',
			description: 'Optionele ondersteunende tekst onder de titel. Ondersteunt **vet**-markeringen. Valt terug op de `supporting-text`-slot als deze leeg is.',
		},
		overline: {
			control: 'text',
			description: 'Optionele overline-tekst boven de titel. Ondersteunt **vet**-markeringen. Valt terug op de `overline`-slot als deze leeg is.',
		},
		headingLevel: {
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6],
			mapping: { '(geen)': undefined },
			name: 'heading-level',
			description: 'Heading-niveau (1–6). Zonder waarde wordt een `<p>` gerenderd.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		hyphens: {
			description: 'Breekt een woord van 6 letters of meer af per lettergreep, met een streepje. Daar is een `lang` op de pagina voor nodig; zonder breekt een te lang woord tussen twee letters',
		},
		rowHeader: {
			name: 'row-header',
			description: 'Maakt deze cel in een `nldd-table` de kop van zijn rij, zodat een schermlezer de rij erbij noemt. De cel ziet er hetzelfde uit',
		},
		reorderHandle: {
			name: 'reorder-handle',
			description: 'Maakt deze cel de greep waaraan je de rij versleept in een `nldd-list` met `reorderable`. De cel staat er alleen als je de rij kunt verslepen',
		},
		query: {
			description: 'Zoektekst die vet wordt in de tekst van de cel. Leeg markeert niets',
		},
		queryMarkMode: {
			name: 'query-mark-mode',
			description: 'Wat er vet wordt: met `match` wat overeenkomt met `query`, met `predictive` juist de rest',
		},
	},
};

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-title-cell
			color=${args.color}
			size=${args.size || nothing}
			width=${args.width || nothing}
			horizontal-alignment=${args.horizontalAlignment}
			vertical-alignment=${args.verticalAlignment}
			hide-above=${args.hideAbove || nothing}
			hide-below=${args.hideBelow || nothing}
			text=${args.text}
			supporting-text=${args.supportingText}
			overline=${args.overline}
			heading-level=${args.headingLevel ?? nothing}
		></nldd-title-cell>
	`,
};

export const Secundair = {
	render: () => html`
		<nldd-title-cell
			color="secondary"
			overline="Overline"
			text="Titelcel (secondary)"
			supporting-text="Ondertitel"
		></nldd-title-cell>
	`,
	parameters: {
		docs: {
			description: {
				story: 'De secondary-variant maakt de titel rustiger zodat hij aansluit op de gedempte overline/supporting-text. Handig voor minder belangrijke rijen.',
			},
		},
	},
};

export const Accent = {
	render: () => html`
		<nldd-title-cell
			color="accent"
			overline="Overline"
			text="Titelcel (accent)"
			supporting-text="Ondertitel"
		></nldd-title-cell>
	`,
	parameters: {
		docs: {
			description: {
				story: 'De accent-variant kleurt alle drie tekstvelden (overline, titel, supporting-text) zodat de cel als één samenhangende highlight leest.',
			},
		},
	},
};

export const Statuskleuren = {
	render: () => html`
		<nldd-list accessible-label="Statuskleuren">
			<nldd-list-item>
				<nldd-title-cell
					color="success"
					overline="Status"
					text="Goedgekeurd"
					supporting-text="Verwerkt op 9 mei 2026"
				></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-title-cell
					color="warning"
					overline="Status"
					text="Wacht op actie"
					supporting-text="Reactie binnen 5 werkdagen"
				></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-title-cell
					color="critical"
					overline="Status"
					text="Afgewezen"
					supporting-text="Bekijk de toelichting"
				></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Status varianten tinten alle drie de tekstvelden zodat de hele titel-cel als de status leest. Combineer altijd met een tekstuele indicator, want kleur alleen is geen toegankelijke status-aanduiding.',
			},
		},
	},
};

export const MetOverline = {
	render: () => html`
		<nldd-title-cell
			overline="Overline"
			text="Titelcel"
		></nldd-title-cell>
	`,
};

export const MetSupportingText = {
	render: () => html`
		<nldd-title-cell
			text="Titelcel"
			supporting-text="Ondertitel"
		></nldd-title-cell>
	`,
};

export const MetOverlineEnSupportingText = {
	render: () => html`
		<nldd-title-cell
			overline="Overline"
			text="Titelcel"
			supporting-text="Ondertitel"
		></nldd-title-cell>
	`,
};

export const AlleGrootten = {
	render: () => html`
		<nldd-list accessible-label="Grootten">
			${[1, 2, 3, 4, 5, 6].map(s => html`
				<nldd-list-item>
					<nldd-title-cell
						size="display-${s}"
						text="Titelcel (display-${s})"
					></nldd-title-cell>
				</nldd-list-item>
			`)}
		</nldd-list>
	`,
};

export const HorizontaleUitlijning = {
	render: () => html`
		<nldd-list accessible-label="Horizontale uitlijning">
			<nldd-list-item>
				<nldd-title-cell
					horizontal-alignment="left"
					class="cell-bounds"
					overline="Overline"
					text="Titelcel (links)"
					supporting-text="Ondertitel"
				></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-title-cell
					horizontal-alignment="right"
					class="cell-bounds"
					overline="Overline"
					text="Titelcel (rechts)"
					supporting-text="Ondertitel"
				></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
};

export const VerticaleUitlijning = {
	render: () => html`
		<div style="display: flex; gap: 8px; height: 80px;">
			<nldd-title-cell
				vertical-alignment="top"
				class="cell-bounds"
				text="Boven"
			></nldd-title-cell>
			<nldd-title-cell
				vertical-alignment="center"
				class="cell-bounds"
				text="Midden"
			></nldd-title-cell>
			<nldd-title-cell
				vertical-alignment="bottom"
				class="cell-bounds"
				text="Onder"
			></nldd-title-cell>
		</div>
	`,
};

export const TagInDeSlot = {
	render: () => html`
		<nldd-container
			gap="16"
			max-width="480px"
		>
			<nldd-container>
				<nldd-text
					size="xs"
					color="secondary"
					text="Overline slot: een tag als statuslabel boven de titel."
				></nldd-text>
				<nldd-spacer size="4"></nldd-spacer>
				<nldd-list accessible-label="Overline slot">
					<nldd-list-item>
						<nldd-title-cell
							text="Aanvraag huurtoeslag"
							supporting-text="Ingediend op 9 mei 2026"
						>
							<p slot="overline">
								<nldd-tag
									color="success"
									size="sm"
									text="Goedgekeurd"
								></nldd-tag>
							</p>
						</nldd-title-cell>
					</nldd-list-item>
				</nldd-list>
			</nldd-container>
			<nldd-container>
				<nldd-text
					size="xs"
					color="secondary"
					text="Default slot: een inline tag binnen de titel."
				></nldd-text>
				<nldd-spacer size="4"></nldd-spacer>
				<nldd-list accessible-label="Default slot">
					<nldd-list-item>
						<nldd-title-cell
							overline="Sectie"
							supporting-text="3 items"
						>
							<p>Aardappelen <nldd-tag color="accent" size="sm" text="Nieuw"></nldd-tag></p>
						</nldd-title-cell>
					</nldd-list-item>
				</nldd-list>
			</nldd-container>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: `
Elk tekstgebied (overline, default, supporting-text) accepteert óf een attribuut óf slotted DOM. Wanneer een slot gevuld is, vervangt het de attribuut-render voor dat gebied.

Gebruik dit voor zelfdragende custom elementen zoals \`<nldd-tag>\`, \`<nldd-icon>\` of \`<nldd-badge>\`. Die hebben hun eigen shadow DOM en zien er overal goed uit. Voor rauwe inline elementen zoals \`<a>\`, \`<strong>\` of \`<code>\` styled een title-cell niets. Gebruik \`<nldd-cell>\` met \`<nldd-rich-text>\` voor rijke content.

\`query\` highlighting en \`**bold**\` parsing zijn alleen actief op de attribuut-route. Slotted content wordt as-is getoond.
				`.trim(),
			},
		},
	},
};

export const ZoektermMarkeren = {
	render: () => html`
		<nldd-container
			gap="16"
			max-width="480px"
		>
			<nldd-container>
				<nldd-text
					size="xs"
					color="secondary"
					text="predictive (default): vet de niet-gematchte rest."
				></nldd-text>
				<nldd-spacer size="4"></nldd-spacer>
				<nldd-list accessible-label="Predictive">
					<nldd-list-item>
						<nldd-title-cell
							text="Aardappelen"
							query="aa"
						></nldd-title-cell>
					</nldd-list-item>
				</nldd-list>
			</nldd-container>
			<nldd-container>
				<nldd-text
					size="xs"
					color="secondary"
					text="match: vet de gematchte query."
				></nldd-text>
				<nldd-spacer size="4"></nldd-spacer>
				<nldd-list accessible-label="Match">
					<nldd-list-item>
						<nldd-title-cell
							text="Aardappel knolgewas"
							query="aar"
							query-mark-mode="match"
						></nldd-title-cell>
					</nldd-list-item>
				</nldd-list>
			</nldd-container>
			<nldd-container>
				<nldd-text
					size="xs"
					color="secondary"
					text="Werkt op text, overline en supporting-text."
				></nldd-text>
				<nldd-spacer size="4"></nldd-spacer>
				<nldd-list accessible-label="Alle tekstvelden">
					<nldd-list-item>
						<nldd-title-cell
							overline="Groente"
							text="Aardappelen"
							supporting-text="Ook: pieper, knol"
							query="ap"
						></nldd-title-cell>
					</nldd-list-item>
				</nldd-list>
			</nldd-container>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: `
Zet \`query\` op een substring en de cel vet automatisch de match in \`text\`, \`overline\` en \`supporting-text\`. Gebruik \`query-mark-mode\` om de strategie te kiezen:

- \`'predictive'\` (default): vet de niet-gematchte rest, volgens het ARIA APG combobox-patroon.
- \`'match'\`: vet de gematchte query. Handig om zoektermen in langere tekst te markeren.
				`.trim(),
			},
		},
	},
};
