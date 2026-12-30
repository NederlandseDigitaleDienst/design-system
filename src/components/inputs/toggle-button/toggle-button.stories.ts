import { html, nothing } from 'lit';
import './toggle-button.js';
import { ICONS } from './../../content/icon/icon.js';
import '../../layout/container/container.js';
import '../../content/text/text.js';
import '../../layout/popover/popover.js';
import '../../content/avatar/avatar.js';
import '../../layout/spacer/spacer.js';

/**
 * `nldd-toggle-button` is een selecteerbare knop die tussen aan en uit schakelt.
 * Beschikbaar als `button` (met `aria-pressed`), `checkbox` of `radio` als onderliggend element,
 * zodat de semantiek aansluit bij het gebruik.
 *
 * ## Gebruik
 * ```html
 * <nldd-toggle-button text="Label"></nldd-toggle-button>
 * <nldd-toggle-button
 * 	text="Favoriet"
 * 	icon="heart"
 * 	selected-icon="heart-filled"
 * ></nldd-toggle-button>
 * ```
 */
export default {
	title: 'Components/Inputs/Toggle Button',
	component: 'nldd-toggle-button',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/toggle-button/toggle-button.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['(auto)', 'text', 'icon', 'icon-and-text'],
			mapping: { '(auto)': '' },
			description: 'Wat zichtbaar is. Bij "(auto)" bepaalt de knop dat zelf op basis van text/icon.',
			table: { defaultValue: { summary: '(auto)' } },
		},
		appearance: {
			control: 'select',
			options: ['neutral-tinted', 'neutral-base', 'neutral-transparent', 'accent-transparent'],
			description: 'Visuele stijl, inclusief kleur. Geselecteerd heeft altijd een rand en een lichte tint.',
			table: { defaultValue: { summary: 'neutral-tinted' } },
		},
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md', 'lg'],
			description: 'Grootte',
			table: {
				defaultValue: { summary: 'md' },
			},
		},
		width: {
			description: 'Breedte: `full` vult de ruimte, of een CSS-lengte (bv. "240px")',
		},
		text: {
			control: 'text',
			description: 'Tekst van de knop',
		},
		icon: {
			control: 'select',
			options: ['(geen)', ...ICONS],
			mapping: { '(geen)': '' },
			description: 'Icoon naam voor nldd-icon',
			table: { defaultValue: { summary: '(geen)' } },
		},
		selectedIcon: {
			name: 'selected-icon',
			control: 'select',
			options: ['(geen)', ...ICONS],
			mapping: { '(geen)': '' },
			description: 'Icoon in plaats van `icon` zolang de knop aan staat. Met een vlak komen er een rand en een tint bij; bij de transparante appearances draagt alleen het icoon de toestand.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		interestfor: {
			description: 'Id van een `nldd-popover` elders op de pagina die deze knop beschrijft en opent bij interesse. Voor een popover die meer knoppen delen. Een popover in de slot `interest` gaat voor',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label voor screen readers (verplicht voor icon-only)',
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
		shortcut: {
			control: 'text',
			description: 'Sneltoets in de tooltip, bijvoorbeeld `Ctrl+B`. Hoort ook bij de toegankelijke naam. Alleen weergave: de toets zelf koppel je in je app.',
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
		selected: {
			control: 'boolean',
			description: 'Geselecteerde toestand',
			table: {
				defaultValue: { summary: false },
			},
		},
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			description: 'Naam waaronder de waarde in het formulier wordt meegestuurd, bij type checkbox of radio',
		},
		value: {
			description: 'Waarde die wordt meegestuurd als de knop aan staat, bij type checkbox of radio',
		},
		type: {
			control: 'select',
			options: ['button', 'checkbox', 'radio'],
			description: 'Onderliggend element',
			table: {
				defaultValue: { summary: 'button' },
			},
		},
		required: {
			control: 'boolean',
			description: 'Verplichte staat.',
			table: { defaultValue: { summary: false } },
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
		variant: '',
		appearance: 'neutral-tinted',
		size: 'md',
		text: 'Favoriet',
		icon: '',
		selectedIcon: '',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		shortcut: '',
		shortcutMac: '',
		shortcutWindows: '',
		shortcutLinux: '',
		selected: false,
		invalid: false,
		type: 'button',
		required: false,
		disabled: false,
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-toggle-button
		variant=${args.variant || nothing}
		appearance=${args.appearance}
		size=${args.size}
		text=${args.text}
		icon=${args.icon}
		selected-icon=${args.selectedIcon || nothing}
		accessible-label=${args.accessibleLabel || nothing}
		accessible-description=${args.accessibleDescription || nothing}
		shortcut=${args.shortcut || nothing}
		shortcut-mac=${args.shortcutMac || nothing}
		shortcut-windows=${args.shortcutWindows || nothing}
		shortcut-linux=${args.shortcutLinux || nothing}
		?selected=${args.selected}
		?invalid=${args.invalid}
		type=${args.type}
		?required=${args.required}
		?disabled=${args.disabled}
	></nldd-toggle-button>
`;

export const Standaard = {
	render: Template,
	args: {
		text: 'Favoriet',
	},
	parameters: {
		docs: {
			description: {
				story: 'Een knop die ingedrukt blijft tot je er nog eens op klikt.',
			},
	},
},
};


/* ============================================================
   Types
   ============================================================ */

export const AlleTypes = {
	render: () => html`
	<nldd-container gap="24">
		<nldd-container>
			<nldd-text
				size="sm"
				color="secondary"
				text="type=&quot;button&quot; (standaard): aria-pressed, geen formulierparticipatie"
			></nldd-text>
			<nldd-spacer size="8"></nldd-spacer>
			<nldd-container
				layout="row"
				gap="8"
			>
				<nldd-toggle-button
					type="button"
					text="Voorbeeld"
					icon="eye"
				></nldd-toggle-button>
				<nldd-toggle-button
					type="button"
					text="Meldingen"
					icon="notifications"
					selected
				></nldd-toggle-button>
			</nldd-container>
		</nldd-container>
		<nldd-container>
			<nldd-text
				size="sm"
				color="secondary"
				text="type=&quot;checkbox&quot;: native checkbox input, meerdere tegelijk selecteerbaar"
			></nldd-text>
			<nldd-spacer size="8"></nldd-spacer>
			<nldd-container
				layout="row"
				gap="8"
			>
				<nldd-toggle-button
					type="checkbox"
					name="filter"
					value="mijn-zaken"
					text="Mijn zaken"
					icon="person"
				></nldd-toggle-button>
				<nldd-toggle-button
					type="checkbox"
					name="filter"
					value="inbox"
					text="Inbox"
					icon="inbox"
					selected
				></nldd-toggle-button>
				<nldd-toggle-button
					type="checkbox"
					name="filter"
					value="agenda"
					text="Agenda"
					icon="calendar-event"
				></nldd-toggle-button>
			</nldd-container>
		</nldd-container>
		<nldd-container>
			<nldd-text
				size="sm"
				color="secondary"
				text="type=&quot;radio&quot;: native radio input, wederzijdse uitsluiting via name-groep"
			></nldd-text>
			<nldd-spacer size="8"></nldd-spacer>
			<nldd-container
				layout="row"
				gap="8"
				role="radiogroup"
				aria-label="Sortering"
			>
				<nldd-toggle-button
					type="radio"
					name="sortering"
					value="oplopend"
					text="Oplopend"
					icon="sort-ascending"
				></nldd-toggle-button>
				<nldd-toggle-button
					type="radio"
					name="sortering"
					value="aflopend"
					text="Aflopend"
					icon="sort-descending"
					selected
				></nldd-toggle-button>
				<nldd-toggle-button
					type="radio"
					name="sortering"
					value="relevant"
					text="Relevant"
					icon="sort"
				></nldd-toggle-button>
			</nldd-container>
		</nldd-container>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Overzicht van alle drie de types. Gebruik `type="button"` voor UI-acties, `type="checkbox"` voor multi-select filters en `type="radio"` voor single-select keuzes met formulierparticipatie.',
			},
	},
},
};


