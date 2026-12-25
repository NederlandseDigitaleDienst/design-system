import { html, nothing } from 'lit';
import { action } from 'storybook/actions';
import './attachment.js';
import '../../layout/container/container.js';
import '../../layout/box/box.js';
import { sampleImage } from '../../../sample-images.js';

const IMAGE = sampleImage('butterfly-480.jpg');

/**
 * `nldd-attachment` toont een bestand of een afbeelding die bij iets anders
 * hoort, zoals een bericht. Met `src` is het een vierkant met een preview, en
 * de bestandsnaam in een tooltip. Zonder `src` is het een breder vlak met het
 * icoon van het formaat, de naam en `supporting-text`, zoals de grootte.
 */
export default {
	title: 'Components/Content/Attachment',
	component: 'nldd-attachment',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/attachment/attachment.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		background: 'tinted',
		size: 'md',
		text: 'Offerte dakisolatie.pdf',
		supportingText: '240 kB',
		errorText: '',
		src: '',
		alt: '',
		dismissible: false,
		describable: false,
		retryable: false,
		loading: false,
		progress: undefined,
		invalid: false,
		href: '',
		target: '',
		download: '',
	},
	argTypes: {
		background: {
			description: 'Het vlak van de tegel, met de rand die erbij hoort: `tinted` op een base vlak, `base` op een tinted vlak. In een `nldd-message` zet het bericht dit zelf.',
		},
		size: {
			description: 'Grootte van een afbeelding: een vierkant vlak (`md`) of de hele afbeelding (`lg`). Op een bestand doet het niets.',
		},
		text: {
			description: 'Bestandsnaam met extensie. Het icoon volgt eruit.',
		},
		supportingText: {
			name: 'supporting-text',
			description: 'Tweede regel onder de naam van een bestand, zoals de grootte. Bij een afbeelding volgt hij de naam in de tooltip',
		},
		errorText: {
			name: 'error-text',
			description: 'Waarom het niet lukte, met `invalid`',
		},
		src: {
			description: 'Afbeelding voor de preview. Kan de browser hem niet tonen, dan krijgt hij het vlak van een bestand.',
		},
		alt: {
			description: 'Wat de preview laat zien, voor een schermlezer. Zonder `alt` hoort die de bestandsnaam.',
		},
		dismissible: {
			description: 'Kruisje dat `dismiss` afvuurt',
		},
		describable: {
			description: 'ALT-knop op een afbeelding, die een sheet opent om de `alt` te schrijven, en `describe` afvuurt',
		},
		retryable: {
			description: '"Probeer opnieuw" achter de reden, een knop die `retry` afvuurt, alleen met `invalid`',
		},
		loading: {
			description: 'Het bestand wordt geüpload',
		},
		progress: {
			control: { type: 'number', min: 0, max: 100 },
			description: 'Hoever het uploaden is, van 0 tot 100, met `loading`. Zonder waarde draait de cirkel',
		},
		invalid: {
			description: 'Het uploaden is mislukt, of het bestand mag niet',
		},
		href: {
			description: 'Waar een klik heen gaat: het bestand zelf',
		},
		target: {
			description: 'Doel van de link, zoals `_blank`',
		},
		download: {
			description: 'Bewaart het bestand in plaats van het te openen, alleen met `href`. De waarde is de bestandsnaam; zonder waarde neemt de browser die uit de URL',
		},
	},
};

const Template = ({
	background,
	size,
	text,
	supportingText,
	errorText,
	src,
	alt,
	dismissible,
	describable,
	retryable,
	loading,
	progress,
	invalid,
	href,
	target,
	download,
}: Record<string, any>) => html`
	<nldd-attachment
		background=${background || nothing}
		size=${size || nothing}
		text=${text}
		supporting-text=${supportingText || nothing}
		error-text=${errorText || nothing}
		src=${src || nothing}
		alt=${alt || nothing}
		?dismissible=${dismissible}
		?describable=${describable}
		?retryable=${retryable}
		?loading=${loading}
		progress=${progress ?? nothing}
		?invalid=${invalid}
		href=${href || nothing}
		target=${target || nothing}
		download=${download || nothing}
		@dismiss=${action('dismiss')}
		@retry=${action('retry')}
		@describe=${action('describe')}
	></nldd-attachment>
`;

