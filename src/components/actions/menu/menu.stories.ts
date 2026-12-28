import { html, nothing } from 'lit';
import './menu.js';
import '../../actions/button/button.js';
import '../../content/identity/identity.js';
import '../../content/text/text.js';
import '../../layout/container/container.js';
import '../../inputs/toggle-button/toggle-button.js';
import '../../content/avatar/avatar.js';

/**
 * `nldd-menu` is een zwevend menu aan een knop of veld, met `nldd-menu-item` en
 * `nldd-menu-divider` erin. Het is een menu van acties, de lijst onder een
 * combobox of een submenu in een navigatie.
 */
export default {
	title: 'Components/Actions/Menu',
	component: 'nldd-menu',
	tags: ['autodocs'],
	args: {
		variant: 'menu',
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['menu', 'listbox', 'navigation', 'popover'],
			description: 'Wat het menu is. `menu` is een menu met acties. `listbox` is de popup van een combobox, met opties. `navigation` is een submenu in de sitenavigatie: een lijst links, zie de story "Variant navigation". `popover` houdt eigen inhoud in plaats van items, zie de story "Variant popover". Het beeld blijft gelijk; de rollen en een deel van het toetsenbord veranderen.',
			table: { defaultValue: { summary: 'menu' } },
		},
		noBlink: {
			name: 'no-blink',
			description: 'Sluit het menu meteen na een keuze, zonder het knipperen. Voor een keuze die je direct naast het menu ziet, zoals in een token',
		},
		width: {
			description: 'Vaste breedte als CSS-lengte. Zonder is het menu zo breed als zijn inhoud, met een minimum en een maximum',
		},
		placement: {
			description: 'Kant van de knop waar het menu opent, en hoe het daar uitlijnt. Past het daar niet, dan opent het aan de andere kant',
		},
		accessibleLabel: {
			name: 'accessible-label',
			description: 'Naam van het menu voor een schermlezer. Zonder neemt het menu de naam van de knop of het veld waar het aan hangt',
		},
		maxItems: {
			name: 'max-items',
			description: 'Meeste zichtbare items; daarboven scrollt het menu. 0 = geen grens',
		},
		emptyText: {
			name: 'empty-text',
			description: 'Tekst als er geen items zijn. Zonder staat er "Geen opties beschikbaar"',
		},
		emptySupportingText: {
			name: 'empty-supporting-text',
			description: 'Toelichting onder de tekst als er geen items zijn',
		},
		anchor: {
			description: 'Id van het element waar het menu aan hangt, en dat het opent en sluit. Alleen nodig bij een trigger die geen `nldd`-component is, zoals een gewone `<button>`. In een `nldd-button` zet je het menu in de slot `popup`',
		},
	},
};

/**
 * Een menu met de acties op één ding.
 */
