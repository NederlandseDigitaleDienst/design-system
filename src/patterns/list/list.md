# Lijst

Een lijst toont vergelijkbare items die je snel kunt scannen en openen. Gebruik hem als mensen items willen bekijken, vergelijken of kiezen.

- Zijn er maar een paar duidelijke keuzes, dan kunnen kaarten beter passen.
- Is de lijst lang, combineer hem dan met zoeken of [filters](/patronen/filtering/).

## Compositie

```
nldd-list                      accessible-label, appearance, type
  └─ nldd-list-item            size, en hoogstens één van href, button, checkbox, radio
       └─ cellen, in de volgorde waarin ze staan
            nldd-icon-cell     een icoon vooraan
            nldd-spacer-cell   de ruimte tussen twee cellen
            nldd-text-cell     text, overline, supporting-text; vult de rij
            nldd-cell          een badge, een checkbox, wat de rij verder draagt
            nldd-text-cell     width="fit-content", komt daardoor achteraan
            nldd-icon-cell     de chevron van een rij die iets opent
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zet links wat het item is en rechts hoe het ervoor staat.** Links staan een icoon, de naam en een korte toelichting. Rechts staan de status en wat je ermee kunt. Vermijd een derde kolom ertussen: je oog moet dan bij elke rij opnieuw zoeken, en op een smal scherm is er geen plek voor. Zet extra informatie liever onder de naam, of als [`nldd-tag`](/componenten/tag/) erachter.

**Laat aan het eind van de rij zien wat er gebeurt.** Een chevron zegt dat er een pagina achter zit. Een potlood zegt dat je iets gaat wijzigen, zoals in een [samenvatting](/patronen/form-summary/).

**Toon een status met een stip en een woord.** De kleur helpt bij het scannen, het woord zegt wat de status is. Op een smal scherm verhuist de status naar de naam, als [`nldd-badge`](/componenten/badge/) met tekst.

**Maak de hele rij klikbaar als er één actie is.** Dat is een groter doel dan een link of een knop in de rij.

**Zet alles in een cel.** Een cel als [`nldd-text-cell`](/componenten/text-cell/) regelt het lettertype, de kleur en de uitlijning. Losse tekst in een rij krijgt die niet. De ruimte tussen cellen zet je met een [`nldd-spacer-cell`](/componenten/spacer-cell/).

## Meer acties per rij

Kun je met een rij meer dan één ding doen, dan staan de acties in een menu achteraan:

<!-- voorbeeld: MeerdereActies -->

**Houd de belangrijkste actie op de rij zelf.** De rest staat achter de knop met de drie puntjes. Die knop is een eigen [`nldd-list-item-segment`](/componenten/list-item-segment/), en opent met `popovertarget` een [`nldd-menu`](/componenten/menu/). Zet het menu buiten de lijst, anders leest een schermlezer het voor als deel van de rij.

## Een boom

Horen rijen onder een andere rij, zoals dossiers onder een team, dan klapt de chevron ze open en dicht:

<!-- voorbeeld: Boom -->

**Maak twee knoppen als de rij twee dingen doet.** In dit voorbeeld opent de naam de pagina van het team en klapt de chevron alleen de dossiers open. Elk is een eigen segment. Klapt de rij alleen open en dicht, maak dan de hele rij de knop.

**Laat een rij eronder rechts van de naam van de ouder beginnen.** Begint hij precies onder die naam, dan lijkt het hetzelfde niveau.

## Een lege lijst

Staat er niets in de lijst, dan zegt de lijst dat zelf:

<!-- voorbeeld: Leeg -->

**Maak verschil tussen niets en niets gevonden.** Vul `slot="empty"` als er nog niets is, en zeg wat iemand kan doen. Vul `slot="no-results"` als een filter of zoekopdracht niets overlaat. Laat het zoekveld en de filters dan staan, want daarmee kan iemand terug.

**Verberg een lege lijst niet.** Dan verdwijnt die uitleg ook.

## Toegankelijkheid

Zorg zelf voor:

- een `accessible-label` op de lijst
- het `type` dat past bij wat de rijen doen, zoals `navigation` of `tree`
- een `accessible-label` op een segment met alleen een icoon, dat de rij noemt. "Meer" is in 20 rijen 20 keer hetzelfde
