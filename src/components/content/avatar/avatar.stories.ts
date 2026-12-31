import { html, nothing } from 'lit';
import './avatar.js';
import type { AvatarSize } from './avatar.js';
import { ICONS } from '../icon/icon.js';
import '../../layout/container/container.js';
import '../text/text.js';
import '../../status-and-feedback/badge/badge.js';
import { VERMEER } from '../../../docs/story-portraits.js';

const SIZES: AvatarSize[] = ['24', '32', '40', '48', '64', '96'];

/**
 * `nldd-avatar` toont één persoon of organisatie in een kleine ronde of
 * afgeronde vorm, naast een naam, in een lijst of in een `nldd-identity`. Laadt
 * de afbeelding niet of is er geen, dan toont hij de initialen of een icoon.
 */
export default {
	title: 'Components/Content/Avatar',
	component: 'nldd-avatar',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/avatar/avatar.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		variant: 'person',
		color: 'neutral',
		size: '40',
		iconAligned: false,
		name: 'Bart van de Biezen',
		initials: '',
		icon: '',
		src: '',
		button: false,
		accessibleLabel: '',
		decorative: false,
		tooltipTiming: 'delay',
		href: '',
		target: '',
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['person', 'organization'],
			description: 'Persoon of organisatie: bepaalt de vorm en het terugval-icoon',
			table: { defaultValue: { summary: 'person' } },
		},
		color: {
			control: 'select',
			options: ['neutral', 'content'],
			description: 'neutral (neutrale vulling) of content (vulling in de tekstkleur van de context, contrasttekst)',
			table: { defaultValue: { summary: 'neutral' } },
		},
		size: {
			control: 'select',
			options: ['full', '16', '20', '24', '28', '32', '40', '44', '48', '56', '64', '80', '96'],
			description: 'full schaalt mee met de container, of een vaste maat in px (spacer-uitgelijnd)',
			table: { defaultValue: { summary: 'full' } },
		},
		iconAligned: {
			name: 'icon-aligned',
			control: 'boolean',
			description: 'Krimpt de schijf naar 5/6 zodat de avatar optisch met een icoon uitlijnt',
			table: { defaultValue: { summary: 'false' } },
		},
		name: {
			control: 'text',
			description: 'Naam; levert de afgeleide initialen en het toegankelijke label',
		},
		initials: {
			control: 'text',
			description: 'Expliciete initialen (overschrijft de afleiding uit name)',
		},
		icon: {
			control: 'select',
			options: ICONS,
			description: 'Overschrijft het terugval-icoon van de variant',
		},
		src: {
			control: 'text',
			description: 'Afbeeldingsbron; valt bij een laadfout terug op initialen/icoon',
		},
		srcset: {
			description: 'Versies van de afbeelding per breedte, waaruit de browser kiest. De avatar zet `sizes` zelf',
		},
		button: {
			control: 'boolean',
			description: 'Maakt de avatar een knop; genegeerd zodra href is gezet',
			table: { defaultValue: { summary: 'false' } },
		},
		accessibleLabel: {
			name: 'accessible-label',
			control: 'text',
			description: 'Naam van de link of knop; zonder deze wordt name gebruikt',
		},
		decorative: {
			control: 'boolean',
			description: 'Verbergt de avatar voor hulpsoftware',
			table: { defaultValue: { summary: 'false' } },
		},
		noTab: {
			name: 'no-tab',
			description: 'Haalt de avatar uit de tabvolgorde, voor een plek waar een ander element de focus regelt, zoals een rij van een `nldd-list` waarin je met de pijltjestoetsen loopt. Met de muis en vanuit code kan de focus er nog wel op. Alleen voor een avatar die een link of knop is',
		},
		tooltipTiming: {
			name: 'tooltip-timing',
			control: 'select',
			options: ['delay', 'instant', 'never'],
			description: 'Wanneer de naam als tooltip verschijnt bij hover of focus',
			table: {
				defaultValue: { summary: 'delay' },
			},
		},
		href: {
			control: 'text',
			description: 'Maakt de avatar een link naar deze URL; de vorm zelf wordt de link, dus het klikgebied en de focusring volgen hem',
		},
		target: {
			control: 'select',
			options: ['(geen)', '_self', '_blank', '_parent', '_top'],
			mapping: { '(geen)': '' },
			description: 'Link target (alleen gebruikt als href is gezet)',
			table: { defaultValue: { summary: '(geen)' } },
		},
		rel: {
			description: 'Waarde van `rel` op de link, alleen met `href`. Met `target="_blank"` komen `noopener noreferrer` er altijd bij',
		},
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-avatar
		variant=${args.variant || nothing}
		color=${args.color || nothing}
		size=${args.size || nothing}
		?icon-aligned=${args.iconAligned}
		name=${args.name || nothing}
		initials=${args.initials || nothing}
		icon=${args.icon || nothing}
		src=${args.src || nothing}
		?button=${args.button}
		accessible-label=${args.accessibleLabel || nothing}
		?decorative=${args.decorative}
		tooltip-timing=${args.tooltipTiming || nothing}
		href=${args.href || nothing}
		target=${args.target || nothing}
	></nldd-avatar>
