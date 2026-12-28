<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-address/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: adres

Een postcode en een huisnummer wijzen samen één adres in Nederland aan. Vraag die 2, zoek de straat en de plaats erbij op en laat zien wat je vond. Kan iemand ook in een ander land wonen, vraag dan eerst het land. Weet je het adres al, omdat iemand is ingelogd, vraag het dan niet maar laat het zien. Het patroon is een deel van een [formulier](form.md), in welke vorm dat ook is.

## Compositie

```
nldd-form-section
  ├─ nldd-title                        slot="header", "Je adres"
  ├─ nldd-form-field                   "Land", alleen als het adres in het buitenland kan zijn
  ├─ nldd-form-field-row               help-text: de toevoeging
  │    ├─ nldd-form-field              "Postcode", autocomplete="postal-code"
  │    ├─ nldd-form-field              "Huisnummer", met de toevoeging
  │    └─ nldd-text                    slot="help-text", na de opzoeking: het adres vet, en "Wijzigen"
  └─ als de opzoeking niets vindt, of na "Wijzigen":
       ├─ nldd-form-field              "Straat"
       └─ nldd-form-field              "Plaats", autocomplete="address-level2"
```

Is het land niet Nederland, dan staan er onder het land 3 velden: "Straat en huisnummer", "Postcode", optioneel, en "Plaats".

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je adres"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field-row
      help-text="Vul het huisnummer in met de toevoeging, zoals 12a of 12-2."
    >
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
    </nldd-form-field-row>
  </nldd-form-section>
</nldd-form>
```

## Waarom zo

**Vraag de postcode en het huisnummer, en zoek de rest op.** Iemand hoeft de straat en de plaats dan niet te typen. De 2 vakken staan in een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row), elk zo breed als het antwoord. De rij heeft geen label, want de kop erboven zegt al waar het over gaat.

**De toevoeging hoort bij het huisnummer.** "12a" en "12-2" passen in één vak, en de hulptekst zegt dat. Een apart vak voor de toevoeging blijft bij de meeste mensen leeg. Horen er bij een huisnummer zonder toevoeging meer adressen, zeg dat dan in de hulptekst: "Bij huisnummer 12 horen meer adressen. Vul de toevoeging in, zoals 12a."

**Accepteer elke notatie van de postcode.** `1234ab`, `1234 AB` en `1234 ab` zijn dezelfde postcode, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren). Het gevonden adres toont hem zoals hij hoort. Zo ziet iemand dat het goed is gekomen, zonder een melding over het formaat.

**Het adres komt als één antwoord terug in de samenvatting.** Als "Voorbeeldstraat 12, 1234 AB Voorbeeldstad", en niet als een postcode en een huisnummer, zie de [samenvatting](form-summary.md). Zo controleert iemand het adres zelf, en niet de 2 gegevens waarmee het gevonden is.

## Adres gevonden

Zijn de postcode en het huisnummer ingevuld, dan staat het adres eronder:

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je adres"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field-row>
      <nldd-form-field label="Postcode">
        <nldd-text-field
          name="postcode"
          width="128px"
          autocomplete="postal-code"
          value="1234ab"
          required
        ></nldd-text-field>
      </nldd-form-field>
      <nldd-form-field label="Huisnummer">
        <nldd-text-field
          name="huisnummer"
          width="112px"
          value="12"
          required
        ></nldd-text-field>
      </nldd-form-field>
      <nldd-text slot="help-text">
        <p>
          <strong>Voorbeeldstraat 12, 1234 AB Voorbeeldstad</strong>
          <nldd-button
            appearance="accent-transparent"
            size="xs"
            text="Wijzigen"
          ></nldd-button>
        </p>
      </nldd-text>
    </nldd-form-field-row>
  </nldd-form-section>
</nldd-form>
```

**Laat zien wat je vond, onder de rij.** Zodra de postcode en het huisnummer allebei een waarde hebben die kan, neemt het gevonden adres de plaats van de hulptekst in. Iemand ziet dan of het klopt, op de plek waar die net typte. De focus blijft waar hij was. Zet het adres vet: het is een antwoord, geen uitleg.

**Geef achter het gevonden adres altijd een weg om het te wijzigen.** Meestal zit een fout in wat iemand typte, en dan helpt het om de invoer te verbeteren. Maar het register zegt niet altijd hetzelfde als de bewoner. Een dorp valt er onder de naam van een grotere plaats, of een straat heeft een nieuwe naam die er nog niet in staat.

