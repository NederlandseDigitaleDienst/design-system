import { html, nothing } from 'lit';
import './message-quote.js';
import '../../layout/box/box.js';
import '../../layout/container/container.js';
import '../message/message.js';
import '../message-list/message-list.js';
import '../../content/avatar/avatar.js';
import '../../content/rich-text/rich-text.js';

/**
 * `nldd-message-quote` toont het bericht waarop iemand antwoordt: de naam en
 * het begin van de tekst, op een klein eigen vlak. Het staat boven het
 * antwoord, in `slot="quote"` van een `nldd-message`, en boven het veld
 * terwijl je het antwoord schrijft. De tekst is gewone tekst zonder opmaak, en
 * na twee regels afgekapt.
 */
export default {
	title: 'Components/Messaging/Message Quote',
	component: 'nldd-message-quote',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/message-quote/message-quote.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		background: 'tinted',
		text: 'Mooi. Wie pakt Aanvraag A-1042 op?',
		author: 'Bram Jansen',
		dismissible: false,
		href: '',
	},
	argTypes: {
		background: {
			description: 'Het vlak van het citaat, met de rand die erbij hoort: `tinted` op een base vlak, `base` op een tinted vlak. In een `nldd-message` zet het bericht dit zelf.',
		},
		text: {
			description: 'De tekst van het bericht waarop je antwoordt, als gewone tekst. Na twee regels afgekapt.',
		},
		author: {
			description: 'Wie dat bericht schreef',
		},
		dismissible: {
			description: 'Een kruisje dat `dismiss` vuurt, voor het citaat boven het veld van een `nldd-message-composer`: het stopt het antwoord.',
		},
		href: {
			description: 'Link naar het bericht dat geciteerd wordt, zoals `#bericht-42`: een `nldd-message-list` gaat ernaartoe.',
		},
	},
};

const Template = ({
	background,
	text,
	author,
	dismissible,
	href,
}: Record<string, unknown>) => html`
	<nldd-message-quote
		background=${background === 'tinted' ? nothing : background}
		text=${text || nothing}
		author=${author || nothing}
		?dismissible=${dismissible}
		href=${href || nothing}
	></nldd-message-quote>
`;

export const Standaard = {
	render: Template,
};

/** Op een tinted vlak, zoals de bubbel van een bericht, is het citaat base. */
export const AchtergrondBase = {
	name: 'Achtergrond base',
	render: (args: Record<string, unknown>) => html`
		<nldd-box background="tinted">
			<nldd-container padding="16">
				${Template(args)}
			</nldd-container>
		</nldd-box>
	`,
	args: { background: 'base' },
};

/** Na twee regels is de tekst afgekapt. Een schermlezer hoort hem helemaal. */
export const LangeTekst = {
	render: Template,
	args: {
		text: 'Ik heb de offerte voor de dakisolatie bekeken en de bedragen kloppen. Alleen de planning schuift een week op, want de aannemer kan pas later beginnen. Kun jij de aanvrager laten weten dat het besluit daardoor later komt?',
	},
};

/** Boven het veld van een `nldd-message-composer` heeft het `dismissible`: een
 *  kruisje in het citaat, dat het antwoord stopt. */
export const MetDismissible = {
	name: 'Met dismissible',
	render: Template,
	args: { dismissible: true },
};

/** In `slot="quote"` staat het boven de tekst van het antwoord: in een bubbel
 *  op het vlak van de bubbel, en in een `plain` bericht onder de naam en de
 *  tijd. */
export const InEenBericht = {
	name: 'In een bericht',
	render: () => html`
		<nldd-message-list
			accessible-label="Berichten over Dossier D-318"
			no-scroll
		>
			<nldd-message
				id="bericht-1"
				author="Anouk de Vries"
				variant="plain"
			>
				<nldd-avatar
					slot="avatar"
					name="Anouk de Vries"
					decorative
				></nldd-avatar>
				<nldd-rich-text spacing="tight">
					<p>Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet.</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-message
				id="bericht-2"
				author="Bram Jansen"
				variant="plain"
			>
				<nldd-avatar
					slot="avatar"
					name="Bram Jansen"
					decorative
				></nldd-avatar>
				<nldd-message-quote
					slot="quote"
					text="Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet."
					author="Anouk de Vries"
					href="#bericht-1"
				></nldd-message-quote>
				<nldd-rich-text spacing="tight">
					<p>Mooi. Wie pakt Aanvraag A-1042 op?</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-message
				author="Jij"
				outgoing
			>
				<nldd-message-quote
					slot="quote"
					text="Mooi. Wie pakt Aanvraag A-1042 op?"
					author="Bram Jansen"
					href="#bericht-2"
				></nldd-message-quote>
				<nldd-rich-text spacing="tight">
					<p>Ik pak hem op.</p>
				</nldd-rich-text>
			</nldd-message>
		</nldd-message-list>
	`,
	parameters: {
		docs: { description: { story: 'In `slot="quote"` van een `nldd-message` staat het citaat boven het antwoord. Met `href` naar de `id` van het bericht gaat een `nldd-message-list` erheen en licht het even op.' } },
	},
};
