# Bewerken in een sheet

In een sheet past iemand iets aan zonder de pagina te verlaten. Gebruik hem voor een korte bewerking, waarbij je wilt blijven zien waar je was. Zijn er veel velden of is er veel uitleg nodig, kies dan een eigen pagina. Hoe je de velden en de knop opbouwt, staat bij [formulier](/patronen/form/).

## Compositie

```
nldd-shell
  └─ nldd-page               de lijst of het detail waar de sheet vandaan komt

nldd-sheet                     open, placement, width; in de document-root
  └─ nldd-page               sticky-header, zodat de balk in beeld blijft
       ├─ nldd-top-title-bar   slot="header", met text, dismiss-text en collapse-anchor
       └─ nldd-simple-section
            ├─ nldd-title      slot="header", het id waar de balk naar wijst
            └─ nldd-form
                 ├─ nldd-form-field    per veld, met de waarde die er al staat
                 └─ nldd-form-actions
                      └─ nldd-button-group  de actie, onder het laatste veld
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zet "Annuleer" bovenin en "Bewaar" onder het laatste veld.** Je komt bij "Bewaar" uit als je klaar bent. Omdat de twee ver uit elkaar staan, kost een misklik niet wat je hebt ingevuld.

**Noem in de titel wat je bewerkt.** Schrijf "Aanvraag A-1042 bewerken" en niet "Aanvraag bewerken". Een sheet opent vaak vanaf een rij tussen rijen die op elkaar lijken.

**Houd de titel in beeld.** Zet hem boven het formulier en in de [`nldd-top-title-bar`](/componenten/top-title-bar/), met dezelfde woorden. Met `sticky-header` op de pagina en `collapse-anchor` op de balk verschijnt hij daar pas als je scrolt.

**Zet de sheet direct in de `body`.** Staat hij in een split view, dan neemt hij daar ruimte in van het paneel. In een framework verplaats je hem met een teleport of een portal.

## Een stap verder

Vraagt een veld om een eigen scherm, zoals een team kiezen uit een lijst, ga dan in dezelfde sheet een stap verder:

<!-- voorbeeld: EenStapVerder -->

**Open geen tweede sheet over de eerste.** Je hebt dan twee sluitknoppen, en geen van beide zegt waar je uitkomt. Bij een stap noemt de terugknop de pagina waar je vandaan kwam. "Annuleer" sluit in elke stap de hele sheet.

**Geef de stap geen eigen adres.** De terugknop van de browser gaat er dan niet doorheen. Heeft een stap wel een adres nodig, maak er dan een gewone pagina van.

## Gedrag dat je zelf schrijft

Elke stap is een [`nldd-page`](/componenten/page/) in dezelfde sheet, met `parent` naar de vorige.

- **Wisselen:** zet `hidden` op de pagina die weggaat en haal het weg bij de pagina die komt. De terugknop stuurt het event `back`.
- **Alle stappen laten staan:** render ze niet een voor een. Anders verdwijnt wat iemand in de eerste stap invulde, en heeft de terugknop geen titel.
- **De focus:** zet hem bij een stap verder in de nieuwe pagina, en bij terug op de rij die de stap opende. Onthoud die rij bij de klik, want in Safari krijgt een rij door een klik geen focus.

## Toegankelijkheid

Zorg zelf voor een `text` op de titelbalk die zegt waar de sheet over gaat, en een `dismiss-text` voor een zichtbare knop om te sluiten.
