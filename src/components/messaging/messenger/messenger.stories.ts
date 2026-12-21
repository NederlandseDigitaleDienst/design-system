import { html, nothing } from 'lit';
import './messenger.js';
import '../message/message.js';
import '../message-list/message-list.js';
import '../message-composer/message-composer.js';
import '../../actions/button/button.js';
import '../../content/avatar/avatar.js';
import '../../content/rich-text/rich-text.js';
import '../message-list-marker/message-list-marker.js';
import '../../layout/page/page.js';
import '../../navigation/top-title-bar/top-title-bar.js';
import { fromTyped, now } from '../../../patterns/message-text.js';

/**
 * `nldd-messenger` is een gesprek met het veld eronder: de berichten scrollen,
 * het veld blijft staan. In een pagina over meer dan het gesprek is het een
 * blok met een rand. Direct in een `nldd-page` vult het vanzelf de pagina,
 * zonder rand.
 */
export default {
	title: 'Components/Messaging/Messenger',
	component: 'nldd-messenger',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/messenger/messenger.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		appearance: undefined,
		height: '480px',
		closedText: '',
		reconnectingFailedText: '',
		reconnecting: false,
		closed: false,
	},
	argTypes: {
		appearance: {
			options: ['(auto)', 'simple', 'box-base', 'box-tinted'],
			mapping: { '(auto)': undefined },
			description: 'Zonder kader, of met een rand en een wit of grijs vlak. Leeg is het `box-base`, en `simple` als het de pagina vult',
			table: { defaultValue: { summary: '(auto)' } },
		},
		height: {
			description: 'Hoogte van het blok als CSS-lengte, tot 80% van het scherm. Met `full` neemt hij de ruimte die over is; direct in een `nldd-page` doet hij dat vanzelf',
			table: { defaultValue: { summary: '(auto)' } },
		},
		closedText: {
			name: 'closed-text',
			description: 'Waarom het gesprek met `closed` hier stopt. Leeg staat er dat je niet meer kunt reageren.',
		},
		reconnectingFailedText: {
			name: 'reconnecting-failed-text',
			description: 'Wat de regel na 10 seconden `reconnecting` zegt, zoals een telefoonnummer. Leeg staat er dat verbinden niet lukt en je het later opnieuw kunt proberen.',
		},
		reconnecting: {
			description: 'De verbinding is weg en de app herstelt hem: een regel boven het veld zegt dat, en versturen houdt de tekst in het veld',
		},
		closed: {
			description: 'Het gesprek gaat ergens anders verder of is beëindigd: het veld maakt plaats voor de reden, en houdt zijn tekst',
		},
	},
};

/** An ISO date a number of days back, where you are, so the markers keep saying "Vandaag". */
function daysAgo(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() - days);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const today = daysAgo(0);

/** Adds what the user sent, with the author and the avatar of their messages
 *  that are there: "Jij" beside a bubble, their own name in a group. */
const send = (event: CustomEvent<{ value: string }>): void => {
	const own = (event.target as Element).closest('nldd-messenger')!.querySelector('nldd-message[outgoing]');
	const message = document.createElement('nldd-message');
	message.setAttribute('author', own?.getAttribute('author') ?? 'Jij');
	message.setAttribute('datetime', now());
	message.setAttribute('outgoing', '');
	const avatar = own?.querySelector(':scope > nldd-avatar');
	if (avatar) message.append(avatar.cloneNode(true));
	message.append(fromTyped(event.detail.value));
	(event.target as Element).closest('nldd-messenger')!.querySelector('nldd-message-list')!.append(message);
};

const messages = html`
	<nldd-message-list-marker datetime=${today} heading-level="2"></nldd-message-list-marker>
	<nldd-message author="Anouk de Vries" datetime=${`${today}T09:12`}>
		<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
		<nldd-rich-text spacing="tight">
			<p>Hoi, ik heb een vraag over Aanvraag A-1042. Welke stukken heb je nog van mij nodig?</p>
		</nldd-rich-text>
	</nldd-message>
	<nldd-message author="Jij" datetime=${`${today}T09:20`} outgoing>
		<nldd-rich-text spacing="tight">
			<p>De offerte van de dakisolatie en een foto van het dak.</p>
		</nldd-rich-text>
	</nldd-message>
	<nldd-message author="Anouk de Vries" datetime=${`${today}T09:31`}>
		<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
		<nldd-rich-text spacing="tight">
			<p>De offerte staat erbij.</p>
		</nldd-rich-text>
	</nldd-message>
`;

const composer = html`
	<nldd-message-composer
		slot="footer"
		accessible-label="Bericht aan Anouk de Vries"
		placeholder="Bericht"
		@send=${send}
	></nldd-message-composer>
`;

const Template = ({ appearance, height, closedText, reconnectingFailedText, reconnecting, closed }: Record<string, unknown>) => html`
	<nldd-messenger
		appearance=${appearance || nothing}
		height=${height || nothing}
		closed-text=${closedText || nothing}
		reconnecting-failed-text=${reconnectingFailedText || nothing}
		?reconnecting=${reconnecting}
		?closed=${closed}
	>
		<nldd-message-list accessible-label="Gesprek met Anouk de Vries">${messages}</nldd-message-list>
		${composer}
	</nldd-messenger>
`;

