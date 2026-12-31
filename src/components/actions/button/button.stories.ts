import { html, nothing } from 'lit';
import './button.js';
import '../button-group/button-group.js';
import '../menu/menu.js';
import '../../layout/popover/popover.js';
import '../../layout/container/container.js';
import '../../layout/spacer/spacer.js';
import '../../content/rich-text/rich-text.js';
import '../../content/title/title.js';
import '../../content/avatar/avatar.js';
import '../../content/text/text.js';
import { ICONS } from './../../content/icon/icon.js';

/**
 * `nldd-button` is het primaire interactie-element voor gebruikersacties.
 *
 * ## Gebruik
 * ```html
 * <nldd-button text="Titel"></nldd-button>
 * <nldd-button
 * 	text="Download"
 * 	start-icon="download"
 * ></nldd-button>
 * ```
 */
export default {
	title: 'Components/Actions/Button',
	component: 'nldd-button',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/actions/button/button.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		appearance: {
			control: 'select',
			options: [
				'primary',
				'secondary',
				'destructive',
				'accent-filled',
				'accent-transparent',
				'neutral-tinted',
				'neutral-base',
				'neutral-transparent',
				'critical-tinted',
				'critical-transparent',
				'content-filled',
				'content-tinted',
			],
			description: 'Visuele stijl, inclusief kleur',
			table: {
				defaultValue: { summary: 'neutral-tinted' },
			},
		},
		size: {
			control: 'select',
			options: ['inherit', 'xs', 'sm', 'md', 'lg'],
			description: 'Grootte van de knop. "lg" gebruikt groter font en 24px start/end-iconen. "inherit" neemt het font en de regelhoogte over van de tekst eromheen.',
			table: {
				defaultValue: { summary: 'md' },
			},
		},
		width: {
			control: 'text',
			description: 'Breedte: `full` vult de ruimte, of een CSS-lengte (bv. "240px")',
		},
		maxWidth: {
			name: 'max-width',
			control: 'text',
			description: 'Maximale breedte (CSS-lengte, bijv. "320px"). Combineert met width="full": de knop volgt de container tot aan die grens. Tekst die niet past wordt afgekapt met een ellipsis.',
		},
		horizontalAlignment: {
			name: 'horizontal-alignment',
			control: 'select',
			options: ['left', 'center', 'right'],
			description: 'Horizontale uitlijning van de content. Vooral zichtbaar bij width="full" of een vaste breedte.',
			table: {
				defaultValue: { summary: 'center' },
			},
		},
		text: {
			control: 'text',
			description: 'Tekst van de knop',
		},
		supportingText: {
			name: 'supporting-text',
			control: 'text',
			description: 'Ondersteunende tekst: onder de tekst (md/lg) of erachter (sm/xs), in een secundaire kleur. Telt mee in de toegankelijke naam.',
		},
		startIcon: {
			name: 'start-icon',
			control: 'select',
			options: ['(geen)', ...ICONS],
			mapping: { '(geen)': '' },
			description: 'Icoon voor de tekst',
			table: {
				defaultValue: { summary: '(geen)' },
			},
		},
		endIcon: {
			name: 'end-icon',
			control: 'select',
			options: ['(geen)', ...ICONS],
			mapping: { '(geen)': '' },
			description: 'Icoon na de tekst',
			table: {
				defaultValue: { summary: '(geen)' },
			},
		},
		expandable: {
			name: 'expandable',
			control: 'boolean',
			description: 'Voegt een chevron toe om aan te geven dat deze knop een menu of popover opent',
			table: {
				defaultValue: { summary: false },
			},
		},
		popupType: {
			name: 'popup-type',
			control: 'select',
			options: ['(geen)', 'menu', 'listbox', 'dialog', 'tree', 'grid'],
			mapping: { '(geen)': '' },
			description: 'Type popup-container dat deze knop opent. Zet aria-haspopup op de inner button en zorgt dat aria-expanded altijd aanwezig is (true/false) zodat screenreaders de popup-staat kennen.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		popovertarget: {
			control: false,
			description: 'Id van een `nldd-menu` of `nldd-popover` elders op de pagina dat deze knop opent. De knop zet het ook naast zich neer, dus het overlay heeft geen `anchor` nodig. Een overlay in de `popup`-slot wint.',
		},
		interestfor: {
			control: false,
			description: 'Id van een `nldd-popover` elders op de pagina die deze knop beschrijft en opent bij interesse, zoals de `interest`-slot: als je de aanwijzer op de knop laat rusten, bij focus en bij lang drukken op touch. Voor een popover die meer knoppen delen, of een knop in een `<p>`. Een popover in de `interest`-slot wint.',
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
		loadingText: {
			name: 'loading-text',
			control: 'text',
			description: 'Wat de schermlezer aankondigt tijdens loading, zoals "Aan het bewaren"',
			table: { defaultValue: { summary: 'Laden' } },
		},
		shortcut: {
			control: 'text',
			description: 'Sneltoets direct achter de tekst, bijvoorbeeld `Ctrl+S`. Alleen voor de paar hoofdacties van een scherm. Alleen weergave: de toets zelf koppel je in je app.',
		},
		shortcutMac: {
			name: 'shortcut-mac',
			control: 'text',
			description: 'Sneltoets op macOS (en iOS), als die afwijkt van `shortcut`.',
		},
		shortcutWindows: {
			name: 'shortcut-windows',
			control: 'text',
			description: 'Sneltoets op Windows, als die afwijkt van `shortcut`.',
		},
		shortcutLinux: {
			name: 'shortcut-linux',
			control: 'text',
			description: 'Sneltoets op Linux en ChromeOS, als die afwijkt van `shortcut`.',
		},
		noTab: {
			name: 'no-tab',
			description: 'Haalt de knop uit de tabvolgorde, voor een plek waar een ander element de focus regelt, zoals een rij van een `nldd-list` waarin je met de pijltjestoetsen loopt. Met de muis en vanuit code kan de focus er nog wel op',
		},
		singleLine: {
			name: 'single-line',
			control: 'boolean',
			description: 'Knipt overlopende tekst af met ellipsis in plaats van te wrappen. Vereist dat de knop (of een ancestor) een max-width oplegt.',
			table: { defaultValue: { summary: false } },
		},
		expanded: {
			control: 'boolean',
			description: 'Geeft aan dat het popover/menu uitgeklapt is. Wordt geforward als aria-expanded op de inner button en activeert de is-expanded visuele state.',
			table: {
				defaultValue: { summary: false },
			},
		},
		loading: {
			control: 'boolean',
			description: 'Laad-toestand: toont een activity indicator over de verborgen content, zet aria-busy en blokkeert activatie (knop blijft focusbaar).',
			table: {
				defaultValue: { summary: false },
			},
		},
		form: {
			description: 'Id van het formulier dat de knop verstuurt of leegmaakt, als hij erbuiten staat: een `nldd-form` of een gewone `<form>`. Zonder `form` hoort hij bij het formulier waar hij in staat',
		},
		name: {
			control: 'text',
			description: 'Naam die de knop meestuurt als hij het formulier verstuurt (alleen met type="submit")',
		},
		value: {
			control: 'text',
			description: 'Waarde die onder name wordt meegestuurd; zonder name gebeurt er niets',
		},
		type: {
			control: 'select',
			options: ['button', 'submit', 'reset'],
			description: 'Type attribuut voor formulierverwerking',
			table: {
				defaultValue: { summary: 'button' },
			},
		},
		href: {
			control: 'text',
			description: 'Wanneer gezet, wordt het element als link gerenderd in plaats van het opgegeven type',
		},
		target: {
			control: 'select',
			options: ['(geen)', '_self', '_blank', '_parent', '_top'],
			mapping: { '(geen)': '' },
			description: 'Link target (alleen gebruikt als href is gezet)',
			table: { defaultValue: { summary: '(geen)' } },
		},
		rel: {
			description: 'Waarde van `rel` op de link, alleen met `href`. Met `target="_blank"` komen `noopener noreferrer` er altijd bij',
		},
		download: {
			control: 'select',
			options: ['(geen)', 'download', 'download="aanvraag-A-1042.pdf"'],
			mapping: { '(geen)': null, download: '', 'download="aanvraag-A-1042.pdf"': 'aanvraag-A-1042.pdf' },
			description: 'Slaat het bestand op in plaats van het te openen (alleen met href); een waarde wordt de bestandsnaam',
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: {
				defaultValue: { summary: false },
			},
		},
	},
	args: {
		appearance: 'neutral-tinted',
		size: 'md',
		width: '',
		maxWidth: '',
		horizontalAlignment: 'center',
		text: 'Bewaar',
		supportingText: '',
		startIcon: '',
		endIcon: '',
		expandable: false,
		popupType: '',
		popovertarget: '',
		interestfor: '',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		loadingText: '',
		shortcut: '',
		shortcutMac: '',
		shortcutWindows: '',
		shortcutLinux: '',
		singleLine: false,
		expanded: false,
		loading: false,
		name: '',
		value: '',
		type: 'button',
		href: '',
		target: '',
		download: '(geen)',
		disabled: false,
	},
};

