# Artikelpagina

Een artikelpagina is een pagina om te lezen: de uitleg over één onderwerp, taak of besluit. Het hoeft geen nieuws of blog te zijn, ook de uitleg over een aanvraag past hier. Een [home](/patronen/home-page/), [onderwerppagina](/patronen/topic-page/) of [navigatiepagina](/patronen/navigation-page/) helpt bezoekers die inhoud te vinden.

De header en de footer staan bij de [paginaopbouw](/patronen/page-structure/).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   back-text en back-href naar de pagina erboven
       │              └─ nldd-menu-bar        slot="utility", zoeken en taal
       ├─ nldd-sidebar-section           met een inhoudsopgave: sidebar-label en grow, breed een kolom, smal een sheet
       │    ├─ slot="header"             de nldd-title met de h1, en op smal de knop naar de sheet
       │    ├─ slot="sidebar"            de inhoudsopgave, een nldd-list type="navigation" met current-type="location"
       │    ├─ nldd-rich-text            de uitleg, met een id op elke h2
       │    └─ nldd-card                 de actie, na de uitleg
       ├─ nldd-two-thirds-one-third-section    of, kort met een vervolgactie
       │    ├─ slot="header"             de nldd-title met de h1
       │    ├─ slot="left"               de nldd-rich-text met de uitleg
       │    └─ slot="right"              de nldd-card met de actie
       ├─ nldd-simple-section            of, kort zonder vervolgactie: de h1 in het header-slot, de nldd-rich-text eronder
       ├─ nldd-simple-section            background="tinted", waar je hierna heen kunt
       │    └─ nldd-collection
       │         └─ nldd-card            href
       └─ slot="footer"                  nldd-page-footer
            ├─ slot="breadcrumbs"        waar deze pagina staat
            └─ slot="legal-bar"
```

Met een inhoudsopgave:

<!-- voorbeeld: Standaard -->

Zonder inhoudsopgave, voor een korte pagina:

<!-- voorbeeld: ZonderInhoudsopgave -->

## Waarom zo

**Begin direct met de uitleg.** Een bezoeker komt voor de inhoud, ook wie rechtstreeks uit een zoekmachine komt. Laat de tekst daarom onder de titel beginnen, zonder hero of ander onderdeel dat eerst de aandacht vraagt.

**Verdeel de tekst met koppen.** Gebruik duidelijke tussenkoppen en korte alinea's. Een [`nldd-rich-text`](/componenten/rich-text/) regelt de leesbreedte en de ruimte ertussen.

**Geef een lange tekst een inhoudsopgave.** Bezoekers zien dan vooraf wat er staat en gaan direct naar het deel dat ze zoeken. Doe dit vanaf 3 `h2`'s, of als de tekst langer is dan zo'n 2 schermen. Een kortere tekst overzie je in één keer, en dan leidt een inhoudsopgave alleen af. Op een breed scherm staat hij naast de tekst en blijft hij in beeld. Op een smal scherm opent hij vanuit een knop onder de titel, zodat hij de tekst niet omlaag duwt.

**Neem in de inhoudsopgave alleen de `h2`'s op.** Gebruik dezelfde tekst als in de koppen. Wordt de lijst zo lang dat hij zelf scrolt, verdeel de inhoud dan over meer pagina's.

**Zet de vervolgactie bij de uitleg.** Wie gelezen heeft hoe een aanvraag werkt, moet hem daar kunnen starten. Met een inhoudsopgave staat de actie in een kaart onder de tekst, met één primaire knop. Zonder inhoudsopgave staat de kaart rechts naast de tekst, zodat de actie op een breed scherm meteen in beeld is. Is er geen vervolgactie, gebruik dan een [`nldd-simple-section`](/componenten/simple-section/).

**Zet links naar andere pagina's onder de tekst.** Een bezoeker heeft ze nodig na het lezen, en is dan onderaan de pagina. In de sidebar zitten ze op een smal scherm achter de knop bovenaan. Kies een paar pagina's die bij het onderwerp passen, geen lijst van alles in hetzelfde onderdeel.

## Gedrag dat je zelf schrijft

Een inhoudsopgave vraagt code van jezelf:

- **De knop op een smal scherm:** roep bij een klik `show()` aan op de [`nldd-sidebar-section`](/componenten/sidebar-section/). Zet `expanded` op de knop bij het event `open` en haal het weg bij `close`.
- **De rij van het deel dat je leest:** houd bij welke rij `current` is. In het voorbeeld is dat de laatste kop die in het bovenste derde van het venster is gekomen. Is dat er nog geen, dan is het de eerste. Zet `current` in de markup al op de eerste rij, zodat de lijst ook zonder JavaScript klopt.

## Toegankelijkheid

Naast wat bij de [paginaopbouw](/patronen/page-structure/) staat, zorg je zelf voor:

- een `id` op elke kop in de inhoudsopgave, zodat de link ergens heen gaat
- een `accessible-label` op de lijst van de inhoudsopgave
- `current-type="location"` op elke rij, anders noemt een schermlezer het deel dat je leest de "huidige pagina"
- een `accessible-label` met de titel op elke kaart die een link is, want zonder label heeft die link geen naam
