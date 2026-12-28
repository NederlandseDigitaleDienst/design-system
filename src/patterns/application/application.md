# Applicatie

Kies een applicatie als mensen tijdens een taak vaak tussen views wisselen, bijvoorbeeld om gegevens te bekijken, te vergelijken en te bewerken. Alle views staan dan in één omgeving naast elkaar. Komen bezoekers vooral om te lezen, bouw dan een website met losse pagina's op de [paginaopbouw](/patronen/page-structure/).

## Compositie

```
nldd-shell                                 de buitenste schil
  └─ nldd-bar-split-view                      balken boven of onder de inhoud
       ├─ nldd-status-bar                     slot="status-bar", alleen als er iets te melden is
       ├─ nldd-container                      slot="toolbar-md", hide-below="md" hide-above="md", met padding
       │    └─ nldd-toolbar                   de hoofdwerkbalk, met een zoekknop
       ├─ nldd-container                      slot="toolbar-lg", hide-below="lg", met padding
       │    └─ nldd-toolbar                   dezelfde balk, met een zoekveld
       ├─ nldd-navigation-split-view          slot="main"
       │    └─ nldd-page                      slot="primary-sidebar", "secondary-sidebar", "main", "inspector"
       │         ├─ nldd-top-title-bar        slot="header", collapse-anchor
       │         └─ nldd-simple-section
       │              ├─ nldd-title           slot="header", het anker van de balk
       │              ├─ nldd-toolbar         de acties van dit paneel
       │              └─ de inhoud            een lijst, een formulier, een detail
       └─ nldd-container                      slot="toolbar-sm", hide-above="sm", met padding
            └─ nldd-toolbar                   size="lg", dezelfde acties als icoon met label

nldd-sheet                                    het detail van een rij, in de document-root
```

<!-- voorbeeld: Standaard -->

## Navigatie

**Zet de secties in de hoofdwerkbalk.** Links staan ze in een [`nldd-tab-bar`](/componenten/tab-bar/), zodat je kunt wisselen, hoe diep je ook in de structuur zit. Rechts staat het account, met een [menu](/patronen/menu-from-a-button/) voor profiel, instellingen en uitloggen.

**Toon in de zijbalk de structuur binnen de gekozen sectie.** Meestal is één niveau genoeg. Is er een tweede, zoals mappen met lijsten erin, gebruik dan ook de secundaire zijbalk. Zijn er nog meer niveaus, dan navigeer je verder in de hoofdinhoud.

**Geef elk paneel een weg terug.** Op een smal scherm valt het paneel weg waar je vandaan kwam. De split view toont de terugknop alleen als die nodig is. Waar de knop heen gaat, bepaalt wat je schrijft:

| De knop gaat naar | Schrijf |
|---|---|
| het paneel ervoor | `back-text` op de [`nldd-top-title-bar`](/componenten/top-title-bar/) |
| een vorige pagina in dit paneel, met een eigen adres | `back-text` en `back-in-pane` |
| een vorige stap in dit paneel, die ook in de HTML staat | `parent` op de [`nldd-page`](/componenten/page/) |

**Zeg het als een paneel nog leeg is.** Staat er "Kies een dossier" in de hoofdinhoud, zet dan `empty` op dat paneel. Een telefoon toont dan de lijst. Doe hetzelfde als iemand teruggaat naar die lijst.

**De naam van de applicatie hoeft niet in beeld.** Hij kost altijd ruimte, terwijl de browsertab hem al noemt. Wil je hem toch tonen, zet hem dan in de hoofdwerkbalk of de zijbalk.

## Werkbalken

**Scheid acties voor het hele scherm van acties voor één paneel.** De hoofdwerkbalk staat om de panelen heen, in een [`nldd-bar-split-view`](/componenten/bar-split-view/), en blijft gelijk als je van view wisselt. Acties voor één paneel, zoals "Nieuw dossier" of een filter boven de lijst, staan in een eigen werkbalk in dat paneel. Hoe je een werkbalk vult, staat bij [werkbalk met acties](/patronen/toolbar-with-actions/).

**Zet de hoofdwerkbalk op een telefoon onderaan.** Daar kun je er met je duim bij. De knoppen zijn er ook anders: een icoon met het label eronder, zodat de secties en de acties op één rij passen. Maak er daarom een eigen balk voor.

**Toon een zoekveld zodra er ruimte voor is.** Een veld laat zien dat je kunt zoeken en scheelt een klik. Op een middelgroot scherm wordt het een knop, en op een telefoon een knop met een icoon.

**Zet een statusmelding boven alles.** Een storing of gepland onderhoud gaat over de hele dienst, niet over één paneel. De [`nldd-status-bar`](/componenten/status-bar/) blijft ook op een telefoon bovenaan.

## Panelen

**Kies tussen een inspector en een sheet.** Kijk je steeds naar het detail, zet het dan in een vast paneel: de inspector. Heb je het alleen af en toe nodig, open het dan in een [`nldd-sheet`](/componenten/sheet/), zoals in dit voorbeeld. Zie ook [bewerken in een sheet](/patronen/edit-in-a-sheet/).

**Bouw elk paneel als een gewone pagina.** Het heeft een titelbalk, secties en koppen. Geef de titelbalk en de kop in de inhoud dezelfde tekst en verbind ze met `collapse-anchor`. De titel staat dan niet dubbel in beeld, en blijft staan als je scrolt.

## Toegankelijkheid

De split view weet niet welk paneel de hoofdinhoud is. Zorg daarom zelf voor:

- `landmarks="page"` op het paneel met de hoofdinhoud, en alleen daar. Zonder dat heeft het scherm geen `main`
- een `accessible-label` op de andere panelen, zodat iemand met een schermlezer weet waar die heen springt
- één `h1` per scherm: geef de titelbalk van de andere panelen `heading-level="2"`
- een [`nldd-skip-link`](/componenten/skip-link/) bovenaan, als er navigatie voor de inhoud staat
