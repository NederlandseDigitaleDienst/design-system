<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-sections/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met secties

Vragen op één pagina, in groepen onder een kop, zoals een aanvraag met een deel over je woning en een deel over jezelf. De koppen laten zien uit welke delen het formulier bestaat en waar je bent. Wat elk formulier gemeen heeft, staat bij [formulier](form.md).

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

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je woning"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field-row>
      <nldd-form-field label="Postcode">
        <nldd-text-field
          name="postcode"
          width="128px"
          autocomplete="postal-code"
          required
        ></nldd-text-field>
      </nldd-form-field>
      <nldd-form-field label="Huisnummer">
        <nldd-text-field
          name="huisnummer"
          width="112px"
          required
        ></nldd-text-field>
      </nldd-form-field>
      <nldd-text slot="help-text">
        <p>Vul het huisnummer in met de toevoeging, zoals 12a of 12-2.</p>
      </nldd-text>
    </nldd-form-field-row>

    <nldd-form-field
      label="Opmerking"
      optional
    >
      <nldd-multi-line-text-field name="opmerking"></nldd-multi-line-text-field>
    </nldd-form-field>
  </nldd-form-section>

  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Persoonsgegevens"
      supporting-text="We gebruiken je gegevens alleen voor deze aanvraag."
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field label="Naam">
      <nldd-text-field
        name="naam"
        autocomplete="name"
        required
      ></nldd-text-field>
      <nldd-validation-list>
        <nldd-validation-item required>Je naam is nodig voor de aanvraag.</nldd-validation-item>
      </nldd-validation-list>
    </nldd-form-field>

    <nldd-form-field label="E-mailadres">
      <nldd-text-field
        name="email"
        type="email"
        autocomplete="email"
        required
      ></nldd-text-field>
      <nldd-validation-list>
        <nldd-validation-item required>Een e-mailadres is nodig om je op de hoogte te houden.</nldd-validation-item>
        <nldd-validation-item match="@">Een e-mailadres bevat een apenstaartje.</nldd-validation-item>
      </nldd-validation-list>
    </nldd-form-field>
  </nldd-form-section>

  <nldd-form-actions>
    <nldd-button-group>
      <nldd-button
        appearance="primary"
        type="submit"
        text="Verstuur aanvraag"
      ></nldd-button>
    </nldd-button-group>
  </nldd-form-actions>
</nldd-form>
```

## Waarom zo

**Een form section is een deel van het formulier, onder een kop.** Een [`nldd-form-section`](../../nldd-design/reference.md#nldd-form-section) zet de velden in het ritme van een formulier en houdt afstand tot wat ervoor en erna komt. De kop van een sectie is een [`nldd-title`](../../nldd-design/reference.md#nldd-title) in het slot `header`, een niveau onder de kop van de pagina, zoals `heading-level="2"` onder de `h1`: zo staat hij in de kopstructuur en springt een schermlezer ernaartoe.

**Een sectie groepeert vragen, een rij de velden van één vraag.** Postcode en huisnummer horen bij elkaar, maar ze zijn één vraag: een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row), zoals hier het adres. De kop "Je woning" zegt al waar de rij over gaat, dus de rij heeft geen eigen label. De toevoeging hoort in het huisnummerveld, zoals 12a of 12-2: wie een adres opschrijft, splitst die niet, en de dienst kan dat zelf.

## Gezien in

Apps bouwen de groepering vaak met de hand na, met een eigen kop en eigen afstand. Daarom staat de form section hier in de compositie.
