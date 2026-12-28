import { action } from 'storybook/actions';
import { html, nothing } from 'lit';
import './message-composer.js';
import '../../content/attachment/attachment.js';
import '../../inputs/rich-text-editor/rich-text-editor.js';
import '../../inputs/toggle-button/toggle-button.js';
import '../../actions/icon-button/icon-button.js';
import '../../actions/button/button.js';
import '../../layout/container/container.js';
import '../../actions/toolbar/toolbar.js';
import '../../actions/menu/menu.js';
import '../../inputs/segmented-control/segmented-control.js';
import { fromFile } from '../../../patterns/attachments.js';
import { sampleImage } from '../../../sample-images.js';
import type { NLDDMessageComposer } from './message-composer.js';

/**
 * `nldd-message-composer` is het veld waarin je een bericht schrijft, zoals in
 * een chat: de tekst, een verstuurknop en ruimte voor wat bij het bericht
 * hoort. Enter verstuurt, Shift+Enter begint een nieuwe regel. Zonder inhoud
 * heeft het een eigen tekstvak; zet er een `nldd-rich-text-editor` in voor
 * opmaak, mentions en een werkbalk.
 */
export default {
	title: 'Components/Messaging/Message Composer',
	component: 'nldd-message-composer',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/messaging/message-composer/message-composer.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		placeholder: 'Schrijf een bericht',
		helpText: '',
		errorText: '',
		attachable: false,
		accessibleLabel: 'Bericht',
		sendKey: 'enter',
		waiting: false,
		invalid: false,
		name: '',
		value: '',
		maxlength: undefined,
		accept: '',
		disabled: false,
	},
	argTypes: {
		placeholder: {
			description: 'Tekst in het lege veld, ook voor een `nldd-rich-text-editor` erin',
		},
		helpText: {
			name: 'help-text',
			description: 'Een regel onder het veld die blijft staan, zoals dat antwoorden fouten kunnen bevatten. Een schermlezer hoort hem één keer, bij het veld',
		},
		errorText: {
			name: 'error-text',
			description: 'Wat er mis is met de tekst, onder het veld zolang het `invalid` is',
		},
		attachable: {
			description: 'Bestanden toevoegen met een paperclip, door ze te slepen en door ze te plakken. Elk vuurt `attach`',
		},
		accessibleLabel: {
			name: 'accessible-label',
			description: 'Naam van het veld, ook voor een `nldd-rich-text-editor` erin. Nodig: een berichtveld heeft zelden een zichtbaar label',
		},
		noCollapse: {
			name: 'no-collapse',
			description: 'Houdt met een `nldd-rich-text-editor` de werkbalk en de knoppen in beeld, ook als het veld leeg is en geen focus heeft. Voor een veld dat niet onderaan een `nldd-messenger` staat',
		},
		sendKey: {
			name: 'send-key',
			options: ['enter', 'mod-enter'],
			table: { defaultValue: { summary: 'enter' } },
			description: 'Welke toets verstuurt: `enter`, of `mod-enter` voor alleen Cmd/Ctrl+Enter, zodat Enter een nieuwe regel begint. Zet hem ook op je `nldd-message`. Op een touchscreen verstuurt altijd de knop',
		},
		waiting: {
			description: 'Er komt een antwoord binnen: met een leeg veld wordt de verstuurknop een stopknop die `stop` vuurt. Wat je intussen schrijft, kun je versturen',
		},
		invalid: {
			description: 'De tekst haalt een controle van de app niet: de rand wordt rood, `error-text` verschijnt en er wordt niets verstuurd',
		},
		name: {
			description: 'Naam van het veld bij het versturen van een formulier',
		},
		value: {
			description: 'De tekst, met regeleinden. Met een `nldd-rich-text-editor` erin de markdown daarvan',
		},
		maxlength: {
			control: { type: 'number', min: 0 },
			description: 'Hoeveel tekens een bericht mag hebben. Typen gaat erna door; de telling staat er vanaf 80% en voorbij de grens wordt niets verstuurd',
		},
		accept: {
			description: 'De bestandstypen die de bestandskiezer van `attachable` aanbiedt, zoals `image/*,.pdf`',
		},
		disabled: {
			description: 'Uitgeschakeld, ook de editor en de knoppen in `start` en `end`',
		},
	},
};

const log = (event: Event): void => {
	action((event as CustomEvent).type)((event as CustomEvent).detail);
};

const dismiss = (event: Event) => {
	log(event);
	(event.target as HTMLElement).remove();
};

