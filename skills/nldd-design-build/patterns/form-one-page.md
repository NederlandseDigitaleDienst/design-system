<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-one-page/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier op één pagina

Een paar vragen onder elkaar, zoals een vraag aan een dienst of een melding. Ze gaan samen over één ding, dus er zijn geen kopjes nodig. Wat voor elk formulier geldt, staat bij [formulier](form.md).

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

```html
<nldd-form
  name="vraag"
  method="post"
>
  <nldd-form-field label="Je vraag">
    <nldd-multi-line-text-field
      name="vraag"
      required
    ></nldd-multi-line-text-field>
    <nldd-validation-list>
      <nldd-validation-item required>Je vraag is nodig om te kunnen versturen.</nldd-validation-item>
    </nldd-validation-list>
  </nldd-form-field>

  <nldd-form-field
    label="Naam"
    optional
  >
    <nldd-text-field
      name="naam"
      autocomplete="name"
    ></nldd-text-field>
  </nldd-form-field>

  <nldd-form-field
    label="E-mailadres"
    help-text="We sturen het antwoord naar dit adres."
  >
    <nldd-text-field
      name="email"
      type="email"
      autocomplete="email"
      required
    ></nldd-text-field>
    <nldd-validation-list>
      <nldd-validation-item required>Een e-mailadres is nodig om te kunnen antwoorden.</nldd-validation-item>
      <nldd-validation-item match="@">Een e-mailadres bevat een apenstaartje.</nldd-validation-item>
    </nldd-validation-list>
  </nldd-form-field>

  <nldd-form-actions>
    <nldd-button-group>
      <nldd-button
        appearance="primary"
        type="submit"
        text="Verstuur vraag"
      ></nldd-button>
    </nldd-button-group>
  </nldd-form-actions>
</nldd-form>
```

## Waarom zo

**Zet de velden direct in het formulier.** Een sectie om alle vragen heen heeft een kop nodig, en die herhaalt dan alleen de titel van de pagina. Gaan de vragen over verschillende dingen, zoals over jezelf en over je woning, kies dan een [formulier met secties](form-with-sections.md).

**Zeg in de knop wat er gebeurt.** Schrijf "Verstuur vraag". Er is maar één pagina, dus "Volgende" klopt niet.
