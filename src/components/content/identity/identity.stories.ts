import { html, nothing } from 'lit';
import './identity.js';
import '../avatar-group/avatar-group.js';
import '../avatar/avatar.js';
import '../../status-and-feedback/badge/badge.js';
import '../../navigation/link/link.js';
import '../../layout/container/container.js';
import '../../layout/page-sections/hero/hero.js';
import '../../layout/spacer/spacer.js';
import '../title/title.js';
import { VERMEER } from '../../../docs/story-portraits.js';

/**
 * `nldd-identity` toont wie iets schreef of bewerkte: een of meer avatars, een
 * naamregel en ondersteunende tekst, zoals een rol of een datum. Gebruik het
 * boven of onder een artikel, een notitie of een bericht. Elk onderdeel is
 * optioneel.
 */
export default {
	title: 'Components/Content/Identity',
	component: 'nldd-identity',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/content/identity/identity.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
	},
	args: {
		text: 'Jan Jansen',
		supportingText: 'Redacteur · 13 juli 2026',
	},
	argTypes: {
		text: {
			control: 'text',
			description: 'Naamregel',
		},
		supportingText: {
			name: 'supporting-text',
			control: 'text',
			description: 'Ondersteunende tekst onder de naamregel (bijv. rol of datum)',
		},
		avatarSrc: {
			name: 'avatar-src',
			description: 'Bron van één avatar, in plaats van de slot `avatars`. Staat er iets in die slot, dan gaat dat voor',
		},
		avatarSrcset: {
			name: 'avatar-srcset',
			description: 'Versies van de afbeelding uit `avatar-src` per breedte, waaruit de browser kiest',
		},
		avatarAlt: {
			name: 'avatar-alt',
			description: 'Alt-tekst van de afbeelding uit `avatar-src`; leeg = decoratief',
		},
	},
};

const Template = (args: Record<string, any>) => html`
	<nldd-identity
		text=${args.text || nothing}
		supporting-text=${args.supportingText || nothing}
	>
		<nldd-avatar
			slot="avatars"
			name=${args.text || nothing}
			decorative
		></nldd-avatar>
	</nldd-identity>
`;

export const Standaard = {
	render: Template,
};

