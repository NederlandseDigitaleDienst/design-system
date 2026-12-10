# Chat

Een chat gebruik je voor een gesprek dat heen en weer gaat: tussen een inwoner en een behandelaar over een aanvraag, tussen collega's in een team, of met een assistent die vragen beantwoordt. Het gesprek is het werk zelf. Is een reactie onder een aanvraag of een dossier alles wat er nodig is, gebruik dan alleen een [`nldd-message-composer`](/componenten/message-composer/) onder die pagina, zonder lijst met gesprekken.

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                      slot="primary-sidebar", de gesprekken
       │    ├─ nldd-top-title-bar        slot="header", heading-level="2"
       │    └─ nldd-list                 type="navigation", een rij per gesprek
       └─ nldd-page                      slot="main", landmarks="page", sticky-header, sticky-footer
            ├─ nldd-top-title-bar        slot="header", met wie, en back-text naar de gesprekken
            ├─ nldd-simple-section       width="full", grow, vertical-alignment="bottom"
            │    └─ nldd-message-list    het gesprek
            │         ├─ nldd-message-list-divider   een dag, of "Nieuw"
            │         └─ nldd-message    een bericht, met reacties in slot="footer"
            └─ nldd-message-composer     slot="footer"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**De lijst scrolt met de pagina, de composer staat in de footer.** Een [`nldd-message-list`](/componenten/message-list/) zonder eigen hoogte gebruikt de scroller waar hij in staat: de pagina van het paneel, of het document op een telefoon. Daar opent hij bij het nieuwste bericht, blijft hij bij nieuwe berichten onderaan, en laadt hij oudere als je naar boven scrolt. De [`nldd-message-composer`](/componenten/message-composer/) staat in `slot="footer"` van de [`nldd-page`](/componenten/page/) met `sticky-footer`, zodat hij in beeld blijft terwijl het gesprek eronder door scrolt. Zo krijgt een chat op een telefoon hetzelfde als elke pagina: een balk die inklapt en een scroll die meeveert. Zet de lijst in een [`nldd-simple-section`](/componenten/simple-section/) met `grow` en `vertical-alignment="bottom"`, zodat een kort gesprek onderaan begint, bij het veld. Geef de lijst zelf geen hoogte: dan scrollen er twee dingen in elkaar.

**De gesprekken zijn de zijbalk, het gesprek is de hoofdinhoud.** Wie wisselt tussen gesprekken, wil de lijst ernaast hebben. Een [`nldd-list`](/componenten/list/) met `type="navigation"` in de zijbalk, met per rij een avatar, de naam en het laatste bericht. Op een telefoon valt de zijbalk weg, en brengt `back-text` op de titelbalk van het gesprek je terug. Het overige staat in [applicatie](/patronen/application/).

**Reacties zijn aan/uit-knoppen onder het bericht.** Een [`nldd-toggle-button`](/componenten/toggle-button/) met een icoon en het aantal, in `slot="footer"` van het [`nldd-message`](/componenten/message/). Zeg in `accessible-label` wat hij betekent en hoeveel reacties er zijn, want "1" naast een duim zegt een schermlezer niets. Wie er gereageerd heeft, toont een popover bij interesse op de knop.

**Een dag en "Nieuw" zijn scheidingslijnen.** Een [`nldd-message-list-divider`](/componenten/message-list/) met de dag, en een met `color="accent"` boven het eerste bericht dat de lezer nog niet zag. De lijst begint daarna een nieuwe reeks, dus het eerste bericht erna toont zijn afzender weer.

## Met een assistent

<!-- voorbeeld: MetEenAssistent -->

Een gesprek met een assistent heeft geen lijst met gesprekken nodig: één pagina, met de lijst en de composer.

**De vraag is een bubbel, het antwoord niet.** De vraag staat als `outgoing` bubbel aan de eindkant. Het antwoord krijgt `variant="plain"`: zonder vlak, over de volle breedte, want een antwoord is vaak langer dan een bericht en heeft opmaak, zoals een lijst of een codeblok, in een [`nldd-rich-text`](/componenten/rich-text/).

**Zeg bij elk antwoord dat het van een AI komt.** Zet `ai` op elk bericht van de assistent. Geef de assistent een avatar met een icoon en geen naam of foto van een mens. Zie [de ontwerprichtlijnen](/handleidingen/richtlijnen/#feedback-en-state).

**Een antwoord dat binnenkomt, is `busy`.** Zet `busy` op het bericht zolang de tekst binnenkomt, en op de composer: de verstuurknop wordt dan een stopknop, die `stop` vuurt. Haal `busy` weg als het antwoord klaar is. Een schermlezer hoort het antwoord dan één keer, in zijn geheel, en niet elk woord. Render bij elk nieuw stuk het hele antwoord opnieuw vanuit de markdown en voeg geen HTML toe aan wat er al stond: een codeblok of lijst die nog niet af is, staat dan elke keer goed.

**Bronnen onder het antwoord, acties ernaast.** Waar het antwoord vandaan komt, staat in `slot="footer"`, met een link. Kopiëren, opnieuw proberen en een oordeel staan in `slot="actions"`. Het oordeel is een paar aan/uit-knoppen, zodat een tweede klik het weghaalt.

**Suggesties staan boven het veld en versturen meteen.** Een [`nldd-button-group`](/componenten/button-group/) met `size="sm"` in `slot="top"` van de composer. Een klik verstuurt de vraag, want wie een suggestie kiest, wil die vraag stellen. Haal de suggesties weg zodra het gesprek begonnen is.

## Toegankelijkheid

Wat je gratis krijgt: het gesprek is een log met een naam, een nieuw bericht van een ander wordt één keer voorgelezen als het compleet is, de afzender van een vervolgbericht blijft hoorbaar, en de knop naar het nieuwste bericht verschijnt zodra je terugscrolt.

Wat jij nog moet doen: een `accessible-label` op de lijst en op de composer die zegt met wie het gesprek is, een `accessible-label` op elke reactie met wat hij betekent en het aantal, en `landmarks="page"` op de pagina van het gesprek.
