import { html, nothing } from 'lit';
import './cell.js';
import '../../../actions/button/button.js';
import '../../list/list.js';
import '../../list-item/list-item.js';

/**
 * `nldd-cell` is een cel voor willekeurige inhoud in een rij van een
 * `nldd-list`, zoals een knop of een switch. Hij regelt uitlijning en maat, en
 * laat de inhoud zelf vrij.
 */
export default {
	title: 'Components/Lists & Tables/Cells/Cell',
	component: 'nldd-cell',
	tags: ['autodocs'],
	args: {
		width: '',
		minWidth: '',
		maxWidth: '',
		minHeight: '',
		horizontalAlignment: 'left',
		verticalAlignment: 'center',
		hideAbove: '',
		hideBelow: '',
	},
	argTypes: {
		width: {
			control: 'text',
			description: "'full', 'fit-content', of een CSS-lengte (bv. '120px', '10rem')",
			table: { defaultValue: { summary: 'fit-content' } },
		},
		minWidth: {
			name: 'min-width',
			control: 'text',
			description: "Minimale breedte als CSS-lengte (bv. '80px', '5rem')",
		},
		maxWidth: {
			name: 'max-width',
			control: 'text',
			description: "Maximale breedte als CSS-lengte (bv. '200px', '20rem')",
		},
		minHeight: {
			name: 'min-height',
			control: 'text',
			description: "Minimale hoogte als CSS-lengte (bv. '44px', '3rem')",
		},
		horizontalAlignment: {
			name: 'horizontal-alignment',
			control: 'select',
			options: ['left', 'center', 'right'],
			description: 'Horizontale uitlijning van slotted content',
			table: { defaultValue: { summary: 'left' } },
		},
		verticalAlignment: {
			name: 'vertical-alignment',
			control: 'select',
			options: ['top', 'center', 'bottom'],
			description: 'Verticale uitlijning van slotted content',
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
		<nldd-cell
			width=${args.width || nothing}
			horizontal-alignment=${args.horizontalAlignment}
			vertical-alignment=${args.verticalAlignment}
			hide-above=${args.hideAbove || nothing}
			hide-below=${args.hideBelow || nothing}
			min-height="80px"
			class="cell-bounds"
		>
			<nldd-button
				appearance="neutral-tinted"
				text="Knop"
			></nldd-button>
		</nldd-cell>
	`,
};

export const BreedteFull = {
	name: 'Breedte: full',
	render: () => html`
		<nldd-cell
			width="full"
			min-height="80px"
			class="cell-bounds"
		>
			<nldd-button
				appearance="neutral-tinted"
				width="full"
				text="Uitgerekte knop"
			></nldd-button>
		</nldd-cell>
	`,
};

export const BreedteFitContent = {
	name: 'Breedte: fit-content',
	render: () => html`
		<nldd-cell
			width="fit-content"
			min-height="80px"
			class="cell-bounds"
		>
			<nldd-button
				appearance="neutral-tinted"
				text="Past zich aan"
			></nldd-button>
		</nldd-cell>
	`,
};

export const BreedteVast = {
	render: () => html`
		<nldd-cell
			width="120px"
			min-height="80px"
			class="cell-bounds"
		>
			<nldd-button
				appearance="neutral-tinted"
				width="full"
				text="120px vast"
			></nldd-button>
		</nldd-cell>
	`,
};

export const MetMinEnMaxBreedte = {
	render: () => html`
		<nldd-cell
			width="full"
			min-width="80px"
			max-width="200px"
			min-height="80px"
			class="cell-bounds"
		>
			<nldd-button
				appearance="neutral-tinted"
				width="full"
				text="Min 80 / Max 200"
			></nldd-button>
		</nldd-cell>
	`,
};

export const MetMinimaleHoogte = {
	render: () => html`
		<nldd-list accessible-label="Minimale hoogte">
			<nldd-list-item>
				<nldd-cell
					vertical-alignment="top"
					min-height="44px"
					class="cell-bounds"
				>
					<nldd-button
						appearance="neutral-tinted"
						text="Min-hoogte 44px"
					></nldd-button>
				</nldd-cell>
			</nldd-list-item>
		</nldd-list>
	`,
};

export const VerticaleUitlijning = {
	render: () => html`
		<div style="display: flex; gap: 8px; height: 100px;">
			<nldd-cell
				vertical-alignment="top"
				class="cell-bounds"
			>
				<nldd-button
					appearance="neutral-tinted"
					text="Boven"
				></nldd-button>
			</nldd-cell>
			<nldd-cell
				vertical-alignment="center"
				class="cell-bounds"
			>
				<nldd-button
					appearance="neutral-tinted"
					text="Midden"
				></nldd-button>
			</nldd-cell>
			<nldd-cell
				vertical-alignment="bottom"
				class="cell-bounds"
			>
				<nldd-button
					appearance="neutral-tinted"
					text="Onder"
				></nldd-button>
			</nldd-cell>
		</div>
	`,
};

export const HorizontaleUitlijning = {
	render: () => html`
		<nldd-list accessible-label="Horizontale uitlijning">
			<nldd-list-item>
				<nldd-cell
					width="240px"
					horizontal-alignment="left"
					min-height="60px"
					class="cell-bounds"
				>
					<nldd-button
						appearance="neutral-tinted"
						text="Links (default)"
					></nldd-button>
				</nldd-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-cell
					width="240px"
					horizontal-alignment="center"
					min-height="60px"
					class="cell-bounds"
				>
					<nldd-button
						appearance="neutral-tinted"
						text="Midden"
					></nldd-button>
				</nldd-cell>
			</nldd-list-item>
			<nldd-list-item>
				<nldd-cell
					width="240px"
					horizontal-alignment="right"
					min-height="60px"
					class="cell-bounds"
				>
					<nldd-button
						appearance="neutral-tinted"
						text="Rechts"
					></nldd-button>
				</nldd-cell>
			</nldd-list-item>
		</nldd-list>
	`,
};
