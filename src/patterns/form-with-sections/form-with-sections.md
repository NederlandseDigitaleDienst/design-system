# Formulier met secties

Vragen op één pagina, in groepen onder een kop, zoals een deel over je woning en een deel over jezelf. De koppen laten zien uit welke delen het formulier bestaat. Wat voor elk formulier geldt, staat bij [formulier](/patronen/form/).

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

**Gebruik een sectie voor vragen over hetzelfde onderwerp.** Een [`nldd-form-section`](/componenten/form-section/) zet ze bij elkaar onder een kop en houdt afstand tot de rest. Geef die kop een niveau onder de kop van de pagina, zodat iemand met een schermlezer van deel naar deel kan springen.

**Gebruik een rij voor velden die samen één vraag zijn.** De postcode en het huisnummer staan naast elkaar in een [`nldd-form-field-row`](/componenten/form-field-row/). De kop "Je woning" zegt al waar ze over gaan, dus de rij heeft geen eigen label nodig. Zie ook [adres](/patronen/form-address/).
