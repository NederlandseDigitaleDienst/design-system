import { html, nothing } from 'lit';
import './hero.js';
import '../../page/page.js';
import '../../../content/title/title.js';
import '../../../content/rich-text/rich-text.js';
import '../../../actions/button/button.js';
import '../../../actions/button-group/button-group.js';
import '../../spacer/spacer.js';
import '../../container/container.js';
import { sampleImage } from '../../../../sample-images.js';

const MEDIA = sampleImage('butterfly-1200.jpg');

/**
 * `nldd-hero` is een paginakop met een afbeelding en een tekstvlak erop, op elf mogelijke
 * posities. De afbeelding is sfeer en nooit de hoofdzaak, dus het tekstvlak staat
 * er altijd op: op een sectie-gap van de randen, of met `main-width="full"` als
 * strook over de hele afbeelding. Het tekstvlak is zo breed als de inhoud nodig
 * heeft, tussen 480 en 640px. Standaard (`main-position="overlap-left"`) begint
 * het op een vaste plek in de afbeelding en loopt het eronder door, net als bij
 * `overlap-center` en `overlap-right`; op de andere acht posities blijft het op
 * de afbeelding. Op md staat zo'n tekstvlak in de hoek, met de paginamarge als
 * padding aan de kant van de rand, zodat de tekst uitlijnt met de pagina. Op mobiel staat de
 * afbeelding bovenaan en het tekstvlak eronder, ingesprongen en een stukje over
 * de afbeelding. Zonder media vult de main het volledige vlak.
 * `main-background` is standaard `accent`; met `base` krijgt het tekstvlak de
 * highlight-rand van een card, zodat de vorm zichtbaar blijft op de base-surface. Title,
 * rich-text en links erin nemen de kleuren van het accentvlak over.
 */
