import { html, nothing } from 'lit';
import './tooltip.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../rich-text/rich-text.js';
import '../../layout/container/container.js';

/**
 * `nldd-tooltip` toont informatieve tekst bij hover of focus op een child element.
 * Gebruikt `display: contents` zodat het de layout niet beïnvloedt.
 *
 * ## Gebruik
 * ```html
 * <nldd-tooltip text="Uitleg bij de status">
 *   <nldd-icon-button icon="info" text="Uitleg"></nldd-icon-button>
 * </nldd-tooltip>
 * ```
 */
export default {
	title: 'Components/Content/Tooltip',
	component: 'nldd-tooltip',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/tooltip/tooltip.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	argTypes: {
		placement: {
			control: 'select',
			options: ['top', 'bottom', 'left', 'right'],
			description: 'Positie van de tooltip',
			table: { defaultValue: { summary: 'bottom' } },
		},
		text: {
			control: 'text',
			description: 'Tooltip tekst',
		},
		shortcut: {
			control: 'text',
			description: 'Sneltoets achter de tekst, bijvoorbeeld `Ctrl+S`. Alleen weergave: de toets zelf koppel je in je app.',
		},
		shortcutMac: {
			name: 'shortcut-mac',
			control: 'text',
			description: 'Sneltoets op macOS (en iOS), als die afwijkt van `shortcut`.',
		},
		shortcutWindows: {
			name: 'shortcut-windows',
			control: 'text',
			description: 'Sneltoets op Windows, als die afwijkt van `shortcut`.',
		},
		shortcutLinux: {
			name: 'shortcut-linux',
			control: 'text',
			description: 'Sneltoets op Linux en ChromeOS, als die afwijkt van `shortcut`.',
		},
		timing: {
			control: 'select',
			options: ['instant', 'delay', 'never'],
			description: 'Wanneer de tooltip verschijnt op hover. `instant`: direct zonder show-delay. `delay`: na de standaard show-delay (700ms). `never`: tooltip wordt nooit getoond, aria-describedby wordt onderdrukt.',
			table: { defaultValue: { summary: 'delay' } },
		},
		open: {
			description: 'Houdt de tooltip zichtbaar, los van hover en focus. Voor een melding vanuit code, zoals "Gekopieerd". Zet hem daarna weer uit',
		},
	},
	args: {
		placement: 'bottom',
		text: 'Aanvraag A-1042 is in behandeling',
		shortcut: '',
		shortcutMac: '',
		shortcutWindows: '',
		shortcutLinux: '',
		timing: 'delay',
	},
};

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-container
			layout="row"
			padding="64"
			horizontal-alignment="center"
		>
			<nldd-tooltip
				placement=${args.placement}
				text=${args.text}
				shortcut=${args.shortcut || nothing}
				shortcut-mac=${args.shortcutMac || nothing}
				shortcut-windows=${args.shortcutWindows || nothing}
				shortcut-linux=${args.shortcutLinux || nothing}
				timing=${args.timing}
			>
				<nldd-button text="Toon tooltip"></nldd-button>
			</nldd-tooltip>
		</nldd-container>
	`,
};

export const MetIconButton = {
	render: () => html`
		<nldd-container
			layout="row"
			padding="64"
			horizontal-alignment="center"
		>
			<nldd-icon-button
				icon="info"
				text="Uitleg bij de status"
			></nldd-icon-button>
		</nldd-container>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Icon-button rendert intern een nldd-tooltip wanneer de tekst niet zichtbaar is.',
			},
		},
	},
};

export const Posities = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
			padding="64"
			horizontal-alignment="center"
		>
			<nldd-tooltip
				text="Tooltip boven"
				placement="top"
			>
				<nldd-button text="Boven"></nldd-button>
			</nldd-tooltip>
			<nldd-tooltip
				text="Tooltip onder"
				placement="bottom"
			>
				<nldd-button text="Onder"></nldd-button>
			</nldd-tooltip>
			<nldd-tooltip
				text="Tooltip links"
				placement="left"
			>
				<nldd-button text="Links"></nldd-button>
			</nldd-tooltip>
			<nldd-tooltip
				text="Tooltip rechts"
				placement="right"
			>
				<nldd-button text="Rechts"></nldd-button>
			</nldd-tooltip>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

export const MetLink = {
	render: () => html`
		<nldd-rich-text>
			<p>Team Uitvoering beoordeelt
				<nldd-tooltip text="Dakisolatie, in behandeling bij team Uitvoering. Je hoort binnen vijf werkdagen van ons.">
					<a href="#">Aanvraag A-1042</a>
				</nldd-tooltip>
				deze week.
			</p>
		</nldd-rich-text>
	`,
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'De tooltip kan om elk focusbaar element gewrapt worden, zoals een link.',
			},
		},
	},
};
