import { html, nothing } from 'lit';
import './icon-button.js';
import '../menu/menu.js';
import '../../layout/popover/popover.js';
import '../../layout/container/container.js';
import '../../layout/spacer/spacer.js';
import '../../content/rich-text/rich-text.js';
import '../../content/title/title.js';
import { ICONS } from './../../content/icon/icon.js';

/**
 * `nldd-icon-button` is een vierkante knop voor icoon-only acties.
 *
 * ## Gebruik
 * ```html
 * <nldd-icon-button
 * 	text="Annuleer"
 * 	icon="dismiss"
 * ></nldd-icon-button>
 * ```
 */
export default {
	title: 'Components/Actions/Icon Button',
	component: 'nldd-icon-button',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/actions/icon-button/icon-button.ts',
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
			options: ['xs', 'sm', 'md', 'lg'],
			description: 'Grootte van de knop',
			table: {
				defaultValue: { summary: 'md' },
			},
		},
		width: {
			control: 'text',
			description: 'Breedte: `full` vult de ruimte, of een CSS-lengte (bv. "240px")',
		},
		text: {
			control: 'text',
			description: 'Tekst die als aria-label en title tooltip wordt gebruikt, en zichtbaar is als label onder het icoon in lg formaat',
		},
		icon: {
			control: 'select',
			options: ICONS,
			description: 'Icoon naam voor nldd-icon',
			table: {
				defaultValue: { summary: 'icon-placeholder' },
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
			description: 'Overschrijft de tekst als aria-label en title tooltip voor schermlezer-context. Gebruik als de zichtbare tekst onvoldoende context biedt (bijv. tekst "Toon", accessible-label "Toon wachtwoord"). De tekst blijft zichtbaar in lg formaat.',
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
		hideLgText: {
			name: 'hide-lg-text',
			control: 'boolean',
			description: 'In lg-formaat: verbergt het tekstlabel en vergroot het icoon één stap (28px)',
			table: {
				defaultValue: { summary: 'false' },
			},
		},
		loadingText: {
			name: 'loading-text',
			control: 'text',
			description: 'Wat de schermlezer aankondigt tijdens loading, zoals "Aan het bewaren"',
			table: { defaultValue: { summary: 'Laden' } },
		},
		shortcut: {
			control: 'text',
			description: 'Sneltoets die in de tooltip achter de tekst staat, bijvoorbeeld `Alt+P`. Hoort ook bij de toegankelijke naam. Alleen weergave: de toets zelf koppel je in je app.',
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
		tooltipPlacement: {
			name: 'tooltip-placement',
			description: 'Kant waar de tooltip staat. Handig als er onder de knop iets staat dat de tooltip zou bedekken',
		},
		tooltipTiming: {
			name: 'tooltip-timing',
			control: 'select',
			options: ['delay', 'instant', 'never'],
			description: 'Forwarded naar de inner nldd-tooltip `timing`. `never` onderdrukt de visuele tooltip (aria-label blijft intact). Gebruik `never` wanneer de context al duidelijk is (bv. spin-knoppen in nldd-number-field, chevron in nldd-split-button).',
			table: {
				defaultValue: { summary: 'delay' },
			},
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
			description: 'Laad-toestand: toont een activity indicator over het verborgen icoon, zet aria-busy en blokkeert activatie (knop blijft focusbaar).',
			table: {
				defaultValue: { summary: false },
			},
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
		text: 'Annuleer',
		icon: 'dismiss',
		expandable: false,
		popupType: '',
		popovertarget: '',
		interestfor: '',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		hideLgText: false,
		loadingText: '',
		shortcut: '',
		shortcutMac: '',
		shortcutWindows: '',
		shortcutLinux: '',
		tooltipTiming: 'delay',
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

const Template = ({ appearance, size, width, text, icon, expandable, popupType, accessibleLabel, accessibleDescription, hideLgText, loadingText, shortcut, shortcutMac, shortcutWindows, shortcutLinux, tooltipTiming, expanded, loading, name, value, type, href, target, download, disabled }: Record<string, any>) => html`
	<nldd-icon-button
		appearance=${appearance}
		size=${size}
		width=${width || nothing}
		text=${text}
		icon=${icon}
		?expandable=${expandable}
		popup-type=${popupType || nothing}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		?hide-lg-text=${hideLgText}
		loading-text=${loadingText || nothing}
		shortcut=${shortcut || nothing}
		shortcut-mac=${shortcutMac || nothing}
		shortcut-windows=${shortcutWindows || nothing}
		shortcut-linux=${shortcutLinux || nothing}
		tooltip-timing=${tooltipTiming || nothing}
		?expanded=${expanded}
		?loading=${loading}
		name=${name || nothing}
		value=${value || nothing}
		type=${type}
		href=${href || nothing}
		target=${target || nothing}
		download=${download ?? nothing}
		?disabled=${disabled}
	></nldd-icon-button>
`;

export const Standaard = {
	render: Template,
	args: {
		text: 'Annuleer',
		icon: 'dismiss',
	},
};

export const AppearancesNaarRol = {
	name: 'Appearances naar rol',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-icon-button
			appearance="primary"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="secondary"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="destructive"
			icon="delete"
			text="Verwijder"
		></nldd-icon-button>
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
		<nldd-icon-button
			appearance="accent-filled"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="accent-transparent"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="neutral-tinted"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="neutral-base"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="neutral-transparent"
			icon="add"
			text="Voeg toe"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="critical-tinted"
			icon="delete"
			text="Verwijder"
		></nldd-icon-button>
		<nldd-icon-button
			appearance="critical-transparent"
			icon="delete"
			text="Verwijder"
		></nldd-icon-button>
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
		<nldd-icon-button
			size="lg"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
		<nldd-icon-button
			size="md"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
		<nldd-icon-button
			size="sm"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
		<nldd-icon-button
			size="xs"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
	},
};

export const GrootteLg = {
	name: 'Grootte lg',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-icon-button
			size="lg"
			icon="download"
			text="Download"
		></nldd-icon-button>
		<nldd-icon-button
			size="lg"
			icon="global-settings"
			text="Instellingen"
		></nldd-icon-button>
		<nldd-icon-button
			size="lg"
			icon="search"
			text="Zoeken"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Icon button in lg formaat toont automatisch de tekst als label onder het icoon.',
			},
	},
},
};

