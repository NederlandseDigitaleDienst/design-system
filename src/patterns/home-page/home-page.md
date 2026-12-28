# Home

De home is het startpunt van een website. Hij laat zien wat bezoekers er kunnen vinden en doen, en helpt ze kiezen waar ze heen gaan. Voor een startpunt van één onderwerp binnen de site is er de [onderwerppagina](/patronen/topic-page/).

De header en de footer staan bij de [paginaopbouw](/patronen/page-structure/).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   zoeken en taal, geen terugknop
       ├─ nldd-hero                      de opening, met main-background
       │    └─ slot="media"              nldd-image, hier nog zonder beeld
       ├─ nldd-simple-section            background="tinted", wat je hier kunt
       │    ├─ slot="header"             de titel en een intro van een zin of twee
       │    └─ nldd-collection           layout="grid", item-min-width
       │         └─ nldd-card            een onderwerp, een zin en een knop met de actie in de footer
       ├─ nldd-one-half-one-half-section afbeelding links, tekst rechts
       │    ├─ slot="left"               nldd-image met aspect-ratio
       │    └─ slot="right"              titel, tekst en een nldd-link verder
       ├─ nldd-two-thirds-one-third-section    background="tinted"
       │    ├─ slot="left"               de titel en de lopende uitleg
       │    └─ slot="right"              een ondersteunende kaart
       ├─ nldd-one-third-two-thirds-section
       │    ├─ slot="left"               de titel en een korte uitleg
       │    └─ slot="right"              een nldd-list type="navigation" naar de onderwerpen
       ├─ nldd-simple-section            background="tinted", de oproep
       └─ slot="footer"                  nldd-page-footer
            └─ slot="legal-bar"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Gebruik de home zelf als menu.** De secties laten zien wat de site te bieden heeft en geven er de ingang naartoe, met kaarten en lijsten. Daarmee vertellen ze meer dan een rij woorden in de header. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#navigatie-en-structuur).

**Zeg in de hero waar de site voor is.** De [`nldd-hero`](/componenten/hero/) is de eerste sectie en noemt het belangrijkste doel. Is er één logische volgende stap, zet die er dan in als knop. Wie weet waarvoor die komt, kan dan meteen verder. Zet wat telt in de tekst, niet in de afbeelding.

**Laat elke sectie één onderdeel introduceren.** Kies de indeling die past bij wat eronder ligt, en geef de sectie een link of knop daarnaartoe.

**Laat de koppen samen het verhaal vertellen.** Zet de secties in de volgorde waarin je de site aan iemand zou uitleggen. Lees de koppen daarna onder elkaar. Hapert het, dan staat er een sectie verkeerd of zegt een kop niet wat eronder staat. Zie de ontwerprichtlijnen over [volgorde](/handleidingen/richtlijnen/#navigatie-en-structuur) en over [koppen](/handleidingen/richtlijnen/#copywriting).

## Toegankelijkheid

Schrijf knopteksten die je zonder de kaart eromheen begrijpt. Wie met een schermlezer door de links springt, hoort alleen die tekst. Wat voor elke pagina geldt, staat bij de [paginaopbouw](/patronen/page-structure/).
