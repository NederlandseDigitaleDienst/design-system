import { html, nothing, render } from 'lit';
import './message.js';
import '../message-list/message-list.js';
import '../message-quote/message-quote.js';
import '../../content/attachment/attachment.js';
import '../../content/avatar/avatar.js';
import '../../content/identity/identity.js';
import '../../content/text/text.js';
import '../../content/rich-text/rich-text.js';
import '../../actions/button/button.js';
import '../../actions/menu/menu.js';
import '../../layout/container/container.js';
import '../../layout/popover/popover.js';
import '../../layout/spacer/spacer.js';
import '../../navigation/link/link.js';
import '../../inputs/rich-text-editor/rich-text-editor.js';
import '../../actions/toolbar/toolbar.js';
import '../../inputs/segmented-control/segmented-control.js';
import { fromMarkdown } from '../../../patterns/message-text.js';
import { sampleImage } from '../../../sample-images.js';
import type { NLDDPopover } from '../../layout/popover/popover.js';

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
		continued: false,
		author: 'Anouk de Vries',
		authorHref: '',
		authorButton: false,
		authorInterestfor: '',
		authorRole: '',
		datetime: '2026-12-10T14:32',
		ai: false,
		errorText: '',
		actions: 'copy',
		reactionPopover: '',
		showActions: false,
		busyText: '',
		noCollapse: false,
		sendKey: 'enter',
		rating: undefined,
		busy: false,
		unsent: false,
		editing: false,
		edited: false,
		deleted: false,
	},
	argTypes: {
		variant: {
			options: ['(auto)', 'bubble', 'plain'],
			mapping: { '(auto)': undefined },
			table: { defaultValue: { summary: '(auto)' } },
			description: 'Met een eigen vlak, zoals in de berichtenapps, of zonder, onder de naam en de tijd. Leeg neemt hij die van de lijst over, en anders `bubble`',
		},
		outgoing: {
			description: 'Een bericht dat de gebruiker stuurde: als bubbel aan de eindkant, in de kleur die het thema ervoor zet',
		},
		continued: {
			description: 'Volgt op een bericht van dezelfde persoon: de avatar en de regel met naam en tijd vallen weg. De `nldd-message-list` zet dit zelf',
		},
		author: {
			description: 'Wie het bericht schreef. Staat erboven, en een schermlezer begint ermee',
		},
		authorHref: {
			name: 'author-href',
			description: 'Maakt van de naam een link, bijvoorbeeld naar het profiel van de auteur',
		},
		authorButton: {
			name: 'author-button',
			description: 'Maakt van de naam een knop die `author-click` verstuurt. Doet niets als `author-href` gezet is',
		},
		authorInterestfor: {
			name: 'author-interestfor',
			description: 'Id van een `nldd-popover` met wie de auteur is. Opent als je de naam aanwijst, focust of lang indrukt. Alleen bij een naam met `author-href` of `author-button`',
		},
		authorRole: {
			name: 'author-role',
			description: 'De rol van de auteur, zoals Beheerder of Medewerker: een tag naast de naam',
		},
		datetime: {
			description: 'Wanneer het bericht verstuurd is, als ISO-datum en -tijd; getoond als de tijd',
		},
		ai: {
			description: 'Het bericht is door AI geschreven. Toont een label naast de naam',
		},
		markdown: {
			description: 'De tekst van het bericht in Markdown, zoals de app hem bewaart. Bewerken begint ermee en kopiëren neemt hem over. Zonder maakt het bericht Markdown van de tekst in zijn slot',
		},
		errorText: {
			name: 'error-text',
			description: 'Wat er onder een bericht met `unsent` staat, zoals waarom het niet aankwam. Zonder staat er "Niet verstuurd"',
		},
		actions: {
			description: 'Wat je met het bericht kunt, gescheiden door spaties: `react`, `reply`, `copy`, `rate`, `retry`, `read-aloud`, `share`, `forward`, `edit`, `delete`',
		},
		reactionPopover: {
			name: 'reaction-popover',
			description: 'Id van een eigen `nldd-popover` die de knoppen om te reageren openen, in plaats van de zes emoji van het bericht',
		},
		showActions: {
			description: 'De acties in een rij onder het bericht, altijd in beeld, in plaats van ernaast bij hover en focus',
		},
		busyText: {
			name: 'busy-text',
			description: 'Zolang het bericht `busy` is: wat de assistent doet, naast de drie puntjes',
		},
		sendKey: {
			name: 'send-key',
			options: ['enter', 'mod-enter'],
			table: { defaultValue: { summary: 'enter' } },
			description: 'Welke toets verstuurt tijdens het bewerken (`editing`): `enter`, of `mod-enter` voor alleen Cmd/Ctrl+Enter. Zet hem gelijk aan die van je `nldd-message-composer`',
		},
		rating: {
			options: ['(geen)', 'good', 'bad'],
			mapping: { '(geen)': undefined },
			table: { defaultValue: { summary: '(geen)' } },
			description: 'Hoe het antwoord beoordeeld is met `rate`',
		},
		noCollapse: {
			name: 'no-collapse',
			description: 'Een lange tekst helemaal tonen, zonder "Toon meer"',
		},
		busy: {
			description: 'De tekst komt nog binnen. Er staan drie puntjes onder, de acties zijn verborgen en een schermlezer wacht tot de tekst af is',
		},
		unsent: {
			description: 'Het bericht is niet aangekomen. Dat staat eronder, met knoppen om het opnieuw te versturen, te bewerken of te verwijderen',
		},
		editing: {
			description: 'Maakt van het bericht een veld met de tekst erin, met "Bewaar" en "Annuleer" eronder. Aanzetten verplaatst de focus naar het veld',
		},
		edited: {
			description: 'Het bericht is na het versturen gewijzigd. Toont "Bewerkt" voor de tijd',
		},
		deleted: {
			description: 'Het bericht is verwijderd. Toont "Dit bericht is verwijderd" met de naam en de tijd, en verder niets. Haal de tekst ook uit de slot, want die blijft anders in de pagina staan',
		},
	},
};

