<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-step-bar/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met step-bar

Een formulier van 2 tot en met 7 stappen. Boven elke stap laat een balk zien waar je bent en wat er nog komt. Wat voor elk formulier met stappen geldt, staat bij [formulier](form.md#formulieren-met-stappen).

## Compositie

```
nldd-shell
  └─ nldd-page                         sticky-header, een pagina per stap
       ├─ nldd-top-title-bar           slot="header", terug naar de vorige stap, collapse-anchor naar de kop
       │                               of een nldd-top-navigation-bar, met de terugknop daarin
       └─ nldd-simple-section
            ├─ nldd-step-bar           slot="header", accessible-label
            │    └─ nldd-step-bar-item      per stap: status="current" op deze, href op de stappen ervoor
            ├─ nldd-title              slot="header", id, de naam van de stap
            └─ nldd-form               alleen de vragen van deze stap
                 ├─ nldd-form-field    of nldd-form-section, als de stap delen heeft
                 └─ nldd-form-actions
                      ├─ nldd-button-group  "Verder naar …", end-icon="chevron-right", type="submit"
                      └─ nldd-text          size="sm", color="secondary", dat het formulier bewaart wat er is ingevuld
```

```html
<nldd-shell>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Het dak · Aanvraag dakisolatie"
      back-text="Je woning"
      back-href="#je-woning"
      collapse-anchor="stap-titel"
    ></nldd-top-title-bar>
    <nldd-simple-section>
      <nldd-step-bar
        slot="header"
        accessible-label="Stappen van de aanvraag"
      >
        <nldd-step-bar-item
          text="Je woning"
          href="#je-woning"
        ></nldd-step-bar-item>
        <nldd-step-bar-item
          text="Het dak"
          status="current"
        ></nldd-step-bar-item>
        <nldd-step-bar-item text="Persoonsgegevens"></nldd-step-bar-item>
        <nldd-step-bar-item text="Samenvatting"></nldd-step-bar-item>
      </nldd-step-bar>
      <nldd-spacer
        slot="header"
        size="32"
      ></nldd-spacer>
      <nldd-title
        id="stap-titel"
        slot="header"
        text="Het dak"
        heading-level="2"
        size="display-3"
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
              text="Verder naar persoonsgegevens"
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
</nldd-shell>
```

## Waarom zo

**Zet terug bovenin en verder onderin.** De terugknop staat in de balk bovenaan de pagina, de knop naar de volgende stap onder het laatste veld. Een "Vorige" naast die knop gooit je bij een misklik een stap terug.

**Noem in de terugknop de vorige stap.** Hier is dat "Je woning". Op de eerste stap is het de pagina waar het formulier begon. De terugknop blijft nodig naast de links in de step-bar, want op een smal scherm vouwt die op tot één regel.

**Toon de stap en het formulier in de titelbalk als de kop uit beeld is.** Er staat dan "Het dak · Aanvraag dakisolatie". De step-bar is dan ook weggescrolld, en zonder die titel weet je niet meer waar je bent. De stap staat vooraan, want op een smal scherm valt het eind weg. Dit regel je met `collapse-anchor` op de [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar).

**Verdeel een lange stap in secties.** Dat werkt hetzelfde als in een [formulier met secties](form-with-sections.md).

## In een sheet

In een sheet heeft een stap geen eigen adres. Zet elke stap dan in een eigen [`nldd-page`](../../nldd-design/reference.md#nldd-page) met `parent` naar de vorige, en maak de stappen in de balk knoppen in plaats van links. Zie [bewerken in een sheet](edit-in-a-sheet.md), onder "Een stap verder".
