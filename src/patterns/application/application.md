# Applicatie

Een applicatie gebruik je als bezoekers tijdens een taak vaak tussen verschillende views moeten wisselen, bijvoorbeeld om gegevens te bekijken, vergelijken of bewerken. De applicatieopzet brengt die views samen in één omgeving. Daarmee kan ze verschillende soorten pagina’s vervangen; een [artikelpagina](/patronen/article-page/) toont juist de details op het laagste niveau van een website.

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

Een rij opent het dossier in een sheet, want het detail hoeft hier niet altijd in beeld te staan. Zou dat wel zo zijn, dan was het een derde paneel: de inspector.

## Waarom zo

**De shell staat om alles heen, de split views zitten erin.** De [`nldd-shell`](/componenten/shell/) zet de achtergrond en bepaalt wie er scrollt: het document, of elk paneel apart. Daarbinnen komen de split views, en elk paneel daarin is een pagina.

**Twee werkbalken, twee bereiken.** Wat voor het hele scherm geldt, hangt in de hoofdwerkbalk, een balk om de panelen heen: een [`nldd-bar-split-view`](/componenten/bar-split-view/) met die balk in een eigen slot en de split view in `slot="main"`. Zet je de hoofdwerkbalk in een paneel, dan scrolt hij mee met de inhoud van dat ene paneel en geldt hij niet meer voor het scherm. Wat over de inhoud van één paneel gaat, zoals hier "Nieuw dossier" en het filter boven de lijst, krijgt juist wel een eigen [`nldd-toolbar`](/componenten/toolbar/) in dat paneel. Zo blijft de hoofdwerkbalk hetzelfde terwijl je van scherm wisselt, en verhuist de andere mee met wat je aan het doen bent. Geef de hoofdwerkbalk een [`nldd-container`](/componenten/container/) met padding, want de bar split view zet die zelf niet.

**Op kleine schermen hoort de hoofdwerkbalk onderaan.** Dat is bijna altijd een telefoon, en daar ligt de bovenkant buiten het bereik van een duim. Geef de [`nldd-bar-split-view`](/componenten/bar-split-view/) daarom een eigen balk met `hide-above="sm"`, op een plek ná `slot="main"` in de HTML. Die onderste krijgt ook `size="lg"`, waarmee de [`nldd-tab-bar`](/componenten/tab-bar/) en de knoppen hun label onder het icoon zetten in plaats van ernaast. Een [`nldd-button`](/componenten/button/) met tekst wordt daar een [`nldd-icon-button`](/componenten/icon-button/) met dezelfde tekst als label: even groot om aan te raken, een stuk smaller, en je leest nog steeds wat de knop doet. Zo passen de secties en de acties naast elkaar op één rij. Dat is meteen de reden voor een eigen balk en niet één verschoven paneel: op zo’n scherm veranderen ook de knoppen.

**Een statusmelding staat boven de hoofdwerkbalk.** Is er iets dat iedereen in de applicatie moet weten, zoals een storing, gepland onderhoud of dat dit een testomgeving is, zet dan een [`nldd-status-bar`](/componenten/status-bar/) als eerste in de [`nldd-bar-split-view`](/componenten/bar-split-view/), met `slot="status-bar"`. Hij gaat over de hele dienst en niet over één paneel, en staat daarom niet in de pagina van een paneel. Ook op een telefoon, waar de hoofdwerkbalk onderaan staat, blijft hij bovenaan.

**Wat verborgen wordt, blijft bereikbaar met een terugknop.** Op een kleiner scherm valt het paneel weg waar je vandaan kwam, en zonder weg terug zit je vast in het paneel dat overblijft. Geef de titelbalk van een paneel daarom een `back-text` met de naam van dat vorige paneel. De split view bepaalt zelf wanneer de knop nodig is en verbergt hem anders. Gaat iemand terug naar een paneel dat er niet naast staat, zet dan `empty` op het paneel dat in beeld is, of ga naar een adres waar dat zo is.

Wat je schrijft, hangt af van waar de knop heen gaat:

| De knop gaat naar | Schrijf |
|---|---|
| het paneel ervoor | `back-text` op de [`nldd-top-title-bar`](/componenten/top-title-bar/) |
| een vorige pagina in dit paneel, met een eigen adres | `back-text` en `back-in-pane` |
| een vorige stap in dit paneel, die ook in de HTML staat | `parent` op de [`nldd-page`](/componenten/page/) |

De laatste twee blijven staan, ook als het paneel ervoor in beeld is.

**Links de secties, in het midden zoeken, rechts het account.** In de hoofdwerkbalk staat links een [`nldd-tab-bar`](/componenten/tab-bar/) met de secties van de applicatie, zodat je daartussen kunt wisselen hoe diep je ook in de structuur zit. Rechts staat het account, met daarachter een [menu bij een knop](/patronen/menu-from-a-button/): profiel, instellingen, uitloggen, en wat er verder over de applicatie zelf gaat. De zijbalk eronder toont dan de structuur binnen de gekozen sectie, niet nog een keer de secties zelf. Wat er verder in de balk hoort en hoe hij overloopt, staat in [werkbalk met acties](/patronen/toolbar-with-actions/).

