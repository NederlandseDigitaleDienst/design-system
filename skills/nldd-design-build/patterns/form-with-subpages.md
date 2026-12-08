<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-with-subpages/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier met subpagina's

Een formulier waarin een stap zelf uit pagina's bestaat, zoals een stap over je woning met een pagina voor het adres, het dak en het eigendom. De stappen staan in een zijbalk, en een stap waar je in zit of die af is, klapt open tot zijn subpagina's. Dat geldt ook bij minder dan 8 stappen: een step-bar heeft geen plek voor een tweede niveau. Welke vorm bij welk formulier hoort, staat bij [formulier](form.md).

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
       │         └─ nldd-box                onderaan, stoppen met de aanvraag
       │              └─ nldd-container     padding="16"
       │                   ├─ nldd-text     size="sm", color="secondary", de vraag en wat er verloren gaat
       │                   └─ nldd-button   size="sm", appearance="neutral-base", "Aanvraag verwijderen"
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

**Een stap met subpagina's klapt open, zoals elke tak in een boom.** Een [`nldd-list`](../../nldd-design/reference.md#nldd-list) met `type="tree"` zet de subpagina's in de `slot="children"` van hun stap en verbergt ze zolang de stap dicht is. Een schermlezer hoort het niveau en hoeveel subpagina's er zijn, zonder dat je dat opschrijft. De stap waar je in zit staat open; een stap die af is, is dicht, en die klap je zelf open om terug te gaan naar een subpagina.

**De link en het pijltje zijn twee knoppen.** De stap zelf is een link naar zijn eerste subpagina, het pijltje ernaast klapt hem open en dicht. Daarom bestaat de rij uit twee segmenten: een [`nldd-list-item-segment`](../../nldd-design/reference.md#nldd-list-item-segment) met `href` over de volle breedte, en een met `button` en `disclosure` voor het pijltje. Open en dicht zet jij, met `expanded` op de rij: de boom drukt op het pijltje, maar schrijft de stand niet zelf. Het pijltje staat aan het eind van de rij en wijst naar beneden, zoals bij een accordion: geef het `icon="chevron-down"`, dan klapt het segment het om naar boven zolang de stap open is. Een `chevron-right` hoort bij een pijltje vóór de rij, zoals in een gewone boom.

**Een stap die nog komt, klapt niet open.** Zijn subpagina's staan vaak nog niet vast: welke er komen, kan afhangen van wat iemand eerder kiest. Een lijst die je laat zien en later verandert, belooft iets wat niet klopt, en de naam van de stap zegt al wat er komt. Zet zo'n stap daarom als een gewone rij in de boom, zonder subpagina's en zonder pijltje, net als een stap die geen subpagina's heeft. Zodra iemand de stap begint, krijgt hij zijn subpagina's.

**De subpagina's blijven op het spoor.** Een subpagina krijgt een [`nldd-step-cell`](../../nldd-design/reference.md#nldd-step-cell) met `level="minor"`: een kleinere stip in dezelfde baan, zodat het spoor doorloopt van stap naar subpagina naar stap. Spring de tekst in met een bredere [`nldd-spacer-cell`](../../nldd-design/reference.md#nldd-spacer-cell), niet de stip. De stap waar je in zit, krijgt `line` zolang hij open is: zijn stip blijft "huidig", maar het spoor eronder is al afgelegd tot de subpagina waar je echt staat. Dat is `line="bottom"` op de eerste stap, die geen spoor erboven heeft, en `line="both"` op een stap verderop. Klapt iemand hem dicht, haal `line` dan weg, want dan staat die subpagina niet meer in beeld en loopt het spoor naar de volgende stap, die nog moet komen.

**Huidig staat op de subpagina, niet op de stap.** `current` met `current-type="step"` zet je op het segment van de subpagina waar je bent, want dat is de pagina die open is. In een boom zet alleen een segment `aria-current`, daarom staat ook de link van een subpagina in een segment.

**Alleen waar je geweest bent, is een link.** Een stap of subpagina die af is, of waar je nu bent, heeft een `href`. Wat nog komt is een gewone rij. Of iets af is, zegt de step-cell zelf, ook tegen een schermlezer, zoals bij een [formulier met step-list](form-with-step-list.md).

**De kop noemt de subpagina en de stap.** "Het dak" is de `h1`, met de stap "Je woning" als `overline` erboven. Zo weet je waar je bent als de zijbalk op een smal scherm niet in beeld is.

**Elke subpagina is een eigen formulier, met één knop.** "Verder naar eigendom" verstuurt alleen deze subpagina en gaat naar de volgende, ook als die in de volgende stap ligt. De knop noemt de subpagina waar je heen gaat, of de stap als je een stap verder gaat. Terug gaat via de zijbalk, en op een smal scherm via "Aanvraag dakisolatie" in de titelbalk, die naar de lijst met stappen gaat.

## Toegankelijkheid

Wat je gratis krijgt: de boom geeft het niveau, de positie en het aantal van elke rij, het pijltje zegt of de stap open of dicht is, en de pijltjestoetsen openen, sluiten en lopen door de boom. De subpagina waar je bent, draagt `aria-current="step"`, en elke step-cell zegt in verborgen tekst of zijn stap af is.

Wat jij nog moet doen: geef het pijltje een `accessible-label` met de naam van de stap, zoals "Subpagina's van Je woning", want een icoon zegt niets. Zet de subpagina en de stap in de `<title>` van het document, zoals "Het dak, Je woning, Aanvraag dakisolatie". Laadt de volgende pagina zonder dat de pagina herlaadt, zet de focus dan op de kop.