export const Standaard = Template.bind({});

export const AppearanceBoxTinted = {
	name: 'Appearance box-tinted',
	render: Template,
	args: { appearance: 'box-tinted', height: '480px' },
	parameters: {
		docs: { description: { story: 'Een grijs vlak, voor een gesprek dat op een witte pagina moet opvallen. De bubbels van een ander zijn dan wit.' } },
	},
};

export const ToestandReconnecting = {
	name: 'Toestand reconnecting',
	render: Template,
	args: { reconnecting: true },
	parameters: {
		docs: { description: { story: 'Terwijl de app de verbinding herstelt, zegt een regel boven het veld waarom versturen even niet gaat. De tekst blijft in het veld staan, en de `send` van het veld komt nergens aan, ook niet bij een listener op het veld zelf zoals `hx-trigger="send"`. Is de verbinding terug, dan verstuurt Enter het alsnog. Duurt het herstellen 10 seconden, dan zegt de regel dat verbinden niet lukt; met `reconnecting-failed-text` zet je er een andere weg bij, zoals een telefoonnummer.' } },
	},
};

export const ToestandClosed = {
	name: 'Toestand closed',
	render: () => html`
		<nldd-messenger
			height="480px"
			closed-text="Je bent in een ander tabblad verdergegaan."
			closed
		>
			<nldd-message-list accessible-label="Gesprek met Anouk de Vries">${messages}</nldd-message-list>
			${composer}
			<nldd-button
				slot="closed"
				size="sm"
				text="Hier verdergaan"
				@click=${(event: Event) => (event.currentTarget as Element).closest('nldd-messenger')!.removeAttribute('closed')}
			></nldd-button>
		</nldd-messenger>
	`,
	parameters: {
		docs: { description: { story: 'Gaat het gesprek ergens anders verder, of heeft de ander het beëindigd, dan maakt het veld plaats voor de reden in `closed-text`. Een knop in `closed` pakt het hier weer op. Het veld houdt wat erin stond, en komt daarmee terug zodra `closed` weg is.' } },
	},
};

export const LijstVariantPlain = {
	name: 'Lijst variant plain',
	render: () => html`
		<nldd-messenger height="480px">
			<nldd-message-list variant="plain" accessible-label="Gesprek van team Uitvoering">
				<nldd-message-list-marker datetime=${today} heading-level="2"></nldd-message-list-marker>
				<nldd-message author="Anouk de Vries" datetime=${`${today}T09:12`}>
					<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
					<nldd-rich-text spacing="tight">
						<p>Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet.</p>
					</nldd-rich-text>
				</nldd-message>
				<nldd-message author="Bram Jansen" datetime=${`${today}T09:20`}>
					<nldd-avatar slot="avatar" name="Bram Jansen" decorative></nldd-avatar>
					<nldd-rich-text spacing="tight">
						<p>Mooi. Wie pakt Aanvraag A-1042 op?</p>
					</nldd-rich-text>
				</nldd-message>
				<nldd-message author="Sanne Visser" datetime=${`${today}T09:31`} outgoing>
					<nldd-avatar slot="avatar" name="Sanne Visser" decorative></nldd-avatar>
					<nldd-rich-text spacing="tight">
						<p>Die doe ik morgen.</p>
					</nldd-rich-text>
				</nldd-message>
			</nldd-message-list>
			<nldd-message-composer
				slot="footer"
				accessible-label="Bericht aan team Uitvoering"
				placeholder="Bericht"
				@send=${send}
			></nldd-message-composer>
		</nldd-messenger>
	`,
	parameters: {
		docs: { description: { story: 'Met `variant="plain"` op de `nldd-message-list` staan alle berichten onder hun afzender, zonder vlak. Dat past bij een gesprek met een groep.' } },
	},
};

export const InEenPagina = {
	name: 'In een pagina',
	render: () => html`
		<div style="height: 100dvh">
			<nldd-page sticky-header>
				<nldd-top-title-bar slot="header" text="Anouk de Vries"></nldd-top-title-bar>
				<nldd-messenger>
					<nldd-message-list accessible-label="Gesprek met Anouk de Vries" hide-authors>${messages}</nldd-message-list>
					${composer}
				</nldd-messenger>
			</nldd-page>
		</div>
	`,
	parameters: {
		layout: 'fullscreen',
		docs: {
			story: { inline: false, iframeHeight: 560 },
			description: { story: 'Direct in een `nldd-page` vult het gesprek de ruimte onder de titelbalk, zonder rand.' },
		},
	},
};

export const ZonderVeld = {
	name: 'Zonder veld',
	render: () => html`
		<nldd-messenger height="360px">
			<nldd-message-list accessible-label="Gesprek met Anouk de Vries">${messages}</nldd-message-list>
		</nldd-messenger>
	`,
	parameters: {
		docs: { description: { story: 'Zonder iets in `footer` is het een gesprek dat je alleen kunt lezen, zoals berichten van de organisatie zelf. Onder de berichten staat dan niets. Kon je eerst wel reageren en nu niet meer, zet dan `closed`, met of zonder veld; zie Toestand closed.' } },
	},
};