const Template = ({ appearance, size, width, maxWidth, horizontalAlignment, text, supportingText, startIcon, endIcon, expandable, popupType, accessibleLabel, accessibleDescription, loadingText, shortcut, shortcutMac, shortcutWindows, shortcutLinux, singleLine, expanded, loading, name, value, type, href, target, download, disabled }: Record<string, any>) => html`
	<nldd-button
		appearance=${appearance}
		size=${size}
		width=${width || nothing}
		max-width=${maxWidth || nothing}
		horizontal-alignment=${horizontalAlignment}
		text=${text}
		supporting-text=${supportingText || nothing}
		start-icon=${startIcon || nothing}
		end-icon=${endIcon || nothing}
		?expandable=${expandable}
		popup-type=${popupType || nothing}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		loading-text=${loadingText || nothing}
		shortcut=${shortcut || nothing}
		shortcut-mac=${shortcutMac || nothing}
		shortcut-windows=${shortcutWindows || nothing}
		shortcut-linux=${shortcutLinux || nothing}
		?single-line=${singleLine}
		?expanded=${expanded}
		?loading=${loading}
		name=${name || nothing}
		value=${value || nothing}
		type=${type}
		href=${href || nothing}
		target=${target || nothing}
		download=${download ?? nothing}
		?disabled=${disabled}
	></nldd-button>
`;

