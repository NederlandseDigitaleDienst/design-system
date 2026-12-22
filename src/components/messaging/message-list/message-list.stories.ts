import { html, nothing } from 'lit';
import './message-list.js';
import '../message-list-marker/message-list-marker.js';
import '../message/message.js';
import '../../content/avatar/avatar.js';
import '../../content/rich-text/rich-text.js';
import '../message-composer/message-composer.js';
import '../messenger/messenger.js';
import type { NLDDMessageList } from './message-list.js';
import type { NLDDMessage } from '../message/message.js';
import { fromTyped, now, streamAnswer } from '../../../patterns/message-text.js';

/**
 * `nldd-message-list` is een gesprek: berichten van oud naar nieuw, in een
 * eigen vlak dat scrollt. Meestal staat hij in een `nldd-messenger`, met het
 * veld eronder; los geef je hem zelf een hoogte, of groeit hij met `no-scroll`
 * mee met de pagina. Hij opent bij het nieuwste bericht en blijft daar zolang
 * je er bent; scroll je terug, dan blijf je staan waar je leest. Opeenvolgende
 * berichten van dezelfde persoon horen bij elkaar, en een schermlezer hoort een
 * nieuw bericht van een ander één keer, als het compleet is.
 */
export default {
	title: 'Components/Messaging/Message List',
	component: 'nldd-message-list',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/message-list/message-list.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		variant: 'bubble',
		accessibleLabel: 'Gesprek met Anouk de Vries',
		hideAuthors: false,
		noAvatars: false,
		noScroll: false,
		loading: false,
	},
};

/** An ISO date a number of days back, where you are, so the markers keep saying "Gisteren" and "Vandaag". */
function daysAgo(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() - days);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const anouk = (text: string, datetime: string) => html`
	<nldd-message author="Anouk de Vries" datetime=${datetime}>
		<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
		<nldd-rich-text spacing="tight">
			<p>${text}</p>
		</nldd-rich-text>
	</nldd-message>
`;

/** A message of the user: "Jij" beside a bubble, their own name in a group. */
const own = (text: string, datetime: string, plain = false) => html`
	<nldd-message author=${plain ? 'Sanne Visser' : 'Jij'} datetime=${datetime} outgoing>
		${plain ? html`<nldd-avatar slot="avatar" name="Sanne Visser" decorative></nldd-avatar>` : nothing}
		<nldd-rich-text spacing="tight">
			<p>${text}</p>
		</nldd-rich-text>
	</nldd-message>
`;

const Template = ({ variant, accessibleLabel, hideAuthors, noAvatars, noScroll, loading }: Record<string, unknown>) => html`
	<nldd-message-list
		variant=${variant || nothing}
		style=${noScroll ? nothing : 'height: 480px'}
		accessible-label=${accessibleLabel}
		?hide-authors=${hideAuthors}
		?no-avatars=${noAvatars}
		?no-scroll=${noScroll}
		?loading=${loading}
	>
		<nldd-message-list-marker datetime=${daysAgo(1)} heading-level="2"></nldd-message-list-marker>
		${anouk('Hoi, ik heb een vraag over Aanvraag A-1042.', `${daysAgo(1)}T16:02`)}
		${anouk('Welke stukken heb je nog van mij nodig?', `${daysAgo(1)}T16:02`)}
		${own('De offerte van de dakisolatie en een foto van het dak.', `${daysAgo(1)}T16:10`, variant === 'plain')}
		${own('Een foto met je telefoon is goed genoeg.', `${daysAgo(1)}T16:10`, variant === 'plain')}
		<nldd-message-list-marker datetime=${daysAgo(0)} heading-level="2"></nldd-message-list-marker>
		${anouk('De offerte staat erbij.', `${daysAgo(0)}T09:14`)}
		<nldd-message-list-marker variant="new" heading-level="2"></nldd-message-list-marker>
		${anouk('En de foto ook. Kan team Uitvoering nu verder?', `${daysAgo(0)}T14:32`)}
	</nldd-message-list>
`;

export const Standaard = Template.bind({});

export const VariantPlain = {
	name: 'Variant plain',
	render: Template,
	args: { variant: 'plain', accessibleLabel: 'Gesprek van team Uitvoering' },
	parameters: {
		docs: { description: { story: 'Met `variant="plain"` op de lijst staan alle berichten zonder vlak onder hun afzender, voor een gesprek met een groep. Een bericht met een eigen `variant` wint daarvan.' } },
	},
};

export const MetHideAuthors = {
	name: 'Met hide-authors',
	render: Template,
	args: { hideAuthors: true },
	parameters: {
		docs: { description: { story: 'Met `hide-authors` staan er geen naam en avatar bij de bubbels, voor een gesprek met één persoon. Een schermlezer hoort de naam nog.' } },
	},
};

export const MetNoAvatars = {
	name: 'Met no-avatars',
	render: Template,
	args: { variant: 'plain', accessibleLabel: 'Gesprek van team Uitvoering', noAvatars: true },
	parameters: {
		docs: { description: { story: 'Met `no-avatars` staat er bij geen enkel bericht een avatar, en begint de tekst aan de rand. Voor een gesprek waarin de naam genoeg zegt, zoals met één persoon of één team. De tijd van een vervolgbericht staat bij hover in de hoek, bij de acties.' } },
	},
};