export default {
	title: 'Components/Layout/Page Sections/Hero',
	component: 'nldd-hero',
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
		componentSource: {
			file: 'src/components/layout/page-sections/hero/hero.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		mainBackground: 'accent',
		corner: null,
		mainPosition: 'overlap-left',
		mainWidth: 'auto',
		overlapSize: '',
		mediaSrc: MEDIA,
		mediaSrcset: '',
		mediaSizes: '',
		mediaAlt: '',
		mediaAspectRatio: '',
		mediaHeight: '',
	},
	argTypes: {
		mainBackground: {
			name: 'main-background',
			control: 'select',
			options: ['accent', 'base'],
			description: 'Vlakkleur van het tekstvlak: accent, de kleur van het thema, of base',
			table: { defaultValue: { summary: 'accent' } },
		},
		corner: {
			control: 'select',
			options: ['(geen)', 'auto', 'top-left', 'top-right', 'bottom-left', 'bottom-right'],
			mapping: { '(geen)': null, 'auto': '' },
			description: 'Rondt één hoek van het mediavlak af en een halve van het tekstvlak. Auto kiest een hoek die het tekstvlak vrijlaat',
			table: { defaultValue: { summary: '(geen)' } },
		},
		mainPosition: {
			name: 'main-position',
			control: 'select',
			options: ['overlap-left', 'overlap-center', 'overlap-right', 'top-left', 'top-center', 'top-right', 'left', 'right', 'bottom-left', 'bottom-center', 'bottom-right'],
			description: 'Waar het tekstvlak staat: de overlap-posities laten het overlap-size over de onderrand van de afbeelding vallen en eronder doorlopen, de andere houden het op de afbeelding',
			table: { defaultValue: { summary: 'overlap-left' } },
		},
		mainWidth: {
			name: 'main-width',
			control: 'text',
			description: 'Breedte van het tekstvlak: auto volgt de inhoud tussen 480 en 640px, full maakt een strook over de hele afbeelding (genegeerd bij left/right), een CSS-breedte (bv. 560px) zet hem precies',
			table: { defaultValue: { summary: 'auto' } },
		},
		overlapSize: {
			name: 'overlap-size',
			control: 'text',
			description: 'Alleen bij een overlap-positie: hoe ver het vlak over de onderrand van de afbeelding valt, elke CSS-lengte',
			table: { defaultValue: { summary: '160px' } },
		},
		mediaSrc: {
			name: 'media-src',
			control: 'text',
			description: 'Bron van het mediavlak (alternatief voor de media-slot)',
		},
		mediaSrcset: {
			name: 'media-srcset',
			control: 'text',
			description: 'Responsive source set voor media-src',
		},
		mediaSizes: {
			name: 'media-sizes',
			control: 'text',
			description: 'Source sizes-hint voor media-src',
		},
		mediaAlt: {
			name: 'media-alt',
			control: 'text',
			description: 'Alt-tekst voor media-src; leeg = decoratief',
		},
		mediaAspectRatio: {
			name: 'media-aspect-ratio',
			control: 'select',
			options: ['21/9', '16/9', '3/2'],
			mapping: { '21/9': '' },
			description: 'Aspect ratio van het mediavlak; bepaalt op md/lg de hoogte van de hero',
			table: { defaultValue: { summary: '21/9' } },
		},
		mediaHeight: {
			name: 'media-height',
			control: 'text',
			description: 'Vaste hoogte van het mediavlak, elke CSS-lengte (bijv. 320px of 40vh); wint van media-aspect-ratio',
		},
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-page>
		<nldd-hero
			main-background=${args.mainBackground}
			corner=${args.corner ?? nothing}
			main-width=${args.mainWidth === 'auto' ? nothing : args.mainWidth}
			overlap-size=${args.overlapSize || nothing}
			main-position=${args.mainPosition === 'overlap-left' ? nothing : args.mainPosition}
			media-src=${args.mediaSrc || nothing}
			media-srcset=${args.mediaSrcset || nothing}
			media-sizes=${args.mediaSizes || nothing}
			media-alt=${args.mediaAlt || nothing}
			media-aspect-ratio=${args.mediaAspectRatio || nothing}
			media-height=${args.mediaHeight || nothing}
		>
			<nldd-title
				size="display-2"
				text="Regels die voor je werken"
				heading-level="1"
			></nldd-title>
			<nldd-spacer size="8"></nldd-spacer>
			<nldd-rich-text>
				<p>De Nederlandse Digitale Dienst maakt regels begrijpelijk en uitvoerbaar.</p>
			</nldd-rich-text>
			<nldd-spacer size="16"></nldd-spacer>
			<nldd-button-group>
				<nldd-button
					appearance="content-filled"
					text="Bekijk de regels"
				></nldd-button>
				<nldd-button
					appearance="content-tinted"
					text="Over de Digitale Dienst"
				></nldd-button>
			</nldd-button-group>
		</nldd-hero>
	</nldd-page>
`;

export const Standaard = {
	render: Template,
};

export const AllePosities = {
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				${['overlap-left', 'overlap-center', 'overlap-right', 'top-left', 'top-center', 'top-right', 'left', 'right', 'bottom-left', 'bottom-center', 'bottom-right'].map((position) => html`
					<nldd-hero main-position=${position}>
						<img
							slot="media"
							src=${MEDIA}
							alt=""
						>
						<nldd-title
							size="display-4"
							text='main-position="${position}"'
							heading-level="2"
						></nldd-title>
					</nldd-hero>
				`)}
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Standaard (`main-position="overlap-left"`) valt het vlak `overlap-size` over de onderrand
 * van de afbeelding en loopt het eronder door, zo ver als de tekst nodig heeft. De
 * afbeelding houdt haar hoogte, hoeveel tekst er ook staat, en de overlap is
 * altijd even groot, ook bij een andere hoogte of verhouding. Een vlak dat
 * korter is dan `overlap-size` valt in de afbeelding; dat is aan de consument.
 * Hieronder veel, gemiddeld en weinig tekst onder elkaar; verschuif
 * `overlap-size` om te zien waar het omslaat.
 */
export const Overlap = {
	args: { mainWidth: 'auto', overlapSize: '', mainPosition: 'overlap-left' },
	render: (args: Record<string, any>) => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="48">
				${[
					['Veel tekst', html`<nldd-rich-text><p>De Nederlandse Digitale Dienst maakt regels begrijpelijk en uitvoerbaar, voor wie ze maakt en voor wie ermee werkt.</p><p>Elke regel krijgt een vorm die mensen en systemen allebei kunnen lezen, zodat de uitvoering volgt wat er bedoeld is. Wie wil weten waarom een besluit zo uitvalt, kan het nalezen.</p></nldd-rich-text><nldd-spacer size="16"></nldd-spacer><nldd-button appearance="content-filled" text="Bekijk de regels"></nldd-button>`],
					['Gemiddeld', html`<nldd-rich-text><p>De Nederlandse Digitale Dienst maakt regels begrijpelijk en uitvoerbaar, voor wie ze maakt en voor wie ermee werkt.</p></nldd-rich-text>`],
					['Weinig tekst', null],
				].map(([title, body]) => html`
					<nldd-hero
						main-width=${args.mainWidth === 'auto' ? nothing : args.mainWidth}
						overlap-size=${args.overlapSize || nothing}
						main-position=${args.mainPosition === 'overlap-left' ? nothing : args.mainPosition}
					>
						<img
							slot="media"
							src=${MEDIA}
							alt=""
						>
						<nldd-title
							text=${title}
							heading-level="2"
						></nldd-title>
						${body ? html`<nldd-spacer size="16"></nldd-spacer>${body}` : nothing}
					</nldd-hero>
				`)}
			</nldd-container>
		</nldd-page>
	`,
	argTypes: {
		mainPosition: {
			name: 'main-position',
			control: 'select',
			options: ['overlap-left', 'overlap-center', 'overlap-right'],
			description: 'Aan welke kant het vlak over de afbeelding valt',
			table: { defaultValue: { summary: 'overlap-left' } },
		},
		overlapSize: {
			name: 'overlap-size',
			control: 'text',
			description: 'Hoe ver het vlak over de onderrand van de afbeelding valt, elke CSS-lengte',
			table: { defaultValue: { summary: '160px' } },
		},
	},
};

/**
 * `main-width="full"` maakt een strook over de hele breedte van de afbeelding,
 * onder- of bovenaan, op een sectie-gap van de randen. De afbeelding blijft
 * erachter: in een hero is die sfeer en nooit de hoofdzaak.
 */
export const VolleStrook = {
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				<nldd-hero
					main-position="bottom-left"
					main-width="full"
				>
					<img
						slot="media"
						src=${MEDIA}
						alt=""
					>
					<nldd-title
						size="display-3"
						text="Volle onderstrook"
						supporting-text='main-position="bottom-left"'
						heading-level="1"
					></nldd-title>
				</nldd-hero>
				<nldd-hero
					main-position="top-left"
					main-width="full"
				>
					<img
						slot="media"
						src=${MEDIA}
						alt=""
					>
					<nldd-title
						size="display-3"
						text="Volle bovenstrook"
						supporting-text='main-position="top-left"'
						heading-level="2"
					></nldd-title>
				</nldd-hero>
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Zonder media vult de main het volledige vlak. Met `main-background="base"`
 * krijgt dat vlak de highlight-rand van een card, anders zou de rechthoek
 * onzichtbaar zijn op de base-surface.
 */
export const ZonderMedia = {
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				<nldd-hero>
					<nldd-title
						size="display-2"
						text="Kleurvlak zonder fotografie"
						supporting-text="De main beslaat de volledige hero"
						heading-level="1"
					></nldd-title>
				</nldd-hero>
				<nldd-hero main-background="base">
					<nldd-title
						text="Base zonder media"
						supporting-text="Rand zodat de vorm zichtbaar blijft"
						heading-level="2"
					></nldd-title>
				</nldd-hero>
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Rijkere invulling: rich-text en een knop in het
 * tekstvlak, op een middenton-vlakkleur met pure zwarte contentkleur.
 */
export const MetRichText = {
	render: () => html`
		<nldd-page>
			<nldd-hero>
				<img
					slot="media"
					src=${MEDIA}
					alt=""
				>
				<nldd-title
					size="display-2"
					text="Regels die voor je werken"
					heading-level="1"
				></nldd-title>
				<nldd-spacer size="16"></nldd-spacer>
				<nldd-rich-text>
					<p>De tekst volgt de contentkleur van de vulling, en <a href="#">links</a> erven die ook.</p>
				</nldd-rich-text>
				<nldd-spacer size="24"></nldd-spacer>
				<nldd-button
					appearance="content-filled"
					text="Bekijk de regels"
				></nldd-button>
			</nldd-hero>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

const cornerContent = (text: string) => html`
	<nldd-title
		size="display-4"
		text=${text}
		heading-level="2"
	></nldd-title>
`;

/**
 * Met `corner` krijgt het mediavlak één afgeronde hoek en het tekstvlak een halve,
 * op de hoek die het beeld in wijst. Leeg gelaten kiest de hero een hoek die het
 * tekstvlak vrijlaat. Dat werkt op elke positie: bij een tekstvlak dat overlapt krijgt
 * de afbeelding de hoek van de onderpositie aan dezelfde kant, en blijft het
 * tekstvlak recht en van de rand af. Een
 * tekstvlak op het beeld staat tegen de rand, dus een `main-width` in procenten is
 * een deel van het beeld.
 * Een tekstvlak langs een hele zijde of als volle strook blijft recht.
 */
export const MetAfgerondeHoek = {
	name: 'Met afgeronde hoek',
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				${['overlap-left', 'overlap-right', 'bottom-left', 'bottom-right', 'top-left', 'top-right', 'left', 'right'].map((position) => html`
					<nldd-hero
						corner
						main-position=${position}
					>
						<img
							slot="media"
							src=${MEDIA}
							alt=""
						>
						${cornerContent(`main-position="${position}"`)}
					</nldd-hero>
				`)}
				${['33.33%', '50%', '66.67%'].map((width) => html`
					<nldd-hero
						corner
						main-position="bottom-left"
						main-width=${width}
					>
						<img
							slot="media"
							src=${MEDIA}
							alt=""
						>
						${cornerContent(`main-width="${width}"`)}
					</nldd-hero>
				`)}
				<nldd-hero corner>
					${cornerContent('Zonder media')}
				</nldd-hero>
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Zonder media is het tekstvlak de hele hero. `corner` werkt dan op elke positie,
 * met de halve straal, en nooit groter dan een derde van de hoogte: een hero
 * met één titel houdt zo een hoek en wordt geen druppel. Hier op de breedte van
 * sm, md en lg.
 */
export const AfgerondeHoekZonderMedia = {
	name: 'Afgeronde hoek zonder media',
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				${[375, 800, 1200].map((width) => html`
					<div style="width: min(${width}px, 100%)">
						<nldd-container gap="24">
							<nldd-hero corner>
								<nldd-title
									size="display-1"
									text="Mijn Dienst"
									heading-level="2"
								></nldd-title>
							</nldd-hero>
							<nldd-hero corner>
								<nldd-title
									size="display-1"
									text="Mijn Dienst"
									heading-level="2"
								></nldd-title>
								<nldd-rich-text>
									<p>Vraag subsidie aan voor dakisolatie of een warmtepomp, en volg je aanvraag tot hij is afgerond.</p>
								</nldd-rich-text>
							</nldd-hero>
						</nldd-container>
					</div>
				`)}
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Elke hoek van het mediavlak is ook zelf te kiezen. Kies je een hoek die onder
 * het tekstvlak valt, dan zegt de hero dat in development.
 */
const OPPOSITE_CORNER: Record<string, string> = {
	'top-left': 'bottom-right',
	'top-right': 'bottom-left',
	'bottom-left': 'top-right',
	'bottom-right': 'top-left',
};

export const AfgerondeHoekGekozen = {
	name: 'Afgeronde hoek gekozen',
	render: () => html`
		<nldd-page>
			<!-- nldd-lint-disable-next-line page-content-goes-in-section -- Shows the variants together; a page has one hero. -->
			<nldd-container gap="24">
				${['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => html`
					<nldd-hero
						corner=${corner}
						main-position=${OPPOSITE_CORNER[corner]}
					>
						<img
							slot="media"
							src=${MEDIA}
							alt=""
						>
						${cornerContent(`corner="${corner}"`)}
					</nldd-hero>
				`)}
			</nldd-container>
		</nldd-page>
	`,
	parameters: { controls: { disable: true } },
};
