# Werkbalk met acties

Een werkbalk bundelt acties voor een heel scherm of paneel, zoals iets nieuws maken, filteren of van weergave wisselen. Alle acties blijven bereikbaar, ook op een smal scherm.

- Gaat een actie over één rij, zet hem dan bij die rij in de [lijst](/patronen/list/).
- Is er maar één actie, gebruik dan een losse knop.

## Compositie

```
nldd-toolbar                       size, accessible-label
  ├─ nldd-toolbar-item             slot="start" | "center" | "end", priority
  │    ├─ de control               nldd-button, nldd-icon-button, nldd-search-field, …
  │    └─ nldd-menu-item           slot="overflow", dezelfde actie in het menu
  └─ nldd-menu-item                slot="overflow", acties die altijd in het menu staan
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Geef elke actie ook een plek in het menu.** Past een actie niet meer in de balk, dan verhuist hij naar het menu aan het eind. Zonder `nldd-menu-item` in `slot="overflow"` verdwijnt hij, en dat zie je op een breed scherm niet.

**Houd de belangrijkste actie het langst in beeld.** Geef die de hoogste `priority`. Wat lager staat, verhuist eerder naar het menu.

**Zet de werkbalk op een pagina onder de titel.** Het slot `end` van de [`nldd-title`](/componenten/title/) heeft ruimte voor één ding, niet voor een hele balk.

## Met een tabbalk

Staat er een [`nldd-tab-bar`](/componenten/tab-bar/) in de werkbalk, dan verhuist die als één geheel naar het menu:

<!-- voorbeeld: MetTabbalk -->

**Maak er in het menu een keuze van.** Zet de tabs als radio-items in een `nldd-menu-group`, met de actieve tab `selected`. Dan is ook daar te zien welke weergave open is. Geef de tabbalk een hoge `priority`, zodat hij als laatste verhuist.

## Toegankelijkheid

Zorg zelf voor:

- een `text` op elke `nldd-icon-button`
- een `accessible-label` op de werkbalk, als er meer dan één op het scherm staat
