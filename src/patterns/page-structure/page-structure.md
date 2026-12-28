# Paginaopbouw

Elke pagina van een website heeft dezelfde basis: een header, de inhoud in secties en een footer. De [home](/patronen/home-page/), de [onderwerppagina](/patronen/topic-page/), de [navigatiepagina](/patronen/navigation-page/) en de [artikelpagina](/patronen/article-page/) vullen die basis elk op hun eigen manier in. Wisselen bezoekers tijdens een taak vaak tussen views, kies dan een [applicatie](/patronen/application/).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    ├─ nldd-status-bar           alleen als er iets te melden is, boven de balk
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar    website-title, en back-text en back-href
       │              └─ slot="utility"  nldd-menu-bar met zoeken en taal
       ├─ nldd-simple-section            één sectie per inhoudsblok, met de h1 in de eerste
       ├─ nldd-simple-section            background="tinted", een vlak
       └─ slot="footer"                  de footer: nldd-page-footer
            ├─ slot="breadcrumbs"        nldd-breadcrumbs, waar deze pagina staat
            ├─ nldd-container            de hoofdinhoud, vrij in te vullen
            └─ slot="legal-bar"          nldd-page-footer-legal-bar
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Geef elk onderwerp een eigen sectie.** Een sectie regelt zelf de breedte, de witruimte en de afstand tussen titel en inhoud. Zo staat elke pagina van de site in hetzelfde ritme.

**Kies de sectie met de indeling die je nodig hebt.** Bouw zelf geen kolommen in een sectie:

- [`nldd-simple-section`](/componenten/simple-section/): één kolom
- [`nldd-two-thirds-one-third-section`](/componenten/two-thirds-one-third-section/) en [`nldd-one-half-one-half-section`](/componenten/one-half-one-half-section/): twee kolommen
- [`nldd-sidebar-section`](/componenten/sidebar-section/): een vast paneel naast de inhoud
- [`nldd-full-bleed-section`](/componenten/full-bleed-section/): een vlak tot de rand

**Maak een vlak met `background`.** De componenten in de sectie passen hun kleuren daarop aan. Met eigen CSS gebeurt dat niet.

**Gebruik één `h1` en sla geen kopniveau over.** Wie met een schermlezer leest, gebruikt de koppen als inhoudsopgave. Moet een kop kleiner, geef de [`nldd-title`](/componenten/title/) dan een `size` en geen lager niveau.

**Zet de kop in het slot van de titel.** Hij staat dan in de HTML die de server verstuurt. Zoekmachines, linkpreviews en de leesmodus lezen hem dan ook zonder JavaScript.

## De header

De header zegt op welke website je bent en geeft toegang tot zoeken en taal. Onder de home staat er ook een terugknop in.

Op een onderliggende pagina:

<!-- voorbeeld: Header -->

Op de home, zonder terugknop:

<!-- voorbeeld: HeaderHome -->

**Zet er alleen in wat op elke pagina nodig is.** De pagina's vormen samen de navigatie, dus de header heeft geen rij met menu-items. Laat hem met de pagina wegscrollen, zodat hij geen ruimte van de inhoud inneemt. Zie de ontwerprichtlijnen over [navigatie](/handleidingen/richtlijnen/#navigatie-en-structuur) en over [de sticky header](/handleidingen/richtlijnen/#visueel-en-layout).

**Houd zoeken en taal op elke breedte in beeld.** Ze staan rechts, in het `utility`-slot. Laat op een smal scherm de teksten "Zoeken" en "NL" staan en de iconen wegvallen, met `content-priority="text"`. De tekst is duidelijker dan het icoon.

**Noem in de terugknop waar hij heen gaat.** Hij gaat naar de pagina erboven, niet naar waar iemand vandaan kwam. Schrijf dus "Aanvragen" en niet alleen "Terug".

**Zet een skip link om de header.** Met een toetsenbord ga je dan direct naar de inhoud.

### Inloggen en account

Heeft de site een persoonlijk deel, dan staat er helemaal rechts een derde item. Voor wie niet is ingelogd, is dat een link naar het inlogscherm:

<!-- voorbeeld: HeaderLogin -->

Na het inloggen wordt het een menu:

<!-- voorbeeld: HeaderAccount -->

**Laat zien als wie je bent ingelogd.** In de balk staan een [`nldd-avatar`](/componenten/avatar/) met initialen en de vaste tekst "Mijn account". De volledige naam en het e-mailadres staan in het menu. Zo vult een lange naam de balk niet, en ziet iemand met meer accounts welk account het is.

**Zet het persoonlijke deel bovenaan in het menu.** Daar logt iemand voor in. "Log uit" staat onderaan, los van de links, want het is een actie die meteen gebeurt.

### Een statusmelding

Moet elke bezoeker iets weten, zoals een storing of gepland onderhoud, zet dan een [`nldd-status-bar`](/componenten/status-bar/) boven de header:

<!-- voorbeeld: HeaderStatus -->

Hij staat erboven omdat hij over de hele dienst gaat, niet over deze pagina.

## De footer

De footer bevat het kruimelpad, een hoofdinhoud en de juridische links. De opbouw is op elke pagina hetzelfde.

Op een onderliggende pagina:

<!-- voorbeeld: Footer -->

Op de home, zonder kruimelpad:

<!-- voorbeeld: FooterHome -->

**Zet het kruimelpad in de footer.** Het helpt je oriënteren, maar is niet de hoofdnavigatie. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#navigatie-en-structuur).

**Vul de hoofdinhoud per website in.** De voorbeelden van de andere paginapatronen laten dit deel weg om kort te blijven.

**Geef Contact, Toegankelijkheid en Privacy een directe link.** De Europese privacytoezichthouders vragen om een link naar de privacyverklaring op elke pagina, onder een gangbare term als "Privacy" ([WP260, paragraaf 11](https://ec.europa.eu/newsroom/article29/items/622227)). Andere informatie, zoals copyright en archivering, kan bij elkaar op een [navigatiepagina](/patronen/navigation-page/) "Over deze website". Noem die niet "Over", want dat kan ook over de organisatie gaan.

## Toegankelijkheid

Zorg zelf voor:

- de kop van het juiste niveau in elke titel, ook in de hoofdinhoud van de footer
- een `accessible-label` op het taalitem dat de taal voluit noemt en de afkorting erin houdt, zoals "Taal: Nederlands (NL)". Een schermlezer spelt "NL", en wie met spraak bedient, zegt wat er in beeld staat
- een `lang` op taalnamen in een andere taal, zodat een schermlezer "English" in het Engels uitspreekt
