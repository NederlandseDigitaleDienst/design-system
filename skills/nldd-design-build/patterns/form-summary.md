<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-summary/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: samenvatting

De laatste stap voor het versturen: alles wat iemand heeft ingevuld op één pagina, per stap gegroepeerd, met bij elk antwoord een weg terug om het te wijzigen. In een formulier met stappen is dit de laatste stap, Samenvatting, en die telt mee in de balk of de zijbalk. Welke vorm bij welk formulier hoort, staat bij [formulier](form.md).

## Compositie

```
nldd-shell
  └─ nldd-page                         de laatste stap, in dezelfde vorm als de stappen ervoor
       ├─ nldd-top-title-bar           slot="header", terug naar de vorige stap, collapse-anchor naar de kop
       │                               of een nldd-top-navigation-bar, met de terugknop daarin
       └─ nldd-simple-section
            ├─ nldd-step-bar           slot="header", alle stappen af, Samenvatting current
            ├─ nldd-title              slot="header", id, "Samenvatting", heading-level="2"
            ├─ per stap:
            │    ├─ nldd-title         de naam van de stap, heading-level="3"
            │    └─ nldd-list          appearance="box-tinted", accessible-label met de stap
            │         └─ nldd-list-item     href naar het veld, per vraag
            │              ├─ nldd-text-cell     hide-above="sm", overline: de vraag, text: het antwoord
            │              ├─ nldd-text-cell     hide-below="md", de vraag, color="secondary", width="240px"
            │              ├─ nldd-text-cell     hide-below="md", het antwoord, horizontal-alignment="right"
            │              └─ nldd-icon-cell     icon="edit"
            ├─ nldd-text               de verklaring, als je dienst die vraagt
            └─ nldd-form
                 └─ nldd-form-actions
                      └─ nldd-button-group  "Verstuur aanvraag", type="submit"
```

