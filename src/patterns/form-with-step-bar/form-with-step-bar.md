# Formulier met step-bar

Een formulier van 2 tot en met 7 stappen, met boven elke stap een balk die laat zien waar je bent en wat er nog komt, zoals een aanvraag met een deel over je woning, over het dak en over jezelf. De [samenvatting](/patronen/form-summary/) is de laatste stap. Welke vorm bij welk formulier hoort, staat bij [formulier](/patronen/form/).

## Compositie

```
nldd-shell
  └─ nldd-page                         sticky-header, een pagina per stap
       ├─ nldd-top-title-bar           slot="header", terug naar de vorige stap, collapse-anchor naar de kop
       │                               of een nldd-top-navigation-bar, met de terugknop daarin
       └─ nldd-simple-section
            ├─ nldd-step-bar           slot="header", accessible-label
            │    └─ nldd-step-bar-item      per stap: status="current" op deze, href op de stappen ervoor
            ├─ nldd-title              slot="header", id, de naam van de stap
            └─ nldd-form               alleen de vragen van deze stap
                 ├─ nldd-form-field    of nldd-form-section, als de stap delen heeft
                 └─ nldd-form-actions
                      ├─ nldd-button-group  "Verder naar …", end-icon="chevron-right", type="submit"
                      └─ nldd-text          size="sm", color="secondary", dat het formulier bewaart wat er is ingevuld
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Elke stap is een eigen formulier.** De knop verstuurt alleen de vragen van deze stap, dus de validatie en de focus op het eerste veld dat niet klopt blijven bij deze stap. Wat er mis is, hoor je waar je het invulde, en niet pas op de samenvatting. Heeft een stap zelf delen, zet ze dan in secties, zoals in een [formulier met secties](/patronen/form-with-sections/).

**Terug staat bovenin, verder onderin.** De terugknop zit in de balk bovenaan de pagina: een [`nldd-top-navigation-bar`](/componenten/top-navigation-bar/) of een [`nldd-top-title-bar`](/componenten/top-title-bar/), afhankelijk van waar het formulier staat. De knop naar de volgende stap staat onder het laatste veld. Een "Vorige" pal naast die knop gooit je bij een misklik een stap terug, zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren). De terugknop zegt waar je heen gaat: de naam van de vorige stap, hier "Je woning", en op de eerste stap de pagina waar het formulier vandaan kwam. Wat je op deze stap al had ingevuld, blijft bewaard als je teruggaat. De knop onderin zegt net zo waar hij heen gaat: "Verder naar persoonsgegevens", zie [formulier](/patronen/form/).

**De stappen die je gehad hebt, zijn links.** Met `href` op een [`nldd-step-bar-item`](/componenten/step-bar/) spring je terug naar elke stap die af is. Een stap die nog komt is geen link: daar kom je als de stappen ervoor kloppen. De links vervangen de terugknop niet. Op een smal scherm vouwt de [`nldd-step-bar`](/componenten/step-bar/) zich op tot één regel, en dan doen de links niet meer mee in de tabvolgorde.

**De titelbalk wijst terug, en neemt de kop over als die wegscrollt.** Staat de terugknop in een [`nldd-top-title-bar`](/componenten/top-title-bar/), dan toont die bovenaan de pagina alleen de terugknop met de naam van de vorige stap. Met `collapse-anchor` naar de kop van de stap wordt hij compact zodra die kop uit beeld is, en dan staat er "Het dak · Aanvraag dakisolatie": eerst de stap, dan het formulier. De stap staat voorop omdat hij de kop is die wegscrollde, en op een smal scherm kort de balk het eind in. Het formulier staat erachter omdat de step-bar dan ook uit beeld is, en anders nergens meer staat waar je in zit. Zonder `collapse-anchor` is een balk met een titel meteen compact, en ziet niemand de naam van de vorige stap.

**De kop noemt de stap.** "Het dak" is de kop van de pagina en verandert per stap. De step-bar noemt de stap ook, maar die is navigatie en geen kop: zonder de [`nldd-title`](/componenten/title/) springt een schermlezer niet naar het begin van de vragen.

**Elke stap heeft een eigen adres.** Een stap met een eigen URL blijft staan na verversen, en de terugknop van de browser doet wat je verwacht. Heeft een stap geen eigen adres, zoals in een sheet, zet dan elke stap in een eigen [`nldd-page`](/componenten/page/) met `parent` naar de vorige stap, en maak de stappen in de balk knoppen met `button`. Hoe dat werkt, staat bij [bewerken in een sheet](/patronen/edit-in-a-sheet/), onder "Een stap verder".

## Toegankelijkheid

Wat je gratis krijgt: de step-bar is een navigatie met een naam, de huidige stap heeft `aria-current="step"`, en "afgerond" en "nog te doen" komen mee als verborgen tekst. Opgevouwen op een smal scherm hoort een schermlezer nog steeds elke stap.

Wat jij nog moet doen: zet de stap in de `<title>` van het document, zoals "Het dak, Aanvraag dakisolatie", zodat iemand bij elke stap hoort waar die is. Dat is dezelfde volgorde als in de titelbalk. Laadt de volgende stap zonder dat de pagina herlaadt, zet de focus dan op de kop van de stap.
