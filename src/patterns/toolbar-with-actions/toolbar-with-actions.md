# Werkbalk met acties

Een werkbalk bundelt acties die gelden voor een heel scherm of paneel, zoals iets nieuws maken, filteren, exporteren of van weergave wisselen. Gebruik de werkbalk als er meerdere van zulke acties zijn en ze ook op een smal scherm bereikbaar moeten blijven. Gaat een actie over één rij, plaats die dan bij die rij in de [lijst](/patronen/list/). Is er maar één actie, gebruik dan een losse knop. Op een pagina staat de werkbalk onder de titel, niet in het slot `end` van de [`nldd-title`](/componenten/title/): dat slot is voor één ding.

## Compositie

```
nldd-toolbar                       size, label
  ├─ nldd-toolbar-item             slot="start" | "center" | "end", priority
  │    ├─ de control               nldd-button, nldd-icon-button, nldd-search-field, …
  │    └─ nldd-menu-item           slot="overflow", dezelfde actie in het menu
  └─ nldd-menu-item                slot="overflow", acties die altijd in het menu staan
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Elk item heeft een alternatief in het overloopmenu.** Als de ruimte krap wordt, verhuist de [`nldd-toolbar`](/componenten/toolbar/) items naar de overloop. Zonder `nldd-menu-item` in `slot="overflow"` is de actie dan weg. Dat zie je op een breed scherm nooit, dus het item waarschuwt er in development al voor bij het laden.

**De primaire actie krijgt de hoogste `priority`.** Items met een lagere priority verhuizen als eerste. Wat altijd zichtbaar moet blijven, zet je hoger, en de plek in de HTML doet daarvoor niet ter zake.

**Zet `size` op de werkbalk, niet op elke knop.** De werkbalk geeft die door aan alle controls erin.

## Met een tabbalk

Staat er een [`nldd-tab-bar`](/componenten/tab-bar/) in de werkbalk, dan verhuist die als één geheel naar het menu:

<!-- voorbeeld: MetTabbalk -->

**Een tabbalk krijgt als alternatief een menugroep met radio-items.** Een keuze uit een set is in het menu precies wat een tab in de balk is: een `nldd-menu-group` met een `type="radio"`-item per tab, en de actieve tab `selected`. Beide volgen dezelfde toestand in je eigen code. Geef de tabbalk een hoge priority, zodat die als laatste naar de overloop gaat.

## Toegankelijkheid

Wat je gratis krijgt: de toolbar-rol, de overloopknop met zijn label en `aria-expanded`, en een tabbalk en menu met de rollen die bij een keuze horen.

Wat jij nog moet doen: een `text` op elke `nldd-icon-button`, een `accessible-label` op de werkbalk als er meer dan één op de pagina staat, en het overloop-alternatief per item.

## Gezien in

Werkbalken staan in elke applicatie op dit designsysteem. De lege overloop is in meerdere producten los van elkaar tegengekomen: die is op een breed scherm onzichtbaar en valt pas op als iemand het venster smal maakt.
