<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-start/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: start

Elk formulier begint met wat het doet, wat iemand nodig heeft en, na inloggen, wat je al weet. Zo ziet iemand voor de eerste vraag of die eraan kan beginnen. De start staat bovenaan de eerste pagina, in welke vorm het [formulier](form.md) ook is.

## Compositie

```
nldd-simple-section
  ├─ nldd-title                        slot="header", heading-level="1": de naam van het formulier,
  │                                    met als supporting-text wat het doet en hoe lang het duurt
  ├─ nldd-title                        "Wat je nodig hebt", heading-level="2"
  ├─ nldd-rich-text
  │    ├─ ul                           wat iemand bij de hand moet hebben
  │    └─ p                            aan welke eisen iemand moet voldoen
  ├─ nldd-title                        "Dit weten we van je", heading-level="2", alleen na inloggen
  ├─ nldd-text                         waar de gegevens vandaan komen,
  │                                    en wat iemand doet als ze niet kloppen
  ├─ nldd-list                         appearance="box-tinted"
  │    └─ nldd-list-item               per gegeven, zonder href: vanaf md het label links
  │                                    en de waarde rechts, op sm het label als overline
  └─ nldd-form                         begint met de eerste vraag
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        text="Aanvraag dakisolatie"
        supporting-text="Je vraagt subsidie aan voor het isoleren van het dak van je woning. Het invullen duurt ongeveer 15 minuten."
        heading-level="1"
        size="display-2"
      ></nldd-title>

      <nldd-title
        text="Wat je nodig hebt"
        heading-level="2"
        size="display-4"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-rich-text>
        <ul>
          <li>De offerte van het bedrijf dat het dak isoleert, als pdf of foto</li>
          <li>De oppervlakte van het dak, in vierkante meters</li>
          <li>Het IBAN van de rekening waarop we het geld storten</li>
        </ul>
        <p>Je kunt de subsidie aanvragen voor een woning waar je zelf woont.</p>
      </nldd-rich-text>
      <nldd-spacer size="24"></nldd-spacer>

      <nldd-title
        text="Dit weten we van je"
        heading-level="2"
        size="display-4"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-text text="Deze gegevens hebben we van je gemeente. Klopt er iets niet, geef het dan door bij je gemeente."></nldd-text>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-list
        appearance="box-tinted"
        accessible-label="Dit weten we van je"
      >
        <nldd-list-item>
          <nldd-text-cell
            hide-above="sm"
            overline="Naam"
            text="A. de Vries"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Naam"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="A. de Vries"
          ></nldd-text-cell>
        </nldd-list-item>
        <nldd-list-item>
          <nldd-text-cell
            hide-above="sm"
            overline="Adres"
            text="Voorbeeldstraat 12, 1234 AB Voorbeeldstad"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Adres"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="Voorbeeldstraat 12, 1234 AB Voorbeeldstad"
          ></nldd-text-cell>
        </nldd-list-item>
      </nldd-list>
      <nldd-spacer size="24"></nldd-spacer>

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

          <nldd-form-field label="Ben je eigenaar van de woning?">
            <nldd-radio-button-group
              name="eigenaar"
              required
            >
              <nldd-radio-button-field
                value="ja"
                label="Ja, ik ben eigenaar"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="nee"
                label="Nee, ik huur de woning"
              ></nldd-radio-button-field>
            </nldd-radio-button-group>
            <nldd-validation-list>
              <nldd-validation-item required>Een antwoord is nodig om te zien of je de subsidie kunt krijgen.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>
        </nldd-form-section>

        <nldd-form-actions>
          <nldd-button-group>
            <nldd-button
              appearance="primary"
              type="submit"
              text="Verder naar het dak"
              end-icon="chevron-right"
            ></nldd-button>
          </nldd-button-group>
        </nldd-form-actions>
      </nldd-form>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Zeg vooraf wat iemand nodig heeft.** Wie halverwege een offerte moet gaan zoeken, komt niet altijd terug. Zet het in een lijst, zodat iemand die kan afvinken. Een eis waar je niets voor hoeft te pakken, zoals "een woning waar je zelf woont", staat eronder als zin. Vraagt het formulier er toch naar, laat hem hier dan weg. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**Zeg onder de titel wat het formulier doet en hoe lang het duurt.** Eén of twee zinnen is genoeg. Noem alleen een tijd die je hebt gemeten.

**Laat wat je al weet zien als tekst.** Een ingevuld veld lijkt een vraag, en dan gaat iemand het overtypen. Gebruik dezelfde rijen als in de [samenvatting](form-summary.md), maar zonder link en potlood: iemand wijzigt deze gegevens niet in het formulier.

**Zeg waar de gegevens vandaan komen, en wat iemand doet als ze niet kloppen.** Zet dat boven de gegevens. Komen ze uit meer bronnen, maak dan een groep per bron. Iemand ziet dan per groep waar die iets kan laten aanpassen.

**Zet de eerste vraag op dezelfde pagina.** Een aparte pagina "Voordat je begint" vraagt niets en kost een klik. In een formulier met stappen staat de start boven de eerste stap. Hij telt zelf niet als stap.

**Zet de start boven het formulier, niet erin.** Er staat niets in dat iemand invult of verstuurt. Het [`nldd-form`](../../nldd-design/reference.md#nldd-form) begint met de eerste vraag.

## Zonder inloggen

Is iemand niet ingelogd, dan weet je nog niets en is de start korter:

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        text="Aanvraag dakisolatie"
        supporting-text="Je vraagt subsidie aan voor het isoleren van het dak van je woning. Het invullen duurt ongeveer 15 minuten."
        heading-level="1"
        size="display-2"
      ></nldd-title>

      <nldd-title
        text="Wat je nodig hebt"
        heading-level="2"
        size="display-4"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-rich-text>
        <ul>
          <li>De offerte van het bedrijf dat het dak isoleert, als pdf of foto</li>
          <li>De oppervlakte van het dak, in vierkante meters</li>
          <li>Het IBAN van de rekening waarop we het geld storten</li>
        </ul>
        <p>Je kunt de subsidie aanvragen voor een woning waar je zelf woont.</p>
      </nldd-rich-text>
      <nldd-spacer size="24"></nldd-spacer>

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

          <nldd-form-field label="Ben je eigenaar van de woning?">
            <nldd-radio-button-group
              name="eigenaar"
              required
            >
              <nldd-radio-button-field
                value="ja"
                label="Ja, ik ben eigenaar"
              ></nldd-radio-button-field>
              <nldd-radio-button-field
                value="nee"
                label="Nee, ik huur de woning"
              ></nldd-radio-button-field>
            </nldd-radio-button-group>
            <nldd-validation-list>
              <nldd-validation-item required>Een antwoord is nodig om te zien of je de subsidie kunt krijgen.</nldd-validation-item>
            </nldd-validation-list>
          </nldd-form-field>
        </nldd-form-section>

        <nldd-form-actions>
          <nldd-button-group>
            <nldd-button
              appearance="primary"
              type="submit"
              text="Verder naar het dak"
              end-icon="chevron-right"
            ></nldd-button>
          </nldd-button-group>
        </nldd-form-actions>
      </nldd-form>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

**Laat "Dit weten we van je" weg.** Vraag de gegevens op de plek waar ze in het formulier horen.

## Toegankelijkheid

Geef de lijst met wat je al weet een `accessible-label` met dezelfde tekst als de kop erboven.
