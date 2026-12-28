# Navigatiepagina

Een navigatiepagina helpt bezoekers kiezen tussen de pagina's eronder. Er mag uitleg op staan, maar de keuzes zijn het belangrijkst. Gaat de pagina vooral over het onderwerp zelf, kies dan een [onderwerppagina](/patronen/topic-page/).

De header en de footer staan bij de [paginaopbouw](/patronen/page-structure/).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   zoeken en taal, terug naar de home
       ├─ nldd-one-third-two-thirds-section    met een lijst
       │    ├─ slot="left"               de nldd-title met de h1 en een korte intro
       │    └─ slot="right"              een nldd-list type="navigation"
       ├─ nldd-simple-section            of, met kaarten
       │    ├─ slot="header"             de nldd-title met de h1 en een korte intro
       │    └─ nldd-collection           layout="grid", met een nldd-card per pagina
       └─ slot="footer"                  nldd-page-footer
            ├─ slot="breadcrumbs"        waar deze pagina staat
            └─ slot="legal-bar"
```

Met een lijst:

<!-- voorbeeld: Standaard -->

Met kaarten:

<!-- voorbeeld: Kaarten -->

## Waarom zo

**Kies een lijst of kaarten, niet allebei.** Een lijst is rustig en snel te scannen, ook met veel pagina's. Gebruik hem als de titels genoeg zeggen. Kaarten geven een keuze meer nadruk en ruimte voor een toelichting of afbeelding. Ze passen bij een klein aantal pagina's die duidelijk van elkaar verschillen.

**Laat de keuzes meteen zien.** Een lijst staat op een breed scherm naast de titel en de introductie, kaarten staan eronder. Op een smal scherm staat de introductie altijd boven de keuzes, dus houd die kort. Meer uitleg komt onder de lijst of de kaarten.

**Maak van elke keuze één link.** De hele rij of kaart is klikbaar. Een extra link "Lees meer" gaat naar dezelfde plek en kost met een toetsenbord een extra stap.

**Noem in de titel de bestemming.** Schrijf bijvoorbeeld "Aanvraag wijzigen". Een korte toelichting helpt om keuzes die op elkaar lijken te onderscheiden. De uitgebreide uitleg hoort op de pagina zelf.

## Toegankelijkheid

Naast wat bij de [paginaopbouw](/patronen/page-structure/) staat, zorg je zelf voor:

- een `accessible-label` op de lijst
- een titel die je ook zonder de toelichting begrijpt. Bij een kaart is die titel ook het `accessible-label`, en een schermlezer leest dan alleen die voor
- het juiste kopniveau in kaarten: zonder sectiekop erboven volgen ze direct op de paginatitel. Rijen in een lijst zijn geen koppen
