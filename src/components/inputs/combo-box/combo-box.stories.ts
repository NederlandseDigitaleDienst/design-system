import { html, nothing } from 'lit';
import './combo-box.js';
import '../../layout/container/container.js';
import '../../content/text/text.js';
import '../../layout/spacer/spacer.js';

/**
 * `nldd-combo-box` is een tekstveld met autocomplete/dropdown functionaliteit.
 * Voeg een `nldd-menu` met `nldd-menu-item` elementen toe als child.
 */
export default {
	title: 'Components/Inputs/Combo Box',
	component: 'nldd-combo-box',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/combo-box/combo-box.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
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
			description: 'Vaste breedte als CSS-lengte (bv. "240px"). Leeg vult de ruimte',
		},
		text: {
			control: 'text',
			description: 'Tekst die in de input te zien is. Leeg laten en alleen `value` zetten triggert auto-derive vanuit het matching menu-item; expliciet zetten override de auto-derive.',
		},
		placeholder: {
			control: 'text',
			description: 'Placeholder tekst',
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
		noFilter: {
			name: 'no-filter',
			control: 'boolean',
			description: 'Laat de opties staan tijdens het typen, voor een lijst die de server al filterde',
			table: { defaultValue: { summary: false } },
		},
		maxItems: {
			name: 'max-items',
			description: 'Meeste zichtbare opties; daarboven scrollt de lijst',
		},
		valid: {
			control: 'boolean',
			description: 'Markeert het veld als geldig',
			table: { defaultValue: { summary: false } },
		},
		invalid: {
			control: 'boolean',
			description: 'Markeert het veld als ongeldig',
			table: { defaultValue: { summary: false } },
		},
		name: {
			control: 'text',
			description: 'Naam voor formulierverwerking',
		},
		value: {
			control: 'text',
			description: 'Geselecteerde waarde (voor formulierverwerking). Wanneer een matching `<nldd-menu-item>` aanwezig is en `text` leeg is, vult de combo-box `text` automatisch met `item.text`.',
		},
		minlength: {
			control: 'number',
			description: 'Minimaal aantal tekens.',
			table: { type: { summary: 'number' } },
		},
		maxlength: {
			control: 'number',
			description: 'Maximaal aantal tekens.',
			table: { type: { summary: 'number' } },
		},
		pattern: {
			control: 'text',
			description: 'Reguliere expressie waar de waarde aan moet voldoen, als het native `pattern`.',
		},
		allowCustom: {
			name: 'allow-custom',
			control: 'boolean',
			description: 'Sta vrij getypte waarden toe die geen menu-optie zijn (Enter/blur). Default false: alleen menu-opties.',
			table: { defaultValue: { summary: false } },
		},
		required: {
			control: 'boolean',
			description: 'Verplichte staat.',
			table: { defaultValue: { summary: false } },
		},
		autocomplete: {
			control: 'text',
			description: 'Browser autofill hint. Default "off" om conflict met dropdown te voorkomen. Set bv. "country" of "organization" om autofill toe te staan.',
			table: { defaultValue: { summary: 'off' } },
		},
		noSpellcheck: {
			name: 'no-spellcheck',
			control: 'boolean',
			description: 'Zet de spellingcontrole van de browser uit',
			table: { defaultValue: { summary: false } },
		},
		readonly: {
			control: 'boolean',
			description: 'Alleen-lezen toestand: de waarde blijft leesbaar en selecteerbaar, het menu opent niet',
			table: { defaultValue: { summary: false } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde toestand',
			table: { defaultValue: { summary: false } },
		},
	},
	args: {
		size: 'md',
		width: '',
		text: '',
		placeholder: 'Zoek een land',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		noFilter: false,
		valid: false,
		invalid: false,
		name: '',
		value: '',
		minlength: null,
		maxlength: null,
		pattern: '',
		allowCustom: false,
		required: false,
		autocomplete: 'off',
		noSpellcheck: false,
		readonly: false,
		disabled: false,
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-combo-box
		size=${args.size}
		width=${args.width}
		text=${args.text}
		placeholder=${args.placeholder}
		accessible-label=${args.accessibleLabel || nothing}
		accessible-description=${args.accessibleDescription || nothing}
		?no-filter=${args.noFilter}
		?valid=${args.valid}
		?invalid=${args.invalid}
		name=${args.name}
		value=${args.value}
		minlength=${args.minlength ?? nothing}
		maxlength=${args.maxlength ?? nothing}
		pattern=${args.pattern || nothing}
		?allow-custom=${args.allowCustom}
		?required=${args.required}
		autocomplete=${args.autocomplete}
		?no-spellcheck=${args.noSpellcheck}
		?readonly=${args.readonly}
		?disabled=${args.disabled}
	>
		<nldd-menu empty-text="Geen resultaten">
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
			<nldd-menu-item
				text="Frankrijk"
				value="fr"
			></nldd-menu-item>
			<nldd-menu-item
				text="Verenigd Koninkrijk"
				value="uk"
			></nldd-menu-item>
		</nldd-menu>
	</nldd-combo-box>
`;

export const Standaard = {
	render: Template,
	args: {},
};

export const VoorafIngevuld = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-container>
			<nldd-text
				size="xs"
				color="secondary"
			>
				<p>Auto-derive: alleen <code>value="nl"</code> gezet. De combo-box leest <code>text="Nederland"</code> van het matching menu-item.</p>
			</nldd-text>
			<nldd-spacer size="4"></nldd-spacer>
			<nldd-combo-box
				value="nl"
				accessible-label="Land"
				placeholder="Kies een land"
			>
				<nldd-menu empty-text="Geen resultaten">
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
			</nldd-combo-box>
		</nldd-container>
		<nldd-container>
			<nldd-text
				size="xs"
				color="secondary"
			>
				<p>Expliciet: <code>value</code> én <code>text</code> beide gezet (consumer bepaalt het label, bv. een custom format zoals <code>"Nederland (NL)"</code>).</p>
			</nldd-text>
			<nldd-spacer size="4"></nldd-spacer>
			<nldd-combo-box
				value="nl"
				text="Nederland (NL)"
				accessible-label="Land"
				placeholder="Kies een land"
			>
				<nldd-menu empty-text="Geen resultaten">
					<nldd-menu-item
						text="Nederland"
						value="nl"
					></nldd-menu-item>
					<nldd-menu-item
						text="België"
						value="be"
					></nldd-menu-item>
				</nldd-menu>
			</nldd-combo-box>
		</nldd-container>
	</nldd-container>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: `
Voor het bewerken van een bestaand record: zet \`value\` op het opgeslagen form-id en de input wordt automatisch gevuld met het label van het matching \`<nldd-menu-item>\`.

Voor een aangepast label-format (bijv. \`"Nederland (NL)"\` in plaats van \`"Nederland"\`) zet je \`text\` expliciet. De auto-derive slaat 'm dan over.
				`.trim(),
			},
		},
	},
};