**Wijzigen is een knop, geen link.** Hij opent velden op dezelfde pagina en gaat nergens heen: een [`nldd-button`](../../nldd-design/reference.md#nldd-button) achter het adres, `size="xs"` en `appearance="accent-transparent"`. Een klik zet Straat en Plaats onder de rij, ingevuld met wat er gevonden is, haalt de hulptekst weg en zet de focus op Straat. Iemand past dan alleen aan wat niet klopt.

## Niets gevonden

Hoort er bij de postcode en het huisnummer geen adres, dan komen er twee velden bij:

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je adres"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field-row
      help-text="We vinden geen adres bij deze postcode en dit huisnummer. Vul de straat en de plaats zelf in."
    >
      <nldd-form-field label="Postcode">
        <nldd-text-field
          name="postcode"
          width="128px"
          autocomplete="postal-code"
          value="1234 AB"
          required
        ></nldd-text-field>
      </nldd-form-field>
      <nldd-form-field label="Huisnummer">
        <nldd-text-field
          name="huisnummer"
          width="112px"
          value="99"
          required
        ></nldd-text-field>
      </nldd-form-field>
    </nldd-form-field-row>

    <nldd-form-field label="Straat">
      <nldd-text-field
        name="straat"
        required
      ></nldd-text-field>
    </nldd-form-field>
    <nldd-form-field label="Plaats">
      <nldd-text-field
        name="plaats"
        autocomplete="address-level2"
        required
      ></nldd-text-field>
    </nldd-form-field>
  </nldd-form-section>
</nldd-form>
```

**Vindt de opzoeking niets, laat iemand dan de straat en de plaats zelf invullen.** Zeg in de hulptekst wat er gebeurde, en zet de velden Straat en Plaats onder de rij. Het is geen fout. Geen veld wordt `invalid`, en het formulier gaat door. Een register loopt soms achter op een nieuw huis, en een melding die het formulier tegenhoudt, houdt dan iemand tegen die gelijk heeft. Haal de 2 velden weer weg zodra een volgende opzoeking wel iets vindt. Werkt de opzoeking niet, door een storing, doe dan hetzelfde als wanneer hij niets vindt.

## Adres in het buitenland

Met een ander land dan Nederland is er geen opzoeking, en staan er andere velden:

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je adres"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field label="Land">
      <nldd-combo-box
        name="land"
        width="320px"
        autocomplete="country"
        value="be"
        required
      >
        <nldd-menu>
          <nldd-menu-item
            text="Nederland"
            value="nl"
          ></nldd-menu-item>
          <nldd-menu-item
            text="België"
            value="be"
          ></nldd-menu-item>
          <nldd-menu-item
            text="Duitsland"
            value="de"
          ></nldd-menu-item>
          <nldd-menu-item
            text="Frankrijk"
            value="fr"
          ></nldd-menu-item>
          <nldd-menu-item
            text="Luxemburg"
            value="lu"
          ></nldd-menu-item>
        </nldd-menu>
      </nldd-combo-box>
    </nldd-form-field>
    <nldd-form-field label="Straat en huisnummer">
      <nldd-text-field
        name="adres"
        autocomplete="address-line1"
        required
      ></nldd-text-field>
    </nldd-form-field>
    <nldd-form-field
      label="Postcode"
      optional
    >
      <nldd-text-field
        name="postcode"
        width="160px"
        autocomplete="postal-code"
      ></nldd-text-field>
    </nldd-form-field>
    <nldd-form-field label="Plaats">
      <nldd-text-field
        name="plaats"
        autocomplete="address-level2"
        required
      ></nldd-text-field>
    </nldd-form-field>
  </nldd-form-section>
</nldd-form>
```

**Kan het adres in het buitenland zijn, vraag dan eerst het land.** Het land bepaalt welke velden er komen. Bij Nederland zijn dat de postcode en het huisnummer, met de opzoeking. Bij elk ander land zijn het de straat en het huisnummer in één veld, de postcode en de plaats, zonder opzoeking. Kent je dienst alleen een Nederlands adres, laat het land dan weg.

**Zet het land in een [`nldd-combo-box`](../../nldd-design/reference.md#nldd-combo-box), met Nederland als standaard.** Typen is sneller dan zoeken in een lange lijst, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren). Nederland staat vooraf gekozen, want daar woont het grootste deel van de mensen die het formulier invullen.

**Stel aan een buitenlands adres geen eisen aan het formaat.** Elk land schrijft de postcode anders, en niet elk land heeft er een. Daarom is de postcode optioneel en heeft hij geen validation list. Beperkt je dienst het adres tot een paar landen, zet dan alleen die landen in de lijst. Dan hoeft niemand pas na het versturen te horen dat het land niet kan.

## Adres al bekend

Staat het adres al vast, dan is het tekst en geen vraag:

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je adres"
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-text
      text="Voorbeeldstraat 12, 1234 AB Voorbeeldstad"
    ></nldd-text>
    <nldd-text
      color="secondary"
      text="Dit adres hebben we van je gemeente. Klopt het niet, geef dan een verhuizing door bij je gemeente."
    ></nldd-text>
  </nldd-form-section>
</nldd-form>
```

**Weet je het adres al, vraag het dan niet.** Na inloggen staat het adres vaak al in een basisregistratie. Laat het zien als tekst, met eronder wat iemand kan doen als het niet klopt, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren). Mag iemand een ander adres opgeven, zoals een postadres, dan is dat een eigen vraag, met de rij van hierboven.

## Toegankelijkheid

Wat de rij zelf regelt: de labels van de 2 vakken, en de hulptekst als beschrijving. Een rij zonder label geeft die beschrijving aan het eerste veld, dus een schermlezer leest het gevonden adres voor bij de postcode. Als het adres verschijnt, meldt hij het niet. Wie na het huisnummer verder gaat, hoort het pas terug in de samenvatting. De knop Wijzigen hoort bij de beschrijving, dus een schermlezer leest "Wijzigen" achter het adres voor.

Wat jij nog moet doen: `autocomplete="postal-code"` op de postcode en `autocomplete="address-level2"` op de plaats. Bij een buitenlands adres komt daar `autocomplete="country"` op het land en `autocomplete="address-line1"` op de straat en het huisnummer bij. Voor het huisnummer en de straat los bestaat geen waarde. `address-line1` is de straat en het huisnummer samen, dus laat het daar weg.
