<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/article-page/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: artikelpagina

Een artikelpagina is een pagina om te lezen: de uitleg over één onderwerp, taak of besluit. Het hoeft geen nieuws of blog te zijn, ook de uitleg over een aanvraag past hier. Een [home](home-page.md), [onderwerppagina](topic-page.md) of [navigatiepagina](navigation-page.md) helpt bezoekers die inhoud te vinden.

De header en de footer staan bij de [paginaopbouw](page-structure.md).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar   back-text en back-href naar de pagina erboven
       │              └─ nldd-menu-bar        slot="utility", zoeken en taal
       ├─ nldd-sidebar-section           met een inhoudsopgave: sidebar-label en grow, breed een kolom, smal een sheet
       │    ├─ slot="header"             de nldd-title met de h1, en op smal de knop naar de sheet
       │    ├─ slot="sidebar"            de inhoudsopgave, een nldd-list type="navigation" met current-type="location"
       │    ├─ nldd-rich-text            de uitleg, met een id op elke h2
       │    └─ nldd-card                 de actie, na de uitleg
       ├─ nldd-two-thirds-one-third-section    of, kort met een vervolgactie
       │    ├─ slot="header"             de nldd-title met de h1
       │    ├─ slot="left"               de nldd-rich-text met de uitleg
       │    └─ slot="right"              de nldd-card met de actie
       ├─ nldd-simple-section            of, kort zonder vervolgactie: de h1 in het header-slot, de nldd-rich-text eronder
       ├─ nldd-simple-section            background="tinted", waar je hierna heen kunt
       │    └─ nldd-collection
       │         └─ nldd-card            href
       └─ slot="footer"                  nldd-page-footer
            ├─ slot="breadcrumbs"        waar deze pagina staat
            └─ slot="legal-bar"
```

Met een inhoudsopgave:

```html
<nldd-shell>
  <nldd-page>
    <nldd-skip-link slot="header">
      <nldd-top-navigation-bar
        website-title="Mijn Dienst"
        back-text="Aanvragen"
        back-href="#aanvragen"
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

    <nldd-sidebar-section
      sidebar-label="Op deze pagina"
      grow
    >
      <nldd-title slot="header">
        <h1>Aanvraag indienen</h1>
      </nldd-title>
      <nldd-spacer
        slot="header"
        sidebar-section-only="collapsed"
        size="16"
      ></nldd-spacer>
      <nldd-button
        slot="header"
        id="inhoud-openen"
        sidebar-section-only="collapsed"
        appearance="secondary"
        start-icon="bullet-list"
        text="Op deze pagina"
        popup-type="dialog"
      ></nldd-button>

      <nldd-container
        slot="sidebar"
        padding="16"
        padding-bottom="8"
      >
        <nldd-title
          id="inhoud-kop"
          sidebar-section-only="expanded"
          size="display-5"
        >
          <h2>Op deze pagina</h2>
        </nldd-title>
        <nldd-spacer
          sidebar-section-only="expanded"
          size="8"
        ></nldd-spacer>
        <nldd-list
          type="navigation"
          appearance="simple"
          dividers="never"
          accessible-label="Op deze pagina"
        >
          <nldd-list-item
            href="#wat-je-nodig-hebt"
            current
            current-type="location"
          >
            <nldd-text-cell>
              <p>Je hebt je DigiD, het adres en een offerte nodig</p>
            </nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item
            href="#zo-gaat-het"
            current-type="location"
          >
            <nldd-text-cell>
              <p>Indienen gaat in drie stappen</p>
            </nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item
            href="#na-het-indienen"
            current-type="location"
          >
            <nldd-text-cell>
              <p>Je aanvraag krijgt een nummer en een behandelaar</p>
            </nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
      </nldd-container>

      <nldd-rich-text>
        <p>Een aanvraag dien je online in. Je vult in wat er nodig is en ziet meteen welke gegevens nog ontbreken, dus je hoeft niet alles in één keer af te maken.</p>
        <h2 id="wat-je-nodig-hebt">Je hebt je DigiD, het adres en een offerte nodig</h2>
        <ul>
          <li>Je DigiD</li>
          <li>Het adres waar de aanvraag over gaat</li>
          <li>Een offerte of factuur van de uitvoerder</li>
        </ul>
        <h2 id="zo-gaat-het">Indienen gaat in drie stappen</h2>
        <ol>
          <li>Je kiest waarvoor je een aanvraag doet.</li>
          <li>Je vult je gegevens in en voegt de offerte toe.</li>
          <li>Je controleert alles en verstuurt de aanvraag.</li>
        </ol>
        <h2 id="na-het-indienen">Je aanvraag krijgt een nummer en een behandelaar</h2>
        <p>Op het dossier zie je bij welke stap de aanvraag ligt, en lees je wat er nodig is als een stap langer duurt dan gepland.</p>
      </nldd-rich-text>
      <nldd-spacer size="32"></nldd-spacer>
      <nldd-card background="tinted">
        <nldd-container padding="16">
          <nldd-title size="display-4">
            <h2>Aanvragen kost tien minuten</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-rich-text>
            <p>Houd je DigiD bij de hand.</p>
          </nldd-rich-text>
          <nldd-spacer size="16"></nldd-spacer>
          <nldd-button
            appearance="primary"
            text="Aanvraag starten"
            href="#aanvraag-starten"
          ></nldd-button>
        </nldd-container>
      </nldd-card>
    </nldd-sidebar-section>

    <nldd-simple-section background="tinted">
      <nldd-title
        slot="header"
        size="display-3"
      >
        <h2>Hier kun je verder</h2>
      </nldd-title>
      <nldd-collection
        layout="grid"
        item-min-width="280px"
      >
        <nldd-card
          href="#behandeling-volgen"
          accessible-label="Behandeling volgen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Behandeling volgen</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Elke stap staat op je aanvraag, met wie er aan werkt.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#bezwaar-maken"
          accessible-label="Bezwaar maken"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Bezwaar maken</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Ben je het niet eens met een besluit, dan zie je hier hoe je dat laat weten.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#isoleren"
          accessible-label="Isoleren"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Isoleren</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Alles over isoleren bij elkaar, ook wat niet over de aanvraag gaat.</p>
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
          href="#aanvragen"
        ></nldd-breadcrumbs-item>
        <nldd-breadcrumbs-item
          text="Aanvraag indienen"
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

