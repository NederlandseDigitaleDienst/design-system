<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-subpages/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met subpagina's

Een formulier waarin een stap zelf uit pagina's bestaat, zoals een stap over je woning met een pagina voor het adres, het dak en het eigendom. De stappen staan in een zijbalk en klappen open tot hun subpagina's. Kies deze vorm ook bij minder dan 8 stappen, want een step-bar heeft geen plek voor een tweede niveau.

Wat voor elk formulier met stappen geldt, staat bij [formulier](form.md#formulieren-met-stappen). Hoe de zijbalk op een smal scherm werkt, staat bij het [formulier met step-list](form-with-step-list.md).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                         slot="primary-sidebar", de stappen
       │    ├─ nldd-top-title-bar           slot="header", de naam van het formulier
       │    └─ nldd-simple-section
       │         ├─ nldd-list               type="tree", dividers="never"
       │         │    └─ nldd-list-item     per stap; expanded als hij open is
       │         │         ├─ nldd-list-item-segment     width="full", href als je er geweest bent
       │         │         │    ├─ nldd-step-cell        status, size="md", line op de stap waar je in zit, zolang hij open is
       │         │         │    ├─ nldd-spacer-cell
       │         │         │    └─ nldd-text-cell
       │         │         ├─ nldd-list-item-segment     button, disclosure: het pijltje
       │         │         └─ nldd-list-item             slot="children", per subpagina
       │         │              └─ nldd-step-cell        level="minor"
       │         ├─ nldd-text               size="sm", color="secondary", onderaan: de vraag en wat er verloren gaat
       │         └─ nldd-button             size="sm", appearance="neutral-base", "Aanvraag verwijderen"
       └─ nldd-page                         slot="main", landmarks="page", de subpagina zelf
            ├─ nldd-top-title-bar           slot="header", terug naar de aanvraag
            └─ nldd-simple-section
                 ├─ nldd-title              overline met de stap, text met de subpagina
                 └─ nldd-form               alleen de vragen van deze subpagina
```

```html
<nldd-shell>
  <nldd-navigation-split-view>
    <nldd-page
      slot="primary-sidebar"
      accessible-label="Stappen"
      sticky-header
    >
      <nldd-top-title-bar
        slot="header"
        text="Aanvraag dakisolatie"
        heading-level="2"
        collapse-anchor="formulier-titel"
      ></nldd-top-title-bar>
      <nldd-simple-section>
        <nldd-title
          id="formulier-titel"
          slot="header"
          size="display-4"
          text="Aanvraag dakisolatie"
          heading-level="2"
        ></nldd-title>
        <nldd-list
          type="tree"
          dividers="never"
          accessible-label="Stappen van de aanvraag"
        >
          <nldd-list-item expanded>
            <nldd-list-item-segment
              width="full"
              href="#adres"
            >
              <nldd-step-cell
                status="current"
                size="md"
                position="first"
                line="bottom"
                text="1"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Je woning"></nldd-text-cell>
            </nldd-list-item-segment>
            <nldd-list-item-segment
              button
              disclosure
              accessible-label="Subpagina's van Je woning"
            >
              <nldd-icon-cell
                size="20"
                color="secondary"
                icon="chevron-down"
              ></nldd-icon-cell>
            </nldd-list-item-segment>
            <nldd-list-item slot="children">
              <nldd-list-item-segment
                width="full"
                href="#adres"
              >
                <nldd-step-cell
                  status="past"
                  size="md"
                  level="minor"
                ></nldd-step-cell>
                <nldd-spacer-cell size="28"></nldd-spacer-cell>
                <nldd-text-cell text="Adres"></nldd-text-cell>
              </nldd-list-item-segment>
            </nldd-list-item>
            <nldd-list-item slot="children">
              <nldd-list-item-segment
                width="full"
                href="#het-dak"
                current
                current-type="step"
              >
                <nldd-step-cell
                  status="current"
                  size="md"
                  level="minor"
                ></nldd-step-cell>
                <nldd-spacer-cell size="28"></nldd-spacer-cell>
                <nldd-text-cell text="Het dak"></nldd-text-cell>
              </nldd-list-item-segment>
            </nldd-list-item>
            <nldd-list-item slot="children">
              <nldd-step-cell
                status="future"
                size="md"
                level="minor"
              ></nldd-step-cell>
              <nldd-spacer-cell size="28"></nldd-spacer-cell>
              <nldd-text-cell text="Eigendom"></nldd-text-cell>
            </nldd-list-item>
          </nldd-list-item>
          <nldd-list-item>
            <nldd-step-cell
              status="future"
              size="md"
              text="2"
            ></nldd-step-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell text="De isolatie"></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item>
            <nldd-step-cell
              status="future"
              size="md"
              text="3"
            ></nldd-step-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell text="De kosten"></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item>
            <nldd-step-cell
              status="future"
              size="md"
              text="4"
            ></nldd-step-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell text="Persoonsgegevens"></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item>
            <nldd-step-cell
              status="future"
              size="md"
              position="last"
              text="5"
            ></nldd-step-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell text="Samenvatting"></nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
        <nldd-spacer size="32"></nldd-spacer>
        <nldd-text
          size="sm"
          color="secondary"
          text="Wil je stoppen met deze aanvraag? Dan verwijderen we alles wat je hebt ingevuld. Dat kun je niet terugdraaien."
        ></nldd-text>
        <nldd-spacer size="12"></nldd-spacer>
        <nldd-button
          appearance="neutral-base"
          size="sm"
          text="Aanvraag verwijderen"
        ></nldd-button>
      </nldd-simple-section>
    </nldd-page>

    <nldd-page
      slot="main"
      landmarks="page"
      sticky-header
    >
      <nldd-top-title-bar
        slot="header"
        text="Het dak"
        back-text="Aanvraag dakisolatie"
        collapse-anchor="stap-titel"
      ></nldd-top-title-bar>
      <nldd-simple-section>
        <nldd-title
          id="stap-titel"
          slot="header"
          size="display-2"
          overline="Je woning"
          text="Het dak"
          heading-level="1"
        ></nldd-title>

        <nldd-form
          name="dak"
          method="post"
        >
          <nldd-form-field label="Wat voor dak heeft de woning?">
            <nldd-radio-button-group
              name="soort-dak"
              required
            >
              <nldd-radio-button-field
                value="plat"
                label="Een plat dak"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="schuin"
                label="Een schuin dak"
              ></nldd-radio-button-field>
            </nldd-radio-button-group>
            <nldd-validation-list>
              <nldd-validation-item required>Een soort dak is nodig om de isolatie te beoordelen.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>

          <nldd-form-field label="Is het dak al eerder geïsoleerd?">
            <nldd-radio-button-group
              name="eerder-geisoleerd"
              required
            >
              <nldd-radio-button-field
                value="ja"
                label="Ja, het dak is eerder geïsoleerd"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="nee"
                label="Nee, het dak is niet eerder geïsoleerd"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="onbekend"
                label="Dat weet ik niet"
              ></nldd-radio-button-field>
            </nldd-radio-button-group>
            <nldd-validation-list>
              <nldd-validation-item required>Een antwoord is nodig, ook als je het niet weet.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>

          <nldd-form-actions>
            <nldd-button-group>
              <nldd-button
                appearance="primary"
                type="submit"
                text="Verder naar eigendom"
                end-icon="chevron-right"
              ></nldd-button>
            </nldd-button-group>
            <nldd-spacer size="8"></nldd-spacer>
            <nldd-text
              size="sm"
              color="secondary"
              text="We bewaren wat je invult. Log je opnieuw in, dan ga je verder waar je was."
            ></nldd-text>
          </nldd-form-actions>
        </nldd-form>
      </nldd-simple-section>
    </nldd-page>
  </nldd-navigation-split-view>
</nldd-shell>
```

## Waarom zo

**Open alleen de stap waar je in zit.** De andere stappen blijven dicht, zodat de lijst overzichtelijk is. Een stap die af is, klap je zelf open om terug te gaan naar een subpagina.

**Laat een stap die nog komt dicht, zonder pijltje.** Welke subpagina's er komen, hangt vaak af van eerdere antwoorden. Een lijst die later verandert, belooft iets wat niet klopt. De subpagina's verschijnen zodra iemand de stap begint.

**Maak van de link en het pijltje twee knoppen.** De naam van de stap gaat naar de eerste subpagina, het pijltje klapt de stap open en dicht. Zo kun je kijken wat erin zit zonder weg te gaan van je pagina. Gebruik een [`nldd-list-item-segment`](../../nldd-design/reference.md#nldd-list-item-segment) voor elk.

**Noem in de kop de subpagina en de stap.** "Het dak" is de kop, met "Je woning" erboven als `overline`. Op een smal scherm is de zijbalk niet in beeld, en dan weet je toch waar je bent.

**Laat de knop doorlopen naar de volgende stap.** "Verder naar eigendom" gaat naar de volgende subpagina. Is de stap af, dan noemt de knop de volgende stap.

## Gedrag dat je zelf schrijft

- **Openen en dichtklappen:** zet `expanded` op de rij als iemand op het pijltje drukt, en haal het weg als de stap weer dichtgaat.
- **Het spoor langs de stappen:** zet `line` op de [`nldd-step-cell`](../../nldd-design/reference.md#nldd-step-cell) van de stap waar je in zit, zolang die open is. Het spoor loopt dan door tot de huidige subpagina. Op de eerste stap is dat `line="bottom"`, op een stap verderop `line="both"`. Haal het weg als de stap dichtgaat.

## Toegankelijkheid

Zorg zelf voor:

- `current` met `current-type="step"` op het segment van de huidige subpagina, niet op de stap
- een `accessible-label` op het pijltje met de naam van de stap, zoals "Subpagina's van Je woning"
- de subpagina en de stap in de `<title>`: "Het dak, Je woning, Aanvraag dakisolatie"