export const Standaard = {
	render: Template,
};

/** Op een tinted vlak, zoals de bubbel van een bericht, is de tegel base. */
export const AchtergrondBase = {
	name: 'Achtergrond base',
	render: (args: Record<string, any>) => html`
		<nldd-box background="tinted">
			<nldd-container padding="16">
				${Template(args)}
			</nldd-container>
		</nldd-box>
	`,
	args: { background: 'base' },
};

/** Voor één afbeelding in een bericht: de hele afbeelding, tot 320 bij 240 pixels. */
export const GrootteLg = {
	name: 'Grootte lg',
	render: Template,
	args: { size: 'lg', text: 'Vlinder.jpg', src: IMAGE, alt: 'Een witte vlinder op een paarse bloem' },
};

/** De preview is bijgesneden tot een vierkant. Wijs hem aan voor een tooltip met de naam en de grootte. */
export const Afbeelding = {
	render: Template,
	args: { text: 'Vlinder.jpg', src: IMAGE, alt: 'Een witte vlinder op een paarse bloem' },
};

/** Het kruisje staat in het vlak zelf en blijft in beeld, ook op een touchscreen. */
export const MetDismissible = {
	name: 'Met dismissible',
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="8"
			list
		>
			<nldd-attachment
				text="Vlinder.jpg"
				src=${IMAGE}
				dismissible
				@dismiss=${action('dismiss')}
			></nldd-attachment>
			<nldd-attachment
				text="Offerte dakisolatie.pdf"
				supporting-text="240 kB"
				dismissible
				@dismiss=${action('dismiss')}
			></nldd-attachment>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * De ALT-knop opent een sheet met de afbeelding en een veld voor wat erop
 * staat. Na bewaren heeft de knop een vinkje, zoals bij de tweede.
 */
export const MetDescribable = {
	name: 'Met describable',
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="8"
			list
		>
			<nldd-attachment
				text="Vlinder.jpg"
				src=${IMAGE}
				dismissible
				describable
				@dismiss=${action('dismiss')}
				@describe=${action('describe')}
			></nldd-attachment>
			<nldd-attachment
				text="Vlinder.jpg"
				src=${IMAGE}
				alt="Een witte vlinder op een paarse bloem"
				dismissible
				describable
				@dismiss=${action('dismiss')}
				@describe=${action('describe')}
			></nldd-attachment>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const ToestandLoading = {
	name: 'Toestand loading',
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="8"
			list
		>
			<nldd-attachment
				text="Vlinder.jpg"
				src=${IMAGE}
				dismissible
				loading
				progress="40"
				@dismiss=${action('dismiss')}
			></nldd-attachment>
			<nldd-attachment
				text="Offerte dakisolatie.pdf"
				supporting-text="240 kB"
				dismissible
				loading
				@dismiss=${action('dismiss')}
			></nldd-attachment>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Weet je hoever het uploaden is, zet dat dan in `progress` en de cirkel loopt vol, zoals bij de afbeelding. Zonder `progress` draait hij, zoals bij de pdf.',
			},
		},
	},
};

/** Ook een afbeelding krijgt dan het brede vlak, zodat je leest wat er misging. */
export const ToestandInvalid = {
	name: 'Toestand invalid',
	render: Template,
	args: { text: 'Vlinder.jpg', src: IMAGE, dismissible: true, retryable: true, invalid: true },
};

/** Met `href` opent een klik het bestand. */
export const AlsLink = {
	name: 'Als link',
	render: Template,
	args: { text: 'Vlinder.jpg', src: IMAGE, alt: 'Een witte vlinder op een paarse bloem', href: IMAGE, target: '_blank' },
};

/** Het einde van de naam blijft in beeld, met de extensie. De hele naam staat in de tooltip. */
export const LangeNaam = {
	name: 'Lange naam',
	render: Template,
	args: { text: 'Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf', dismissible: true },
};

/** Een afbeelding die de browser niet kan tonen, krijgt het vlak van een bestand. */
export const ZonderPreview = {
	name: 'Afbeelding zonder preview',
	render: Template,
	args: { text: 'Foto van het dak.heic', supportingText: '2,1 MB', src: 'data:image/heic;base64,AAAA' },
};
