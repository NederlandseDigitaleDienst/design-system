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
	},
	argTypes: {
		color: { description: 'Kleur van de lijn en het label' },
		text: { description: 'Label in het midden van de lijn' },
	},
};

const Template = ({ color, text }: Record<string, unknown>) => html`
	<nldd-text text="Inhoud boven de scheidingslijn."></nldd-text>
	<nldd-divider
		color=${color || nothing}
		text=${text || nothing}
	></nldd-divider>
	<nldd-text text="Inhoud onder de scheidingslijn."></nldd-text>
`;

export const Standaard = Template.bind({});

export const KleurAccent = {
	name: 'Kleur accent',
	render: Template,
	args: { color: 'accent', text: 'Nieuw' },
	parameters: {
		docs: { description: { story: 'Voor een plek die aandacht vraagt, zoals waar de nieuwe berichten beginnen in een `nldd-message-list`.' } },
	},
};

export const MetEenLabel = {
	name: 'Met een label',
	render: Template,
	args: { text: 'of' },
	parameters: {
		docs: { description: { story: 'Met `text` staat er een label in de lijn. Het is gewone tekst en geen kop: gebruik een `nldd-title` als er een sectie met een eigen kop begint.' } },
	},
};
