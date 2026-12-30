import { html, nothing } from 'lit';
import './just-in-time-education.js';
import '../../actions/button/button.js';
import '../../inputs/search-field/search-field.js';

/**
 * `nldd-just-in-time-education` is een coach mark: een kaartje met een tip dat
 * naar een control wijst, zoals een `nldd-search-field`. De app zet hem aan met
 * `active`, en de pagina eromheen blijft bruikbaar.
 */
export default {
	title: 'Components/Status & Feedback/Just in Time Education',
	component: 'nldd-just-in-time-education',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/status-and-feedback/just-in-time-education/just-in-time-education.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		placement: 'auto',
		text: 'Zoek een aanvraag om te openen',
		supportingText: 'Markeer een aanvraag als favoriet om die later snel terug te vinden.',
		noArrow: false,
		arrowLength: '',
		dismissible: false,
		lightDismiss: false,
		active: true,
	},
	argTypes: {
		placement: {
			control: 'select',
			options: ['auto', 'top', 'bottom', 'left', 'right'],
			description: 'Kant van de callout ten opzichte van het control',
			table: { defaultValue: { summary: 'auto' } },
		},
		text: {
			control: 'text',
			description: 'Titel van de callout',
		},
		supportingText: {
			name: 'supporting-text',
			control: 'text',
			description: 'Ondersteunende tekst onder de titel',
		},
		noArrow: {
			name: 'no-arrow',
			control: 'boolean',
			description: 'Verberg de pijl; de card staat dan dicht tegen het control',
			table: { defaultValue: { summary: false } },
		},
		arrowLength: {
			name: 'arrow-length',
			control: 'text',
			description: 'Pijllengte / afstand tussen card en control, als CSS-lengte (bijv. 333px, 30vh); leeg = DS-standaard. Onder 40px wordt geklemd.',
			table: { defaultValue: { summary: '64px' } },
		},
		dismissible: {
			control: 'boolean',
			description: 'Toon een sluitknop; zonder dit en zonder light-dismiss sluit alleen de app de tip',
			table: { defaultValue: { summary: false } },
		},
		lightDismiss: {
			name: 'light-dismiss',
			control: 'boolean',
			description: 'Eén klik ernaast of Escape sluit de tip; voor een tip die over inhoud ligt',
			table: { defaultValue: { summary: false } },
		},
		active: {
			control: 'boolean',
			description: 'Toon de coach-mark (app-gestuurd)',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = ({
	placement,
	text,
	supportingText,
	noArrow,
	arrowLength,
	dismissible,
	lightDismiss,
	active,
}: {
	placement: string;
	text: string;
	supportingText: string;
	noArrow: boolean;
	arrowLength: string;
	dismissible: boolean;
	lightDismiss: boolean;
	active: boolean;
}) => html`
	<div style="display: flex; justify-content: center; padding-block: 48px; background: var(--semantics-surfaces-tinted-background-color); --context-background-color: var(--semantics-surfaces-tinted-background-color);">
		<nldd-just-in-time-education
			placement=${placement || nothing}
			text=${text || nothing}
			supporting-text=${supportingText || nothing}
			?no-arrow=${noArrow}
			arrow-length=${arrowLength || nothing}
			?dismissible=${dismissible}
			?light-dismiss=${lightDismiss}
			?active=${active}
		>
			<nldd-search-field
				placeholder="Zoeken"
				width="320px"
			></nldd-search-field>
		</nldd-just-in-time-education>
	</div>
`;

export const Standaard = Template.bind({});

/** A tip that closes at the first click cannot stand open on this page, so a button opens it. */
const openTip = (event: Event) => {
	const tip = (event.currentTarget as HTMLElement).parentElement?.querySelector('nldd-just-in-time-education');
	if (tip) tip.active = true;
};

/**
 * Een tip op een leeg scherm wacht tot er iets is. Koppel `active` aan die
 * toestand en niet aan de klik: wie annuleert, heeft nog steeds een leeg scherm.
 * Met een langere `arrow-length` komt de tekst verder uit de hoek.
 */
export const TotErInhoudIs = {
	name: 'Tot er inhoud is',
	parameters: {
		controls: { disable: true },
		docs: {
			source: {
				code: `<nldd-just-in-time-education
	id="tip"
	text="Hier begin je een aanvraag"
	supporting-text="Je hebt nog geen aanvragen."
	placement="bottom"
	arrow-length="160px"
>
	<nldd-button text="Nieuwe aanvraag"></nldd-button>
</nldd-just-in-time-education>

<script>
	const tip = document.getElementById('tip');
	const aanvragen = await haalAanvragenOp();
	tip.active = aanvragen.length === 0;
</script>`,
			},
		},
	},
	render: () => html`
		<div style="display: flex; justify-content: flex-end; padding-block: 0 260px;">
			<nldd-just-in-time-education
				text="Hier begin je een aanvraag"
				supporting-text="Je hebt nog geen aanvragen."
				placement="bottom"
				arrow-length="160px"
				active
			>
				<nldd-button text="Nieuwe aanvraag"></nldd-button>
			</nldd-just-in-time-education>
		</div>
	`,
};

/** Ligt de tip over inhoud, laat hem dan met `light-dismiss` na één klik ernaast verdwijnen. */
export const OverInhoudHeen = {
	name: 'Over inhoud heen',
	parameters: {
		controls: { disable: true },
		docs: {
			source: {
				code: `<nldd-just-in-time-education
	text="Nieuw: filteren"
	supporting-text="Kies hier een team."
	light-dismiss
	active
>
	<nldd-button text="Filter"></nldd-button>
</nldd-just-in-time-education>`,
			},
		},
	},
	render: () => html`
		<div style="display: flex; justify-content: space-between; padding-block: 48px;">
			<nldd-button
				text="Toon de tip"
				@click=${openTip}
			></nldd-button>
			<nldd-just-in-time-education
				text="Nieuw: filteren"
				supporting-text="Kies hier een team."
				light-dismiss
			>
				<nldd-button text="Filter"></nldd-button>
			</nldd-just-in-time-education>
		</div>
	`,
};

/**
 * Een tip die nergens op wacht, krijgt met `dismissible` een sluitknop. De app
 * onthoudt dat iemand hem had, in deze code per browser.
 */
export const EenKeerTonen = {
	name: 'Eén keer tonen',
	parameters: {
		controls: { disable: true },
		docs: {
			source: {
				code: `<nldd-just-in-time-education
	id="tip"
	text="Nieuw: filteren"
	supporting-text="Kies hier een team."
	dismissible
>
	<nldd-button text="Filter"></nldd-button>
</nldd-just-in-time-education>

<script>
	const tip = document.getElementById('tip');
	if (!localStorage.getItem('tip-filter')) tip.active = true;
	tip.addEventListener('close', () => localStorage.setItem('tip-filter', 'gezien'));
</script>`,
			},
		},
	},
	render: () => html`
		<div style="display: flex; justify-content: space-between; padding-block: 48px;">
			<nldd-button
				text="Toon de tip"
				@click=${openTip}
			></nldd-button>
			<nldd-just-in-time-education
				text="Nieuw: filteren"
				supporting-text="Kies hier een team."
				dismissible
			>
				<nldd-button text="Filter"></nldd-button>
			</nldd-just-in-time-education>
		</div>
	`,
};
