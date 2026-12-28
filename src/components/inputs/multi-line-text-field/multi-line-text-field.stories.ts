import { action } from 'storybook/actions';
import { html, nothing } from 'lit';
import './multi-line-text-field.js';
import '../../forms/form/form.js';
import '../../forms/form-field/form-field.js';
import '../../forms/form-actions/form-actions.js';
import '../../actions/button/button.js';
import '../toggle-button/toggle-button.js';
import '../../actions/button-group/button-group.js';
import '../../layout/container/container.js';

/**
 * `nldd-multi-line-text-field` is een tekstveld van meer regels, op basis van
 * een native `<textarea>`. Gebruik het voor een toelichting, een notitie of een
 * bericht. Zet het in een `nldd-form-field`, dat het label en de maat regelt.
 * Voor één regel is er `nldd-text-field`.
 */
export default {
	title: 'Components/Inputs/Multi-line Text Field',
	component: 'nldd-multi-line-text-field',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/multi-line-text-field/multi-line-text-field.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		size: 'md',
		resize: 'auto',
		rows: 3,
		maxRows: 0,
		width: '',
		placeholder: 'Schrijf hier je toelichting',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		counter: false,
		valid: false,
		invalid: false,
		name: '',
		value: '',
		keyboard: undefined,
		enterKey: undefined,
		minlength: null,
		maxlength: null,
		required: false,
		autocomplete: '',
		noSpellcheck: false,
		readonly: false,
		disabled: false,
	},
	argTypes: {
		size: {
			control: 'select',
			options: ['sm', 'md'],
			description: 'Maat van het veld',
			table: { defaultValue: { summary: 'md' } },
		},
		resize: {
			control: 'select',
			options: ['none', 'vertical', 'auto'],
			description: 'Resize gedrag. "auto" (default) laat het veld meegroeien met de inhoud.',
			table: { defaultValue: { summary: 'auto' } },
		},
		rows: {
			control: 'number',
			description: 'Initiële hoogte in regels (minimum)',
			table: { defaultValue: { summary: '3' } },
		},
		maxRows: {
			name: 'max-rows',
			control: 'number',
			description: 'Meeste zichtbare regels; daarboven scrollt de tekst in het veld. 0 = geen grens.',
		},
		width: {
			control: 'text',
			description: 'Vaste breedte als CSS-lengte (bv. "240px"). Leeg vult de ruimte',
		},
		placeholder: {
			control: 'text',
			description: 'Placeholdertekst',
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
		counter: {
			description: 'Toont onder de tekst hoeveel tekens er over zijn, met `maxlength`. Je kunt dan voorbij de grens typen, en het veld is ongeldig tot de tekst kort genoeg is. Zonder `counter` stopt het typen bij de grens',
		},
		valid: {
			control: 'boolean',
			description: 'Toestand geldig',
			table: { defaultValue: { summary: false } },
		},
		invalid: {
			control: 'boolean',
			description: 'Toestand ongeldig',
			table: { defaultValue: { summary: false } },
		},
		name: {
			control: 'text',
			description: 'Name voor form submission',
		},
		inputId: {
			name: 'input-id',
			description: 'Zet het id op de `<textarea>`. Een `nldd-form-field` doet dit vanzelf',
		},
		value: {
			control: 'text',
			description: 'Veldwaarde',
		},
		keyboard: {
			control: 'select',
			options: ['(geen)', 'none', 'text', 'decimal', 'numeric', 'tel', 'search', 'email', 'url'],
			mapping: { '(geen)': undefined },
			description: 'Welk virtueel toetsenbord opent op een telefoon of tablet (inputmode). Verandert niets aan wat het veld accepteert',
			table: { defaultValue: { summary: '(geen)' } },
		},
		enterKey: {
			name: 'enter-key',
			control: 'select',
			options: ['(geen)', 'enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
			mapping: { '(geen)': undefined },
			description: 'Wat de Enter-toets op het virtuele toetsenbord zegt (enterkeyhint)',
			table: { defaultValue: { summary: '(geen)' } },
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
		required: {
			control: 'boolean',
			description: 'Verplicht veld',
			table: { defaultValue: { summary: false } },
		},
		autocomplete: {
			control: 'text',
			description: 'Hint voor automatisch invullen door de browser, zoals "name", "email" of "off"',
		},
		noSpellcheck: {
			name: 'no-spellcheck',
			control: 'boolean',
			description: 'Zet de spellingcontrole van de browser uit',
			table: { defaultValue: { summary: false } },
		},
		readonly: {
			control: 'boolean',
			description: 'Alleen-lezen: de waarde is leesbaar en selecteerbaar, maar niet te wijzigen',
			table: { defaultValue: { summary: false } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde staat',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = ({ size, resize, rows, maxRows, width, placeholder, accessibleLabel, accessibleDescription, counter, valid, invalid, name, value, keyboard, enterKey, minlength, maxlength, required, autocomplete, noSpellcheck, readonly, disabled }: Record<string, any>) => html`
	<nldd-multi-line-text-field
		size=${size}
		resize=${resize}
		rows=${rows}
		max-rows=${maxRows || nothing}
		width=${width}
		.placeholder=${placeholder}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		?counter=${counter}
		?valid=${valid}
		?invalid=${invalid}
		name=${name}
		.value=${value}
		keyboard=${keyboard || nothing}
		enter-key=${enterKey || nothing}
		minlength=${minlength ?? nothing}
		maxlength=${maxlength ?? nothing}
		?required=${required}
		autocomplete=${autocomplete}
		?no-spellcheck=${noSpellcheck}
		?readonly=${readonly}
		?disabled=${disabled}
	></nldd-multi-line-text-field>
`;

export const Standaard = {
	render: Template,
};

export const AlleToestanden = {
	render: () => html`
		<nldd-container gap="16">
			<nldd-multi-line-text-field placeholder="Neutral"></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				.value=${'Geldige inhoud op meerdere\nregels'}
				valid
			></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				.value=${'Ongeldige inhoud op meerdere\nregels'}
				invalid
			></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				.value=${'Disabled'}
				disabled
			></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				.value=${'Readonly inhoud die niet bewerkt mag worden.'}
				readonly
			></nldd-multi-line-text-field>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const Grootten = {
	render: () => html`
		<nldd-container gap="16">
			<nldd-multi-line-text-field placeholder="Medium (md)"></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				placeholder="Small (sm)"
				size="sm"
			></nldd-multi-line-text-field>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Met `resize="auto"` groeit het veld mee met de inhoud (native
 * `field-sizing: content`), zonder sleep-handvat. Het ingestelde aantal `rows`
 * blijft daarbij de ondergrens: het veld wordt nooit korter dan dat aantal
 * regels, maar groeit er wel voorbij. Hieronder een veld met `rows="2"` naast
 * één met `rows="5"`. Beide groeien mee, maar starten op hun eigen minimum.
 *
 * Met `max-rows` groeit het veld tot dat aantal regels, en scrollt de tekst
 * daarna erin, met een fade aan de rand waar nog tekst staat. Zo duwt een
 * lange tekst de rest van de pagina niet weg.
 */
export const Meegroeiend = {
	name: 'Meegroeiend (resize="auto")',
	render: () => html`
		<nldd-container gap="16">
			<nldd-multi-line-text-field
				accessible-label="Groeit mee, minimaal 2 regels"
				placeholder="Groeit mee met de inhoud (minimaal 2 regels)"
				resize="auto"
				rows="2"
			></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				accessible-label="Groeit mee, minimaal 5 regels"
				placeholder="Zelfde gedrag, maar minimaal 5 regels hoog"
				resize="auto"
				rows="5"
			></nldd-multi-line-text-field>
			<nldd-multi-line-text-field
				accessible-label="Groeit mee tot 4 regels"
				resize="auto"
				rows="2"
				max-rows="4"
				value=${'Dossier D-318 is compleet.\nAanvraag A-1042 staat erbij.\nDe dakisolatie is beoordeeld.\nHet team Uitvoering pakt hem op.\nDe aanvrager krijgt bericht.\nDaarna sluiten we het dossier.'}
			></nldd-multi-line-text-field>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MetKnop = {
	render: () => html`
	<nldd-form-field label="Toelichting bij aanvraag A-1042">
		<nldd-multi-line-text-field name="toelichting">
			<nldd-toggle-button
				slot="button"
				variant="icon"
				icon="microphone-on"
				selected-icon="microphone-off"
				text="Dicteer"
			></nldd-toggle-button>
		</nldd-multi-line-text-field>
	</nldd-form-field>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Het `button`-slot zet een knop in een rij onder de tekst, binnen de rand: hier een `nldd-toggle-button` die dicteren aan- en uitzet. Ook de enige actie van een formulier dat alleen uit dit veld bestaat kan er staan. Het veld geeft de knop zelf zijn maat en zijn hoek.',
			},
		},
	},
};

export const MetCounter = {
	name: 'Met counter',
	render: () => html`
		<nldd-container gap="16">
			<nldd-form-field label="Toelichting bij aanvraag A-1042">
				<nldd-multi-line-text-field
					name="toelichting"
					counter
					maxlength="200"
				></nldd-multi-line-text-field>
			</nldd-form-field>
			<nldd-form-field label="Reactie op dossier D-318">
				<nldd-multi-line-text-field
					name="reactie"
					counter
					maxlength="40"
					.value=${'Graag ontvang ik een reactie binnen twee weken.'}
				>
					<nldd-toggle-button
						slot="button"
						variant="icon"
						icon="microphone-on"
						selected-icon="microphone-off"
						text="Dicteer"
					></nldd-toggle-button>
				</nldd-multi-line-text-field>
			</nldd-form-field>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `counter` en `maxlength` staat onder de tekst hoeveel tekens er nog over zijn, rechtsonder of links van de knop. Over de grens mag je doortypen: de teller zegt dan hoeveel tekens te veel, en het veld is ongeldig tot de tekst kort genoeg is. Een schermlezer hoort de grens bij het veld en de stand als het typen even stilvalt, vanaf 80% van de grens. Zonder `counter` stopt `maxlength` het typen bij de grens, zoals een native textarea.',
			},
		},
	},
};

export const InteractiefVoorbeeld = {
	render: () => html`
		<nldd-form
			label-alignment="right"
			novalidate
		>
			<nldd-form-field label="Toelichting">
				<nldd-multi-line-text-field
					name="notes"
					rows="4"
					@input=${action('input')}
					@change=${action('change')}
				></nldd-multi-line-text-field>
			</nldd-form-field>
			<nldd-form-field label="Aanvullende opmerkingen">
				<nldd-multi-line-text-field
					name="comments"
					resize="auto"
					rows="2"
					@input=${action('input')}
					@change=${action('change')}
				></nldd-multi-line-text-field>
			</nldd-form-field>
			<nldd-form-actions>
				<nldd-button-group>
					<nldd-button
						appearance="primary"
						type="submit"
						text="Bewaar"
					></nldd-button>
				</nldd-button-group>
			</nldd-form-actions>
		</nldd-form>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Open de browserconsole om `input` en `change` events te zien.',
			},
		},
	},
};