export const Standaard = {
	render: Template,
	args: {
		text: 'Bewaar',
	},
};

export const HorizontaleUitlijning = {
	name: 'Horizontale uitlijning (volle breedte)',
	render: () => html`
		<nldd-container
			gap="16"
			width="320px"
		>
			<nldd-button
				width="full"
				horizontal-alignment="left"
				text="Links"
				start-icon="download"
			></nldd-button>
			<nldd-button
				width="full"
				horizontal-alignment="center"
				text="Midden"
				start-icon="download"
			></nldd-button>
			<nldd-button
				width="full"
				horizontal-alignment="right"
				text="Rechts"
				start-icon="download"
			></nldd-button>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const GrootteInherit = {
	name: 'Grootte inherit',
	render: () => html`
		<nldd-rich-text>
			<p>Neem contact op met <nldd-button size="inherit" appearance="neutral-transparent" text="Bram Jansen"></nldd-button> van team Uitvoering over <nldd-button size="inherit" text="Aanvraag A-1042" start-icon="file"></nldd-button> als je iets wilt wijzigen.</p>
			<h3>Beoordeeld door <nldd-button size="inherit" appearance="neutral-transparent" text="Anouk de Vries"></nldd-button></h3>
			<p>Status: <nldd-button size="inherit" text="In behandeling" expandable></nldd-button></p>
		</nldd-rich-text>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Met `size="inherit"` neemt de knop het font en de regelhoogte over van de tekst waarin hij staat. Met een transparante `appearance` leest hij als tekst, ook in gewicht, en krijgt hij een vlak bij hover; de andere hebben dat vlak altijd en houden het gewicht van een knop.' } },
	},
};

