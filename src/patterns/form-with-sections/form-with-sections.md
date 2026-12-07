# Formulier met secties

Vragen op één pagina, in groepen onder een kop, zoals een aanvraag met een deel over je woning en een deel over jezelf. De koppen laten zien uit welke delen het formulier bestaat en waar je bent. Wat elk formulier gemeen heeft, staat bij [formulier](/patronen/form/).

## Compositie

```
nldd-form                              name, method, label-alignment
  ├─ nldd-form-section                 een deel van het formulier
  │    ├─ nldd-title                   slot="header", heading-level
  │    ├─ nldd-form-field              per vraag in dat deel
  │    └─ nldd-form-field-row          korte velden van één vraag naast elkaar
  └─ nldd-form-actions
       └─ nldd-button-group            de primaire actie, type="submit"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Een form section is een deel van het formulier, onder een kop.** Een [`nldd-form-section`](/componenten/form-section/) zet de velden in het ritme van een formulier en houdt afstand tot wat ervoor en erna komt. De kop is een [`nldd-title`](/componenten/title/) in het slot `header`, met het `heading-level` dat bij de pagina past: zo staat hij in de kopstructuur en springt een schermlezer ernaartoe.

**Een vraag met meer invoervelden is geen sectie.** Postcode en huisnummer horen bij elkaar, maar ze zijn één vraag: een [`nldd-form-field-row`](/componenten/form-field-row/), zoals hier het adres. Een sectie groepeert vragen, een rij zet de velden van één vraag naast elkaar. De kop "Je woning" zegt al waar de rij over gaat, dus de rij heeft geen eigen label.

## Gezien in

Apps bouwen de groepering vaak met de hand na, met een eigen kop en eigen afstand. Daarom staat de form section hier in de compositie.
