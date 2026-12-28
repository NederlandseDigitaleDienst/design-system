<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/navigation-page/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: navigatiepagina

Een navigatiepagina helpt bezoekers kiezen tussen de pagina's eronder. Er mag uitleg op staan, maar de keuzes zijn het belangrijkst. Gaat de pagina vooral over het onderwerp zelf, kies dan een [onderwerppagina](topic-page.md).

De header en de footer staan bij de [paginaopbouw](page-structure.md).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   zoeken en taal, terug naar de home
       ├─ nldd-one-third-two-thirds-section    met een lijst
       │    ├─ slot="left"               de nldd-title met de h1 en een korte intro
       │    └─ slot="right"              een nldd-list type="navigation"
       ├─ nldd-simple-section            of, met kaarten
       │    ├─ slot="header"             de nldd-title met de h1 en een korte intro
       │    └─ nldd-collection           layout="grid", met een nldd-card per pagina
       └─ slot="footer"                  nldd-page-footer
            ├─ slot="breadcrumbs"        waar deze pagina staat
            └─ slot="legal-bar"
```

Met een lijst:

```html
<nldd-shell>
  <nldd-page>
    <nldd-skip-link slot="header">
      <nldd-top-navigation-bar
        website-title="Mijn Dienst"
        back-text="Home"
        back-href="#home"
      >
        <nldd-menu-bar slot="utility">
          <nldd-menu-bar-item
            text="Zoeken"
            icon="magnifier"
            href="#zoeken"
            content-priority="text"
          ></nldd-menu-bar-item>
          <nldd-menu-bar-item
            text="NL"
            accessible-label="Taal: Nederlands (NL)"
            icon="globe"
            expandable
            content-priority="text"
          >
            <nldd-menu>
              <nldd-menu-item
                text="Nederlands"
                type="radio"
                selected
              ></nldd-menu-item>
              <nldd-menu-item
                text="English"
                type="radio"
                lang="en"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Frysk"
                type="radio"
                lang="fy"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Papiamento"
                type="radio"
                lang="pap-AW"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Papiamentu"
                type="radio"
                lang="pap-CW"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-menu-bar-item>
        </nldd-menu-bar>
      </nldd-top-navigation-bar>
    </nldd-skip-link>

    <nldd-one-third-two-thirds-section>
      <nldd-title slot="left">
        <h1>Aanvragen</h1>
      </nldd-title>
      <nldd-spacer
        slot="left"
        size="16"
      ></nldd-spacer>
      <nldd-rich-text slot="left">
        <p>Alles over het indienen en volgen van een aanvraag, van wat je nodig hebt tot wat je doet als je het niet eens bent met het besluit.</p>
      </nldd-rich-text>
      <nldd-list
        slot="right"
        type="navigation"
        accessible-label="Aanvragen"
      >
        <nldd-list-item href="#aanvraag-indienen">
          <nldd-text-cell
            text="Aanvraag indienen"
            supporting-text="Wat je nodig hebt en hoe het indienen gaat."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#behandeling-volgen">
          <nldd-text-cell
            text="Behandeling volgen"
            supporting-text="Bij welke stap je aanvraag ligt, en wie er aan werkt."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#aanvraag-wijzigen">
          <nldd-text-cell
            text="Aanvraag wijzigen"
            supporting-text="Gegevens aanvullen of een offerte vervangen, zolang de aanvraag loopt."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#aanvraag-intrekken">
          <nldd-text-cell
            text="Aanvraag intrekken"
            supporting-text="Stoppen met een aanvraag die nog in behandeling is."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#besluit-begrijpen">
          <nldd-text-cell
            text="Besluit begrijpen"
            supporting-text="Wat er in het besluit staat en wat het voor je betekent."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#bezwaar-maken">
          <nldd-text-cell
            text="Bezwaar maken"
            supporting-text="Wat je doet als je het niet eens bent met een besluit."
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-one-third-two-thirds-section>

    <nldd-page-footer slot="footer">
      <nldd-breadcrumbs slot="breadcrumbs">
        <nldd-breadcrumbs-item
          text="Home"
          href="#home"
        ></nldd-breadcrumbs-item>
        <nldd-breadcrumbs-item
          text="Aanvragen"
          current
        ></nldd-breadcrumbs-item>
      </nldd-breadcrumbs>
      <nldd-page-footer-legal-bar slot="legal-bar">
        <nldd-page-footer-legal-bar-item
          slot="start"
          text="Nederlandse Digitale Dienst"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#contact"
          text="Contact"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#toegankelijkheid"
          text="Toegankelijkheid"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#privacy"
          text="Privacy"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#over-deze-website"
          text="Over deze website"
        ></nldd-page-footer-legal-bar-item>
      </nldd-page-footer-legal-bar>
    </nldd-page-footer>
  </nldd-page>
