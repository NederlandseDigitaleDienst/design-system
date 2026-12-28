# Formulier met step-bar

Een formulier van 2 tot en met 7 stappen. Boven elke stap laat een balk zien waar je bent en wat er nog komt. Wat voor elk formulier met stappen geldt, staat bij [formulier](/patronen/form/#formulieren-met-stappen).

## Compositie

```
nldd-shell
  └─ nldd-page                         sticky-header, een pagina per stap
       ├─ nldd-top-title-bar           slot="header", terug naar de vorige stap, collapse-anchor naar de kop
       │                               of een nldd-top-navigation-bar, met de terugknop daarin
       └─ nldd-simple-section
            ├─ nldd-step-bar           slot="header", accessible-label
            │    └─ nldd-step-bar-item      per stap: status="current" op deze, href op de stappen ervoor
            ├─ nldd-title              slot="header", id, de naam van de stap
            └─ nldd-form               alleen de vragen van deze stap
                 ├─ nldd-form-field    of nldd-form-section, als de stap delen heeft
                 └─ nldd-form-actions
                      ├─ nldd-button-group  "Verder naar …", end-icon="chevron-right", type="submit"
                      └─ nldd-text          size="sm", color="secondary", dat het formulier bewaart wat er is ingevuld
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zet terug bovenin en verder onderin.** De terugknop staat in de balk bovenaan de pagina, de knop naar de volgende stap onder het laatste veld. Een "Vorige" naast die knop gooit je bij een misklik een stap terug.

**Noem in de terugknop de vorige stap.** Hier is dat "Je woning". Op de eerste stap is het de pagina waar het formulier begon. De terugknop blijft nodig naast de links in de step-bar, want op een smal scherm vouwt die op tot één regel.

**Toon de stap en het formulier in de titelbalk als de kop uit beeld is.** Er staat dan "Het dak · Aanvraag dakisolatie". De step-bar is dan ook weggescrolld, en zonder die titel weet je niet meer waar je bent. De stap staat vooraan, want op een smal scherm valt het eind weg. Dit regel je met `collapse-anchor` op de [`nldd-top-title-bar`](/componenten/top-title-bar/).

**Verdeel een lange stap in secties.** Dat werkt hetzelfde als in een [formulier met secties](/patronen/form-with-sections/).

## In een sheet

In een sheet heeft een stap geen eigen adres. Zet elke stap dan in een eigen [`nldd-page`](/componenten/page/) met `parent` naar de vorige, en maak de stappen in de balk knoppen in plaats van links. Zie [bewerken in een sheet](/patronen/edit-in-a-sheet/), onder "Een stap verder".
