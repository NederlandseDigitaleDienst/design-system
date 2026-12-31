import { html, nothing } from 'lit';
import './search.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/title/title.js';
import '../../inputs/search-field/search-field.js';
import '../../inputs/toggle-button/toggle-button.js';
import '../../inputs/toggle-button-group/toggle-button-group.js';
import '../../layout/container/container.js';
import '../../layout/spacer/spacer.js';
import '../../lists-and-tables/list/list.js';
import '../../lists-and-tables/list-item/list-item.js';
import '../../lists-and-tables/cells/text-cell/text-cell.js';
import '../link/link.js';
import '../link-group/link-group.js';
import type { NLDDSearch } from './search.js';

/**
 * `nldd-search` is zoeken in een overlay: een veld bovenaan, ruimte voor filters
 * eronder en daaronder de resultaten. Op een breed scherm is het een venster, op
 * een smal scherm een bottom sheet die samen met het toetsenbord opent. De app
 * zoekt zelf: luister naar `input` en toon wat past.
 */
export default {
	title: 'Components/Navigation/Search',
	component: 'nldd-search',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/navigation/search/search.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		width: '',
		placement: 'floating',
		placeholder: 'Zoek een aanvraag of dossier',
		accessibleLabel: 'Zoek een aanvraag of dossier',
		loading: false,
	},
	argTypes: {
		width: {
			control: 'text',
			description: 'Breedte van het venster als CSS-lengte. Nooit breder dan het scherm.',
			table: { defaultValue: { summary: '640px' } },
		},
		placement: {
			control: 'select',
			options: ['floating', 'top'],
			description: 'Waar het venster staat op een breed scherm: `floating` los onder de bovenrand, voor een zoekknop, of `top` vast aan de bovenrand, voor een zoekveld in een balk.',
			table: { defaultValue: { summary: 'floating' } },
		},
		placeholder: {
			control: 'text',
			description: 'Placeholder van het zoekveld',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijke naam van de overlay en het zoekveld: waarin je zoekt.',
		},
		loading: {
			control: 'boolean',
			description: 'De resultaten worden opgehaald. Toont een laadindicator zolang er geen resultaten zijn.',
			table: { defaultValue: { summary: false } },
		},
	},
};

const GROUPS = [
	{ name: 'Aanvragen', items: ['Aanvraag A-1042', 'Aanvraag A-1043'] },
	{ name: 'Dossiers', items: ['Dossier D-318', 'Dossier D-319'] },
];

/** The app's part: hide what does not match, and a group without matches. */
function filter(search: NLDDSearch): void {
	const query = search.value.trim().toLowerCase();
	const recent = search.querySelector<HTMLElement>('[data-recent]');
	if (recent) recent.hidden = Boolean(query) || recent.dataset.recent === 'cleared';
	const kind = search.dataset.kind || 'Alles';
	for (const group of search.querySelectorAll<HTMLElement>('[data-group]')) {
		let shown = 0;
		for (const item of group.querySelectorAll<HTMLElement>('nldd-list-item')) {
			const text = item.querySelector('nldd-text-cell')!.getAttribute('text')!.toLowerCase();
			item.hidden = !query || !text.includes(query);
			if (!item.hidden) shown += 1;
		}
		group.hidden = shown === 0 || (kind !== 'Alles' && kind !== group.dataset.group);
	}
}

const onInput = (event: Event) => {
	if (event.target === event.currentTarget) filter(event.currentTarget as NLDDSearch);
};

const results = html`
	${GROUPS.map(({ name, items }) => html`
		<nldd-container
			data-group=${name}
			hidden
		>
			<nldd-title size="display-5">
				<h2>${name}</h2>
			</nldd-title>
			<nldd-spacer size="8"></nldd-spacer>
			<nldd-list
				type="listbox"
				dividers="never"
				accessible-label=${name}
			>
				${items.map((item) => html`
					<nldd-list-item
						button
						hidden
					>
						<nldd-text-cell text=${item}></nldd-text-cell>
					</nldd-list-item>
				`)}
			</nldd-list>
		</nldd-container>
	`)}
`;

