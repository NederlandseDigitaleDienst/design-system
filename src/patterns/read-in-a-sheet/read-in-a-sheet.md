# Lezen in een sheet

Een rij in een lijst opent een sheet met uitleg. De pagina blijft staan, en na het sluiten ben je terug op dezelfde plek. Moet er iets ingevuld worden, gebruik dan [bewerken in een sheet](/patronen/edit-in-a-sheet/).

## Sheet of accordion

| De inhoud | Vorm |
|---|---|
| Is een kort antwoord | Een [`nldd-accordion`](/componenten/accordion/) |
| Is langer dan een scherm, of heeft eigen koppen | Een sheet |

Een accordion duwt alles eronder naar beneden. Bij een paar regels is dat geen probleem. Bij een lange tekst ben je na het dichtklappen je plek kwijt. Een sheet ligt over de pagina, dus daar verschuift niets. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/).

## Compositie

```
nldd-shell
  └─ nldd-page                 de pagina met de lijst
       └─ nldd-simple-section
            └─ nldd-list       appearance="box-base", accessible-label
                 └─ nldd-list-item  button, per onderwerp
                      ├─ nldd-text-cell     het onderwerp
                      └─ nldd-icon-cell     chevron-right: hier gaat iets open

nldd-sheet                     open, placement, width; in de document-root
  └─ nldd-page               sticky-header, zodat de balk in beeld blijft
       ├─ nldd-top-title-bar   slot="header", met text, dismiss-text en collapse-anchor
       └─ nldd-simple-section
            ├─ nldd-title      slot="header", het id waar de balk naar wijst
            └─ nldd-rich-text  de inhoud, met eigen koppen
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Gebruik in de rij en in de sheet dezelfde titel.** Je ziet dan meteen dat je bent waar je op klikte. De chevron naar rechts in de rij zegt dat er iets nieuws opent.

**Noem de knop "Sluit".** "Annuleer" klopt niet, want je hebt alleen gelezen. Een andere knop is niet nodig.

Waar je de sheet plaatst en hoe de titel in beeld blijft, staat bij [bewerken in een sheet](/patronen/edit-in-a-sheet/).

## Toegankelijkheid

Zorg zelf voor een `accessible-label` op de lijst, en een `text` en `dismiss-text` op de titelbalk.
