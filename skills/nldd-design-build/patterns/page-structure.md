<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/page-structure/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: paginaopbouw

Elke pagina van een website heeft dezelfde basis: een header, de inhoud in secties en een footer. De [home](home-page.md), de [onderwerppagina](topic-page.md), de [navigatiepagina](navigation-page.md) en de [artikelpagina](article-page.md) vullen die basis elk op hun eigen manier in. Wisselen bezoekers tijdens een taak vaak tussen views, kies dan een [applicatie](application.md).

## Compositie

```
nldd-shell                            de buitenste schil
  └─ nldd-page
       ├─ slot="header"                  de header
       │    ├─ nldd-status-bar           alleen als er iets te melden is, boven de balk
       │    └─ nldd-skip-link            om de balk heen
       │         └─ nldd-top-navigation-bar    website-title, en back-text en back-href
       │              └─ slot="utility"  nldd-menu-bar met zoeken en taal
       ├─ nldd-simple-section            één sectie per inhoudsblok, met de h1 in de eerste
       ├─ nldd-simple-section            background="tinted", een vlak
       └─ slot="footer"                  de footer: nldd-page-footer
            ├─ slot="breadcrumbs"        nldd-breadcrumbs, waar deze pagina staat
            ├─ nldd-container            de hoofdinhoud, vrij in te vullen
            └─ slot="legal-bar"          nldd-page-footer-legal-bar
```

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

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
    </nldd-simple-section>

    <nldd-simple-section
      background="tinted"
      grow
    >
      <nldd-title
        slot="header"
        size="display-3"
      >
        <h2>Intrekken kun je niet terugdraaien</h2>
      </nldd-title>
      <nldd-rich-text>
        <p>Wil je het later toch, dan dien je een nieuwe aanvraag in.</p>
      </nldd-rich-text>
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

**Geef elk onderwerp een eigen sectie.** Een sectie regelt zelf de breedte, de witruimte en de afstand tussen titel en inhoud. Zo staat elke pagina van de site in hetzelfde ritme.

**Kies de sectie met de indeling die je nodig hebt.** Bouw zelf geen kolommen in een sectie:

