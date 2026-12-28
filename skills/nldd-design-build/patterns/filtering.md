<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/filtering/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: filteren

Met filters maken mensen een lijst kleiner, tot alleen overblijft wat ze zoeken. Gebruik ze als de lijst te lang is om door te kijken. Hoe je de lijst zelf opbouwt, staat bij [lijst](list.md).

## Compositie

```
nldd-shell
  └─ nldd-page
       └─ nldd-sidebar-section      sidebar-label, breed een kolom, smal een sheet
            ├─ nldd-title           slot="header", boven beide kolommen
            ├─ nldd-container       slot="sidebar", met padding
            │    ├─ nldd-skip-link  href naar de resultaten, alleen in de kolom
            │    ├─ nldd-title      per filtergroep
            │    └─ nldd-list       een rij per optie, de rij is de checkbox
            ├─ nldd-toolbar         zoeken links, de knop naar de filters rechts
            ├─ nldd-container       layout="wrap", de strip met actieve filters
            │    └─ nldd-token      control="dismiss", één per actieve waarde
            ├─ nldd-text            het aantal resultaten, met aria-live
            └─ nldd-list            met slot="no-results"
                 └─ nldd-list-item  de naam, de status als dot, een chevron
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-sidebar-section
      sidebar-label="Filters"
      translations='{"components.sidebar-section.sheet-dismiss-action": "Klaar"}'
    >
      <nldd-title
        slot="header"
        size="display-2"
        text="Dossiers"
        heading-level="1"
      ></nldd-title>

      <nldd-container
        slot="sidebar"
        padding="16"
        padding-bottom="8"
      >
        <nldd-skip-link
          id="filters-overslaan"
          sidebar-section-only="expanded"
          text="Sla filters over"
          href="#resultaten"
        ></nldd-skip-link>
        <nldd-title
          size="display-5"
          text="Status"
          heading-level="2"
        ></nldd-title>
        <nldd-spacer size="8"></nldd-spacer>
        <nldd-list
          appearance="simple"
          dividers="never"
          accessible-label="Status"
        >
          <nldd-list-item
            checkbox
            checked
          >
            <nldd-cell>
              <nldd-checkbox decorative checked></nldd-checkbox>
            </nldd-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell text="In behandeling"></nldd-text-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell
              width="fit-content"
              horizontal-alignment="right"
              color="secondary"
              text="12"
            ></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item
            checkbox
            checked
          >
            <nldd-cell>
              <nldd-checkbox decorative checked></nldd-checkbox>
            </nldd-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell text="Afgerond"></nldd-text-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell
              width="fit-content"
              horizontal-alignment="right"
              color="secondary"
              text="4"
            ></nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
        <nldd-spacer size="24"></nldd-spacer>
        <nldd-title
          size="display-5"
          text="Team"
          heading-level="2"
        ></nldd-title>
        <nldd-spacer size="8"></nldd-spacer>
        <nldd-list
          appearance="simple"
          dividers="never"
          accessible-label="Team"
        >
          <nldd-list-item checkbox>
            <nldd-cell>
              <nldd-checkbox decorative></nldd-checkbox>
            </nldd-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell text="Uitvoering"></nldd-text-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell
              width="fit-content"
              horizontal-alignment="right"
              color="secondary"
              text="9"
            ></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item checkbox>
            <nldd-cell>
              <nldd-checkbox decorative></nldd-checkbox>
            </nldd-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell text="Beleid"></nldd-text-cell>
            <nldd-spacer-cell size="8"></nldd-spacer-cell>
            <nldd-text-cell
              width="fit-content"
              horizontal-alignment="right"
              color="secondary"
              text="7"
            ></nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
      </nldd-container>

      <nldd-toolbar accessible-label="Zoeken en filteren">
        <nldd-toolbar-item
          slot="start"
          min-width="240px"
          width="100%"
          max-width="560px"
        >
          <nldd-search-field placeholder="Zoeken"></nldd-search-field>
          <nldd-menu-item
            slot="overflow"
            icon="search"
            text="Zoeken"
          ></nldd-menu-item>
        </nldd-toolbar-item>

        <nldd-toolbar-item
          id="filters-openen"
          slot="end"
          sidebar-section-only="collapsed"
        >
          <nldd-button
            appearance="secondary"
            start-icon="filter"
            text="Filters"
          ></nldd-button>
          <nldd-menu-item
            slot="overflow"
            icon="filter"
            text="Filters"
          ></nldd-menu-item>
        </nldd-toolbar-item>
      </nldd-toolbar>

      <nldd-spacer size="16"></nldd-spacer>

      <nldd-container
        layout="wrap"
        gap="8"
        vertical-alignment="center"
      >
        <nldd-token
          text="Status: In behandeling"
          control="dismiss"
        ></nldd-token>
        <nldd-token
          text="Status: Afgerond"
          control="dismiss"
        ></nldd-token>
      </nldd-container>

      <nldd-spacer size="16"></nldd-spacer>

      <nldd-text
        size="sm"
        color="secondary"
        aria-live="polite"
      >
        <p>2 dossiers</p>
      </nldd-text>

      <nldd-spacer size="4"></nldd-spacer>

      <nldd-list
        id="resultaten"
        accessible-label="Dossiers"
      >
        <nldd-inline-dialog
          slot="no-results"
          icon="magnifier"
          text="Geen dossiers gevonden"
          supporting-text="Pas je zoekopdracht of filters aan."
        ></nldd-inline-dialog>
        <nldd-list-item href="#dossier-d-318">
          <nldd-text-cell
            hide-below="md"
            text="Dossier D-318"
            supporting-text="Team Uitvoering"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-above="sm"
            supporting-text="Team Uitvoering"
          >
            <p>
              Dossier D-318
              <nldd-badge
                size="sm"
                color="neutral"
                text="In behandeling"
              ></nldd-badge>
            </p>
          </nldd-text-cell>
          <nldd-spacer-cell
            size="8"
            hide-below="md"
          ></nldd-spacer-cell>
          <nldd-cell hide-below="md">
            <nldd-badge
              color="neutral"
              decorative
            ></nldd-badge>
          </nldd-cell>
          <nldd-spacer-cell
            size="8"
            hide-below="md"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            width="fit-content"
            text="In behandeling"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#dossier-d-319">
          <nldd-text-cell
            hide-below="md"
            text="Dossier D-319"
            supporting-text="Team Beleid"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-above="sm"
            supporting-text="Team Beleid"
          >
            <p>
              Dossier D-319
              <nldd-badge
                size="sm"
                color="success"
                text="Afgerond"
              ></nldd-badge>
            </p>
          </nldd-text-cell>
          <nldd-spacer-cell
            size="8"
            hide-below="md"
          ></nldd-spacer-cell>
          <nldd-cell hide-below="md">
            <nldd-badge
              color="success"
              decorative
            ></nldd-badge>
          </nldd-cell>
          <nldd-spacer-cell
            size="8"
            hide-below="md"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            width="fit-content"
            text="Afgerond"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-sidebar-section>
  </nldd-page>
</nldd-shell>
```