export const Standaard = {
	render: ({ variant }: Record<string, any>) => html`
		<nldd-button
			expandable
			text="Acties"
		>
			<nldd-menu
				slot="popup"
				variant=${variant}
			>
				<nldd-menu-item
					text="Bewerken"
					icon="edit"
					shortcut="Ctrl+E"
					shortcut-mac="Cmd+E"
				></nldd-menu-item>
				<nldd-menu-item
					text="Dupliceer"
					icon="duplicate"
					shortcut="Ctrl+D"
					shortcut-mac="Cmd+D"
				></nldd-menu-item>
				<nldd-menu-item
					text="Verplaatsen naar"
					icon="folder"
				>
					<nldd-menu>
						<nldd-menu-item text="Dossier D-318"></nldd-menu-item>
						<nldd-menu-item text="Dossier D-319"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-item
					text="Delen"
					icon="share"
				>
					<nldd-menu>
						<nldd-menu-item
							text="Kopieer link"
							icon="link"
						></nldd-menu-item>
						<nldd-menu-item
							text="Download als pdf"
							icon="download"
						></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					destructive
					text="Verwijderen"
					icon="delete"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Met `variant="navigation"` is het menu een submenu in de sitenavigatie: een
 * lijst links in plaats van een menu met acties. Het ziet er hetzelfde uit, maar
 * een schermlezer leest het als links voor en schakelt niet naar een
 * applicatiemodus. Elk item heeft een `href`. Tab loopt langs de links, de
 * pijltjestoetsen, Home en End werken zoals in een gewoon menu, en het menu sluit
 * met Escape of zodra de focus eruit gaat. Checkbox- en radio-items, sneltoetsen
 * en filteren horen bij acties en dus niet hier.
 */
export const VariantNavigation = {
	name: 'Variant navigation',
	render: () => html`
		<nldd-button
			expandable
			text="Onderwerpen"
		>
			<nldd-menu
				slot="popup"
				variant="navigation"
			>
				<nldd-menu-item
					text="Dakisolatie"
					href="#dakisolatie"
				></nldd-menu-item>
				<nldd-menu-item
					selected
					text="Warmtepomp"
					href="#warmtepomp"
				></nldd-menu-item>
				<nldd-menu-item text="Subsidies">
					<nldd-menu>
						<nldd-menu-item
							text="Aanvragen"
							href="#aanvragen"
						></nldd-menu-item>
						<nldd-menu-item
							text="Voorwaarden"
							href="#voorwaarden"
						></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Alle onderwerpen"
					href="#alle-onderwerpen"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Een submenu met eigen inhoud in plaats van items.
 */
export const VariantPopover = {
	name: 'Variant popover',
	render: () => {
		const close = (event: Event) => (event.currentTarget as Element).closest<HTMLElement & { close(): void }>('nldd-menu')?.close();
		return html`
			<nldd-button
				expandable
				text="Bericht"
			>
				<nldd-menu slot="popup">
					<nldd-menu-item
						text="Emoji toevoegen"
						icon="add-emoji"
					>
						<nldd-menu
							variant="popover"
							accessible-label="Emoji"
						>
							<nldd-container
								layout="grid"
								column-count="6"
								gap="4"
							>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="👍"
									accessible-label="Duim omhoog"
									@change=${close}
								></nldd-toggle-button>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="❤️"
									accessible-label="Hart"
									@change=${close}
								></nldd-toggle-button>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="😄"
									accessible-label="Lachend gezicht"
									@change=${close}
								></nldd-toggle-button>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="🎉"
									accessible-label="Feestknaller"
									@change=${close}
								></nldd-toggle-button>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="😮"
									accessible-label="Verbaasd gezicht"
									@change=${close}
								></nldd-toggle-button>
								<nldd-toggle-button
									appearance="neutral-base"
									size="sm"
									width="full"
									text="👀"
									accessible-label="Ogen"
									@change=${close}
								></nldd-toggle-button>
							</nldd-container>
						</nldd-menu>
					</nldd-menu-item>
					<nldd-menu-item
						text="Beantwoorden"
						icon="reply"
					></nldd-menu-item>
					<nldd-menu-item
						text="Kopieer"
						icon="copy"
					></nldd-menu-item>
				</nldd-menu>
			</nldd-button>
		`;
	},
	parameters: {
		docs: {
			description: {
				story: 'Met `variant="popover"` houdt een submenu eigen inhoud, zoals een rij knoppen, in plaats van items. Voor een schermlezer is het een dialoog, en het item zegt `aria-haspopup="dialog"`. Verder werkt het als elk submenu: naast het menu, en op een telefoon schuift het in met een terugknop. De pijltjes en letters zijn van de inhoud; Escape gaat een niveau terug. Roep `close()` aan als er iets gekozen is: dat sluit het hele menu.',
			},
		},
	},
};

/**
 * `details` toont een secundair label rechts van het item, bijvoorbeeld de
 * huidige waarde of een aantal. Voor sneltoetsen is er het aparte
 * `shortcut`-attribuut (zie de story Sneltoetsen).
 */
export const MetDetails = {
	render: () => html`
		<nldd-button
			expandable
			text="Voorkeuren"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Taal"
					details="Nederlands"
				></nldd-menu-item>
				<nldd-menu-item
					text="Tijdzone"
					details="Amsterdam"
				></nldd-menu-item>
				<nldd-menu-item
					text="Thema"
					details="Systeem"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Met `shortcut` toont een item zijn sneltoets als nette `<kbd>`-toetsen (via
 * nldd-keyboard-shortcut) in plaats van platte `details`-tekst. Dit is puur ter
 * weergave: het component bindt de toets niet. Koppel de afhandeling zelf in je
 * applicatie. Gebruik `shortcut-mac`/`shortcut-windows`/`shortcut-linux` voor
 * platform-specifieke weergave. Op touch-only apparaten verdwijnt de hint, want
 * daar is hij niet aanroepbaar.
 */
export const Sneltoetsen = {
	render: () => html`
		<nldd-button
			expandable
			text="Bewerken"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Maak ongedaan"
					shortcut="Ctrl+Z"
					shortcut-mac="Cmd+Z"
				></nldd-menu-item>
				<nldd-menu-item
					text="Knip"
					shortcut="Ctrl+X"
					shortcut-mac="Cmd+X"
				></nldd-menu-item>
				<nldd-menu-item
					text="Kopieer"
					shortcut="Ctrl+C"
					shortcut-mac="Cmd+C"
				></nldd-menu-item>
				<nldd-menu-item
					text="Plak"
					shortcut="Ctrl+V"
					shortcut-mac="Cmd+V"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

export const MetIconen = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Bewerk"
					icon="pencil"
				></nldd-menu-item>
				<nldd-menu-item
					text="Dupliceer"
					icon="square-plus-on-square"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					destructive
					text="Verwijder"
					icon="trash"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Met een `href` rendert een item als echte link (`<a>`), zodat middenklik,
 * "openen in nieuw tabblad" en "kopieer linkadres" werken. Een geselecteerd
 * link-item krijgt `aria-current="page"`. href wordt genegeerd voor
 * submenu-openers, checkbox/radio-items en uitgeschakelde items.
 */
export const Links = {
	render: () => html`
		<nldd-button
			expandable
			text="Account"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Mijn profiel"
					href="#profiel"
					icon="profile"
				></nldd-menu-item>
				<nldd-menu-item
					text="Instellingen"
					href="#instellingen"
					icon="settings"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Log uit"
					icon="logout"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Het menu groeit standaard mee met de breedste regel (handig voor lange
 * labels), tot een maximum van `min(100vw - inset, 640px)`. Korte menu's houden
 * de minimumbreedte aan; met een expliciete `width` zet je een vaste breedte.
 */
export const BredeInhoud = {
	render: () => html`
		<nldd-button
			expandable
			text="Acties"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item text="Document downloaden als ondertekende PDF"></nldd-menu-item>
				<nldd-menu-item text="Deel met alle medewerkers van de afdeling"></nldd-menu-item>
				<nldd-menu-item text="Archiveer en verwijder uit het overzicht"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

/**
 * Met een expliciete `width` zet je het menu op een vaste breedte; leeg laten
 * laat het meegroeien met de inhoud (tussen een minimum en
 * `min(100vw - inset, 640px)`). Speel met de control.
 */
export const Breedte = {
	render: (args: Record<string, any>) => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu
				slot="popup"
				width=${args.width || nothing}
			>
				<nldd-menu-item
					text="Nederland"
					value="nl"
				></nldd-menu-item>
				<nldd-menu-item
					text="België"
					value="be"
				></nldd-menu-item>
				<nldd-menu-item
					text="Duitsland"
					value="de"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	args: { width: '360px' },
	argTypes: {
		width: {
			control: 'text',
			description: 'Expliciete breedte (any CSS length, bv. "320px"). Leeg = mee met de inhoud.',
		},
	},
};

export const MetScheidingslijn = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Hernoemen"
					icon="write"
				></nldd-menu-item>
				<nldd-menu-item
					text="Dupliceer"
					icon="duplicate"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Verwijderen"
					icon="delete"
					destructive
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

export const Checkbox = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					type="checkbox"
					text="Optie 1"
					selected
				></nldd-menu-item>
				<nldd-menu-item
					type="checkbox"
					text="Optie 2"
				></nldd-menu-item>
				<nldd-menu-item
					type="checkbox"
					text="Optie 3"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

export const Radio = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					type="radio"
					text="Optie A"
					selected
				></nldd-menu-item>
				<nldd-menu-item
					type="radio"
					text="Optie B"
				></nldd-menu-item>
				<nldd-menu-item
					type="radio"
					text="Optie C"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

export const IconenEnVinkjes = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					type="checkbox"
					text="Vet"
					selected
				></nldd-menu-item>
				<nldd-menu-item
					type="checkbox"
					text="Cursief"
				></nldd-menu-item>
				<nldd-menu-item
					type="radio"
					text="Linksuitlijning"
					selected
				></nldd-menu-item>
				<nldd-menu-item
					type="radio"
					text="Centreren"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Bewerk citaat"
					icon="text-quote"
				></nldd-menu-item>
				<nldd-menu-item
					text="Voorbeeldweergave"
					icon="eye"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					type="checkbox"
					text="Vet (met icoon)"
					icon="bold"
					selected
				></nldd-menu-item>
				<nldd-menu-item
					type="checkbox"
					text="Cursief (met icoon)"
					icon="italic"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Eén checkbox- of radio-item geeft het hele menu de vinkjeskolom, zoals in een native menu: de tekst van elk item zonder icoon begint op dezelfde lijn. Een icoon krijgt geen eigen kolom maar staat waar de tekst van een item zonder icoon begint.',
			},
		},
	},
};

