# Samenvatting

Voor het versturen ziet iemand alles wat die heeft ingevuld op één pagina, met bij elk antwoord een weg om het te wijzigen. In een [formulier](/patronen/form/) met stappen is dit de laatste stap.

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

<!-- voorbeeld: Standaard -->

## Waarom zo

**Deel de samenvatting in zoals het formulier.** Elke stap heeft een kop en een lijst, in dezelfde volgorde. Heeft een stap subpagina's, geef die dan een eigen kop onder de stap. Gebruik het label van het veld letterlijk als vraag, zodat iemand hem herkent.

**Geef de antwoorden de aandacht.** Op een breed scherm staan ze rechts in één kolom, naast de vraag. Op een smal scherm staat de vraag klein boven het antwoord.

**Maak van elk antwoord een link naar zijn veld.** Zet er een potlood bij, geen chevron: je gaat niet dieper, je gaat iets wijzigen. Na het wijzigen brengt de knop iemand direct terug naar de samenvatting. Wie één antwoord wijzigt, wil niet het hele formulier opnieuw door.

**Toon één rij per vraag.** Velden die samen één vraag beantwoorden, staan er als één antwoord, zoals een [adres](/patronen/form-address/).

**Schrijf elk antwoord zoals iemand het zou zeggen.** Toon het label van een keuze en niet de waarde uit het systeem, een datum voluit en een bedrag met valuta. Noem bestanden bij hun naam in plaats van een aantal.

**Laat ook zien wat iemand heeft overgeslagen.** Schrijf "Niet ingevuld" bij een optionele vraag. Een vraag die door een eerder antwoord niet gesteld is, staat er niet.

**Stel hier geen nieuwe vragen.** De samenvatting is om te controleren. Moet iemand nog iets kiezen, zet dat dan in de stap ervoor.

**Zet een verklaring boven de knop, als tekst.** "Door de aanvraag te versturen, verklaar je dat je alles naar waarheid hebt ingevuld." Een vakje erbij heeft maar één mogelijk antwoord, en de knop zegt al ja. Doe dit alleen als je dienst een verklaring nodig heeft.

**Zeg in de knop dat dit het versturen is.** Schrijf "Verstuur aanvraag", want deze knop maakt het definitief. Daarna komt de [bevestiging](/patronen/form-confirmation/).

## Toegankelijkheid

Zorg zelf voor:

- focus op het veld zelf na een klik op een antwoord, niet bovenaan de stap
- een `accessible-label` op elke lijst, met de naam van de stap