export const MetAccessibleLabel = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-icon-button
			icon="eye"
			text="Toon"
			accessible-label="Toon wachtwoord"
		></nldd-icon-button>
		<nldd-icon-button
			icon="eye-slash"
			text="Verberg"
			accessible-label="Verberg wachtwoord"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik <code>accessible-label</code> als de zichtbare tekst onvoldoende context biedt voor schermlezers. De zichtbare tekst blijft ongewijzigd.',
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
		<nldd-icon-button
			expandable
			size="lg"
			icon="global-settings"
			text="Instellingen"
		></nldd-icon-button>
		<nldd-icon-button
			expandable
			size="md"
			icon="global-settings"
			text="Instellingen"
		></nldd-icon-button>
		<nldd-icon-button
			expandable
			size="sm"
			icon="global-settings"
			text="Instellingen"
		></nldd-icon-button>
		<nldd-icon-button
			expandable
			size="xs"
			icon="global-settings"
			text="Instellingen"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Icon button die een menu of popover opent. Gebruik de <code>expandable</code> attribute om aan te geven dat deze button een menu of popover toont.',
			},
	},
},
};

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<!-- nldd-lint-disable-next-line button-no-disabled -- Demo of the disabled state; the rule says when not to use it. -->
		<nldd-icon-button
			disabled
			appearance="accent-filled"
			icon="delete"
			text="Verwijderen"
		></nldd-icon-button>
		<!-- nldd-lint-disable-next-line button-no-disabled -- Demo of the disabled state; the rule says when not to use it. -->
		<nldd-icon-button
			disabled
			appearance="neutral-tinted"
			icon="delete"
			text="Verwijderen"
		></nldd-icon-button>
		<!-- nldd-lint-disable-next-line button-no-disabled -- Demo of the disabled state; the rule says when not to use it. -->
		<nldd-icon-button
			disabled
			appearance="critical-tinted"
			icon="delete"
			text="Verwijderen"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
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
		<nldd-icon-button
			loading
			appearance="primary"
			icon="save"
			text="Bewaar"
		></nldd-icon-button>
		<nldd-icon-button
			loading
			appearance="neutral-tinted"
			icon="save"
			text="Bewaar"
		></nldd-icon-button>
		<nldd-icon-button
			loading
			size="lg"
			icon="download"
			text="Download"
		></nldd-icon-button>
		<nldd-icon-button
			loading
			size="sm"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
		<nldd-icon-button
			loading
			size="xs"
			icon="dismiss"
			text="Annuleer"
		></nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Laad-toestand via het <code>loading</code> attribuut: een activity indicator verschijnt over het verborgen icoon, de knop krijgt <code>aria-busy</code> en activatie is geblokkeerd terwijl de knop focusbaar blijft.',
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
		<nldd-icon-button text="Eigen icoon">
			<svg
				slot="icon"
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
		</nldd-icon-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik de <code>icon</code> slot om een custom SVG icoon te plaatsen in plaats van het <code>icon</code> attribute.',
			},
	},
},
};