const Template = ({
	variant,
	outgoing,
	continued,
	author,
	authorHref,
	authorButton,
	authorInterestfor,
	authorRole,
	datetime,
	ai,
	errorText,
	actions,
	reactionPopover,
	showActions,
	busyText,
	noCollapse,
	sendKey,
	rating,
	busy,
	unsent,
	editing,
	edited,
	deleted,
}: Record<string, unknown>) => html`
	<nldd-message
		variant=${variant || nothing}
		?outgoing=${outgoing}
		?continued=${continued}
		author=${author || nothing}
		author-href=${authorHref || nothing}
		?author-button=${authorButton}
		author-interestfor=${authorInterestfor || nothing}
		author-role=${authorRole || nothing}
		datetime=${datetime || nothing}
		?ai=${ai}
		error-text=${errorText || nothing}
		actions=${actions ?? nothing}
		reaction-popover=${reactionPopover || nothing}
		?show-actions=${showActions}
		busy-text=${busyText || nothing}
		?no-collapse=${noCollapse}
		send-key=${sendKey === 'enter' ? nothing : sendKey}
		rating=${rating || nothing}
		?busy=${busy}
		?unsent=${unsent}
		?editing=${editing}
		?edited=${edited}
		?deleted=${deleted}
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
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-message author="Jij" datetime="2026-12-10T14:33" outgoing>
			<nldd-rich-text spacing="tight">
				<p>Ja, graag. Dan kan team Uitvoering verder.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-message variant="plain" author="Bram Jansen" author-role="Beheerder" datetime="2026-12-10T14:35">
			<nldd-avatar slot="avatar" name="Bram Jansen" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Ik pak hem morgen op.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Een `bubble` van een ander staat aan de beginkant, een bubbel die je zelf stuurde (`outgoing`) aan de eindkant, in de kleur die het thema ervoor zet en zonder avatar. Een `plain` bericht staat altijd aan de beginkant, onder de naam en de tijd. Met `author-role` staat de rol van de auteur als tag naast de naam.' } },
	},
};

export const MetEenKlikbareNaam = {
	name: 'Met een klikbare naam',
	render: () => {
		const openProfile = (event: CustomEvent<{ anchor: HTMLElement }>) => {
			const message = event.currentTarget as HTMLElement;
			const profile = message.parentElement!.querySelector('#profiel-bram') as NLDDPopover;
			profile.anchorElement = event.detail.anchor;
			profile.toggle();
		};
		return html`
			<nldd-message
				author="Anouk de Vries"
				author-href="#profiel-anouk"
				author-interestfor="over-anouk"
				datetime="2026-12-10T14:32"
			>
				<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
				<nldd-rich-text spacing="tight">
					<p>De offerte voor de dakisolatie is binnen.</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-spacer size="12"></nldd-spacer>
			<nldd-message
				author="Bram Jansen"
				author-button
				datetime="2026-12-10T14:35"
				@author-click=${openProfile}
			>
				<nldd-avatar slot="avatar" name="Bram Jansen" decorative></nldd-avatar>
				<nldd-rich-text spacing="tight">
					<p>Ik pak hem morgen op.</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-popover id="over-anouk" accessible-label="Over Anouk de Vries">
				<nldd-container padding="16">
					<nldd-identity text="Anouk de Vries" supporting-text="Team Uitvoering"></nldd-identity>
				</nldd-container>
			</nldd-popover>
			<nldd-popover id="profiel-bram" accessible-label="Bram Jansen">
				<nldd-container padding="16">
					<nldd-identity text="Bram Jansen" supporting-text="Team Beleid"></nldd-identity>
					<nldd-spacer size="12"></nldd-spacer>
					<nldd-button text="Bericht sturen"></nldd-button>
				</nldd-container>
			</nldd-popover>
		`;
	},
	parameters: {
		docs: { description: { story: 'Met `author-href` is de naam een link en met `author-button` een knop, die `author-click` verstuurt. `author-interestfor` toont daarbij een popover als je de naam aanwijst of focust. Daarin staat alleen informatie; wat je kunt aanklikken, zet je in een popover die de knop opent.' } },
	},
};

export const MetActions = {
	name: 'Met actions',
	render: () => html`
		<nldd-message
			author="Anouk de Vries"
			datetime="2026-12-10T14:32"
			actions="react reply copy edit delete"
			reactions='[{"emoji": "🎉", "count": 2, "mine": true}, {"emoji": "👍", "count": 1}]'
		>
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Dossier D-318 is compleet.</p>
			</nldd-rich-text>
			<nldd-menu-item slot="menu" icon="flag" text="Markeer voor later"></nldd-menu-item>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Welke acties een bericht heeft, zet je in `actions`, de belangrijkste eerst; het bericht kiest het icoon en de tekst. Naast een bubbel is plek voor twee knoppen, in een `plain` bericht voor vier. Wat vooraan staat, krijgt een knop (`react`, `reply`, `copy` en `retry`), en is er meer, dan is de laatste plek een menu. `react` houdt altijd een plek. Ze verschijnen bij hover en focus, en op een touchscreen na een tik op het bericht. Een eigen actie is een `nldd-menu-item` in `menu`, boven Verwijderen. Emoji toevoegen opent zes emoji. Wat de app met een actie doet, staat in het patroon [Chat](/patronen/chat/).' } },
	},
};

