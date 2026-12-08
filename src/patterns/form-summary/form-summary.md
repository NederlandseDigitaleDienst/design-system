# Samenvatting

De laatste stap voor het versturen: alles wat iemand heeft ingevuld op één pagina, per stap gegroepeerd, met bij elk antwoord een weg terug om het te wijzigen. In een formulier met stappen is dit de laatste stap, Samenvatting, en die telt mee in de balk of de zijbalk. Welke vorm bij welk formulier hoort, staat bij [formulier](/patronen/form/).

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
            │              ├─ nldd-text-cell     overline: de vraag, text: het antwoord
            │              └─ nldd-icon-cell     chevron-right
            └─ nldd-form
                 └─ nldd-form-actions
                      └─ nldd-button-group  "Verstuur aanvraag", type="submit"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Het antwoord is wat je controleert.** In een [`nldd-text-cell`](/componenten/text-cell/) staat de vraag als `overline` en het antwoord als `text`, zodat het oog langs de antwoorden loopt. Gebruik het label van het veld als vraag, letterlijk: dan herkent iemand de vraag van de pagina waar die stond.

**Elk antwoord is een link naar zijn veld.** Een rij met een `href` en een chevron opent, zoals overal in het designsysteem, de plek waar je het bewerkt. De link gaat naar het veld op zijn stap, niet alleen naar de stap, zodat niemand een lange pagina hoeft af te zoeken. Na het wijzigen brengt de knop iemand terug naar deze samenvatting, als "Verder naar samenvatting", niet naar de stap erna: wie één antwoord wijzigt, wil niet het hele formulier opnieuw door.

**Per stap een kop en een lijst.** De koppen zijn de namen van de stappen, in dezelfde volgorde, zodat de samenvatting dezelfde indeling heeft als het formulier. Elke [`nldd-list`](/componenten/list/) krijgt de naam van zijn stap als `accessible-label`, want een schermlezer noemt de lijst bij het binnengaan. Heeft een formulier subpagina's, zet dan een kop per subpagina onder de kop van de stap.

**Het antwoord is het label van de keuze.** "Nee, het dak is niet eerder geïsoleerd" leest zonder de vraag, en daarom staan de keuzes in het formulier zo, zie [formulier](/patronen/form/). Een kaal "Nee" onder een kleine overline vraagt iemand om de vraag erbij te lezen.

**Een vraag die je mocht overslaan, staat er ook.** "Niet ingevuld" bij een optioneel veld laat zien dat je de vraag zag en hem bewust leeg liet. Een vraag die door een eerder antwoord niet gesteld werd, staat er niet: die heeft niemand gezien.

**Hier wordt niets meer gevraagd.** De samenvatting is een overzicht met één knop. Een vraag die je pas hier stelt, mist de validatie en de plek van de andere vragen. Moet iemand iets verklaren voor het versturen, zet het dan als vraag in de laatste stap ervoor.

**De knop zegt wat er gebeurt.** "Verstuur aanvraag" en niet "Verder" of "Volgende": dit is de enige knop in het formulier die iets definitief maakt. Wat er daarna komt, zegt de [bevestiging](/patronen/form-confirmation/).

**Ook een formulier van één pagina kan een samenvatting hebben.** Dan is het een tweede pagina tussen het invullen en het versturen. Doe dat alleen bij een lang formulier of een aanvraag met gevolgen: bij een korte vraag is de samenvatting een extra klik zonder nut.

## Toegankelijkheid

Wat je gratis krijgt: elke lijst heeft een naam, elke rij is een link met de vraag en het antwoord als naam, en de step-bar zegt dat Samenvatting de huidige stap is.

Wat jij nog moet doen: zet de focus na het volgen van een link op het veld zelf, niet bovenaan de stap. Formatteer elk antwoord zoals iemand het zou zeggen: het label van een keuze in plaats van zijn waarde, een datum voluit, een bedrag met valuta, en de namen van bestanden in plaats van een aantal.