export const MetSupportingText = {
	render: () => html`
		<nldd-container
			gap="16"
			horizontal-alignment="left"
		>
			<nldd-button
				horizontal-alignment="left"
				size="lg"
				text="Bewaar"
				supporting-text="Alle wijzigingen"
				start-icon="download"
			></nldd-button>
			<nldd-button
				horizontal-alignment="left"
				size="md"
				text="Bewaar"
				supporting-text="Alle wijzigingen"
				start-icon="download"
			></nldd-button>
			<nldd-button
				horizontal-alignment="left"
				size="sm"
				text="Bewaar"
				supporting-text="3 items"
				start-icon="download"
			></nldd-button>
			<nldd-button
				horizontal-alignment="left"
				size="xs"
				text="Bewaar"
				supporting-text="3 items"
				start-icon="download"
			></nldd-button>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const AppearancesNaarRol = {
	name: 'Appearances naar rol',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-button
			appearance="primary"
			text="Primary"
		></nldd-button>
		<nldd-button
			appearance="secondary"
			text="Secondary"
		></nldd-button>
		<nldd-button
			appearance="destructive"
			text="Destructive"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Role based buttons zijn aliases van de appearance based buttons.',
			},
		},
	},
};

export const AppearancesNaarUiterlijk = {
	name: 'Appearances naar uiterlijk',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-button
			appearance="accent-filled"
			text="Accent Filled"
		></nldd-button>
		<nldd-button
			appearance="accent-transparent"
			text="Accent Transparent"
		></nldd-button>
		<nldd-button
			appearance="neutral-tinted"
			text="Neutral Tinted"
		></nldd-button>
		<nldd-button
			appearance="neutral-base"
			text="Neutral Base"
		></nldd-button>
		<nldd-button
			appearance="neutral-transparent"
			text="Neutral Transparent"
		></nldd-button>
		<nldd-button
			appearance="critical-tinted"
			text="Critical Tinted"
		></nldd-button>
		<nldd-button
			appearance="critical-transparent"
			text="Critical Transparent"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
	},
};

export const Grootten = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			size="lg"
			text="Groot"
		></nldd-button>
		<nldd-button
			size="md"
			text="Middel"
		></nldd-button>
		<nldd-button
			size="sm"
			text="Klein"
		></nldd-button>
		<nldd-button
			size="xs"
			text="Extra klein"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
	},
};

export const MetStartIcon = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			size="lg"
			text="Download"
			start-icon="download"
		></nldd-button>
		<nldd-button
			size="md"
			text="Download"
			start-icon="download"
		></nldd-button>
		<nldd-button
			size="sm"
			text="Download"
			start-icon="download"
		></nldd-button>
		<nldd-button
			size="xs"
			text="Download"
			start-icon="download"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Button met een icoon aan de linkerkant via het <code>start-icon</code> attribute.',
			},
		},
	},
};

export const MetEndIcon = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			size="lg"
			text="Volgende"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="md"
			text="Volgende"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="sm"
			text="Volgende"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="xs"
			text="Volgende"
			end-icon="arrow-right"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Button met een icoon aan de rechterkant via het <code>end-icon</code> attribute.',
			},
		},
	},
};

export const MetBeideIconen = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			size="lg"
			text="Download bestand"
			start-icon="download"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="md"
			text="Download bestand"
			start-icon="download"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="sm"
			text="Download bestand"
			start-icon="download"
			end-icon="arrow-right"
		></nldd-button>
		<nldd-button
			size="xs"
			text="Download bestand"
			start-icon="download"
			end-icon="arrow-right"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Button met zowel een start als end icoon via de <code>start-icon</code> en <code>end-icon</code> attributes.',
			},
		},
	},
};

export const MetExpandable = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			expandable
			size="lg"
			text="Opties"
		></nldd-button>
		<nldd-button
			expandable
			size="md"
			text="Opties"
		></nldd-button>
		<nldd-button
			expandable
			size="sm"
			text="Opties"
		></nldd-button>
		<nldd-button
			expandable
			size="xs"
			text="Opties"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Button die een menu of popover opent. Gebruik de <code>expandable</code> attribute om aan te geven dat deze button een menu of popover opent.',
			},
		},
	},
};

/**
 * Slot een enkele `nldd-menu` (of `nldd-popover`) in de `popup`-slot en de
 * button wordt zijn invoker: hij ankert de overlay aan zichzelf en togglet 'm
 * op klik, zonder handmatige `id`/`anchor`-koppeling. De overlay synct
 * `expanded` en `aria-haspopup` terug op de button; voeg `expandable` toe voor
 * de chevron. Gespiegeld aan `nldd-split-button`. De bestaande
 * `anchor`/`popovertarget`-route blijft werken wanneer je géén overlay slot.
 */
export const MetMenu = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="16"
		>
			<nldd-button
				expandable
				text="Acties"
			>
				<nldd-menu slot="popup">
					<nldd-menu-item
						text="Bewerken"
						icon="pencil"
					></nldd-menu-item>
					<nldd-menu-item
						text="Dupliceer"
						icon="square-plus-on-square"
					></nldd-menu-item>
					<nldd-menu-divider></nldd-menu-divider>
					<nldd-menu-item
						text="Verwijderen"
						icon="trash"
						destructive
					></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
			<nldd-button
				expandable
				appearance="primary"
				start-icon="plus"
				text="Nieuw"
			>
				<nldd-menu slot="popup">
					<nldd-menu-item
						text="Document"
						icon="file"
					></nldd-menu-item>
					<nldd-menu-item
						text="Map"
						icon="folder"
					></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Genest menu via de <code>popup</code>-slot: de button ankert en togglet het menu automatisch, zonder <code>id</code>/<code>anchor</code>-boilerplate.',
			},
		},
	},
};

/**
 * Dezelfde `popup`-slot slikt ook een `nldd-popover` voor vrije content
 * (tekst, een form). De button ankert en togglet 'm identiek; klikken in de
 * popover-content sluit 'm niet (in tegenstelling tot een menu-item). Geef de
 * popover altijd een `accessible-label`.
 */
export const MetPopover = {
	render: () => html`
		<nldd-button
			expandable
			text="Wat is dakisolatie?"
		>
			<nldd-popover
				slot="popup"
				accessible-label="Toelichting"
				width="280px"
			>
				<nldd-container
					padding="16"
				>
					<nldd-title
						size="display-6"
						text="Dakisolatie"
						heading-level="2"
					></nldd-title>
					<nldd-spacer size="8"></nldd-spacer>
					<nldd-rich-text>
						<p>Een bijdrage in de kosten van het isoleren van je dak, afhankelijk van het soort isolatie.</p>
					</nldd-rich-text>
					<nldd-spacer size="8"></nldd-spacer>
					<nldd-button
						appearance="primary"
						text="Lees meer over dakisolatie"
					></nldd-button>
				</nldd-container>
			</nldd-popover>
		</nldd-button>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Genest popover via de <code>popup</code>-slot: zelfde auto-wiring als een menu, maar met vrije content die klikbaar blijft.',
			},
		},
	},
};

