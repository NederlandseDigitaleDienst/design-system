import { action } from 'storybook/actions';
import { html, nothing } from 'lit';
import './token.js';
import '../../actions/menu/menu.js';
import '../../layout/container/container.js';
import '../text/text.js';
import '../../layout/spacer/spacer.js';

/**
 * `nldd-token` is data waar de gebruiker mee werkt, zoals een persoon in een
 * adresveld of een actieve filterwaarde. Je kunt hem verwijderen of er een menu
 * mee openen. Lees je het alleen, dan is het een `nldd-tag` voor een toegekend
 * kenmerk of een `nldd-badge` voor een toestand.
 *
 * ## Gebruik
 * ```html
 * <nldd-token text="Label"></nldd-token>
 * <nldd-token
 * 	control="dismiss"
 * 	text="Verwijderbaar"
 * ></nldd-token>
 * <nldd-token
 * 	control="menu"
 * 	text="Kies optie"
 * ></nldd-token>
 * ```
 */
export default {
	title: 'Components/Content/Token',
	component: 'nldd-token',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/token/token.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		text: 'Dossier D-318',
		dismissText: '',
		control: 'none',
		menuText: '',
		disabled: false,
	},
	argTypes: {
		text: {
			control: 'text',
			description: 'Tekst van het token',
		},
		dismissText: {
			name: 'dismiss-text',
			control: 'text',
			description: 'Toegankelijke naam van de verwijderknop (control="dismiss")',
			table: { defaultValue: { summary: 'Verwijder "{text}"' } },
		},
		control: {
			control: 'select',
			options: ['none', 'dismiss', 'menu'],
			description: 'Welke knop het token heeft: geen, verwijderen of een menu',
			table: { defaultValue: { summary: 'none' } },
		},
		menuText: {
			name: 'menu-text',
			control: 'text',
			description: 'Toegankelijke naam van de menuknop (control="menu")',
			table: { defaultValue: { summary: 'Toon opties voor "{text}"' } },
		},
		roving: {
			description: 'De token staat in een component dat de focus zelf regelt, zoals `nldd-token-field`. De token is dan de enige tabstop en de knop erin niet',
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-token
		text=${args.text}
		dismiss-text=${args.dismissText || nothing}
		control=${args.control}
		menu-text=${args.menuText || nothing}
		?disabled=${args.disabled}
		@dismiss=${action('dismiss')}
	></nldd-token>
`;

export const Standaard = {
	render: Template,
};


/* ============================================================
   Controls
   ============================================================ */

export const AlleControls = {
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="8"
	>
		<nldd-token text="Geen control"></nldd-token>
		<nldd-token
			control="dismiss"
			text="Met dismiss"
		></nldd-token>
		<nldd-token
			control="menu"
			text="Met menu"
		>
			<nldd-menu slot="menu">
				<nldd-menu-item
					text="Bewerken"
					@select=${action('select')}
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Verwijder"
					destructive
					@select=${action('select')}
				></nldd-menu-item>
			</nldd-menu>
		</nldd-token>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Overzicht van alle drie de control-varianten.',
			},
	},
},
};

export const MetMenu = {
	render: () => html`
		<nldd-token
			control="menu"
			text="jan.devries@example.nl"
		>
			<nldd-menu slot="menu">
				<nldd-menu-item
					text="Stuur een e-mail"
					@select=${action('select: e-mail')}
				></nldd-menu-item>
				<nldd-menu-item
					text="Toon contactgegevens"
					@select=${action('select: contactgegevens')}
				></nldd-menu-item>
				<nldd-menu-item
					text="Kopieer e-mailadres"
					@select=${action('select: kopieer')}
				></nldd-menu-item>
				<nldd-menu-divider></nldd-menu-divider>
				<nldd-menu-item
					text="Verwijder"
					destructive
					@select=${action('select: verwijder')}
				></nldd-menu-item>
			</nldd-menu>
		</nldd-token>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een token met een contextueel menu, bijvoorbeeld een e-mailadres met acties: een e-mail sturen, contactgegevens tonen, het adres kopiëren of de token verwijderen. Klik op de chevron; het menu opent als popover en de menu-items handelen zelf hun `select` af.',
			},
		},
	},
};


/* ============================================================
   Toestanden
   ============================================================ */

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: () => html`
	<nldd-container
		layout="wrap"
		gap="8"
	>
		<nldd-token
			disabled
			text="Geen control"
		></nldd-token>
		<nldd-token
			control="dismiss"
			disabled
			text="Met dismiss"
		></nldd-token>
		<nldd-token
			control="menu"
			disabled
			text="Met menu"
		></nldd-token>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};


/* ============================================================
   Gebruik
   ============================================================ */

export const FilterVoorbeeld = {
	render: () => {
	const handleDismiss = (e: Record<string, any>) => {
		(e.target).closest('nldd-token')?.remove();
	};

	return html`
		<nldd-container>
			<nldd-text text="Actieve tokens. Klik op × om een waarde te verwijderen:"></nldd-text>
			<nldd-spacer size="16"></nldd-spacer>
			<nldd-container
				layout="wrap"
				gap="8"
			>
				<nldd-token
					control="dismiss"
					text="Status: In behandeling"
					@dismiss=${handleDismiss}
				></nldd-token>
				<nldd-token
					control="dismiss"
					text="Maatregel: Dakisolatie"
					@dismiss=${handleDismiss}
				></nldd-token>
				<nldd-token
					control="dismiss"
					text="Team: Uitvoering"
					@dismiss=${handleDismiss}
				></nldd-token>
				<nldd-token
					control="dismiss"
					text="Behandelaar: Jan de Vries"
					@dismiss=${handleDismiss}
				></nldd-token>
			</nldd-container>
		</nldd-container>
	`;
},
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Voorbeeld van verwijderbare tokens die een stuk data representeren.',
			},
	},
},
};
