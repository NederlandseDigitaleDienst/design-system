import { html } from 'lit';
import './navigation-split-view.js';
import '../../shell/shell.js';
import '../../page/page.js';
import '../../page-sections/simple-section/simple-section.js';
import '../../../content/rich-text/rich-text.js';
import '../../../actions/button/button.js';
import '../../../navigation/top-title-bar/top-title-bar.js';

/**
 * `nldd-navigation-split-view` is voor een vierkoloms navigatiepatroon met
 * een zijbalk, secundaire zijbalk, inhoudsgebied en inspecteur. Gebruik hem
 * voor een app waarin je vanuit navigatie en een lijst een item opent en de
 * details ervan ernaast bekijkt.
 *
 * ## Gebruik
 * ```html
 * <nldd-navigation-split-view>
 *   <nldd-page slot="primary-sidebar">...</nldd-page>
 *   <nldd-page slot="secondary-sidebar">...</nldd-page>
 *   <nldd-page slot="main">...</nldd-page>
 *   <nldd-page slot="inspector">...</nldd-page>
 * </nldd-navigation-split-view>
 * ```
 */
export default {
	title: 'Components/Layout/Split Views/Navigation Split View',
	component: 'nldd-navigation-split-view',
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
		componentSource: {
			file: 'src/components/layout/split-views/navigation-split-view/navigation-split-view.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		inspectorAsSheet: false,
		primarySidebarAsSheet: false,
	},
	argTypes: {
		inspectorAsSheet: {
			name: 'inspector-as-sheet',
			control: 'boolean',
			description: 'Toon de inspecteur altijd als sheet, ongeacht beschikbare ruimte',
			table: { defaultValue: { summary: 'false' } },
		},
		primarySidebarAsSheet: {
			name: 'primary-sidebar-as-sheet',
			control: 'boolean',
			description: 'Toon de zijbalk altijd als sheet, inhoudsgebied blijft altijd zichtbaar',
			table: { defaultValue: { summary: 'false' } },
		},
		inspectorAutoHidden: {
			name: 'inspector-auto-hidden',
			description: 'De inspector is verborgen om ruimte te maken voor de andere panes. Alleen om te lezen: de split view zet dit zelf',
		},
		inspectorAccessibleLabel: {
			name: 'inspector-accessible-label',
			description: 'Naam voor een schermlezer van de inspector als die een sheet is',
		},
		primarySidebarAccessibleLabel: {
			name: 'primary-sidebar-accessible-label',
			description: 'Naam voor een schermlezer van de eerste sidebar als die een sheet is',
		},
		empty: {
			description: 'Voor het element in `main` of `secondary-sidebar`: er is nog niets gekozen, zoals bij "Kies een dossier". Passen de panes niet naast elkaar, dan toont de split view de pane ervoor',
		},
	},
};

export const Standaard = ({ inspectorAsSheet, primarySidebarAsSheet }: Record<string, any>) => {
	customElements.whenDefined('nldd-navigation-split-view').then(() => {
		const splitView = document.getElementById('split-view-demo') as (HTMLElement & { showInspectorSheet: () => void; showPrimarySidebarSheet: () => void }) | null;
		const inspectorButton = document.getElementById('inspector-toggle');
		const navButton = document.getElementById('sidebar-toggle');
		if (!splitView) return;

		const updateInspectorButton = () => {
			if (inspectorButton) {
				inspectorButton.hidden = !splitView.hasAttribute('inspector-auto-hidden') && !splitView.hasAttribute('inspector-as-sheet');
			}
		};

		const updateNavButton = () => {
			if (navButton) {
				navButton.hidden = !splitView.hasAttribute('primary-sidebar-as-sheet');
			}
		};

		updateInspectorButton();
		updateNavButton();

		new MutationObserver(() => { updateInspectorButton(); updateNavButton(); }).observe(splitView, {
			attributes: true,
			attributeFilter: ['inspector-auto-hidden', 'inspector-as-sheet', 'primary-sidebar-as-sheet'],
		});

		inspectorButton?.addEventListener('click', () => splitView.showInspectorSheet());
		navButton?.addEventListener('click', () => splitView.showPrimarySidebarSheet());
	});

	return html`
		<nldd-navigation-split-view
			id="split-view-demo"
			style="height: 600px;"
			?inspector-as-sheet=${inspectorAsSheet}
			?primary-sidebar-as-sheet=${primarySidebarAsSheet}
		>
			<nldd-page
				slot="primary-sidebar"
				sticky-header
				accessible-label="Navigatie"
			>
				<nldd-top-title-bar
					heading-level="2"
					slot="header"
					text="Zijbalk"
					dismiss-text="Sluit"
				></nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-rich-text>
						<h2>Navigatie</h2>
						<p>Wetten, regelingen en andere bronnen.</p>
						<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
						<p>Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
						<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
						<p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
						<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
						<p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>
						<p>Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.</p>
						<p>Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.</p>
						<p>At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum.</p>
						<p>Et harum quidem rerum facilis est et expedita distinctio.</p>
						<p>Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.</p>
					</nldd-rich-text>
				</nldd-simple-section>
			</nldd-page>

			<nldd-page
				slot="secondary-sidebar"
				sticky-header
				accessible-label="Tweede navigatie"
			>
				<nldd-top-title-bar
					heading-level="2"
					slot="header"
					text="Secundaire zijbalk"
					back-text="Zijbalk"
					dismiss-text="Sluit"
				></nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-rich-text>
						<h2>Subnavigatie</h2>
						<p>Artikelen, hoofdstukken of andere subitems.</p>
						<p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem.</p>
						<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
						<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
						<p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
						<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
						<p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>
						<p>Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.</p>
						<p>Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.</p>
						<p>At vero eos et accusamus et iusto odio dignissimos ducimus.</p>
					</nldd-rich-text>
				</nldd-simple-section>
			</nldd-page>

			<nldd-page
				slot="main"
				sticky-header
				landmarks="page"
			>
				<nldd-top-title-bar
					slot="header"
					text="Inhoud"
					back-text="Secundaire zijbalk"
				>
					<nldd-button
						id="sidebar-toggle"
						slot="toolbar"
						appearance="accent-transparent"
						text="Navigatie"
					></nldd-button>
					<nldd-button
						id="inspector-toggle"
						slot="toolbar"
						appearance="accent-transparent"
						text="Inspecteur"
					></nldd-button>
				</nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-rich-text>
						<h2>Primaire inhoud</h2>
						<p>Artikelen, artikellijsten en primaire weergave.</p>
						<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.</p>
						<p>Verklein het venster om de terugknopgedrag te zien.</p>
					</nldd-rich-text>
				</nldd-simple-section>
			</nldd-page>

			<nldd-page
				slot="inspector"
				sticky-header
				accessible-label="Details"
			>
				<nldd-top-title-bar
					heading-level="2"
					slot="header"
					text="Inspecteur"
					dismiss-text="Sluit"
				></nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-rich-text>
						<h2>Details</h2>
						<p>Eigenschappen en aanvullende informatie over de selectie.</p>
						<p>Excepteur sint occaecat cupidatat non proident.</p>
						<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
						<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
						<p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
						<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
						<p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>
						<p>Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.</p>
						<p>Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.</p>
						<p>At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum.</p>
						<p>Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio.</p>
						<p>Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates.</p>
					</nldd-rich-text>
				</nldd-simple-section>
			</nldd-page>
		</nldd-navigation-split-view>
	`;
};

