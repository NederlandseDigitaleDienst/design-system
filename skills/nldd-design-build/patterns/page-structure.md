<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/page-structure/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: paginaopbouw

De paginaopbouw beschrijft de vaste basis van een websitepagina: de shell, de header, de inhoudssecties en de footer. De [home](home-page.md), de [onderwerppagina](topic-page.md), de [navigatiepagina](navigation-page.md) en de [contentpagina](content-page.md) gebruiken die basis elk op hun eigen manier. Wisselen bezoekers tijdens een taak vaak tussen views, dan kan een [applicatie](application.md) meerdere van die pagina’s vervangen door één omgeving met verschillende views.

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

**De shell staat altijd om alles heen.** De [`nldd-shell`](../../nldd-design/reference.md#nldd-shell) zet de achtergrond en bepaalt wie er scrollt: het document, of elk paneel apart. Het documentfont komt uit de stylesheet van het pakket, zodra er een shell op de pagina staat. Bij een website staat daarin één [`nldd-page`](../../nldd-design/reference.md#nldd-page), met de header en de footer in hun eigen slot en de secties ertussen. Bij een [applicatie](application.md) staan er split views in, met een pagina per paneel.

**Eén sectie per inhoudsblok, en kies de sectie met de indeling die je nodig hebt.** Een [`nldd-simple-section`](../../nldd-design/reference.md#nldd-simple-section) regelt zelf de breedte en de witruimte, en geeft de titel in zijn `header`-slot de juiste afstand tot de inhoud. Moet een blok anders liggen, dan verwissel je de sectie in plaats van er zelf kolommen in te bouwen: [`nldd-two-thirds-one-third-section`](../../nldd-design/reference.md#nldd-two-thirds-one-third-section) en [`nldd-one-half-one-half-section`](../../nldd-design/reference.md#nldd-one-half-one-half-section) verdelen de breedte, [`nldd-sidebar-section`](../../nldd-design/reference.md#nldd-sidebar-section) zet een vast paneel naast de inhoud, en [`nldd-full-bleed-section`](../../nldd-design/reference.md#nldd-full-bleed-section) laat een vlak tot de rand lopen. Ze delen dezelfde marges en dezelfde `background`, dus afwisselen geeft ritme zonder dat de pagina uit het lood raakt.

**Een container mag ook, als je de ruimte zelf wilt bepalen.** Een [`nldd-container`](../../nldd-design/reference.md#nldd-container) rechtstreeks in de pagina heeft geen leesbreedte, geen marges die meegroeien en geen vlak: je geeft hem zelf zijn padding. Dat past bij een paneel van een applicatie, een sheet of een popover, waar de inhoud moet uitlijnen met de balk erboven. Zie [chat](chat.md). Voor de inhoud van een website is een sectie bijna altijd wat je zoekt.

**Een vlak maak je met `background`, niet met eigen CSS.** Elke sectie kent het, en het cascadeert het oppervlak naar alles wat erin staat: een `nldd-card` in een getinte sectie kiest zelf een andere vulling.

**Eén `h1` per pagina, en geen niveau overslaan.** De kop in het slot van een [`nldd-title`](../../nldd-design/reference.md#nldd-title) is wat die is, en daarmee ook hoe groot die standaard is. Moet een kop kleiner, geef de titel dan een `size` en geen lager niveau. Dat maakt een herbruikbaar blok eenvoudig: geef het een kopniveau als parameter, zodat het onder een sectiekop een `h3` kan zijn en direct onder de paginatitel een `h2`, en zet een vaste `size` als het blok overal even groot moet zijn. De koppen in een rich text tellen gewoon mee.

**De kop staat in de HTML.** Een kop in het slot staat in wat de server verstuurt. Een titel met `text` en `heading-level` tekent het component pas in de browser, en dan ziet wie geen script draait hem niet: een zoekmachine die de pagina niet rendert, een linkpreview, de leesmodus. Zet de kop op een pagina van een website daarom in het slot. In een applicatie achter een login draait het script altijd, en is `text` met `heading-level` genoeg.

## De header

De header identificeert de website en biedt toegang tot zoeken en taal. Op pagina’s onder de home geeft de terugknop bezoekers een weg naar het bovenliggende niveau.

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

**Alleen wat op elke pagina nodig is.** Houd de header beperkt tot functies die bezoekers op elke pagina nodig hebben. De pagina’s vormen samen de navigatie, dus er staat geen rij met menu-items in de [`nldd-top-navigation-bar`](../../nldd-design/reference.md#nldd-top-navigation-bar). Laat de header op een website met de pagina wegscrollen: een [`nldd-page`](../../nldd-design/reference.md#nldd-page) kan hem vastzetten met `sticky-header`, maar een vaste header neemt ruimte in van de inhoud. Zie de ontwerprichtlijnen over [navigatie](../../nldd-design/design-guidelines.md#navigatie-en-structuur) en over [de sticky header](../../nldd-design/design-guidelines.md#visueel-en-layout).

**Zoeken en taal.** Ze staan rechts en blijven op elke breedte zichtbaar. Zet ze in het `utility`-slot, als een [`nldd-menu-bar`](../../nldd-design/reference.md#nldd-menu-bar). Taal is een uitklapbaar item met de afkorting van de huidige taal als tekst ("NL"), en een `nldd-menu` met een radio-item per taal, daar met de volledige naam. Met `content-priority="text"` blijven op smalle schermen de teksten "Zoeken" en "NL" staan en vallen de iconen weg, zodat de functies herkenbaar blijven.

**Inloggen.** Heeft de site een persoonlijk deel, zoals een dossier, dan komt er een derde item bij, helemaal rechts. Voor wie niet is ingelogd is dat een link "Inloggen": het hele werkwoord, want het item leidt naar het inlogscherm en logt zelf niet in. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#copywriting).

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

**Account.** Is iemand ingelogd, dan wordt het item een menu, en laat het zien dat je bent ingelogd en als wie. In de balk staat een korte, vaste tekst ("Mijn account"), met in het `icon`-slot van het item een [`nldd-avatar`](../../nldd-design/reference.md#nldd-avatar) met de initialen. Zet daar `icon-aligned` en `color="content"` op, dan lijnt hij uit met de iconen ernaast en heeft hij hun kleur. Met `content-priority="icon"` blijft op een smal scherm alleen de avatar over, en is de tekst de toegankelijke naam.

De naam staat voluit in het menu, in een [`nldd-identity`](../../nldd-design/reference.md#nldd-identity) in het `header`-slot, zodat een lange naam de balk niet vult. Het e-mailadres eronder zegt met welk account, voor wie er meer dan één heeft. Dezelfde avatar staat daar naast de naam; hij toont de initialen uit `name`, dus er is geen foto voor nodig. Zet op beide avatars `decorative`: de naam en de tekst van het item staan er al.

In het menu staat bovenaan de link naar het persoonlijke deel, want daar logt iemand voor in, en daaronder het profiel. "Log uit" staat onder een scheidingslijn, los van de links. Uitloggen gebeurt meteen, dus dat staat in de gebiedende wijs, en het is een knop en geen link.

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

**Terug naar het bovenliggende niveau.** De terugknop gaat naar de pagina erboven en niet naar waar iemand vandaan kwam, en dat moet je kunnen zien. Noem daarom de bestemming, bijvoorbeeld "Aanvragen", in plaats van alleen "Terug". Zet daarvoor `back-text` en `back-href` op de balk.

**De skip link.** Iemand met een toetsenbord moet de header kunnen overslaan en direct naar de inhoud kunnen gaan. Plaats daarvoor een [`nldd-skip-link`](../../nldd-design/reference.md#nldd-skip-link) om de header heen, in het `header`-slot.

**Statusmeldingen.** Is er iets dat elke bezoeker moet weten, zoals een storing of gepland onderhoud, dan staat dat boven de balk en nooit eronder: het gaat over de hele dienst en niet over deze pagina. Zet een [`nldd-status-bar`](../../nldd-design/reference.md#nldd-status-bar) in het `header`-slot, als eerste, boven de skip link en de balk. In een [applicatie](application.md) staat hij als eerste in de `nldd-bar-split-view`.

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

## De footer

De footer sluit de pagina af. Hij bevat het kruimelpad, een hoofdinhoud en de juridische links. De structuur van de footer blijft op alle pagina’s hetzelfde. Het kruimelpad verschilt per pagina, en de hoofdinhoud kan per website verschillen. De home heeft geen kruimelpad.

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

**Het kruimelpad.** Het staat in zijn eigen rij, boven de overige footerinhoud: een [`nldd-breadcrumbs`](../../nldd-design/reference.md#nldd-breadcrumbs) in het `breadcrumbs`-slot van de [`nldd-page-footer`](../../nldd-design/reference.md#nldd-page-footer). Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#navigatie-en-structuur).

**De hoofdinhoud.** Wat er tussen het kruimelpad en de juridische links staat, is vrij in te vullen per website. De paginapatronen laten dat deel weg om hun voorbeeld kort te houden.

**De juridische links.** Zet Contact, Toegankelijkheid en Privacy als directe links in de juridische rij. Andere informatie over de website, zoals copyright en archivering, kan bij elkaar op een pagina "Over deze website" staan, die zelf een [navigatiepagina](navigation-page.md) is. De privacyverklaring hoort daar ook bij, maar niet alleen daar: de Europese privacytoezichthouders vragen om een directe link op elke pagina, onder een gangbare term als "Privacy" ([WP260, paragraaf 11](https://ec.europa.eu/newsroom/article29/items/622227)). Noem die pagina "Over deze website" en niet "Over", want "Over" kan net zo goed over de organisatie gaan.

**Niet in een sectie.** De footer heeft een eigen slot en regelt zelf de breedte, de witruimte en de scheiding tussen de rijen. Plaats hem daarom niet in een inhoudssectie.

## Toegankelijkheid

De componenten regelen de breedte, de witruimte, de vlakken en de koppen die de titels renderen. Ze geven de terugknop, de zoekfunctie, de taalkeuze, de skip link, het kruimelpad en de juridische links ook de juiste semantiek.

Zet zelf in elke titel de kop van het juiste niveau en zorg voor één `h1` per pagina. Dat geldt ook voor de titels in de hoofdinhoud van de footer, zodat ze aansluiten op de koppen van de pagina. Geef het taalitem een `accessible-label` die de taal voluit noemt en de afkorting erin houdt, zoals "Taal: Nederlands (NL)": een schermlezer spelt "NL" anders als losse letters, en wie het item met spraak bedient moet het nog bij zijn zichtbare naam kunnen noemen. Geef taalnamen in andere talen een `lang`, zodat een schermlezer "English" Engels uitspreekt.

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
