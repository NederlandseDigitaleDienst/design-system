<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-one-page/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier op één pagina

Een paar vragen onder elkaar, zonder kopjes ertussen, zoals een vraag aan een dienst of een melding. De vragen gaan samen over één ding, dus er valt niets te groeperen. Wat elk formulier gemeen heeft, staat bij [formulier](form.md).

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

**De velden staan direct in het formulier.** Zet geen [`nldd-form-section`](../../nldd-design/reference.md#nldd-form-section) om alle vragen heen. Een sectie zet een kop boven een deel van het formulier, en als dat deel het hele formulier is, herhaalt die kop alleen de titel van de pagina. Vallen de vragen wel in groepen uiteen, zoals over jezelf en over je woning, dan is het een [formulier met secties](form-with-sections.md).

**De knop zegt wat er gebeurt.** "Verstuur vraag", niet "Verstuur" of "Volgende": er is maar één pagina, dus de knop verstuurt.