const button = html`
	<nldd-button
		slot="trigger"
		start-icon="search"
		text="Zoeken"
	></nldd-button>
`;

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-search
			width=${args.width || nothing}
			placement=${args.placement}
			placeholder=${args.placeholder}
			accessible-label=${args.accessibleLabel}
			?loading=${args.loading}
			@input=${onInput}
		>
			${button}
			${results}
		</nldd-search>
	`,
};

export const PlacementTop = {
	name: 'Placement top, met een zoekveld',
	render: () => html`
		<nldd-search
			placement="top"
			placeholder="Zoek een aanvraag of dossier"
			accessible-label="Zoek een aanvraag of dossier"
			@input=${onInput}
		>
			<nldd-search-field
				slot="trigger"
				width="320px"
				placeholder="Zoek een aanvraag of dossier"
			></nldd-search-field>
			${results}
		</nldd-search>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Klik op het veld of begin te typen: wat je typt gaat mee naar de overlay. Alleen focus opent niets, zodat je er met Tab langs kunt.',
			},
		},
	},
};

export const MetFilters = {
	name: 'Met filters',
	render: () => html`
		<nldd-search
			placeholder="Zoek een aanvraag of dossier"
			accessible-label="Zoek een aanvraag of dossier"
			@input=${onInput}
			@change=${(event: CustomEvent<{ selected?: boolean; value: string }>) => {
				if (!event.detail?.selected) return;
				const search = event.currentTarget as NLDDSearch;
				search.dataset.kind = event.detail.value;
				filter(search);
			}}
		>
			${button}
			<nldd-toggle-button-group
				slot="filters"
				type="radio"
				size="sm"
				accessible-label="Soort"
			>
				<nldd-toggle-button
					text="Alles"
					value="Alles"
					selected
				></nldd-toggle-button>
				<nldd-toggle-button
					text="Aanvragen"
					value="Aanvragen"
				></nldd-toggle-button>
				<nldd-toggle-button
					text="Dossiers"
					value="Dossiers"
				></nldd-toggle-button>
			</nldd-toggle-button-group>
			${results}
		</nldd-search>
	`,
};

export const MetSuggesties = {
	name: 'Met suggesties',
	render: () => html`
		<nldd-search
			placeholder="Zoek een aanvraag of dossier"
			accessible-label="Zoek een aanvraag of dossier"
			@input=${onInput}
		>
			${button}
			<nldd-link-group
				slot="suggestions"
				accessible-label="Suggesties"
			>
				${['Aanvraag', 'Dossier'].map((term) => html`
					<nldd-link
						href="?zoek=${term}"
						text=${term}
						@click=${(event: Event) => {
							event.preventDefault();
							const search = (event.currentTarget as HTMLElement).closest('nldd-search')!;
							search.value = term;
							filter(search);
						}}
					></nldd-link>
				`)}
			</nldd-link-group>
			${results}
		</nldd-search>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Het slot `suggestions` staat er zolang het veld leeg is en er geen resultaten zijn. Zonder dit slot vraagt de overlay om een zoekterm.',
			},
		},
	},
};

export const MetRecentGezocht = {
	name: 'Met recent gezocht',
	render: () => html`
		<nldd-search
			placeholder="Zoek een aanvraag of dossier"
			accessible-label="Zoek een aanvraag of dossier"
			@input=${onInput}
			@choose=${(event: CustomEvent<{ item: HTMLElement }>) => {
				const { term } = event.detail.item.dataset;
				if (!term) return;
				// The search stays open, with the results of this term.
				event.preventDefault();
				const search = event.currentTarget as NLDDSearch;
				search.value = term;
				filter(search);
			}}
		>
			${button}
			<nldd-container data-recent>
				<nldd-title size="display-5">
					<h2>Recent gezocht</h2>
					<nldd-button
						slot="end"
						size="xs"
						appearance="accent-transparent"
						text="Wis"
						accessible-label="Wis recent gezocht"
						@click=${(event: Event) => {
							const search = (event.currentTarget as HTMLElement).closest('nldd-search')!;
							search.querySelector<HTMLElement>('[data-recent]')!.dataset.recent = 'cleared';
							filter(search);
							search.focus();
						}}
					></nldd-button>
				</nldd-title>
				<nldd-spacer size="8"></nldd-spacer>
				<nldd-list
					type="listbox"
					dividers="never"
					accessible-label="Recent gezocht"
				>
					${['Aanvraag', 'Dossier D-318'].map((term) => html`
						<nldd-list-item
							button
							data-term=${term}
						>
							<nldd-text-cell text=${term}></nldd-text-cell>
						</nldd-list-item>
					`)}
				</nldd-list>
			</nldd-container>
			${results}
		</nldd-search>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Eerdere zoekopdrachten zijn rijen in een eigen lijst, die de app toont zolang het veld leeg is. De app bewaart ze zelf. Een zoekterm kan een naam of dossiernummer zijn, en op een gedeelde computer ziet de volgende gebruiker die ook: zet het dus niet standaard aan en geef een knop om de lijst te wissen.',
			},
		},
	},
};
