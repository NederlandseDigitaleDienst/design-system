<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-sections/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met secties

Vragen op één pagina, in groepen onder een kop, zoals een deel over je woning en een deel over jezelf. De koppen laten zien uit welke delen het formulier bestaat. Wat voor elk formulier geldt, staat bij [formulier](form.md).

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

**Gebruik een sectie voor vragen over hetzelfde onderwerp.** Een [`nldd-form-section`](../../nldd-design/reference.md#nldd-form-section) zet ze bij elkaar onder een kop en houdt afstand tot de rest. Geef die kop een niveau onder de kop van de pagina, zodat iemand met een schermlezer van deel naar deel kan springen.

**Gebruik een rij voor velden die samen één vraag zijn.** De postcode en het huisnummer staan naast elkaar in een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row). De kop "Je woning" zegt al waar ze over gaan, dus de rij heeft geen eigen label nodig. Zie ook [adres](form-address.md).
