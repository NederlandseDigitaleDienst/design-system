# Bevestiging

De pagina na het versturen: hij zegt dat het gelukt is, geeft het nummer om naar te verwijzen en, als er daarna nog iets gebeurt, wat dat is. Elk formulier heeft er een, ook een vraag op één pagina. De bevestiging is geen stap: hij komt na het formulier en telt niet mee in de balk of de zijbalk. Welke vorm bij welk formulier hoort, staat bij [formulier](/patronen/form/).

Er zijn twee vormen. De eenvoudige zegt alleen dat het gelukt is. De uitgebreide vertelt daaronder wat er nu gebeurt; kies hem als er na het versturen nog iets gebeurt waar iemand op wacht, zoals een beoordeling of een besluit.

## Compositie

Eenvoudig:

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            └─ nldd-inline-dialog      variant="success", heading-level="1", wat er gelukt is,
                 │                     met het nummer en het adres als supporting-text
                 └─ nldd-button         slot="actions", href, appearance="secondary": waar je verder gaat
```

<!-- voorbeeld: Eenvoudig -->

Uitgebreid:

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            ├─ nldd-icon               icon="success", color="success", size="48"
            ├─ nldd-title              heading-level="1", wat er gelukt is
            ├─ nldd-text               het nummer en het adres
            ├─ nldd-title              "Wat er nu gebeurt", heading-level="2"
            ├─ nldd-list               dividers="never"
            │    └─ nldd-list-item     per moment
            │         ├─ nldd-step-cell     het versturen af, wat er nu gebeurt current, de rest nog te doen
            │         └─ nldd-text-cell     wat er gebeurt, en wie het doet
            └─ nldd-button-group
                 └─ nldd-button        href, appearance="secondary": waar je verder gaat
```

<!-- voorbeeld: Uitgebreid -->

## Waarom zo

**De kop zegt wat er gebeurd is.** "We hebben je aanvraag ontvangen" en niet "Gelukt!" of "Bedankt": wie de pagina later terugvindt, of een schermlezer die bij de kop begint, weet dan meteen waar het over gaat. Het is de `h1` van de pagina, want de melding is de inhoud.

**Eenvoudig is een melding, uitgebreid een pagina.** Zegt de bevestiging alleen dat het gelukt is, dan is hij één geheel: een [`nldd-inline-dialog`](/componenten/inline-dialog/) met `variant="success"`, met het nummer in zijn `supporting-text` en de weg verder in zijn acties. Zonder iets in zijn slot staat hij gecentreerd, zoals een melding die alleen staat. Komt er een lijst onder, dan is de bevestiging de kop van de pagina, en staat alles in één kolom en één reeks koppen: een [`nldd-title`](/componenten/title/) met het icoon van de succesmelding erboven, en "Wat er nu gebeurt" als `h2`. Een inline dialog met een lijst eronder leest als een los blok, met een kop die niet bij de rest hoort.

**Het nummer en het adres staan direct onder de kop.** Het aanvraagnummer is waar iemand naar verwijst als die belt of mailt, en het e-mailadres laat zien waar de bevestiging heen gaat. Een typfout in dat adres valt hier op, en niet pas als de mail niet komt. In de uitgebreide vorm is het wat er gebeurd is, en geen toelichting op de kop: een [`nldd-text`](/componenten/text/) en geen `supporting-text`.

**Vertel wat er nu gebeurt, en wie het doet.** De meeste vragen na het versturen gaan over wat er daarna komt. Een lijst met een [`nldd-step-cell`](/componenten/step-cell/) per moment laat zien dat het versturen de eerste stap is van iets dat doorloopt. Wat er op dit moment gebeurt, is de huidige stap. Noem een termijn als je die kunt waarmaken; anders niet.

**Geen balk, geen terugknop, geen step-bar.** Terug naar het formulier betekent hier opnieuw versturen of een formulier vol antwoorden die al weg zijn. Een balk met de naam van het formulier voegt niets toe aan een pagina die met de uitkomst begint; de naam staat in de `<title>`. De balk met stappen is weg: het formulier is af.

**Eén weg verder, als knop of als link.** Waar iemand na het versturen heen wil, is meestal het overzicht van wat die heeft lopen, zoals "Naar mijn aanvragen". Dat is een navigatie en geen actie, dus een [`nldd-button`](/componenten/button/) met `href` en `appearance="secondary"`: de primaire knop van het formulier is gebruikt.

**Verstuur een formulier één keer.** Laat de server na het versturen doorsturen naar de bevestiging, met een eigen adres. Zo verstuurt verversen of de terugknop van de browser de aanvraag niet nog een keer.

## Toegankelijkheid

Wat je gratis krijgt: de lijst met wat er nu gebeurt heeft een naam, en elke step-cell zegt in verborgen tekst of zijn moment af is, nu gebeurt of nog komt.

Wat jij nog moet doen: zet de uitkomst in de `<title>` van het document, zoals "Aanvraag ontvangen, Aanvraag dakisolatie". Laadt de bevestiging zonder dat de pagina herlaadt, zet de focus dan op de kop, zodat een schermlezer meteen hoort dat het gelukt is.