</nldd-shell>
```

Met kaarten:

```html
<nldd-shell>
  <nldd-page>
    <nldd-skip-link slot="header">
      <nldd-top-navigation-bar
        website-title="Mijn Dienst"
        back-text="Home"
        back-href="#home"
      >
        <nldd-menu-bar slot="utility">
          <nldd-menu-bar-item
            text="Zoeken"
            icon="magnifier"
            href="#zoeken"
            content-priority="text"
          ></nldd-menu-bar-item>
          <nldd-menu-bar-item
            text="NL"
            accessible-label="Taal: Nederlands (NL)"
            icon="globe"
            expandable
            content-priority="text"
          >
            <nldd-menu>
              <nldd-menu-item
                text="Nederlands"
                type="radio"
                selected
              ></nldd-menu-item>
              <nldd-menu-item
                text="English"
                type="radio"
                lang="en"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Frysk"
                type="radio"
                lang="fy"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Papiamento"
                type="radio"
                lang="pap-AW"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Papiamentu"
                type="radio"
                lang="pap-CW"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-menu-bar-item>
        </nldd-menu-bar>
      </nldd-top-navigation-bar>
    </nldd-skip-link>

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvragen</h1>
      </nldd-title>
      <nldd-spacer
        slot="header"
        size="16"
      ></nldd-spacer>
      <nldd-rich-text slot="header">
        <p>Alles over het indienen en volgen van een aanvraag, van wat je nodig hebt tot wat je doet als je het niet eens bent met het besluit.</p>
      </nldd-rich-text>
      <nldd-collection
        layout="grid"
        item-min-width="280px"
      >
        <nldd-card
          href="#aanvraag-indienen"
          accessible-label="Aanvraag indienen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Aanvraag indienen</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Wat je nodig hebt en hoe het indienen gaat.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#behandeling-volgen"
          accessible-label="Behandeling volgen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Behandeling volgen</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Bij welke stap je aanvraag ligt, en wie er aan werkt.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#aanvraag-wijzigen"
          accessible-label="Aanvraag wijzigen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Aanvraag wijzigen</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Gegevens aanvullen of een offerte vervangen, zolang de aanvraag loopt.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#aanvraag-intrekken"
          accessible-label="Aanvraag intrekken"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Aanvraag intrekken</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Stoppen met een aanvraag die nog in behandeling is.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#besluit-begrijpen"
          accessible-label="Besluit begrijpen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Besluit begrijpen</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Wat er in het besluit staat en wat het voor je betekent.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#bezwaar-maken"
          accessible-label="Bezwaar maken"
        >
          <nldd-container padding="16">
            <nldd-title size="display-4">
              <h2>Bezwaar maken</h2>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Wat je doet als je het niet eens bent met een besluit.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
      </nldd-collection>
    </nldd-simple-section>

    <nldd-page-footer slot="footer">
      <nldd-breadcrumbs slot="breadcrumbs">
        <nldd-breadcrumbs-item
          text="Home"
          href="#home"
        ></nldd-breadcrumbs-item>
        <nldd-breadcrumbs-item
          text="Aanvragen"
          current
        ></nldd-breadcrumbs-item>
      </nldd-breadcrumbs>
      <nldd-page-footer-legal-bar slot="legal-bar">
        <nldd-page-footer-legal-bar-item
          slot="start"
          text="Nederlandse Digitale Dienst"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#contact"
          text="Contact"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#toegankelijkheid"
          text="Toegankelijkheid"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#privacy"
          text="Privacy"
        ></nldd-page-footer-legal-bar-item>
        <nldd-page-footer-legal-bar-item
          slot="end"
          href="#over-deze-website"
          text="Over deze website"
        ></nldd-page-footer-legal-bar-item>
      </nldd-page-footer-legal-bar>
    </nldd-page-footer>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Kies een lijst of kaarten, niet allebei.** Een lijst is rustig en snel te scannen, ook met veel pagina's. Gebruik hem als de titels genoeg zeggen. Kaarten geven een keuze meer nadruk en ruimte voor een toelichting of afbeelding. Ze passen bij een klein aantal pagina's die duidelijk van elkaar verschillen.

**Laat de keuzes meteen zien.** Een lijst staat op een breed scherm naast de titel en de introductie, kaarten staan eronder. Op een smal scherm staat de introductie altijd boven de keuzes, dus houd die kort. Meer uitleg komt onder de lijst of de kaarten.

**Maak van elke keuze één link.** De hele rij of kaart is klikbaar. Een extra link "Lees meer" gaat naar dezelfde plek en kost met een toetsenbord een extra stap.

**Noem in de titel de bestemming.** Schrijf bijvoorbeeld "Aanvraag wijzigen". Een korte toelichting helpt om keuzes die op elkaar lijken te onderscheiden. De uitgebreide uitleg hoort op de pagina zelf.

## Toegankelijkheid

Naast wat bij de [paginaopbouw](page-structure.md) staat, zorg je zelf voor:

- een `accessible-label` op de lijst
- een titel die je ook zonder de toelichting begrijpt. Bij een kaart is die titel ook het `accessible-label`, en een schermlezer leest dan alleen die voor
- het juiste kopniveau in kaarten: zonder sectiekop erboven volgen ze direct op de paginatitel. Rijen in een lijst zijn geen koppen

## Regels

`nldd lint` controleert dit:

- `card-clickable-needs-name`: A card that is a link or button needs `accessible-label`: the control has no text of its own.

Hints: zo is het bedoeld. Die laten niets falen.

- `card-clickable-no-control`: Drop this control: the whole card already is one link and one tab stop.
- `card-no-loose-link`: Set `href` and `accessible-label` on the card and drop this link: then each choice is one link and one tab stop.
- `card-title-needs-level`: Set `heading-level`: the title of a card that is a choice is a heading, directly below the page title or the section heading.
- `row-navigation-no-heading`: Use the `text` of an nldd-text-cell: a row is not a heading.
