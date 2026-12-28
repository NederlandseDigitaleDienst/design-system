import { action } from 'storybook/actions';
import { html, nothing } from 'lit';
import './date-picker.js';

/**
 * `nldd-date-picker` is de kalender waarin je een datum of een periode kiest. Hij
 * staat op zichzelf, inline op een pagina of in een filterpaneel. In een
 * formulier gebruik je `nldd-date-field`, dat deze kalender in een popover toont.
 */
export default {
	title: 'Components/Inputs/Date Picker',
	component: 'nldd-date-picker',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/date-picker/date-picker.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		width: '',
		accessibleLabel: '',
		accessibleDescription: '',
		accessibleDescribedBy: '',
		weekNumbers: false,
		firstDayOfWeek: 1,
		invalid: false,
		value: '',
		start: '',
		end: '',
		range: false,
		min: '',
		max: '',

	},
	argTypes: {
		width: {
			control: 'text',
			description: 'Breedte: full (vult de container) of een CSS-lengte (bv. 560px); leeg is de intrinsieke zeven-cellen-breedte',
			table: { defaultValue: { summary: '(auto)' } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijke naam van de kalender',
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
		weekNumbers: {
			name: 'week-numbers',
			control: 'boolean',
			description: 'Toont ISO-weeknummers in een kolom links',
			table: { defaultValue: { summary: false } },
		},
		firstDayOfWeek: {
			name: 'first-day-of-week',
			control: 'select',
			options: [0, 1, 2, 3, 4, 5, 6],
			description: 'Eerste dag van de week, 0 is zondag',
			table: { defaultValue: { summary: 1 } },
		},
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			description: 'Naam waaronder de datum in het formulier wordt meegestuurd. Een periode gaat mee als `begin/eind`, en is leeg tot beide gekozen zijn',
		},
		value: {
			control: 'text',
			description: 'De gekozen datum als ISO (jjjj-mm-dd). Alleen zonder range.',
		},
		start: {
			control: 'text',
			description: 'Begin van de periode als ISO. Alleen met range.',
		},
		end: {
			control: 'text',
			description: 'Einde van de periode als ISO. Alleen met range.',
		},
		range: {
			control: 'boolean',
			description: 'Kies een periode in plaats van één datum',
			table: { defaultValue: { summary: false } },
		},
		min: {
			control: 'text',
			description: 'Vroegste datum: ISO, of today met een verschuiving (today-18y)',
		},
		max: {
			control: 'text',
			description: 'Laatste datum: ISO, of today met een verschuiving (today+1y)',
		},

	},
};

const Template = ({
	width,
	accessibleLabel,
	accessibleDescription,
	weekNumbers,
	firstDayOfWeek,
	invalid,
	value,
	start,
	end,
	range,
	min,
	max,
}: Record<string, unknown>) => html`
	<nldd-date-picker
		width=${width || nothing}
		accessible-label=${accessibleLabel || nothing}
		accessible-description=${accessibleDescription || nothing}
		?week-numbers=${weekNumbers}
		first-day-of-week=${firstDayOfWeek}
		?invalid=${invalid}
		value=${value || nothing}
		start=${start || nothing}
		end=${end || nothing}
		?range=${range}
		min=${min || nothing}
		max=${max || nothing}
		@change=${action('change')}
		@input=${action('input')}
	></nldd-date-picker>
`;

export const Standaard = Template.bind({});

export const Periode = () => html`
	<nldd-date-picker
		range
		accessible-label="Periode"
		@change=${action('change')}
	></nldd-date-picker>
`;

export const Geboortedatum = () => html`
	<nldd-date-picker
		accessible-label="Geboortedatum"
		max="today-18y"
		@change=${action('change')}
	></nldd-date-picker>
`;

/**
 * `min` en `max` nemen ook `today`, met een verschuiving in dagen, weken,
 * maanden of jaren (`d`, `w`, `m`, `y`). Hier kan het vanaf vandaag tot drie
 * maanden vooruit. Zo'n grens veroudert niet, een vaste datum wel.
 */
export const AfspraakPlannen = () => html`
	<nldd-date-picker
		accessible-label="Datum van de afspraak"
		min="today"
		max="today+3m"
		@change=${action('change')}
	></nldd-date-picker>
`;

/**
 * Losse dagen blokkeer je met de property `isDateUnavailable`, hier de
 * weekenden. Ze blijven zichtbaar en bereikbaar, maar je kunt ze niet kiezen.
 */
export const ZonderWeekenden = () => {
	const picker = document.createElement('nldd-date-picker');
	picker.accessibleLabel = 'Werkdag';
	// Zaterdag en zondag blijven zichtbaar en bereikbaar, maar zijn niet kiesbaar.
	picker.isDateUnavailable = (iso: string) => {
		const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
		return day === 0 || day === 6;
	};
	picker.addEventListener('change', action('change'));
	return picker;
};

// Via de args en niet als vaste markup, anders doen de controls op deze story
// niets: de website hertekent dan dezelfde hardgecodeerde attributen.
export const MetWeeknummers = {
	render: Template,
	args: {
		accessibleLabel: 'Verslagperiode',
		weekNumbers: true,
		range: true,
	},
};

export const VolleBreedte = () => html`
	<div style="width: 480px; outline: 1px dashed currentColor;">
		<nldd-date-picker
			style="width: 100%;"
			range
			week-numbers
			accessible-label="Periode"
			@change=${action('change')}
		></nldd-date-picker>
	</div>
`;

export const ZondagEerst = () => html`
	<nldd-date-picker
		first-day-of-week="0"
		accessible-label="Datum"
		@change=${action('change')}
	></nldd-date-picker>
`;
