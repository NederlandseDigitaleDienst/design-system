# Formulier met step-list

Een formulier van meer dan 7 stappen, met de stappen onder elkaar in een zijbalk, zoals een aanvraag waarin je ook het dak, het bedrijf, de kosten en de bijlagen doorloopt. De [samenvatting](/patronen/form-summary/) is de laatste stap. Naast elkaar passen zoveel stappen niet meer, en onder elkaar kan elke stap zijn naam houden. Welke vorm bij welk formulier hoort, staat bij [formulier](/patronen/form/).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                    slot="primary-sidebar", de stappen
       │    ├─ nldd-top-title-bar      slot="header", de naam van het formulier
       │    └─ nldd-simple-section
       │         ├─ nldd-list          type="navigation", dividers="never"
       │         │    └─ nldd-list-item          per stap: href tot en met deze, current op deze
       │         │         ├─ nldd-step-cell     status, size="md", position
       │         │         ├─ nldd-spacer-cell
       │         │         └─ nldd-text-cell     de naam van de stap
       │         └─ nldd-box           onderaan, stoppen met de aanvraag
       │              └─ nldd-container     padding="16"
       │                   ├─ nldd-text     size="sm", color="secondary", de vraag en wat er verloren gaat
       │                   └─ nldd-button   size="sm", appearance="neutral-base", "Aanvraag verwijderen"
       └─ nldd-page                    slot="main", landmarks="page", de stap zelf
            ├─ nldd-top-title-bar      slot="header", terug naar de aanvraag
            └─ nldd-simple-section
                 ├─ nldd-title         slot="header", de naam van de stap, heading-level="1"
                 └─ nldd-form          alleen de vragen van deze stap
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**De stappen staan in een lijst, zoals elke navigatie in een zijbalk.** Een [`nldd-list`](/componenten/list/) met `type="navigation"` is een navigatie met een naam, en elke rij is een link. De [`nldd-step-cell`](/componenten/step-cell/) tekent de voortgang: een vinkje voor wat af is, een nummer voor wat nog komt, en een spoor dat ze verbindt. Zet `size="md"` op elke cel, want een nummer past niet in de kleine stip, en zet `position` op de eerste en de laatste. Zonder dividers loopt het spoor door.

**Alleen de stappen die je gehad hebt, zijn links.** Een rij tot en met de huidige stap heeft een `href`; een stap die nog komt is een gewone rij, want daar kom je als de stappen ervoor kloppen. De huidige stap krijgt `current` met `current-type="step"`, zodat een schermlezer "huidige stap" hoort en niet "huidige pagina".

**De stip zegt hoe ver je bent, ook zonder dat je hem ziet.** Een vinkje en een kleur zeggen niets tegen wie ze niet ziet, daarom zegt de [`nldd-step-cell`](/componenten/step-cell/) zijn `status` ook in verborgen tekst: "Afgerond", "Huidige stap" of "Nog te doen". Een zichtbaar "Afgerond" onder de naam herhaalt de stip en hoort er niet bij.

**Elke stap is een eigen formulier, met één knop.** "Verder naar het bedrijf" verstuurt alleen de vragen van deze stap en noemt de stap waar je heen gaat, net als bij een [formulier met step-bar](/patronen/form-with-step-bar/). Een "Vorige" naast de knop is ook hier niet nodig: de stappen ervoor staan in de zijbalk, één klik verderop.

**Op een smal scherm is de lijst de weg terug.** De [`nldd-navigation-split-view`](/componenten/navigation-split-view/) toont dan één paneel tegelijk: de stap. De terugknop in de titelbalk noemt het formulier, "Aanvraag dakisolatie", en brengt je naar de lijst, waar je elke stap kiest die af is. Op een breed scherm staat de lijst ernaast, en verbergt de split view die terugknop zelf.

**De zijbalk noemt het formulier, de kop de stap.** "Aanvraag dakisolatie" staat boven de lijst en blijft gelijk; "De isolatie" is de `h1` van de pagina en verandert per stap. Zo staat de stap bovenaan in de kopstructuur, waar een schermlezer begint.

## Toegankelijkheid

Wat je gratis krijgt: de lijst is een navigatie met een naam, de huidige stap draagt `aria-current="step"`, de step-cell zegt van elke stap of hij af is, en de titelbalk van de stap krijgt op een smal scherm vanzelf een terugknop naar de lijst.

Wat jij nog moet doen: zet de stap in de `<title>` van het document, zoals "De isolatie, Aanvraag dakisolatie". Laadt de volgende stap zonder dat de pagina herlaadt, zet de focus dan op de kop van de stap.
