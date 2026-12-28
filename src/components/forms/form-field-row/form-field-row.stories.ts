import { html } from 'lit';
import './form-field-row.js';
import '../form-field/form-field.js';
import '../validation-list/validation-list.js';
import '../form/form.js';
import '../../inputs/text-field/text-field.js';
import '../../content/text/text.js';

/**
 * `nldd-form-field-row` zet korte velden naast elkaar die samen één vraag
 * beantwoorden, zoals postcode en huisnummer. Elk veld is een
 * `nldd-form-field` met zijn eigen label boven zijn vak. Meldingen en hulptekst
 * staan onder de hele rij, zodat een smal veld geen lange melding hoeft te
 * dragen.
 */
export default {
	title: 'Components/Forms/Form Field Row',
	component: 'nldd-form-field-row',
	tags: ['autodocs'],
	args: {
		labelAlignment: 'top',
		label: '',
		supportingLabel: '',
		optional: false,
		helpText: '',
	},
	argTypes: {
		labelAlignment: {
			name: 'label-alignment',
			control: 'select',
			options: ['top', 'right', 'left'],
			description: 'Plaats van het label van de rij: erboven, of in de kolom met labels van het formulier. De velden houden hun label boven hun vak.',
			table: { defaultValue: { summary: 'top' } },
		},
		label: {
			control: 'text',
			description: 'Naam van de rij als groep. Laat hem weg als de labels van de velden genoeg zeggen, zoals onder een kop.',
		},
		supportingLabel: {
			name: 'supporting-label',
			control: 'text',
			description: 'Korte ondersteunende tekst onder het label van de rij.',
		},
		optional: {
			control: 'boolean',
			description: 'Markeert de rij als optioneel. Een optioneel veld in de rij markeer je op dat veld.',
			table: { defaultValue: { summary: false } },
		},
		helpText: {
			name: 'help-text',
			control: 'text',
			description: 'Hulptekst onder de rij, over de rij als geheel.',
		},
		for: {
			description: 'Op een hulptekst in de rij: het id van de control waar de tekst over gaat. De tekst beschrijft dan alleen die control',
		},
	},
};

const fields = html`
	<nldd-form-field label="Postcode">
		<nldd-text-field
			id="postcode"
			name="postcode"
			width="128px"
			autocomplete="postal-code"
			required
		></nldd-text-field>
	</nldd-form-field>
	<nldd-form-field label="Huisnummer">
		<nldd-text-field
			id="huisnummer"
			name="huisnummer"
			width="112px"
			required
		></nldd-text-field>
	</nldd-form-field>
`;

const Template = ({ labelAlignment, label, supportingLabel, optional, helpText }: Record<string, any>) => html`
	<nldd-form-field-row
		label-alignment=${labelAlignment}
		label=${label}
		supporting-label=${supportingLabel}
		?optional=${optional}
		help-text=${helpText}
	>
		${fields}
	</nldd-form-field-row>
`;

export const Standaard = {
	render: Template,
};

/**
 * Een melding over één veld krijgt `for` met de id van dat invoerveld. Ze staat
 * onder de rij, beschrijft alleen dat veld en noemt het, want haar plek zegt
 * niet meer over welk veld ze gaat.
 */
export const MetEenFout = () => html`
	<nldd-form-field-row>
		<nldd-form-field label="Postcode">
			<nldd-text-field
				id="postcode-fout"
				name="postcode"
				width="128px"
				value="1234 AB"
				autocomplete="postal-code"
				required
			></nldd-text-field>
		</nldd-form-field>
		<nldd-form-field label="Huisnummer">
			<nldd-text-field
				id="huisnummer-fout"
				name="huisnummer"
				width="112px"
				required
				invalid
			></nldd-text-field>
		</nldd-form-field>
		<nldd-validation-list for="huisnummer-fout">
			<nldd-validation-item
				id="huisnummer-fout-required"
				required
			>Vul een huisnummer in</nldd-validation-item>
		</nldd-validation-list>
	</nldd-form-field-row>
`;

/**
 * Een melding zonder `for` gaat over de rij als geheel, zoals een adres dat niet
 * bestaat. Ze oordeelt zodra een van de velden `invalid` is.
 */
export const MetEenFoutOverDeHeleRij = () => html`
	<nldd-form-field-row>
		<nldd-form-field label="Postcode">
			<nldd-text-field
				name="postcode"
				width="128px"
				value="1234 AB"
				autocomplete="postal-code"
				invalid
			></nldd-text-field>
		</nldd-form-field>
		<nldd-form-field label="Huisnummer">
			<nldd-text-field
				name="huisnummer"
				width="112px"
				value="900"
				unmet="adres-onbekend"
				invalid
			></nldd-text-field>
		</nldd-form-field>
		<nldd-validation-list>
			<nldd-validation-item id="adres-onbekend">We kennen dit adres niet</nldd-validation-item>
		</nldd-validation-list>
	</nldd-form-field-row>
`;

/**
 * Een hulptekst met `for` hoort bij dat ene veld, en staat bij de meldingen. Een
 * hulptekst zonder `for` gaat over de hele rij en staat eronder.
 */
export const MetHulptekstPerVeld = () => html`
	<nldd-form-field-row>
		${fields}
		<nldd-text
			slot="help-text"
			for="postcode"
		>
			<p>Een postcode is vier cijfers en twee letters, zoals 1234 AB.</p>
		</nldd-text>
		<nldd-text
			slot="help-text"
			for="huisnummer"
		>
			<p>Een huisnummer schrijf je met de toevoeging, zoals 12a of 12-2.</p>
		</nldd-text>
	</nldd-form-field-row>
`;

/**
 * Zonder kop erboven zeggen postcode en huisnummer niet waar ze over gaan. Dan
 * krijgt de rij een `label`, en is hij een groep met die naam.
 */
export const MetLabel = () => html`
	<nldd-form-field-row
		label="Adres van de woning"
		help-text="Het adres waar de isolatie komt."
	>
		${fields}
	</nldd-form-field-row>
`;

/**
 * In een formulier met `label-alignment` staat het label van de rij in de kolom
 * met labels. De velden houden hun label boven hun vak.
 */
export const InEenFormulierMetLabelLinks = () => html`
	<nldd-form label-alignment="left">
		<nldd-form-field label="Naam">
			<nldd-text-field
				name="naam"
				autocomplete="name"
			></nldd-text-field>
		</nldd-form-field>
		<nldd-form-field-row label="Adres">
			${fields}
		</nldd-form-field-row>
	</nldd-form>
`;