export const ItemDisabled = {
	name: 'Item disabled',
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item text="Bewerk"></nldd-menu-item>
				<nldd-menu-item
					text="Uitgeschakeld"
					disabled
				></nldd-menu-item>
				<nldd-menu-item text="Kopieer"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
};

export const Destructief = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item
					text="Bewerk"
					icon="pencil"
				></nldd-menu-item>
				<nldd-menu-item
					text="Dupliceer"
					icon="square-plus-on-square"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					destructive
					text="Verwijder"
					icon="trash"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Markeer onomkeerbare acties als `destructive` voor een rode tekstkleur en een rode highlight-achtergrond, zodat de actie visueel afwijkt van veilige items in hetzelfde menu. Zet zo\'n actie onderaan, met een divider ervoor.',
			},
		},
	},
};

export const MetGroepen = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-group text="Bestand">
					<nldd-menu-item text="Nieuw"></nldd-menu-item>
					<nldd-menu-item text="Open…"></nldd-menu-item>
					<nldd-menu-item text="Bewaar"></nldd-menu-item>
				</nldd-menu-group>
				<nldd-menu-group text="Bewerken">
					<nldd-menu-item text="Knip"></nldd-menu-item>
					<nldd-menu-item text="Kopieer"></nldd-menu-item>
					<nldd-menu-item text="Plak"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Wrap items in `<nldd-menu-group text="…">` voor een gelabelde sectie. De groep krijgt automatisch een divider boven (behalve als het de eerste child van de menu is) en levert proper ARIA `role="group"` met `aria-labelledby` voor screen readers.',
			},
		},
	},
};