export const MetUitlegOpInteresse = {
	render: () => html`
		<nldd-button
			appearance="neutral-tinted"
			size="sm"
			start-icon="person-2"
			text="Delen"
		>
			<nldd-popover
				slot="interest"
				width="240px"
			>
				<nldd-container
					padding="12"
				>
					<nldd-text
						text="Dossier D-318 is gedeeld met"
						line-height="tight"
					></nldd-text>
					<nldd-spacer size="8"></nldd-spacer>
					<nldd-container
						layout="row"
						gap="8"
						vertical-alignment="center"
					>
						<nldd-avatar
							name="Sam de Vries"
							size="24"
						></nldd-avatar>
						<nldd-text text="Sam de Vries"></nldd-text>
					</nldd-container>
					<nldd-spacer size="8"></nldd-spacer>
					<nldd-container
						layout="row"
						gap="8"
						vertical-alignment="center"
					>
						<nldd-avatar
							name="Noor Bakker"
							size="24"
						></nldd-avatar>
						<nldd-text text="Noor Bakker"></nldd-text>
					</nldd-container>
				</nldd-container>
			</nldd-popover>
		</nldd-button>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een popover in de <code>interest</code>-slot opent als je de aanwijzer op de knop laat rusten, als de knop focus krijgt en bij lang drukken op touch. De knop houdt zijn eigen klik (hier: delen), de focus blijft op de knop en de inhoud wordt voorgelezen als beschrijving van de knop. Alleen informatie: zet er geen link of knop in. Een reactie die je aan- en uitzet is een <code>nldd-toggle-button</code>, die de interest-slot ook heeft.',
			},
		},
	},
};

export const ToestandLoading = {
	name: 'Toestand loading',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-button
			loading
			size="lg"
			appearance="primary"
			text="Bewaar"
			start-icon="download"
		></nldd-button>
		<nldd-button
			loading
			appearance="primary"
			text="Bewaar"
		></nldd-button>
		<nldd-button
			loading
			appearance="neutral-tinted"
			text="Bewaar"
			start-icon="download"
		></nldd-button>
		<nldd-button
			loading
			appearance="critical-tinted"
			text="Verwijderen"
		></nldd-button>
		<nldd-button
			loading
			size="sm"
			text="Klein"
		></nldd-button>
		<nldd-button
			loading
			size="xs"
			text="Mini"
		></nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Laad-toestand via het <code>loading</code> attribuut: een activity indicator verschijnt over de verborgen content (geen breedte-sprong), de knop krijgt <code>aria-busy</code> en activatie is geblokkeerd terwijl de knop focusbaar blijft. De cirkel erft per variant de tekstkleur via <code>currentColor</code>.',
			},
		},
	},
};

export const EigenIcoonInDeSlot = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-button text="Eigen icoon vooraan">
			<svg
				slot="start-icon"
				width="20"
				height="20"
				viewBox="0 0 20 20"
				fill="currentColor"
			>
				<circle
					cx="10"
					cy="10"
					r="8"
				/>
			</svg>
		</nldd-button>
		<nldd-button text="Eigen icoon achteraan">
			<svg
				slot="end-icon"
				width="20"
				height="20"
				viewBox="0 0 20 20"
				fill="currentColor"
			>
				<polygon points="10,2 18,18 2,18"/>
			</svg>
		</nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik de <code>start-icon</code> en <code>end-icon</code> slots om custom SVG iconen te plaatsen in plaats van de icon attributes.',
			},
		},
	},
};

export const TekstInDeSlot = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-button>
			<span slot="text">Tekst met <strong>nadruk</strong></span>
		</nldd-button>
		<nldd-button
			appearance="secondary"
			accessible-label="Prijs 15 euro, was 20 euro"
		>
			<span slot="text">Prijs <span style="text-decoration: line-through;">€20</span> €15</span>
		</nldd-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik de <code>text</code> slot wanneer de knoptekst meer dan platte tekst nodig heeft (inline markup). Het <code>text</code> attribuut heeft voorrang; zet <code>accessible-label</code> wanneer de inhoud geen leesbare platte tekst is.',
			},
		},
	},
};

/**
 * De content-appearances nemen hun kleuren van `--context-content-color` en zijn
 * bedoeld voor gekleurde vlakken (zoals de hero-main of filled-categories).
 * `content-filled` gebruikt de vlakkleur als labelkleur: het vlak zet
 * `--context-background-color`, zoals de hero doet. Een eigen vlak, zoals
 * het derde, zet hem zelf.
 */
export const OpKleurvlak = {
	render: () => html`
		<nldd-container gap="16">
			<div style="background: var(--semantics-categories-donkerblauw-filled-background-color); color: var(--semantics-categories-donkerblauw-filled-content-color); --context-background-color: var(--semantics-categories-donkerblauw-filled-background-color); padding: 24px; border-radius: var(--primitives-corner-radius-md); --context-content-color: var(--semantics-categories-donkerblauw-filled-content-color);">
				<nldd-container
					layout="wrap"
					gap="8"
				>
					<nldd-button
						appearance="content-filled"
						text="Content filled"
						supporting-text="Met ondertekst"
					></nldd-button>
					<nldd-button
						appearance="content-tinted"
						text="Content tinted"
					></nldd-button>
					<nldd-button
						appearance="content-filled"
						text="Open"
						expandable
						expanded
					></nldd-button>
					<nldd-button
						appearance="content-tinted"
						text="Open"
						expandable
						expanded
					></nldd-button>
				</nldd-container>
			</div>
			<div style="background: var(--semantics-categories-oranje-filled-background-color); color: var(--semantics-categories-oranje-filled-content-color); --context-background-color: var(--semantics-categories-oranje-filled-background-color); padding: 24px; border-radius: var(--primitives-corner-radius-md); --context-content-color: var(--semantics-categories-oranje-filled-content-color);">
				<nldd-button-group>
					<nldd-button
						appearance="content-filled"
						text="Content filled"
					></nldd-button>
					<nldd-button
						appearance="content-tinted"
						text="Content tinted"
					></nldd-button>
				</nldd-button-group>
			</div>
			<div style="background: oklch(0.45 0.12 300); color: oklch(1 0 0); padding: 24px; border-radius: var(--primitives-corner-radius-md); --context-background-color: oklch(0.45 0.12 300); --context-content-color: oklch(1 0 0);">
				<nldd-button-group>
					<nldd-button
						appearance="content-filled"
						text="Eigen vlak"
					></nldd-button>
					<nldd-button
						appearance="content-tinted"
						text="Content tinted"
					></nldd-button>
				</nldd-button-group>
			</div>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MetSneltoets = {
	name: 'Met shortcut',
	render: () => html`
		<nldd-container
			layout="row"
			gap="8"
		>
			<nldd-button
				appearance="primary"
				text="Opslaan"
				shortcut="Ctrl+S"
				shortcut-mac="Cmd+S"
			></nldd-button>
			<nldd-button
				text="Zoeken"
				start-icon="search"
				shortcut="Ctrl+K"
				shortcut-mac="Cmd+K"
			></nldd-button>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
	},
};

export const TweeVerzendknoppen = {
	name: 'Twee verzendknoppen met name en value',
	render: () => html`
		<form
			@submit=${(event: SubmitEvent) => {
				event.preventDefault();
				const form = event.currentTarget as HTMLFormElement;
				const actie = new FormData(form, event.submitter).get('actie');
				form.querySelector('nldd-text')!.setAttribute('text', `Verstuurd: actie=${actie}`);
			}}
		>
			<nldd-button-group>
				<nldd-button
					appearance="primary"
					text="Verstuur aanvraag"
					name="actie"
					value="verstuur"
					type="submit"
				></nldd-button>
				<nldd-button
					text="Bewaar als concept"
					name="actie"
					value="concept"
					type="submit"
				></nldd-button>
			</nldd-button-group>
			<nldd-spacer size="16"></nldd-spacer>
			<div role="status">
				<nldd-text text="Nog niets verstuurd"></nldd-text>
			</div>
		</form>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met <code>name</code> en <code>value</code> weet de server welke knop is ingedrukt. Enter in een veld verstuurt de eerste knop.',
			},
		},
	},
};