export const MetZoektermen = {
	render: () => html`
	<nldd-combo-box placeholder="Zoek een land (probeer 'dutch' of 'holland')">
		<nldd-menu empty-text="Geen resultaten">
			<nldd-menu-item
				text="Nederland"
				value="nl"
				aliases="dutch holland"
			></nldd-menu-item>
			<nldd-menu-item
				text="België"
				value="be"
				aliases="belgique belgie"
			></nldd-menu-item>
			<nldd-menu-item
				text="Duitsland"
				value="de"
				aliases="germany deutschland"
			></nldd-menu-item>
			<nldd-menu-item
				text="Frankrijk"
				value="fr"
				aliases="france frankrijk"
			></nldd-menu-item>
		</nldd-menu>
	</nldd-combo-box>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Gebruik het <code>aliases</code> attribuut op <code>nldd-menu-item</code> voor alternatieve zoektermen.',
			},
	},
},
};

export const AlleLanden = {
	render: () => html`
	<nldd-combo-box placeholder="Zoek een land">
		<nldd-menu empty-text="Geen resultaten">
			<nldd-menu-item
				text="Afghanistan"
				value="af"
			></nldd-menu-item>
			<nldd-menu-item
				text="Albanië"
				value="al"
			></nldd-menu-item>
			<nldd-menu-item
				text="Algerije"
				value="dz"
			></nldd-menu-item>
			<nldd-menu-item
				text="Argentinië"
				value="ar"
			></nldd-menu-item>
			<nldd-menu-item
				text="Australië"
				value="au"
			></nldd-menu-item>
			<nldd-menu-item
				text="België"
				value="be"
			></nldd-menu-item>
			<nldd-menu-item
				text="Brazilië"
				value="br"
			></nldd-menu-item>
			<nldd-menu-item
				text="Canada"
				value="ca"
			></nldd-menu-item>
			<nldd-menu-item
				text="China"
				value="cn"
			></nldd-menu-item>
			<nldd-menu-item
				text="Denemarken"
				value="dk"
			></nldd-menu-item>
			<nldd-menu-item
				text="Duitsland"
				value="de"
				aliases="germany deutschland"
			></nldd-menu-item>
			<nldd-menu-item
				text="Egypte"
				value="eg"
			></nldd-menu-item>
			<nldd-menu-item
				text="Finland"
				value="fi"
			></nldd-menu-item>
			<nldd-menu-item
				text="Frankrijk"
				value="fr"
				aliases="france frankrijk"
			></nldd-menu-item>
			<nldd-menu-item
				text="Griekenland"
				value="gr"
			></nldd-menu-item>
			<nldd-menu-item
				text="India"
				value="in"
			></nldd-menu-item>
			<nldd-menu-item
				text="Indonesië"
				value="id"
			></nldd-menu-item>
			<nldd-menu-item
				text="Ierland"
				value="ie"
			></nldd-menu-item>
			<nldd-menu-item
				text="Israël"
				value="il"
			></nldd-menu-item>
			<nldd-menu-item
				text="Italië"
				value="it"
			></nldd-menu-item>
			<nldd-menu-item
				text="Japan"
				value="jp"
			></nldd-menu-item>
			<nldd-menu-item
				text="Jordanië"
				value="jo"
			></nldd-menu-item>
			<nldd-menu-item
				text="Kenia"
				value="ke"
			></nldd-menu-item>
			<nldd-menu-item
				text="Marokko"
				value="ma"
			></nldd-menu-item>
			<nldd-menu-item
				text="Mexico"
				value="mx"
			></nldd-menu-item>
			<nldd-menu-item
				text="Nederland"
				value="nl"
				aliases="dutch holland"
			></nldd-menu-item>
			<nldd-menu-item
				text="Nieuw-Zeeland"
				value="nz"
			></nldd-menu-item>
			<nldd-menu-item
				text="Nigeria"
				value="ng"
			></nldd-menu-item>
			<nldd-menu-item
				text="Noorwegen"
				value="no"
			></nldd-menu-item>
			<nldd-menu-item
				text="Oekraïne"
				value="ua"
			></nldd-menu-item>
			<nldd-menu-item
				text="Oostenrijk"
				value="at"
			></nldd-menu-item>
			<nldd-menu-item
				text="Pakistan"
				value="pk"
			></nldd-menu-item>
			<nldd-menu-item
				text="Polen"
				value="pl"
			></nldd-menu-item>
			<nldd-menu-item
				text="Portugal"
				value="pt"
			></nldd-menu-item>
			<nldd-menu-item
				text="Roemenië"
				value="ro"
			></nldd-menu-item>
			<nldd-menu-item
				text="Rusland"
				value="ru"
			></nldd-menu-item>
			<nldd-menu-item
				text="Saoedi-Arabië"
				value="sa"
			></nldd-menu-item>
			<nldd-menu-item
				text="Spanje"
				value="es"
				aliases="spain espana"
			></nldd-menu-item>
			<nldd-menu-item
				text="Suriname"
				value="sr"
			></nldd-menu-item>
			<nldd-menu-item
				text="Tsjechië"
				value="cz"
			></nldd-menu-item>
			<nldd-menu-item
				text="Turkije"
				value="tr"
			></nldd-menu-item>
			<nldd-menu-item
				text="Venezuela"
				value="ve"
			></nldd-menu-item>
			<nldd-menu-item
				text="Verenigd Koninkrijk"
				value="gb"
				aliases="england uk britain"
			></nldd-menu-item>
			<nldd-menu-item
				text="Verenigde Staten"
				value="us"
				aliases="usa america"
			></nldd-menu-item>
			<nldd-menu-item
				text="Vietnam"
				value="vn"
			></nldd-menu-item>
			<nldd-menu-item
				text="Zuid-Afrika"
				value="za"
			></nldd-menu-item>
			<nldd-menu-item
				text="Zweden"
				value="se"
			></nldd-menu-item>
			<nldd-menu-item
				text="Zwitserland"
				value="ch"
			></nldd-menu-item>
		</nldd-menu>
	</nldd-combo-box>
`,
	parameters: { controls: { disable: true } },
};

export const AlleToestanden = {
	render: () => html`
	<nldd-container gap="16">
		<nldd-combo-box
			placeholder="Zoek een land"
			size="sm"
		>
			<nldd-menu empty-text="Geen resultaten">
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
		</nldd-combo-box>
		<nldd-combo-box
			placeholder="Zoek een land"
			size="md"
		>
			<nldd-menu empty-text="Geen resultaten">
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
		</nldd-combo-box>
		<nldd-combo-box
			placeholder="Zoek een land"
			valid
		>
			<nldd-menu empty-text="Geen resultaten">
				<nldd-menu-item
					text="Nederland"
					value="nl"
				></nldd-menu-item>
				<nldd-menu-item
					text="België"
					value="be"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-combo-box>
		<nldd-combo-box
			placeholder="Zoek een land"
			invalid
		>
			<nldd-menu empty-text="Geen resultaten">
				<nldd-menu-item
					text="Nederland"
					value="nl"
				></nldd-menu-item>
				<nldd-menu-item
					text="België"
					value="be"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-combo-box>
		<nldd-combo-box
			placeholder="Zoek een land"
			value="nl"
			readonly
		>
			<nldd-menu empty-text="Geen resultaten">
				<nldd-menu-item
					text="Nederland"
					value="nl"
				></nldd-menu-item>
				<nldd-menu-item
					text="België"
					value="be"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-combo-box>
		<nldd-combo-box
			placeholder="Zoek een land"
			disabled
		>
			<nldd-menu empty-text="Geen resultaten">
				<nldd-menu-item
					text="Nederland"
					value="nl"
				></nldd-menu-item>
				<nldd-menu-item
					text="België"
					value="be"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-combo-box>
	</nldd-container>
`,
	parameters: { controls: { disable: true } },
};
