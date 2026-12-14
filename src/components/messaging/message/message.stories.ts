import { html, nothing } from 'lit';
import './message.js';
import '../../content/attachment/attachment.js';
import '../../content/avatar/avatar.js';
import '../../content/text/text.js';
import '../../content/rich-text/rich-text.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../../layout/container/container.js';
import '../../layout/spacer/spacer.js';
import '../../navigation/link/link.js';
import { sampleImage } from '../../../sample-images.js';

/**
 * `nldd-message` is één bericht in een gesprek: wie het schreef, wanneer, en
 * wat. Als `bubble` staat de tekst op een eigen vlak, zoals in de
 * berichtenapps; als `plain` staat hij zonder vlak onder de naam en de tijd,
 * zoals in Slack en voor het antwoord van een assistent. Zet berichten in een
 * `nldd-message-list`.
 */
export default {
	title: 'Components/Messaging/Message',
	component: 'nldd-message',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/message/message.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		variant: undefined,
		outgoing: false,
		author: 'Anouk de Vries',
		datetime: '2026-12-10T14:32',
		ai: false,
		busy: false,
		continued: false,
	},
	argTypes: {
		variant: {
			options: ['(auto)', 'bubble', 'plain'],
			mapping: { '(auto)': undefined },
			table: { defaultValue: { summary: '(auto)' } },
			description: 'Met een eigen vlak, zoals in de berichtenapps, of zonder, onder de naam en de tijd. Leeg neemt hij die van de lijst over, en anders `bubble`',
		},
		outgoing: {
			description: 'Een bericht dat de gebruiker stuurde: als bubble aan de eindkant, in de accentkleur',
		},
		datetime: {
			description: 'Wanneer het bericht verstuurd is, als ISO-datum en -tijd; getoond als de tijd',
		},
	},
};

const Template = ({
	variant,
	outgoing,
	author,
	datetime,
	ai,
	busy,
	continued,
}: Record<string, unknown>) => html`
	<nldd-message
		variant=${variant || nothing}
		?outgoing=${outgoing}
		author=${author || nothing}
		datetime=${datetime || nothing}
		?ai=${ai}
		?busy=${busy}
		?continued=${continued}
	>
		<nldd-avatar
			slot="avatar"
			name=${author || nothing}
			decorative
		></nldd-avatar>
		<nldd-rich-text spacing="tight">
			<p>De offerte voor de dakisolatie is binnen. Zal ik hem bij Aanvraag A-1042 zetten?</p>
		</nldd-rich-text>
	</nldd-message>
`;

export const Standaard = Template.bind({});

export const Varianten = {
	render: () => html`
		<nldd-message author="Anouk de Vries" datetime="2026-12-10T14:32">
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>De offerte voor de dakisolatie is binnen. Zal ik hem bij Aanvraag A-1042 zetten?</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-message author="Jij" datetime="2026-12-10T14:33" outgoing>
			<nldd-rich-text spacing="tight">
				<p>Ja, graag. Dan kan team Uitvoering verder.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-message variant="plain" author="Bram Jansen" datetime="2026-12-10T14:35">
			<nldd-avatar slot="avatar" name="Bram Jansen" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Ik pak hem morgen op.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Een `bubble` van een ander staat aan de beginkant, een bubble die je zelf stuurde (`outgoing`) aan de eindkant, in de accentkleur en zonder avatar. Een `plain` bericht staat altijd aan de beginkant, onder de naam en de tijd.' } },
	},
};

export const MetActiesEnReacties = {
	name: 'Met acties en reacties',
	render: () => html`
		<nldd-message author="Anouk de Vries" datetime="2026-12-10T14:32">
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Dossier D-318 is compleet.</p>
			</nldd-rich-text>
			<nldd-icon-button
				slot="actions"
				appearance="neutral-transparent"
				size="sm"
				icon="add-emoji"
				text="Reactie geven"
			></nldd-icon-button>
			<nldd-button
				slot="footer"
				appearance="neutral-base"
				size="xs"
				text="🎉 👍 3"
				accessible-label="3 reacties: feestknaller, duim omhoog"
			></nldd-button>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'De knop om te kopiëren heeft elk bericht zelf; met `no-copy` laat je hem weg. Je eigen knoppen in `actions` staan ervoor. Ze staan naast het bericht en verschijnen bij hover en focus, en op een touchscreen na een tik op het bericht. Reacties staan in `footer`. Wat de knoppen doen, staat in het patroon [Chat](/patronen/chat/).' } },
	},
};

