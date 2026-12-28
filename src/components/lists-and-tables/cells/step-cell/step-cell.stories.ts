import { html, nothing } from 'lit';
import { ICONS } from '../../../content/icon/icon.js';
import './step-cell.js';
import '../../../layout/box/box.js';
import '../../../layout/container/container.js';
import '../../../layout/spacer/spacer.js';
import '../../../content/title/title.js';
import '../../../content/text/text.js';
import '../cell/cell.js';
import '../../list/list.js';
import '../../list-item/list-item.js';
import '../spacer-cell/spacer-cell.js';
import '../text-cell/text-cell.js';
import '../title-cell/title-cell.js';

/**
 * `nldd-step-cell` tekent het spoor van een tijdlijn of stappenlijst: een lijn met een
 * punt per rij. Hij hoort altijd in een `nldd-list-item` thuis, want de rij levert
 * de blokpadding waarop de lijn zich uitlijnt (`--context-cell-padding-block`),
 * dus buiten een lijst sluiten opeenvolgende stappen niet op elkaar aan.
 */
export default {
	title: 'Components/Lists & Tables/Cells/Step Cell',
	component: 'nldd-step-cell',
	tags: ['autodocs'],

	args: {
		level: 'major',
		status: 'current',
		size: 'md',
		line: 'auto',
		verticalAlignment: 'center',
		direction: 'down',
		markerOffset: '',
		position: 'between',
		text: '2',
		icon: '',
		accessibleLabel: '',
		decorative: false,
	},
	argTypes: {
		level: {
			control: 'select',
			options: ['major', 'minor', 'none'],
			description: 'Wat er in de baan staat: een hele stip (major), een kleinere voor een rij die onder de vorige hoort (minor), of niets (none) voor een rij die draagt wat een stap bij zich heeft',
			table: { defaultValue: { summary: 'major' } },
		},
		status: {
			control: 'select',
			options: ['past', 'current', 'future'],
			description: 'Hoe ver deze rij is; kleurt de stip en het spoor eromheen',
			table: { defaultValue: { summary: 'past' } },
		},
		size: {
			control: 'select',
			options: ['sm', 'md'],
			description: 'Hoe breed de baan is en dus hoe groot de stip: sm (16px) voor een tijdlijn van gebeurtenissen, md (24px) waar een cijfer of icoon in moet passen',
			table: { defaultValue: { summary: 'sm' } },
		},
		line: {
			control: 'select',
			options: ['auto', 'top', 'bottom', 'both', 'none'],
			description: 'Het spoor rond de stip, als status, direction en position het samen mis hebben. De genoemde helften worden getekend als afgelegd, de rest wordt niet getekend. Een half spoor, boven afgelegd en onder open, is waar auto voor is',
			table: { defaultValue: { summary: 'auto' } },
		},
		verticalAlignment: {
			name: 'vertical-alignment',
			control: 'select',
			options: ['top', 'center', 'bottom'],
			description: 'Waar de stip in de rij staat. top zet hem tegen de bovenste padding van de rij, bottom tegen de onderste, zoals een hele stip zou staan, dus een minor-stip lijnt uit met een major. Om uit te lijnen met wat ernaast staat, zoals de eerste regel van een tekstcel, gebruik je marker-offset. Het spoor loopt altijd tot het midden van de stip',
			table: { defaultValue: { summary: 'center' } },
		},
		direction: {
			control: 'select',
			options: ['down', 'up'],
			description: 'Richting waarin de tijdlijn vooruit loopt; alleen de huidige stap heeft een half spoor, dus alleen daar doet het iets',
			table: { defaultValue: { summary: 'down' } },
		},
		markerOffset: {
			name: 'marker-offset',
			control: 'text',
			description: 'Hoe ver onder de bovenkant van de inhoud het midden van de stip staat, als CSS-lengte of als percentage van de hoogte van de inhoud: 0% is de bovenkant, 50% het midden en 100% de onderkant. Voor een rij waarvan de eerste regel hoger is dan een stip, zoals naast een grote titel: de helft van die regel zet de stip ernaast. Gemeten na de padding van de rij. Gebruik rem in plaats van px, zodat de stip meeschuift als iemand de lettergrootte van de browser groter zet. Wint van vertical-alignment',
		},
		position: {
			control: 'select',
			options: ['first', 'between', 'last', 'only'],
			description: 'Plek van de rij in de lijst op het scherm; bepaalt waar de lijn doorloopt. first is de bovenste rij (alleen een lijn eronder), last de onderste (alleen een lijn erboven), ook bij direction up',
			table: { defaultValue: { summary: 'between' } },
		},
		hideAbove: {
			name: 'hide-above',
			description: 'Verbergt de cel boven dit breakpoint: `sm`, `md` of een CSS-lengte. Met `sm` staat hij er alleen op sm',
		},
		hideBelow: {
			name: 'hide-below',
			description: 'Verbergt de cel onder dit breakpoint: `md`, `lg` of een CSS-lengte. Met `md` staat hij er vanaf md',
		},
		text: {
			control: 'text',
			description: 'Cijfer of korte tekst in de stip',
		},
		icon: {
			control: 'select',
			options: ['', ...ICONS],
			description: 'Icoon in de stip; wint van text',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Wat een schermlezer vóór de rij hoort in plaats van de status, zoals "Afgewezen"',
		},
		decorative: {
			control: 'boolean',
			description: 'Laat de woorden voor de schermlezer weg; de stip en de lijn blijven. Voor gebeurtenissen die geen stappen zijn, en voor een rij die zijn status al als tekst toont',
		},
		reorderHandle: {
			name: 'reorder-handle',
			description: 'Maakt deze cel de greep waaraan je de rij versleept in een `nldd-list` met `reorderable`. De cel staat er alleen als je de rij kunt verslepen',
		},
	},
};

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-list
			dividers="never"
			accessible-label="Tijdlijn"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				level=${args.level}
				status=${args.status}
				size=${args.size}
				line=${args.line}
				vertical-alignment=${args.verticalAlignment === 'center' ? nothing : args.verticalAlignment}
				direction=${args.direction}
				marker-offset=${args.markerOffset || nothing}
				position=${args.position}
				text=${args.text}
				icon=${args.icon}
				accessible-label=${args.accessibleLabel || nothing}
				?decorative=${args.decorative}
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart 2026"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
};

