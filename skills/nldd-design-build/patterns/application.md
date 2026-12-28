<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/application/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: applicatie

Kies een applicatie als mensen tijdens een taak vaak tussen views wisselen, bijvoorbeeld om gegevens te bekijken, te vergelijken en te bewerken. Alle views staan dan in één omgeving naast elkaar. Komen bezoekers vooral om te lezen, bouw dan een website met losse pagina's op de [paginaopbouw](page-structure.md).

## Compositie

```
nldd-shell                                 de buitenste schil
  └─ nldd-bar-split-view                      balken boven of onder de inhoud
       ├─ nldd-status-bar                     slot="status-bar", alleen als er iets te melden is
       ├─ nldd-container                      slot="toolbar-md", hide-below="md" hide-above="md", met padding
       │    └─ nldd-toolbar                   de hoofdwerkbalk, met een zoekknop
       ├─ nldd-container                      slot="toolbar-lg", hide-below="lg", met padding
       │    └─ nldd-toolbar                   dezelfde balk, met een zoekveld
       ├─ nldd-navigation-split-view          slot="main"
       │    └─ nldd-page                      slot="primary-sidebar", "secondary-sidebar", "main", "inspector"
       │         ├─ nldd-top-title-bar        slot="header", collapse-anchor
       │         └─ nldd-simple-section
       │              ├─ nldd-title           slot="header", het anker van de balk
       │              ├─ nldd-toolbar         de acties van dit paneel
       │              └─ de inhoud            een lijst, een formulier, een detail
       └─ nldd-container                      slot="toolbar-sm", hide-above="sm", met padding
            └─ nldd-toolbar                   size="lg", dezelfde acties als icoon met label

nldd-sheet                                    het detail van een rij, in de document-root
```

