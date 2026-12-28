import { html, nothing } from 'lit';
import './code-viewer.js';

const LANGUAGE_OPTIONS = [
	'(geen)',
	'yaml',
	'json',
	'javascript',
	'typescript',
	'css',
	'html',
	'xml',
	'bash',
	'markdown',
	'rust',
	'gherkin',
	'toml',
	'sql',
	'python',
];

const DEFAULT_CONTENT = `const greet = (name) => \`Hallo, \${name}!\`;
console.log(greet('wereld'));`;

/**
 * `nldd-code-viewer` is een blok code of tekst dat je alleen leest, met de
 * witruimte zoals hij is. Met `language` krijgt de code syntax-highlighting,
 * met `diff` toont hij een unified diff als toegevoegde en verwijderde regels.
 */
export default {
	title: 'Components/Content/Code Viewer',
	component: 'nldd-code-viewer',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/code-viewer/code-viewer.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		appearance: {
			control: 'select',
			options: ['box-tinted', 'box-base', 'simple'],
			description: 'De twee `box`-waarden zijn een framed card met afgeronde hoeken + border ring en verschillen in de surface die ze vullen; `box-base` staat op een al getinte parent (border ring krijgt +2 stappen voor extra contrast). `simple` = geen chrome (geen kader, padding of border), voor inbedding in een eigen wrapper.',
			table: { defaultValue: { summary: 'box-tinted' } },
		},
		maxHeight: {
			name: 'max-height',
			control: 'text',
			description: 'Grootste hoogte van het blok, als CSS-lengte (bijvoorbeeld `400px` of `50vh`). Daarboven scrollt de inhoud verticaal.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		language: {
			control: 'select',
			options: LANGUAGE_OPTIONS,
			mapping: { '(geen)': '' },
			description: 'Grammar voor syntax-highlighting. Bij "(geen)" wordt de inhoud raw gerenderd.',
			table: { defaultValue: { summary: '(geen)' } },
		},
		diff: {
			control: 'boolean',
			description: 'De inhoud is een unified diff: toegevoegde regels groen, verwijderde rood, met oude en nieuwe regelnummers en de gewijzigde woorden gemarkeerd.',
			table: { defaultValue: { summary: false } },
		},
		noCopy: {
			name: 'no-copy',
			description: 'Verbergt de knop om de code te kopiëren. De knop ontbreekt ook als de browser kopiëren niet toestaat, zoals zonder https',
		},
		copy: {
			control: 'boolean',
			description: 'Toon de kopieerknop rechtsboven. Klik kopieert de raw slot-tekst naar het klembord.',
			table: { defaultValue: { summary: true } },
		},
		lineNumbers: {
			name: 'line-numbers',
			control: 'boolean',
			description: 'Toon een kolom met het nummer van elke regel. Een screenreader slaat hem over en een kopie laat hem weg. Geen effect met `diff`.',
			table: { defaultValue: { summary: false } },
		},
		wrap: {
			control: 'boolean',
			description: 'Lange regels afbreken in plaats van horizontaal scrollen',
			table: { defaultValue: { summary: false } },
		},
		content: {
			control: 'text',
			description: 'Code-inhoud (slot)',
		},
	},
	args: {
		appearance: 'box-tinted',
		maxHeight: '',
		language: '',
		diff: false,
		copy: true,
		lineNumbers: false,
		wrap: false,
		content: DEFAULT_CONTENT,
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-code-viewer
		appearance=${args.appearance}
		max-height=${args.maxHeight || nothing}
		language=${args.language || nothing}
		?diff=${args.diff}
		?no-copy=${!args.copy}
		?line-numbers=${args.lineNumbers}
		?wrap=${args.wrap}
	>${args.content}</nldd-code-viewer>
`;

export const Standaard = {
	render: Template,
};

export const Logregels = {
	render: Template,
	args: {
		content: `[engine] resolved input: bsn=999993653
[engine] action 'heeft_recht_op_zorgtoeslag' = true
[engine] action 'hoogte_zorgtoeslag' = 12345 (cents)
[engine] elapsed 4ms`,
	},
};

export const LangeRegels = {
	render: Template,
	args: {
		content: `function deeplyNestedFunctionWithAVeryLongNameThatExceedsTheTypicalContainerWidth(parameterOne, parameterTwo, parameterThree) {
  return parameterOne + parameterTwo + parameterThree;
}`,
	},
};

export const MetWrap = {
	render: Template,
	args: {
		wrap: true,
		content: `function deeplyNestedFunctionWithAVeryLongNameThatExceedsTheTypicalContainerWidth(parameterOne, parameterTwo, parameterThree) {
  return parameterOne + parameterTwo + parameterThree;
}`,
	},
};

/**
 * Een lang bestand in een eigen kader. Het blok groeit mee tot `max-height` en
 * scrollt daarboven. De scroller staat dan in de tabvolgorde, met een rol en een
 * naam, zodat je er ook met het toetsenbord doorheen komt.
 */
export const MetMaxHeight = {
	name: 'Met max-height',
	render: Template,
	args: {
		maxHeight: '240px',
		language: 'yaml',
		wrap: true,
		content: Array.from({ length: 40 }, (_, i) => `aanvraag_${1042 + i}:\n  status: in behandeling\n  team: Uitvoering`).join('\n'),
	},
};

export const KleuringYaml = {
	name: 'Kleuring YAML',
	render: Template,
	args: {
		language: 'yaml',
		content: `# wet_op_de_zorgtoeslag, artikel 2
$id: zorgtoeslagwet
articles:
  - number: '2'
    title: 'Recht op zorgtoeslag'
    is_active: true
    threshold: 32502
    actions:
      - output: heeft_recht_op_zorgtoeslag
        operation: AND`,
	},
};

export const KleuringJson = {
	name: 'Kleuring JSON',
	render: Template,
	args: {
		language: 'json',
		content: `{
  "lawId": "zorgtoeslagwet",
  "article": 2,
  "active": true,
  "outputs": ["heeft_recht_op_zorgtoeslag", "hoogte_zorgtoeslag"]
}`,
	},
};

export const KleuringJavaScript = {
	name: 'Kleuring JavaScript',
	render: Template,
	args: {
		language: 'javascript',
		content: `// Compute eligibility
function isEligible(person, threshold = 32502) {
  if (person.income > threshold) return false;
  return person.age >= 18 && person.insured;
}`,
	},
};


/**
 * Met `line-numbers` krijgt de code een kolom met regelnummers, dezelfde als in
 * een diff. Handig als de tekst eromheen naar een regel verwijst.
 */
export const Regelnummers = {
	render: Template,
	args: {
		language: 'javascript',
		lineNumbers: true,
		content: `// Compute eligibility
function isEligible(person, threshold = 32502) {
  if (person.income > threshold) return false;
  return person.age >= 18 && person.insured;
}`,
	},
};

/**
 * Met `diff` toont de viewer een unified diff als de code die hij wijzigt. Waar
 * een verwijderde regel direct door een toegevoegde wordt gevolgd, zijn de
 * woorden gemarkeerd die verschillen. De kopieerknop kopieert de diff.
 */
export const Diff = {
	render: Template,
	args: {
		diff: true,
		language: 'typescript',
		content: `diff --git a/src/aanvraag.ts b/src/aanvraag.ts
--- a/src/aanvraag.ts
+++ b/src/aanvraag.ts
@@ -1,5 +1,6 @@
 const aanvraag = {
   id: 'A-1042',
   onderwerp: 'Dakisolatie',
-  status: 'nieuw',
+  status: 'in behandeling',
+  team: 'Uitvoering',
 };
@@ -20,3 +21,3 @@
 export function toonAanvraag(aanvraag) {
-  return \`Aanvraag \${aanvraag.id}\`;
+  return \`Aanvraag \${aanvraag.id}, \${aanvraag.status}\`;
 }`,
	},
};