/**
 * Een tijdlijn van gebeurtenissen. Het spoor draagt de voortgang: accent tot en
 * met de stap waar je bent, daarna de rustige spoorkleur. Die overgang markeert
 * waar je staat, dus de stip zelf heeft geen extra ring nodig.
 */
export const Tijdlijn = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="first"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell status="past"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="In behandeling genomen"
				supporting-text="5 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell status="current"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Beoordeling"
				supporting-text="Nu bezig"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				position="last"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Besluit"
				supporting-text="Verwacht 20 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Gebeurtenissen zijn geen stappen. Met `decorative` hoort een schermlezer alleen
 * de rij zelf, zonder "Afgerond" ervoor. De stip en de lijn blijven staan.
 */
export const MetDecorative = {
	name: 'Met decorative',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Nieuws over het dossier"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="first"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Dossier D-318 geopend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Nieuwe regeling gepubliceerd"
				supporting-text="5 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="last"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Team Uitvoering uitgebreid"
				supporting-text="20 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Liep een stap anders af dan `status` zegt, zet dan in `accessible-label` wat een
 * schermlezer hoort in plaats van "Afgerond".
 */
export const MetAccessibleLabel = {
	name: 'Met accessible-label',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="first"
				icon="check-mark"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="last"
				icon="dismiss"
				accessible-label="Afgewezen"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Beoordeling"
				supporting-text="20 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Eén gebeurtenis is geen reeks. `position="only"` laat de lijn aan beide
 * kanten weg, want een spoor van één stip loopt nergens heen: met `first` of
 * `last` steekt er een stuk lijn uit dat niets verbindt.
 */
export const EnkeleRij = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Tijdlijn"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="only"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ontvangen"
				supporting-text="1 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * `size="md"` maakt de baan 24px breed en de stip net zo groot, ruim genoeg voor
 * een cijfer of icoon. Eén maat per lijst: een baan die halverwege van breedte
 * verandert, knikt het spoor.
 *
 * Dit is de verticale tegenhanger van `nldd-step-bar`. De semantiek hoort
 * bij de consument: `aria-current="step"` op de rij van de huidige stap. De
 * status staat hier als tekst in de rij, dus de cel is `decorative`: anders hoort
 * een schermlezer hem twee keer.
 */
export const Stappenlijst = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Voortgang aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="first"
				icon="check-mark"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Gegevens"
				supporting-text="Afgerond"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item aria-current="step">
			<nldd-step-cell
				status="current"
				size="md"
				text="2"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Controle"
				supporting-text="Huidige stap"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				size="md"
				position="last"
				text="3"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Bevestigen"
				supporting-text="Nog te doen"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * `level="minor"` zet een rij onder de vorige: dezelfde baan, een kleinere stip
 * (12px bij `size="md"`, 10px bij `sm`). Inspringen zou het spoor breken, en juist
 * dat spoor verbindt de rijen. De hiërarchie komt van de stipmaat en van gewone
 * tekst in plaats van een titel.
 */
/**
 * Een rij die zelf een groep opent, is niet het eind van de voortgang: de stap
 * waar je bent zit erin, verderop. De cel leest één rij tegelijk en kan dat niet
 * zien, dus zegt de consument het: `line="both"` maakt beide helften afgelegd,
 * terwijl de stip `current` blijft. De taakrij is bezig, en de lijn loopt door
 * naar de substap waar je echt staat.
 *
 * `line` gaat over de vulling, niet over de plek: welke helften er staan blijft
 * `position`. Noem je er één, dan is de andere helft de rustige spoorkleur; bij
 * `none` zijn ze dat allebei.
 */
export const GenesteVoortgang = {
	name: 'Geneste voortgang (line)',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Werkorder"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="first"
				icon="check-mark"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Materiaal verzamelen"
				supporting-text="Afgerond"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="current"
				size="md"
				line="both"
				text="2"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Switch vervangen"
				supporting-text="Bezig"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Apparaat spanningsloos maken"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item aria-current="step">
			<nldd-step-cell
				status="current"
				size="md"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Oude onderdeel verwijderen"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				size="md"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Nieuw onderdeel plaatsen"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				size="md"
				position="last"
				text="3"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Testen en afmelden"
				supporting-text="Nog te doen"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een rij die een kaart draagt is hoog, en dan staat de stip halverwege iets
 * aan te wijzen in plaats van naast de naam ervan. Zet de naam daarom in zijn
 * eigen rij met de stip, en de kaart in een rij eronder zonder stip.
 *
 * Die tweede rij houdt dezelfde `size` en `level` als de rij erboven, anders
 * staat hij in een andere baan en knikt het spoor. Zijn `status` kleurt de hele
 * lijn: `past` als het verder naar beneden doorloopt, `current` als het werk
 * hier stopt.
 */
export const KaartOnderEenStap = {
	name: 'Kaart onder een stap',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Werkorder"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="first"
				icon="check-mark"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell text="Materiaal verzamelen"></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				level="none"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-cell width="full">
				<nldd-box background="base">
					<nldd-container padding="16">
						<nldd-text text="Alles uit het magazijn meenemen voordat je de vloer op gaat."></nldd-text>
					</nldd-container>
				</nldd-box>
			</nldd-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="current"
				size="md"
				position="last"
				text="2"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Switch vervangen"
				supporting-text="Bezig"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

export const Substappen = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Voortgang aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				position="first"
				icon="check-mark"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Gegevens"
				supporting-text="Afgerond"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Contactgegevens"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				size="md"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Bankrekening"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item aria-current="step">
			<nldd-step-cell
				status="current"
				size="md"
				text="2"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Controle"
				supporting-text="Huidige stap"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				size="md"
				position="last"
				text="3"
				decorative
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Bevestigen"
				supporting-text="Nog te doen"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * De standaard: een kaal spoor van gebeurtenissen, stippen van 16px. Een
 * `level="minor"` is hier 10px, voor een gebeurtenis die bij de vorige hoort.
 */
export const Tussenstappen = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="first"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				level="minor"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell text="Ontvangstbevestiging verstuurd"></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell status="current"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell
				text="Beoordeling"
				supporting-text="Nu bezig"
			></nldd-text-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				position="last"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-text-cell
				text="Besluit"
				supporting-text="Verwacht 20 maart"
			></nldd-text-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * `level="none"` laat de stip weg, voor een rij zonder eigen punt op de tijdlijn:
 * een tussenkop, een groep, of wat een stap bij zich draagt.
 *
 * De rij houdt zijn `size`, dus hij blijft in dezelfde baan staan en het spoor
 * loopt recht door. En hij houdt zijn `status`: zonder stip is er geen punt waar
 * de vulling kan omslaan, dus die kleurt de hele lijn. Een tussenkop tussen
 * afgelegde stappen is `past`, een rij onder de stap waar je nu bent `future`.
 */
export const ZonderStip = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Tijdlijn met tussenkop"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="first"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell level="none"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell text="Maart"></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="last"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="In behandeling genomen"
				supporting-text="5 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Met scheidingslijnen: die kruisen het spoor, want de rijen sluiten op elkaar
 * aan. Dat kan kloppen wanneer elke rij op zichzelf staat (een logboek dat je
 * per regel leest), maar voor een doorlopende tijdlijn leest `dividers="never"`
 * rustiger, want daar hoort de lijn zelf het verband te leggen.
 */
export const MetDividers = {
	render: () => html`
		<nldd-list
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="first"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell status="current"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Beoordeling"
				supporting-text="Nu bezig"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				position="last"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Besluit"
				supporting-text="Verwacht 20 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een tijdlijn met het nieuwste bovenaan. De cel weet alleen wat hij zelf is,
 * niet welke buur eerder kwam, dus die richting geef je mee met `direction="up"`:
 * dan ligt het afgelegde deel van het spoor onder de stip in plaats van erboven.
 *
 * Alleen de huidige stap heeft een half spoor, dus alleen daar doet `direction`
 * iets: een afgeronde stap is helemaal accent en een toekomstige helemaal
 * rustig, ongeacht de richting. Meegeven op elke rij mag, maar hoeft niet.
 */
export const NieuwsteBovenaan = {
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			<nldd-list-item>
			<nldd-step-cell
				status="future"
				position="first"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Besluit"
				supporting-text="Verwacht 20 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="current"
				direction="up"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Beoordeling"
				supporting-text="Nu bezig"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell status="past"></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="In behandeling genomen"
				supporting-text="5 maart"
			></nldd-title-cell>
			</nldd-list-item>
			<nldd-list-item>
			<nldd-step-cell
				status="past"
				position="last"
			></nldd-step-cell>
			<nldd-spacer-cell size="12"></nldd-spacer-cell>
			<nldd-title-cell
				text="Aanvraag ingediend"
				supporting-text="3 maart"
			></nldd-title-cell>
			</nldd-list-item>
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

const tallRow = (alignment: string, position: string) => html`
	<nldd-list-item>
	<nldd-step-cell
		status="past"
		position=${position}
		vertical-alignment=${alignment === 'center' ? nothing : alignment}
	></nldd-step-cell>
	<nldd-spacer-cell size="12"></nldd-spacer-cell>
	<nldd-text-cell
		vertical-alignment="top"
		text=${`vertical-alignment="${alignment}"`}
		supporting-text="Aanvraag A-1042 voor dakisolatie is in behandeling genomen. Het team neemt contact op als er iets ontbreekt, en anders volgt het besluit binnen zes weken."
	></nldd-text-cell>
	</nldd-list-item>
`;

/**
 * In een hoge rij staat de stip standaard in het midden. Met
 * `vertical-alignment="top"` staat hij tegen de bovenste padding van de rij,
 * met `bottom` tegen de onderste. Het spoor loopt tot het midden van de stip,
 * dus de rijen sluiten op elkaar aan.
 */
export const VerticaleUitlijningen = {
	name: 'Verticale uitlijningen',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 420px;"
		>
			${tallRow('top', 'first')}
			${tallRow('center', 'between')}
			${tallRow('bottom', 'last')}
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};

const titledRow = (title: string, body: string, position: string, status = 'past') => html`
	<nldd-list-item>
	<nldd-step-cell
		status=${status}
		position=${position}
		marker-offset="0.875rem"
	></nldd-step-cell>
	<nldd-spacer-cell size="16"></nldd-spacer-cell>
	<nldd-cell width="full" vertical-alignment="top">
		<nldd-title size="display-4" text=${title} heading-level="3"></nldd-title>
		<nldd-spacer size="4"></nldd-spacer>
		<nldd-text text="${body}"></nldd-text>
	</nldd-cell>
	</nldd-list-item>
`;

/**
 * Staat er een grotere titel naast de stip, dan is zijn eerste regel hoger dan
 * een stip, en past `top` niet. `marker-offset` zegt hoe ver onder de bovenkant
 * van de inhoud het midden van de stip komt: de helft van die regel zet hem
 * naast de titel. In `rem`, zodat hij meeschuift met de lettergrootte van de
 * browser.
 */
export const NaastEenTitelMetTekst = {
	name: 'Naast een titel met tekst',
	render: () => html`
		<nldd-list
			dividers="never"
			accessible-label="Verloop aanvraag"
			style="max-width: 560px;"
		>
			${titledRow('Aanvraag ingediend', 'Aanvraag A-1042 voor dakisolatie is ontvangen en staat in de wachtrij van team Uitvoering.', 'first')}
			${titledRow('In behandeling genomen', 'Het team kijkt of de aanvraag compleet is, en neemt contact op als er iets ontbreekt.', 'between', 'current')}
			${titledRow('Besluit', 'Het besluit volgt binnen zes weken na het indienen.', 'last', 'future')}
		</nldd-list>
	`,
	parameters: { controls: { disable: true } },
};
