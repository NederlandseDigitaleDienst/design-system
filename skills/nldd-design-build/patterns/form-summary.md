<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-summary/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: samenvatting

Voor het versturen ziet iemand alles wat die heeft ingevuld op één pagina, met bij elk antwoord een weg om het te wijzigen. In een [formulier](form.md) met stappen is dit de laatste stap.

Een formulier van één pagina heeft er meestal geen nodig. Voeg hem alleen toe bij een lang formulier of een aanvraag met gevolgen. Bij een korte vraag is het een extra klik.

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

**Deel de samenvatting in zoals het formulier.** Elke stap heeft een kop en een lijst, in dezelfde volgorde. Heeft een stap subpagina's, geef die dan een eigen kop onder de stap. Gebruik het label van het veld letterlijk als vraag, zodat iemand hem herkent.

**Geef de antwoorden de aandacht.** Op een breed scherm staan ze rechts in één kolom, naast de vraag. Op een smal scherm staat de vraag klein boven het antwoord.

**Maak van elk antwoord een link naar zijn veld.** Zet er een potlood bij, geen chevron: je gaat niet dieper, je gaat iets wijzigen. Na het wijzigen brengt de knop iemand direct terug naar de samenvatting. Wie één antwoord wijzigt, wil niet het hele formulier opnieuw door.

**Toon één rij per vraag.** Velden die samen één vraag beantwoorden, staan er als één antwoord, zoals een [adres](form-address.md).

**Schrijf elk antwoord zoals iemand het zou zeggen.** Toon het label van een keuze en niet de waarde uit het systeem, een datum voluit en een bedrag met valuta. Noem bestanden bij hun naam in plaats van een aantal.

**Laat ook zien wat iemand heeft overgeslagen.** Schrijf "Niet ingevuld" bij een optionele vraag. Een vraag die door een eerder antwoord niet gesteld is, staat er niet.

**Stel hier geen nieuwe vragen.** De samenvatting is om te controleren. Moet iemand nog iets kiezen, zet dat dan in de stap ervoor.

**Zet een verklaring boven de knop, als tekst.** "Door de aanvraag te versturen, verklaar je dat je alles naar waarheid hebt ingevuld." Een vakje erbij heeft maar één mogelijk antwoord, en de knop zegt al ja. Doe dit alleen als je dienst een verklaring nodig heeft.

**Zeg in de knop dat dit het versturen is.** Schrijf "Verstuur aanvraag", want deze knop maakt het definitief. Daarna komt de [bevestiging](form-confirmation.md).

## Toegankelijkheid

Zorg zelf voor:

- focus op het veld zelf na een klik op een antwoord, niet bovenaan de stap
- een `accessible-label` op elke lijst, met de naam van de stap