Het voorbeeld is smal, dus de filters zitten hier achter een knop. Op een breed scherm staan ze in een kolom links.

## Waarom zo

**Zet de filters naast de lijst zolang het past.** Je ziet de lijst dan veranderen terwijl je kiest. Is er te weinig ruimte, dan schuift de [`nldd-sidebar-section`](../../nldd-design/reference.md#nldd-sidebar-section) dezelfde filters in een sheet. De keuzes blijven staan, dus bouw geen tweede set.

**Laat een filter meteen werken.** Een knop om de filters toe te passen is niet nodig. Noem de knop die de sheet sluit daarom "Klaar" en niet "Sluit". Bij "Sluit" kan iemand twijfelen of de keuzes meetellen.

**Toon welke filters aanstaan, niet hoeveel.** Elke gekozen waarde is een [`nldd-token`](../../nldd-design/reference.md#nldd-token) boven de lijst, met een kruisje om hem weg te halen. Doe dat ook met een waarde die niets oplevert. Anders is de lijst leeg en ziet niemand waarom.

**Zet er geen knop bij die alles wist.** Die staat vlak bij de kruisjes, en een misklik kost dan de hele selectie. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**Zeg hoeveel resultaten er zijn.** "2 dossiers" laat zien wat een filter deed, en hoeveel er buiten beeld staat. Houd het klein, tussen de filters en de lijst. Laat het weg als er niets gefilterd is.

**Leg uit waarom de lijst leeg is.** Vul `slot="no-results"` met een zin die zegt wat iemand kan aanpassen. Het zoekveld en de filters blijven staan.

**Zet zoeken in dezelfde werkbalk als de knop naar de filters.** Ze maken allebei de lijst kleiner. Hoe de balk op een smal scherm werkt, staat bij [werkbalk met acties](toolbar-with-actions.md).

**Maak de hele rij van een filter klikbaar.** Dat is een groter doel dan alleen het vakje, en er past een aantal achter de naam.

## Gedrag dat je zelf schrijft

- **Het vakje in de rij:** luister naar `change` op de [`nldd-list-item`](../../nldd-design/reference.md#nldd-list-item) en zet `checked` ook op de [`nldd-checkbox`](../../nldd-design/reference.md#nldd-checkbox) erin. Anders is de rij gekozen zonder dat je het ziet.
- **De knop naar de filters:** toon hem alleen als de filters in de sheet zitten, met `sidebar-section-only="collapsed"`. Staat hij in het menu van de werkbalk, luister dan naar `select` en roep `show()` aan.
- **De rij met tokens:** haal met het laatste token ook de rij en de ruimte erboven weg. Anders blijft er een gat boven de lijst.

## Toegankelijkheid

Zorg zelf voor:

- `aria-live="polite"` op het aantal resultaten. Zonder dat hoort iemand met een schermlezer niet dat de lijst veranderde
- een [`nldd-skip-link`](../../nldd-design/reference.md#nldd-skip-link) boven de filters, naar het `id` van de lijst. Verberg hem in de sheet, met `sidebar-section-only="expanded"`
- een `sidebar-label` op de sectie
- een naam voor het zoekveld. Is de `placeholder` een voorbeeld, zet er dan een `accessible-label` op

## Regels

Hints: zo is het bedoeld. Die laten niets falen.

- `filter-no-clear-all`: Let each nldd-token remove its own filter instead: one misclick here costs the whole selection, with no way back.
- `filter-no-options-as-fields`: Make the options rows of an nldd-list, with `checkbox` on the row: the whole row is the target and there is nothing to submit.
- `filter-sheet-needs-done`: Set the sheet's close button to "Klaar" through `translations`: a filter works at once, so there is nothing to abort.
- `filter-sidebar-needs-skip-link`: Put an nldd-skip-link above the filters, with an `href` to the results, so a keyboard user need not pass every filter.
- `filter-token-needs-dismiss`: Set control="dismiss": each token is its own way back.
- `row-checkbox-needs-decorative`: Set `decorative`: the row is the checkbox, and this one only shows its state.
- `sidebar-section-needs-label`: Set `sidebar-label`: it names the sidebar and titles the sheet it becomes.
- `token-strip-needs-wrap`: Set layout="wrap" on the strip: the default stacks the tokens under each other.
- `toolbar-search-needs-limits`: Give the toolbar item a `min-width` and a `max-width`, so the field shrinks along without becoming unreadable.