/**
 * Het klassieke overflow-menu ("kebab"): slot een enkele `nldd-menu` (of
 * `nldd-popover`) in de `popup`-slot en de icon-button ankert en togglet 'm
 * automatisch, zonder `id`/`anchor`-koppeling. De overlay synct `expanded` en
 * `aria-haspopup` terug op de knop. Gespiegeld aan `nldd-split-button`.
 */
export const MetMenu = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="16"
		>
			<nldd-icon-button
				icon="ellipsis"
				text="Meer acties"
			>
				<nldd-menu slot="popup">
					<nldd-menu-item
						text="Bewerken"
						icon="edit"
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
			</nldd-icon-button>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Overflow-menu via de <code>popup</code>-slot: de icon-button ankert en togglet het menu automatisch, zonder <code>id</code>/<code>anchor</code>-boilerplate.',
			},
		},
	},
};

/**
 * Dezelfde `popup`-slot slikt ook een `nldd-popover` voor vrije content. De
 * icon-button ankert en togglet 'm identiek; content-klikken sluiten 'm niet.
 * Geef de popover altijd een `accessible-label`.
 */
export const MetPopover = {
	render: () => html`
		<nldd-icon-button
			icon="info-circle"
			text="Uitleg dakisolatie"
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
				</nldd-container>
			</nldd-popover>
		</nldd-icon-button>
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

/**
 * De content-appearances nemen hun kleuren van `--context-content-color` en zijn
 * bedoeld voor gekleurde vlakken (zoals de hero-main of filled-categories).
 * `content-filled` gebruikt de vlakkleur als icoonkleur wanneer het vlak
 * `--context-background-color` zet; een eigen vlak, zoals het derde, zet
 * hem zelf. Hover, active en
 * expanded veranderen de kleur niet, zodat het contrast blijft wat het vlak
 * eromheen geeft.
 */
export const OpKleurvlak = {
	render: () => html`
		<nldd-container gap="16">
			<div style="background: var(--semantics-categories-donkerblauw-filled-background-color); color: var(--semantics-categories-donkerblauw-filled-content-color); --context-background-color: var(--semantics-categories-donkerblauw-filled-background-color); padding: 24px; border-radius: var(--primitives-corner-radius-md); display: flex; flex-wrap: wrap; gap: 16px; align-items: center; --context-content-color: var(--semantics-categories-donkerblauw-filled-content-color);">
				<nldd-icon-button
					appearance="content-filled"
					icon="edit"
					text="Bewerk"
				></nldd-icon-button>
				<nldd-icon-button
					appearance="content-tinted"
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
				<nldd-icon-button
					appearance="content-filled"
					icon="global-settings"
					text="Instellingen"
					expandable
					expanded
				></nldd-icon-button>
				<nldd-icon-button
					appearance="content-tinted"
					icon="global-settings"
					text="Instellingen"
					expandable
					expanded
				></nldd-icon-button>
			</div>
			<div style="background: var(--semantics-categories-oranje-filled-background-color); color: var(--semantics-categories-oranje-filled-content-color); --context-background-color: var(--semantics-categories-oranje-filled-background-color); padding: 24px; border-radius: var(--primitives-corner-radius-md); display: flex; flex-wrap: wrap; gap: 16px; align-items: center; --context-content-color: var(--semantics-categories-oranje-filled-content-color);">
				<nldd-icon-button
					appearance="content-filled"
					icon="edit"
					text="Bewerk"
				></nldd-icon-button>
				<nldd-icon-button
					appearance="content-tinted"
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</div>
			<div style="background: oklch(0.45 0.12 300); color: oklch(1 0 0); padding: 24px; border-radius: var(--primitives-corner-radius-md); display: flex; flex-wrap: wrap; gap: 16px; align-items: center; --context-background-color: oklch(0.45 0.12 300); --context-content-color: oklch(1 0 0);">
				<nldd-icon-button
					appearance="content-filled"
					icon="edit"
					text="Bewerk"
				></nldd-icon-button>
				<nldd-icon-button
					appearance="content-tinted"
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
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
			<nldd-icon-button
				appearance="neutral-transparent"
				icon="play"
				text="Presentatiemodus"
				shortcut="Alt+P"
				shortcut-mac="Option+P"
			></nldd-icon-button>
			<nldd-icon-button
				appearance="neutral-transparent"
				icon="full-screen"
				text="Volledig scherm"
				shortcut="F11"
				shortcut-mac="Ctrl+Cmd+F"
			></nldd-icon-button>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
	},
};