/* ============================================================
   Toestanden
   ============================================================ */

export const AlleToestanden = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			disabled
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
			disabled
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};


/* ============================================================
   Appearances
   ============================================================ */

export const Appearances = {
	render: () => html`
	<div style="display: grid; grid-template-columns: repeat(2, max-content); gap: 1rem; align-items: center;">
		<nldd-toggle-button
			appearance="neutral-tinted"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-tinted"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-base"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-base"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-transparent"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-transparent"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="accent-transparent"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="accent-transparent"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
	</div>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Als de knop aan staat, krijgt hij een rand en een lichte tint. <code>neutral-transparent</code> en <code>accent-transparent</code> zijn de rustige, voor een toggle tussen transparante knoppen. Ze hebben geen vlak: met een <code>selected-icon</code>, hier het gevulde hartje, draagt het icoon de toestand, en zonder krijgen ze ook de rand en de tint. <code>neutral-base</code> staat op een getint vlak.',
			},
		},
	},
};

export const MetSelectedIcon = {
	name: 'Met selected-icon',
	render: () => html`
	<div style="display: grid; grid-template-columns: repeat(2, max-content); gap: 1rem; align-items: center;">
		<nldd-toggle-button
			appearance="neutral-tinted"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-tinted"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-base"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-base"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-transparent"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="neutral-transparent"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="accent-transparent"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
		></nldd-toggle-button>
		<nldd-toggle-button
			appearance="accent-transparent"
			text="Volgen"
			icon="plus"
			selected-icon="check-mark"
			selected
		></nldd-toggle-button>
	</div>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met een vlak krijgt de knop een rand en een lichte tint als hij aan staat, en verandert het icoon mee. Zonder vlak, bij de transparante appearances, blijft de knop rustig en draagt alleen het icoon de toestand. Het label blijft gelijk, de toestand zit in <code>aria-pressed</code>.',
			},
		},
	},
};