```html
<nldd-shell>
  <nldd-bar-split-view>
    <nldd-container
      slot="toolbar-md"
      hide-below="md"
      hide-above="md"
      padding="8"
    >
      <nldd-toolbar accessible-label="Mijn Dienst">
        <nldd-toolbar-item
          slot="start"
          priority="3"
        >
          <nldd-tab-bar
            navigation
            accessible-label="Secties"
          >
            <nldd-tab-bar-item
              href="#dossiers"
              text="Dossiers"
              current
            ></nldd-tab-bar-item>
            <nldd-tab-bar-item
              href="#aanvragen"
              text="Aanvragen"
            ></nldd-tab-bar-item>
          </nldd-tab-bar>
          <nldd-menu-group
            slot="overflow"
            text="Secties"
          >
            <nldd-menu-item
              type="radio"
              text="Dossiers"
              selected
            ></nldd-menu-item>
            <nldd-menu-item
              type="radio"
              text="Aanvragen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>

        <nldd-toolbar-item
          slot="end"
          priority="2"
        >
          <nldd-button
            appearance="secondary"
            start-icon="search"
            text="Zoeken"
          ></nldd-button>
          <nldd-menu-item
            slot="overflow"
            icon="search"
            text="Zoeken"
          ></nldd-menu-item>
        </nldd-toolbar-item>

        <nldd-toolbar-item
          slot="end"
          priority="1"
        >
          <nldd-icon-button
            icon="account"
            text="Account"
            expandable
          >
            <nldd-menu
              slot="popup"
              placement="bottom-end"
            >
              <nldd-menu-item
                icon="profile"
                text="Mijn profiel"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="settings"
                text="Instellingen"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="info"
                text="Over Mijn Dienst"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="help"
                text="Help"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="logout"
                text="Uitloggen"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-icon-button>
          <nldd-menu-group
            slot="overflow"
            text="Account"
          >
            <nldd-menu-item
              icon="profile"
              text="Mijn profiel"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="settings"
              text="Instellingen"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="info"
              text="Over Mijn Dienst"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="help"
              text="Help"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="logout"
              text="Uitloggen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>
      </nldd-toolbar>
    </nldd-container>

    <nldd-container
      slot="toolbar-lg"
      hide-below="lg"
      padding="8"
    >
      <nldd-toolbar accessible-label="Mijn Dienst">
        <nldd-toolbar-item
          slot="start"
          priority="3"
        >
          <nldd-tab-bar
            navigation
            accessible-label="Secties"
          >
            <nldd-tab-bar-item
              href="#dossiers"
              text="Dossiers"
              current
            ></nldd-tab-bar-item>
            <nldd-tab-bar-item
              href="#aanvragen"
              text="Aanvragen"
            ></nldd-tab-bar-item>
          </nldd-tab-bar>
          <nldd-menu-group
            slot="overflow"
            text="Secties"
          >
            <nldd-menu-item
              type="radio"
              text="Dossiers"
              selected
            ></nldd-menu-item>
            <nldd-menu-item
              type="radio"
              text="Aanvragen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>

        <nldd-toolbar-item
          slot="center"
          min-width="240px"
          width="33%"
          max-width="480px"
          priority="2"
        >
          <nldd-search-field
            placeholder="Zoek een dossier"
            accessible-label="Zoeken"
          ></nldd-search-field>
          <nldd-menu-item
            slot="overflow"
            icon="search"
            text="Zoeken"
          ></nldd-menu-item>
        </nldd-toolbar-item>

        <nldd-toolbar-item
          slot="end"
          priority="1"
        >
          <nldd-icon-button
            icon="account"
            text="Account"
            expandable
          >
            <nldd-menu
              slot="popup"
              placement="bottom-end"
            >
              <nldd-menu-item
                icon="profile"
                text="Mijn profiel"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="settings"
                text="Instellingen"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="info"
                text="Over Mijn Dienst"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="help"
                text="Help"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="logout"
                text="Uitloggen"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-icon-button>
          <nldd-menu-group
            slot="overflow"
            text="Account"
          >
            <nldd-menu-item
              icon="profile"
              text="Mijn profiel"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="settings"
              text="Instellingen"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="info"
              text="Over Mijn Dienst"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="help"
              text="Help"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="logout"
              text="Uitloggen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>
      </nldd-toolbar>
    </nldd-container>

    <nldd-navigation-split-view slot="main">
      <nldd-page
        slot="primary-sidebar"
        accessible-label="Navigatie"
        sticky-header
      >
        <nldd-top-title-bar
          slot="header"
          text="Dossiers"
          heading-level="2"
          collapse-anchor="zijbalk-titel"
        ></nldd-top-title-bar>
        <nldd-simple-section>
          <nldd-title
            id="zijbalk-titel"
            slot="header"
            size="display-4"
            text="Dossiers"
            heading-level="2"
          ></nldd-title>
          <nldd-list
            type="navigation"
            accessible-label="Dossiers filteren"
          >
            <nldd-list-item
              href="#alle-dossiers"
              current
            >
              <nldd-text-cell text="Alle dossiers"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item href="#team-uitvoering">
              <nldd-text-cell text="Team Uitvoering"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item href="#gearchiveerd">
              <nldd-text-cell text="Gearchiveerd"></nldd-text-cell>
            </nldd-list-item>
          </nldd-list>
        </nldd-simple-section>
      </nldd-page>

      <nldd-page
        slot="main"
        landmarks="page"
        sticky-header
      >
        <nldd-top-title-bar
          slot="header"
          text="Alle dossiers"
          back-text="Dossiers"
          collapse-anchor="dossiers-titel"
        ></nldd-top-title-bar>
        <nldd-simple-section>
          <nldd-title
            id="dossiers-titel"
            slot="header"
            size="display-2"
            text="Alle dossiers"
            heading-level="1"
          ></nldd-title>
          <nldd-toolbar accessible-label="Alle dossiers">
            <nldd-toolbar-item
              slot="start"
              priority="2"
            >
              <nldd-button
                appearance="primary"
                start-icon="add"
                text="Nieuw dossier"
              ></nldd-button>
              <nldd-menu-item
                slot="overflow"
                text="Nieuw dossier"
              ></nldd-menu-item>
            </nldd-toolbar-item>
            <nldd-toolbar-item slot="end">
              <nldd-button
                appearance="secondary"
                start-icon="filter"
                text="Filter"
              ></nldd-button>
              <nldd-menu-item
                slot="overflow"
                icon="filter"
                text="Filter"
              ></nldd-menu-item>
            </nldd-toolbar-item>
          </nldd-toolbar>
          <nldd-spacer size="16"></nldd-spacer>
          <nldd-list accessible-label="Alle dossiers">
            <nldd-list-item href="#dossier-d-318">
              <nldd-text-cell
                text="Dossier D-318"
                supporting-text="In behandeling"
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
                text="Dossier D-319"
                supporting-text="Afgerond"
              ></nldd-text-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-icon-cell
                size="20"
                color="secondary"
                icon="chevron-right"
              ></nldd-icon-cell>
            </nldd-list-item>
          </nldd-list>
        </nldd-simple-section>
      </nldd-page>
    </nldd-navigation-split-view>
    <nldd-container
      slot="toolbar-sm"
      hide-above="sm"
      padding="8"
    >
      <nldd-toolbar
        size="lg"
        accessible-label="Mijn Dienst"
      >
        <nldd-toolbar-item slot="start">
          <nldd-tab-bar
            navigation
            accessible-label="Secties"
          >
            <nldd-tab-bar-item
              icon="folder"
              href="#dossiers"
              text="Dossiers"
              current
            ></nldd-tab-bar-item>
            <nldd-tab-bar-item
              icon="text-document"
              href="#aanvragen"
              text="Aanvragen"
            ></nldd-tab-bar-item>
          </nldd-tab-bar>
          <nldd-menu-group
            slot="overflow"
            text="Secties"
          >
            <nldd-menu-item
              type="radio"
              text="Dossiers"
              selected
            ></nldd-menu-item>
            <nldd-menu-item
              type="radio"
              text="Aanvragen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>

        <nldd-toolbar-item slot="end">
          <nldd-icon-button
            icon="search"
            text="Zoeken"
          ></nldd-icon-button>
          <nldd-menu-item
            slot="overflow"
            icon="search"
            text="Zoeken"
          ></nldd-menu-item>
        </nldd-toolbar-item>

        <nldd-toolbar-item slot="end">
          <nldd-icon-button
            icon="account"
            text="Account"
            expandable
          >
            <nldd-menu
              slot="popup"
              placement="top-end"
            >
              <nldd-menu-item
                icon="profile"
                text="Mijn profiel"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="settings"
                text="Instellingen"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="info"
                text="Over Mijn Dienst"
              ></nldd-menu-item>
              <nldd-menu-item
                icon="help"
                text="Help"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                icon="logout"
                text="Uitloggen"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-icon-button>
          <nldd-menu-group
            slot="overflow"
            text="Account"
          >
            <nldd-menu-item
              icon="profile"
              text="Mijn profiel"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="settings"
              text="Instellingen"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="info"
              text="Over Mijn Dienst"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="help"
              text="Help"
            ></nldd-menu-item>
            <nldd-menu-item
              icon="logout"
              text="Uitloggen"
            ></nldd-menu-item>
          </nldd-menu-group>
        </nldd-toolbar-item>
      </nldd-toolbar>
    </nldd-container>
  </nldd-bar-split-view>
</nldd-shell>

<nldd-sheet
  placement="right"
  width="480px"
>
  <nldd-page>
    <nldd-top-title-bar
      slot="header"
      text="Dossier D-318"
      dismiss-text="Sluit"
    ></nldd-top-title-bar>
    <nldd-simple-section>
      <nldd-rich-text>
        <p>Het detail van het gekozen dossier. De lijst blijft ernaast staan, dus je ziet waar je vandaan komt.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-sheet>
```

