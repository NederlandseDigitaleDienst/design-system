# Formulier op één pagina

Een paar vragen onder elkaar, zonder kopjes ertussen, zoals een vraag aan een dienst of een melding. De vragen gaan samen over één ding, dus er valt niets te groeperen. Wat elk formulier gemeen heeft, staat bij [formulier](/patronen/form/).

## Compositie

```
nldd-form                              name, method
  ├─ nldd-form-field                   per vraag
  │    ├─ het invoerveld
  │    └─ nldd-validation-list         als het veld eisen heeft
  └─ nldd-form-actions
       └─ nldd-button-group
            └─ nldd-button             appearance="primary", type="submit"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**De velden staan direct in het formulier.** Zet geen [`nldd-form-section`](/componenten/form-section/) om alle vragen heen. Een sectie zet een kop boven een deel van het formulier, en als dat deel het hele formulier is, herhaalt die kop alleen de titel van de pagina. Vallen de vragen wel in groepen uiteen, zoals over jezelf en over je woning, dan is het een [formulier met secties](/patronen/form-with-sections/).

**De knop zegt wat er gebeurt.** "Verstuur vraag", niet "Verstuur" of "Volgende": er is maar één pagina, dus de knop verstuurt.
