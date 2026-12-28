import { html } from 'lit';
import './button-bar.js';
import '../button/button.js';
import '../icon-button/icon-button.js';
import '../../layout/container/container.js';

/**
 * `nldd-button-bar` is een horizontale balk met een neutrale achtergrond voor
 * een groep acties, en geeft zijn maat en stijl door aan elke `nldd-button` en
 * `nldd-icon-button` erin. Voor aan/uit-knoppen gebruik je
 * `nldd-toggle-button-group`.
 */
export default {
	title: 'Components/Actions/Button Bar',
	component: 'nldd-button-bar',
	tags: ['autodocs'],

	argTypes: {
		appearance: {
			control: 'select',
			options: ['primary', 'secondary', 'accent-filled', 'neutral-tinted', 'neutral-base', 'content-filled', 'content-tinted'],
			description: 'Visuele stijl van de knoppen, inclusief kleur',
			table: { defaultValue: { summary: 'neutral-tinted' } },
		},
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md', 'lg'],
			description: 'Button bar size. Bij "lg" stapelen icon-button children hun label onder het icoon (mobiele actiebalk).',
			table: { defaultValue: { summary: 'md' } },
		},
		disabled: {
			control: 'boolean',
			description: 'Uitgeschakelde staat',
			table: { defaultValue: { summary: 'false' } },
		},
	},
};

export const Standaard = {
	args: { appearance: 'neutral-tinted', size: 'md', disabled: false },
	render: (args: Record<string, any>) => html`
		<nldd-button-bar
			appearance=${args.appearance}
			size=${args.size}
			?disabled=${args.disabled}
		>
			<nldd-icon-button
				icon="chevron-left"
				text="Vorige"
			></nldd-icon-button>
			<nldd-button-bar-divider></nldd-button-bar-divider>
			<nldd-icon-button
				icon="chevron-right"
				text="Volgende"
			></nldd-icon-button>
		</nldd-button-bar>
	`,
};

export const Appearances = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="16"
		>
			<nldd-button-bar appearance="primary">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar appearance="secondary">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar appearance="neutral-base">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
		</nldd-container>
	`,
};

/**
 * De content-appearances nemen hun kleuren van `--context-content-color` en zijn
 * bedoeld voor gekleurde vlakken. Bij `content-tinted` tekent de balk het
 * doorschijnende vlak één keer; de knoppen erin laten het weg, zodat
 * het niet dubbel over elkaar valt.
 * Hover, active en expanded veranderen de kleur niet, zodat het contrast met
 * het label blijft wat het vlak eromheen geeft.
 */
export const OpKleurvlak = {
	render: () => html`
		<div style="background: var(--semantics-categories-donkerblauw-filled-background-color); color: var(--semantics-categories-donkerblauw-filled-content-color); --context-background-color: var(--semantics-categories-donkerblauw-filled-background-color); padding: 24px; border-radius: var(--primitives-corner-radius-md); display: flex; flex-wrap: wrap; gap: 16px; align-items: center; --context-content-color: var(--semantics-categories-donkerblauw-filled-content-color);">
			<nldd-button-bar appearance="content-filled">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar appearance="content-tinted">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button
				appearance="content-tinted"
				text="Losse knop"
			></nldd-button>
		</div>
	`,
	parameters: {
		controls: { disable: true },
	},
};

export const Grootten = {
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="16"
			vertical-alignment="center"
		>
			<nldd-button-bar size="lg">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-button text="Dupliceer"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
					hide-lg-text
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar size="md">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-button text="Dupliceer"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar size="sm">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-button text="Dupliceer"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
			<nldd-button-bar size="xs">
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-button text="Dupliceer"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
		</nldd-container>
	`,
};

export const ZonderScheidingslijn = {
	args: { appearance: 'neutral-tinted', size: 'md', disabled: false },
	render: (args: Record<string, any>) => html`
		<nldd-button-bar
			appearance=${args.appearance}
			size=${args.size}
			?disabled=${args.disabled}
		>
			<nldd-button text="Knip"></nldd-button>
			<nldd-button text="Kopieer"></nldd-button>
			<nldd-button text="Plak"></nldd-button>
		</nldd-button-bar>
	`,
};

export const ToestandDisabled = {
	name: 'Toestand disabled',
	render: () => html`
		<nldd-container
			layout="wrap"
			gap="16"
		>
			<nldd-button-bar
				size="md"
				disabled
			>
				<nldd-button text="Bewerk"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-button text="Dupliceer"></nldd-button>
				<nldd-button-bar-divider></nldd-button-bar-divider>
				<nldd-icon-button
					icon="trash"
					text="Verwijder"
				></nldd-icon-button>
			</nldd-button-bar>
		</nldd-container>
	`,
};
