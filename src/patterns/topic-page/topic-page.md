# Onderwerppagina

Een onderwerppagina is de [home](/patronen/home-page/) voor één onderwerp binnen de website. Hij brengt bij elkaar wat bezoekers over dat onderwerp kunnen vinden en doen.

- Gaat het om de hele website, dan is het de [home](/patronen/home-page/).
- Gaat het vooral om de keuze tussen pagina's eronder, kies dan een [navigatiepagina](/patronen/navigation-page/).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   zoeken en taal, terug naar de onderwerpen
       ├─ nldd-hero                      de h1, een korte uitleg en de hoofdtaak
       │    └─ slot="media"              nldd-image, hier nog zonder beeld
       ├─ nldd-one-half-one-half-section tekst links, afbeelding rechts
       │    ├─ slot="left"               titel, tekst en een nldd-link verder
       │    └─ slot="right"              nldd-image met aspect-ratio
       ├─ nldd-simple-section            background="tinted", wat je moet weten
       │    ├─ slot="header"             de titel en een intro van een zin of twee
       │    └─ nldd-collection
       │         └─ nldd-card            href, naar pagina's waar ze ook staan
       ├─ nldd-one-third-two-thirds-section
       │    ├─ slot="left"               de titel en een korte uitleg
       │    └─ slot="right"              een nldd-list type="navigation" naar de pagina's eronder
       ├─ nldd-simple-section            background="tinted", verwante onderwerpen
       │    └─ nldd-collection
       │         └─ nldd-card            href, naar het andere onderwerp
       └─ slot="footer"                  nldd-page-footer
            ├─ slot="breadcrumbs"
            └─ slot="legal-bar"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

De hero, de secties en de koppen werken hetzelfde als bij de [home](/patronen/home-page/). Eén ding is anders:

**Geef de pagina een terugknop en een kruimelpad.** Er ligt een pagina boven. De terugknop in de header gaat daarheen, en het kruimelpad in de footer laat zien waar je bent. Zie de [paginaopbouw](/patronen/page-structure/).

## Toegankelijkheid

Noem in de knop van de hero de taak, zoals "Aanvraag starten". De knop moet ook zonder de tekst eromheen te begrijpen zijn. Wat voor elke pagina geldt, staat bij de [paginaopbouw](/patronen/page-structure/).
