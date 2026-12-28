import { html, nothing } from 'lit';
import './code-editor.js';
import '../../layout/container/container.js';

const SAMPLE_YAML = `# wet_op_de_zorgtoeslag, artikel 2
$id: zorgtoeslagwet
articles:
  - number: '2'
    title: 'Recht op zorgtoeslag'
    is_active: true
    threshold: 32502`;

const SAMPLE_JSON = `{
  "lawId": "zorgtoeslagwet",
  "active": true,
  "threshold": 32502
}`;

/* A layout container owns the (responsive) space; this small bridge forwards
 * clicks on the container's own padding to the editor so clicking next to the
 * text still starts editing on the nearest line. */
const forwardClickToEditor = (event: PointerEvent) => {
	const container = event.currentTarget as HTMLElement;
	// Shadow retargeting: padding clicks have target === container; clicks in
	// the editor have target === the editor. Only forward the former.
	if (event.target !== container) return;
	event.preventDefault();
	const editor = container.querySelector('nldd-code-editor') as (HTMLElement & { focusFromPoint(x: number, y: number): void }) | null;
	editor?.focusFromPoint(event.clientX, event.clientY);
};

/**
 * `nldd-code-editor` is een tekstveld in monospace voor code, YAML, JSON en
 * andere technische inhoud. Hij hoort bij `nldd-code-viewer`, die dezelfde
 * inhoud alleen toont.
 */