/* ============================================================
   Grootten
   ============================================================ */

export const AlleGrootten = {
	render: () => html`
	<nldd-container
		layout="row"
		gap="16"
		vertical-alignment="center"
	>
		<nldd-toggle-button
			size="lg"
			text="Meldingen"
			icon="notifications"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="md"
			text="Meldingen"
			icon="notifications"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="sm"
			text="Meldingen"
			icon="notifications"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="xs"
			text="Meldingen"
			icon="notifications"
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};


/* ============================================================
   Groot (lg)
   ============================================================ */

export const Groot = {
	render: () => html`
	<nldd-container
		layout="row"
		gap="16"
		vertical-alignment="top"
	>
		<nldd-toggle-button
			size="lg"
			variant="text"
			text="Favoriet"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="lg"
			variant="icon"
			icon="heart"
			selected-icon="heart-filled"
			accessible-label="Favoriet"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="lg"
			variant="icon-and-text"
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'In `size="lg"` bepaalt de `variant` de presentatie: `text` is een grote tekstknop, `icon` een vierkante knop met groot icoon (28px), en `icon-and-text` stapelt een icoon (24px) met klein tekstlabel eronder. Dat is de vorm voor een actiebalk.',
			},
	},
},
};


/* ============================================================
   Met icoon
   ============================================================ */

export const MetIcoon = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="16"
	>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Favoriet"
			icon="heart"
			selected-icon="heart-filled"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Bladwijzer"
			icon="bookmark"
			selected-icon="bookmark-filled"
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Meldingen"
			icon="notifications"
			selected
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik het `icon` attribute om een icoon toe te voegen.',
			},
	},
},
};

export const AlleenIcoon = {
	render: () => html`
	<nldd-container
		layout="row"
		gap="8"
	>
		<nldd-toggle-button
			size="md"
			icon="bold"
			accessible-label="Vet"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="md"
			icon="italic"
			accessible-label="Cursief"
			selected
		></nldd-toggle-button>
		<nldd-toggle-button
			size="md"
			icon="underlined"
			accessible-label="Onderstreept"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="md"
			icon="bullet-list"
			accessible-label="Opsomming"
		></nldd-toggle-button>
		<nldd-toggle-button
			size="md"
			icon="numbered-list"
			accessible-label="Genummerde lijst"
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Zonder tekst wordt de knop automatisch vierkant. Het `accessible-label` attribuut is verplicht voor toegankelijkheid.',
			},
	},
},
};


/* ============================================================
   Type: button
   ============================================================ */

export const TypeButton = {
	name: 'Type button',
	render: () => html`
	<nldd-container>
		<nldd-text>
			<p><code>type="button"</code> is de standaard. Gebruikt <code>aria-pressed</code> voor de geselecteerde toestand en neemt niet deel aan formulierverwerking.</p>
		</nldd-text>
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-container
			layout="wrap"
			gap="8"
		>
			<nldd-toggle-button
				type="button"
				icon="bullet-list"
				accessible-label="Opsomming"
			></nldd-toggle-button>
			<nldd-toggle-button
				type="button"
				icon="numbered-list"
				accessible-label="Genummerde lijst"
				selected
			></nldd-toggle-button>
			<nldd-toggle-button
				type="button"
				text="Voorbeeld"
				icon="eye"
			></nldd-toggle-button>
			<nldd-toggle-button
				type="button"
				text="Meldingen"
				icon="notifications"
				selected
			></nldd-toggle-button>
		</nldd-container>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `type="button"` (de default) geeft `aria-pressed` de geselecteerde toestand door aan hulptechnologie.',
			},
	},
},
};


/* ============================================================
   Type: checkbox
   ============================================================ */