export const MetSubmenuOpMeerdereNiveaus = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item text="Bestand">
					<nldd-menu>
						<nldd-menu-item text="Nieuw"></nldd-menu-item>
						<nldd-menu-item text="Open recent">
							<nldd-menu>
								<nldd-menu-item text="Aanvraag A-1042.pdf"></nldd-menu-item>
								<nldd-menu-item text="Notulen.docx"></nldd-menu-item>
								<nldd-menu-item text="Plan.pdf"></nldd-menu-item>
							</nldd-menu>
						</nldd-menu-item>
						<nldd-menu-item text="Sluit"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-item text="Bewerken"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Submenus mogen recursief geneste submenus bevatten, zonder diepte-limiet. Elk niveau opent z\'n eigen popover (cascade) of stapelt op dezelfde positie (drill-in mobiel). Toetsenbord: ArrowRight opent submenu en focust eerste item, ArrowLeft of Esc gaat één niveau terug.',
			},
		},
	},
};

export const MetSubmenu = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item text="Nieuw"></nldd-menu-item>
				<nldd-menu-item text="Open recent">
					<nldd-menu>
						<nldd-menu-item text="Aanvraag A-1042.pdf"></nldd-menu-item>
						<nldd-menu-item text="Notulen.docx"></nldd-menu-item>
						<nldd-menu-item text="Plan.pdf"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-item text="Exporteer">
					<nldd-menu>
						<nldd-menu-item text="Als PDF"></nldd-menu-item>
						<nldd-menu-item text="Als CSV"></nldd-menu-item>
						<nldd-menu-item text="Als Excel"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item text="Sluit"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Wrap een `<nldd-menu>` in een `<nldd-menu-item>` om er een submenu van te maken. Het item krijgt automatisch een chevron-rechts indicator en `aria-haspopup="menu"`. Klik op het item opent het submenu naast de parent (cascade). Een item is óf een actie óf een submenu-opener, niet allebei. Selectie van een item ergens in de keten sluit alle popovers tegelijk.',
			},
		},
	},
};