export default {
	title: 'Components/Inputs/Code Editor',
	component: 'nldd-code-editor',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/inputs/code-editor/code-editor.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		resize: 'auto',
		rows: 6,
		placeholder: '',
		language: '',
		embedded: false,
		accessibleLabel: 'Code',
		lineNumbers: false,
		wrap: false,
		invalid: false,
		value: '',
		required: false,
		readonly: false,
		disabled: false,
	},
	argTypes: {
		resize: {
			control: 'select',
			options: ['none', 'vertical', 'auto'],
			description: 'Resize-gedrag. auto = groeit mee, vertical = slepen vanaf rows, none = vast.',
			table: { defaultValue: { summary: 'auto' } },
		},
		rows: {
			control: 'number',
			description: 'Minimale zichtbare regels (de vloer in elke resize-modus)',
			table: { defaultValue: { summary: 6 } },
		},
		placeholder: {
			control: 'text',
			description: 'Placeholder tekst',
		},
		language: {
			control: 'select',
			options: ['(geen)', 'yaml', 'json', 'javascript', 'typescript', 'css', 'html', 'xml', 'bash', 'markdown', 'rust', 'gherkin', 'toml', 'sql', 'python'],
			mapping: { '(geen)': '' },
			description: 'Grammatica voor syntax-highlighting (lazy geladen). Leeg = geen highlighting.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		embedded: {
			control: 'boolean',
			description: 'Zonder kader, vulling, padding en focusring, voor een editor in een eigen compositie die die zelf levert',
			table: { defaultValue: { summary: false } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Toegankelijk label',
			table: { defaultValue: { summary: 'Code' } },
		},
		accessibleDescription: {
			name: 'accessible-description',
			description: 'Beschrijving voor een schermlezer, gelezen na de naam, de rol en de toestand. Vervangt nooit de naam. Staat de tekst al op de pagina, gebruik dan `accessible-described-by`',
		},
		accessibleDescribedBy: {
			name: 'accessible-described-by',
			description: 'Id\'s van elementen op de pagina die dit veld beschrijven, gescheiden door spaties. Een schermlezer leest ze na de hulptekst en de foutmelding van een `nldd-form-field`. Gaat voor `accessible-description`',
		},
		lineNumbers: {
			name: 'line-numbers',
			control: 'boolean',
			description: 'Toon een regelnummer-gutter (klik een nummer om de caret naar die regel te zetten)',
			table: { defaultValue: { summary: false } },
		},
		wrap: {
			control: 'boolean',
			description: 'Wrap lange regels in plaats van horizontaal scrollen',
			table: { defaultValue: { summary: false } },
		},
		invalid: {
			control: 'boolean',
			description: 'Ongeldige staat. Wordt aangekondigd met aria-invalid; er wordt niets voor getekend.',
			table: { defaultValue: { summary: false } },
		},
		name: {
			description: 'Naam waaronder de code in het formulier wordt meegestuurd',
		},
		inputId: {
			name: 'input-id',
			description: 'Zet het id op het bewerkbare element. Een `nldd-form-field` doet dit vanzelf',
		},
		value: {
			control: 'text',
			description: 'De inhoud van het veld',
		},
		required: {
			control: 'boolean',
			description: 'Verplichte staat.',
			table: { defaultValue: { summary: false } },
		},
		readonly: {
			control: 'boolean',
			description: 'Alleen-lezen staat (focusbaar en selecteerbaar, niet bewerkbaar)',
			table: { defaultValue: { summary: false } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde staat',
			table: { defaultValue: { summary: false } },
		},
	},
};

const Template = ({
	resize,
	rows,
	placeholder,
	language,
	embedded,
	accessibleLabel,
	lineNumbers,
	wrap,
	invalid,
	value,
	required,
	readonly,
	disabled,
}: Record<string, unknown>) => html`
	<nldd-code-editor
		resize=${resize as string}
		rows=${rows as number}
		placeholder=${placeholder || nothing}
		language=${language || nothing}
		?embedded=${embedded}
		accessible-label=${accessibleLabel || nothing}
		?line-numbers=${lineNumbers}
		?wrap=${wrap}
		?invalid=${invalid}
		.value=${value || ''}
		?required=${required}
		?readonly=${readonly}
		?disabled=${disabled}
	></nldd-code-editor>
`;

export const Standaard = {
	render: Template,
};

export const Embedded = {
	render: () => html`
		<nldd-code-editor
			embedded
			language="yaml"
			rows="8"
			.value=${SAMPLE_YAML}
			accessible-label="Code"
		></nldd-code-editor>
	`,
	parameters: {
		docs: {
			description: {
				story: 'Embedded heeft geen kader, focusring of eigen ruimte. Bij focus toont een prominente accent-caret waar je staat. Bedoeld om in een eigen compositie (bv. een message field) te plaatsen die zelf de chrome en focusbehandeling levert.',
			},
		},
	},
};

export const MetSyntaxkleuring = {
	render: () => html`
		<nldd-container gap="16">
			<nldd-code-editor
				language="yaml"
				rows="8"
				.value=${SAMPLE_YAML}
				accessible-label="YAML"
			></nldd-code-editor>
			<nldd-code-editor
				language="json"
				rows="6"
				.value=${SAMPLE_JSON}
				accessible-label="JSON"
			></nldd-code-editor>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MetRegelnummers = {
	render: () => html`
		<nldd-code-editor
			language="json"
			line-numbers
			rows="6"
			.value=${SAMPLE_JSON}
			accessible-label="Code"
		></nldd-code-editor>
	`,
	parameters: { controls: { disable: true } },
};

export const InEenContainer = {
	render: () => html`
		<nldd-container
			padding="24"
			@pointerdown=${forwardClickToEditor}
			style="background: var(--semantics-surfaces-tinted-background-color); border-radius: var(--primitives-corner-radius-lg); --context-background-color: var(--semantics-surfaces-tinted-background-color);"
		>
			<nldd-code-editor
				embedded
				language="yaml"
				rows="6"
				.value=${SAMPLE_YAML}
				accessible-label="Code"
			></nldd-code-editor>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Een generieke `nldd-container` bepaalt de (responsive) ruimte; een klein bruggetje stuurt kliks op de container-padding door naar de editor via `focusFromPoint()`. Klik in de rand rond de tekst en de caret springt naar de dichtstbijzijnde regel, zonder dat de editor zelf padding hoeft te beheren.',
			},
		},
	},
};

export const MetWrap = {
	render: () => html`
		<nldd-code-editor
			wrap
			rows="4"
			.value=${'function deeplyNestedFunctionWithAVeryLongNameThatExceedsTheTypicalContainerWidth(parameterOne, parameterTwo, parameterThree) { return parameterOne + parameterTwo + parameterThree; }'}
			accessible-label="Code"
		></nldd-code-editor>
	`,
	parameters: { controls: { disable: true } },
};

export const ToestandReadonly = {
	name: 'Toestand readonly',
	render: () => html`
		<nldd-code-editor
			language="json"
			readonly
			.value=${SAMPLE_JSON}
			accessible-label="Code"
		></nldd-code-editor>
	`,
	parameters: { controls: { disable: true } },
};

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: () => html`
		<nldd-code-editor
			disabled
			.value=${'# disabled\nfoo: bar'}
			accessible-label="Code"
		></nldd-code-editor>
	`,
	parameters: { controls: { disable: true } },
};
