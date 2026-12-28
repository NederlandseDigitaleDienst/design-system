import { html, nothing } from 'lit';
import './tab-bar.js';
import './../../content/icon/icon.js';
import '../../status-and-feedback/badge/badge.js';
import '../../layout/container/container.js';

/**
 * `nldd-tab-bar` is een horizontale balk met tabs, waarvan er steeds één actief is.
 * Tabs die niet passen, gaan achter de knop "Meer tabs" in een menu.
 */
export default {
	title: 'Components/Navigation/Tab Bar',
	component: 'nldd-tab-bar',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/navigation/tab-bar/tab-bar.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['(auto)', 'icon-and-text', 'text', 'icon'],
			mapping: { '(auto)': '' },
			description: 'Standaard variant voor alle items. Kan per item worden overschreven met een eigen variant attribuut. Bij "(auto)" bepaalt elk item dat zelf op basis van text/icon. Bepaalt de layout bij elke grootte.',
			table: { defaultValue: { summary: '(auto)' } },
		},
		size: {
			control: 'select',
			options: ['md', 'lg'],
			description: 'Grootte. "lg" vergroot het touch target en behoudt de variant-layout: icon-and-text stapelt het icoon boven de tekst (mobiele bottom-bar stijl), text toont grote tekst, icon toont een groter icon-only control.',
			table: { defaultValue: { summary: 'md' } },
		},
		centered: {
			control: 'boolean',
			description: 'Centreert de tabs in de container (host vult de rij, tabs groeperen in het midden)',
			table: { defaultValue: { summary: false } },
		},
		navigation: {
			control: 'boolean',
			description: 'Een nav met links naar andere pagina\'s in plaats van een tablist; de huidige tab volgt de route en krijgt aria-current="page"',
			table: { defaultValue: { summary: false } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label voor screen readers',
			table: { defaultValue: { summary: 'Tabs' } },
		},
		disabled: {
			control: 'boolean',
			description: 'Schakelt de hele balk uit: dimt hem, blokkeert muisinteractie en haalt de tabs uit de tab-volgorde',
			table: { defaultValue: { summary: false } },
		},
	},
	args: {
		variant: '',
		size: 'md',
		centered: false,
		navigation: false,
		accessibleLabel: '',
		disabled: false,
	},
};

// Every item always has both icon and text for accessible, complete markup.
// variant on the item forces a specific visual presentation.
const tabBarItems = html`
	<nldd-tab-bar-item
		current
		text="Home"
		icon="home"
	></nldd-tab-bar-item>
	<nldd-tab-bar-item
		text="Account"
		icon="account"
	></nldd-tab-bar-item>
	<nldd-tab-bar-item
		text="Zoeken"
		icon="search"
	></nldd-tab-bar-item>
`;

const Template = ({ variant, size, centered, navigation, accessibleLabel, disabled }: Record<string, any>) => html`
	<nldd-tab-bar
		variant=${variant || nothing}
		size=${size || nothing}
		?centered=${centered}
		?navigation=${navigation}
		accessible-label=${accessibleLabel || nothing}
		?disabled=${disabled}
	>
		${tabBarItems}
	</nldd-tab-bar>
`;

export const Standaard = {
	render: Template,
};

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: () => html`
	<nldd-tab-bar
		disabled
		accessible-label="Uitgeschakeld"
	>
		${tabBarItems}
	</nldd-tab-bar>
`,
	parameters: { controls: { disable: true } },
};

export const MetTekstVariant = {
	render: () => html`
	<nldd-tab-bar accessible-label="Secties" variant="text">
		${tabBarItems}
	</nldd-tab-bar>
`,
	parameters: { controls: { disable: true } },
};

export const MetIconenVariant = {
	render: () => html`
	<nldd-tab-bar accessible-label="Secties" variant="icon">
		${tabBarItems}
	</nldd-tab-bar>
`,
	parameters: { controls: { disable: true } },
};