`;

export const Standaard = {
	render: Template,
};

/**
 * De variant bepaalt de vorm en het terugval-icoon: een persoon krijgt een cirkel
 * met een person-icoon, een organisatie een afgeronde vierkant met een
 * building-icoon. De vorm is het verschil dat je in een rij ziet, ook zonder de
 * namen te lezen. Initialen werken bij allebei, bij een organisatie vaak als
 * acroniem.
 */
export const Varianten = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="32"
		>
			${[
				{ variant: 'person', name: 'Bart van de Biezen', initials: '' },
				{ variant: 'organization', name: 'Team Uitvoering', initials: 'TU' },
			].map(({ variant, name, initials }) => html`
				<nldd-container
					layout="row"
					gap="12"
					width="fit-content"
				>
					<nldd-avatar
						variant=${variant}
						name=${name}
						initials=${initials || nothing}
						size="48"
					></nldd-avatar>
					<nldd-avatar
						variant=${variant}
						size="48"
					></nldd-avatar>
				</nldd-container>
			`)}
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * De maat gebruikt dezelfde spacer-uitgelijnde schaal als `nldd-icon`. De
 * initialen en het terugval-icoon schalen mee.
 */
export const Grootten = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="center"
		>
			${SIZES.toReversed().map(size => html`
				<nldd-avatar
					name="Bart van de Biezen"
					size=${size}
				></nldd-avatar>
			`)}
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Zonder `size` schaalt de avatar mee met zijn container (net als `nldd-icon`);
 * de initialen en het icoon schalen mee. Geef de container een maat.
 */
export const SchaaltMee = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
			vertical-alignment="bottom"
		>
			<nldd-container width="96px"><nldd-avatar name="Bart van de Biezen"></nldd-avatar></nldd-container>
			<nldd-container width="56px"><nldd-avatar name="Bart van de Biezen"></nldd-avatar></nldd-container>
			<nldd-container width="32px"><nldd-avatar name="Bart van de Biezen"></nldd-avatar></nldd-container>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * `color="content"` vult de avatar met `--context-content-color` en zet de tekst in de
 * contrastkleur, zodat de avatar de omringende kleur overneemt (bijvoorbeeld
 * als vervanging van een account-icoon in een knop of naast tekst).
 */
export const KleurContent = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="20"
		>
			<span style="display: inline-flex; align-items: center; gap: 8px; --context-content-color: var(--semantics-content-color); color: var(--semantics-content-color);">
				<nldd-avatar
					name="Bart van de Biezen"
					color="content"
					size="24"
				></nldd-avatar>
				<nldd-text text="Bart van de Biezen"></nldd-text>
			</span>
			<span style="display: inline-flex; align-items: center; gap: 8px; --context-content-color: var(--semantics-content-accent-color); color: var(--semantics-content-accent-color);">
				<nldd-avatar
					name="Anna Ismaili"
					color="content"
					size="24"
				></nldd-avatar>
				<nldd-text text="Anna Ismaili"></nldd-text>
			</span>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een icoon-glyph heeft ingebouwde marge (op een 24px-grid is de glyph 20px,
 * dus 5/6), terwijl een avatar standaard edge-to-edge vult. `icon-aligned`
 * krimpt de zichtbare schijf naar 5/6, gecentreerd in dezelfde gridcel, zodat
 * de avatar optisch uitlijnt met een icoon wanneer je ze verwisselt. De stippel
 * toont de 24px-cel.
 */
export const IcoonUitlijning = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="24"
		>
			<span style="display: inline-flex; flex-direction: column; gap: 6px; align-items: center;">
				<nldd-text
					size="xs"
					line-height="flat"
					color="secondary"
					text="icoon"
				></nldd-text>
				<nldd-icon
					icon="person"
					size="24"
					color="secondary"
					style="outline: 1px dashed var(--semantics-dividers-color);"
				></nldd-icon>
			</span>
			<span style="display: inline-flex; flex-direction: column; gap: 6px; align-items: center; color: var(--semantics-content-secondary-color);">
				<nldd-text
					size="xs"
					line-height="flat"
					color="secondary"
					text="avatar (edge-to-edge)"
				></nldd-text>
				<nldd-avatar
					name="Bart van de Biezen"
					size="24"
					style="outline: 1px dashed var(--semantics-dividers-color);"
				></nldd-avatar>
			</span>
			<span style="display: inline-flex; flex-direction: column; gap: 6px; align-items: center; color: var(--semantics-content-secondary-color);">
				<nldd-text
					size="xs"
					line-height="flat"
					color="secondary"
					text="avatar (icon-aligned)"
				></nldd-text>
				<nldd-avatar
					name="Bart van de Biezen"
					size="24"
					icon-aligned
					style="outline: 1px dashed var(--semantics-dividers-color);"
				></nldd-avatar>
			</span>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Zonder afbeelding vallen de initialen in: afgeleid uit `name` (eerste letter
 * van het eerste en laatste woord) of expliciet via `initials`.
 */
export const Initialen = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
		>
			<nldd-avatar
				name="Bart van de Biezen"
				size="48"
			></nldd-avatar>
			<nldd-avatar
				name="Petra van der Berg"
				size="48"
			></nldd-avatar>
			<nldd-avatar
				initials="AI"
				name="Anna Ismaili"
				size="48"
			></nldd-avatar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * De initialen vullen de schijf zo groot mogelijk; brede initialen (WW, MMM)
 * worden automatisch teruggeschaald zodat ze binnen de schijf blijven, terwijl
 * smalle initialen (II) op volle grootte blijven. Vier tekens, zoals het acroniem
 * van een organisatie, lezen goed vanaf 40px.
 */
export const BredeInitialen = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
		>
			<nldd-avatar
				initials="II"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				initials="AB"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				initials="WW"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				initials="MMM"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				initials="WWW"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				variant="organization"
				initials="LVVN"
				decorative
				size="48"
			></nldd-avatar>
			<nldd-avatar
				variant="organization"
				initials="LVVN"
				decorative
				size="40"
			></nldd-avatar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Met een `src` toont de avatar de afbeelding, bijgesneden op een vierkant en
 * geklipt op de vorm van de `variant`.
 */
export const MetAfbeelding = {
	render: () => html`
		<nldd-avatar
			name="Meisje met de parel"
			src=${VERMEER}
			size="64"
		></nldd-avatar>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een dode `src` valt automatisch terug op de initialen (of het icoon), nooit
 * op een gebroken-afbeelding-icoon.
 */