## Navigatie

**Zet de secties in de hoofdwerkbalk.** Links staan ze in een [`nldd-tab-bar`](../../nldd-design/reference.md#nldd-tab-bar), zodat je kunt wisselen, hoe diep je ook in de structuur zit. Rechts staat het account, met een [menu](menu-from-a-button.md) voor profiel, instellingen en uitloggen.

**Toon in de zijbalk de structuur binnen de gekozen sectie.** Meestal is één niveau genoeg. Is er een tweede, zoals mappen met lijsten erin, gebruik dan ook de secundaire zijbalk. Zijn er nog meer niveaus, dan navigeer je verder in de hoofdinhoud.

**Geef elk paneel een weg terug.** Op een smal scherm valt het paneel weg waar je vandaan kwam. De split view toont de terugknop alleen als die nodig is. Waar de knop heen gaat, bepaalt wat je schrijft:

| De knop gaat naar | Schrijf |
|---|---|
| het paneel ervoor | `back-text` op de [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar) |
| een vorige pagina in dit paneel, met een eigen adres | `back-text` en `back-in-pane` |
| een vorige stap in dit paneel, die ook in de HTML staat | `parent` op de [`nldd-page`](../../nldd-design/reference.md#nldd-page) |

**Zeg het als een paneel nog leeg is.** Staat er "Kies een dossier" in de hoofdinhoud, zet dan `empty` op dat paneel. Een telefoon toont dan de lijst. Doe hetzelfde als iemand teruggaat naar die lijst.

**De naam van de applicatie hoeft niet in beeld.** Hij kost altijd ruimte, terwijl de browsertab hem al noemt. Wil je hem toch tonen, zet hem dan in de hoofdwerkbalk of de zijbalk.

## Werkbalken

**Scheid acties voor het hele scherm van acties voor één paneel.** De hoofdwerkbalk staat om de panelen heen, in een [`nldd-bar-split-view`](../../nldd-design/reference.md#nldd-bar-split-view), en blijft gelijk als je van view wisselt. Acties voor één paneel, zoals "Nieuw dossier" of een filter boven de lijst, staan in een eigen werkbalk in dat paneel. Hoe je een werkbalk vult, staat bij [werkbalk met acties](toolbar-with-actions.md).

**Zet de hoofdwerkbalk op een telefoon onderaan.** Daar kun je er met je duim bij. De knoppen zijn er ook anders: een icoon met het label eronder, zodat de secties en de acties op één rij passen. Maak er daarom een eigen balk voor.

**Toon een zoekveld zodra er ruimte voor is.** Een veld laat zien dat je kunt zoeken en scheelt een klik. Op een middelgroot scherm wordt het een knop, en op een telefoon een knop met een icoon.

**Zet een statusmelding boven alles.** Een storing of gepland onderhoud gaat over de hele dienst, niet over één paneel. De [`nldd-status-bar`](../../nldd-design/reference.md#nldd-status-bar) blijft ook op een telefoon bovenaan.

## Panelen

**Kies tussen een inspector en een sheet.** Kijk je steeds naar het detail, zet het dan in een vast paneel: de inspector. Heb je het alleen af en toe nodig, open het dan in een [`nldd-sheet`](../../nldd-design/reference.md#nldd-sheet), zoals in dit voorbeeld. Zie ook [bewerken in een sheet](edit-in-a-sheet.md).

**Bouw elk paneel als een gewone pagina.** Het heeft een titelbalk, secties en koppen. Geef de titelbalk en de kop in de inhoud dezelfde tekst en verbind ze met `collapse-anchor`. De titel staat dan niet dubbel in beeld, en blijft staan als je scrolt.

## Toegankelijkheid

De split view weet niet welk paneel de hoofdinhoud is. Zorg daarom zelf voor:

- `landmarks="page"` op het paneel met de hoofdinhoud, en alleen daar. Zonder dat heeft het scherm geen `main`
- een `accessible-label` op de andere panelen, zodat iemand met een schermlezer weet waar die heen springt
- één `h1` per scherm: geef de titelbalk van de andere panelen `heading-level="2"`
- een [`nldd-skip-link`](../../nldd-design/reference.md#nldd-skip-link) bovenaan, als er navigatie voor de inhoud staat

## Regels

`nldd lint` controleert dit:

- `bar-split-view-child-needs-slot`: Every child of nldd-bar-split-view needs a `slot`, or it does not render.
- `split-view-needs-main-page`: Set landmarks="page" on the page in the pane with the main content, or the screen offers no main landmark or two.

Hints: zo is het bedoeld. Die laten niets falen.

- `pane-page-needs-name`: Give this page an `accessible-label`, so it becomes a named region, or landmarks="page" if it holds the main content.
- `pane-title-bar-needs-back`: Set `back-text` to the name of the previous pane: on a smaller screen that pane goes away, and this is the way back to it.
- `pane-title-bar-needs-level`: Set heading-level="2" on the title bar of a pane beside the main content: the screen has one h1.
- `toolbar-bottom-goes-after-main`: Put the bar with hide-above="sm" after slot="main" in the HTML: on a phone it belongs at the bottom, within reach of a thumb.
- `toolbar-bottom-needs-large`: Set size="lg" on the bottom bar, which puts the labels under the icons and makes the actions fit next to the sections.
- `toolbar-in-pane-needs-container`: Put the toolbar in an nldd-container with padding: the bar split view sets none itself.