export const DebugVeiligeDriehoek = {
	name: 'Debug: veilige driehoek',
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<!-- nldd-lint-disable-next-line unknown-attribute -- Debug story of the internal, development-only debug-safe-triangle; not public API on purpose. -->
			<nldd-menu
				slot="popup"
				debug-safe-triangle
			>
				<nldd-menu-item text="Nieuw"></nldd-menu-item>
				<nldd-menu-item text="Open recent">
					<!-- nldd-lint-disable-next-line unknown-attribute -- Debug story of the internal, development-only debug-safe-triangle; not public API on purpose. -->
					<nldd-menu debug-safe-triangle>
						<nldd-menu-item text="Aanvraag A-1042.pdf"></nldd-menu-item>
						<nldd-menu-item text="Notulen.docx"></nldd-menu-item>
						<nldd-menu-item text="Plan.pdf"></nldd-menu-item>
					</nldd-menu>
				</nldd-menu-item>
				<nldd-menu-item text="Sluit"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Schakel het `debug-safe-triangle` attribuut aan om de safe triangle als translucent roze overlay te visualiseren. Handig voor debugging en het tunen van padding-waardes, niet voor productie.',
			},
		},
	},
};

export const PlatEnGroepenGemengd = {
	render: () => html`
		<nldd-button
			expandable
			text="Open menu"
		>
			<nldd-menu slot="popup">
				<nldd-menu-item text="Recent geopend"></nldd-menu-item>
				<nldd-menu-group text="Mappen">
					<nldd-menu-item
						text="Dossier D-318"
						icon="folder"
					></nldd-menu-item>
					<nldd-menu-item
						text="Dossier D-319"
						icon="folder"
					></nldd-menu-item>
				</nldd-menu-group>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item text="Sluit"></nldd-menu-item>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Flat items en groups kunnen door elkaar gebruikt worden. Een expliciete `<nldd-menu-divider>` direct vóór een groep wordt automatisch verborgen, want de groep heeft al z\'n eigen divider boven.',
			},
		},
	},
};

/**
 * De `header`- en `footer`-slots plaatsen vrije content buiten `role="menu"`:
 * hier een account-header (een `nldd-identity` in een `nldd-container` voor de
 * padding) en een kort `nldd-text`-tekstje onderin. Een link in de footer
 * is bereikbaar met Tab (niet met de pijltjes, die alleen de menu-items
 * aflopen). "Log uit" is gewoon een menu-item. Header en footer verschijnen
 * alleen op de root-menu, nooit in een submenu.
 */
export const MetHeaderEnFooter = {
	name: 'Met header en footer (account)',
	render: () => html`
		<nldd-button
			expandable
			text="Account"
		>
			<nldd-menu slot="popup">
				<nldd-container
					slot="header"
					padding="16"
				>
					<nldd-identity
						text="Anouk de Vries"
						supporting-text="anouk@example.nl"
					>
						<nldd-avatar
							slot="avatars"
							name="Anouk de Vries"
							decorative
						></nldd-avatar>
					</nldd-identity>
				</nldd-container>

				<nldd-menu-item
					text="Profiel"
					icon="profile"
				></nldd-menu-item>
				<nldd-menu-item
					text="Instellingen"
					icon="gear"
				></nldd-menu-item>
				<nldd-menu-item
					text="Facturen"
					icon="file-text"
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Log uit"
					icon="logout"
				></nldd-menu-item>

				<nldd-container
					slot="footer"
					padding="16"
				>
					<nldd-text
						size="sm"
						line-height="tight"
					><p>Je bent ingelogd als beheerder. <a href="#">Wissel van account</a>.</p></nldd-text>
				</nldd-container>
			</nldd-menu>
		</nldd-button>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Vrije content in `header` / `footer` (buiten `role="menu"`): een `nldd-container` levert de padding, een link is bereikbaar met Tab, en de pijltjes navigeren alleen de menu-items. "Log uit" is een gewoon menu-item; header en footer tonen alleen op de root.',
			},
		},
	},
};

