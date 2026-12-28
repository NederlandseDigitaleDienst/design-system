# Formulier op één pagina

Een paar vragen onder elkaar, zoals een vraag aan een dienst of een melding. Ze gaan samen over één ding, dus er zijn geen kopjes nodig. Wat voor elk formulier geldt, staat bij [formulier](/patronen/form/).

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

**Zet de velden direct in het formulier.** Een sectie om alle vragen heen heeft een kop nodig, en die herhaalt dan alleen de titel van de pagina. Gaan de vragen over verschillende dingen, zoals over jezelf en over je woning, kies dan een [formulier met secties](/patronen/form-with-sections/).

**Zeg in de knop wat er gebeurt.** Schrijf "Verstuur vraag". Er is maar één pagina, dus "Volgende" klopt niet.