export const MetReactions = {
	name: 'Met reactions',
	render: () => html`
		<nldd-message-list
			accessible-label="Gesprek met Anouk de Vries"
			hide-authors
		>
			<nldd-message
				author="Anouk de Vries"
				datetime="2026-12-10T14:32"
				actions="react reply copy"
				reactions='[{"emoji": "❤️", "count": 1, "mine": true}]'
			>
				<nldd-rich-text spacing="tight">
					<p>De offerte en de foto van het dak staan erbij.</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-message
				author="Jij"
				datetime="2026-12-10T14:35"
				outgoing
				actions="react reply copy"
				reactions='[{"emoji": "👍", "count": 1, "names": ["Anouk de Vries"]}]'
			>
				<nldd-rich-text spacing="tight">
					<p>Dank je. Dan kan team Uitvoering verder.</p>
				</nldd-rich-text>
			</nldd-message>
			<nldd-message
				author="Jij"
				datetime="2026-12-10T16:10"
				outgoing
				actions="react reply copy"
				reactions='[{"emoji": "🎉", "count": 2, "mine": true, "names": ["Anouk de Vries"]}]'
			>
				<nldd-rich-text spacing="tight">
					<p>Aanvraag A-1042 is afgerond.</p>
				</nldd-rich-text>
			</nldd-message>
		</nldd-message-list>
	`,
	parameters: {
		docs: { description: { story: 'De reacties staan in `reactions`. Onder een bubbel vallen ze over de rand, en staat het aantal er vanaf twee bij: in een gesprek tussen twee mensen zegt een 1 niets. Een `plain` bericht heeft het aantal altijd. Met `react` in `actions` is elke emoji een knop waarmee je meedoet of je reactie weghaalt, en opent de knop aan het eind zes emoji. Onder je eigen bubbel staat die knop niet, omdat je zelden op jezelf reageert; de knop naast de bubbel blijft. Een reactie van jezelf (`mine`) heeft een eigen kleur. Wie er reageerde, zie je bij hover en focus, met de namen uit `names`.' } },
	},
};

