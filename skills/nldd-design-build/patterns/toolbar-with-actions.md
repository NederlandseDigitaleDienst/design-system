<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/toolbar-with-actions/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: werkbalk met acties

Een werkbalk bundelt acties voor een heel scherm of paneel, zoals iets nieuws maken, filteren of van weergave wisselen. Alle acties blijven bereikbaar, ook op een smal scherm.

- Gaat een actie over één rij, zet hem dan bij die rij in de [lijst](list.md).
- Is er maar één actie, gebruik dan een losse knop.

## Compositie

```
nldd-toolbar                       size, accessible-label
  ├─ nldd-toolbar-item             slot="start" | "center" | "end", priority
  │    ├─ de control               nldd-button, nldd-icon-button, nldd-search-field, …
  │    └─ nldd-menu-item           slot="overflow", dezelfde actie in het menu
  └─ nldd-menu-item                slot="overflow", acties die altijd in het menu staan
```

```html
<nldd-toolbar>
  <nldd-toolbar-item
    slot="start"
    priority="1"
  >
    <nldd-button
      appearance="primary"
      text="Nieuw document"
      start-icon="add"
    ></nldd-button>
    <nldd-menu-item
      slot="overflow"
      text="Nieuw document"
      icon="add"
    ></nldd-menu-item>
  </nldd-toolbar-item>

  <nldd-toolbar-item slot="start">
    <nldd-button
      appearance="secondary"
      text="Filter"
      start-icon="filter"
    ></nldd-button>
    <nldd-menu-item
      slot="overflow"
      text="Filter"
      icon="filter"
    ></nldd-menu-item>
  </nldd-toolbar-item>

  <nldd-toolbar-item slot="end">
    <nldd-icon-button
      icon="settings"
      text="Instellingen"
    ></nldd-icon-button>
    <nldd-menu-item
      slot="overflow"
      text="Instellingen"
      icon="settings"
    ></nldd-menu-item>
  </nldd-toolbar-item>
</nldd-toolbar>
```

## Waarom zo

**Geef elke actie ook een plek in het menu.** Past een actie niet meer in de balk, dan verhuist hij naar het menu aan het eind. Zonder `nldd-menu-item` in `slot="overflow"` verdwijnt hij, en dat zie je op een breed scherm niet.

**Houd de belangrijkste actie het langst in beeld.** Geef die de hoogste `priority`. Wat lager staat, verhuist eerder naar het menu.

**Zet de werkbalk op een pagina onder de titel.** Het slot `end` van de [`nldd-title`](../../nldd-design/reference.md#nldd-title) heeft ruimte voor één ding, niet voor een hele balk.

## Met een tabbalk

Staat er een [`nldd-tab-bar`](../../nldd-design/reference.md#nldd-tab-bar) in de werkbalk, dan verhuist die als één geheel naar het menu:

```html
<nldd-toolbar>
  <nldd-toolbar-item
    slot="start"
    priority="2"
  >
    <nldd-tab-bar accessible-label="Weergave">
      <nldd-tab-bar-item
        text="Overzicht"
        current
      ></nldd-tab-bar-item>
      <nldd-tab-bar-item text="Tijdlijn"></nldd-tab-bar-item>
      <nldd-tab-bar-item text="Documenten"></nldd-tab-bar-item>
    </nldd-tab-bar>
    <nldd-menu-group
      slot="overflow"
      text="Weergave"
    >
      <nldd-menu-item
        type="radio"
        text="Overzicht"
        selected
      ></nldd-menu-item>
      <nldd-menu-item
        type="radio"
        text="Tijdlijn"
      ></nldd-menu-item>
      <nldd-menu-item
        type="radio"
        text="Documenten"
      ></nldd-menu-item>
    </nldd-menu-group>
  </nldd-toolbar-item>

  <nldd-toolbar-item slot="end">
    <nldd-button
      appearance="secondary"
      text="Deel"
      start-icon="share"
    ></nldd-button>
    <nldd-menu-item
      slot="overflow"
      text="Deel"
      icon="share"
    ></nldd-menu-item>
  </nldd-toolbar-item>
</nldd-toolbar>
```

**Maak er in het menu een keuze van.** Zet de tabs als radio-items in een `nldd-menu-group`, met de actieve tab `selected`. Dan is ook daar te zien welke weergave open is. Geef de tabbalk een hoge `priority`, zodat hij als laatste verhuist.

## Toegankelijkheid

Zorg zelf voor:

- een `text` op elke `nldd-icon-button`
- een `accessible-label` op de werkbalk, als er meer dan één op het scherm staat

## Regels

`nldd lint` controleert dit:

- `toolbar-control-size-no-effect`: The toolbar overwrites this size with its own. Set `size` on nldd-toolbar, which passes it to every control in it.
- `toolbar-item-needs-overflow`: Give this item an alternative in `slot="overflow"`: on a narrow screen it moves to the overflow menu, and without one it is gone.

Hints: zo is het bedoeld. Die laten niets falen.

- `tab-bar-needs-priority`: Give the tab bar a high `priority`, so it is the last to move to the overflow.
- `tab-bar-overflow-needs-radio-group`: Give the tab bar an nldd-menu-group in `slot="overflow"`, with a type="radio" item per tab.
- `title-end-max-one-action`: Keep one action at the end of the title. Put more actions in an nldd-toolbar below the title, not in this slot.
- `toolbar-needs-two-actions`: Use a plain button for a single action.
- `toolbar-primary-needs-priority`: Give the primary action the highest `priority`, so it is the last to move to the overflow.
- `toolbar-second-needs-name`: Give each toolbar an `accessible-label` when a page has more than one.
