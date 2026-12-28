import { html, nothing } from 'lit';
import './token-field.js';
import '../../actions/menu/menu.js';

/**
 * `nldd-token-field` is een multi-select invoerveld: gekozen waarden verschijnen als
 * verwijderbare tokens in een wrappende rij, gevolgd door een invoer die
 * meegroeit. Voeg een `nldd-menu` met `nldd-menu-item` elementen toe als opties
 * (net als bij de combo-box). Dit is de eerste bouwfase (frame + tokens + waarde);
 * de menu-/filterbedrading volgt.
 */
export default {
	title: 'Components/Inputs/Token Field',
	component: 'nldd-token-field',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/token-field/token-field.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		placeholder: 'Land toevoegen…',
		accessibleLabel: 'Landen',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		noFilter: false,
		valid: false,
		invalid: false,
		// Twee tokens om mee te beginnen: de controls hieronder zetten values bij
		// elke wijziging opnieuw, dus een veld dat leeg begint blijft leeg zodra je
		// aan een knop draait, ook aan readonly.
		values: ['nl', 'be'],
		type: 'text',
		allowCustom: false,
		required: false,
		autocomplete: '',
		noSpellcheck: false,
		readonly: false,
		disabled: false,
	},
	argTypes: {
		placeholder: {
			control: 'text',
			description: 'Placeholder in de invoer.',
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label, doorgegeven als aria-label aan de invoer.',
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
		noFilter: {
			name: 'no-filter',
			control: 'boolean',
			description: 'Laat de opties staan tijdens het typen, voor een lijst die de server al filterde',
			table: { defaultValue: { summary: false } },
		},
		tokenControl: {
			name: 'token-control',
			description: 'Knop aan het eind van elke token: `dismiss` verwijdert hem, `menu` opent een menu met acties',
		},
		valid: {
			control: 'boolean',
			description: 'Markeert het veld geldig (groene rand + valid-icoon rechts).',
			table: { defaultValue: { summary: 'false' } },
		},
		invalid: {
			control: 'boolean',
			description: 'Markeert het veld ongeldig (rode rand + invalid-icoon rechts).',
			table: { defaultValue: { summary: 'false' } },
		},
		name: {
			description: 'Naam waaronder de waarde in het formulier wordt meegestuurd',
		},
		values: {
			control: 'object',
			description: 'Geselecteerde token-waarden (array; zet via de `values`-property). Tokens die je in het veld zelf toevoegt komen hier niet in terug, dus een volgende controlwijziging zet deze lijst weer neer.',
			table: { defaultValue: { summary: '[]' } },
		},
		type: {
			control: 'select',
			options: ['text', 'email', 'tel', 'url'],
			description: 'Input-type doorgegeven aan de invoer (bijv. `email`).',
			table: { defaultValue: { summary: 'text' } },
		},
		allowCustom: {
			name: 'allow-custom',
			control: 'boolean',
			description: 'Sta vrij getypte waarden toe (naast de menu-opties).',
			table: { defaultValue: { summary: 'false' } },
		},
		required: {
			control: 'boolean',
			description: 'Verplicht: ongeldig zolang er geen tokens zijn.',
			table: { defaultValue: { summary: 'false' } },
		},
		autocomplete: {
			control: 'text',
			description: 'Autocomplete-hint doorgegeven aan de invoer.',
		},
		noSpellcheck: {
			name: 'no-spellcheck',
			control: 'boolean',
			description: 'Schakelt browser-spellcheck op de invoer uit.',
			table: { defaultValue: { summary: 'false' } },
		},
		readonly: {
			control: 'boolean',
			description: 'Alleen-lezen: statische tokens (geen dismiss), geen invoer/picker, read-only-oppervlak.',
			table: { defaultValue: { summary: 'false' } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde staat: tokens niet verwijderbaar, invoer dicht.',
			table: { defaultValue: { summary: 'false' } },
		},
	},
};

const options = html`
	<nldd-menu variant="listbox">
		<nldd-menu-item
			value="nl"
			text="Nederland"
		></nldd-menu-item>
		<nldd-menu-item
			value="be"
			text="België"
		></nldd-menu-item>
		<nldd-menu-item
			value="de"
			text="Duitsland"
		></nldd-menu-item>
		<nldd-menu-item
			value="fr"
			text="Frankrijk"
		></nldd-menu-item>
	</nldd-menu>
`;

const render = (args: Record<string, unknown>) => html`
	<nldd-token-field
		placeholder=${(args.placeholder as string) ?? ''}
		accessible-label=${(args.accessibleLabel as string) ?? ''}
		accessible-description=${(args.accessibleDescription as string) || nothing}
		?no-filter=${args.noFilter}
		?valid=${args.valid}
		?invalid=${args.invalid}
		.values=${(args.values as string[]) ?? []}
		type=${(args.type as string) ?? 'text'}
		?allow-custom=${args.allowCustom}
		?required=${args.required}
		autocomplete=${(args.autocomplete as string) ?? ''}
		?no-spellcheck=${args.noSpellcheck}
		?readonly=${args.readonly}
		?disabled=${args.disabled}
	>${options}</nldd-token-field>
`;

export const Standaard = { render };

export const Leeg = { args: { placeholder: 'Land toevoegen…', values: [] }, render };
export const MetTokens = { args: { values: ['nl', 'be', 'de'] }, render };
export const ToestandInvalid = { name: 'Toestand invalid', args: { invalid: true, values: ['nl'] }, render };

export const ToestandReadonly = { name: 'Toestand readonly', args: { readonly: true, values: ['nl', 'be'] }, render };

/**
 * Vrije invoer zonder opties-menu: `allow-custom` aan en geen slotted `nldd-menu`.
 * Handig voor bijvoorbeeld meerdere e-mailadressen (`type="email"`). Typ een waarde
 * en bevestig met Enter of een komma; een komma splitst ook geplakte, kommagescheiden
 * invoer.
 */
export const EigenWaarden = {
	args: {
		placeholder: 'E-mailadres toevoegen…',
		accessibleLabel: 'E-mailadressen',
		values: ['ada@example.com'],
		type: 'email',
		allowCustom: true,
		autocomplete: 'email',
	},
	render: (args: Record<string, unknown>) => html`
		<nldd-token-field
			.values=${(args.values as string[]) ?? []}
			placeholder=${(args.placeholder as string) ?? ''}
			type=${(args.type as string) ?? 'text'}
			autocomplete=${(args.autocomplete as string) ?? ''}
			accessible-label=${(args.accessibleLabel as string) ?? ''}
			?allow-custom=${args.allowCustom}
			?valid=${args.valid}
			?invalid=${args.invalid}
			?no-spellcheck=${args.noSpellcheck}
			?disabled=${args.disabled}
		></nldd-token-field>
	`,
};

/**
 * Menu-tokens: `token-control="menu"` geeft elke token een ⌄ die een actie-menu opent
 * in plaats van een ✕. Het menu lever je als `nldd-token`-prototype in `slot="template"`:
 * één zonder key is het gedeelde menu, één met `data-value="X"` is de uitzondering voor
 * die waarde (hier heeft `nl` een extra actie). Het veld kloont het menu per token; een
 * keuze vuurt `token-action` (`{ value, action }`) en de app beslist wat er gebeurt.
 * Toetsenbord: focus een token en open het menu met Enter, Spatie of Pijl omlaag;
 * pijltjes roteren tussen de tokens, Backspace verwijdert er een.
 */
export const TokensMetMenu = {
	args: {
		placeholder: 'Land toevoegen…',
		accessibleLabel: 'Landen',
		values: ['nl', 'be', 'de'],
	},
	render: (args: Record<string, unknown>) => {
		const onTokenAction = (e: Event) => {
			const { value, action } = (e as CustomEvent<{ value: string; action: string }>).detail;
			const field = e.currentTarget as HTMLElement & { values: string[] };
			if (action === 'remove') {
				field.values = field.values.filter((v) => v !== value);
			} else if (action === 'to-start') {
				field.values = [value, ...field.values.filter((v) => v !== value)];
			} else if (action === 'capital') {
				window.alert(`Hoofdstad opvragen voor: ${value}`);
			}
		};
		return html`
			<nldd-token-field
				.values=${(args.values as string[]) ?? []}
				placeholder=${(args.placeholder as string) ?? ''}
				accessible-label=${(args.accessibleLabel as string) ?? ''}
				token-control="menu"
				@token-action=${onTokenAction}
			>
				<nldd-menu variant="listbox">
					<nldd-menu-item
						value="nl"
						text="Nederland"
					></nldd-menu-item>
					<nldd-menu-item
						value="be"
						text="België"
					></nldd-menu-item>
					<nldd-menu-item
						value="de"
						text="Duitsland"
					></nldd-menu-item>
					<nldd-menu-item
						value="fr"
						text="Frankrijk"
					></nldd-menu-item>
				</nldd-menu>

				<!-- Gedeeld menu (geen key): geldt voor elke token zonder eigen prototype. -->
				<nldd-token slot="template">
					<nldd-menu slot="menu">
						<nldd-menu-item
							value="to-start"
							text="Verplaats naar begin"
						></nldd-menu-item>
						<nldd-menu-divider></nldd-menu-divider>
						<nldd-menu-item
							value="remove"
							text="Verwijder"
							destructive
						></nldd-menu-item>
					</nldd-menu>
				</nldd-token>

				<!-- Uitzondering voor "nl": een extra actie bovenop het gedeelde menu. -->
				<nldd-token
					slot="template"
					data-value="nl"
				>
					<nldd-menu slot="menu">
						<nldd-menu-item
							value="capital"
							text="Toon hoofdstad"
						></nldd-menu-item>
						<nldd-menu-item
							value="to-start"
							text="Verplaats naar begin"
						></nldd-menu-item>
						<nldd-menu-divider></nldd-menu-divider>
						<nldd-menu-item
							value="remove"
							text="Verwijder"
							destructive
						></nldd-menu-item>
					</nldd-menu>
				</nldd-token>
			</nldd-token-field>
		`;
	},
};
