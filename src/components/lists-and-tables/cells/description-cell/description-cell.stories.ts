import { html, nothing } from 'lit';
import './description-cell.js';
import '../../../content/rich-text/rich-text.js';

/**
 * `nldd-description-cell` is een cel met een titel en een beschrijving eronder,
 * voor een rij in een `nldd-list`.
 */
export default {
	title: 'Components/Lists & Tables/Cells/Description Cell',
	component: 'nldd-description-cell',
	tags: ['autodocs'],
	args: {
		width: '',
		minWidth: '',
		maxWidth: '',
		minHeight: '',
		verticalAlignment: 'center',
		hideAbove: '',
		hideBelow: '',
	},
	argTypes: {
		width: {
			control: 'text',
			description: "'full', 'fit-content', of een CSS-lengte (bv. '200px', '20rem')",
			table: { defaultValue: { summary: 'full' } },
		},
		minWidth: {
			name: 'min-width',
			control: 'text',
			description: "Minimale breedte als CSS-lengte (bv. '80px', '5rem')",
		},
		maxWidth: {
			name: 'max-width',
			control: 'text',
			description: "Maximale breedte als CSS-lengte (bv. '300px', '20rem')",
		},
		minHeight: {
			name: 'min-height',
			control: 'text',
			description: "Minimale hoogte als CSS-lengte (bv. '44px', '3rem')",
		},
		verticalAlignment: {
			name: 'vertical-alignment',
			control: 'select',
			options: ['top', 'center', 'bottom'],
			description: 'Verticale uitlijning van de cel',
			table: { defaultValue: { summary: 'center' } },
		},
		hideAbove: {
			name: 'hide-above',
			control: 'text',
			description: 'Verberg wanneer cells-container breder is dan deze CSS-lengte (bv. "1200px")',
		},
		hideBelow: {
			name: 'hide-below',
			control: 'text',
			description: 'Verberg wanneer cells-container smaller is dan deze CSS-lengte (bv. "320px", "20rem")',
		},
		hyphens: {
			description: 'Breekt een woord van 6 letters of meer af per lettergreep, met een streepje. Daar is een `lang` op de pagina voor nodig; zonder breekt een te lang woord tussen twee letters. Geldt ook voor tekst in de slots',
		},
		rowHeader: {
			name: 'row-header',
			description: 'Maakt deze cel in een `nldd-table` de kop van zijn rij, zodat een schermlezer de rij erbij noemt. De cel ziet er hetzelfde uit',
		},
		reorderHandle: {
			name: 'reorder-handle',
			description: 'Maakt deze cel de greep waaraan je de rij versleept in een `nldd-list` met `reorderable`. De cel staat er alleen als je de rij kunt verslepen',
		},
	},
};

export const Standaard = {
	render: (args: Record<string, any>) => html`
		<nldd-description-cell
			width=${args.width || nothing}
			vertical-alignment=${args.verticalAlignment}
			hide-above=${args.hideAbove || nothing}
			hide-below=${args.hideBelow || nothing}
		>
			<p slot="title">Term</p>
			<p slot="description">Beschrijvingstekst</p>
		</nldd-description-cell>
	`,
};

export const MetRichText = {
	render: () => html`
		<nldd-description-cell>
			<p slot="title">Term</p>
			<nldd-rich-text slot="description">
				<p>Deze beschrijving bevat <strong>opgemaakte tekst</strong> en <a href="#">een link</a>.</p>
			</nldd-rich-text>
		</nldd-description-cell>
	`,
};

export const VerticaleUitlijning = {
	render: () => html`
		<div style="display: flex; gap: 8px; height: 80px;">
			<nldd-description-cell
				vertical-alignment="top"
				class="cell-bounds"
			>
				<p slot="title">Term</p>
				<p slot="description">Boven</p>
			</nldd-description-cell>
			<nldd-description-cell
				vertical-alignment="center"
				class="cell-bounds"
			>
				<p slot="title">Term</p>
				<p slot="description">Midden</p>
			</nldd-description-cell>
			<nldd-description-cell
				vertical-alignment="bottom"
				class="cell-bounds"
			>
				<p slot="title">Term</p>
				<p slot="description">Onder</p>
			</nldd-description-cell>
		</div>
	`,
};