export const MetNoScroll = {
	name: 'Met no-scroll',
	render: Template,
	args: { variant: 'plain', noScroll: true, accessibleLabel: 'Berichten over Aanvraag A-1042' },
	parameters: {
		docs: { description: { story: 'Met `no-scroll` groeit de lijst met zijn berichten en scrolt de pagina, voor berichten op een pagina over iets anders. Hij groepeert nog en leest nieuwe berichten voor, maar heeft geen knop naar het nieuwste en vraagt bovenaan niet om oudere berichten.' } },
	},
};

let older = 0;

const loadOlder = (event: Event): void => {
	const list = event.target as NLDDMessageList;
	if (list.loading || older >= 3) return;
	list.loading = true;
	window.setTimeout(() => {
		older += 1;
		const first = list.firstElementChild;
		for (let i = 3; i > 0; i -= 1) {
			const message = document.createElement('nldd-message');
			message.setAttribute('author', i % 2 ? 'Anouk de Vries' : 'Jij');
			message.setAttribute('datetime', `${daysAgo(older + 1)}T10:0${4 - i}`);
			if (i % 2 === 0) message.setAttribute('outgoing', '');
			const avatar = i % 2 ? '<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>' : '';
			message.innerHTML = `${avatar}<nldd-rich-text spacing="tight"><p>Ouder bericht ${older}.${i}</p></nldd-rich-text>`;
			list.insertBefore(message, first);
		}
		list.loading = false;
	}, 800);
};

export const OudereBerichtenLaden = {
	name: 'Oudere berichten laden',
	render: () => {
		older = 0;
		return html`
			<nldd-message-list
				style="height: 360px"
				accessible-label="Gesprek met Anouk de Vries"
				@load-more=${loadOlder}
			>
				${Array.from({ length: 8 }, (_, i) => (i % 2 ? own : anouk)(`Bericht ${i + 1}`, `${daysAgo(1)}T10:0${i + 1}`))}
			</nldd-message-list>
		`;
	},
	parameters: {
		docs: { description: { story: 'Scroll naar boven: bij de bovenkant vuurt de lijst `load-more`, en ook als de berichten de lijst nog niet vullen. Zet `loading` aan, zet de oudere berichten voor het eerste, en zet `loading` weer uit. Het bericht dat je las blijft staan waar het stond.' } },
	},
};

const ask = (event: CustomEvent<{ value: string }>): void => {
	const composer = event.target as HTMLElement & { busy: boolean };
	// Sent while an answer comes in: this one stops it and asks at once.
	if (composer.busy) composer.dispatchEvent(new CustomEvent('stop'));
	const list = composer.closest('nldd-messenger')!.querySelector('nldd-message-list')!;
	const question = document.createElement('nldd-message');
	question.setAttribute('author', 'Jij');
	question.setAttribute('datetime', now());
	question.setAttribute('outgoing', '');
	question.append(fromTyped(event.detail.value));
	list.append(question);
	const answer = document.createElement('nldd-message') as NLDDMessage;
	answer.setAttribute('variant', 'plain');
	answer.setAttribute('author', 'Assistent');
	answer.setAttribute('datetime', now());
	answer.setAttribute('ai', '');
	answer.setAttribute('busy', '');
	answer.innerHTML = '<nldd-avatar slot="avatar" icon="ai" decorative></nldd-avatar>';
	list.append(answer);
	streamAnswer(answer, composer, 'Voor Aanvraag A-1042 ontbreekt nu niets meer. Team Uitvoering kan de aanvraag verder behandelen.');
};

const stop = (event: Event): void => {
	(event.target as HTMLElement & { busy: boolean }).busy = false;
};

export const MetEenAssistent = {
	name: 'Met een assistent',
	render: () => html`
		<nldd-messenger height="480px">
			<nldd-message-list accessible-label="Gesprek met de assistent">
				<nldd-message author="Jij" datetime=${`${daysAgo(0)}T09:12`} outgoing>
					<nldd-rich-text spacing="tight">
						<p>Welke stukken mist Aanvraag A-1042 nog?</p>
					</nldd-rich-text>
				</nldd-message>
				<nldd-message variant="plain" author="Assistent" datetime=${`${daysAgo(0)}T09:12`} ai>
					<nldd-avatar slot="avatar" icon="ai" decorative></nldd-avatar>
					<nldd-rich-text spacing="tight">
						<p>Er ontbreekt nog een foto van het dak. De offerte staat erbij.</p>
					</nldd-rich-text>
				</nldd-message>
			</nldd-message-list>
			<nldd-message-composer
				slot="footer"
				accessible-label="Vraag aan de assistent"
				placeholder="Stel een vraag"
				@send=${ask}
				@stop=${stop}
			></nldd-message-composer>
		</nldd-messenger>
	`,
	parameters: {
		docs: { description: { story: 'De vraag als bubbel, het antwoord `plain` met `ai`. Stel een vraag: het antwoord komt binnen met `busy`, de lijst blijft bij het nieuwste woord, en een schermlezer hoort het antwoord als het klaar is.' } },
	},
};