const attach = (event: Event) => {
	log(event);
	const composer = event.currentTarget as HTMLElement;
	const { files, alts } = (event as CustomEvent<{ files: File[]; alts: string[] }>).detail;
	files.forEach((file, index) => {
		const attachment = fromFile(file);
		if (alts[index]) attachment.setAttribute('alt', alts[index]);
		attachment.slot = 'attachments';
		composer.append(attachment);
	});
};

const openPicker = (event: Event) => {
	(event.target as HTMLElement).closest<NLDDMessageComposer>('nldd-message-composer')!.showAttachmentPicker();
};

const Template = ({
	placeholder,
	helpText,
	errorText,
	attachable,
	accessibleLabel,
	sendKey,
	waiting,
	invalid,
	name,
	value,
	maxlength,
	accept,
	disabled,
}: Record<string, unknown>) => html`
	<nldd-message-composer
		placeholder=${placeholder || nothing}
		help-text=${helpText || nothing}
		error-text=${errorText || nothing}
		?attachable=${attachable}
		accessible-label=${accessibleLabel || nothing}
		send-key=${sendKey === 'enter' ? nothing : sendKey}
		?waiting=${waiting}
		?invalid=${invalid}
		name=${name || nothing}
		.value=${value as string}
		maxlength=${maxlength ?? nothing}
		accept=${accept || nothing}
		?disabled=${disabled}
		@send=${log}
		@attach=${log}
		@stop=${log}
	></nldd-message-composer>
`;

export const Standaard = {
	render: Template,
};

export const MetSendKey = {
	name: 'Met send-key',
	render: () => html`
		<nldd-message-composer
			send-key="mod-enter"
			placeholder="Schrijf een bericht"
			accessible-label="Bericht"
			@send=${log}
		></nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `send-key="mod-enter"` verstuurt alleen Cmd+Enter of Ctrl+Enter, en begint Enter een nieuwe regel. Voor een app waarin mensen langere berichten schrijven, met alinea\'s en lijsten. Zet hem ook op je `nldd-message`, zodat bewerken met dezelfde toets gaat.',
			},
		},
	},
};

export const MetAttachable = {
	name: 'Met attachable',
	render: () => html`
		<nldd-message-composer
			placeholder="Schrijf een bericht"
			attachable
			accessible-label="Bericht"
			@attach=${attach}
			@send=${log}
			@dismiss=${dismiss}
		>
			<nldd-attachment
				slot="attachments"
				text="Foto van het dak.jpg"
				src=${sampleImage('roof.svg')}
				dismissible
				describable
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Offerte dakisolatie.pdf"
				supporting-text="240 kB"
				dismissible
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Situatietekening.pdf"
				supporting-text="1,2 MB"
				dismissible
				loading
			></nldd-attachment>
			<nldd-attachment
				slot="attachments"
				text="Dakkapel.jpg"
				error-text="Groter dan 10 MB"
				dismissible
				invalid
			></nldd-attachment>
		</nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `attachable` voeg je bestanden toe met de paperclip, door ze op het veld te slepen of door ze te plakken. Alle drie vuren ze `attach` met de bestanden; je app zet er een `nldd-attachment` voor in `attachments`. Passen ze niet naast elkaar, dan scrollt de rij opzij. Met een bijlage kan het bericht ook zonder tekst weg. Het kruisje vuurt `dismiss`, en je app haalt de bijlage weg. Een foto krijgt `describable`: met de ALT-knop schrijft de afzender wat erop staat.',
			},
		},
	},
};

export const ToestandWaiting = {
	name: 'Toestand waiting',
	render: () => html`
		<nldd-message-composer
			placeholder="Stel een vraag over je aanvraag"
			accessible-label="Vraag"
			waiting
			@send=${log}
			@stop=${(event: Event) => {
				log(event);
				(event.currentTarget as HTMLElement).removeAttribute('waiting');
			}}
		></nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Terwijl een antwoord binnenkomt, van een assistent of een proces, is de verstuurknop een stopknop zolang het veld leeg is. Wat je intussen schrijft, kun je versturen: de knop wordt dan weer een verstuurknop. De app kiest of het na het antwoord komt of het antwoord stopt. Hier zet de stopknop `waiting` uit.',
			},
		},
	},
};

export const MetHelpText = {
	name: 'Met help-text',
	render: () => html`
		<nldd-message-composer
			placeholder="Stel een vraag over je aanvraag"
			accessible-label="Vraag"
			@send=${log}
		>
			<nldd-text slot="help-text">
				<p>Antwoorden kunnen fouten bevatten. <a href="#">Lees hoe de assistent werkt</a></p>
			</nldd-text>
		</nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een regel onder het veld die blijft staan, zoals dat antwoorden van een assistent fouten kunnen bevatten. Met een link zet je een `nldd-text` in het slot `help-text`; anders is het attribuut genoeg.',
			},
		},
	},
};

