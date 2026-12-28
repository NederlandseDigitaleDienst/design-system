# Formulier met step-list

Een formulier van meer dan 7 stappen, met de stappen onder elkaar in een zijbalk. Naast elkaar passen zoveel stappen niet meer, en onder elkaar houdt elke stap zijn naam. Wat voor elk formulier met stappen geldt, staat bij [formulier](/patronen/form/#formulieren-met-stappen).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                    slot="primary-sidebar", de stappen
       │    ├─ nldd-top-title-bar      slot="header", de naam van het formulier
       │    └─ nldd-simple-section
       │         ├─ nldd-list          type="navigation", dividers="never"
       │         │    └─ nldd-list-item          per stap: href tot en met deze, current op deze
       │         │         ├─ nldd-step-cell     status, size="md", position
       │         │         ├─ nldd-spacer-cell
       │         │         └─ nldd-text-cell     de naam van de stap
       │         ├─ nldd-text          size="sm", color="secondary", onderaan: de vraag en wat er verloren gaat
       │         └─ nldd-button        size="sm", appearance="neutral-base", "Aanvraag verwijderen"
       └─ nldd-page                    slot="main", landmarks="page", de stap zelf
            ├─ nldd-top-title-bar      slot="header", terug naar de aanvraag
            └─ nldd-simple-section
                 ├─ nldd-title         slot="header", de naam van de stap, heading-level="1"
                 └─ nldd-form          alleen de vragen van deze stap
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Laat in de zijbalk zien wat af is en wat nog komt.** Een vinkje staat voor een stap die af is, een nummer voor een stap die nog komt. Een schermlezer leest die status ook voor, dus schrijf er geen "Afgerond" onder. Hoe je dat tekent, staat bij [`nldd-step-cell`](/componenten/step-cell/).

**Zet geen "Vorige" bij de knop.** De stappen ervoor staan in de zijbalk, één klik verderop.

**Gebruik op een smal scherm de lijst als weg terug.** Je ziet dan alleen de stap. De terugknop "Aanvraag dakisolatie" brengt je naar de lijst, waar je elke stap kiest die af is. Op een breed scherm verbergt de split view die knop.

**Zet de naam van het formulier boven de lijst.** Die blijft gelijk, terwijl de kop van de pagina per stap verandert.

## Toegankelijkheid

Zet `current-type="step"` op de rij van de huidige stap. Een schermlezer zegt dan "huidige stap" in plaats van "huidige pagina".