export const MetReactionsZonderReact = {
	name: 'Met reactions, zonder react',
	render: () => html`
		<nldd-message
			author="Anouk de Vries"
			datetime="2026-12-10T14:32"
			reactions='[{"emoji": "🎉", "count": 2, "mine": true, "names": ["Bram Jansen"]}, {"emoji": "👍", "count": 1, "names": ["Noor Bakker"]}]'
		>
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Dossier D-318 is compleet.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Staat `react` niet in `actions`, zoals in een gesprek dat gesloten is, dan opent een klik op een reactie wie hem gaf, met erboven dat reageren met emoji uit staat.' } },
	},
};

export const EenLangBericht = {
	name: 'Een lang bericht',
	render: () => html`
		<nldd-message author="Anouk de Vries" datetime="2026-12-10T14:32">
			<nldd-rich-text spacing="tight">
				${Array.from({ length: 16 }, () => html`<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus, posuere velit aliquet.</p>`)}
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Een tekst van meer dan twintig regels klapt in, met "Toon meer" eronder. Met `no-collapse` staat hij helemaal in beeld.' } },
	},
};

export const ToestandBusy = {
	name: 'Toestand busy',
	render: () => html`
		<nldd-message variant="plain" author="Assistent" ai busy busy-text="Raadpleegt het Handelsregister…">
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
		docs: { description: { story: 'Met `busy` komt het antwoord nog binnen. Er staan drie puntjes, onder de tekst die er al is, tot het klaar is. Met `busy-text` staat ernaast wat de assistent doet, zoals de bron die hij raadpleegt. Een schermlezer wacht op de tekst, en hoort het antwoord pas als het klaar is.' } },
	},
};

export const ToestandUnsent = {
	name: 'Toestand unsent',
	render: () => html`
		<nldd-message outgoing author="Jij" actions="copy reply" unsent>
			<nldd-rich-text spacing="tight">
				<p>Die doe ik morgen.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-spacer size="24"></nldd-spacer>
		<nldd-message variant="plain" author="Sanne Visser" actions="copy reply" unsent error-text="Niet verstuurd: geen verbinding">
			<nldd-avatar slot="avatar" name="Sanne Visser" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Die doe ik morgen.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Met `unsent` kwam het bericht niet aan. Het blijft staan, met "Niet verstuurd" eronder, of de reden uit `error-text`, en knoppen om het opnieuw te proberen, te bewerken of te verwijderen. Bewerken kan altijd, ook als `actions` geen `edit` heeft, want niemand heeft het bericht gelezen. De andere acties en de reacties zijn weg tot het aankomt.' } },
	},
};

/** What the app does: edit on `edit`, and put the saved text in the message. */
const startEditing = (event: Event) => {
	if ((event as CustomEvent<{ action: string }>).detail.action === 'edit') (event.currentTarget as HTMLElement).setAttribute('editing', '');
};
const saveEdit = (event: Event) => {
	const paragraph = (event.currentTarget as HTMLElement).querySelector('nldd-rich-text p');
	if (paragraph) paragraph.textContent = (event as CustomEvent<{ value: string }>).detail.value;
};

