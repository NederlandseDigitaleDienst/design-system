import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import './container.js';
import '../../content/rich-text/rich-text.js';
import '../../content/text/text.js';
import '../../content/tag/tag.js';
import '../card/card.js';

const SIZES = ['0', '2', '4', '6', '8', '10', '12', '16', '20', '24', '28', '32', '40', '44', '48', '56', '64', '80', '96'];

const sizeControl = (description: string) => ({
	control: 'select',
	options: ['(geen)', ...SIZES],
	mapping: { '(geen)': undefined },
	description,
	table: { defaultValue: { summary: '(geen)' } },
});

/**
 * `nldd-container` is een eenvoudige layout-primitive: kies een layout-modus, geef
 * een gap, optioneel uitlijning, en padding. Gebruik hem voor de ruimte rond en
 * tussen de kinderen van één gebied, zoals een rij knoppen of een raster kaarten.
 *
 * ## Gebruik
 * ```html
 * <nldd-container
 * 	layout="wrap"
 * 	gap="12"
 * 	padding="16"
 * 	sm-padding="8"
 * >
 *   <nldd-text text="Eerste item"></nldd-text>
 *   <nldd-text text="Tweede item"></nldd-text>
 * </nldd-container>
 * ```
 */
export default {
	title: 'Components/Layout/Container',
	component: 'nldd-container',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/layout/container/container.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		layout: undefined,
		columnCount: undefined,
		smColumnCount: undefined,
		mdColumnCount: undefined,
		lgColumnCount: undefined,
		width: '',
		minWidth: '',
		maxWidth: '',
		minHeight: '',
		grow: false,
		gap: undefined,
		smGap: undefined,
		mdGap: undefined,
		lgGap: undefined,
		padding: '16',
		paddingInline: undefined,
		paddingBlock: undefined,
		paddingTop: undefined,
		paddingRight: undefined,
		paddingBottom: undefined,
		paddingLeft: undefined,
		smPadding: undefined,
		smPaddingInline: undefined,
		smPaddingBlock: undefined,
		smPaddingTop: undefined,
		smPaddingRight: undefined,
		smPaddingBottom: undefined,
		smPaddingLeft: undefined,
		mdPadding: undefined,
		mdPaddingInline: undefined,
		mdPaddingBlock: undefined,
		mdPaddingTop: undefined,
		mdPaddingRight: undefined,
		mdPaddingBottom: undefined,
		mdPaddingLeft: undefined,
		lgPadding: undefined,
		lgPaddingInline: undefined,
		lgPaddingBlock: undefined,
		lgPaddingTop: undefined,
		lgPaddingRight: undefined,
		lgPaddingBottom: undefined,
		lgPaddingLeft: undefined,
		horizontalAlignment: undefined,
		verticalAlignment: undefined,
	},
	argTypes: {
		layout: {
			control: 'select',
			options: ['(geen)', 'stack', 'row', 'wrap', 'grid', 'columns', 'lanes'],
			mapping: { '(geen)': undefined },
			description: 'Layout-modus',
			table: { defaultValue: { summary: 'stack' } },
		},
		columnCount: {
			name: 'column-count',
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6, 7, 8],
			mapping: { '(geen)': undefined },
			description: 'Aantal kolommen (grid/columns)',
			table: { defaultValue: { summary: '(geen)' } },
		},
		smColumnCount: {
			name: 'sm-column-count',
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6, 7, 8],
			mapping: { '(geen)': undefined },
			description: 'Kolom-aantal bij sm container-breedte',
			table: { defaultValue: { summary: '(geen)' } },
		},
		mdColumnCount: {
			name: 'md-column-count',
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6, 7, 8],
			mapping: { '(geen)': undefined },
			description: 'Kolom-aantal bij md container-breedte',
			table: { defaultValue: { summary: '(geen)' } },
		},
		lgColumnCount: {
			name: 'lg-column-count',
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6, 7, 8],
			mapping: { '(geen)': undefined },
			description: 'Kolom-aantal bij lg container-breedte',
			table: { defaultValue: { summary: '(geen)' } },
		},

		width: {
			control: 'text',
			description: '`full`, `fit-content` of een CSS-lengte (bijv. `480px`)',
			table: { defaultValue: { summary: 'full' } },
		},
		minWidth: {
			name: 'min-width',
			control: 'text',
			description: 'Minimale breedte als CSS-lengte (bijv. `280px`)',
		},
		maxWidth: {
			name: 'max-width',
			control: 'text',
			description: 'Maximale breedte als CSS-lengte (bijv. `480px`)',
		},
		minHeight: {
			name: 'min-height',
			control: 'text',
			description: 'Minimale hoogte als CSS-lengte (bijv. `240px`), inclusief padding',
		},
		grow: {
			control: 'boolean',
			description: 'Neemt de ruimte die de ouder overheeft, zoals de hoogte van een korte `nldd-page`',
			table: { defaultValue: { summary: false } },
		},

		gap: sizeControl('Gap tussen kinderen'),
		smGap: { name: 'sm-gap', ...sizeControl('Gap bij sm') },
		mdGap: { name: 'md-gap', ...sizeControl('Gap bij md') },
		lgGap: { name: 'lg-gap', ...sizeControl('Gap bij lg') },

		padding: sizeControl('Padding voor alle zijden'),
		paddingInline: { name: 'padding-inline', ...sizeControl('Padding links en rechts') },
		paddingBlock: { name: 'padding-block', ...sizeControl('Padding boven en onder') },
		paddingTop: { name: 'padding-top', ...sizeControl('Padding boven') },
		paddingRight: { name: 'padding-right', ...sizeControl('Padding rechts') },
		paddingBottom: { name: 'padding-bottom', ...sizeControl('Padding onder') },
		paddingLeft: { name: 'padding-left', ...sizeControl('Padding links') },

		smPadding: { name: 'sm-padding', ...sizeControl('Padding bij sm') },
		smPaddingInline: { name: 'sm-padding-inline', ...sizeControl('Padding inline bij sm') },
		smPaddingBlock: { name: 'sm-padding-block', ...sizeControl('Padding block bij sm') },
		smPaddingTop: { name: 'sm-padding-top', ...sizeControl('Padding top bij sm') },
		smPaddingRight: { name: 'sm-padding-right', ...sizeControl('Padding right bij sm') },
		smPaddingBottom: { name: 'sm-padding-bottom', ...sizeControl('Padding bottom bij sm') },
		smPaddingLeft: { name: 'sm-padding-left', ...sizeControl('Padding left bij sm') },

		mdPadding: { name: 'md-padding', ...sizeControl('Padding bij md') },
		mdPaddingInline: { name: 'md-padding-inline', ...sizeControl('Padding inline bij md') },
		mdPaddingBlock: { name: 'md-padding-block', ...sizeControl('Padding block bij md') },
		mdPaddingTop: { name: 'md-padding-top', ...sizeControl('Padding top bij md') },
		mdPaddingRight: { name: 'md-padding-right', ...sizeControl('Padding right bij md') },
		mdPaddingBottom: { name: 'md-padding-bottom', ...sizeControl('Padding bottom bij md') },
		mdPaddingLeft: { name: 'md-padding-left', ...sizeControl('Padding left bij md') },

		lgPadding: { name: 'lg-padding', ...sizeControl('Padding bij lg') },
		lgPaddingInline: { name: 'lg-padding-inline', ...sizeControl('Padding inline bij lg') },
		lgPaddingBlock: { name: 'lg-padding-block', ...sizeControl('Padding block bij lg') },
		lgPaddingTop: { name: 'lg-padding-top', ...sizeControl('Padding top bij lg') },
		lgPaddingRight: { name: 'lg-padding-right', ...sizeControl('Padding right bij lg') },
		lgPaddingBottom: { name: 'lg-padding-bottom', ...sizeControl('Padding bottom bij lg') },
		lgPaddingLeft: { name: 'lg-padding-left', ...sizeControl('Padding left bij lg') },

		horizontalAlignment: {
			name: 'horizontal-alignment',
			control: 'select',
			options: ['(geen)', 'left', 'center', 'right'],
			mapping: { '(geen)': undefined },
			description: 'Horizontale uitlijning',
			table: { defaultValue: { summary: '(geen)' } },
		},
		verticalAlignment: {
			name: 'vertical-alignment',
			control: 'select',
			options: ['(geen)', 'top', 'center', 'bottom'],
			mapping: { '(geen)': undefined },
			description: 'Verticale uitlijning',
			table: { defaultValue: { summary: '(geen)' } },
		},
		order: {
			description: 'Plek van een kind in de container; de laagste komt eerst',
		},
		smOrder: {
			name: 'sm-order',
			description: 'Plek van een kind op sm; de laagste komt eerst',
		},
		mdOrder: {
			name: 'md-order',
			description: 'Plek van een kind op md; de laagste komt eerst',
		},
		lgOrder: {
			name: 'lg-order',
			description: 'Plek van een kind op lg; de laagste komt eerst',
		},
		hideOn: {
			name: 'hide-on',
			description: 'Verbergt de container op een apparaat met alleen touch (`touch`), of met een muis of trackpad (`pointer`). Voor iets dat maar met één van de twee werkt, zoals een instelling over hover. Niet voor inhoud',
		},
		list: {
			description: 'Maakt van de kinderen een lijst voor een schermlezer, die dan zegt hoeveel het er zijn. Voor een reeks gelijksoortige dingen, zoals tags of cards. Je ziet geen verschil',
		},
	},
};

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-container
			layout=${ifDefined(args.layout)}
			column-count=${ifDefined(args.columnCount)}
			sm-column-count=${ifDefined(args.smColumnCount)}
			md-column-count=${ifDefined(args.mdColumnCount)}
			lg-column-count=${ifDefined(args.lgColumnCount)}
			width=${args.width || nothing}
			min-width=${args.minWidth || nothing}
			max-width=${args.maxWidth || nothing}
			min-height=${args.minHeight || nothing}
			?grow=${args.grow}
			gap=${ifDefined(args.gap)}
			sm-gap=${ifDefined(args.smGap)}
			md-gap=${ifDefined(args.mdGap)}
			lg-gap=${ifDefined(args.lgGap)}
			padding=${ifDefined(args.padding)}
			padding-inline=${ifDefined(args.paddingInline)}
			padding-block=${ifDefined(args.paddingBlock)}
			padding-top=${ifDefined(args.paddingTop)}
			padding-right=${ifDefined(args.paddingRight)}
			padding-bottom=${ifDefined(args.paddingBottom)}
			padding-left=${ifDefined(args.paddingLeft)}
			sm-padding=${ifDefined(args.smPadding)}
			sm-padding-inline=${ifDefined(args.smPaddingInline)}
			sm-padding-block=${ifDefined(args.smPaddingBlock)}
			sm-padding-top=${ifDefined(args.smPaddingTop)}
			sm-padding-right=${ifDefined(args.smPaddingRight)}
			sm-padding-bottom=${ifDefined(args.smPaddingBottom)}
			sm-padding-left=${ifDefined(args.smPaddingLeft)}
			md-padding=${ifDefined(args.mdPadding)}
			md-padding-inline=${ifDefined(args.mdPaddingInline)}
			md-padding-block=${ifDefined(args.mdPaddingBlock)}
			md-padding-top=${ifDefined(args.mdPaddingTop)}
			md-padding-right=${ifDefined(args.mdPaddingRight)}
			md-padding-bottom=${ifDefined(args.mdPaddingBottom)}
			md-padding-left=${ifDefined(args.mdPaddingLeft)}
			lg-padding=${ifDefined(args.lgPadding)}
			lg-padding-inline=${ifDefined(args.lgPaddingInline)}
			lg-padding-block=${ifDefined(args.lgPaddingBlock)}
			lg-padding-top=${ifDefined(args.lgPaddingTop)}
			lg-padding-right=${ifDefined(args.lgPaddingRight)}
			lg-padding-bottom=${ifDefined(args.lgPaddingBottom)}
			lg-padding-left=${ifDefined(args.lgPaddingLeft)}
			horizontal-alignment=${ifDefined(args.horizontalAlignment)}
			vertical-alignment=${ifDefined(args.verticalAlignment)}
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Eerste item."></nldd-text>
			<nldd-text text="Tweede item."></nldd-text>
		</nldd-container>
	`,
};

export const LayoutStack = {
	render: () => html`
		<nldd-container
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Eerste"></nldd-text>
			<nldd-text text="Tweede"></nldd-text>
			<nldd-text text="Derde"></nldd-text>
		</nldd-container>
	`,
	name: 'Layout: stack (standaard)',
};

export const LayoutRow = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Eerste"></nldd-text>
			<nldd-text text="Tweede"></nldd-text>
			<nldd-text text="Derde"></nldd-text>
		</nldd-container>
	`,
	name: 'Layout: row',
};

