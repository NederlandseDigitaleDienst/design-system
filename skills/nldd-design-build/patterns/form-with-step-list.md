<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-step-list/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met step-list

Een formulier van meer dan 7 stappen, met de stappen onder elkaar in een zijbalk, zoals een aanvraag waarin je ook het dak, het bedrijf, de kosten en de bijlagen doorloopt. De [samenvatting](form-summary.md) is de laatste stap. Naast elkaar passen zoveel stappen niet meer, en onder elkaar kan elke stap zijn naam houden. Welke vorm bij welk formulier hoort, staat bij [formulier](form.md).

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
       │         └─ nldd-box           onderaan, stoppen met de aanvraag
       │              └─ nldd-container     padding="16"
       │                   ├─ nldd-text     size="sm", color="secondary", de vraag en wat er verloren gaat
       │                   └─ nldd-button   size="sm", appearance="neutral-base", "Aanvraag verwijderen"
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
        <nldd-box>
          <nldd-container padding="16">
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
          </nldd-container>
        </nldd-box>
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

**De stappen staan in een lijst, zoals elke navigatie in een zijbalk.** Een [`nldd-list`](../../nldd-design/reference.md#nldd-list) met `type="navigation"` is een navigatie met een naam, en elke rij is een link. De [`nldd-step-cell`](../../nldd-design/reference.md#nldd-step-cell) tekent de voortgang: een vinkje voor wat af is, een nummer voor wat nog komt, en een spoor dat ze verbindt. Zet `size="md"` op elke cel, want een nummer past niet in de kleine stip, en zet `position` op de eerste en de laatste. Zonder dividers loopt het spoor door.

**Alleen de stappen die je gehad hebt, zijn links.** Een rij tot en met de huidige stap heeft een `href`; een stap die nog komt is een gewone rij, want daar kom je als de stappen ervoor kloppen. De huidige stap krijgt `current` met `current-type="step"`, zodat een schermlezer "huidige stap" hoort en niet "huidige pagina".

**De stip zegt hoe ver je bent, ook zonder dat je hem ziet.** Een vinkje en een kleur zeggen niets tegen wie ze niet ziet, daarom zegt de [`nldd-step-cell`](../../nldd-design/reference.md#nldd-step-cell) zijn `status` ook in verborgen tekst: "Afgerond", "Huidige stap" of "Nog te doen". Een zichtbaar "Afgerond" onder de naam herhaalt de stip en hoort er niet bij.

**Elke stap is een eigen formulier, met één knop.** "Verder naar het bedrijf" verstuurt alleen de vragen van deze stap en noemt de stap waar je heen gaat, net als bij een [formulier met step-bar](form-with-step-bar.md). Een "Vorige" naast de knop is ook hier niet nodig: de stappen ervoor staan in de zijbalk, één klik verderop.

**Op een smal scherm is de lijst de weg terug.** De [`nldd-navigation-split-view`](../../nldd-design/reference.md#nldd-navigation-split-view) toont dan één paneel tegelijk: de stap. De terugknop in de titelbalk noemt het formulier, "Aanvraag dakisolatie", en brengt je naar de lijst, waar je elke stap kiest die af is. Op een breed scherm staat de lijst ernaast, en verbergt de split view die terugknop zelf.

**De zijbalk noemt het formulier, de kop de stap.** "Aanvraag dakisolatie" staat boven de lijst en blijft gelijk; "De isolatie" is de `h1` van de pagina en verandert per stap. Zo staat de stap bovenaan in de kopstructuur, waar een schermlezer begint.

## Toegankelijkheid

Wat je gratis krijgt: de lijst is een navigatie met een naam, de huidige stap draagt `aria-current="step"`, de step-cell zegt van elke stap of hij af is, en de titelbalk van de stap krijgt op een smal scherm vanzelf een terugknop naar de lijst.

Wat jij nog moet doen: zet de stap in de `<title>` van het document, zoals "De isolatie, Aanvraag dakisolatie". Laadt de volgende stap zonder dat de pagina herlaadt, zet de focus dan op de kop van de stap.
