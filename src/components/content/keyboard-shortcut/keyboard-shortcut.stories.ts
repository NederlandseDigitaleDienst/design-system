import { html, nothing } from 'lit';
import './keyboard-shortcut.js';
import '../../layout/container/container.js';

/**
 * `nldd-keyboard-shortcut` toont een toetsencombinatie, bijvoorbeeld naast een
 * menu-item of als hint bij een actie. Per besturingssysteem kun je een eigen
 * combinatie meegeven.
 *
 * ## Gebruik
 * ```html
 * <nldd-keyboard-shortcut keys="Ctrl+K"></nldd-keyboard-shortcut>
 *
 * <!-- Cross-platform: per OS een eigen string -->
 * <nldd-keyboard-shortcut
 *   keys="Ctrl+K"
 *   mac-keys="⌘+K"
 *   windows-keys="Ctrl+K"
 *   linux-keys="Ctrl+K"
 * ></nldd-keyboard-shortcut>
 * ```
 */
export default {
	title: 'Components/Content/Keyboard Shortcut',
	component: 'nldd-keyboard-shortcut',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/keyboard-shortcut/keyboard-shortcut.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		appearance: {
			control: 'select',
			options: ['keycap', 'text'],
			description: "'keycap' (default) toont elke toets als keycap, zonder plus ertussen; 'text' toont de toetsen als platte tekst, lichter, voor inline gebruik zoals in een menu",
			table: {
				defaultValue: { summary: 'keycap' },
			},
		},
		color: {
			control: 'select',
			options: ['neutral', 'content'],
			description: "'neutral' (default) gebruikt de eigen kleuren; 'content' volgt de tekstkleur van de context met een doorschijnende contrast-vulling",
			table: {
				defaultValue: { summary: 'neutral' },
			},
		},
		size: {
			control: 'select',
			options: ['sm', 'md', 'inherit'],
			description: "Grootte: 'sm' | 'md' | 'inherit' ('inherit' neemt de font-size van de container over en schaalt de keycaps in em)",
			table: {
				defaultValue: { summary: 'md' },
			},
		},
		keys: {
			control: 'text',
			description: 'Toetsen gescheiden door +',
		},
		macKeys: {
			name: 'mac-keys',
			control: 'text',
			description: 'Optionele override voor macOS (incl. iPhone/iPad/iPod)',
		},
		windowsKeys: {
			name: 'windows-keys',
			control: 'text',
			description: 'Optionele override voor Windows',
		},
		linuxKeys: {
			name: 'linux-keys',
			control: 'text',
			description: 'Optionele override voor Linux/ChromeOS',
		},
		alwaysVisible: {
			name: 'always-visible',
			control: 'boolean',
			description: 'Toon ook op touch-only devices waar shortcuts niet aanroepbaar zijn',
			table: {
				defaultValue: { summary: 'false' },
			},
		},
		debugOs: {
			name: 'debug-os',
			description: 'Hulp bij het ontwikkelen: toont de toetsen van een ander besturingssysteem. Laat leeg in een app, dan herkent het component het systeem zelf',
		},
	},
	args: {
		appearance: 'keycap',
		color: 'neutral',
		size: 'md',
		keys: 'Ctrl+K',
		macKeys: '',
		windowsKeys: '',
		linuxKeys: '',
		alwaysVisible: false,
	},
};

const Template = ({ appearance, color, size, keys, macKeys, windowsKeys, linuxKeys, alwaysVisible }: Record<string, any>) => html`
	<nldd-keyboard-shortcut
		appearance=${appearance}
		color=${color || nothing}
		size=${size}
		keys=${keys}
		mac-keys=${macKeys || nothing}
		windows-keys=${windowsKeys || nothing}
		linux-keys=${linuxKeys || nothing}
		?always-visible=${alwaysVisible}
	></nldd-keyboard-shortcut>
`;

export const Standaard = {
	render: Template,
	args: {
		keys: 'Ctrl+K',
	},
};