export const LayoutWrap = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150); max-width: 320px;"
		>
			<nldd-tag>Item één</nldd-tag>
			<nldd-tag>Item twee</nldd-tag>
			<nldd-tag>Item drie</nldd-tag>
			<nldd-tag>Item vier</nldd-tag>
			<nldd-tag>Item vijf</nldd-tag>
		</nldd-container>
	`,
	name: 'Layout: wrap',
};

/**
 * Met `list` is de container voor een screenreader een lijst, en elk kind een
 * item: je hoort hoeveel het er zijn en kunt de rij overslaan. Voor een rij tags
 * of een groep kaarten of tegels die bij elkaar horen. Er verandert niets aan
 * het beeld.
 */
export const AlsLijst = {
	render: () => html`
		<nldd-container
			list
			layout="wrap"
			gap="8"
		>
			<nldd-tag>Dakisolatie</nldd-tag>
			<nldd-tag>Warmtepomp</nldd-tag>
			<nldd-tag>In behandeling</nldd-tag>
		</nldd-container>
	`,
	name: 'Als lijst',
};

export const LayoutGrid = {
	render: () => html`
		<nldd-container
			layout="grid"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Cell één"></nldd-text>
			<nldd-text text="Cell twee"></nldd-text>
			<nldd-text text="Cell drie"></nldd-text>
			<nldd-text text="Cell vier"></nldd-text>
			<nldd-text text="Cell vijf"></nldd-text>
			<nldd-text text="Cell zes"></nldd-text>
		</nldd-container>
	`,
	name: 'Layout: grid (auto-fit, min 280px)',
};

export const LayoutColumns = {
	render: () => html`
		<nldd-container
			layout="columns"
			gap="24"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Eerste link in de lijst"></nldd-text>
			<nldd-text text="Tweede link"></nldd-text>
			<nldd-text text="Derde link in de lijst"></nldd-text>
			<nldd-text text="Vierde link"></nldd-text>
			<nldd-text text="Vijfde link in de lijst"></nldd-text>
			<nldd-text text="Zesde link"></nldd-text>
			<nldd-text text="Zevende link in de lijst"></nldd-text>
			<nldd-text text="Achtste link"></nldd-text>
		</nldd-container>
	`,
	name: 'Layout: columns (multicol, min 280px)',
};

export const LayoutLanes = {
	render: () => html`
		<nldd-container
			layout="lanes"
			gap="16"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Kort</h3><p>Een blok met een enkele regel.</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Langer</h3><p>Dit blok heeft meer tekst zodat de hoogtes verschillen en het masonry-effect zichtbaar wordt.</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Kort</h3><p>Ook een kort blok.</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Lang</h3><p>Nog een blok met flink meer inhoud, meerdere zinnen achter elkaar, zodat de kolommen ongelijk vullen en items naar de kortste kolom schuiven (native) of in kolomvolgorde stromen (fallback).</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Middel</h3><p>Een paar regels tekst hier, net iets meer dan kort.</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
			<nldd-card>
				<nldd-container padding="16">
					<nldd-rich-text><h3>Kort</h3><p>Laatste, kort.</p></nldd-rich-text>
				</nldd-container>
			</nldd-card>
		</nldd-container>
	`,
	name: 'Layout: lanes (grid-lanes, anders multicol)',
};

export const OrderRow = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text order="4" text="1 (order=4)"></nldd-text>
			<nldd-text order="3" text="2 (order=3)"></nldd-text>
			<nldd-text order="2" text="3 (order=2)"></nldd-text>
			<nldd-text order="1" text="4 (order=1)"></nldd-text>
		</nldd-container>
	`,
	name: 'Order: row (omgekeerd via per-child order)',
};