/* ============================================================
   Container
   ============================================================ */

export const AppearanceSimple = {
	name: 'Appearance simple',
	render: Template,
	args: {
		appearance: 'simple',
	},
	parameters: {
		docs: {
			description: {
				story: '`appearance="simple"` haalt het frame weg (geen corners, padding, fill of border). Gebruik wanneer de code-viewer binnen een eigen wrapper zit die de surface en padding levert.',
			},
		},
	},
};

export const AppearanceBoxBase = {
	name: 'Appearance box-base',
	render: (args: Record<string, any>) => html`
		<div style="padding: 24px; background-color: var(--semantics-surfaces-tinted-background-color); border-radius: var(--primitives-corner-radius-lg); --context-background-color: var(--semantics-surfaces-tinted-background-color);">
			${Template(args)}
		</div>
	`,
	args: {
		language: 'json',
		appearance: 'box-base',
		content: `{
  "lawId": "zorgtoeslagwet",
  "active": true
}`,
	},
	parameters: {
		docs: {
			description: {
				story: '`appearance="box-base"` voor een code-viewer op een getinte parent. De code-viewer tekent zich af met de basis-surface in plaats van te versmelten met de getinte achtergrond; de border ring krijgt automatisch +2 stappen voor extra contrast.',
			},
		},
	},
};


/* ============================================================
   Copy
   ============================================================ */

export const ZonderKopieerknop = {
	render: Template,
	args: {
		copy: false,
	},
	parameters: {
		docs: {
			description: {
				story: 'Met `no-copy` is de kopieerknop verborgen. De pre-rechterpadding krijgt dan ook geen extra ruimte.',
			},
		},
	},
};