**Zoeken is een veld zodra het scherm breed genoeg is.** Een [`nldd-search-field`](/componenten/search-field/) in `slot="center"` zegt zelf wat je ermee kunt en scheelt een klik, waar een knop eerst nog iets moet openen. Geef het veld mee hoe het mag meebewegen, `min-width="240px" width="33%" max-width="480px"`, dan houdt het in een brede balk maat en schuift het in een smallere mee. Daaronder gaat die ruimte ten koste van de inhoud, dus op md staat er een knop en op een klein scherm een icoonknop. Dat zijn drie balken die elkaar per breekpunt aflossen, elk met `hide-below` en `hide-above`, en verder gelijk: de secties links, het account rechts.

**De naam van de applicatie hoeft niet direct zichtbaar gemaakt te worden.** Een titel of een logo kost ruimte die continu in gebruik is, en zegt wat de tab, de URL en de bookmark al zeggen tegen iemand die hier elke dag komt. Wil je de naam toch tonen, dan kan dat zowel in de hoofdwerkbalk als in de zijbalk.

**Twee lagen navigatie: een primaire en een secundaire zijbalk.** Heeft de structuur binnen een sectie zelf weer een niveau, zoals mappen met daarin lijsten, dan zet je het bovenste niveau in `slot="primary-sidebar"` en het niveau eronder in `slot="secondary-sidebar"`. De navigation split view geeft zelf de juiste van de twee als eerste op zodra de ruimte krap wordt. Eén niveau is genoeg voor de meeste schermen, en dan gebruik je alleen de primaire. Daarboven komt er geen derde zijbalk bij: zijn er meer niveaus, dan navigeer je verder in de hoofdinhoud zelf, met `back-in-pane` op de titelbalk van dat paneel.

**Elk paneel is een gewone pagina met secties.** De [`nldd-page`](/componenten/page/) staat zelf in het slot van de split view, met zijn `slot` erop. Wat in een pagina geldt, geldt hier ook: één sectie per inhoudsblok, een titel met `heading-level`. Moet de inhoud uitlijnen met de balk erboven, neem dan een [`nldd-container`](/componenten/container/). Zegt een paneel nog niets, zoals "Kies een dossier" voordat er een gekozen is, zet er dan `empty` op: op een telefoon toont de split view dan de lijst ervoor.

**De titelbalk van een paneel wijst naar de kop in de inhoud.** Met `collapse-anchor` op de [`nldd-top-title-bar`](/componenten/top-title-bar/) en dezelfde tekst op een [`nldd-title`](/componenten/title/) in de sectie blijft de balk stil zolang de kop in beeld staat, en neemt die de titel over zodra je eroverheen scrolt. De balk verbergt zijn eigen titel dan voor een schermlezer, dus de woorden moeten gelijk zijn.

**Een inspector staat er altijd, een sheet komt als je hem nodig hebt.** Hoort het detail bij het scherm en kijk je er de hele tijd naar, dan is dat een derde paneel, de inspector. Hoeft het er niet altijd te staan, zoals hier, dan open je het in een [`nldd-sheet`](/componenten/sheet/): die schuift over de lijst en laat die staan. Zet hem in de document-root en niet in een paneel, zie [bewerken in een sheet](/patronen/edit-in-a-sheet/).

**Zeg welk paneel de hoofdinhoud draagt, met `landmarks="page"`.** Een document heeft één `main`, één banner en één contentinfo, dus een [`nldd-page`](/componenten/page/) in een paneel houdt die niet vanzelf: die wordt een sectie zonder landmarks. Welk paneel de hoofdinhoud is, weet alleen de applicatie, dus dat zet je er zelf op. Geef de andere panelen een `accessible-label`, dan zijn het benoemde regio's waar een schermlezergebruiker naartoe kan springen, met een naam die zegt wat erin staat.

**Elk paneel heeft een titelbalk, maar het scherm heeft één `h1`.** Een [`nldd-top-title-bar`](/componenten/top-title-bar/) rendert standaard een `h1`. Geef de titelbalk van een paneel naast de hoofdinhoud daarom `heading-level="2"`.

## Toegankelijkheid

Wat je gratis krijgt: het verbergen van panelen die niet meer passen, de terugknop naar het paneel dat daarbij verdween, en de rollen en namen van de landmarks in de pagina die de hoofdinhoud draagt.

Wat jij nog moet doen: `landmarks="page"` op dat ene paneel, een `accessible-label` op de andere, een `heading-level` op elke titelbalk naast de hoofdinhoud, en een [`nldd-skip-link`](/componenten/skip-link/) bovenaan als er navigatie voor de inhoud staat.

## Gezien in

Elke applicatie op dit designsysteem begint zo. De twee dingen die het vaakst ontbreken zijn `landmarks="page"`, waardoor een scherm twee keer `main` aanbiedt of geen enkele keer, en het kopniveau van de titelbalk in het tweede paneel.