export const OrderGrid = {
	render: () => html`
		<nldd-container
			layout="grid"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text order="3" text="1 (order=3)"></nldd-text>
			<nldd-text order="1" text="2 (order=1)"></nldd-text>
			<nldd-text order="2" text="3 (order=2)"></nldd-text>
			<nldd-text order="4" text="4 (order=4)"></nldd-text>
			<nldd-text order="6" text="5 (order=6)"></nldd-text>
			<nldd-text order="5" text="6 (order=5)"></nldd-text>
		</nldd-container>
	`,
	name: 'Order: grid (per cel, de grid-tracks blijven intact)',
};

export const OrderResponsief = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text order="1" sm-order="3" text="A (lg=1, sm=3)"></nldd-text>
			<nldd-text order="2" sm-order="1" text="B (lg=2, sm=1)"></nldd-text>
			<nldd-text order="3" sm-order="2" text="C (lg=3, sm=2)"></nldd-text>
		</nldd-container>
	`,
	name: 'Order: responsief (sm-order valt terug op order)',
};

export const OrderNegatief = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Item"></nldd-text>
			<nldd-text text="Item"></nldd-text>
			<nldd-text order="-1" text="Eerste (order=-1)"></nldd-text>
			<nldd-text text="Item"></nldd-text>
		</nldd-container>
	`,
	name: 'Order: negatieve waarde duwt item naar voren',
};