/**
 * Alle stories hierboven nesten het menu in de knop (`slot="popup"`): de knop
 * ankert en togglet het menu dan zelf, zonder `id`-boilerplate. Dat is de route
 * die je wilt bij `nldd-button`, `nldd-icon-button` en `nldd-split-button`.
 *
 * Is je anker géén van die drie (een eigen control, of een DS-component zonder
 * `popup`-slot zoals `nldd-list-item-segment`), dan is er nog `anchor`: zet het
 * op de id van het ankerelement. Het menu positioneert zichzelf ertegen en
 * luistert op document-clicks om zichzelf te openen en te sluiten.
 *
 * Wat je er dan zelf bij moet leveren: het anker moet een echt bedienbaar
 * element zijn (focusbaar, met een toegankelijke naam), en je zet zelf
 * `aria-expanded` bij. Die sync loopt alleen op ankers met een
 * `expanded`-property: wel op `nldd-button`, niet op een eigen control.
 * Hieronder gebeurt dat via het `toggle`-event van de popover.
 */
export const AnkerenViaId = {
	name: 'Ankeren via id',
	render: () => html`
		<button id="eigen-anker" type="button" aria-haspopup="menu" aria-expanded="false">Eigen control</button>
		<nldd-menu
			anchor="eigen-anker"
			@toggle=${(e: ToggleEvent) => {
				const anchor = (e.currentTarget as HTMLElement).getRootNode() as Document | ShadowRoot;
				anchor.getElementById?.('eigen-anker')?.setAttribute('aria-expanded', String(e.newState === 'open'));
			}}
		>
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
				destructive
				text="Verwijderen"
				icon="trash"
			></nldd-menu-item>
		</nldd-menu>
	`,
	parameters: {
		docs: {
			description: {
				story: 'De `anchor`-route voor ankers zonder `popup`-slot. Bij een `nldd-button` nest je het menu in de knop; dit is de uitweg voor alles daarbuiten.',
			},
		},
	},
};