export const ToestandInvalid = {
	name: 'Toestand invalid',
	render: () => html`
		<nldd-message-composer
			placeholder="Schrijf een bericht"
			accessible-label="Bericht"
			invalid
			error-text="Haal het burgerservicenummer uit je bericht"
			.value=${'Mijn nummer is 123456789'}
			@send=${log}
			@input=${(event: Event) => (event.currentTarget as HTMLElement).removeAttribute('invalid')}
		></nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `invalid` haalt de tekst een controle van de app niet. De rand wordt rood en `error-text` staat onder het veld. De knop verstuurt niets tot de app `invalid` weghaalt, hier zodra je de tekst aanpast.',
			},
		},
	},
};

export const MetMaxlength = {
	name: 'Met maxlength',
	render: () => html`
		<nldd-message-composer
			placeholder="Schrijf een bericht"
			accessible-label="Bericht"
			maxlength="60"
			.value=${'Ik stuur de offerte voor de dakisolatie morgen op, samen met'}
			@send=${log}
		></nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met `maxlength` verschijnt de telling onder het veld vanaf 80% van de grens. Je kunt verder typen, zodat je niets kwijtraakt bij plakken. Voorbij de grens wordt de telling en de rand rood en verstuurt de knop niets.',
			},
		},
	},
};

