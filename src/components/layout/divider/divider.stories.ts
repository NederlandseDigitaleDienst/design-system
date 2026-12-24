import { html, nothing } from 'lit';
import './divider.js';
import '../../content/text/text.js';

/**
 * `nldd-divider` is een scheidingslijn die secties van inhoud visueel van elkaar scheidt.
 * De scheidingslijn loopt altijd horizontaal en past zich aan de breedte van zijn container aan.
 *
 * ## Gebruik
 * ```html
 * <nldd-divider></nldd-divider>
 * <nldd-divider text="of"></nldd-divider>
 * <nldd-divider text="Afgerond" heading-level="2"></nldd-divider>
 * ```
 */
export default {
	title: 'Components/Layout/Divider',
	component: 'nldd-divider',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/layout/divider/divider.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		color: 'neutral',
		text: '',
		headingLevel: undefined,
	},
	argTypes: {
		color: { description: 'Kleur van de lijn en het label' },
		text: { description: 'Label in het midden van de lijn' },
		headingLevel: {
			name: 'heading-level',
			control: 'select',
			options: ['(geen)', 1, 2, 3, 4, 5, 6],
			mapping: { '(geen)': undefined },
			description: 'Rendert het label als h1–h6, voor een label dat benoemt wat erna komt. Zonder is het gewone tekst',
			table: { defaultValue: { summary: '(geen)' } },
		},
	},
};

const Template = ({ color, text, headingLevel }: Record<string, unknown>) => html`
	<nldd-text text="Inhoud boven de scheidingslijn."></nldd-text>
	<nldd-divider
		color=${color || nothing}
		text=${text || nothing}
		heading-level=${headingLevel ?? nothing}
	></nldd-divider>
	<nldd-text text="Inhoud onder de scheidingslijn."></nldd-text>
`;

export const Standaard = Template.bind({});

export const KleurAccent = {
	name: 'Kleur accent',
	render: Template,
	args: { color: 'accent', text: 'Te doen', headingLevel: 2 },
	parameters: {
		docs: { description: { story: 'Voor een plek die aandacht vraagt, zoals wat nog te doen is. Tussen de berichten van een `nldd-message-list` staat "Nieuw" in een `nldd-message-list-marker`.' } },
	},
};

export const MetEenLabel = {
	name: 'Met een label',
	render: Template,
	args: { text: 'of' },
	parameters: {
		docs: { description: { story: 'Met `text` staat er een label in de lijn. "Of" benoemt niets, dus het blijft gewone tekst.' } },
	},
};

export const AlsKop = {
	name: 'Als kop',
	render: Template,
	args: { text: 'Afgerond', headingLevel: 2 },
	parameters: {
		docs: { description: { story: 'Een label dat benoemt wat erna komt, zoals "Afgerond" boven wat klaar is, is een kop. Met `heading-level` springt een schermlezer ernaartoe. Het ziet er hetzelfde uit.' } },
	},
};
