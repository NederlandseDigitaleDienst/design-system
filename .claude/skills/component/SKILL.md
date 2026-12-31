---
name: component
description: Implementeer een Lit + TypeScript web component
user-invocable: true
argument-hint: <component-naam>
---

Implementeer een web component: $ARGUMENTS

## Tech Stack

| Aspect | Technologie |
|--------|-------------|
| **Framework** | [Lit](https://lit.dev/) (LitElement) |
| **Taal** | TypeScript (`.ts`) |
| **Prefix** | `nldd-` |

## WORKFLOW

### Stap 1: Bepaal component naam

1. Als gebruiker naam opgaf → gebruik die
2. Converteer naar kebab-case: "Toggle Button" → "toggle-button"
3. Bestandsnamen gebruiken de kale naam: `toggle-button.ts` (geen prefix)
4. Custom element tag krijgt `nldd-` prefix: `nldd-toggle-button`
5. Class naam: `NLDDToggleButton`

### Stap 2: Bestaand component check

Zoek in `src/components/` of het component al bestaat.

| Situatie | Mode |
|----------|------|
| Component bestaat niet | **CREATE** — nieuwe bestanden aanmaken |
| Component bestaat al | **UPDATE** — bestaande bestanden bijwerken |

### Stap 3: CSS variabelen identificeren

**Voorkeursvolgorde:**
1. `--semantics-*` (betekenisvol)
2. `--primitives-*` (als er geen semantics-token voor bestaat)

Elke waarde van een component komt als lokale variabele in zijn `:host` en wijst daar naar een semantics- of primitives-token. Delen meer componenten een waarde, dan hoort die als semantics-token in `theme-base.css`.

De enige uitzondering is een waarde van één component die een thema moet kunnen zetten. Een thema bereikt alleen `:root`, niet de stijlen van een component. Zo'n waarde wordt een `--components-{component}-*`-token in `theme-base.css`, onder `# Components`, en de lokale variabele in `:host` wijst ernaar. Alleen dat component leest hem. Zet hem ook in `scripts/lib/themes.js`, zodat de generator hem per thema schrijft.

**Naamconventies:**

- **Primitives:** `--primitives-{property}-{variant}-{scale}` bijv. `--primitives-color-accent-750`
- **Semantics:** `--semantics-{group}-{variant}-{state}-{element}-{element-variant}-{element-state}-{property}` bijv. `--semantics-buttons-neutral-tinted-is-hovered-background-color`
- **Component:** `--components-{component}-{variant}-{state}-{property}` Alleen voor een waarde die een thema zet, en alleen gelezen door het component in de naam. bijv. `--components-badge-accent-background-color`. `npm run validate:styles` keurt het af als een ander component hem leest.
- **Context:** `--context-{context}-{property}` Gedeelde variabelen voor communicatie tussen componenten. bijv. `--context-background-color`. Schildert je component een eigen achtergrond, zet dan `--context-background-color` en `${surfaceContent}` (uit `surface-content.ts`) op het element dat hem schildert, niet op `:host` als daar ook een anker of trigger in hangt. Zet je `color`, zet dan in dezelfde regel `--context-content-color` met dezelfde waarde; `validate:styles` controleert dat voor elke kleur behalve `inherit`, `currentColor` en de systeemkleuren. Een regel die bewust niets doorgeeft, krijgt `/* No context: <reden> */`. Lees de tekstkleur met `var(--context-content-color)`, niet met `currentColor`. De tien context-variabelen met een default op `:root` in theme-base.css zijn API en hebben geen fallback nodig. Is je vlak gekleurd en leest het linkblauw er niet op, zet dan ook `${linksFollowContent}` in de regel met `--context-content-color`.
- **Lokaal:** `--_{component}-{variant}-{state}-{element}-{element-variant}-{element-state}-{property}` Interne variabelen binnen een component. Definieer defaults in `:host`. bijv. `--_button-background-color`. Een subcomponent gebruikt zijn eigen naam (`--_menu-item-…` in `nldd-menu-item`). Een custom property erft door shadow boundaries heen, ook naar de interne elementen van een ander component dat in jouw component geslot wordt; zonder componentnaam kwam de `--_background-color` van `nldd-tooltip` zo op de knop van een `nldd-icon-button` terecht. Leest of overschrijft een subcomponent een variabele van zijn ouder, gebruik dan de naam van de ouder (`--_step-bar-ring-color` in `nldd-step-bar-item`). Het `{element}`-segment is de **volledige BEM-elementnaam**, niet afgekort: `--_button-disclosure-icon-margin-right`, niet `--_button-disclosure-margin-right`. Laat het element-segment weg voor het root-block. Gebruik één generieke naam als de var door meerdere elementen gedeeld wordt (bijv. `--_button-icon-size` voor `__start-icon` én `__end-icon`). `npm run validate:styles` keurt een lokale variabele af waarvan het voorvoegsel niet van een component in dezelfde map is.

Primitives zijn basiswaarden. Een lokale variabele in `:host` mag naar een primitive wijzen, verderop in de stijlen gebruik je alleen lokale variabelen. Semantics geven context voor een groep componenten.

Zoek in `src/assets/styles/theme-base.css`:
```bash
grep -i "{component-naam}" src/assets/styles/theme-base.css
grep -i "controls.*min-size\|controls.*corner-radius" src/assets/styles/theme-base.css
grep -i "focus-ring" src/assets/styles/theme-base.css
```

### Stap 4: Bestanden aanmaken

```
src/components/{categorie}/{naam}/
  {naam}.ts           # Component class
  {naam}.styles.ts    # Styles
  {naam}.template.ts  # Render template
  {naam}.i18n.ts      # Vertalingen (optioneel, bij gebruikersgerichte tekst)
  {naam}.stories.ts   # Stories: de voorbeelden op de pagina van het component
  {naam}.test.ts      # Tests
```

### Stap 5: Registreer het component

Zet een regel in `src/components/index.ts` en draai `npm run build:exports`. Die genereert de `exports`-map in `package.json` uit dat bestand.

Sla je dit over, dan bouwt alles, slagen alle tests en staat het component netjes in `dist`, maar heeft `package.json` er geen subpad voor. Een consument die per component importeert, en dat doen ze, krijgt dan geen foutmelding maar een tag die nooit upgradet: het element staat in de DOM, z'n properties zijn `undefined` en er gebeurt niets.

---

## COMPONENT TEMPLATE

**`{naam}.ts`:**

```typescript
/**
 * Nederlandse Digitale Dienst {DisplayName} Component (Lit + TypeScript)
 *
 * @element nldd-{naam}
 * @attr {string} size - Component size: 'xs' | 'sm' | 'md' (standaard: 'md')
 * @attr {boolean} disabled - Uitgeschakelde staat
 *
 * @slot - Default slot voor content
 *
 * @fires {event-naam} - Beschrijving (detail: { ... })
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { styles } from './{naam}.styles.ts';
import { template } from './{naam}.template.ts';

type Size = 'xs' | 'sm' | 'md';

@customElement('nldd-{naam}')
export class NLDD{PascalName} extends LitElement {
	static override styles = styles;

	@property({ type: String, reflect: true })
	size: Size = 'md';

	@property({ type: Boolean, reflect: true })
	disabled = false;

	override render() {
		return template(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-{naam}': NLDD{PascalName};
	}
}
```

**JSDoc-opmaak:**

- Proza (de beschrijving bovenaan) wrapt op ~80 tekens.
- Leest een component een attribuut van zijn kinderen (`sm-order` op een pane), documenteer het dan met `@childattr` bij dat component. Het is dan alleen op een kind ervan geldig. Leest het een attribuut op elke diepte (`sidebar-section-only`), dan is het `@descendantattr`, met de naam van het component als voorvoegsel.
- Maakt een component kale HTML op die je erin zet (een `<select>`, inline tekst), noem die elementen dan met `@accepts` (`@accepts select, option`, of `*`). Anders meldt `nldd lint --pure` ze als eigen opmaak van de app.
- Een tagregel (`@attr`, `@childattr`, `@descendantattr`, `@prop`, `@fires`, `@slot`, `@method`) blijft op één regel, hoe lang die ook wordt. Dat leest slechter in de bron, maar wel goed in de gegenereerde tabel — en geen enkele generator hoeft vervolgregels te begrijpen.
- Moet er toch gebroken worden, spring dan één niveau in. Niet uitlijnen op de kolom van de beschrijving: dan houd je nog maar een handvol tekens per regel over en lijkt de tekst afgekapt.
- Eén spatie tussen `@attr`, het type, de naam en het streepje. Niet uitlijnen in kolommen: dan dwingt één langere attribuutnaam je het hele blok opnieuw te padden, wat een diff vol witruimte oplevert zonder dat de gegenereerde docs veranderen.


**`{naam}.styles.ts`:**

```typescript
import { css } from 'lit';
import { unsafeCSS } from 'lit';
import { breakpoints } from '../../../utilities/breakpoints.ts';

const smMax = unsafeCSS(breakpoints.smMax);
const mdMin = unsafeCSS(breakpoints.mdMin);
const mdMax = unsafeCSS(breakpoints.mdMax);
const lgMin = unsafeCSS(breakpoints.lgMin);

export const styles = css`


	/* # Host */

	:host {
		display: inline-block;
	}

	:host([hidden]) {
		display: none;
	}

	:host([disabled]) {
		opacity: var(--primitives-opacity-disabled);
		pointer-events: none;
	}


	/* # Element */

	.{naam} {
		appearance: none;
		border: none;
		margin: 0;
		padding: 0;
		background: none;
		font: inherit;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		container-name: layout-container;
		container-type: inline-size;
	}

	:host([size="md"]) .{naam},
	:host(:not([size])) .{naam} {
		min-height: var(--semantics-controls-md-min-size);
		border-radius: var(--semantics-controls-md-corner-radius);
	}


	/* ## Responsive — container queries (binnen layout-container) */

	.{naam}__content {
		@container layout-container (max-width: ${smMax}) {
			/* sm: compact weergave */
		}

		@container layout-container (min-width: ${mdMin}) and (max-width: ${mdMax}) {
			/* md */
		}

		@container layout-container (min-width: ${lgMin}) {
			/* lg */
		}
	}


	/* # Focus */

	.{naam}:focus-visible {
		outline: none;
	}

	.{naam}__indicator {
		position: absolute;
		inset: var(--primitives-space-4);
		border-radius: calc(var(--semantics-controls-md-corner-radius) - var(--primitives-space-4) / 2);
		background-color: transparent;
		pointer-events: none;
	}

	.{naam}:focus-visible .{naam}__indicator {
		box-shadow: var(--semantics-focus-ring-box-shadow);
		outline: var(--semantics-focus-ring-outline);
	}


	/* # Toegankelijkheid */

	@media (forced-colors: active) {
		.{naam}:focus-visible .{naam}__indicator {
			outline: 2px solid CanvasText;
		}
	}
`;
```

**`{naam}.template.ts`:**

```typescript
import { html, TemplateResult } from 'lit';
import type { NLDD{PascalName} } from './{naam}.ts';

export function template(component: NLDD{PascalName}): TemplateResult {
	return html`
		<button class="{naam}"
			type="button"
			?disabled=${component.disabled}
		>
			<span class="{naam}__indicator"></span>
			<slot></slot>
		</button>
	`;
}
```

---

## STIJL-ATTRIBUTEN: `variant`, `appearance`, `color`, `background`

Vier attributen gaan over hoe een component eruitziet, en ze lopen van breed naar smal. Elke stap omvat meer dan de volgende:

1. **`variant`**: een soort van het component, en wat dat inhoudt bepaalt het component zelf. Bij `nldd-banner`, `nldd-notification` en `nldd-status-bar` volgen de stijl, het icoon en de rol eruit (`critical` zet een andere `role`), `nldd-inline-dialog` krijgt met `alert` een ander icoon, `nldd-progress-bar` leest met `distribution` de segmenten op in plaats van een percentage voltooid, en `nldd-toggle-button`, `nldd-tag`, `nldd-tab-bar` en `nldd-segmented-control` kiezen ermee wat er zichtbaar is (`text`, `icon`, `icon-and-text`). De JSDoc van het component zegt wat zijn varianten zijn.
2. **`appearance`**: een ontworpen stijl uit een vaste lijst, met de kleur erbij. `nldd-button` heeft `accent-filled`, `neutral-tinted` en `critical-transparent`, plus de afkortingen `primary`, `secondary` en `destructive`.
3. **`color`**: alleen de kleur van het component zelf, en elke waarde werkt. `nldd-badge`, `nldd-icon` en `nldd-progress-bar` nemen een semantische kleur of een Rijkskleur.
4. **`background`**: het oppervlak waar het component op staat of dat het tekent. De kinderen erven het, dus dit gaat over de omgeving en niet over het component zelf.

**Kies het smalste attribuut dat dekt wat er varieert.** Verandert alleen de kleur, dan is het `color`. Is het een set ontworpen stijlen, dan `appearance`. Verandert er meer dan het beeld, zoals het icoon, wat een schermlezer hoort of wat er getoond wordt, dan `variant`. Een toets: verandert alleen het beeld, dan is het een van de andere drie.

`appearance` en `color` komen niet samen op één component voor, want `appearance` bevat de kleur al. Splits een `appearance` ook niet op in een kleur en een vorm: niet elke combinatie is ontworpen, en met één attribuut toon je precies de lijst die bestaat.

Een hiërarchie van rijen, zoals `major` / `minor` / `none` op `nldd-step-cell`, is geen soort maar een niveau, en heet `level`.

---

## INVOERCOMPONENTEN: `isFormInput`

Bouw je iets dat in een `nldd-form-field` gaat staan, zet dan op de klasse:

```typescript
/** Says this is the control an nldd-form-field is about, so the field can
 *  find it, name it and move focus into it. See nldd-form-field. */
static isFormInput = true;
```

Daarmee weet `nldd-form-field` welk element het veld is. Het zoekt in de light DOM naar het eerste kind dat dit zegt, ook door een `div` of een `nldd-container` heen, en koppelt daar de id, de toegankelijke naam en de foutmelding aan. Zonder de markering vindt het niets, gebeurt er niets, en waarschuwt het in DEV.

Het staat er expliciet en wordt niet afgeleid. De helft van het pakket kent `accessible-label`, dus daarop afgaan zou een `nldd-tag` naast je veld voor het veld aanzien.

Twee dingen die erbij horen:

- **Een eigen `focus()`**, die de focus doorgeeft aan de control eronder. Een klik op het label roept dat aan, en zonder gebeurt er niets. Geef een groep de gekozen optie, en anders de eerste die aan staat.
- **Een `accessible-label`**, die je doorgeeft aan het element dat de naam nodig heeft. Form-field overhandigt het bijschrift daar. Draagt je component al een eigen zichtbaar label dat de control benoemt, zoals `nldd-checkbox-field`, sla dit dan over: het bijschrift is dan niet zijn naam.

Zet het component ook in de tabellen in `form-field.test.ts`, die alle invoercomponenten langslopen van labelklik tot focus en van bijschrift tot toegankelijke naam.

## STORY TEMPLATE

**`{naam}.stories.ts`:**

### Controls conventies

De website (`npm run www`) maakt de controls onder het eerste voorbeeld zelf, uit de attributen van het component in `custom-elements.json`. Een attribuut zonder `argType` krijgt dus ook een control: een switch voor een boolean, een keuzelijst voor een type met vaste waarden, een tekstveld voor de rest. `argTypes` vullen aan met wat het manifest niet weet: een Nederlandse toelichting, een label als `(geen)` met zijn `mapping`, of een control voor iets dat geen attribuut is (de tekst in een slot, het aantal items).

Wat de website met een `argType` doet, gemeten op de componentpagina's:

- **Volgorde:** de controls staan in de volgorde van de `@property`-declaraties in de class. De volgorde van `argTypes` verandert daar niets aan. Een control zonder attribuut staat onder de attributen, en volgt daar wel `argTypes`.
- **Soort control:**
  - Bij een attribuut komt hij uit het TypeScript-type. `control: 'select'` of `control: 'text'` doet daar niets, en `control: false` verbergt hem niet.
  - Bij een arg zonder attribuut bepaalt `control` het soort, en haalt `control: false` hem weg.
- **Opties:** zonder `options` toont de keuzelijst de waarden uit het type, met `(standaard)` achter de default. Met `options` toont de lijst die van de story, in de volgorde waarin ze er staan. De default is die uit het manifest, of anders de `table.defaultValue.summary`; staat hij in de lijst, dan krijgt die optie `(standaard)` erachter. Alleen zonder `options` en zonder default in de lijst komt er een losse optie `(standaard)` bovenaan.
- **Toelichting:** `description` vervangt de Engelse beschrijving uit de JSDoc.

De tabel met attributen op de tab API komt uit het manifest, niet uit `argTypes`.

- **`args` staat altijd vóór `argTypes`** in de default export
- **Args keys:** altijd camelCase (bijv. `startIcon`, `fullWidth`)
- **`name:`** het HTML-attribuut in kebab-case (bijv. `name: 'start-icon'`). De website koppelt een argType daarmee aan zijn attribuut. Zonder `name` neemt hij de key in kebab-case, dus `name` is alleen nodig als het attribuut anders heet.
- **`table.defaultValue.summary:`** alleen nodig bij een attribuut zonder default in het manifest, of met een lege string als default. De website zet dan `(standaard)` achter de optie die gelijk is aan de summary: `(geen) (standaard)` bij `popup-type` op `nldd-button`. Heeft het attribuut een default in de class (`size: Size = 'md'`), dan wint die en doet de summary niets. Bij een select met een `(geen)`-optie zet je dus `(geen)` in de summary. Is er niets te melden, laat de regel dan weg.
- **`description:`** korte Nederlandse beschrijving
- **Icon controls:** gebruik `options: ['(geen)', ...ICONS]` plus `mapping: { '(geen)': '' }`, en importeer `ICONS` uit `../../content/icon/icon.ts`. De website maakt er een combo-box van met de icoonnamen, en `(geen)` bovenaan.
- **Alias-naam heeft voorkeur:** kies bij het *gebruiken* van een icoon (`icon=`, `start-icon=`, in stories én consumers) de **alias-naam** boven de canonieke naam als er een alias bestaat — bijv. `harvest` i.p.v. `wheat`, `info` i.p.v. `info-circle`, `new-account` i.p.v. `person-circle-badge-plus`. Aliassen zijn betekenisvoller en stabieler; ze staan in `src/components/content/icon/icon-aliases.js`.
- **Optionele select-controls:** zonder `options` heet de lege keuze op de website `(standaard)`. Dat zegt niet wat er gebeurt als je niets zet. Gebruik daarom een label tussen haakjes (zie de volgende bullet voor welk woord) en `mapping` om dat naar de echte waarde te vertalen. Plaats dat label als eerste element in `options`; de lijst houdt die volgorde aan, ook bij numerieke waarden. In `args` staat de **echte waarde** (`''` of `undefined`). De website zoekt via `mapping` het label dat erbij hoort en toont dat als gekozen. De render-functie krijgt ook de echte waarde.
  ```ts
  // String prop met '' als "geen waarde"
  args: { variant: '' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['(geen)', 'icon-and-text', 'text', 'icon'],
      mapping: { '(geen)': '' },
      table: { defaultValue: { summary: '(geen)' } },
    },
  },

  // Number prop met undefined als "geen waarde"
  args: { headingLevel: undefined },
  argTypes: {
    headingLevel: {
      control: 'select',
      options: ['(geen)', 1, 2, 3, 4, 5, 6],
      mapping: { '(geen)': undefined },
      table: { defaultValue: { summary: '(geen)' } },
    },
  },
  ```
- **Drie labels voor "niet gezet", en ze betekenen niet hetzelfde.** Kies op wat er gebeurt als de consument niets zet, niet op wat lekker leest:
  1. **`(geen)`**: het ding is er dan niet. Geen icoon, geen variant, geen ondersteunende tekst. Verreweg het meest voorkomend.
  2. **`(auto)`**: het component vult het zelf in. Z'n eigen kleur of gap, het icoon dat bij de variant hoort, een uitlijning die het afleidt uit de slot.
  3. **`(inherit)`**: de omgeving bepaalt het. Alleen waar de waarde echt van buiten komt, zoals de grootte en kleur van `nldd-icon` die de `font-size` en `currentColor` eromheen volgen.

  Kijk naar wat het component doet, niet naar hoe het attribuut heet. `gap` is in twee componenten hetzelfde woord met een ander label:

  - **`nldd-container`** staat op `(geen)`. Leeg laten geeft daar echt `--_container-gap: 0`, dus het valt samen met de `0` die als optie in dezelfde dropdown staat.
  - **`nldd-collection`** staat op `(auto)`. Leeg laten geeft daar 16px op sm en 24px daarboven, en dat is iets heel anders dan een gap van 0.

  Verzin geen vierde woord: `(default)`, `(standaard)` en `(afgeleid)` hebben allemaal bestaan en zijn allemaal teruggebracht naar deze drie.

  **Staat het woord al als echte waarde in dezelfde dropdown, dan is het label bezet.** Dat is de `0` bij `nldd-container` hierboven, en het gebeurt ook zonder dat de woorden gelijk zijn: `(auto)` naast een echte `inherit` leest als twee manieren om te zeggen "haal het ergens anders vandaan", ook al betekenen ze iets anders. Kies dan geen ander label maar geef de default een naam, dan staan er twee echte waardes en heb je er helemaal geen nodig. Zo werd `color` op `nldd-title` en `nldd-rich-text` `content` naast `inherit`.
- **Volgorde consistent**: `args`, `argTypes`, template-destructuring en HTML-attributen in de template gebruiken dezelfde volgorde, volgens de canon hieronder. Dat is voor wie de code leest; de website neemt de volgorde van de `@property`-declaraties.

### Canonieke volgorde in de rest van het component

Dezelfde canon geldt buiten de stories, zodat je een component in elk bestand in dezelfde volgorde leest:

- het `@attr`-blok in de JSDoc van `{naam}.ts`;
- de `@property`-declaraties in de class, in dezelfde volgorde als dat blok;
- de attributen op het element in `{naam}.template.ts`.

`@element`, `@slot`, `@fires` en `@method` staan buiten de canon: die houden hun eigen blok, ná de attributen.

### Volgorde van de stories

`Standaard` staat bovenaan. Daarna één story per as, in de volgorde van de canon, en helemaal onderaan de voorbeelden die het component in een situatie laten zien (een badge op een icoon, een veld in een formulier). Zo loopt de zijbalk gelijk met de controltabel: eerst wat het ding is, dan wat het toont, dan waar het staat.

### Namen van de stories

Story-namen zijn Nederlands, maar een attribuut vertaal je niet. Een ontwikkelaar zoekt op het woord dat hij in de markup typt: `indeterminate`, niet "Onbepaald". Een vertaling moet hij eerst terugvertalen, en ze is soms dubbelzinnig: "Uitgeschakeld" kan `disabled` zijn of `readonly`.

1. **Een story over één toestand van het component** heet "Toestand" plus het letterlijke attribuut: "Toestand checked", "Toestand disabled", "Toestand checked en disabled". Dat geldt voor de toestanden uit groep 12 van de canon (`selected`, `checked`, `indeterminate`, `open`, `valid`, `invalid`, `masked`, `readonly`, `current`, `disabled`).
2. **Zit de toestand op een kind**, dan noem je het kind: "Item disabled" in een menu, "Rij selected" in een tabel. "Toestand" zou suggereren dat het component zelf dat attribuut heeft.
3. **Een story over één waarde van een as** heet naar de as plus de letterlijke waarde: "Grootte sm", "Variant alert", "Type radio".
4. **Een story die alle waarden van een as toont** heet naar de as in het meervoud: "Grootten", "Varianten", "Kleuren". Schrijf "Grootten", niet "Maten" of "Sizes".
5. **Een story over een situatie** blijft Nederlands proza: "Met hulptekst", "In een formulier", "Met een fout". Attribuut- en componentnamen vertaal je daarin niet: "Met Start Icon", niet "Met starticoon".

De website leest een exportnaam als een kop: `ToestandChecked` wordt "Toestand checked". Wijkt de naam die je wilt daarvan af, geef de story dan een expliciete `name`:

```ts
export const ToestandChecked = {
	name: 'Toestand checked',
	render: Template,
	args: { checked: true },
};
```

### Canonieke control volgorde

Per component: pak alleen de keys die je gebruikt en zet ze in deze volgorde. De groepering is een mentaal model — de daadwerkelijke `args`/`argTypes` is een platte lijst. `npm run validate:control-order` controleert de `@attr`-regels en de `@property`-declaraties tegen deze lijst; een naam die er niet in staat, zet je erbij in de groep waar hij hoort. Een naam die in één component iets anders betekent (de `max` van `nldd-avatar-group`), staat in `MEANINGS` in `scripts/check-control-order.js`.

`readonly` en `disabled` staan als laatste, achter Form. Ze overschrijven wat erboven staat: een uitgeschakelde control doet niets meer van wat de andere keys instellen. En je gebruikt ze liever niet (de ontwerprichtlijnen zeggen waarom), dus ze horen niet bovenaan in de controls.

**Sorteer op wat een key doet, niet op hoe hij heet.** De groepen zijn het model, de namenlijsten eronder zijn voorbeelden. Twee componenten kunnen dezelfde naam voor iets anders gebruiken, en dan wint de betekenis. `max` is daar het schoolvoorbeeld van, en staat op drie plekken:

1. **Bij Form** als het een invoergrens is, naast `min` en `step` (`nldd-time-field`).
2. **Direct achter de prop die hij begrenst** als hij alleen de weergave daarvan aftopt. De `max` van `nldd-badge` maakt van een te hoog `number` een "max+" en betekent niets zonder `number`.
3. **Vooraan, bij groep 1**, als hij bepaalt hóéveel er verschijnt. De `max` van `nldd-avatar-group` laat avatars weg en zet er een `+N`-knop voor in de plaats: je ziet iets anders staan, en dat is een visueel dominante keuze, geen detail.

```
[1. Visueel dominant]
variant, outgoing, appearance, destructive, color, customColor, iconColor,
background, mainBackground, scheme, level, status, spinButtons, size, smSize, mdSize,
lgSize, smCustomSize, mdCustomSize, lgCustomSize, thickness, weight, lineHeight,
shape, corner, tile, compact, continued, minor, pulse, outline, line, dividers, dividerStart,
dividerEnd, noRibbon, layout, mainPosition, labelAlignment, formLabelAlignment,
columns, smColumns, mdColumns, lgColumns, columnCount, smColumnCount, mdColumnCount, lgColumnCount,
panes, iconOnly, responsive, showItemLabels, inspectorAsSheet,
sidebarAsSheet, primarySidebarAsSheet, inspectorAutoHidden, stickyHeader, stickyFooter,
noLogo, noBlink

[2. Sizing]
resize, rows, maxRows, width, minWidth, maxWidth, height, minHeight, maxHeight,
aspectRatio, mediaHeight, mediaAspectRatio, fullWidth, smFullHeight, grow, scrollable, fluid, soloFluid, shrinkable, mainWidth,
overlapSize, itemMinWidth, itemMaxWidth, containerSize

[3. Space]
spacing, gap, smGap, mdGap, lgGap, padding, paddingInline, paddingBlock,
paddingTop, paddingRight, paddingBottom, paddingLeft
+ smPadding…, mdPadding…, lgPadding…, layoutAreaXxxxPadding…

[4. Alignment and position]
horizontalAlignment, textAlign, verticalAlignment, align, centered, iconAligned,
direction, orientation, placement,
markerOffset, top, right, bottom, left, position, stickyTop, stickyBottom,
order, smOrder, mdOrder, lgOrder,
above, below, only, hideAbove, hideBelow, hideOn

[5. Main content]
text, shortText, supportingText, shortSupportingText, overline, author, authorHref, authorButton, authorInterestfor, authorRole, datetime, ai, markdown, reactions, label,
supportingLabel, optional, placeholder, helpText, errorText, number, details, hint, headingLevel,
icon, startIcon, endIcon, selectedIcon, containerColor,
initials, src, srcset, sizes, alt, image, imageSrcset, avatarSrc,
avatarSrcset, avatarAlt, mediaSrc, mediaSrcset, mediaSizes, mediaAlt,
objectFit, objectPosition,
lqip, decoding, fetchPriority, caption, credit,
quote, attribution, cite, definition, source, sourceHref, keys, macKeys,
windowsKeys, linuxKeys, language, diff, hyphens,
logoTitle, logoSubtitle, logoSupportingText1, logoSupportingText2, logoHref,
websiteTitle, websiteHref, sidebarLabel, backText, backHref, backInPane, dismissText

[6. Key behavior]
control, group, button, checkbox, radio, navigation, embedded, expandable,
disclosure, popupType, haspopup, popovertarget, interestfor, controls,
selectable, reorderable, attachable, exclusive, collapsible

[7. A11y]
accessibleLabel, accessibleLabeledBy, accessibleDescription,
accessibleDescribedBy, inspectorAccessibleLabel,
primarySidebarAccessibleLabel, decorative, role, landmarks, list,
rowHeader, currentType

[8. Elements: welke onderdelen er zijn]
showSearchButton, searchButton, noPicker, noFilter,
actions, reactionPopover, showActions, noCopy, lineNumbers, weekNumbers, histogram, hasDragHandle, reorderHandle,
hideAuthors, noAvatars, noArrow, arrowLength, noBackdrop, mdTitleBar, dismissible, describable, retryable,
tokenControl, hideLgText, maxItems, counter

[9. Elements content]
showText, hideText, overflowText, menuText, tooltipText, reconnectingFailedText, closedText, loadingText,
busyText, emptyText, emptySupportingText, valueText, valueFormat, valueDisplay,
shortcut, shortcutMac, shortcutWindows, shortcutLinux

[10. Elements A11y]
showAccessibleLabel, hideAccessibleLabel

[11. Behavior]
modeless, movable, hasContent, alwaysVisible,
showLoadMore, lazyLoad, collapseAnchor, contentPriority, priority, anchor,
noTab, roving, timing, tooltipPlacement, tooltipTiming, duration, lightDismiss, noLightDismiss, noCollapse,
wrap, singleLine, uppercase, syntax, annotatable, enterSends, sendKey, query,
queryMarkMode, aliases, filterFn, firstDayOfWeek, hrefPattern,
richTextEditorFor, richTextEditorCommand, sidebarSectionOnly, parent

[12. States]
selected, checked, indeterminate, rating, expanded, collapsed, open, active, reconnecting, closed,
loading, progress, loadingOlder, busy, waiting, complete, shrunk, valid, invalid, unsent, editing, edited, deleted, judging, unmet, masked,
current, empty, visible, hidden, copyUnavailable

[13. Form]
form, for, name, inputId, groupName, value, values, startValue, endValue,
start, end, range, type, inputType, keyboard, enterKey, min, max, step,
minlength, maxlength, length, pattern, match, format, accept, multiple,
directory, allowCustom, required, total, autocomplete, noSpellcheck, noTextHighlight,
href, target, rel, download, method, action, enctype, novalidate

[14. Overrides]
readonly, disabled

[15. Development]
debugOs, debugSafeTriangle
```

**Open punt**: `type` staat onder Form (HTML input type, vaakste betekenis). Voor `segmented-control` heeft het een andere semantiek (radio/checkbox-modus); kan later via een rename naar bijv. `selectionMode` opgelost worden.

```typescript
import { html, nothing } from 'lit';
import './{naam}.ts';
import { ICONS } from '../../content/icon/icon.ts';

export default {
	title: 'Components/{Categorie}/{DisplayName}',
	component: 'nldd-{naam}',
	tags: ['autodocs'],
	parameters: {
		componentSource: {
			file: 'src/components/{categorie}/{naam}/{naam}.ts',
			repository: 'https://github.com/NederlandseDigitaleDienst/design-system',
		},
		status: { type: 'stable' },
	},
	args: {
		size: 'md',
		startIcon: '',
		fullWidth: false,
		disabled: false,
	},
	argTypes: {
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md'],
			description: 'Componentmaat',
			table: { defaultValue: { summary: 'md' } },
		},
		startIcon: {
			name: 'start-icon',
			control: 'select',
			options: ['(geen)', ...ICONS],
			mapping: { '(geen)': '' },
			description: 'Icoon voor de tekst',
			table: { defaultValue: { summary: '(geen)' } },
		},
		fullWidth: {
			name: 'full-width',
			control: 'boolean',
			description: 'Full width',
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
	size,
	startIcon,
	fullWidth,
	disabled,
}: Record<string, unknown>) => html`
	<nldd-{naam}
		size=${size || nothing}
		start-icon=${startIcon || nothing}
		?full-width=${fullWidth}
		?disabled=${disabled}
	>Label</nldd-{naam}>
`;

export const Standaard = Template.bind({});
```

---

## TEST TEMPLATE

**`{naam}.test.ts`:**

```typescript
import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.ts';
import './{naam}.ts';

describe('nldd-{naam}', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-{naam}></nldd-{naam}>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});
});
```

---

## VERPLAATSEN IN DE DOM

Een element dat verplaatst wordt (een sheet naar `document.body`, een rij die je versleept, een `Teleport` in Vue) krijgt `disconnectedCallback` en daarna `connectedCallback`. `firstUpdated` komt niet opnieuw, en een `slotchange` ook niet, want de slot houdt zijn inhoud.

Wat `disconnectedCallback` afbreekt, zet `connectedCallback` dus weer op. Zet het opzetten in een eigen methode en roep die op twee plekken aan: in `firstUpdated`, en in `connectedCallback` achter `if (this.hasUpdated)`. Laat die methode ook meteen bijwerken wat de observer anders had gemeld, want er kan iets veranderd zijn terwijl het element los was.

```typescript
override connectedCallback(): void {
	super.connectedCallback();
	// Moved in the DOM: `firstUpdated` does not come again.
	if (this.hasUpdated) this._watchRows();
}

override firstUpdated(): void {
	this._watchRows();
}

override disconnectedCallback(): void {
	super.disconnectedCallback();
	this._rowsObserver?.disconnect();
	this._rowsObserver = null;
}
```

Een listener die alleen tijdens een gebaar bestaat (een `pointerup` na een `pointerdown`) valt hierbuiten: die ruim je bij loskoppelen op en hoeft niet terug te komen.

`src/reconnect.test.ts` meet dit. Hij telt welke observers en listeners leven, verplaatst het component en faalt op wat er daarna niet meer is. Zet een component dat iets opzet in `firstUpdated` of vanuit een `slotchange` daar in `CASES`, met markup waarin dat ook echt gebeurt.

---

## MELDVLAK (LIVE REGION)

Een component dat iets zegt zonder het te tonen (een bestand is toegevoegd, de limiet is bereikt), doet dat met een meldvlak: een leeg element met `role="status"`, of `aria-live` met `aria-atomic`, dat `LiveRegionController` uit `src/utilities/live-region.ts` vult.

- **Zet het als laatste in de template.** Een schermlezer meldt een wijziging waar het vlak ook staat, maar wie met de virtuele cursor door de pagina loopt, leest de tekst die erin staat op die plek. Achteraan breekt die niets op.
- **Niet in iets dat `hidden` of `inert` kan worden.** Daar zegt het niets. Een overlay is de uitzondering: in een modale dialog is alles erbuiten inert, dus daar staat het vlak in de overlay.
- **Zeg je wat er gebeurde, geef de controller dan `{ transient: true }`.** Hij maakt het vlak dan weer leeg nadat de tekst gezegd is. Een toestand die blijft (de verbinding is weg) laat je staan, want die moet je later nog kunnen lezen.

---

## i18n

Zie `/translation-keys` skill voor alle conventies rond translation keys, types en implementatie.

---

## SPACER COMPONENT

Gebruik `<nldd-spacer>` voor ruimte tussen verschillende soorten componenten die elkaar direct opvolgen:

```html
<!-- Vaste spacing op alle breakpoints -->
<nldd-spacer size="32"></nldd-spacer>

<!-- Per breakpoint anders -->
<nldd-spacer sm-size="16" md-size="24" lg-size="32"></nldd-spacer>

<!-- Vult beschikbare ruimte op -->
<nldd-spacer size="flexible"></nldd-spacer>
```

**Beschikbare sizes:** 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 44, 48, 56, 64, 80, 96, flexible

**Per-viewport overrides:** `sm-size` (max 640px), `md-size` (641–1007px), `lg-size` (min 1008px). Niet expliciet gezet → val terug op `size`.

---

## FORMATTING

Er is geen automatische formatter. Volg deze regels handmatig.

### Algemeen
- Gebruik **tabs** voor indentatie
- Enkele aanhalingstekens voor strings
- Puntkomma's aan einde van statements
- Trailing comma's in objecten en arrays

### HTML
- Gebruik HTML, niet XHTML: `>` niet `/>` voor void elements:
```html
<!-- GOED -->
<input class="checkbox__input" type="checkbox">

<!-- FOUT -->
<input class="checkbox__input" type="checkbox" />
```

### CSS (`.styles.ts`)
- Property waarden altijd op **één regel**, ook als ze lang zijn
- Sorteer rules per element; houd alle gedrag voor een element bij elkaar
- **Property-volgorde binnen een rule: Concentric CSS** ([bron](https://rhodesmill.org/brandon/2011/concentric-css/)) — van buiten de box naar binnen. Ná de `--_*` vars (die staan bovenin `:host`):
  1. `box-sizing`, `display`, `position`, `inset` / `top` / `right` / `bottom` / `left`, `float`, `clear`
  2. `visibility`, `opacity`, `z-index`
  3. `margin`
  4. `outline`, `outline-offset`, `border`, `border-radius`, `box-shadow`
  5. `background`, `background-*`
  6. `cursor`, `pointer-events`
  7. `width` / `min-width` / `max-width`, `height` / `min-height` / `max-height`, `overflow`
  8. `padding`
  9. layout van kinderen: `flex-*`, `grid-*`, `gap`, `align-*`, `justify-*`, `place-*`, `order`, `vertical-align`, `text-align`
  10. inhoud: `color`, `font` / `font-*`, `line-height`, `letter-spacing`, `text-decoration`, `text-overflow`, `white-space`, `content`
  11. gedrag/effect: `transition`, `transform`, `animation`, `appearance`, `isolation`, `-webkit-tap-highlight-color`
  Pseudo-elementen: `content: ''` mag bovenaan (vóór 1). Responsive breakpoint-`@container`/`@media` blijven genest, ná de properties van die rule.
- **CSS nesting** voor *responsive* breakpoint-overrides (`@container` en `@media` met sm/md/lg) — genest in de element/`:host` rule. **State/toegankelijkheid-`@media`** (`forced-colors`, `prefers-reduced-motion`, `hover`) **niet nesten** — als los blok direct ná de element-rule die het wijzigt; géén aparte sectie ervoor
- Declareer **alle** lokale CSS variabelen (`--_*`) **bovenin `:host`**, gevolgd door een lege regel die ze scheidt van de overige properties. Inclusief responsive overrides via `@container` nesting. Elementen gebruiken alleen `var(--_button-foo)`, nooit fallbacks: niet `var(--_button-foo, 100)`
- **Naam van een `--_*` var: `{component}-{element}-{property}`**: de component voorop, dan het element, de CSS-property achteraan (`--_step-cell-marker-size`, `--_step-bar-control-hover-background-color`). Niet andersom: `--_step-cell-z-index-marker` leest als een familie z-indexen terwijl het een eigenschap van de marker is.
- **Volgorde van de `--_*` vars: in volgorde van eerste gebruik** in de stylesheet (de rules staan zelf in Concentric volgorde, dus dit volgt daaruit). Niet concentric- of alfabetisch sorteren. Pas dezelfde canonieke volgorde toe in élk override-blok (`:host([size=…])`, `:host([variant=…])`, `:host([expanded]…)`): elk blok somt z'n subset in die volgorde op. Herordenen is risicoloos — declaratievolgorde heeft geen cascade-effect
- Gebruik **nooit** flex shorthand (`flex: 1`), schrijf de losse properties
- Level 1 headings (`/* # Section */`): 2 lege regels ervoor, 1 erna
- Level 2 headings (`/* ## Subsection */`): 1 lege regel ervoor en erna

```css
/* GOED — CSS nesting */
.button {
	display: inline-flex;
	min-height: var(--_button-min-height);

	@container (min-width: 641px) {
		padding: var(--_button-md-padding);
	}
}

/* FOUT — niet nesten */
.button { display: inline-flex; }
@container (min-width: 641px) {
	.button { padding: var(--_button-md-padding); }
}
```

```css
/* GOED — vars bovenin :host, lege regel, dan de rest */
:host {
	--_button-min-height: var(--semantics-controls-md-min-size);
	--_top-navigation-bar-logo-width: var(--primitives-space-40);

	@container layout-container (min-width: 641px) {
		--_top-navigation-bar-logo-width: var(--primitives-space-44);
	}

	display: inline-flex;
	min-height: var(--_button-min-height);
}
.logo {
	width: var(--_top-navigation-bar-logo-width);
	height: calc(var(--_top-navigation-bar-logo-width) * 2);
}

/* FOUT — vars vermengd met properties zonder scheidingsregel */
:host {
	display: inline-flex;
	--_button-min-height: var(--semantics-controls-md-min-size);
	min-height: var(--_button-min-height);
}

/* FOUT — lokale var op element ipv :host */
.logo {
	--_top-navigation-bar-logo-width: var(--primitives-space-40);
}

/* FOUT — fallback in var() */
.button {
	min-height: var(--_button-min-height, 44px);
}
```

### Templates (`.template.ts`)
- Elk attribuut op een **eigen regel**, met drie uitzonderingen:
  - `class` staat altijd op **dezelfde regel** als het element
  - Een element met **één enkel attribuut** (zonder `class`) staat op één regel: `<nldd-title slot="header">`, niet over drie regels
  - Een **inline element in lopende tekst** (een `<span>` naast andere tekst, een `<a>` in een zin) staat in zijn geheel op één regel, attributen en inhoud erbij. Het is een stuk van de zin, en de zin moet leesbaar blijven. Heeft het zoveel attributen dat die regel te lang wordt, dan is het waarschijnlijk geen inline element
- **Een toestand als klasse:** de blok- of elementklasse staat vast in de markup, en alleen de toestanden gaan door `classMap`: `class="toggle-button ${classMap({ 'has-icon': hasIcon })}"`, of met een gewoon object in een constante en de `classMap` in de markup: `class="badge ${classMap(modifiers)}"`. Noem het object `states` voor toestanden (`is-…`, `has-…`) en `modifiers` voor BEM-modifiers (`badge--dot`). Er kan maar één `classMap` in een `class`-attribuut; heeft een element beide, voeg ze daarin samen: `classMap({ ...modifiers, ...states })`. Geen ternary in de string (`${x ? 'is-active' : ''}`), geen array met `join(' ')`, en de blokklasse niet als `true` in de `classMap`. Lit staat één expressie naast vaste tekst in `class` toe, dus een klasse die een waarde in zijn naam draagt (`is-${status}`, `slider__input--${thumb}`) blijft een gewone interpolatie
- **Nooit een class op een child component** — wrap het in een container die positie en size bepaalt; het child vult die container (bijv. `--_icon-size: 100%`). De container heet naar de functie van het child: een wrapper om een knop is `__…-button` (`toolbar__overflow-button`, niet `toolbar__overflow`)
- Geen lege regels in templates
- **Element-content op een eigen ingesprongen regel** — ook een enkele `${...}`-interpolatie; de open- en sluittag staan dan op hun eigen regel. Zo blijven regels kort en tonen diffs alleen de gewijzigde inhoud, niet de hele tag-regel. Geldt voor losstaande elementen in de template-body, en alleen als het element een blok-, flex- of grid-vak is: daar valt de witruimte aan het begin en eind van de regel weg. Een inline element in lopende tekst staat in zijn geheel op één regel (zie hierboven), want daar wordt die witruimte een spatie die je ziet, bijvoorbeeld als een onderstreping die te ver doorloopt. In `textContent` zit de witruimte altijd; trim in een test. Een kort inline `html`-fragment binnen een expressie of ternary mag op één regel blijven (zie het voorbeeld hieronder); dat opsplitsen levert juist lelijke fragmenten op.

```html
<!-- GOED — class + meerdere attributen -->
<input class="checkbox__input"
	type="checkbox"
	.checked=${component.checked}
	?disabled=${component.disabled}
	@change=${component._handleChange}
>

<!-- GOED — class + één attribuut: attribuut op eigen regel -->
<div class="checkbox__box"
	aria-hidden="true"
>

<!-- GOED — één attribuut zonder class: op één regel -->
<slot name="header"></slot>

<!-- GOED — geen class, meerdere attributen: de tag staat alleen op de eerste regel -->
<nldd-title
	text="Subsidieaanvraag"
	heading-level="1"
></nldd-title>

<!-- GOED — child component in wrapper -->
<span class="checkbox__icon">
	<nldd-icon icon="check-mark-small"></nldd-icon>
</span>

<!-- GOED — een toestand door classMap, de klasse vast in de markup -->
<div class="file-field__replace-area ${classMap({ 'is-active': replaced })}">

<!-- GOED — element-content op een eigen regel -->
<p class="dialog__supporting-text">
	${component.supportingText}
</p>

<!-- GOED — kort inline html-fragment in een ternary: mag op één regel -->
${component.hasBadge ? html`<span class="dialog__badge">${component.badge}</span>` : nothing}

<!-- GOED — inline element in lopende tekst: in zijn geheel op één regel -->
<p class="dialog__supporting-text">
	Bewaard in <span class="dialog__location" title=${component.path}>${component.location}</span>.
</p>

<!-- FOUT — inline element in lopende tekst over meer regels -->
<p class="dialog__supporting-text">
	Bewaard in <span class="dialog__location"
		title=${component.path}
	>${component.location}</span>.
</p>

<!-- FOUT — content inline op de tag-regel -->
<p class="dialog__supporting-text">${component.supportingText}</p>

<!-- FOUT — een toestand als ternary in de string, of de klasse in de classMap -->
<div class="file-field__replace-area ${replaced ? 'is-active' : ''}">
<div class=${classMap({ 'file-field__replace-area': true, 'is-active': replaced })}>

<!-- FOUT — class op child component -->
<nldd-icon class="checkbox__icon" icon="check-mark-small"></nldd-icon>

<!-- FOUT — één attribuut zonder class over drie regels -->
<nldd-title
	slot="header"
>

<!-- FOUT — eerste attribuut op de tag-regel zonder class -->
<nldd-title size="display-1"
	text="Subsidieaanvraag"
></nldd-title>

<!-- FOUT — class op aparte regel -->
<input
	class="checkbox__input"
	type="checkbox"
>
```

### Stories (`.stories.ts`)
- Zelfde formatting conventies als templates

---

## BEM NAAMGEVING

Gebruik BEM (Block Element Modifier) + state classes:

```
.block                    /* Zelfstandig component */
.block__element           /* Onderdeel van block */
.block--modifier          /* Variant van block */
```

- Block: logische naam (`.pagination`, `.checkbox`, `.button`)
- Element: na dubbele underscore `__` (`.pagination__page-button`)
- Een element zegt wat het hier doet, niet alleen welk component erin zit. Zet de context voor de volledige componentnaam: `.attachment__upload-progress-circle`, niet `.attachment__progress-circle`. Is de naam ook een attribuut of slot van het component, dan is dat de context al: `.badge__icon`, `.message__avatar`
- Modifier: na dubbele hyphen `--` (`.button--primary`)
- Geen nesting: niet `.block__element__subelement`
- **Subcomponent van een block** (`nldd-{block}-{sub}`, geleverd bij en gebruikt binnen `nldd-{block}`): de shadow root gebruikt het ouder-block — root-element `.{block}__{sub}`, diepere elementen geplat met een streepje: `.{block}__{sub}-{element}`. Voorbeelden: `.menu__group-title` in `nldd-menu-group`, `.progress-bar__segment-indicator-tooltip-area` in `nldd-progress-bar-segment-indicator`. Zelfstandige componenten blijven hun eigen block (`.menu-bar-item`, `.text-cell`).
- Modifiers zijn aanvullend, nooit vervanging van base class

**Varianten vs states:**
- **BEM modifiers** voor varianten (vast): `button--primary`, `button--sm`
- **State classes** voor wisselende toestanden: `list-item.is-dragging`, `page-button.is-current`

```html
<button class="button button--primary">
<div class="list-item is-dragging">
<button class="pagination__page-button is-current">
```

---

## SLOTTED CONTENT & HOST-CSS ISOLATIE

Slotted (light-DOM) content leeft in het document van de consument. Document-CSS (Tailwind Preflight, Bootstrap Reboot, een eigen host-reset) verslaat daardoor een component z'n `::slotted()`-regels voor elke *normale* declaratie — **ongeacht specificiteit**. Zonder bescherming bloedt host-styling door en breekt de consistentie tussen overheidssites.

**Getypeerde/eigen slots** (specifiek element of `[slot=…]` waarvan de DS de styling bezit: `h1`, `a`, `p`, `img`, `[slot="title"]`, een native `<select>`) → gebruik `slottedReset`, en bij tekst ook `inheritedTextReset`, uit `assets/styles/slotted-reset.js`. Zet de reset vooraan en je eigen declaraties erná, **elk `!important`** (anders verslaat `all: revert !important` je eigen waarden):

```ts
import { slottedReset, inheritedTextReset } from '../../../assets/styles/slotted-reset.js';

::slotted(:not([slot])) {
	${slottedReset}
	${inheritedTextReset}
	color: var(--semantics-content-color) !important;
	font: var(--_title-font) !important;
}
```

Andere regels die hetzelfde slotted element raken (`:hover`, `@media`, een specifiekere override) moeten dan óók `!important`.

**Eigen shadow-tekst** (tekst die het component zélf rendert: labels, waarden, `::before`-content) → zet `${inheritedTextReset}` op `:host`, als guard-blok direct ná de `--_*` vars en vóór de overige properties. Dat blokkeert geërfde host-typografie (`letter-spacing`/`text-transform`/`text-align`) die anders via `body → host → :host` in je shadow-tekst lekt. **Géén `all: revert` op `:host`** — dat zou de eigen layout van het component slopen; alleen `inheritedTextReset`.

```css
:host {
	--_button-foo: …;

	${inheritedTextReset}
	display: …;
}
```

**Generieke `::slotted(*)`** en **custom-element/icon-slots** (`::slotted(nldd-*)`, `[slot="icon"]`) → **met rust laten**. De reset zou willekeurige content (vaak een ander nldd-component met eigen `:host`) naar UA terugzetten; die inhoud hardent zichzelf. Leg hooguit een losse structuur-prop (`flex-shrink`, `display`) `!important` op waar een host functionaliteit zou breken.

**Document-level componenten** (`*.css` zoals `rich-text.css` via `global.css`) zijn een ánder geval: hun descendant-selectors (`nldd-rich-text h1`, specificiteit 0,0,2) verslaan Preflight's kale `h1{}` (0,0,1) al op specificiteit. Geen reset/`!important` nodig voor de Preflight-case.

`text-align` zit in `inheritedTextReset` (gelockt op `start`, RTL-veilig) — de host mag niet centreren of justifyen. Heeft een component alignment nodig, bied het expliciet aan: `:host([align="center"]) ::slotted(…) { text-align: center !important }`.

**Host-layout (margin/padding/border op `:host`)** → dezelfde cascade-regel raakt ook de host zelf: een consumer-reset (`* { margin: 0; padding: 0; border: 0 }`, Tailwind Preflight's `border-width: 0`) matcht het host-element en verslaat elke normale `:host`-declaratie, ongeacht specificiteit. Doctrine:

1. **Het visuele kader hoort op een wrapper-element** in de shadow root (bv. `.banner`), niet op `:host`. De host draagt alleen het externe contract: `display`, externe sizing (`width`), positie, custom properties en `inheritedTextReset`.
2. **Kan een declaratie niet naar binnen** (negatieve margins, subgrid-deelnemers waar een wrapper de kolomrelatie breekt) → dan `!important` op de host-declaratie, met een comment die uitlegt waarom. Let op: elke andere host-rule die dezelfde property zet (varianten, `:last-child`-suppressies) moet dan óók `!important`. Gewone marges kunnen wél naar binnen met een `flow-root`-host (eigen formatting context, marge blijft interieur — zie menu-group), en een query-container kan mee naar binnen zolang de padding meeverhuist (zie container: host > `.container` > `.container__inner`).
3. `npm run validate:host-styles` (onderdeel van de build) flagt margin/padding/border met een niet-nulwaarde zonder `!important` direct op `:host`.

---

## CHECKLIST

**CSS:**
- [ ] Semantics → primitives, alleen via een lokale `--_{component}-*` in `:host`
- [ ] Concentric property-volgorde binnen elke rule
- [ ] Geen fallback waarden
- [ ] Geen hardcoded waarden; geen `!important` — behalve in de slotted-reset (`::slotted()`), de host-text-reset (`:host`) en host-layout die niet naar een wrapper kan (zie SLOTTED CONTENT & HOST-CSS ISOLATIE)
- [ ] Geen margin/padding/border op `:host` zonder wrapper of `!important` — `npm run validate:host-styles` bewaakt dit
- [ ] Geen `cursor: pointer`
- [ ] Disabled: `var(--primitives-opacity-disabled)`

**Invoercomponent (staat in een nldd-form-field):**
- [ ] `static isFormInput = true`
- [ ] Eigen `focus()` naar de control eronder
- [ ] `accessible-label`, tenzij het component zijn control al zelf benoemt
- [ ] Opgenomen in de tabellen in `form-field.test.ts`

**Accessibility:**
- [ ] ARIA attributes
- [ ] Keyboard navigation
- [ ] Meldvlak als laatste in de template, `transient` voor wat er gebeurde (zie MELDVLAK)
- [ ] `@media (prefers-reduced-motion)`
- [ ] `@media (forced-colors: active)`

**TypeScript:**
- [ ] TypeScript types correct
- [ ] `declare global` block
- [ ] Private methods met underscore
- [ ] Een constante met een maat heeft de eenheid achteraan in zijn naam: `CONTINUE_WITHIN_MS`, `SCROLL_EDGE_PX`, `PARSE_BUDGET_MS`. Een aantal of verhouding heeft geen eenheid, daar zegt de naam wat er geteld wordt (`MAX_LINES`, `LONG_CODE_LINES`, `INITIALS_FIT_RATIO`)
- [ ] Een constante met een CSS-selector eindigt op `_SELECTOR`, een met een media query op `_QUERY`. Het begin zegt wat hij aanwijst: `OPEN_OVERLAY_SELECTOR`, `CONTROL_SELECTOR`, `LOW_SCREEN_QUERY`
- [ ] Geen inline styles of templates in de component class
- [ ] Wat `disconnectedCallback` afbreekt, komt terug vanuit `connectedCallback`, en het component staat in `src/reconnect.test.ts` (zie VERPLAATSEN IN DE DOM)

**Taal:**
- [ ] Story namen, JSDoc en component docs in het Nederlands
- [ ] Een toestandsstory heet "Toestand" plus het letterlijke attribuut (`name: 'Toestand disabled'`), zie Namen van de stories
- [ ] Code comments in het Engels — **US English** (`color`, `behavior`, `center`, `gray`, `-ize`), niet Brits

**Shadow DOM:**
- [ ] Geen `part` attributen op shadow DOM elementen

**Verificatie:**
- [ ] Website gestart (`npm run www`)
- [ ] Component visueel gecontroleerd op zijn pagina (`/componenten/<naam>/`)
