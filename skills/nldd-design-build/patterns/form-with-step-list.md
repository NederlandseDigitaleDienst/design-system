<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-step-list/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met step-list

Een formulier van meer dan 7 stappen, met de stappen onder elkaar in een zijbalk. Naast elkaar passen zoveel stappen niet meer, en onder elkaar houdt elke stap zijn naam. Wat voor elk formulier met stappen geldt, staat bij [formulier](form.md#formulieren-met-stappen).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                    slot="primary-sidebar", de stappen
       │    ├─ nldd-top-title-bar      slot="header", de naam van het formulier
       │    └─ nldd-simple-section
       │         ├─ nldd-list          type="navigation", dividers="never"
       │         │    └─ nldd-list-item          per stap: href tot en met deze, current op deze
       │         │         ├─ nldd-step-cell     status, size="md", position
       │         │         ├─ nldd-spacer-cell
       │         │         └─ nldd-text-cell     de naam van de stap
       │         ├─ nldd-text          size="sm", color="secondary", onderaan: de vraag en wat er verloren gaat
       │         └─ nldd-button        size="sm", appearance="neutral-base", "Aanvraag verwijderen"
       └─ nldd-page                    slot="main", landmarks="page", de stap zelf
            ├─ nldd-top-title-bar      slot="header", terug naar de aanvraag
            └─ nldd-simple-section
                 ├─ nldd-title         slot="header", de naam van de stap, heading-level="1"
                 └─ nldd-form          alleen de vragen van deze stap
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
          type="navigation"
          dividers="never"
          accessible-label="Stappen van de aanvraag"
        >
            <nldd-list-item href="#je-woning">
              <nldd-step-cell
                status="past"
                size="md"
                position="first"
                icon="check-mark"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Je woning"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item href="#het-dak">
              <nldd-step-cell
                status="past"
                size="md"
                icon="check-mark"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Het dak"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item
              href="#de-isolatie"
              current
              current-type="step"
            >
              <nldd-step-cell
                status="current"
                size="md"
                text="3"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="De isolatie"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                text="4"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Het bedrijf"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                text="5"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="De kosten"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                text="6"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Bijlagen"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                text="7"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Uitbetaling"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                text="8"
              ></nldd-step-cell>
              <nldd-spacer-cell size="12"></nldd-spacer-cell>
              <nldd-text-cell text="Persoonsgegevens"></nldd-text-cell>
            </nldd-list-item>
            <nldd-list-item>
              <nldd-step-cell
                status="future"
                size="md"
                position="last"
                text="9"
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
        text="De isolatie"
        back-text="Aanvraag dakisolatie"
        collapse-anchor="stap-titel"
      ></nldd-top-title-bar>
      <nldd-simple-section>
        <nldd-title
          id="stap-titel"
          slot="header"
          size="display-2"
          text="De isolatie"
          heading-level="1"
        ></nldd-title>

        <nldd-form
          name="isolatie"
          method="post"
        >
          <nldd-form-field label="Waar komt de isolatie?">
            <nldd-radio-button-group
              name="plek"
              required
            >
              <nldd-radio-button-field
                value="binnen"
                label="Aan de binnenkant van het dak"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="buiten"
                label="Aan de buitenkant van het dak"
              ></nldd-radio-button-field>
            </nldd-radio-button-group>
            <nldd-validation-list>
              <nldd-validation-item required>Een plek is nodig om de isolatie te beoordelen.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>

          <nldd-form-field
            label="Oppervlakte"
            supporting-label="In vierkante meters"
          >
            <nldd-number-field
              name="oppervlakte"
              min="1"
              max="1000"
              width="160px"
              required
            ></nldd-number-field>
            <nldd-validation-list>
              <nldd-validation-item required>Een oppervlakte is nodig om de subsidie te berekenen.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>

          <nldd-form-actions>
            <nldd-button-group>
              <nldd-button
                appearance="primary"
                type="submit"
                text="Verder naar het bedrijf"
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

**Laat in de zijbalk zien wat af is en wat nog komt.** Een vinkje staat voor een stap die af is, een nummer voor een stap die nog komt. Een schermlezer leest die status ook voor, dus schrijf er geen "Afgerond" onder. Hoe je dat tekent, staat bij [`nldd-step-cell`](../../nldd-design/reference.md#nldd-step-cell).

**Zet geen "Vorige" bij de knop.** De stappen ervoor staan in de zijbalk, één klik verderop.

**Gebruik op een smal scherm de lijst als weg terug.** Je ziet dan alleen de stap. De terugknop "Aanvraag dakisolatie" brengt je naar de lijst, waar je elke stap kiest die af is. Op een breed scherm verbergt de split view die knop.

**Zet de naam van het formulier boven de lijst.** Die blijft gelijk, terwijl de kop van de pagina per stap verandert.

## Toegankelijkheid

Zet `current-type="step"` op de rij van de huidige stap. Een schermlezer zegt dan "huidige stap" in plaats van "huidige pagina".