export const VeelgebruikteSneltoetsen = {
	render: () => html`
		<nldd-container
			gap="12"
			horizontal-alignment="left"
		>
			<nldd-keyboard-shortcut keys="Cmd+K"></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut keys="Ctrl+C"></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut keys="Ctrl+Shift+P"></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut keys="⌘+⇧+F"></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut keys="Esc"></nldd-keyboard-shortcut>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
	},
};

export const Grootten = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-keyboard-shortcut
				size="md"
				keys="Cmd+K"
			></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut
				size="sm"
				keys="Cmd+K"
			></nldd-keyboard-shortcut>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
	},
};

export const SchaaltMee = {
	render: () => html`
		<nldd-container
			gap="12"
			horizontal-alignment="left"
		>
			<span style="font-size: 20px;">Druk <nldd-keyboard-shortcut size="inherit" keys="Ctrl+K" mac-keys="Cmd+K"></nldd-keyboard-shortcut> om te zoeken (20px).</span>
			<span style="font-size: 14px;">Druk <nldd-keyboard-shortcut size="inherit" keys="Ctrl+K" mac-keys="Cmd+K"></nldd-keyboard-shortcut> om te zoeken (14px).</span>
			<span style="font-size: 14px;">Of als tekst: <nldd-keyboard-shortcut size="inherit" appearance="text" keys="Ctrl+K" mac-keys="Cmd+K"></nldd-keyboard-shortcut>.</span>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: '`size="inherit"` schaalt mee met de font-size van de omringende tekst: de keycaps in em, `text` als platte tekst.' } },
	},
};

export const Appearances = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="24"
			vertical-alignment="center"
		>
			<nldd-keyboard-shortcut
				appearance="keycap"
				keys="Cmd+K"
			></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut
				appearance="text"
				keys="Cmd+K"
			></nldd-keyboard-shortcut>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: '`appearance="keycap"` (default, keycaps) naast `appearance="text"` (platte tekst: lichter, voor inline gebruik zoals in een menu).' } },
	},
};

export const KleurContent = {
	render: () => html`
		<div style="display: flex; gap: 16px; align-items: center; padding: 16px; border-radius: 8px; background: var(--semantics-surfaces-accent-filled-background-color); color: var(--semantics-content-on-accent-filled-color); --context-background-color: var(--semantics-surfaces-accent-filled-background-color); --context-content-color: var(--semantics-content-on-accent-filled-color);">
			<nldd-keyboard-shortcut
				color="content"
				keys="Cmd+K"
			></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut
				color="content"
				keys="Ctrl+Shift+P"
			></nldd-keyboard-shortcut>
		</div>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: '`color="content"` laat de toetsen en scheidingstekens de tekstkleur van de context volgen, hier wit op een donkerblauw vlak. De toetsen worden een omtrek in die kleur.' } },
	},
};

export const Mac = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="24"
			vertical-alignment="center"
		>
			<nldd-keyboard-shortcut
				debug-os="mac"
				keys="Ctrl+Shift+Z"
				mac-keys="Cmd+Shift+Z"
			></nldd-keyboard-shortcut>
			<nldd-keyboard-shortcut
				debug-os="mac"
				appearance="text"
				keys="Ctrl+Shift+Z"
				mac-keys="Cmd+Shift+Z"
			></nldd-keyboard-shortcut>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Met `debug-os="mac"` toont het component `mac-keys`. De modifiers worden symbolen in de volgorde van een macOS-menu: `Cmd+Shift+Z` wordt ⇧⌘Z, als tekst zonder plus. Een screenreader leest de naam, zoals "Shift Command Z".' } },
	},
};

export const Windows = {
	render: () => html`
		<nldd-keyboard-shortcut
			debug-os="windows"
			keys="Ctrl+K"
			mac-keys="⌘+K"
			windows-keys="Ctrl+K"
			linux-keys="Ctrl+K"
		></nldd-keyboard-shortcut>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Een override per instance met `debug-os="windows"` toont `windows-keys`.' } },
	},
};

export const Linux = {
	render: () => html`
		<nldd-keyboard-shortcut
			debug-os="linux"
			keys="Ctrl+K"
			mac-keys="⌘+K"
			windows-keys="Ctrl+K"
			linux-keys="Ctrl+K"
		></nldd-keyboard-shortcut>
	`,
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Een override per instance met `debug-os="linux"` toont `linux-keys`.' } },
	},
};