export const MetKnoppen = {
	render: () => html`
		<nldd-message-composer
			placeholder="Schrijf een bericht"
			attachable
			accessible-label="Bericht"
			@attach=${attach}
			@dismiss=${dismiss}
			@send=${log}
		>
			<nldd-icon-button
				slot="attachment-action"
				appearance="neutral-transparent"
				icon="plus"
				text="Toevoegen"
				tooltip-timing="never"
			>
				<nldd-menu
					slot="popup"
					placement="top-start"
				>
					<nldd-menu-item
						text="Bestand toevoegen"
						icon="paperclip"
						@select=${openPicker}
					></nldd-menu-item>
					<nldd-menu-item
						text="Foto maken"
						icon="photo-camera"
					></nldd-menu-item>
				</nldd-menu>
			</nldd-icon-button>
			<nldd-toggle-button
				slot="end"
				appearance="neutral-base"
				variant="icon"
				icon="microphone"
				selected-icon="microphone-on"
				accessible-label="Dicteer"
			></nldd-toggle-button>
		</nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Knoppen in `attachment-action` en `end` staan binnen de rand, op de maat die de composer ze geeft. Voor `start` geldt hetzelfde. De verstuurknop verschijnt zodra je typt, als laatste; wat in `end` staat schuift dan voor hem op. Past de tekst niet meer op één regel, dan krijgt hij de volle breedte en staan de knoppen eronder. De plus is een eigen knop met een menu in `attachment-action`: hij komt op de plek van de paperclip van `attachable`, en "Bestand toevoegen" roept `showAttachmentPicker()` aan.',
			},
		},
	},
};

const people = [
	{ id: 'u1', text: 'Bram Jansen' },
	{ id: 'u2', text: 'Anouk de Vries' },
	{ id: 'u3', text: 'Team Uitvoering' },
];
const findPeople = (query: string) => people.filter((person) => person.text.toLowerCase().includes(query.toLowerCase()));

const formattingToolbar = html`
	<nldd-toolbar
		slot="formatting-toolbar"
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
		<nldd-toolbar-item slot="start">
			<nldd-toggle-button appearance="neutral-base" rich-text-editor-command="inlineCode" variant="icon" icon="code" accessible-label="Code" shortcut="Ctrl+E" shortcut-mac="Cmd+E"></nldd-toggle-button>
			<nldd-menu-item slot="overflow" type="checkbox" rich-text-editor-command="inlineCode" text="Code" icon="code"></nldd-menu-item>
		</nldd-toolbar-item>
		<nldd-toolbar-item slot="start">
			<nldd-toggle-button appearance="neutral-base" rich-text-editor-command="link" variant="icon" icon="link" accessible-label="Link" shortcut="Ctrl+K" shortcut-mac="Cmd+K"></nldd-toggle-button>
			<nldd-menu-item slot="overflow" type="checkbox" rich-text-editor-command="link" text="Link" icon="link"></nldd-menu-item>
		</nldd-toolbar-item>
		<nldd-toolbar-item slot="start">
			<nldd-toggle-button appearance="neutral-base" rich-text-editor-command="bulletList" variant="icon" icon="bullet-list" accessible-label="Opsomming"></nldd-toggle-button>
			<nldd-menu-item slot="overflow" type="checkbox" rich-text-editor-command="bulletList" text="Opsomming" icon="bullet-list"></nldd-menu-item>
		</nldd-toolbar-item>
	</nldd-toolbar>
`;

const editorComposer = (noCollapse: boolean) => html`
	<nldd-message-composer
		placeholder="Schrijf een bericht aan team Uitvoering"
		attachable
		accessible-label="Bericht"
		?no-collapse=${noCollapse}
		@attach=${attach}
		@dismiss=${dismiss}
		@send=${log}
	>
		<nldd-rich-text-editor .mentionSource=${findPeople}></nldd-rich-text-editor>
		${formattingToolbar}
		<nldd-icon-button
			slot="attachment-action"
			appearance="neutral-transparent"
			icon="plus"
			text="Toevoegen"
			tooltip-timing="never"
		>
			<nldd-menu
				slot="popup"
				placement="top-start"
			>
				<nldd-menu-item
					text="Bestand toevoegen"
					icon="paperclip"
					@select=${openPicker}
				></nldd-menu-item>
				<nldd-menu-item
					text="Foto toevoegen"
					icon="photo"
				></nldd-menu-item>
				<nldd-menu-item
					text="Foto maken"
					icon="photo-camera"
				></nldd-menu-item>
			</nldd-menu>
		</nldd-icon-button>
		<nldd-toggle-button
			slot="end"
			appearance="neutral-base"
			variant="icon"
			icon="microphone"
			selected-icon="microphone-on"
			accessible-label="Dicteer"
		></nldd-toggle-button>
	</nldd-message-composer>
`;

const editorSendOnlyComposer = (noCollapse: boolean) => html`
	<nldd-message-composer
		placeholder="Schrijf een bericht aan team Uitvoering"
		accessible-label="Bericht"
		?no-collapse=${noCollapse}
		@send=${log}
	>
		<nldd-rich-text-editor .mentionSource=${findPeople}></nldd-rich-text-editor>
		${formattingToolbar}
	</nldd-message-composer>
`;

export const MetEenEditor = {
	name: 'Met een editor',
	render: () => html`
		${editorComposer(false)}
		<nldd-spacer size="24"></nldd-spacer>
		${editorSendOnlyComposer(false)}
		<nldd-spacer size="24"></nldd-spacer>
		${editorComposer(true)}
		<nldd-spacer size="24"></nldd-spacer>
		${editorSendOnlyComposer(true)}
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met een `nldd-rich-text-editor` erin krijg je opmaak, een werkbalk en `@`-mentions. De composer maakt de editor `embedded`, zet `enter-sends` aan en geeft hem zijn label en placeholder. De werkbalk staat in `formatting-toolbar` van de composer, op maat sm boven de tekst, en de composer koppelt hem aan de editor. Met tekst, of zodra de focus in de tekst komt, krijgt de tekst de volle breedte en staan de knoppen in een rij eronder; de plus en de microfoon klappen hem niet open. Vet en Cursief staan samen in een segmented control. Met `neutral-base` vallen de knoppen van de werkbalk minder op dan de verstuurknop. Leeg en zonder focus laat de composer de werkbalk weg en is hij één rij, zoals zonder editor. De tweede heeft alleen een verstuurknop: de tekst staat dan naast de knop tot hij daar zou scrollen. De onderste twee hebben `no-collapse` en blijven open, ook leeg en zonder focus: voor een composer die niet onderaan staat. Enter verstuurt; in een codeblok of een open lijst met suggesties doet Enter wat het daar altijd doet, en Shift+Enter zet een lijst voort.',
			},
		},
	},
};

export const MetSuggesties = {
	render: () => html`
		<nldd-message-composer
			placeholder="Stel een vraag over je aanvraag"
			accessible-label="Vraag"
			@send=${log}
		>
			<nldd-container
				slot="top"
				layout="wrap"
				gap="4"
			>
				<nldd-button
					appearance="secondary"
					size="sm"
					text="Wat is de status van A-1042?"
				></nldd-button>
				<nldd-button
					appearance="secondary"
					size="sm"
					text="Welke stukken mis ik nog?"
				></nldd-button>
			</nldd-container>
		</nldd-message-composer>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Wat bij het bericht hoort dat je schrijft, staat in `top`: het bericht waarop je reageert, of suggesties voor een vraag. Zet suggesties in een `nldd-container` met `layout="wrap"`: zo blijven ze links staan en gaan ze door op de volgende regel, hoeveel het er ook zijn.',
			},
		},
	},
};
