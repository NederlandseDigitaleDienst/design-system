# Filteren

Met filters maken mensen een lijst kleiner, tot alleen overblijft wat ze zoeken. Gebruik ze als de lijst te lang is om door te kijken. Hoe je de lijst zelf opbouwt, staat bij [lijst](/patronen/list/).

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

<!-- voorbeeld: Standaard -->

Het voorbeeld is smal, dus de filters zitten hier achter een knop. Op een breed scherm staan ze in een kolom links.

## Waarom zo

**Zet de filters naast de lijst zolang het past.** Je ziet de lijst dan veranderen terwijl je kiest. Is er te weinig ruimte, dan schuift de [`nldd-sidebar-section`](/componenten/sidebar-section/) dezelfde filters in een sheet. De keuzes blijven staan, dus bouw geen tweede set.

**Laat een filter meteen werken.** Een knop om de filters toe te passen is niet nodig. Noem de knop die de sheet sluit daarom "Klaar" en niet "Sluit". Bij "Sluit" kan iemand twijfelen of de keuzes meetellen.

**Toon welke filters aanstaan, niet hoeveel.** Elke gekozen waarde is een [`nldd-token`](/componenten/token/) boven de lijst, met een kruisje om hem weg te halen. Doe dat ook met een waarde die niets oplevert. Anders is de lijst leeg en ziet niemand waarom.

**Zet er geen knop bij die alles wist.** Die staat vlak bij de kruisjes, en een misklik kost dan de hele selectie. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren).

**Zeg hoeveel resultaten er zijn.** "2 dossiers" laat zien wat een filter deed, en hoeveel er buiten beeld staat. Houd het klein, tussen de filters en de lijst. Laat het weg als er niets gefilterd is.

**Leg uit waarom de lijst leeg is.** Vul `slot="no-results"` met een zin die zegt wat iemand kan aanpassen. Het zoekveld en de filters blijven staan.

**Zet zoeken in dezelfde werkbalk als de knop naar de filters.** Ze maken allebei de lijst kleiner. Hoe de balk op een smal scherm werkt, staat bij [werkbalk met acties](/patronen/toolbar-with-actions/).

**Maak de hele rij van een filter klikbaar.** Dat is een groter doel dan alleen het vakje, en er past een aantal achter de naam.

## Gedrag dat je zelf schrijft

- **Het vakje in de rij:** luister naar `change` op de [`nldd-list-item`](/componenten/list-item/) en zet `checked` ook op de [`nldd-checkbox`](/componenten/checkbox/) erin. Anders is de rij gekozen zonder dat je het ziet.
- **De knop naar de filters:** toon hem alleen als de filters in de sheet zitten, met `sidebar-section-only="collapsed"`. Staat hij in het menu van de werkbalk, luister dan naar `select` en roep `show()` aan.
- **De rij met tokens:** haal met het laatste token ook de rij en de ruimte erboven weg. Anders blijft er een gat boven de lijst.

## Toegankelijkheid

Zorg zelf voor:

- `aria-live="polite"` op het aantal resultaten. Zonder dat hoort iemand met een schermlezer niet dat de lijst veranderde
- een [`nldd-skip-link`](/componenten/skip-link/) boven de filters, naar het `id` van de lijst. Verberg hem in de sheet, met `sidebar-section-only="expanded"`
- een `sidebar-label` op de sectie
- een naam voor het zoekveld. Is de `placeholder` een voorbeeld, zet er dan een `accessible-label` op
