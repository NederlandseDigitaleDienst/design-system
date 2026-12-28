# Formulier met subpagina's

Een formulier waarin een stap zelf uit pagina's bestaat, zoals een stap over je woning met een pagina voor het adres, het dak en het eigendom. De stappen staan in een zijbalk en klappen open tot hun subpagina's. Kies deze vorm ook bij minder dan 8 stappen, want een step-bar heeft geen plek voor een tweede niveau.

Wat voor elk formulier met stappen geldt, staat bij [formulier](/patronen/form/#formulieren-met-stappen). Hoe de zijbalk op een smal scherm werkt, staat bij het [formulier met step-list](/patronen/form-with-step-list/).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                         slot="primary-sidebar", de stappen
       │    ├─ nldd-top-title-bar           slot="header", de naam van het formulier
       │    └─ nldd-simple-section
       │         ├─ nldd-list               type="tree", dividers="never"
       │         │    └─ nldd-list-item     per stap; expanded als hij open is
       │         │         ├─ nldd-list-item-segment     width="full", href als je er geweest bent
       │         │         │    ├─ nldd-step-cell        status, size="md", line op de stap waar je in zit, zolang hij open is
       │         │         │    ├─ nldd-spacer-cell
       │         │         │    └─ nldd-text-cell
       │         │         ├─ nldd-list-item-segment     button, disclosure: het pijltje
       │         │         └─ nldd-list-item             slot="children", per subpagina
       │         │              └─ nldd-step-cell        level="minor"
       │         ├─ nldd-text               size="sm", color="secondary", onderaan: de vraag en wat er verloren gaat
       │         └─ nldd-button             size="sm", appearance="neutral-base", "Aanvraag verwijderen"
       └─ nldd-page                         slot="main", landmarks="page", de subpagina zelf
            ├─ nldd-top-title-bar           slot="header", terug naar de aanvraag
            └─ nldd-simple-section
                 ├─ nldd-title              overline met de stap, text met de subpagina
                 └─ nldd-form               alleen de vragen van deze subpagina
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Open alleen de stap waar je in zit.** De andere stappen blijven dicht, zodat de lijst overzichtelijk is. Een stap die af is, klap je zelf open om terug te gaan naar een subpagina.

**Laat een stap die nog komt dicht, zonder pijltje.** Welke subpagina's er komen, hangt vaak af van eerdere antwoorden. Een lijst die later verandert, belooft iets wat niet klopt. De subpagina's verschijnen zodra iemand de stap begint.

**Maak van de link en het pijltje twee knoppen.** De naam van de stap gaat naar de eerste subpagina, het pijltje klapt de stap open en dicht. Zo kun je kijken wat erin zit zonder weg te gaan van je pagina. Gebruik een [`nldd-list-item-segment`](/componenten/list-item-segment/) voor elk.

**Noem in de kop de subpagina en de stap.** "Het dak" is de kop, met "Je woning" erboven als `overline`. Op een smal scherm is de zijbalk niet in beeld, en dan weet je toch waar je bent.

**Laat de knop doorlopen naar de volgende stap.** "Verder naar eigendom" gaat naar de volgende subpagina. Is de stap af, dan noemt de knop de volgende stap.

## Gedrag dat je zelf schrijft

- **Openen en dichtklappen:** zet `expanded` op de rij als iemand op het pijltje drukt, en haal het weg als de stap weer dichtgaat.
- **Het spoor langs de stappen:** zet `line` op de [`nldd-step-cell`](/componenten/step-cell/) van de stap waar je in zit, zolang die open is. Het spoor loopt dan door tot de huidige subpagina. Op de eerste stap is dat `line="bottom"`, op een stap verderop `line="both"`. Haal het weg als de stap dichtgaat.

## Toegankelijkheid

Zorg zelf voor:

- `current` met `current-type="step"` op het segment van de huidige subpagina, niet op de stap
- een `accessible-label` op het pijltje met de naam van de stap, zoals "Subpagina's van Je woning"
- de subpagina en de stap in de `<title>`: "Het dak, Je woning, Aanvraag dakisolatie"