export const ColumnCountFooter = {
	render: () => html`
		<nldd-container
			layout="grid"
			column-count="4"
			md-column-count="2"
			sm-column-count="1"
			gap="32"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Kolom 1"></nldd-text>
			<nldd-text text="Kolom 2"></nldd-text>
			<nldd-text text="Kolom 3"></nldd-text>
			<nldd-text text="Kolom 4"></nldd-text>
		</nldd-container>
	`,
	name: 'Column-count: footerpatroon (4 / md=2 / sm=1)',
};

export const ColumnCountGrid6 = {
	render: () => html`
		<nldd-container
			layout="grid"
			column-count="6"
			gap="12"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			${Array.from({ length: 12 }).map((_, i) => html`<nldd-text text="${i + 1}"></nldd-text>`)}
		</nldd-container>
	`,
	name: 'Column-count: grid 6 kolommen',
};

export const ColumnCountColumns = {
	render: () => html`
		<nldd-container
			layout="columns"
			column-count="3"
			gap="24"
			padding="16"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			${Array.from({ length: 9 }).map((_, i) => html`<nldd-text text="Item ${i + 1}"></nldd-text>`)}
		</nldd-container>
	`,
	name: 'Column-count: multicol 3 kolommen',
};

export const PaddingAlleZijden = {
	render: () => html`
		<nldd-container
			padding="24"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Padding aan alle zijden."></nldd-text>
		</nldd-container>
	`,
	name: 'Padding: alle zijden',
};