export const TypeCheckbox = {
	name: 'Type checkbox',
	render: () => html`
	<nldd-container>
		<nldd-text>
			<p><code>type="checkbox"</code> voor filter-chips en multi-select acties met formulierparticipatie.</p>
		</nldd-text>
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-container
			layout="wrap"
			gap="8"
		>
			<nldd-toggle-button
				type="checkbox"
				name="filter"
				value="mijn-zaken"
				text="Mijn zaken"
				icon="person"
			></nldd-toggle-button>
			<nldd-toggle-button
				type="checkbox"
				name="filter"
				value="inbox"
				text="Inbox"
				icon="inbox"
				selected
			></nldd-toggle-button>
			<nldd-toggle-button
				type="checkbox"
				name="filter"
				value="agenda"
				text="Agenda"
				icon="calendar-event"
				selected
			></nldd-toggle-button>
			<nldd-toggle-button
				type="checkbox"
				name="filter"
				value="documenten"
				text="Documenten"
				icon="file-text"
			></nldd-toggle-button>
		</nldd-container>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `type="checkbox"` kunnen meerdere knoppen tegelijk geselecteerd zijn.',
			},
	},
},
};


/* ============================================================
   Type: radio
   ============================================================ */

export const TypeRadio = {
	name: 'Type radio',
	render: () => html`
	<nldd-container>
		<nldd-text>
			<p><code>type="radio"</code> voor single-select keuzes. Gebruik <code>nldd-toggle-button-group</code> voor beheer via JavaScript.</p>
		</nldd-text>
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-container
			layout="row"
			gap="8"
			role="radiogroup"
			aria-label="Sortering"
		>
			<nldd-toggle-button
				type="radio"
				name="sortering"
				value="oplopend"
				text="Oplopend"
				icon="sort-ascending"
			></nldd-toggle-button>
			<nldd-toggle-button
				type="radio"
				name="sortering"
				value="aflopend"
				text="Aflopend"
				icon="sort-descending"
				selected
			></nldd-toggle-button>
			<nldd-toggle-button
				type="radio"
				name="sortering"
				value="relevant"
				text="Relevant"
				icon="sort"
			></nldd-toggle-button>
		</nldd-container>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `type="radio"` zorgt het native browsergedrag voor wederzijdse uitsluiting binnen dezelfde `name`-groep.',
			},
	},
},
};

export const ReactieMetUitlegOpInteresse = {
	name: 'Reactie met uitleg op interesse',
	render: () => html`
	<nldd-container
		layout="row"
		gap="8"
	>
		<nldd-toggle-button
			size="sm"
			icon="hand-thumbs-up"
			text="2"
			accessible-label="Duim omhoog, 2 reacties"
			selected
		>
			<nldd-popover
				slot="interest"
				width="240px"
			>
				<nldd-container
					padding="12"
					gap="8"
				>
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
		</nldd-toggle-button>
		<nldd-toggle-button
			size="sm"
			icon="hand-thumbs-down"
			text="1"
			accessible-label="Duim omlaag, 1 reactie"
			interestfor="reactie-duim-omlaag"
		></nldd-toggle-button>
		<nldd-popover
			id="reactie-duim-omlaag"
			accessible-label="Reacties"
			width="240px"
		>
			<nldd-container
				padding="12"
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
		</nldd-popover>
	</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een reactie zet je aan en uit, dus het is een toggle-button. Een popover in de <code>interest</code>-slot, of een die je met <code>interestfor</code> aanwijst, laat zien wie er reageerde: hij opent als de aanwijzer op de knop rust, bij focus en bij lang drukken op touch, en wordt voorgelezen als beschrijving. Bepaalt een server of de reactie doorgaat, roep dan <code>preventDefault()</code> aan op <code>change</code> en zet <code>selected</code> zelf als het antwoord binnen is.',
			},
		},
	},
};

export const MetSneltoets = {
	name: 'Met shortcut',
	render: () => html`
	<nldd-container
		layout="row"
		gap="8"
	>
		<nldd-toggle-button
			variant="icon"
			icon="bold"
			text="Vet"
			shortcut="Ctrl+B"
			shortcut-mac="Cmd+B"
		></nldd-toggle-button>
		<nldd-toggle-button
			variant="icon"
			icon="italic"
			text="Cursief"
			shortcut="Ctrl+I"
			shortcut-mac="Cmd+I"
		></nldd-toggle-button>
		<nldd-toggle-button
			text="Voorbeeld"
			shortcut="Ctrl+Shift+P"
			shortcut-mac="Cmd+Shift+P"
		></nldd-toggle-button>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `shortcut` staat de sneltoets in de tooltip, achter de tekst. Bij een knop met zichtbare tekst toont de tooltip alleen de toetsen.',
			},
		},
	},
};