export const DodeAfbeelding = {
	render: () => html`
		<nldd-avatar
			name="Bart van de Biezen"
			src="https://example.invalid/does-not-exist.jpg"
			size="64"
		></nldd-avatar>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Zonder afbeelding én zonder naam/initialen valt het terugval-icoon in: een
 * person-icoon (of building-icoon bij een organisatie). Zo'n naamloze avatar
 * is decoratief en blijft voor hulpsoftware verborgen. Overschrijf het icoon
 * met `icon`.
 */
export const TerugvalIcoon = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="16"
		>
			<nldd-avatar size="48"></nldd-avatar>
			<nldd-avatar
				variant="organization"
				size="48"
			></nldd-avatar>
			<nldd-avatar
				icon="star"
				size="48"
			></nldd-avatar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Met `href` wordt de avatar één link, met `button` een knop. De schijf zelf is
 * de control, dus het klikgebied en de focusring volgen de ronde (of afgeronde)
 * vorm. De naam komt uit `accessible-label`, of anders uit `name`, want een avatar
 * bevat geen tekst die de control kan benoemen.
 */
export const LinkOfKnop = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="24"
		>
			<nldd-avatar
				name="Bart van de Biezen"
				size="48"
				href="#profiel"
			></nldd-avatar>
			<nldd-avatar
				name="Anke Jacobs"
				size="48"
				button
				accessible-label="Profielmenu van Anke Jacobs openen"
			></nldd-avatar>
			<nldd-avatar
				variant="organization"
				name="Team Beleid"
				size="48"
				href="#team-beleid"
			></nldd-avatar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een `nldd-badge` in het slot `badge` toont de toestand van de persoon. Hij
 * staat rechtsonder, binnen de vorm, en telt mee in de naam: "Anke Jacobs, Online",
 * ook in de tooltip. Een open stip (`outline`) voor offline verschilt ook zonder
 * kleur van online. Gebruik onder 40px een badge met `size="sm"`.
 */
export const MetBadge = {
	render: () => html`
		<nldd-container
			layout="row"
			gap="24"
			vertical-alignment="center"
		>
			<nldd-avatar
				name="Anke Jacobs"
				size="48"
			>
				<nldd-badge
					slot="badge"
					color="success"
					accessible-label="Online"
				></nldd-badge>
			</nldd-avatar>
			<nldd-avatar
				name="Meisje met de parel"
				src=${VERMEER}
				size="48"
			>
				<nldd-badge
					slot="badge"
					color="neutral"
					outline
					accessible-label="Offline"
				></nldd-badge>
			</nldd-avatar>
			<nldd-avatar
				variant="organization"
				name="Team Uitvoering"
				size="48"
			>
				<nldd-badge
					slot="badge"
					number="12"
					accessible-label="12 nieuwe berichten"
				></nldd-badge>
			</nldd-avatar>
			<nldd-avatar
				name="Anna Ismaili"
				size="32"
			>
				<nldd-badge
					slot="badge"
					color="success"
					size="sm"
					accessible-label="Online"
				></nldd-badge>
			</nldd-avatar>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};