- [`nldd-simple-section`](../../nldd-design/reference.md#nldd-simple-section): één kolom
- [`nldd-two-thirds-one-third-section`](../../nldd-design/reference.md#nldd-two-thirds-one-third-section) en [`nldd-one-half-one-half-section`](../../nldd-design/reference.md#nldd-one-half-one-half-section): twee kolommen
- [`nldd-sidebar-section`](../../nldd-design/reference.md#nldd-sidebar-section): een vast paneel naast de inhoud
- [`nldd-full-bleed-section`](../../nldd-design/reference.md#nldd-full-bleed-section): een vlak tot de rand

**Maak een vlak met `background`.** De componenten in de sectie passen hun kleuren daarop aan. Met eigen CSS gebeurt dat niet.

**Gebruik één `h1` en sla geen kopniveau over.** Wie met een schermlezer leest, gebruikt de koppen als inhoudsopgave. Moet een kop kleiner, geef de [`nldd-title`](../../nldd-design/reference.md#nldd-title) dan een `size` en geen lager niveau.

**Zet de kop in het slot van de titel.** Hij staat dan in de HTML die de server verstuurt. Zoekmachines, linkpreviews en de leesmodus lezen hem dan ook zonder JavaScript.

## De header

De header zegt op welke website je bent en geeft toegang tot zoeken en taal. Onder de home staat er ook een terugknop in.

Op een onderliggende pagina:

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

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

Op de home, zonder terugknop:

```html
<nldd-shell>
  <nldd-page>
    <nldd-skip-link slot="header">
      <nldd-top-navigation-bar website-title="Mijn Dienst">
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
        <h1>Regel je aanvraag online</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Dien een aanvraag in, volg de behandeling en vind je documenten terug.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

**Zet er alleen in wat op elke pagina nodig is.** De pagina's vormen samen de navigatie, dus de header heeft geen rij met menu-items. Laat hem met de pagina wegscrollen, zodat hij geen ruimte van de inhoud inneemt. Zie de ontwerprichtlijnen over [navigatie](../../nldd-design/design-guidelines.md#navigatie-en-structuur) en over [de sticky header](../../nldd-design/design-guidelines.md#visueel-en-layout).

**Houd zoeken en taal op elke breedte in beeld.** Ze staan rechts, in het `utility`-slot. Laat op een smal scherm de teksten "Zoeken" en "NL" staan en de iconen wegvallen, met `content-priority="text"`. De tekst is duidelijker dan het icoon.

**Noem in de terugknop waar hij heen gaat.** Hij gaat naar de pagina erboven, niet naar waar iemand vandaan kwam. Schrijf dus "Aanvragen" en niet alleen "Terug".

**Zet een skip link om de header.** Met een toetsenbord ga je dan direct naar de inhoud.

### Inloggen en account

Heeft de site een persoonlijk deel, dan staat er helemaal rechts een derde item. Voor wie niet is ingelogd, is dat een link naar het inlogscherm:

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
          <nldd-menu-bar-item
            text="Inloggen"
            icon="account"
            href="#inloggen"
            content-priority="text"
          ></nldd-menu-bar-item>
        </nldd-menu-bar>
      </nldd-top-navigation-bar>
    </nldd-skip-link>

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

Na het inloggen wordt het een menu:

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
          <nldd-menu-bar-item
            text="Mijn account"
            expandable
            content-priority="icon"
          >
            <nldd-avatar
              slot="icon"
              color="content"
              name="Anouk de Vries"
              decorative
              icon-aligned
            ></nldd-avatar>
            <nldd-menu>
              <nldd-container
                slot="header"
                padding="16"
              >
                <nldd-identity
                  text="Anouk de Vries"
                  supporting-text="anouk.devries@example.com"
                >
                  <nldd-avatar
                    slot="avatars"
                    name="Anouk de Vries"
                    decorative
                  ></nldd-avatar>
                </nldd-identity>
              </nldd-container>
              <nldd-menu-item
                text="Dossier"
                icon="folder"
                href="#dossier"
              ></nldd-menu-item>
              <nldd-menu-item
                text="Profiel"
                icon="profile"
                href="#profiel"
              ></nldd-menu-item>
              <nldd-menu-divider></nldd-menu-divider>
              <nldd-menu-item
                text="Log uit"
                icon="logout"
              ></nldd-menu-item>
            </nldd-menu>
          </nldd-menu-bar-item>
        </nldd-menu-bar>
      </nldd-top-navigation-bar>
    </nldd-skip-link>

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

**Laat zien als wie je bent ingelogd.** In de balk staan een [`nldd-avatar`](../../nldd-design/reference.md#nldd-avatar) met initialen en de vaste tekst "Mijn account". De volledige naam en het e-mailadres staan in het menu. Zo vult een lange naam de balk niet, en ziet iemand met meer accounts welk account het is.

**Zet het persoonlijke deel bovenaan in het menu.** Daar logt iemand voor in. "Log uit" staat onderaan, los van de links, want het is een actie die meteen gebeurt.

### Een statusmelding

Moet elke bezoeker iets weten, zoals een storing of gepland onderhoud, zet dan een [`nldd-status-bar`](../../nldd-design/reference.md#nldd-status-bar) boven de header:

```html
<nldd-shell>
  <nldd-page>
    <nldd-status-bar
      slot="header"
      variant="warning"
      text="Gepland onderhoud: inloggen is tijdelijk niet mogelijk"
    ></nldd-status-bar>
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

    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

Hij staat erboven omdat hij over de hele dienst gaat, niet over deze pagina.

## De footer

De footer bevat het kruimelpad, een hoofdinhoud en de juridische links. De opbouw is op elke pagina hetzelfde.

Op een onderliggende pagina:

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Aanvraag intrekken</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Zolang een aanvraag nog in behandeling is, kun je hem intrekken. Je hoeft daar geen reden voor te geven.</p>
      </nldd-rich-text>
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
      <nldd-container
        layout="grid"
        sm-column-count="2"
        md-column-count="2"
        lg-column-count="3"
        gap="24"
      >
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Aanvragen</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Aanvragen"
          >
            <nldd-link
              href="#aanvraag-indienen"
              text="Aanvraag indienen"
            ></nldd-link>
            <nldd-link
              href="#behandeling-volgen"
              text="Behandeling volgen"
            ></nldd-link>
            <nldd-link
              href="#bezwaar-maken"
              text="Bezwaar maken"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Onderwerpen</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Onderwerpen"
          >
            <nldd-link
              href="#isoleren"
              text="Isoleren"
            ></nldd-link>
            <nldd-link
              href="#warmtepomp"
              text="Warmtepomp"
            ></nldd-link>
            <nldd-link
              href="#energie-besparen"
              text="Energie besparen"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Mijn Dienst</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Mijn Dienst"
          >
            <nldd-link
              href="#dossier"
              text="Zo werkt je dossier"
            ></nldd-link>
            <nldd-link
              href="#contact"
              text="Contact opnemen"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
      </nldd-container>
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

Op de home, zonder kruimelpad:

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title slot="header">
        <h1>Regel je aanvraag online</h1>
      </nldd-title>
      <nldd-rich-text>
        <p>Dien een aanvraag in, volg de behandeling en vind je documenten terug.</p>
      </nldd-rich-text>
    </nldd-simple-section>

    <nldd-page-footer slot="footer">
      <nldd-container
        layout="grid"
        sm-column-count="2"
        md-column-count="2"
        lg-column-count="3"
        gap="24"
      >
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Aanvragen</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Aanvragen"
          >
            <nldd-link
              href="#aanvraag-indienen"
              text="Aanvraag indienen"
            ></nldd-link>
            <nldd-link
              href="#behandeling-volgen"
              text="Behandeling volgen"
            ></nldd-link>
            <nldd-link
              href="#bezwaar-maken"
              text="Bezwaar maken"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Onderwerpen</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Onderwerpen"
          >
            <nldd-link
              href="#isoleren"
              text="Isoleren"
            ></nldd-link>
            <nldd-link
              href="#warmtepomp"
              text="Warmtepomp"
            ></nldd-link>
            <nldd-link
              href="#energie-besparen"
              text="Energie besparen"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
        <nldd-container>
          <nldd-title size="display-5">
            <h2>Mijn Dienst</h2>
          </nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-link-group
            orientation="vertical"
            accessible-label="Mijn Dienst"
          >
            <nldd-link
              href="#dossier"
              text="Zo werkt je dossier"
            ></nldd-link>
            <nldd-link
              href="#contact"
              text="Contact opnemen"
            ></nldd-link>
          </nldd-link-group>
        </nldd-container>
      </nldd-container>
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

**Zet het kruimelpad in de footer.** Het helpt je oriënteren, maar is niet de hoofdnavigatie. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#navigatie-en-structuur).

**Vul de hoofdinhoud per website in.** De voorbeelden van de andere paginapatronen laten dit deel weg om kort te blijven.

**Geef Contact, Toegankelijkheid en Privacy een directe link.** De Europese privacytoezichthouders vragen om een link naar de privacyverklaring op elke pagina, onder een gangbare term als "Privacy" ([WP260, paragraaf 11](https://ec.europa.eu/newsroom/article29/items/622227)). Andere informatie, zoals copyright en archivering, kan bij elkaar op een [navigatiepagina](navigation-page.md) "Over deze website". Noem die niet "Over", want dat kan ook over de organisatie gaan.

## Toegankelijkheid

Zorg zelf voor:

- de kop van het juiste niveau in elke titel, ook in de hoofdinhoud van de footer
- een `accessible-label` op het taalitem dat de taal voluit noemt en de afkorting erin houdt, zoals "Taal: Nederlands (NL)". Een schermlezer spelt "NL", en wie met spraak bedient, zegt wat er in beeld staat
- een `lang` op taalnamen in een andere taal, zodat een schermlezer "English" in het Engels uitspreekt

## Regels

`nldd lint` controleert dit:

- `language-item-needs-name`: Set an `accessible-label` such as "Taal: Nederlands (NL)": a screen reader otherwise spells out the letters.
- `language-name-needs-lang`: Set `lang`, so a screen reader pronounces the name in that language.
- `page-footer-goes-in-page`: Put nldd-page-footer in the `footer` slot of nldd-page, which makes it the contentinfo landmark and sets its width and spacing.
- `page-footer-needs-slot`: Set slot="footer": the page gives the footer its place and it sets its own width and spacing.
- `page-no-second-h1`: Keep one h1 on a page and make this title an h2.
- `section-goes-in-page`: Put this section in an nldd-page: a section lays out by the width of the page, and the page makes its content the main landmark, scrolls it and tells sticky content where the bars are.
- `section-no-section`: Put this section next to the other one in nldd-page, not inside it: a section lays out by the width of the page.
- `website-no-sticky-header`: A website lets its header scroll away: a fixed one takes room from the content.

Hints: zo is het bedoeld. Die laten niets falen.

- `avatar-in-menu-bar-needs-decorative`: Set `decorative`: the name and the text of the item are already there.
- `avatar-in-menu-bar-needs-icon-aligned`: Set `icon-aligned` and `color="content"`, so the avatar lines up with the icons next to it and takes their color.
- `back-link-no-vague-text`: Name the page it goes to, such as "Aanvragen": it goes up a level, not back to where someone came from.
- `breadcrumbs-goes-in-footer`: Put nldd-breadcrumbs in the `breadcrumbs` slot of nldd-page-footer, and leave the top of the page to the content.
- `login-link-needs-full-verb`: A link to the login screen does not log in itself, so use the full verb: "Inloggen".
- `logout-no-link`: Make it a button: logging out happens at once.
- `page-content-goes-in-section`: Put this in a section, such as nldd-simple-section, which sets the width and the white space, or in an nldd-container to set the space yourself.
- `page-footer-needs-privacy-link`: Add a direct link "Privacy": European privacy regulators ask for one on every page.
- `page-footer-no-vague-about`: Call it "Over deze website": "Over" could just as well be about the organization.
- `page-needs-shell`: Put nldd-shell around it: the shell sets the background and decides who scrolls.
- `section-no-own-background`: Use `background` on the section: it cascades the surface to what is inside it.
- `section-no-own-columns`: Swap the section instead of building columns in it, such as nldd-two-thirds-one-third-section.
- `skip-link-goes-around-header`: Wrap the bar in an nldd-skip-link in `slot="header"`, so a keyboard user can go straight to the content.
- `title-needs-level`: Set `heading-level`: without it the title renders as a paragraph and is missing from the heading structure.
- `top-navigation-bar-max-three-items`: Keep the bar to search, language and account: the pages together are the navigation.
- `top-navigation-bar-utility-needs-priority`: Set content-priority="text", so "Zoeken" and "NL" stay readable on a narrow screen.