Zonder inhoudsopgave, voor een korte pagina:

```html
<nldd-shell>
  <nldd-page>
    <nldd-skip-link slot="header">
      <nldd-top-navigation-bar
        website-title="Mijn Dienst"
        back-text="Aanvragen"
        back-href="#aanvragen"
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

    <nldd-two-thirds-one-third-section grow>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text slot="left">
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
        <h2 id="zo-trek-je-hem-in">Intrekken doe je in je dossier</h2>
        <p>Open de aanvraag in je dossier en kies onderaan voor intrekken. Je krijgt een bevestiging in je dossier, en de behandelaar stopt met de aanvraag.</p>
        <h2 id="daarna">Intrekken kun je niet terugdraaien</h2>
        <p>Een ingetrokken aanvraag kun je niet terughalen. Wil je het later toch, dan dien je een nieuwe aanvraag in.</p>
      </nldd-rich-text>
      <nldd-card
        slot="right"
        background="tinted"
      >
        <nldd-container padding="16">
          <nldd-title size="display-4">
            <h2>Aanvraag nu intrekken</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-rich-text>
            <p>Je hebt je DigiD nodig.</p>
          </nldd-rich-text>
          <nldd-spacer size="16"></nldd-spacer>
          <nldd-button
            appearance="primary"
            text="Naar je dossier"
            href="#dossier"
          ></nldd-button>
        </nldd-container>
      </nldd-card>
    </nldd-two-thirds-one-third-section>

    <nldd-simple-section background="tinted">
      <nldd-title
        slot="header"
        size="display-3"
      >
        <h2>Hier kun je verder</h2>
      </nldd-title>
      <nldd-collection
        layout="grid"
        item-min-width="280px"
      >
        <nldd-card
          href="#aanvraag-wijzigen"
          accessible-label="Aanvraag wijzigen"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Aanvraag wijzigen</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Soms is aanvullen genoeg, en hoef je niet opnieuw te beginnen.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#bezwaar-maken"
          accessible-label="Bezwaar maken"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Bezwaar maken</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Ben je het niet eens met een besluit, dan zie je hier hoe je dat laat weten.</p>
            </nldd-rich-text>
          </nldd-container>
        </nldd-card>
        <nldd-card
          href="#isoleren"
          accessible-label="Isoleren"
        >
          <nldd-container padding="16">
            <nldd-title size="display-5">
              <h3>Isoleren</h3>
            </nldd-title>
            <nldd-spacer size="4"></nldd-spacer>
            <nldd-rich-text>
              <p>Alles over isoleren bij elkaar, ook wat niet over de aanvraag gaat.</p>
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
          href="#aanvragen"
        ></nldd-breadcrumbs-item>
        <nldd-breadcrumbs-item
          text="Aanvraag intrekken"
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

**Begin direct met de uitleg.** Een bezoeker komt voor de inhoud, ook wie rechtstreeks uit een zoekmachine komt. Laat de tekst daarom onder de titel beginnen, zonder hero of ander onderdeel dat eerst de aandacht vraagt.

**Verdeel de tekst met koppen.** Gebruik duidelijke tussenkoppen en korte alinea's. Een [`nldd-rich-text`](../../nldd-design/reference.md#nldd-rich-text) regelt de leesbreedte en de ruimte ertussen.

**Geef een lange tekst een inhoudsopgave.** Bezoekers zien dan vooraf wat er staat en gaan direct naar het deel dat ze zoeken. Doe dit vanaf 3 `h2`'s, of als de tekst langer is dan zo'n 2 schermen. Een kortere tekst overzie je in één keer, en dan leidt een inhoudsopgave alleen af. Op een breed scherm staat hij naast de tekst en blijft hij in beeld. Op een smal scherm opent hij vanuit een knop onder de titel, zodat hij de tekst niet omlaag duwt.

**Neem in de inhoudsopgave alleen de `h2`'s op.** Gebruik dezelfde tekst als in de koppen. Wordt de lijst zo lang dat hij zelf scrolt, verdeel de inhoud dan over meer pagina's.

**Zet de vervolgactie bij de uitleg.** Wie gelezen heeft hoe een aanvraag werkt, moet hem daar kunnen starten. Met een inhoudsopgave staat de actie in een kaart onder de tekst, met één primaire knop. Zonder inhoudsopgave staat de kaart rechts naast de tekst, zodat de actie op een breed scherm meteen in beeld is. Is er geen vervolgactie, gebruik dan een [`nldd-simple-section`](../../nldd-design/reference.md#nldd-simple-section).

**Zet links naar andere pagina's onder de tekst.** Een bezoeker heeft ze nodig na het lezen, en is dan onderaan de pagina. In de sidebar zitten ze op een smal scherm achter de knop bovenaan. Kies een paar pagina's die bij het onderwerp passen, geen lijst van alles in hetzelfde onderdeel.

## Gedrag dat je zelf schrijft

Een inhoudsopgave vraagt code van jezelf:

- **De knop op een smal scherm:** roep bij een klik `show()` aan op de [`nldd-sidebar-section`](../../nldd-design/reference.md#nldd-sidebar-section). Zet `expanded` op de knop bij het event `open` en haal het weg bij `close`.
- **De rij van het deel dat je leest:** houd bij welke rij `current` is. In het voorbeeld is dat de laatste kop die in het bovenste derde van het venster is gekomen. Is dat er nog geen, dan is het de eerste. Zet `current` in de markup al op de eerste rij, zodat de lijst ook zonder JavaScript klopt.

## Toegankelijkheid

Naast wat bij de [paginaopbouw](page-structure.md) staat, zorg je zelf voor:

- een `id` op elke kop in de inhoudsopgave, zodat de link ergens heen gaat
- een `accessible-label` op de lijst van de inhoudsopgave
- `current-type="location"` op elke rij, anders noemt een schermlezer het deel dat je leest de "huidige pagina"
- een `accessible-label` met de titel op elke kaart die een link is, want zonder label heeft die link geen naam

## Regels

`nldd lint` controleert dit:

- `toc-row-needs-location`: Set current-type="location": this row points at part of this page, and a screen reader otherwise calls it the current page.

Hints: zo is het bedoeld. Die laten niets falen.

- `toc-heading-needs-id`: Give every h2 an `id`, so the table of contents can jump to it.
