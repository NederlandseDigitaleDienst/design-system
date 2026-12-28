import { action } from 'storybook/actions';
import { html } from 'lit';
import './top-title-bar.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../../layout/page/page.js';
import '../../layout/page-sections/simple-section/simple-section.js';
import '../../content/title/title.js';

/**
 * `nldd-top-title-bar` is de werkbalk van een pagina of container.
 * Hij toont een titel en optionele navigatie- en actieknoppen.
 *
 * ## Gebruik
 * ```html
 * <nldd-top-title-bar text="Paginatitel"></nldd-top-title-bar>
 * ```
 */
export default {
	title: 'Components/Navigation/Top Title Bar',
	component: 'nldd-top-title-bar',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/navigation/top-title-bar/top-title-bar.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		text: {
			control: 'text',
			description: 'Tekst weergegeven in de werkbalk (compact stand)',
		},
		supportingText: {
			control: 'text',
			name: 'supporting-text',
			description: 'Optionele ondersteunende tekst in de werkbalk (compact stand)',
		},
		headingLevel: {
			name: 'heading-level',
			description: 'Kopniveau van de titel. Kies een lager niveau als de balk niet boven aan de pagina staat, zoals in een pane naast inhoud met een eigen h1',
		},
		backText: {
			control: 'text',
			name: 'back-text',
			description: 'Tekst voor de terugknop; weglaten verbergt de knop',
		},
		backHref: {
			control: 'text',
			name: 'back-href',
			description: 'Wanneer ingesteld rendert de terugknop als ankerlink',
		},
		backInPane: {
			control: 'boolean',
			name: 'back-in-pane',
			description: 'De terugknop gaat naar een vorige pagina in hetzelfde paneel van een `nldd-navigation-split-view`, en blijft daar altijd staan',
			table: { defaultValue: { summary: 'false' } },
		},
		dismissText: {
			control: 'text',
			name: 'dismiss-text',
			description: "Tekst voor de sluitknop: 'Sluit', 'Annuleer' of 'Klaar'",
		},
		collapseAnchor: {
			control: 'text',
			name: 'collapse-anchor',
			description: 'ID van het ankerelement in de pagina-inhoud',
		},
	},
	args: {
		text: 'Aanvragen',
		supportingText: '',
		backText: '',
		backHref: '',
		backInPane: false,
		dismissText: '',
		collapseAnchor: '',
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-page
		background="tinted"
		style="height: 120px;"
	>
		<nldd-top-title-bar
			slot="header"
			text=${args.text}
			supporting-text=${args.supportingText}
			back-text=${args.backText}
			back-href=${args.backHref}
			?back-in-pane=${args.backInPane}
			dismiss-text=${args.dismissText}
			collapse-anchor=${args.collapseAnchor}
			@back=${action('back')}
			@dismiss=${action('dismiss')}
		></nldd-top-title-bar>
	</nldd-page>
`;

export const Standaard = {
	render: Template,
	args: { text: 'Aanvragen' },
};

export const MetTerugknop = {
	render: Template,
	args: { text: 'Aanvraag A-1042', backText: 'Aanvragen' },
	parameters: {
		docs: {
			description: {
				story: 'In de standaard stand wordt de terugknop als tekstknop weergegeven.',
			},
	},
},
};

export const Compact = {
	render: () => html`
	<nldd-page
		background="tinted"
		style="height: 120px;"
	>
		<nldd-top-title-bar
			class="is-compact"
			slot="header"
			text="Aanvraag A-1042"
			back-text="Aanvragen"
			dismiss-text="Sluit"
			@back=${action('back')}
			@dismiss=${action('dismiss')}
		></nldd-top-title-bar>
	</nldd-page>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Compacte stand via de <code>is-compact</code>-klasse: icoonknop, scheider en werkbalktitel.',
			},
	},
},
};

/**
 * De sluitknop zegt wat sluiten doet: "Sluit", "Annuleer" of "Klaar".
 */
export const MetSluitknop = {
	render: Template,
	args: { text: 'Wijziging doorgeven', dismissText: 'Sluit' },
};

export const MetBeideKnoppen = {
	render: Template,
	args: { text: 'Aanvraag A-1042', backText: 'Aanvragen', dismissText: 'Annuleer' },
};

export const MetSubtitel = {
	render: Template,
	args: {
		text: 'Aanvraag A-1042',
		supportingText: 'Dakisolatie, in behandeling',
		backText: 'Aanvragen',
		dismissText: 'Sluit',
	},
};

export const MetWerkbalkActies = {
	render: () => html`
	<nldd-page
		background="tinted"
		style="height: 120px;"
	>
		<nldd-top-title-bar
			slot="header"
			text="Aanvraag A-1042"
			back-text="Aanvragen"
			dismiss-text="Sluit"
		>
			<nldd-icon-button
				slot="toolbar"
				appearance="accent-transparent"
				icon="share"
				text="Delen"
			></nldd-icon-button>
			<nldd-icon-button
				slot="toolbar"
				appearance="accent-transparent"
				icon="edit"
				text="Bewerken"
			></nldd-icon-button>
		</nldd-top-title-bar>
	</nldd-page>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Extra knoppen via de <code>toolbar</code>-slot.',
			},
	},
},
};

export const MetTitelAnker = {
	render: () => html`
	<nldd-page
		background="tinted"
		sticky-header
		style="height: 400px;"
	>
		<nldd-top-title-bar
			slot="header"
			text="Aanvraag A-1042"
			back-text="Aanvragen"
			dismiss-text="Sluit"
			collapse-anchor="page-title-bar"
			@back=${action('back')}
			@dismiss=${action('dismiss')}
		></nldd-top-title-bar>
		<nldd-simple-section>
			<nldd-title
				id="page-title-bar"
				size="display-2"
				text="Aanvraag A-1042"
				supporting-text="Scroll omlaag om te zien hoe de compacte stand wordt geactiveerd."
				heading-level="1"
			></nldd-title>
			<div style="height: 600px;"></div>
		</nldd-simple-section>
	</nldd-page>
`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Met <code>collapse-anchor</code> op het id van de titel in de inhoud schakelt de balk naar de compacte stand zodra die titel onder de balk schuift.',
			},
	},
},
};

export const MetTitelAnkerZonderActies = {
	render: () => html`
	<nldd-page
		background="tinted"
		sticky-header
		style="height: 400px;"
	>
		<nldd-top-title-bar
			slot="header"
			text="Aanvraag A-1042"
			collapse-anchor="page-title-bar-2"
			@back=${action('back')}
			@dismiss=${action('dismiss')}
		></nldd-top-title-bar>
		<nldd-simple-section>
			<nldd-title
				id="page-title-bar-2"
				size="display-2"
				text="Aanvraag A-1042"
				supporting-text="Zonder terugknop of sluitknop."
				heading-level="1"
			></nldd-title>
			<div style="height: 600px;"></div>
		</nldd-simple-section>
	</nldd-page>
`,
	parameters: {
		controls: { disable: true },
	},
};
