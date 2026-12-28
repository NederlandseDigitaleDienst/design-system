import { html, nothing } from 'lit';
import './message-list-marker.js';
import '../message-list/message-list.js';
import '../message/message.js';
import '../../content/avatar/avatar.js';
import '../../content/rich-text/rich-text.js';

/**
 * `nldd-message-list-marker` markeert een punt in een gesprek, tussen de
 * berichten van een `nldd-message-list`: een dag, waar de nieuwe berichten
 * beginnen, of iets dat gebeurde, zoals iemand die werd toegevoegd. Na een
 * marker begint de lijst een nieuwe reeks, dus het bericht erna toont zijn
 * afzender weer. Met `datetime` schrijft een moment zichzelf: "Vandaag",
 * "Gisteren" of de datum, en met een tijd erbij ook de tijd, in de taal van de
 * pagina.
 */
export default {
	title: 'Components/Messaging/Message List Marker',
	component: 'nldd-message-list-marker',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/message-list-marker/message-list-marker.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		variant: 'moment',
		text: '',
		datetime: daysAgo(0),
		headingLevel: 2,
	},
	argTypes: {
		variant: {
			description: 'Wat de markering aangeeft: `moment` een dag of tijd, `new` waar de ongelezen berichten beginnen, `system` wat er gebeurde, zoals iemand die is toegevoegd',
		},
		text: {
			description: 'Wat er staat. Vervangt het moment uit `datetime` en "Nieuw"; nodig bij `system`',
		},
		datetime: {
			description: 'ISO-datum (`2026-12-10`), of met de tijd erbij (`2026-12-10T14:32`). Bij `moment` staat er "Vandaag", "Gisteren" of de datum, bij `system` komt de tijd achter de tekst',
		},
		headingLevel: {
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6],
			mapping: { '(geen)': undefined },
			description: 'Maakt van `moment` of `new` een kop van dit niveau, één onder de titel van het gesprek. Een `system`-markering is nooit een kop',
			table: { defaultValue: { summary: '(geen)' } },
		},
	},
};

/** An ISO date a number of days back, where you are, so the stories keep saying "Vandaag". */
function daysAgo(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() - days);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const Template = ({ variant, text, datetime, headingLevel }: Record<string, unknown>) => html`
	<nldd-message-list-marker
		variant=${variant || nothing}
		text=${text || nothing}
		datetime=${datetime || nothing}
		heading-level=${headingLevel ?? nothing}
	></nldd-message-list-marker>
`;

export const Standaard = Template.bind({});

const anouk = (text: string, datetime: string) => html`
	<nldd-message author="Anouk de Vries" datetime=${datetime}>
		<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
		<nldd-rich-text spacing="tight">
			<p>${text}</p>
		</nldd-rich-text>
	</nldd-message>
`;

/**
 * Een `moment` is de dag op een lijn. Met de tijd erbij, als het gesprek na
 * een pauze verdergaat, staat hij zonder lijn in het midden: zo'n moment komt
 * vaker, en lijnen zouden het gesprek te druk maken. Een `new` is een lijn in
 * de accentkleur met "Nieuw", boven het eerste bericht dat de lezer nog niet
 * zag. Allebei zijn ze een kop met `heading-level`, zodat een schermlezer van
 * moment naar moment springt. Een `system` is kleine tekst zonder lijn en geen
 * kop, met de tijd erachter als hij een `datetime` heeft.
 */
export const Varianten = {
	render: () => html`
		<nldd-message-list accessible-label="Gesprek van team Uitvoering" variant="plain">
			<nldd-message-list-marker datetime=${daysAgo(1)} heading-level="2"></nldd-message-list-marker>
			${anouk('Dossier D-318 is compleet.', `${daysAgo(1)}T16:02`)}
			<nldd-message-list-marker datetime=${daysAgo(0)} heading-level="2"></nldd-message-list-marker>
			<nldd-message-list-marker
				variant="system"
				text="Noor Bakker is toegevoegd"
				datetime=${`${daysAgo(0)}T09:10`}
			></nldd-message-list-marker>
			${anouk('Welkom, Noor.', `${daysAgo(0)}T09:14`)}
			<nldd-message-list-marker datetime=${`${daysAgo(0)}T14:30`} heading-level="2"></nldd-message-list-marker>
			${anouk('Is de offerte van Aanvraag A-1042 binnen?', `${daysAgo(0)}T14:30`)}
			<nldd-message-list-marker variant="new" heading-level="2"></nldd-message-list-marker>
			${anouk('Kan team Uitvoering Aanvraag A-1042 nu oppakken?', `${daysAgo(0)}T14:32`)}
		</nldd-message-list>
	`,
};