/**
 * Split views can be nested. Here a bar split view is placed inside
 * the main pane of a navigation split view, creating an editor-like layout
 * with a sidebar, an editor area, and an output pane below it.
 */
export const GenestdeSplitView = {
	render: () => html`
	<nldd-navigation-split-view style="height: 600px;">
		<nldd-page
			slot="primary-sidebar"
			sticky-header
			accessible-label="Navigatie"
		>
			<nldd-top-title-bar
				heading-level="2"
				slot="header"
				text="Zijbalk"
				dismiss-text="Sluit"
			></nldd-top-title-bar>
			<nldd-simple-section>
				<nldd-rich-text>
					<h2>Navigatie</h2>
					<p>Wetten, regelingen en andere bronnen.</p>
				</nldd-rich-text>
			</nldd-simple-section>
		</nldd-page>

		<nldd-bar-split-view slot="main">
			<nldd-page
				slot="main"
				sticky-header
				landmarks="page"
			>
				<nldd-top-title-bar
					slot="header"
					text="Inhoud"
					back-text="Zijbalk"
				></nldd-top-title-bar>
				<nldd-simple-section>
					<nldd-rich-text>
						<h2>Primaire inhoud</h2>
						<p>Het hoofdgebied voor bewerkbare of weer te geven inhoud.</p>
						<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
					</nldd-rich-text>
				</nldd-simple-section>
			</nldd-page>
			<nldd-container slot="secondary-bar" padding="16">
				<nldd-button
					appearance="primary"
					width="full"
					text="Secondaire balk"
				></nldd-button>
			</nldd-container>
		</nldd-bar-split-view>
	</nldd-navigation-split-view>
`,
	parameters: { controls: { disable: true } },
};

/**
 * Ga je in een paneel een pagina dieper, dan leidt de terugknop naar de vorige
 * pagina in datzelfde paneel. Zet dan `back-in-pane` op de titelbalk: de knop
 * blijft staan, ook als het paneel ervoor in beeld is.
 */
export const TerugInHetzelfdePaneel = {
	render: () => html`
	<nldd-navigation-split-view style="height: 400px;">
		<nldd-page
			slot="primary-sidebar"
			accessible-label="Navigatie"
		>
			<nldd-top-title-bar
				heading-level="2"
				slot="header"
				text="Instellingen"
			></nldd-top-title-bar>
			<nldd-simple-section>
				<nldd-rich-text>
					<p>Teams, rollen en meldingen.</p>
				</nldd-rich-text>
			</nldd-simple-section>
		</nldd-page>
		<nldd-page
			slot="main"
			landmarks="page"
		>
			<nldd-top-title-bar
				slot="header"
				text="Team Uitvoering"
				back-text="Teams"
				back-in-pane
			></nldd-top-title-bar>
			<nldd-simple-section>
				<nldd-rich-text>
					<p>Dit team behandelt Dossier D-318.</p>
				</nldd-rich-text>
			</nldd-simple-section>
		</nldd-page>
	</nldd-navigation-split-view>
`,
	parameters: { controls: { disable: true } },
};
