import { html, nothing } from 'lit';
import './search-field.js';
import '../../layout/container/container.js';
import '../../actions/menu/menu.js';
import '../../content/text/text.js';
import '../../layout/spacer/spacer.js';

/**
 * `nldd-search-field` is een zoekveld met zoekicoon, een optionele dismiss knop
 * en een optionele zoekknop.
 */
export default {
	title: 'Components/Inputs/Search Field',
	component: 'nldd-search-field',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/search-field/search-field.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		size: 'md',
		width: '',
		placeholder: 'Zoeken',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		searchButton: undefined,
		shortcut: '',
		shortcutMac: '',
		shortcutWindows: '',
		shortcutLinux: '',
		invalid: false,
		name: '',
		value: '',
		minlength: null,
		maxlength: null,
		pattern: '',
		required: false,
		noSpellcheck: false,
		disabled: false,
	},
	argTypes: {
		size: {
			control: 'select',
			options: ['sm', 'md'],
			description: 'Grootte van het veld',
			table: { defaultValue: { summary: 'md' } },
		},
		width: {
			control: 'text',
			description: 'Vaste breedte als CSS-lengte (bv. "240px"); leeg vult de beschikbare breedte',
		},
		placeholder: {
			control: 'text',
			description: 'Placeholdertekst',
			table: { defaultValue: { summary: 'Zoeken' } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijke naam van het veld; valt terug op de placeholder',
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
		searchButton: {
			name: 'search-button',
			control: 'select',
			options: ['(geen)', 'secondary', 'primary'],
			mapping: { '(geen)': undefined },
			description: 'Toont een zoekknop aan de rechterkant, in deze appearance',
			table: { defaultValue: { summary: '(geen)' } },
		},
		shortcut: {
			control: 'text',
			description: 'Sneltoets rechts in het lege veld, bijvoorbeeld `/` of `Ctrl+K`. Verdwijnt bij focus en zodra er een waarde staat. Alleen weergave: de toets zelf koppel je in je app.',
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
		invalid: {
			control: 'boolean',
			description: 'Ongeldig; aangekondigd met aria-invalid, er wordt niets voor getekend',
			table: { defaultValue: { summary: false } },
		},
		name: {
			control: 'text',
			description: 'Naam voor formulierverwerking',
		},
		value: {
			control: 'text',
			description: 'Huidige zoekwaarde',
		},
		minlength: {
			control: 'number',
			description: 'Minimaal aantal tekens',
			table: { type: { summary: 'number' } },
		},
		maxlength: {
			control: 'number',
			description: 'Maximaal aantal tekens',
			table: { type: { summary: 'number' } },
		},
		pattern: {
			control: 'text',
			description: 'Reguliere expressie waar de waarde aan moet voldoen, als het native `pattern`.',
		},
		required: {
			control: 'boolean',
			description: 'Verplicht veld',
			table: { defaultValue: { summary: false } },
		},
		noSpellcheck: {
			name: 'no-spellcheck',
			control: 'boolean',
			description: 'Zet de spellingcontrole van de browser uit',
			table: { defaultValue: { summary: false } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = ({ size, width, placeholder, accessibleLabel, accessibleDescription, searchButton, shortcut, shortcutMac, shortcutWindows, shortcutLinux, invalid, name, value, minlength, maxlength, pattern, required, noSpellcheck, disabled }: Record<string, any>) => html`
	<nldd-search-field
		size=${size}
		width=${width}
		placeholder=${placeholder}
		accessible-label=${accessibleLabel}
		accessible-description=${accessibleDescription || nothing}
		search-button=${searchButton ?? nothing}
		shortcut=${shortcut || nothing}
		shortcut-mac=${shortcutMac || nothing}
		shortcut-windows=${shortcutWindows || nothing}
		shortcut-linux=${shortcutLinux || nothing}
		?invalid=${invalid}
		name=${name}
		value=${value}
		minlength=${minlength ?? nothing}
		maxlength=${maxlength ?? nothing}
		pattern=${pattern || nothing}
		?required=${required}
		?no-spellcheck=${noSpellcheck}
		?disabled=${disabled}
	></nldd-search-field>
`;

export const Standaard = {
	render: Template,
	args: {},
};

export const MetZoekKnop = {
	render: Template,
	args: { searchButton: 'secondary' },
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			value="Zoekterm"
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			search-button
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			value="Zoekterm"
			search-button
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			search-button="primary"
		></nldd-search-field>
		<nldd-search-field
			size="sm"
			placeholder="Zoeken"
		></nldd-search-field>
		<nldd-search-field
			size="sm"
			placeholder="Zoeken"
			value="Zoekterm"
		></nldd-search-field>
		<nldd-search-field
			size="sm"
			placeholder="Zoeken"
			search-button
		></nldd-search-field>
		<nldd-search-field
			size="sm"
			placeholder="Zoeken"
			value="Zoekterm"
			search-button
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			disabled
		></nldd-search-field>
		<nldd-search-field
			size="md"
			placeholder="Zoeken"
			value="Zoekterm"
			disabled
		></nldd-search-field>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};

export const MetSneltoets = {
	name: 'Met shortcut',
	render: Template,
	args: { placeholder: 'Zoek een aanvraag', shortcut: '/' },
};

const CLIENTS = ['Ministerie van BZK', 'Ministerie van VRO', 'Belastingdienst', 'Rijkswaterstaat'];

// What an app does itself: decide what fits, and what a choice means.
const suggest = (event: Event) => {
	const field = event.currentTarget as HTMLElement & { value: string };
	const query = field.value.trim().toLowerCase();
	const fitting = query ? CLIENTS.filter((name) => name.toLowerCase().includes(query)) : [];
	field.querySelector('nldd-menu')!.replaceChildren(...fitting.map((name) => {
		const item = document.createElement('nldd-menu-item');
		item.text = name;
		return item;
	}));
};

const choose = (event: Event) => {
	const field = (event.currentTarget as HTMLElement).closest('nldd-search-field')!;
	const chosen = (event.target as HTMLElement & { text: string }).text;
	field.value = '';
	field.parentElement!.querySelector('nldd-text')!.text = `Filter: ${chosen}`;
};

export const MetSuggesties = {
	name: 'Met suggesties',
	render: () => html`
		<nldd-search-field
			placeholder="Zoek op opdrachtgever"
			@input=${suggest}
		>
			<nldd-menu
				slot="suggestions"
				@select=${choose}
			></nldd-menu>
		</nldd-search-field>
		<nldd-spacer size="16"></nldd-spacer>
		<nldd-text text='Typ bijvoorbeeld "min".'></nldd-text>
	`,
	parameters: { controls: { disable: true } },
};