export const MetBijlagen = {
	name: 'Met bijlagen',
	render: () => html`
		<nldd-message author="Anouk de Vries" datetime="2026-12-10T14:32">
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-attachment
				slot="attachments"
				text="Offerte dakisolatie.pdf"
				supporting-text="240 kB"
				href="#offerte-dakisolatie"
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Foto van het dak.jpg"
				src=${sampleImage('roof.svg')}
				alt="Een schuin dak met rode pannen en een dakraam"
				href="#foto-van-het-dak"
			></nldd-attachment>
			<nldd-rich-text spacing="tight">
				<p>De offerte, en hoe het dak er nu uitziet.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-message outgoing author="Jij" datetime="2026-12-10T14:35">
			<nldd-attachment
				slot="attachments"
				size="lg"
				text="Foto van het dak.jpg"
				src=${sampleImage('roof.svg')}
				alt="Een schuin dak met rode pannen en een dakraam"
				href="#foto-van-het-dak"
			></nldd-attachment>
		</nldd-message>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Bestanden en foto\'s staan als `nldd-attachment` in `attachments`, boven de tekst. Met `href` opent een klik het bestand. Eén foto kan met `size="lg"` in zijn geheel. Tekst hoeft niet; zonder tekst is er ook geen knop om te kopiëren.' } },
	},
};

export const AntwoordVanEenAssistent = {
	name: 'Antwoord van een assistent',
	render: () => html`
		<nldd-message author="Jij" datetime="2026-12-10T14:40" outgoing>
			<nldd-rich-text spacing="tight">
				<p>Welke stukken mist Aanvraag A-1042 nog?</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-message variant="plain" author="Assistent" datetime="2026-12-10T14:40" ai>
			<nldd-avatar slot="avatar" icon="ai" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Voor Aanvraag A-1042 ontbreken nog twee stukken:</p>
				<ul>
					<li>de offerte van de dakisolatie;</li>
					<li>een foto van het dak voor de werkzaamheden.</li>
				</ul>
			</nldd-rich-text>
			<nldd-text slot="footer" size="sm" color="secondary">
				<p>Bron: <nldd-link href="#">Dossier D-318</nldd-link></p>
			</nldd-text>
			<nldd-spacer slot="footer" size="8"></nldd-spacer>
			<nldd-container slot="footer" layout="row" gap="4">
				<nldd-icon-button appearance="neutral-base" size="sm" icon="arrow-clockwise" text="Opnieuw"></nldd-icon-button>
				<nldd-icon-button appearance="neutral-base" size="sm" icon="hand-thumbs-up" text="Goed antwoord"></nldd-icon-button>
				<nldd-icon-button appearance="neutral-base" size="sm" icon="hand-thumbs-down" text="Slecht antwoord"></nldd-icon-button>
			</nldd-container>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'De vraag als bubble, het antwoord `plain` met `ai`: het label naast de naam zegt dat een AI het schreef. De bron en de knoppen staan in `footer`, onder het antwoord, en zijn altijd in beeld.' } },
	},
};

export const ToestandBusy = {
	name: 'Toestand busy',
	render: () => html`
		<nldd-message variant="plain" author="Assistent" ai busy>
			<nldd-avatar slot="avatar" icon="ai" decorative></nldd-avatar>
		</nldd-message>
		<nldd-spacer size="24"></nldd-spacer>
		<nldd-message variant="plain" author="Assistent" ai busy>
			<nldd-avatar slot="avatar" icon="ai" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Voor Aanvraag A-1042 ontbreken nog twee stukken:</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Met `busy` komt het antwoord nog binnen. Er staan drie puntjes, onder de tekst die er al is, tot het klaar is. Een schermlezer wacht op de tekst, en hoort het antwoord pas als het klaar is.' } },
	},
};
