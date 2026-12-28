<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/read-in-a-sheet/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: lezen in een sheet

Een rij in een lijst opent een sheet met uitleg. De pagina blijft staan, en na het sluiten ben je terug op dezelfde plek. Moet er iets ingevuld worden, gebruik dan [bewerken in een sheet](edit-in-a-sheet.md).

## Sheet of accordion

| De inhoud | Vorm |
|---|---|
| Is een kort antwoord | Een [`nldd-accordion`](../../nldd-design/reference.md#nldd-accordion) |
| Is langer dan een scherm, of heeft eigen koppen | Een sheet |

Een accordion duwt alles eronder naar beneden. Bij een paar regels is dat geen probleem. Bij een lange tekst ben je na het dichtklappen je plek kwijt. Een sheet ligt over de pagina, dus daar verschuift niets. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md).

## Compositie

```
nldd-shell
  └─ nldd-page                 de pagina met de lijst
       └─ nldd-simple-section
            └─ nldd-list       appearance="box-base", accessible-label
                 └─ nldd-list-item  button, per onderwerp
                      ├─ nldd-text-cell     het onderwerp
                      └─ nldd-icon-cell     chevron-right: hier gaat iets open

nldd-sheet                     open, placement, width; in de document-root
  └─ nldd-page               sticky-header, zodat de balk in beeld blijft
       ├─ nldd-top-title-bar   slot="header", met text, dismiss-text en collapse-anchor
       └─ nldd-simple-section
            ├─ nldd-title      slot="header", het id waar de balk naar wijst
            └─ nldd-rich-text  de inhoud, met eigen koppen
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        size="display-2"
        text="Aanvraag A-1042"
        heading-level="1"
      ></nldd-title>
      <nldd-list
        appearance="box-base"
        accessible-label="Over de aanvraag"
      >
        <nldd-list-item button>
          <nldd-text-cell text="Stukken bij de aanvraag"></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item button>
          <nldd-text-cell text="Beoordeling door team Uitvoering"></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>

<nldd-sheet
  placement="right"
  width="480px"
>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Stukken bij de aanvraag"
      dismiss-text="Sluit"
      collapse-anchor="onderwerp-titel"
    ></nldd-top-title-bar>

    <nldd-simple-section>
      <nldd-title
        id="onderwerp-titel"
        slot="header"
        size="display-2"
        text="Stukken bij de aanvraag"
        heading-level="1"
      ></nldd-title>
      <nldd-rich-text>
        <p>Bij een aanvraag voor dakisolatie horen de offerte van het isolatiebedrijf en een foto van het dak voor de isolatie.</p>
        <h2>De offerte</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
        <ul>
          <li>De offerte noemt de isolatiewaarde.</li>
          <li>De offerte noemt de oppervlakte van het dak.</li>
        </ul>
        <h2>De foto</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-sheet>
```

## Waarom zo

**Gebruik in de rij en in de sheet dezelfde titel.** Je ziet dan meteen dat je bent waar je op klikte. De chevron naar rechts in de rij zegt dat er iets nieuws opent.

**Noem de knop "Sluit".** "Annuleer" klopt niet, want je hebt alleen gelezen. Een andere knop is niet nodig.

Waar je de sheet plaatst en hoe de titel in beeld blijft, staat bij [bewerken in een sheet](edit-in-a-sheet.md).

## Toegankelijkheid

Zorg zelf voor een `accessible-label` op de lijst, en een `text` en `dismiss-text` op de titelbalk.

## Regels

Hints: zo is het bedoeld. Die laten niets falen.

- `accordion-item-no-heading`: Content with headings of its own is too long to fold in place. Open it in an nldd-sheet from a row.