export const ToestandEditing = {
	name: 'Toestand editing',
	render: () => html`
		<nldd-message outgoing author="Jij" actions="copy edit delete" editing @action=${startEditing} @edit-save=${saveEdit}>
			<nldd-rich-text spacing="tight">
				<p>Die doe ik morgen.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-spacer size="24"></nldd-spacer>
		<nldd-message variant="plain" author="Sanne Visser" actions="copy edit delete" @action=${startEditing} @edit-save=${saveEdit}>
			<nldd-avatar slot="avatar" name="Sanne Visser" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Met `editing` wordt het bericht een veld met zijn tekst, op zijn eigen plek, met "Bewaar" en "Annuleer" eronder. Enter bewaart en vuurt `edit-save` met de tekst, Escape annuleert. Een bubbel geeft zijn vlak op, zodat het veld de breedte heeft. Bewerk het tweede bericht via zijn menu.' } },
	},
};

/** What the app does with an editor: the saved markdown as the text of the message. */
const saveMarkdown = (event: Event) => {
	const message = event.currentTarget as HTMLElement;
	message.querySelector(':scope > nldd-rich-text')!.replaceWith(fromMarkdown((event as CustomEvent<{ value: string }>).detail.value));
};

/** The editor an app puts in a message to edit it, with the toolbar of its
 *  composer in its own `toolbar` slot. */
const messageEditor = html`
	<nldd-rich-text-editor slot="editor">
		<nldd-toolbar
			slot="toolbar"
			accessible-label="Opmaak"
		>
			<nldd-toolbar-item slot="start">
				<nldd-segmented-control appearance="neutral-base" type="checkbox" variant="icon" accessible-label="Nadruk">
					<nldd-segmented-control-item rich-text-editor-command="bold" value="bold" text="Vet" shortcut="Ctrl+B" shortcut-mac="Cmd+B" icon="bold"></nldd-segmented-control-item>
					<nldd-segmented-control-item rich-text-editor-command="italic" value="italic" text="Cursief" shortcut="Ctrl+I" shortcut-mac="Cmd+I" icon="italic"></nldd-segmented-control-item>
				</nldd-segmented-control>
				<nldd-menu-group slot="overflow" text="Nadruk">
					<nldd-menu-item type="checkbox" rich-text-editor-command="bold" text="Vet" icon="bold"></nldd-menu-item>
					<nldd-menu-item type="checkbox" rich-text-editor-command="italic" text="Cursief" icon="italic"></nldd-menu-item>
				</nldd-menu-group>
			</nldd-toolbar-item>
		</nldd-toolbar>
	</nldd-rich-text-editor>
`;

/** Puts the editor in as the message turns `editing`, and takes it away after:
 *  an editor in every message makes a long conversation slow to draw. */
const startEditingWithEditor = (event: Event) => {
	const message = event.currentTarget as HTMLElement;
	if ((event as CustomEvent<{ action: string }>).detail.action !== 'edit') return;
	if (!message.querySelector(':scope > [slot="editor"]')) {
		const holder = document.createElement('div');
		render(messageEditor, holder);
		message.append(...holder.children);
	}
	message.setAttribute('editing', '');
};
const removeEditor = (event: Event) => {
	(event.currentTarget as HTMLElement).querySelector(':scope > [slot="editor"]')?.remove();
};
const saveMarkdownAndRemoveEditor = (event: Event) => {
	saveMarkdown(event);
	// An app that cancels to stay editing, as the save failed, keeps the editor.
	if (!event.defaultPrevented) removeEditor(event);
};

export const MetEenEditor = {
	name: 'Met een editor',
	render: () => html`
		<nldd-message variant="plain" author="Sanne Visser" actions="copy edit delete" editing @action=${startEditingWithEditor} @edit-save=${saveMarkdownAndRemoveEditor} @edit-cancel=${removeEditor}>
			<nldd-avatar slot="avatar" name="Sanne Visser" decorative></nldd-avatar>
			<nldd-rich-text spacing="tight">
				<p>Die doe ik <strong>morgen</strong>.</p>
			</nldd-rich-text>
			${messageEditor}
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Schrijft de composer met een `nldd-rich-text-editor`, zet er dan een in `editor` zodra het bericht `editing` wordt, en haal hem weg bij een `edit-save` die je niet annuleert en bij `edit-cancel`: een editor in elk bericht maakt een lang gesprek traag. Geef hem dezelfde werkbalk als de composer, in zijn eigen slot `toolbar`. Het bericht geeft die werkbalk de maat `sm`, zet de tekst erin als Markdown en bewerkt hem daar, in plaats van in het gewone veld: je bewerkt zoals je schreef. Bewaar of annuleer, en bewerk het bericht opnieuw via zijn menu.' } },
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
		<nldd-spacer size="12"></nldd-spacer>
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
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-message author="Anouk de Vries" datetime="2026-12-10T14:41">
			<nldd-avatar slot="avatar" name="Anouk de Vries" decorative></nldd-avatar>
			<nldd-attachment
				slot="attachments"
				text="Dak voorkant.jpg"
				src=${sampleImage('roof.svg')}
				alt="De voorkant van het dak, met rode pannen en een dakraam"
				href="#dak-voorkant"
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Dak achterkant.jpg"
				src=${sampleImage('roof.svg')}
				alt="De achterkant van het dak, met rode pannen en een schoorsteen"
				href="#dak-achterkant"
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Vlinder in de tuin.jpg"
				src=${sampleImage('butterfly-480.jpg')}
				alt="Een witte vlinder op een paarse bloem in de tuin"
				href="#vlinder-in-de-tuin"
			></nldd-attachment>
			<nldd-rich-text spacing="tight">
				<p>Nog drie foto's van buiten.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Bestanden en foto\'s staan als `nldd-attachment` in `attachments`, boven de tekst. Met `href` opent een klik het bestand. Meer foto\'s staan als tegels naast elkaar en lopen door op de volgende regel. Eén foto kan met `size="lg"` in zijn geheel. Een foto met `alt` heeft een ALT-knop, die de tekst in een popover toont. Tekst hoeft niet; zonder tekst is er ook niets om te kopiëren.' } },
	},
};