export const Groot = {
	name: 'Groot (lg)',
	render: () => html`
	<nldd-container
		gap="24"
		horizontal-alignment="left"
	>
		<nldd-tab-bar
			size="lg"
			variant="icon-and-text"
			accessible-label="Icon en tekst"
		>
			${tabBarItems}
		</nldd-tab-bar>
		<nldd-tab-bar
			size="lg"
			variant="text"
			accessible-label="Tekst"
		>
			${tabBarItems}
		</nldd-tab-bar>
		<nldd-tab-bar
			size="lg"
			variant="icon"
			accessible-label="Icoon"
		>
			${tabBarItems}
		</nldd-tab-bar>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

const tabBarItemsMetBadge = html`
	<nldd-tab-bar-item
		current
		text="Start"
		icon="home"
	>
		<nldd-badge
			slot="badge"
			size="sm"
			number="10"
			accessible-label="10 taken"
		></nldd-badge>
	</nldd-tab-bar-item>
	<nldd-tab-bar-item
		text="Aanvragen"
		icon="tray"
	>
		<nldd-badge
			slot="badge"
			size="sm"
			number="3"
			accessible-label="3 nieuw"
		></nldd-badge>
	</nldd-tab-bar-item>
	<nldd-tab-bar-item
		text="Dossiers"
		icon="folder"
	>
		<nldd-badge
			slot="badge"
			size="sm"
			accessible-label="gewijzigd"
		></nldd-badge>
	</nldd-tab-bar-item>
`;

/**
 * Zet een `nldd-badge` in het slot `badge` voor een aantal, of voor een stip als
 * er iets nieuws is. Hij hoort bij de naam van de tab: een schermlezer zegt
 * "Start 10 taken".
 */
export const MetBadge = {
	name: 'Met badge',
	render: () => html`
	<nldd-container
		gap="24"
		horizontal-alignment="left"
	>
		<nldd-tab-bar
			variant="text"
			accessible-label="Tekst"
		>
			${tabBarItemsMetBadge}
		</nldd-tab-bar>
		<nldd-tab-bar
			variant="icon"
			accessible-label="Icoon"
		>
			${tabBarItemsMetBadge}
		</nldd-tab-bar>
		<nldd-tab-bar
			size="lg"
			variant="icon-and-text"
			accessible-label="Icoon en tekst"
		>
			${tabBarItemsMetBadge}
		</nldd-tab-bar>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

export const Gecentreerd = {
	render: () => html`
	<div style="container-type: inline-size; container-name: layout-container;">
		<nldd-tab-bar accessible-label="Secties" centered>
			${tabBarItems}
		</nldd-tab-bar>
	</div>
`,
	parameters: { controls: { disable: true } },
};

export const Gemengd = {
	render: () => html`
	<nldd-tab-bar accessible-label="Secties">
		<nldd-tab-bar-item
			current
			variant="text"
			text="Home"
			icon="home"
		></nldd-tab-bar-item>
		<nldd-tab-bar-item
			variant="text"
			text="Account"
			icon="account"
		></nldd-tab-bar-item>
		<nldd-tab-bar-item
			variant="icon"
			text="Zoeken"
			icon="search"
		></nldd-tab-bar-item>
	</nldd-tab-bar>
`,
	parameters: { controls: { disable: true } },
};

/**
 * Passen de tabs niet, dan gaan de tabs die niet passen achter de knop "Meer
 * tabs", in een menu. De huidige tab blijft altijd in de balk. Sleep de hoek
 * rechtsonder om de breedte aan te passen.
 */
export const Overloop = {
	render: () => html`
		<div style="resize: horizontal; overflow: hidden; width: 360px; min-width: 160px; max-width: 100%; padding: 8px;">
			<nldd-tab-bar
				variant="text"
				accessible-label="Aanvragen"
			>
				<nldd-tab-bar-item text="Alle aanvragen">
					<nldd-badge
						slot="badge"
						size="sm"
						color="neutral"
						number="144"
						max="999"
					></nldd-badge>
				</nldd-tab-bar-item>
				<nldd-tab-bar-item
					current
					text="In behandeling"
				>
					<nldd-badge
						slot="badge"
						size="sm"
						color="neutral"
						number="72"
						accessible-label="72 aanvragen"
					></nldd-badge>
				</nldd-tab-bar-item>
				<nldd-tab-bar-item text="Afgerond">
					<nldd-badge
						slot="badge"
						size="sm"
						color="neutral"
						number="72"
						accessible-label="72 aanvragen"
					></nldd-badge>
				</nldd-tab-bar-item>
			</nldd-tab-bar>
		</div>
		<div style="resize: horizontal; overflow: hidden; width: 280px; min-width: 160px; max-width: 100%; padding: 8px;">
			<nldd-tab-bar
				variant="icon-and-text"
				accessible-label="Aanvragen"
			>
				<nldd-tab-bar-item
					text="Alle"
					icon="tray"
				></nldd-tab-bar-item>
				<nldd-tab-bar-item
					current
					text="In behandeling"
					icon="clock"
				></nldd-tab-bar-item>
				<nldd-tab-bar-item
					text="Afgerond"
					icon="check-mark-circle"
				></nldd-tab-bar-item>
				<nldd-tab-bar-item
					text="Dossiers"
					icon="folder"
				></nldd-tab-bar-item>
			</nldd-tab-bar>
		</div>
	`,
	parameters: { controls: { disable: true } },
};

export const Navigatie = {
	render: () => html`
	<nldd-tab-bar
		navigation
		accessible-label="Hoofdnavigatie"
	>
		<nldd-tab-bar-item
			current
			text="Home"
			icon="home"
			href="/home"
		></nldd-tab-bar-item>
		<nldd-tab-bar-item
			text="Account"
			icon="account"
			href="/account"
		></nldd-tab-bar-item>
		<nldd-tab-bar-item
			text="Zoeken"
			icon="search"
			href="/zoeken"
		></nldd-tab-bar-item>
	</nldd-tab-bar>
`,
	parameters: { controls: { disable: true } },
};