```html
<nldd-shell>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Samenvatting · Aanvraag dakisolatie"
      back-text="Persoonsgegevens"
      back-href="#persoonsgegevens"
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
          href="#het-dak"
        ></nldd-step-bar-item>
        <nldd-step-bar-item
          text="Persoonsgegevens"
          href="#persoonsgegevens"
        ></nldd-step-bar-item>
        <nldd-step-bar-item
          text="Samenvatting"
          status="current"
        ></nldd-step-bar-item>
      </nldd-step-bar>
      <nldd-spacer
        slot="header"
        size="32"
      ></nldd-spacer>
      <nldd-title
        id="stap-titel"
        slot="header"
        text="Samenvatting"
        supporting-text="Kijk of alles klopt voordat je de aanvraag verstuurt."
        heading-level="2"
        size="display-3"
      ></nldd-title>

      <nldd-title
        text="Je woning"
        heading-level="3"
        size="display-5"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-list
        appearance="box-tinted"
        accessible-label="Je woning"
      >
        <nldd-list-item href="#je-woning-adres">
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
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#je-woning-eigenaar">
          <nldd-text-cell
            hide-above="sm"
            overline="Ben je eigenaar van de woning?"
            text="Ja, ik ben eigenaar"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Ben je eigenaar van de woning?"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="Ja, ik ben eigenaar"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-title
        text="Het dak"
        heading-level="3"
        size="display-5"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-list
        appearance="box-tinted"
        accessible-label="Het dak"
      >
        <nldd-list-item href="#het-dak-soort-dak">
          <nldd-text-cell
            hide-above="sm"
            overline="Wat voor dak heeft de woning?"
            text="Een plat dak"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Wat voor dak heeft de woning?"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="Een plat dak"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#het-dak-eerder-geisoleerd">
          <nldd-text-cell
            hide-above="sm"
            overline="Is het dak al eerder geïsoleerd?"
            text="Nee, het dak is niet eerder geïsoleerd"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Is het dak al eerder geïsoleerd?"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="Nee, het dak is niet eerder geïsoleerd"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#het-dak-opmerking">
          <nldd-text-cell
            hide-above="sm"
            overline="Opmerking"
            text="Niet ingevuld"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="Opmerking"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="Niet ingevuld"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-title
        text="Persoonsgegevens"
        heading-level="3"
        size="display-5"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-list
        appearance="box-tinted"
        accessible-label="Persoonsgegevens"
      >
        <nldd-list-item href="#persoonsgegevens-naam">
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
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item href="#persoonsgegevens-email">
          <nldd-text-cell
            hide-above="sm"
            overline="E-mailadres"
            text="naam@voorbeeld.nl"
          ></nldd-text-cell>
          <nldd-text-cell
            hide-below="md"
            width="240px"
            vertical-alignment="top"
            color="secondary"
            text="E-mailadres"
          ></nldd-text-cell>
          <nldd-spacer-cell
            hide-below="md"
            size="16"
          ></nldd-spacer-cell>
          <nldd-text-cell
            hide-below="md"
            vertical-alignment="top"
            horizontal-alignment="right"
            text="naam@voorbeeld.nl"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="edit"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>

      <nldd-spacer size="32"></nldd-spacer>
      <nldd-text
        text="Door de aanvraag te versturen, verklaar je dat je alles naar waarheid hebt ingevuld."
      ></nldd-text>
      <nldd-spacer size="16"></nldd-spacer>
      <nldd-form
        name="aanvraag"
        method="post"
      >
        <nldd-form-actions>
          <nldd-button-group>
            <nldd-button
              appearance="primary"
              type="submit"
              text="Verstuur aanvraag"
            ></nldd-button>
          </nldd-button-group>
        </nldd-form-actions>
      </nldd-form>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Het antwoord is wat je controleert.** Vanaf md staan de vraag en het antwoord naast elkaar, elk in een eigen [`nldd-text-cell`](../../nldd-design/reference.md#nldd-text-cell), het antwoord rechts uitgelijnd: de antwoorden staan in één kolom, tegen het icoon waarmee je ze wijzigt, en een rij is één regel hoog. Op sm is daar geen ruimte voor, en staat de vraag als `overline` boven het antwoord. Een rij heeft daarom beide vormen, met `hide-above` en `hide-below`; de verborgen vorm telt niet mee in wat een schermlezer hoort. Gebruik het label van het veld als vraag, letterlijk: dan herkent iemand de vraag van de pagina waar die stond.

**Elk antwoord is een link naar zijn veld.** De rij heeft een `href` en het icoon `edit`, geen chevron: een chevron belooft dat je dieper gaat, en hier ga je terug in het formulier om iets te wijzigen. De link gaat naar het veld op zijn stap, niet alleen naar de stap, zodat niemand een lange pagina hoeft af te zoeken. Na het wijzigen brengt de knop iemand terug naar deze samenvatting, als "Verder naar samenvatting", niet naar de stap erna: wie één antwoord wijzigt, wil niet het hele formulier opnieuw door.

**Eén rij per vraag.** Velden die samen één vraag beantwoorden, zoals postcode en huisnummer in een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row), staan hier als één antwoord: het [adres](form-address.md) als "Voorbeeldstraat 12, 1234 AB Voorbeeldstad", en niet als een postcode en een huisnummer. Zo blijft de samenvatting zo kort als het formulier, en leest elk antwoord als een zin.

**Per stap een kop en een lijst.** De koppen zijn de namen van de stappen, in dezelfde volgorde, zodat de samenvatting dezelfde indeling heeft als het formulier. Elke [`nldd-list`](../../nldd-design/reference.md#nldd-list) krijgt de naam van zijn stap als `accessible-label`, want een schermlezer noemt de lijst bij het binnengaan. Heeft een formulier subpagina's, zet dan een kop per subpagina onder de kop van de stap.

**Het antwoord is het label van de keuze.** "Nee, het dak is niet eerder geïsoleerd" leest zonder de vraag, en daarom staan de keuzes in het formulier zo, zie [formulier](form.md). Een kaal "Nee" onder een kleine overline vraagt iemand om de vraag erbij te lezen.

**Een vraag die je mocht overslaan, staat er ook.** "Niet ingevuld" bij een optioneel veld laat zien dat je de vraag zag en hem bewust leeg liet. Een vraag die door een eerder antwoord niet gesteld werd, staat er niet: die heeft niemand gezien.

**Hier wordt niets meer gevraagd.** De samenvatting is een overzicht met één knop. Een vraag die je pas hier stelt, mist de validatie en de plek van de andere vragen. Moet iemand iets kiezen of invullen voor het versturen, zet het dan als vraag in de laatste stap ervoor.

**Vraagt je dienst een verklaring, zet die dan boven de knop, als tekst.** "Door de aanvraag te versturen, verklaar je dat je alles naar waarheid hebt ingevuld." Zo weet iemand wat het versturen betekent voordat die op de knop drukt. Een vinkje erbij is een vraag die alleen "ja" als antwoord heeft: de knop is de handtekening. Of je dienst een verklaring nodig heeft, hangt af van de regeling, dus niet elk formulier heeft er een.

**De knop zegt wat er gebeurt.** "Verstuur aanvraag" en niet "Verder" of "Volgende": dit is de enige knop in het formulier die iets definitief maakt. Wat er daarna komt, zegt de [bevestiging](form-confirmation.md).

**Ook een formulier van één pagina kan een samenvatting hebben.** Dan is het een tweede pagina tussen het invullen en het versturen. Doe dat alleen bij een lang formulier of een aanvraag met gevolgen: bij een korte vraag is de samenvatting een extra klik zonder nut.

## Toegankelijkheid

Wat je gratis krijgt: elke lijst heeft een naam, elke rij is een link met de vraag en het antwoord als naam, en de step-bar zegt dat Samenvatting de huidige stap is.

Wat jij nog moet doen: zet de focus na het volgen van een link op het veld zelf, niet bovenaan de stap. Formatteer elk antwoord zoals iemand het zou zeggen: het label van een keuze in plaats van zijn waarde, een datum voluit, een bedrag met valuta, en de namen van bestanden in plaats van een aantal.