export const PaddingInline = {
	render: () => html`
		<nldd-container
			padding-inline="32"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Padding links en rechts."></nldd-text>
		</nldd-container>
	`,
	name: 'Padding: inline (links/rechts)',
};

export const PaddingIndividueel = {
	render: () => html`
		<nldd-container
			padding-top="8"
			padding-right="32"
			padding-bottom="16"
			padding-left="64"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Individuele padding: top=8 right=32 bottom=16 left=64."></nldd-text>
		</nldd-container>
	`,
	name: 'Padding: individuele zijden',
};

export const PaddingResponsief = {
	render: () => html`
		<nldd-container
			padding="8"
			sm-padding="16"
			md-padding="24"
			lg-padding="32"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Padding: 8 (default) → 16 (sm) → 24 (md) → 32 (lg)."></nldd-text>
		</nldd-container>
	`,
	name: 'Padding: responsief',
};

export const GeenPadding = {
	render: () => html`
		<nldd-container
			padding="0"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Geen padding."></nldd-text>
		</nldd-container>
	`,
	name: 'Geen padding',
};

export const Uitlijning = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="12"
			padding="16"
			horizontal-alignment="center"
			vertical-alignment="center"
			min-height="200px"
			style="outline: 1px dashed var(--primitives-color-neutral-150);"
		>
			<nldd-text text="Gecentreerd"></nldd-text>
			<nldd-text text="Op beide assen"></nldd-text>
		</nldd-container>
	`,
	name: 'Uitlijning: center op beide assen',
};