export const ZonderSupportingText = {
	render: () => html`
		<nldd-identity text="Jan Jansen">
			<nldd-avatar
				slot="avatars"
				name="Jan Jansen"
				decorative
			></nldd-avatar>
		</nldd-identity>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Eén avatar kun je ook via het `avatar-src`-attribuut meegeven (met optioneel
 * `avatar-srcset`), zonder zelf te slotten. Identity rendert daarvoor intern een
 * `nldd-avatar`. Handig voor de veelvoorkomende enkele-auteur-identity. Meerdere
 * avatars gaan altijd via de slot.
 */
export const EnkeleAvatarViaAttribuut = {
	render: () => html`
		<nldd-identity
			avatar-src=${VERMEER}
			text="Jan Jansen"
			supporting-text="Redacteur · 13 juli 2026"
		></nldd-identity>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Een `nldd-badge` op de avatar toont of iemand online is. De avatar is
 * `decorative`, want de naam staat ernaast: een schermlezer leest dan alleen de
 * badge voor, en daarna de naam.
 */
export const MetBadge = {
	render: () => html`
		<nldd-container gap="24">
			<nldd-identity
				text="Anke Jacobs"
				supporting-text="Redacteur"
			>
				<nldd-avatar
					slot="avatars"
					name="Anke Jacobs"
					decorative
				>
					<nldd-badge
						slot="badge"
						color="success"
						accessible-label="Online"
					></nldd-badge>
				</nldd-avatar>
			</nldd-identity>
			<nldd-identity
				text="Jan Jansen"
				supporting-text="Eindredacteur"
			>
				<nldd-avatar
					slot="avatars"
					name="Jan Jansen"
					decorative
				>
					<nldd-badge
						slot="badge"
						color="neutral"
						outline
						accessible-label="Offline"
					></nldd-badge>
				</nldd-avatar>
			</nldd-identity>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Bij meerdere redacteuren overlappen de avatars, gescheiden door een ring in
 * de surface-kleur. Hier tonen ze de initialen uit `name`; geef een `src` mee
 * voor foto's (foto's en initialen mogen door elkaar staan).
 */
export const MeerdereRedacteuren = {
	render: () => html`
		<nldd-identity
			text="Jan Jansen, Petra Pietersen en Ahmed Karim"
			supporting-text="Laatst bijgewerkt op 13 juli 2026"
		>
			<nldd-avatar-group slot="avatars">
				<nldd-avatar
					name="Jan Jansen"
					decorative
				></nldd-avatar>
				<nldd-avatar
					name="Petra Pietersen"
					decorative
				></nldd-avatar>
				<nldd-avatar
					name="Ahmed Karim"
					decorative
				></nldd-avatar>
			</nldd-avatar-group>
		</nldd-identity>
	`,
	parameters: { controls: { disable: true } },
};

export const ZonderAvatar = {
	render: () => html`
		<nldd-identity
			text="Jan Jansen"
			supporting-text="Redacteur · 13 juli 2026"
		></nldd-identity>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Gebruik de `text`- en `supporting-text`-slots voor rijke inhoud: een
 * `<time datetime="…">` voor machine-leesbare datums of een link naar het
 * auteursprofiel. Geslotte inhoud vervangt het bijbehorende attribuut.
 */
export const MetTimeEnLink = {
	render: () => html`
		<nldd-identity>
			<nldd-avatar
				slot="avatars"
				name="Jan Jansen"
				decorative
			></nldd-avatar>
			<p slot="text">Door <nldd-link href="#auteur" text="Jan Jansen"></nldd-link></p>
			<p slot="supporting-text"><time datetime="2026-07-13">13 juli 2026</time></p>
		</nldd-identity>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Naam, ondersteunende tekst en links nemen de kleuren over van het vlak waar de
 * identity op staat, zoals het accentvlak van een hero. Geef de avatar daar
 * `color="content"`, want de neutrale vulling valt in het donkere schema bijna
 * weg tegen het vlak.
 */
export const OpEenAccentvlak = {
	render: () => html`
		<nldd-hero>
			<nldd-title size="display-1"><h1>Dakisolatie aanvragen</h1></nldd-title>
			<nldd-spacer size="16"></nldd-spacer>
			<nldd-identity>
				<nldd-avatar
					slot="avatars"
					name="Jan Jansen"
					color="content"
					decorative
				></nldd-avatar>
				<p slot="text">Door <nldd-link href="#auteur" text="Jan Jansen"></nldd-link></p>
				<p slot="supporting-text"><time datetime="2026-07-13">13 juli 2026</time></p>
			</nldd-identity>
		</nldd-hero>
	`,
	parameters: { controls: { disable: true } },
};

/**
 * Op een smalle container (≤ 640px) met meerdere avatars komt de avatarrij
 * boven de namen te staan, zodat de tekst de volle breedte houdt. Met één
 * avatar blijft de identity op één regel. Zie het verschil tussen de twee
 * kaders hieronder. Het schakelpunt is de breedte van de identity zelf
 * (container query), niet die van het scherm.
 */
export const SmalleContainer = {
	render: () => html`
		<nldd-container
			gap="24"
			max-width="360px"
		>
			<div style="outline: 1px dashed #cbd5e1; padding: 16px;">
				<nldd-identity
					text="Jan Jansen, Petra Pietersen en Ahmed Karim"
					supporting-text="Laatst bijgewerkt op 13 juli 2026"
				>
					<nldd-avatar-group slot="avatars">
						<nldd-avatar
							name="Jan Jansen"
							decorative
						></nldd-avatar>
						<nldd-avatar
							name="Petra Pietersen"
							decorative
						></nldd-avatar>
						<nldd-avatar
							name="Ahmed Karim"
							decorative
						></nldd-avatar>
					</nldd-avatar-group>
				</nldd-identity>
			</div>
			<div style="outline: 1px dashed #cbd5e1; padding: 16px;">
				<nldd-identity
					text="Jan Jansen"
					supporting-text="Redacteur · 13 juli 2026"
				>
					<nldd-avatar
						slot="avatars"
						name="Jan Jansen"
						decorative
					></nldd-avatar>
				</nldd-identity>
			</div>
		</nldd-container>
	`,
	parameters: { controls: { disable: true } },
};