export const MetEenQuote = {
	name: 'Met een quote',
	render: () => html`
		<nldd-message author="Jij" datetime="2026-12-10T14:33" outgoing>
			<nldd-message-quote
				slot="quote"
				author="Anouk de Vries"
				text="De offerte voor de dakisolatie is binnen. Zal ik hem bij Aanvraag A-1042 zetten?"
			></nldd-message-quote>
			<nldd-rich-text spacing="tight">
				<p>Ja, graag. Dan kan team Uitvoering verder.</p>
			</nldd-rich-text>
		</nldd-message>
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-message variant="plain" author="Bram Jansen" datetime="2026-12-10T14:35">
			<nldd-avatar slot="avatar" name="Bram Jansen" decorative></nldd-avatar>
			<nldd-message-quote
				slot="quote"
				author="Anouk de Vries"
				text="De offerte voor de dakisolatie is binnen. Zal ik hem bij Aanvraag A-1042 zetten?"
			></nldd-message-quote>
			<nldd-rich-text spacing="tight">
				<p>Ik pak hem morgen op.</p>
			</nldd-rich-text>
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'Een `nldd-message-quote` in `slot="quote"` staat boven de tekst van het antwoord: in een bubbel op het vlak van de bubbel, in een `plain` bericht onder de naam en de tijd.' } },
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
		<nldd-spacer size="12"></nldd-spacer>
		<nldd-message variant="plain" author="Assistent" datetime="2026-12-10T14:40" ai actions="copy rate retry read-aloud share" show-actions>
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
		</nldd-message>
	`,
	parameters: {
		docs: { description: { story: 'De vraag als bubbel, het antwoord `plain` met `ai`: het label naast de naam zegt dat een AI het schreef. De bron staat in `footer`. Met `show-actions` staan de acties in een rij onder het antwoord en zijn ze altijd in beeld: vier knoppen, en een menu voor de rest. Met `rate` zijn dat twee duimen die ingedrukt blijven; het bericht houdt de keuze bij in `rating`.' } },
	},
};
